'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { authService } from '@/services/auth.service';
import type { ApiHealth } from '@/types';

export function useHealth() {
  return useQuery<ApiHealth>({
    queryKey: ['api-health'],
    queryFn: () => authService.health(),
    staleTime: 60 * 1000,
    retry: 1,
  });
}

export function useAuth() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['auth-me'],
    queryFn: () => authService.me(),
    retry: false,
    staleTime: 60 * 1000,
  });

  const logout = async () => {
    await authService.logout();
    queryClient.clear();
  };

  return {
    user: query.data?.user ?? null,
    settings: query.data?.settings ?? null,
    isLoading: query.isLoading,
    isAuthenticated: Boolean(query.data?.user),
    error: query.error,
    refetch: query.refetch,
    logout,
  };
}
