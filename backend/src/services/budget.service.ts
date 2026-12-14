import mongoose from 'mongoose';
import { Budget } from '../models/Budget';
import { Transaction } from '../models/Transaction';
import { ApiError } from '../utils/apiResponse';
import { getCurrentMonthIST, getDaysRemainingInMonthIST } from '../utils/timezone';

export const createBudget = async (
  userId: string,
  input: { month: string; monthlyLimit: number; categoryId?: string | null }
) => {
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const categoryObjId = input.categoryId ? new mongoose.Types.ObjectId(input.categoryId) : null;

  const budget = await Budget.findOneAndUpdate(
    { userId: userObjectId, month: input.month, categoryId: categoryObjId },
    { $set: { monthlyLimit: Number(input.monthlyLimit) } },
    { upsert: true, new: true, runValidators: true }
  ).lean();

  return budget;
};

export const listBudgets = async (userId: string, month?: string) => {
  const filter: Record<string, unknown> = { userId: new mongoose.Types.ObjectId(userId) };
  if (month) filter.month = month;

  return Budget.find(filter).populate('categoryId', 'name icon color').sort({ month: -1 }).lean();
};

export const updateBudget = async (userId: string, budgetId: string, monthlyLimit: number) => {
  if (!mongoose.isValidObjectId(budgetId)) {
    throw new ApiError(400, 'Invalid budget ID', 'INVALID_ID');
  }

  const updated = await Budget.findOneAndUpdate(
    { _id: budgetId, userId: new mongoose.Types.ObjectId(userId) },
    { $set: { monthlyLimit: Number(monthlyLimit) } },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    throw new ApiError(404, 'Budget not found', 'BUDGET_NOT_FOUND');
  }

  return updated;
};

export const deleteBudget = async (userId: string, budgetId: string) => {
  if (!mongoose.isValidObjectId(budgetId)) {
    throw new ApiError(400, 'Invalid budget ID', 'INVALID_ID');
  }

  const deleted = await Budget.findOneAndDelete({
    _id: budgetId,
    userId: new mongoose.Types.ObjectId(userId),
  }).lean();

  if (!deleted) {
    throw new ApiError(404, 'Budget not found', 'BUDGET_NOT_FOUND');
  }

  return { deletedId: budgetId };
};

export const getBudgetOverview = async (userId: string, monthParam?: string) => {
  const month = monthParam && /^\d{4}-\d{2}$/.test(monthParam) ? monthParam : getCurrentMonthIST();
  const userObjectId = new mongoose.Types.ObjectId(userId);

  const [budget, totalAgg, categoryBreakdown] = await Promise.all([
    Budget.findOne({ userId: userObjectId, month, categoryId: null }).lean(),
    Transaction.aggregate<{ totalSpent: number; count: number }>([
      { $match: { userId: userObjectId, type: 'expense', monthKey: month } },
      { $group: { _id: null, totalSpent: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]),
    Transaction.aggregate<{
      _id: mongoose.Types.ObjectId;
      amount: number;
      count: number;
      name: string;
      icon: string;
      color: string;
    }>([
      { $match: { userId: userObjectId, type: 'expense', monthKey: month } },
      { $group: { _id: '$categoryId', amount: { $sum: '$amount' }, count: { $sum: 1 } } },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: '_id',
          as: 'category',
        },
      },
      { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 1,
          amount: 1,
          count: 1,
          name: { $ifNull: ['$category.name', 'Uncategorized'] },
          icon: { $ifNull: ['$category.icon', 'Package'] },
          color: { $ifNull: ['$category.color', '#2563EB'] },
        },
      },
      { $sort: { amount: -1 } },
    ]),
  ]);

  const totalSpent = totalAgg[0]?.totalSpent || 0;
  const totalBudget = budget?.monthlyLimit || 0;
  const remainingBudget = totalBudget > 0 ? totalBudget - totalSpent : 0;
  const utilizationPercentage =
    totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 1000) / 10 : 0;

  let alertLevel: 'none' | 'warning' | 'exceeded' = 'none';
  if (totalBudget > 0) {
    if (utilizationPercentage >= 100) {
      alertLevel = 'exceeded';
    } else if (utilizationPercentage >= 80) {
      alertLevel = 'warning';
    }
  }

  const daysRemainingInMonth = getDaysRemainingInMonthIST(month);
  // Never return a negative safe-spending recommendation
  const dailySafeSpending =
    totalBudget > 0 && remainingBudget > 0 && daysRemainingInMonth > 0
      ? Math.max(0, Math.round(remainingBudget / daysRemainingInMonth))
      : 0;

  return {
    month,
    budget,
    totalBudget,
    totalSpent,
    remainingBudget,
    utilizationPercentage,
    alertLevel,
    daysRemainingInMonth,
    dailySafeSpending,
    categorySpending: categoryBreakdown.map((item) => ({
      categoryId: item._id?.toString() || '',
      name: item.name,
      icon: item.icon,
      color: item.color,
      amount: item.amount,
      count: item.count,
      percentage: totalSpent > 0 ? Math.round((item.amount / totalSpent) * 1000) / 10 : 0,
    })),
  };
};
