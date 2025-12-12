import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSelf } from './useSelf';
import { useSocketContext } from '../_context/SocketContext';

/**
 * Hook to handle real-time updates for tow request notification counts
 * Listens to tow request status changes and updates the user's notification count
 */
export const useTowRequestNotifications = () => {
  const { socket } = useSocketContext();
  const { self } = useSelf();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!socket || !self?.id) return;

    console.log('🔔 useTowRequestNotifications: Setting up tow request notification listeners');

    // Listen for tow request status changes
    // const handleTowRequestStatusChange = (data: {
    //   towRequestId: string;
    //   oldStatus: string;
    //   newStatus: string;
    //   userId: string;
    // }) => {
    //   console.log('🔔 useTowRequestNotifications: Tow request status changed', data);
      
    //   // Only update if this affects the current user
    //   if (data.userId === self.id || self.userType === 'admin') {
    //     console.log('🔔 useTowRequestNotifications: Updating notification count for user', self.id);
        
    //     // Invalidate and refetch user data to get updated notification counts
    //     queryClient.invalidateQueries({ queryKey: ['self'] });
        
    //     // Also invalidate tow request queries to ensure data consistency
    //     queryClient.invalidateQueries({ queryKey: ['tow-requests'] });
    //     queryClient.invalidateQueries({ queryKey: ['admin-dashboard-tow-request-counts'] });
    //   }
    // };

    // Listen for new tow request creation
    const handleNewTowRequest = (data: {
      towRequest: any;
      affectedUsers: string[];
    }) => {
      console.log('🔔 useTowRequestNotifications: New tow request created', data);
      
      // Check if current user is affected
      if (data.affectedUsers.includes(self?.id || self?._id || '') || self.userType === 'admin') {
        console.log('🔔 useTowRequestNotifications: Updating notification count for new request');
        
        // Invalidate and refetch user data
        queryClient.invalidateQueries({ queryKey: ['self'] });
        queryClient.invalidateQueries({ queryKey: ['tow-requests'] });
        queryClient.invalidateQueries({ queryKey: ['admin-dashboard-tow-request-counts'] });
      }
    };

    // Listen for tow request assignment changes
    const handleTowRequestAssignment = (data: {
      towRequestId: string;
      assignedTo: string;
      previousAssignedTo?: string;
    }) => {
      console.log('🔔 useTowRequestNotifications: Tow request assignment changed', data);
      
      // Update if user is the new assignee or was the previous assignee
      if (data.assignedTo === self.id || data.previousAssignedTo === self.id || self.userType === 'admin') {
        console.log('🔔 useTowRequestNotifications: Updating notification count for assignment change');
        
        queryClient.invalidateQueries({ queryKey: ['self'] });
        queryClient.invalidateQueries({ queryKey: ['tow-requests'] });
        queryClient.invalidateQueries({ queryKey: ['admin-dashboard-tow-request-counts'] });
      }
    };

    // Register socket listeners
    // socket.on('towRequestStatusChanged', handleTowRequestStatusChange);
    socket.on('newTowRequest', handleNewTowRequest);
    socket.on('towRequestAssigned', handleTowRequestAssignment);

    // Cleanup listeners on unmount
    return () => {
      console.log('🔔 useTowRequestNotifications: Cleaning up tow request notification listeners');
      // socket.off('towRequestStatusChanged', handleTowRequestStatusChange);
      socket.off('newTowRequest', handleNewTowRequest);
      socket.off('towRequestAssigned', handleTowRequestAssignment);
    };
  }, [socket, self?.id, self?.userType, queryClient]);

  return null; // This hook doesn't return anything, it just sets up listeners
};
