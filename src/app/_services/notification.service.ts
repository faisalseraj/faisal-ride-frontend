import { call } from '.';

export interface Notification {
  _id: string;
  type: string;
  category: string;
  title: string;
  message: string;
  data?: any;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
  priority: string;
  source: string;
  link?: string;
}

export interface NotificationStats {
  total: number;
  unread: number;
  byCategory: Record<string, number>;
  byPriority: Record<string, number>;
  recentCount: number;
}

export interface NotificationPreferences {
  categories: Record<string, boolean>;
  types: Record<string, boolean>;
  emailEnabled: boolean;
  pushEnabled: boolean;
}

export interface CreateNotificationData {
  userId: string;
  type: string;
  category: string;
  title: string;
  message: string;
  data?: any;
  priority?: string;
  source?: string;
  sourceId?: string;
  metadata?: any;
  expiresAt?: string;
}

export interface NotificationFilters {
  page?: number;
  limit?: number;
  category?: string;
  type?: string;
  isRead?: boolean;
  priority?: string;
  search?: string;
}

// Get notifications for the current user
export const getNotifications = async (filters: NotificationFilters = {}) => {
  return call<{
    results: Notification[];
    page: number;
    limit: number;
    totalPages: number;
    totalResults: number;
  }>({
    path: '/notifications',
    method: 'GET',
    query: {
      page: filters.page?.toString() || '1',
      limit: filters.limit?.toString() || '20',
      ...(filters.category && { category: filters.category }),
      ...(filters.type && { type: filters.type }),
      ...(filters.isRead !== undefined && { isRead: filters.isRead.toString() }),
      ...(filters.priority && { priority: filters.priority }),
      ...(filters.search && { search: filters.search }),
    },
  });
};

// Get unread notification count
export const getUnreadCount = async () => {
  return call<{ unreadCount: number }>({
    path: '/notifications/unread-count',
    method: 'GET',
  });
};

// Mark a notification as read
export const markAsRead = async (notificationId: string) => {
  return call<Notification>({
    path: `/notifications/${notificationId}/mark-read`,
    method: 'POST',
  });
};

// Mark all notifications as read
export const markAllAsRead = async () => {
  return call<{ markedAsRead: number }>({
    path: '/notifications/mark-all-read',
    method: 'POST',
  });
};

// Delete a notification
export const deleteNotification = async (notificationId: string) => {
  return call<null>({
    path: `/notifications/${notificationId}`,
    method: 'DELETE',
  });
};

// Get notification by ID
export const getNotificationById = async (notificationId: string) => {
  return call<Notification>({
    path: `/notifications/${notificationId}`,
    method: 'GET',
  });
};

// Update notification
export const updateNotification = async (notificationId: string, data: Partial<Notification>) => {
  return call<Notification>({
    path: `/notifications/${notificationId}`,
    method: 'PATCH',
    data,
  });
};

// Get notification statistics
export const getNotificationStats = async () => {
  return call<NotificationStats>({
    path: '/notifications/stats',
    method: 'GET',
  });
};

// Get notification preferences
export const getNotificationPreferences = async () => {
  return call<NotificationPreferences>({
    path: '/notifications/preferences',
    method: 'GET',
  });
};

// Create a notification (admin/system use)
export const createNotification = async (data: any) => {
  return call<Notification>({
    path: '/notifications',
    method: 'POST',
    data,
  });
};
