import mongoose, { type Document, Schema } from 'mongoose';

export const PAYMENT_METHODS = [
  'Cash',
  'UPI',
  'Debit Card',
  'Credit Card',
  'Bank Transfer',
] as const;

export const INCOME_TYPES = [
  'Monthly Salary',
  'Additional Income',
  'Freelance Income',
  'Other Income',
] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export type IncomeType = (typeof INCOME_TYPES)[number];
export type TransactionType = 'expense' | 'income';

export interface ITransaction extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  type: TransactionType;
  amount: number;
  categoryId?: mongoose.Types.ObjectId;
  incomeType?: IncomeType;
  description: string;
  date: string; // YYYY-MM-DD in Asia/Kolkata
  time: string; // HH:mm in Asia/Kolkata
  monthKey: string; // YYYY-MM in Asia/Kolkata
  occurredAt: Date; // Stored in UTC
  paymentMethod: PaymentMethod;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const transactionSchema = new Schema<ITransaction>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['expense', 'income'],
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be greater than zero'],
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: function (this: ITransaction) {
        return this.type === 'expense';
      },
      index: true,
    },
    incomeType: {
      type: String,
      enum: INCOME_TYPES,
      required: function (this: ITransaction) {
        return this.type === 'income';
      },
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [1, 'Description is required'],
      maxlength: [160, 'Description cannot exceed 160 characters'],
    },
    date: {
      type: String,
      required: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'],
      index: true,
    },
    time: {
      type: String,
      required: true,
      match: [/^\d{2}:\d{2}$/, 'Time must be HH:mm'],
      default: '12:00',
    },
    monthKey: {
      type: String,
      required: true,
      match: [/^\d{4}-\d{2}$/, 'Month key must be YYYY-MM'],
      index: true,
    },
    occurredAt: {
      type: Date,
      required: true,
      index: true,
    },
    paymentMethod: {
      type: String,
      enum: PAYMENT_METHODS,
      required: true,
      default: 'UPI',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

transactionSchema.index({ userId: 1, type: 1, date: -1 });
transactionSchema.index({ userId: 1, monthKey: 1, type: 1 });
transactionSchema.index({ userId: 1, categoryId: 1, type: 1 });
transactionSchema.index({ userId: 1, occurredAt: -1 });

export const Transaction = mongoose.model<ITransaction>('Transaction', transactionSchema);
