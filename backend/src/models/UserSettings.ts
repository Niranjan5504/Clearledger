import mongoose, { type Document, Schema } from 'mongoose';
import { PAYMENT_METHODS, type PaymentMethod } from './Transaction';

export interface IUserSettings extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  currencySymbol: string;
  timezone: string;
  theme: 'light' | 'dark';
  defaultPaymentMethod: PaymentMethod;
  monthlySavingsGoal: number;
  createdAt: Date;
  updatedAt: Date;
}

const userSettingsSchema = new Schema<IUserSettings>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    currencySymbol: {
      type: String,
      default: '₹',
      trim: true,
      maxlength: 5,
    },
    timezone: {
      type: String,
      default: 'Asia/Kolkata',
      trim: true,
    },
    theme: {
      type: String,
      enum: ['light', 'dark'],
      default: 'light',
    },
    defaultPaymentMethod: {
      type: String,
      enum: PAYMENT_METHODS,
      default: 'UPI',
    },
    monthlySavingsGoal: {
      type: Number,
      default: 0,
      min: [0, 'Savings goal cannot be negative'],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export const UserSettings = mongoose.model<IUserSettings>('UserSettings', userSettingsSchema);
