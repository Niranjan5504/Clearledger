import mongoose from 'mongoose';
import { Transaction, type IncomeType, type PaymentMethod } from '../models/Transaction';
import { ApiError } from '../utils/apiResponse';
import { getCurrentMonthIST, getCurrentTimeIST, istDateTimeToUTC } from '../utils/timezone';

export interface CreateIncomeInput {
  amount: number;
  incomeType: IncomeType;
  description: string;
  date: string;
  time?: string;
  paymentMethod?: PaymentMethod;
  notes?: string;
}

export interface ListIncomeFilter {
  month?: string;
  incomeType?: IncomeType;
  search?: string;
  sortBy?: 'date' | 'amount' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export const createIncome = async (userId: string, input: CreateIncomeInput) => {
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const time = input.time || getCurrentTimeIST();
  const monthKey = input.date.slice(0, 7);
  const occurredAt = istDateTimeToUTC(input.date, time);

  const created = await Transaction.create({
    userId: userObjectId,
    type: 'income',
    amount: Number(input.amount),
    incomeType: input.incomeType,
    description: input.description,
    date: input.date,
    time,
    monthKey,
    occurredAt,
    paymentMethod: input.paymentMethod || 'Bank Transfer',
    notes: input.notes || '',
  });

  return created.toObject();
};

export const listIncome = async (userId: string, query: ListIncomeFilter) => {
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const match: Record<string, unknown> = { userId: userObjectId, type: 'income' };

  if (query.month) {
    match.monthKey = query.month;
  }

  if (query.incomeType) {
    match.incomeType = query.incomeType;
  }

  if (query.search) {
    const escaped = query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    match.$or = [
      { description: { $regex: escaped, $options: 'i' } },
      { notes: { $regex: escaped, $options: 'i' } },
    ];
  }

  const sortOrder = query.sortOrder === 'asc' ? 1 : -1;
  let sortObj: Record<string, 1 | -1> = { occurredAt: sortOrder, createdAt: sortOrder };
  if (query.sortBy === 'amount') {
    sortObj = { amount: sortOrder, occurredAt: -1 };
  } else if (query.sortBy === 'createdAt') {
    sortObj = { createdAt: sortOrder };
  }

  const targetMonth = query.month || getCurrentMonthIST();

  const [items, filteredAgg, monthlyAgg, allTimeAgg] = await Promise.all([
    Transaction.find(match).sort(sortObj).lean(),
    Transaction.aggregate<{ total: number; count: number }>([
      { $match: match },
      { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]),
    Transaction.aggregate<{ total: number }>([
      { $match: { userId: userObjectId, type: 'income', monthKey: targetMonth } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
    Transaction.aggregate<{ total: number }>([
      { $match: { userId: userObjectId, type: 'income' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
  ]);

  return {
    items,
    summary: {
      filteredTotal: filteredAgg[0]?.total || 0,
      filteredCount: filteredAgg[0]?.count || 0,
      monthlyTotal: monthlyAgg[0]?.total || 0,
      allTimeTotal: allTimeAgg[0]?.total || 0,
      month: targetMonth,
    },
  };
};

export const getIncomeById = async (userId: string, incomeId: string) => {
  if (!mongoose.isValidObjectId(incomeId)) {
    throw new ApiError(400, 'Invalid income ID', 'INVALID_ID');
  }

  const item = await Transaction.findOne({
    _id: incomeId,
    userId: new mongoose.Types.ObjectId(userId),
    type: 'income',
  }).lean();

  if (!item) {
    throw new ApiError(404, 'Income record not found', 'NOT_FOUND');
  }

  return item;
};

export const updateIncome = async (
  userId: string,
  incomeId: string,
  input: Partial<CreateIncomeInput>
) => {
  if (!mongoose.isValidObjectId(incomeId)) {
    throw new ApiError(400, 'Invalid income ID', 'INVALID_ID');
  }

  const existing = await Transaction.findOne({
    _id: incomeId,
    userId: new mongoose.Types.ObjectId(userId),
    type: 'income',
  });

  if (!existing) {
    throw new ApiError(404, 'Income record not found', 'NOT_FOUND');
  }

  if (input.amount !== undefined) existing.amount = Number(input.amount);
  if (input.incomeType !== undefined) existing.incomeType = input.incomeType;
  if (input.description !== undefined) existing.description = input.description;
  if (input.paymentMethod !== undefined) existing.paymentMethod = input.paymentMethod;
  if (input.notes !== undefined) existing.notes = input.notes;

  const nextDate = input.date || existing.date;
  const nextTime = input.time || existing.time;
  existing.date = nextDate;
  existing.time = nextTime;
  existing.monthKey = nextDate.slice(0, 7);
  existing.occurredAt = istDateTimeToUTC(nextDate, nextTime);

  await existing.save();
  return existing.toObject();
};

export const deleteIncome = async (userId: string, incomeId: string) => {
  if (!mongoose.isValidObjectId(incomeId)) {
    throw new ApiError(400, 'Invalid income ID', 'INVALID_ID');
  }

  const deleted = await Transaction.findOneAndDelete({
    _id: incomeId,
    userId: new mongoose.Types.ObjectId(userId),
    type: 'income',
  }).lean();

  if (!deleted) {
    throw new ApiError(404, 'Income record not found', 'NOT_FOUND');
  }

  return { deletedId: incomeId };
};
