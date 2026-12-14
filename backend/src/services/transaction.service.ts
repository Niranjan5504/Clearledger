import mongoose from 'mongoose';
import { Category } from '../models/Category';
import { Transaction, type PaymentMethod } from '../models/Transaction';
import { ApiError } from '../utils/apiResponse';
import { getCurrentTimeIST, istDateTimeToUTC } from '../utils/timezone';

export interface CreateExpenseInput {
  amount: number;
  categoryId: string;
  description: string;
  date: string;
  time?: string;
  paymentMethod: PaymentMethod;
  notes?: string;
}

export interface ListTransactionFilter {
  search?: string;
  categoryId?: string;
  paymentMethod?: PaymentMethod;
  startDate?: string;
  endDate?: string;
  month?: string;
  type?: 'expense' | 'income' | 'all';
  sortBy?: 'date' | 'amount' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export const createExpense = async (userId: string, input: CreateExpenseInput) => {
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const category = await Category.findOne({
    _id: input.categoryId,
    userId: userObjectId,
  }).lean();

  if (!category) {
    throw new ApiError(404, 'Selected category not found', 'CATEGORY_NOT_FOUND');
  }

  const time = input.time || getCurrentTimeIST();
  const monthKey = input.date.slice(0, 7);
  const occurredAt = istDateTimeToUTC(input.date, time);

  const created = await Transaction.create({
    userId: userObjectId,
    type: 'expense',
    amount: Number(input.amount),
    categoryId: category._id,
    description: input.description,
    date: input.date,
    time,
    monthKey,
    occurredAt,
    paymentMethod: input.paymentMethod,
    notes: input.notes || '',
  });

  const populated = await Transaction.findById(created._id)
    .populate('categoryId', 'name icon color isArchived')
    .lean();

  return populated;
};

export const listTransactions = async (userId: string, query: ListTransactionFilter) => {
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const match: Record<string, unknown> = { userId: userObjectId };

  if (query.type && query.type !== 'all') {
    match.type = query.type;
  }

  if (query.categoryId) {
    match.categoryId = new mongoose.Types.ObjectId(query.categoryId);
  }

  if (query.paymentMethod) {
    match.paymentMethod = query.paymentMethod;
  }

  if (query.month) {
    match.monthKey = query.month;
  }

  if (query.startDate || query.endDate) {
    const dateFilter: Record<string, string> = {};
    if (query.startDate) dateFilter.$gte = query.startDate;
    if (query.endDate) dateFilter.$lte = query.endDate;
    match.date = dateFilter;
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

  const page = query.page || 1;
  const limit = query.limit || 50;
  const skip = (page - 1) * limit;

  const [items, total, aggSummary] = await Promise.all([
    Transaction.find(match)
      .populate('categoryId', 'name icon color isArchived')
      .sort(sortObj)
      .skip(skip)
      .limit(limit)
      .lean(),
    Transaction.countDocuments(match),
    Transaction.aggregate<{ totalAmount: number; count: number }>([
      { $match: match },
      { $group: { _id: null, totalAmount: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]),
  ]);

  const summary = aggSummary[0] || { totalAmount: 0, count: 0 };

  return {
    items,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
    summary: {
      totalAmount: summary.totalAmount,
      count: summary.count,
    },
  };
};

export const getTransactionById = async (userId: string, transactionId: string) => {
  if (!mongoose.isValidObjectId(transactionId)) {
    throw new ApiError(400, 'Invalid transaction ID', 'INVALID_ID');
  }

  const item = await Transaction.findOne({
    _id: transactionId,
    userId: new mongoose.Types.ObjectId(userId),
  })
    .populate('categoryId', 'name icon color isArchived')
    .lean();

  if (!item) {
    throw new ApiError(404, 'Transaction not found', 'NOT_FOUND');
  }

  return item;
};

export const updateTransaction = async (
  userId: string,
  transactionId: string,
  input: Partial<CreateExpenseInput>
) => {
  if (!mongoose.isValidObjectId(transactionId)) {
    throw new ApiError(400, 'Invalid transaction ID', 'INVALID_ID');
  }

  const userObjectId = new mongoose.Types.ObjectId(userId);
  const existing = await Transaction.findOne({
    _id: transactionId,
    userId: userObjectId,
    type: 'expense',
  });

  if (!existing) {
    throw new ApiError(404, 'Expense not found', 'NOT_FOUND');
  }

  if (input.categoryId) {
    const category = await Category.findOne({
      _id: input.categoryId,
      userId: userObjectId,
    }).lean();
    if (!category) {
      throw new ApiError(404, 'Selected category not found', 'CATEGORY_NOT_FOUND');
    }
    existing.categoryId = category._id;
  }

  if (input.amount !== undefined) existing.amount = Number(input.amount);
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

  return Transaction.findById(existing._id)
    .populate('categoryId', 'name icon color isArchived')
    .lean();
};

export const deleteTransaction = async (userId: string, transactionId: string) => {
  if (!mongoose.isValidObjectId(transactionId)) {
    throw new ApiError(400, 'Invalid transaction ID', 'INVALID_ID');
  }

  const deleted = await Transaction.findOneAndDelete({
    _id: transactionId,
    userId: new mongoose.Types.ObjectId(userId),
  }).lean();

  if (!deleted) {
    throw new ApiError(404, 'Transaction not found', 'NOT_FOUND');
  }

  return { deletedId: transactionId };
};
