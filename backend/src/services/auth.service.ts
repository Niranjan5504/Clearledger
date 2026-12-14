import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { Category } from '../models/Category';
import { User } from '../models/User';
import { UserSettings } from '../models/UserSettings';
import { ApiError } from '../utils/apiResponse';
import { DEFAULT_EXPENSE_CATEGORIES } from '../utils/defaultCategories';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';

const SALT_ROUNDS = 12;

export const seedDefaultCategoriesForUser = async (userId: mongoose.Types.ObjectId) => {
  const existingCount = await Category.countDocuments({ userId });
  if (existingCount > 0) return;

  const docs = DEFAULT_EXPENSE_CATEGORIES.map((cat) => ({
    userId,
    name: cat.name,
    icon: cat.icon,
    color: cat.color,
    isDefault: true,
    isArchived: false,
  }));

  await Category.insertMany(docs, { ordered: false }).catch(() => {
    // Ignore duplicate key races if concurrent
  });
};

export const registerUser = async (input: { name: string; email: string; password: string }) => {
  const existing = await User.findOne({ email: input.email }).lean();
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists', 'EMAIL_EXISTS');
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
  const user = await User.create({
    name: input.name,
    email: input.email,
    passwordHash,
  });

  await Promise.all([
    UserSettings.create({ userId: user._id }),
    seedDefaultCategoriesForUser(user._id),
  ]);

  const accessToken = signAccessToken(user._id.toString(), user.email);
  const refreshToken = signRefreshToken(user._id.toString(), user.email);

  return {
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    },
    accessToken,
    refreshToken,
  };
};

export const loginUser = async (input: { email: string; password: string }) => {
  const user = await User.findOne({ email: input.email }).select('+passwordHash');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }

  const isValid = await bcrypt.compare(input.password, user.passwordHash);
  if (!isValid) {
    throw new ApiError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }

  // Ensure settings & default categories exist for user
  await Promise.all([
    UserSettings.findOneAndUpdate(
      { userId: user._id },
      { $setOnInsert: { userId: user._id } },
      { upsert: true, new: true }
    ),
    seedDefaultCategoriesForUser(user._id),
  ]);

  const accessToken = signAccessToken(user._id.toString(), user.email);
  const refreshToken = signRefreshToken(user._id.toString(), user.email);

  return {
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    },
    accessToken,
    refreshToken,
  };
};

export const getCurrentUser = async (userId: string) => {
  const user = await User.findById(userId).lean();
  if (!user) {
    throw new ApiError(404, 'User not found', 'USER_NOT_FOUND');
  }

  const settings = await UserSettings.findOneAndUpdate(
    { userId: user._id },
    { $setOnInsert: { userId: user._id } },
    { upsert: true, new: true }
  ).lean();

  return {
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    },
    settings,
  };
};

export const refreshSession = async (refreshToken: string) => {
  const payload = verifyRefreshToken(refreshToken);
  const user = await User.findById(payload.sub).lean();
  if (!user) {
    throw new ApiError(401, 'User no longer exists', 'UNAUTHORIZED');
  }

  const newAccessToken = signAccessToken(user._id.toString(), user.email);
  const newRefreshToken = signRefreshToken(user._id.toString(), user.email);

  return {
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    },
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
};
