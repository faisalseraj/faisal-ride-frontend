import { getTotalUnreadCount } from '@/app/_services/chat.service';
import { useQuery } from '@tanstack/react-query';
import { useSelf } from './useSelf';

export const useUnreadMessages = () => {
  const { self } = useSelf();
  
  const {
    data: unreadCount = 0,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['unread-messages', self?.id],
    queryFn: getTotalUnreadCount,
    enabled: !!self?.id,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    staleTime: 30000, // 30 seconds
    retry: 1,
  });

  return {
    unreadCount,
    isLoading,
    error,
    refetch,
  };
};
