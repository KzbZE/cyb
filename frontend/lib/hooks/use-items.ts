import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../api-client';
import type { Item, PaginatedResponse, QueryParams, ItemStats } from '@/types';

export function useItems(params: QueryParams = {}) {
  return useQuery({
    queryKey: ['items', params],
    queryFn: async () => {
      const { data } = await apiClient.get<PaginatedResponse<Item>>('/items', {
        params,
      });
      return data;
    },
  });
}

export function useItem(id: string) {
  return useQuery({
    queryKey: ['items', id],
    queryFn: async () => {
      const { data } = await apiClient.get<Item>(`/items/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

export function useItemStats() {
  return useQuery({
    queryKey: ['items', 'stats'],
    queryFn: async () => {
      const { data } = await apiClient.get<ItemStats>('/items/stats');
      return data;
    },
  });
}

export function useUpdateItemStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { data } = await apiClient.patch(`/items/${id}/status`, { status });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
    },
  });
}

export function useMarkItemAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, userId }: { id: string; userId: string }) => {
      const { data } = await apiClient.patch(`/items/${id}/read`, { userId });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
    },
  });
}
