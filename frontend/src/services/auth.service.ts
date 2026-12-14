import { apiRequest } from '@/lib/api-client';
import type { ApiHealth, User, UserSettings } from '@/types';

export const authService = {
  health: () => apiRequest<ApiHealth>('/health', { skipAuthRefresh: true }),

  register: (payload: { name: string; email: string; password: string }) =>
    apiRequest<{ user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    apiRequest<{ user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  logout: () =>
    apiRequest<null>('/auth/logout', {
      method: 'POST',
      skipAuthRefresh: true,
    }),

  me: () => apiRequest<{ user: User; settings: UserSettings }>('/auth/me'),
};
