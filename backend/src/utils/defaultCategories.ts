export interface DefaultCategorySeed {
  name: string;
  icon: string;
  color: string;
}

export const DEFAULT_EXPENSE_CATEGORIES: DefaultCategorySeed[] = [
  { name: 'PG / Rent', icon: 'Home', color: '#1D4ED8' },
  { name: 'Food', icon: 'Utensils', color: '#2563EB' },
  { name: 'Groceries', icon: 'ShoppingBasket', color: '#0284C7' },
  { name: 'Transportation', icon: 'Navigation', color: '#0369A1' },
  { name: 'Metro', icon: 'TrainFront', color: '#3B82F6' },
  { name: 'Bus', icon: 'Bus', color: '#0EA5E9' },
  { name: 'Auto', icon: 'CarTaxiFront', color: '#1E40AF' },
  { name: 'Mobile Recharge', icon: 'Smartphone', color: '#4F46E5' },
  { name: 'Shopping', icon: 'ShoppingBag', color: '#6366F1' },
  { name: 'Laundry', icon: 'Shirt', color: '#0D9488' },
  { name: 'Medical', icon: 'Stethoscope', color: '#DC2626' },
  { name: 'Entertainment', icon: 'Film', color: '#7C3AED' },
  { name: 'Subscriptions', icon: 'Repeat', color: '#2563EB' },
  { name: 'Personal Expenses', icon: 'User', color: '#475569' },
  { name: 'Miscellaneous', icon: 'Package', color: '#64748B' },
];
