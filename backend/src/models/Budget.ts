import mongoose, { type Document, Schema } from 'mongoose';

export interface IBudget extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  month: string; // YYYY-MM in Asia/Kolkata
  monthlyLimit: number;
  categoryId: mongoose.Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const budgetSchema = new Schema<IBudget>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    month: {
      type: String,
      required: true,
      match: [/^\d{4}-\d{2}$/, 'Month must be YYYY-MM'],
    },
    monthlyLimit: {
      type: Number,
      required: [true, 'Monthly budget limit is required'],
      min: [1, 'Monthly budget limit must be at least 1'],
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

budgetSchema.index({ userId: 1, month: 1, categoryId: 1 }, { unique: true });

export const Budget = mongoose.model<IBudget>('Budget', budgetSchema);
