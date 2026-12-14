import mongoose from 'mongoose';
import { Budget } from '../models/Budget';
import { Transaction } from '../models/Transaction';
import {
  formatMonthLabel,
  getCurrentMonthIST,
  getDaysElapsedInMonthIST,
  getDaysInMonth,
  getRecentMonthsIST,
  getTodayIST,
} from '../utils/timezone';

export const getDashboardSummary = async (userId: string, monthParam?: string) => {
  const month = monthParam && /^\d{4}-\d{2}$/.test(monthParam) ? monthParam : getCurrentMonthIST();
  const today = getTodayIST();
  const userObjectId = new mongoose.Types.ObjectId(userId);

  const [lifetimeAgg, monthlyAgg, todayAgg, highestCatAgg] = await Promise.all([
    Transaction.aggregate<{ _id: 'income' | 'expense'; total: number; count: number }>([
      { $match: { userId: userObjectId } },
      { $group: { _id: '$type', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]),
    Transaction.aggregate<{ _id: 'income' | 'expense'; total: number; count: number }>([
      { $match: { userId: userObjectId, monthKey: month } },
      { $group: { _id: '$type', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]),
    Transaction.aggregate<{ total: number }>([
      { $match: { userId: userObjectId, type: 'expense', date: today } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
    Transaction.aggregate<{
      _id: mongoose.Types.ObjectId;
      amount: number;
      name: string;
      icon: string;
      color: string;
    }>([
      { $match: { userId: userObjectId, type: 'expense', monthKey: month } },
      { $group: { _id: '$categoryId', amount: { $sum: '$amount' } } },
      { $sort: { amount: -1 } },
      { $limit: 1 },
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
          name: { $ifNull: ['$category.name', 'Uncategorized'] },
          icon: { $ifNull: ['$category.icon', 'Package'] },
          color: { $ifNull: ['$category.color', '#2563EB'] },
        },
      },
    ]),
  ]);

  const lifetimeIncome = lifetimeAgg.find((x) => x._id === 'income')?.total || 0;
  const lifetimeExpenses = lifetimeAgg.find((x) => x._id === 'expense')?.total || 0;
  const remainingBalance = lifetimeIncome - lifetimeExpenses;
  const totalSavings = Math.max(0, remainingBalance);

  const monthlyIncomeRow = monthlyAgg.find((x) => x._id === 'income');
  const monthlyExpenseRow = monthlyAgg.find((x) => x._id === 'expense');
  const monthlyIncome = monthlyIncomeRow?.total || 0;
  const monthlySpending = monthlyExpenseRow?.total || 0;
  const monthlyRemainingBalance = monthlyIncome - monthlySpending;
  const monthlySavings = Math.max(0, monthlyRemainingBalance);
  const monthlyTransactionCount = (monthlyIncomeRow?.count || 0) + (monthlyExpenseRow?.count || 0);
  const dailySpending = todayAgg[0]?.total || 0;

  const daysElapsed = getDaysElapsedInMonthIST(month);
  const averageDailySpending = daysElapsed > 0 ? Math.round(monthlySpending / daysElapsed) : 0;

  const topCat = highestCatAgg[0];
  const highestSpendingCategory = topCat
    ? {
        categoryId: topCat._id?.toString() || '',
        name: topCat.name,
        icon: topCat.icon,
        color: topCat.color,
        amount: topCat.amount,
        percentage: monthlySpending > 0 ? Math.round((topCat.amount / monthlySpending) * 1000) / 10 : 0,
      }
    : null;

  return {
    month,
    today,
    totalIncome: lifetimeIncome,
    totalExpenses: lifetimeExpenses,
    remainingBalance,
    totalSavings,
    monthlyIncome,
    monthlySpending,
    monthlyRemainingBalance,
    monthlySavings,
    dailySpending,
    averageDailySpending,
    monthlyTransactionCount,
    highestSpendingCategory,
  };
};

export const getRecentTransactions = async (
  userId: string,
  limit = 8,
  type: 'all' | 'expense' | 'income' = 'all'
) => {
  const filter: Record<string, unknown> = { userId: new mongoose.Types.ObjectId(userId) };
  if (type !== 'all') {
    filter.type = type;
  }

  return Transaction.find(filter)
    .populate('categoryId', 'name icon color')
    .sort({ occurredAt: -1, createdAt: -1 })
    .limit(Math.min(50, Math.max(1, limit)))
    .lean();
};

export const getSpendingChart = async (userId: string, monthParam?: string) => {
  const month = monthParam && /^\d{4}-\d{2}$/.test(monthParam) ? monthParam : getCurrentMonthIST();
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const recentMonths = getRecentMonthsIST(6, month);

  const [dailyExpenseAgg, monthlyCompAgg, categoryAgg] = await Promise.all([
    Transaction.aggregate<{ _id: string; amount: number; count: number }>([
      { $match: { userId: userObjectId, type: 'expense', monthKey: month } },
      { $group: { _id: '$date', amount: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Transaction.aggregate<{ _id: { monthKey: string; type: 'income' | 'expense' }; total: number }>([
      { $match: { userId: userObjectId, monthKey: { $in: recentMonths } } },
      { $group: { _id: { monthKey: '$monthKey', type: '$type' }, total: { $sum: '$amount' } } },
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

  const daysCount = getDaysInMonth(month);
  const dailyMap = new Map(dailyExpenseAgg.map((d) => [d._id, d]));
  const dailyTrend = Array.from({ length: daysCount }, (_, idx) => {
    const dayNum = String(idx + 1).padStart(2, '0');
    const date = `${month}-${dayNum}`;
    const entry = dailyMap.get(date);
    return {
      date,
      day: idx + 1,
      amount: entry?.amount || 0,
      count: entry?.count || 0,
    };
  });

  const monthlyComparison = recentMonths.map((m) => {
    const income =
      monthlyCompAgg.find((x) => x._id.monthKey === m && x._id.type === 'income')?.total || 0;
    const expenses =
      monthlyCompAgg.find((x) => x._id.monthKey === m && x._id.type === 'expense')?.total || 0;
    return {
      month: m,
      label: formatMonthLabel(m),
      income,
      expenses,
      savings: Math.max(0, income - expenses),
    };
  });

  const totalCategoryExpenses = categoryAgg.reduce((sum, item) => sum + item.amount, 0);
  const categoryBreakdown = categoryAgg.map((item) => ({
    categoryId: item._id?.toString() || '',
    name: item.name,
    icon: item.icon,
    color: item.color,
    amount: item.amount,
    count: item.count,
    percentage:
      totalCategoryExpenses > 0 ? Math.round((item.amount / totalCategoryExpenses) * 1000) / 10 : 0,
  }));

  return {
    month,
    dailyTrend,
    monthlyComparison,
    categoryBreakdown,
  };
};

export const getDashboardInsights = async (userId: string, monthParam?: string) => {
  const month = monthParam && /^\d{4}-\d{2}$/.test(monthParam) ? monthParam : getCurrentMonthIST();
  const userObjectId = new mongoose.Types.ObjectId(userId);

  const [paymentMethodAgg, totalsAgg, budget] = await Promise.all([
    Transaction.aggregate<{ _id: string; amount: number; count: number }>([
      { $match: { userId: userObjectId, type: 'expense', monthKey: month } },
      { $group: { _id: '$paymentMethod', amount: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { amount: -1 } },
      { $limit: 1 },
    ]),
    Transaction.aggregate<{ _id: 'income' | 'expense'; total: number }>([
      { $match: { userId: userObjectId, monthKey: month } },
      { $group: { _id: '$type', total: { $sum: '$amount' } } },
    ]),
    Budget.findOne({ userId: userObjectId, month, categoryId: null }).lean(),
  ]);

  const monthlyIncome = totalsAgg.find((x) => x._id === 'income')?.total || 0;
  const monthlyExpense = totalsAgg.find((x) => x._id === 'expense')?.total || 0;
  const savingsRate =
    monthlyIncome > 0
      ? Math.max(0, Math.round(((monthlyIncome - monthlyExpense) / monthlyIncome) * 1000) / 10)
      : 0;

  const topMethod = paymentMethodAgg[0]
    ? {
        method: paymentMethodAgg[0]._id,
        amount: paymentMethodAgg[0].amount,
        count: paymentMethodAgg[0].count,
      }
    : null;

  return {
    month,
    savingsRate,
    topPaymentMethod: topMethod,
    budgetConfigured: Boolean(budget),
    monthlyBudgetLimit: budget?.monthlyLimit || 0,
  };
};
