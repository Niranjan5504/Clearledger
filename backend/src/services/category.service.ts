import mongoose from 'mongoose';
import { Category } from '../models/Category';
import { Transaction } from '../models/Transaction';
import { ApiError } from '../utils/apiResponse';

export const listCategories = async (userId: string, includeArchived = false) => {
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const filter: Record<string, unknown> = { userId: userObjectId };
  if (!includeArchived) {
    filter.isArchived = false;
  }

  const [categories, usageCounts] = await Promise.all([
    Category.find(filter).sort({ isDefault: -1, name: 1 }).lean(),
    Transaction.aggregate<{ _id: mongoose.Types.ObjectId; count: number; totalSpent: number }>([
      { $match: { userId: userObjectId, type: 'expense', categoryId: { $ne: null } } },
      {
        $group: {
          _id: '$categoryId',
          count: { $sum: 1 },
          totalSpent: { $sum: '$amount' },
        },
      },
    ]),
  ]);

  const usageMap = new Map(
    usageCounts.map((item) => [item._id.toString(), { count: item.count, totalSpent: item.totalSpent }])
  );

  return categories.map((cat) => {
    const usage = usageMap.get(cat._id.toString()) || { count: 0, totalSpent: 0 };
    return {
      ...cat,
      id: cat._id.toString(),
      transactionCount: usage.count,
      totalSpent: usage.totalSpent,
    };
  });
};

export const createCategory = async (
  userId: string,
  input: { name: string; icon: string; color: string }
) => {
  const userObjectId = new mongoose.Types.ObjectId(userId);
  const existing = await Category.findOne({
    userId: userObjectId,
    name: { $regex: new RegExp(`^${input.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
  }).lean();

  if (existing) {
    if (existing.isArchived) {
      const restored = await Category.findOneAndUpdate(
        { _id: existing._id, userId: userObjectId },
        { isArchived: false, icon: input.icon, color: input.color, name: input.name },
        { new: true }
      ).lean();
      return { ...restored, id: existing._id.toString(), transactionCount: 0, totalSpent: 0 };
    }
    throw new ApiError(409, 'A category with this name already exists', 'CATEGORY_EXISTS');
  }

  const created = await Category.create({
    userId: userObjectId,
    name: input.name,
    icon: input.icon,
    color: input.color,
    isDefault: false,
    isArchived: false,
  });

  return {
    ...created.toObject(),
    id: created._id.toString(),
    transactionCount: 0,
    totalSpent: 0,
  };
};

export const updateCategory = async (
  userId: string,
  categoryId: string,
  input: { name?: string; icon?: string; color?: string; isArchived?: boolean }
) => {
  if (!mongoose.isValidObjectId(categoryId)) {
    throw new ApiError(400, 'Invalid category ID', 'INVALID_ID');
  }

  const userObjectId = new mongoose.Types.ObjectId(userId);

  if (input.name) {
    const duplicate = await Category.findOne({
      userId: userObjectId,
      _id: { $ne: categoryId },
      name: { $regex: new RegExp(`^${input.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
    }).lean();
    if (duplicate) {
      throw new ApiError(409, 'Another category already uses this name', 'CATEGORY_EXISTS');
    }
  }

  const updated = await Category.findOneAndUpdate(
    { _id: categoryId, userId: userObjectId },
    { $set: input },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    throw new ApiError(404, 'Category not found', 'CATEGORY_NOT_FOUND');
  }

  const transactionCount = await Transaction.countDocuments({
    userId: userObjectId,
    categoryId: updated._id,
  });

  return {
    ...updated,
    id: updated._id.toString(),
    transactionCount,
  };
};

export const deleteCategory = async (
  userId: string,
  categoryId: string,
  options: { mode?: 'archive' | 'reassign'; targetCategoryId?: string }
) => {
  if (!mongoose.isValidObjectId(categoryId)) {
    throw new ApiError(400, 'Invalid category ID', 'INVALID_ID');
  }

  const userObjectId = new mongoose.Types.ObjectId(userId);
  const category = await Category.findOne({ _id: categoryId, userId: userObjectId });
  if (!category) {
    throw new ApiError(404, 'Category not found', 'CATEGORY_NOT_FOUND');
  }

  const usageCount = await Transaction.countDocuments({
    userId: userObjectId,
    categoryId: category._id,
  });

  if (usageCount === 0 && options.mode !== 'archive') {
    await Category.deleteOne({ _id: category._id, userId: userObjectId });
    return { action: 'deleted', deletedId: categoryId, reassignedCount: 0 };
  }

  if (options.mode === 'archive') {
    category.isArchived = true;
    await category.save();
    return { action: 'archived', categoryId, transactionCount: usageCount };
  }

  if (options.mode === 'reassign') {
    if (!options.targetCategoryId || !mongoose.isValidObjectId(options.targetCategoryId)) {
      throw new ApiError(
        400,
        'A valid target category is required to reassign existing transactions',
        'TARGET_CATEGORY_REQUIRED'
      );
    }
    if (options.targetCategoryId === categoryId) {
      throw new ApiError(400, 'Target category must be different from the deleted category');
    }

    const target = await Category.findOne({
      _id: options.targetCategoryId,
      userId: userObjectId,
      isArchived: false,
    }).lean();

    if (!target) {
      throw new ApiError(404, 'Target category not found or is archived', 'TARGET_NOT_FOUND');
    }

    const updateResult = await Transaction.updateMany(
      { userId: userObjectId, categoryId: category._id },
      { $set: { categoryId: target._id } }
    );
    await Category.deleteOne({ _id: category._id, userId: userObjectId });

    return {
      action: 'reassigned_and_deleted',
      deletedId: categoryId,
      targetCategoryId: options.targetCategoryId,
      reassignedCount: updateResult.modifiedCount,
    };
  }

  throw new ApiError(
    409,
    `This category is used by ${usageCount} transaction${usageCount === 1 ? '' : 's'}. Archive it or reassign those transactions before deleting.`,
    'CATEGORY_IN_USE',
    { transactionCount: usageCount }
  );
};
