import mongoose from 'mongoose';
import { Transaction } from '../models/Transaction';
import {
  formatMonthLabel,
  getCurrentMonthIST,
  getDaysElapsedInMonthIST,
  getMonthDateRange,
  getRecentMonthsIST,
} from '../utils/timezone';

export interface ReportRangeInput {
  startDate?: string;
  endDate?: string;
  month?: string;
}

const resolveDateRange = (input: ReportRangeInput) => {
  const month = input.month && /^\d{4}-\d{2}$/.test(input.month) ? input.month : getCurrentMonthIST();
  const defaultRange = getMonthDateRange(month);
  const startDate =
    input.startDate && /^\d{4}-\d{2}-\d{2}$/.test(input.startDate)
      ? input.startDate
      : defaultRange.startDate;
  const endDate =
    input.endDate && /^\d{4}-\d{2}-\d{2}$/.test(input.endDate)
      ? input.endDate
      : defaultRange.endDate;

  return { month, startDate, endDate };
};

export const getDailyReport = async (userId: string, input: ReportRangeInput) => {
  const { startDate, endDate } = resolveDateRange(input);
  const userObjectId = new mongoose.Types.ObjectId(userId);

  const rows = await Transaction.aggregate<{ _id: string; amount: number; count: number }>([
    {
      $match: {
        userId: userObjectId,
        type: 'expense',
        date: { $gte: startDate, $lte: endDate },
      },
    },
    { $group: { _id: '$date', amount: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);

  return {
    startDate,
    endDate,
    items: rows.map((r) => ({
      date: r._id,
      amount: r.amount,
      count: r.count,
    })),
  };
};

export const getWeeklyReport = async (userId: string, input: ReportRangeInput) => {
  const { startDate, endDate } = resolveDateRange(input);
  const userObjectId = new mongoose.Types.ObjectId(userId);

  const rows = await Transaction.aggregate<{
    _id: { year: number; week: number };
    amount: number;
    count: number;
    minDate: string;
    maxDate: string;
  }>([
    {
      $match: {
        userId: userObjectId,
        type: 'expense',
        date: { $gte: startDate, $lte: endDate },
      },
    },
    {
      $group: {
        _id: {
          year: { $isoWeekYear: { $dateFromString: { dateString: '$date' } } },
          week: { $isoWeek: { $dateFromString: { dateString: '$date' } } },
        },
        amount: { $sum: '$amount' },
        count: { $sum: 1 },
        minDate: { $min: '$date' },
        maxDate: { $max: '$date' },
      },
    },
    { $sort: { '_id.year': 1, '_id.week': 1 } },
  ]);

  return {
    startDate,
    endDate,
    items: rows.map((r) => ({
      weekLabel: `W${r._id.week} (${r.minDate.slice(5)})`,
      year: r._id.year,
      week: r._id.week,
      startDate: r.minDate,
      endDate: r.maxDate,
      amount: r.amount,
      count: r.count,
    })),
  };
};

export const getMonthlyReport = async (userId: string, monthParam?: string) => {
  const month = monthParam && /^\d{4}-\d{2}$/.test(monthParam) ? monthParam : getCurrentMonthIST();
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const recentMonths = getRecentMonthsIST(12, month);

  const [monthSummaryAgg, highestCatAgg, seriesAgg] = await Promise.all([
    Transaction.aggregate<{ _id: 'income' | 'expense'; total: number; count: number }>([
      { $match: { userId: userObjectId, monthKey: month } },
      { $group: { _id: '$type', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]),
    Transaction.aggregate<{
      _id: mongoose.Types.ObjectId;
      amount: number;
      name: string;
      icon: string;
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
        },
      },
    ]),
    Transaction.aggregate<{ _id: { monthKey: string; type: 'income' | 'expense' }; total: number }>([
      { $match: { userId: userObjectId, monthKey: { $in: recentMonths } } },
      { $group: { _id: { monthKey: '$monthKey', type: '$type' }, total: { $sum: '$amount' } } },
    ]),
  ]);

  const incomeRow = monthSummaryAgg.find((x) => x._id === 'income');
  const expenseRow = monthSummaryAgg.find((x) => x._id === 'expense');

  const totalIncome = incomeRow?.total || 0;
  const totalExpenses = expenseRow?.total || 0;
  const remainingBalance = totalIncome - totalExpenses;
  const totalSavings = Math.max(0, remainingBalance);
  const totalTransactions = (incomeRow?.count || 0) + (expenseRow?.count || 0);
  const daysElapsed = getDaysElapsedInMonthIST(month);
  const averageDailySpending = daysElapsed > 0 ? Math.round(totalExpenses / daysElapsed) : 0;

  const series = recentMonths.map((m) => {
    const income =
      seriesAgg.find((x) => x._id.monthKey === m && x._id.type === 'income')?.total || 0;
    const expenses =
      seriesAgg.find((x) => x._id.monthKey === m && x._id.type === 'expense')?.total || 0;
    return {
      month: m,
      label: formatMonthLabel(m),
      income,
      expenses,
      savings: Math.max(0, income - expenses),
    };
  });

  return {
    month,
    label: formatMonthLabel(month),
    summary: {
      totalIncome,
      totalExpenses,
      remainingBalance,
      totalSavings,
      totalTransactions,
      averageDailySpending,
      highestSpendingCategory: highestCatAgg[0]
        ? {
            categoryId: highestCatAgg[0]._id?.toString() || '',
            name: highestCatAgg[0].name,
            icon: highestCatAgg[0].icon,
            amount: highestCatAgg[0].amount,
          }
        : null,
    },
    series,
  };
};

export const getCategoryWiseReport = async (userId: string, input: ReportRangeInput) => {
  const { startDate, endDate } = resolveDateRange(input);
  const userObjectId = new mongoose.Types.ObjectId(userId);

  const rows = await Transaction.aggregate<{
    _id: mongoose.Types.ObjectId;
    amount: number;
    count: number;
    name: string;
    icon: string;
    color: string;
  }>([
    {
      $match: {
        userId: userObjectId,
        type: 'expense',
        date: { $gte: startDate, $lte: endDate },
      },
    },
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
  ]);

  const totalAmount = rows.reduce((sum, r) => sum + r.amount, 0);

  return {
    startDate,
    endDate,
    totalAmount,
    items: rows.map((r) => ({
      categoryId: r._id?.toString() || '',
      name: r.name,
      icon: r.icon,
      color: r.color,
      amount: r.amount,
      count: r.count,
      percentage: totalAmount > 0 ? Math.round((r.amount / totalAmount) * 1000) / 10 : 0,
    })),
  };
};

export const getComparisonReport = async (userId: string, input: ReportRangeInput) => {
  const { startDate, endDate, month } = resolveDateRange(input);
  const userObjectId = new mongoose.Types.ObjectId(userId);

  const [paymentMethodRows, totalsAgg, exportTransactions] = await Promise.all([
    Transaction.aggregate<{ _id: string; amount: number; count: number }>([
      {
        $match: {
          userId: userObjectId,
          type: 'expense',
          date: { $gte: startDate, $lte: endDate },
        },
      },
      { $group: { _id: '$paymentMethod', amount: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { amount: -1 } },
    ]),
    Transaction.aggregate<{ _id: 'income' | 'expense'; total: number; count: number }>([
      {
        $match: {
          userId: userObjectId,
          date: { $gte: startDate, $lte: endDate },
        },
      },
      { $group: { _id: '$type', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]),
    Transaction.find({
      userId: userObjectId,
      date: { $gte: startDate, $lte: endDate },
    })
      .populate('categoryId', 'name')
      .sort({ occurredAt: -1 })
      .lean(),
  ]);

  const totalIncome = totalsAgg.find((x) => x._id === 'income')?.total || 0;
  const totalExpenses = totalsAgg.find((x) => x._id === 'expense')?.total || 0;
  const totalExpenseMethodAmount = paymentMethodRows.reduce((s, r) => s + r.amount, 0);

  return {
    month,
    startDate,
    endDate,
    incomeVsExpense: {
      income: totalIncome,
      expenses: totalExpenses,
      netBalance: totalIncome - totalExpenses,
      savings: Math.max(0, totalIncome - totalExpenses),
    },
    paymentMethods: paymentMethodRows.map((p) => ({
      method: p._id,
      amount: p.amount,
      count: p.count,
      percentage:
        totalExpenseMethodAmount > 0
          ? Math.round((p.amount / totalExpenseMethodAmount) * 1000) / 10
          : 0,
    })),
    exportRows: exportTransactions.map((tx) => {
      const cat = tx.categoryId as unknown as { name?: string } | null;
      return {
        date: tx.date,
        time: tx.time,
        type: tx.type,
        categoryOrSource: tx.type === 'expense' ? cat?.name || 'Uncategorized' : tx.incomeType || 'Income',
        description: tx.description,
        paymentMethod: tx.paymentMethod,
        amount: tx.amount,
        notes: tx.notes || '',
      };
    }),
  };
};
