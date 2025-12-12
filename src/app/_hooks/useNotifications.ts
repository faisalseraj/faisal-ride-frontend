import * as notificationService from '@/app/_services/notification.service';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSelf } from './useSelf';

export const useNotifications = (filters: notificationService.NotificationFilters = {}) => {
  const queryClient = useQueryClient();
  const { self } = useSelf();

  const {
    data,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['notifications', filters],
    queryFn: () => notificationService.getNotifications(filters),
    enabled: !!self?.id,
  });

  const markAsReadMutation = useMutation({
    mutationFn: notificationService.markAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unread-count'] });
    },
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: notificationService.markAllAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unread-count'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: notificationService.deleteNotification,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unread-count'] });
    },
  });

  return {
    notifications: data?.results || [],
    pagination: {
      page: data?.page || 1,
      limit: data?.limit || 20,
      totalPages: data?.totalPages || 0,
      totalResults: data?.totalResults || 0,
    },
    isLoading,
    error,
    refetch,
    markAsRead: markAsReadMutation.mutate,
    markAllAsRead: markAllAsReadMutation.mutate,
    deleteNotification: deleteMutation.mutate,
    isMarkingAsRead: markAsReadMutation.isPending,
    isMarkingAllAsRead: markAllAsReadMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
};

export const useUnreadCount = () => {
  const { self } = useSelf();

  const { data, isLoading, error } = useQuery({
    queryKey: ['unread-count'],
    queryFn: notificationService.getUnreadCount,
    enabled: !!self?.id,
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  return {
    unreadCount: data?.unreadCount || 0,
    isLoading,
    error,
  };
};

export const useNotificationStats = () => {
  const { self } = useSelf();

  const { data, isLoading, error } = useQuery({
    queryKey: ['notification-stats'],
    queryFn: notificationService.getNotificationStats,
    enabled: !!self?.id,
  });

  return {
    stats: data,
    isLoading,
    error,
  };
};

export const useNotificationPreferences = () => {
  const { self } = useSelf();

  const { data, isLoading, error } = useQuery({
    queryKey: ['notification-preferences'],
    queryFn: notificationService.getNotificationPreferences,
    enabled: !!self?.id,
  });

  return {
    preferences: data,
    isLoading,
    error,
  };
};
