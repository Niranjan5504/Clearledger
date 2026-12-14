'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArchiveRestore, LogOut, Pencil, Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { categoryService } from '@/services/category.service';
import { settingsService } from '@/services/settings.service';
import { PAYMENT_METHODS, type Category, type PaymentMethod } from '@/types';
import { formatCurrency } from '@/utils/format';
import { CATEGORY_ICON_OPTIONS, CategoryIcon } from '@/utils/icons';

const COLOR_PRESETS = [
  '#2563EB',
  '#1D4ED8',
  '#0284C7',
  '#0D9488',
  '#4F46E5',
  '#7C3AED',
  '#DC2626',
  '#475569',
];

export default function SettingsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, settings, logout } = useAuth();
  const { theme, setTheme } = useTheme();

  const [name, setName] = useState('');
  const [defaultMethod, setDefaultMethod] = useState<PaymentMethod>('UPI');
  const [savingsGoal, setSavingsGoal] = useState('0');
  const [showArchived, setShowArchived] = useState(false);

  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [catName, setCatName] = useState('');
  const [catIcon, setCatIcon] = useState('Package');
  const [catColor, setCatColor] = useState('#2563EB');

  const [deletingCat, setDeletingCat] = useState<Category | null>(null);
  const [reassignTargetId, setReassignTargetId] = useState('');

  useEffect(() => {
    if (user) setName(user.name);
    if (settings) {
      setDefaultMethod(settings.defaultPaymentMethod);
      setSavingsGoal(String(settings.monthlySavingsGoal || 0));
    }
  }, [user, settings]);

  const categoriesQuery = useQuery({
    queryKey: ['categories', showArchived],
    queryFn: () => categoryService.list(showArchived),
  });

  const activeCategoriesQuery = useQuery({
    queryKey: ['categories', false],
    queryFn: () => categoryService.list(false),
  });

  const saveSettingsMutation = useMutation({
    mutationFn: () =>
      settingsService.update({
        name: name.trim(),
        theme,
        defaultPaymentMethod: defaultMethod,
        monthlySavingsGoal: Number(savingsGoal) || 0,
      }),
    onSuccess: () => {
      toast.success('Settings saved');
      queryClient.invalidateQueries({ queryKey: ['auth-me'] });
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Could not save settings');
    },
  });

  const saveCategoryMutation = useMutation({
    mutationFn: () => {
      if (editingCat) {
        return categoryService.update(editingCat._id, {
          name: catName.trim(),
          icon: catIcon,
          color: catColor,
        });
      }
      return categoryService.create({
        name: catName.trim(),
        icon: catIcon,
        color: catColor,
      });
    },
    onSuccess: () => {
      toast.success(editingCat ? 'Category updated' : 'Category created');
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      setCatModalOpen(false);
      setEditingCat(null);
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Could not save category');
    },
  });

  const restoreCategoryMutation = useMutation({
    mutationFn: (id: string) => categoryService.update(id, { isArchived: false }),
    onSuccess: () => {
      toast.success('Category restored');
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Could not restore category');
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: (params: {
      id: string;
      mode?: 'archive' | 'reassign';
      targetCategoryId?: string;
    }) =>
      categoryService.remove(params.id, {
        mode: params.mode,
        targetCategoryId: params.targetCategoryId,
      }),
    onSuccess: (res) => {
      if (res.action === 'archived') {
        toast.success('Category archived safely (existing transactions preserved)');
      } else if (res.action === 'reassigned_and_deleted') {
        toast.success(`Reassigned ${res.reassignedCount || 0} transactions and deleted category`);
      } else {
        toast.success('Category deleted');
      }
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      setDeletingCat(null);
      setReassignTargetId('');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Could not process category');
    },
  });

  const openCreateCategory = () => {
    setEditingCat(null);
    setCatName('');
    setCatIcon('Package');
    setCatColor('#2563EB');
    setCatModalOpen(true);
  };

  const openEditCategory = (cat: Category) => {
    setEditingCat(cat);
    setCatName(cat.name);
    setCatIcon(cat.icon);
    setCatColor(cat.color || '#2563EB');
    setCatModalOpen(true);
  };

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out');
    router.replace('/login');
  };

  const categories = categoriesQuery.data || [];
  const reassignOptions = (activeCategoriesQuery.data || []).filter(
    (c) => c._id !== deletingCat?._id
  );

  return (
    <AppShell title="Settings">
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Settings & Categories
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Manage your account preferences and expense categories
            </p>
          </div>
          <Button variant="outline" onClick={handleLogout} className="w-fit lg:hidden">
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>

        {/* Profile & Preferences */}
        <Card>
          <CardHeader>
            <CardTitle>Profile & App Preferences</CardTitle>
            <CardDescription>Currency is configured to ₹ (INR) in Asia/Kolkata.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="settings-name">Full Name</Label>
                <Input
                  id="settings-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="settings-email">Email</Label>
                <Input id="settings-email" value={user?.email || ''} disabled />
              </div>

              <div className="space-y-1.5">
                <Label>Default Payment Method</Label>
                <Select
                  value={defaultMethod}
                  onValueChange={(v) => setDefaultMethod(v as PaymentMethod)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PAYMENT_METHODS.map((m) => (
                      <SelectItem key={m} value={m}>
                        {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="settings-goal">Monthly Savings Goal (₹)</Label>
                <Input
                  id="settings-goal"
                  type="number"
                  inputMode="decimal"
                  value={savingsGoal}
                  onChange={(e) => setSavingsGoal(e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-100 dark:border-slate-800 px-4 py-3">
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Dark Mode</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Switch between crisp white and deep navy theme
                </p>
              </div>
              <Switch
                checked={theme === 'dark'}
                onCheckedChange={(checked) => {
                  const next = checked ? 'dark' : 'light';
                  setTheme(next);
                  settingsService.update({ theme: next }).catch(() => {});
                }}
              />
            </div>

            <div className="flex justify-end">
              <Button
                onClick={() => saveSettingsMutation.mutate()}
                disabled={saveSettingsMutation.isPending}
              >
                {saveSettingsMutation.isPending ? 'Saving...' : 'Save Preferences'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Category Management */}
        <Card>
          <CardHeader className="flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Expense Categories</CardTitle>
              <CardDescription>
                Add custom categories, assign icons, or archive unused ones safely.
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                <Switch checked={showArchived} onCheckedChange={setShowArchived} />
                <span>Show archived</span>
              </label>
              <Button size="sm" onClick={openCreateCategory}>
                <Plus className="h-4 w-4" />
                Add Category
              </Button>
            </div>
          </CardHeader>

          <CardContent>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {categories.map((cat) => (
                <div
                  key={cat._id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-blue-50/60 dark:bg-slate-800"
                      style={{ color: cat.color || '#2563EB' }}
                    >
                      <CategoryIcon name={cat.icon} className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                        {cat.name}
                        {cat.isArchived ? ' (Archived)' : ''}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {cat.transactionCount || 0} transactions ·{' '}
                        {formatCurrency(cat.totalSpent || 0)} spent
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {cat.isArchived ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => restoreCategoryMutation.mutate(cat._id)}
                      >
                        <ArchiveRestore className="h-3.5 w-3.5" />
                        Restore
                      </Button>
                    ) : (
                      <>
                        <button
                          type="button"
                          aria-label={`Edit ${cat.name}`}
                          onClick={() => openEditCategory(cat)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${cat.name}`}
                          onClick={() => {
                            setDeletingCat(cat);
                            const firstOther = reassignOptions.find((o) => o._id !== cat._id);
                            setReassignTargetId(firstOther?._id || '');
                          }}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Create / Edit Category Modal */}
      <Dialog open={catModalOpen} onOpenChange={setCatModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingCat ? 'Edit Category' : 'New Expense Category'}</DialogTitle>
            <DialogDescription>Choose a clear name, icon, and accent color.</DialogDescription>
          </DialogHeader>

          <div className="mt-4 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="cat-name">Category Name</Label>
              <Input
                id="cat-name"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="e.g., Gym, Coffee, Books"
              />
            </div>

            <div className="space-y-1.5">
              <Label>Icon</Label>
              <div className="grid grid-cols-6 gap-2 max-h-44 overflow-y-auto p-1">
                {CATEGORY_ICON_OPTIONS.map((iconName) => (
                  <button
                    key={iconName}
                    type="button"
                    onClick={() => setCatIcon(iconName)}
                    title={iconName}
                    className={`flex h-10 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                      catIcon === iconName
                        ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <CategoryIcon name={iconName} className="h-4 w-4" />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Color</Label>
              <div className="flex flex-wrap gap-2">
                {COLOR_PRESETS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setCatColor(hex)}
                    aria-label={`Select color ${hex}`}
                    className={`h-8 w-8 rounded-full border-2 cursor-pointer ${
                      catColor === hex
                        ? 'border-slate-900 dark:border-white scale-110'
                        : 'border-transparent'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setCatModalOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => saveCategoryMutation.mutate()}
                disabled={!catName.trim() || saveCategoryMutation.isPending}
              >
                {saveCategoryMutation.isPending ? 'Saving...' : 'Save Category'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Safe Delete / Archive / Reassign Category Modal */}
      <Dialog open={Boolean(deletingCat)} onOpenChange={(open) => !open && setDeletingCat(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove &ldquo;{deletingCat?.name}&rdquo;</DialogTitle>
            <DialogDescription>
              {(deletingCat?.transactionCount || 0) > 0
                ? `This category is used by ${deletingCat?.transactionCount} existing transaction(s). Archive it to preserve history or reassign those transactions first.`
                : 'This category has no transactions and can be deleted permanently.'}
            </DialogDescription>
          </DialogHeader>

          {deletingCat && (deletingCat.transactionCount || 0) > 0 ? (
            <div className="mt-4 space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Option 1: Archive Category (Recommended)
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Hides it from new expense forms while keeping all past reports accurate.
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    deleteCategoryMutation.mutate({ id: deletingCat._id, mode: 'archive' })
                  }
                  disabled={deleteCategoryMutation.isPending}
                >
                  Archive Category
                </Button>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Option 2: Reassign Transactions & Delete
                </p>
                <Select value={reassignTargetId} onValueChange={setReassignTargetId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose target category" />
                  </SelectTrigger>
                  <SelectContent>
                    {reassignOptions
                      .filter((o) => o._id !== deletingCat._id)
                      .map((opt) => (
                        <SelectItem key={opt._id} value={opt._id}>
                          {opt.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
                <Button
                  variant="destructive"
                  size="sm"
                  disabled={!reassignTargetId || deleteCategoryMutation.isPending}
                  onClick={() =>
                    deleteCategoryMutation.mutate({
                      id: deletingCat._id,
                      mode: 'reassign',
                      targetCategoryId: reassignTargetId,
                    })
                  }
                >
                  Reassign & Delete
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDeletingCat(null)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                disabled={deleteCategoryMutation.isPending}
                onClick={() =>
                  deletingCat && deleteCategoryMutation.mutate({ id: deletingCat._id })
                }
              >
                {deleteCategoryMutation.isPending ? 'Deleting...' : 'Delete Category'}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
