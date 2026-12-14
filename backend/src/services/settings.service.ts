import mongoose from 'mongoose';
import { User } from '../models/User';
import { UserSettings } from '../models/UserSettings';
import { type PaymentMethod } from '../models/Transaction';
import { ApiError } from '../utils/apiResponse';

export const getUserSettings = async (userId: string) => {
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const [user, existingSettings] = await Promise.all([
    User.findById(userObjectId).lean(),
    UserSettings.findOne({ userId: userObjectId }).lean(),
  ]);

  if (!user) {
    throw new ApiError(404, 'User not found', 'USER_NOT_FOUND');
  }

  const settings =
    existingSettings ||
    (await UserSettings.findOneAndUpdate(
      { userId: userObjectId },
      { $setOnInsert: { userId: userObjectId } },
      { upsert: true, new: true }
    ).lean());

  return {
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
    },
    settings,
  };
};

export const updateUserSettings = async (
  userId: string,
  input: {
    name?: string;
    theme?: 'light' | 'dark';
    defaultPaymentMethod?: PaymentMethod;
    monthlySavingsGoal?: number;
    currencySymbol?: string;
  }
) => {
  const userObjectId = new mongoose.Types.ObjectId(userId);

  if (input.name) {
    await User.findByIdAndUpdate(userObjectId, { $set: { name: input.name } });
  }

  const settingsUpdate: Record<string, unknown> = {};
  if (input.theme !== undefined) settingsUpdate.theme = input.theme;
  if (input.defaultPaymentMethod !== undefined)
    settingsUpdate.defaultPaymentMethod = input.defaultPaymentMethod;
  if (input.monthlySavingsGoal !== undefined)
    settingsUpdate.monthlySavingsGoal = input.monthlySavingsGoal;
  if (input.currencySymbol !== undefined) settingsUpdate.currencySymbol = input.currencySymbol;

  const settings = await UserSettings.findOneAndUpdate(
    { userId: userObjectId },
    { $set: settingsUpdate },
    { upsert: true, new: true, runValidators: true }
  ).lean();

  const user = await User.findById(userObjectId).lean();

  return {
    user: user
      ? { id: user._id.toString(), name: user.name, email: user.email }
      : null,
    settings,
  };
};
