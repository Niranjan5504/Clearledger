import { apiRequest } from '@/lib/api-client';
import type { PaymentMethod, User, UserSettings } from '@/types';

export const settingsService = {
  get: () => apiRequest<{ user: User; settings: UserSettings }>('/settings'),

  update: (payload: {
    name?: string;
    theme?: 'light' | 'dark';
    defaultPaymentMethod?: PaymentMethod;
    monthlySavingsGoal?: number;
    currencySymbol?: string;
  }) =>
    apiRequest<{ user: User | null; settings: UserSettings }>('/settings', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
};
