'use client';

import { useEffect, useRef, useState } from 'react';

import { routes } from '@/app/_routes/routes';
import { toaster } from '@/components/ui/toaster';
import { useGetTowRequestsIDs } from './useGetTowRequestIDs';
import { useQueryClient } from '@tanstack/react-query';
import { useSelf } from './useSelf';
import { useSocketContext } from '../_context/SocketContext';
import { useTowRequestAssignment } from '../_context/TowRequestAssignmentContext';

export const useTowRequestSocket = () => {
  const { socket } = useSocketContext();
  const { self } = useSelf();
  const [socketJoined, setSocketJoined] = useState(false);
  const queryClient = useQueryClient();
  const { ids } = useGetTowRequestsIDs();
  const { showAssignmentModal } = useTowRequestAssignment();
  const joinedRoomsRef = useRef<Set<string>>(new Set());
  const processedNotificationsRef = useRef<Set<string>>(new Set());
  const listenersSetupRef = useRef<boolean>(false);

  // Generic notification configuration
  const notificationConfig = {
    types: {
      success: ['requestCreated', 'requestAccepted', 'requestCompleted', 'completionConfirmed', 'new', 'invitationReceived', 'vehiclePickedUp'],
      warning: ['requestApprovalPending', 'requestReassigned', 'pending'],
      error: ['requestEscalated', 'requestRejected', 'requestCancelled', 'autoReassignFailed', 'deleted', 'discarded'],
      info: [
        'requestAssigned',
        'vinUploaded',
        'operatorLocationUpdate',
        'liveLocationUpdated',
        'statusUpdated',
        'updated',
        'accepted',
      ],
    },
    titles: {
      requestCreated: 'New Tow Request Created',
      requestApprovalPending: 'Approval Pending',
      requestEscalated: 'Request Escalated',
      requestAssigned: 'Request Assigned',
      requestAccepted: 'Request Accepted',
      requestRejected: 'Request Rejected',
      requestCancelled: 'Request Cancelled',
      requestCompleted: 'Tow Completed',
      requestReassigned: 'Request Reassigned',
      liveLocationUpdated: 'Live Location Updated',
      statusUpdated: 'Status Updated',
      invitationReceived: 'New Invitation',
      pending: 'Transfer Pending',
      accepted: 'Transfer Accepted',
      discarded: 'Transfer Discarded',
      new: 'New Tow Request',
      updated: 'Tow Request Updated',
      deleted: 'Tow Request Deleted',
      vehiclePickedUp: 'Vehicle Picked Up',
    },
    buttons: {
      requestCreated: 'View New Request',
      requestApprovalPending: 'Review Request',
      requestEscalated: 'Handle Escalation',
      requestAssigned: 'View Assignment',
      requestAccepted: 'Start Tow',
      requestRejected: 'View Details',
      requestCancelled: 'View Details',
      requestCompleted: 'View Invoice',
      requestReassigned: 'View Reassignment',
      liveLocationUpdated: 'Track Live Location',
      statusUpdated: 'View Status',
      invitationReceived: 'View Invitation',
      pending: 'Review Transfer',
      accepted: 'View Accepted Transfer',
      discarded: 'View Details',
      vehiclePickedUp: 'View Details',
      default: 'View Details',
    },
  };

  // Generic helper functions
  const getNotificationType = (type: string) => {
    for (const [notificationType, types] of Object.entries(notificationConfig.types)) {
      if (types.includes(type)) return notificationType;
    }
    return 'success';
  };

  const getNotificationTitle = (type: string) => {
    return notificationConfig.titles[type as keyof typeof notificationConfig.titles] || 'Tow Request Notification';
  };

  const getButtonText = (type: string, data: any) => {
    if (data.buttonText) return data.buttonText;
    return notificationConfig.buttons[type as keyof typeof notificationConfig.buttons] || notificationConfig.buttons.default;
  };

  const getNotificationLink = (type: string, data: any, towRequestId?: string) => {
    if (data.link) return data.link;

    if (type === 'invitationReceived') {
      const token = data.token || data.data?.token;
      if (token) return routes.towRequest.invite(token);
    }

    if (towRequestId) {
      return self?.userType?.includes('tow-company')
        ? routes.towRequest.details(towRequestId)
        : `/tow-requests?towRequestId=${towRequestId}`;
    }

    return '/tow-requests';
  };

  // Check if user is currently on a tow request page
  const isOnTowRequestPage = (towRequestId: string) => {
    if (typeof window === 'undefined') return false;
    return (
      window.location.pathname.includes(`/tow-requests/${towRequestId}`) ||
      window.location.pathname.includes(`/tow-request?towRequestId=${towRequestId}`)
    );
  };

  // Update tow request data gracefully
  const updateTowRequestData = (notification: any, towRequestId: string) => {
    // Extract the actual tow request data from the notification
    // The notification object has structure: { updatedBy, id, message, status, towRequest, type, ... }
    // We need to use notification.towRequest, not the full notification object
    const towRequestData = notification?.towRequest;
    
    if (!towRequestData) {
      // If no tow request data in notification, refetch to get fresh data
      console.log('No towRequest data in notification, refetching...', towRequestId);
      refetchTowRequest(towRequestId);
      return;
    }

    // Validate that the data looks like a tow request (has expected fields)
    if (towRequestData._id || towRequestData.id || towRequestData.status) {
      queryClient.setQueryData(['tow-request', towRequestId], towRequestData);
    } else {
      // Data doesn't look valid, refetch instead
      console.log('Invalid towRequest data structure, refetching...', towRequestId);
      refetchTowRequest(towRequestId);
    }
  };

  // Invalidate queries helper

  const refetchTowRequest = (towRequestId: string) => {
    queryClient.refetchQueries({
      predicate: ({ queryKey }) => {
        return queryKey[0] === 'tow-request' && queryKey[1] === towRequestId;
      },
    });
  };

  const invalidateQueries = (towRequestId: string, notificationType?: string) => {
    // Always invalidate pending invites for invitation-related notifications
    if (notificationType === 'invitationReceived' || notificationType === 'invitationCancelled' || notificationType === 'pending' || notificationType === 'accepted' || notificationType === 'discarded') {
      queryClient.invalidateQueries({ queryKey: ['pending-tow-invites'] });
    }

    if (!isOnTowRequestPage(towRequestId)) {
      queryClient.invalidateQueries({
        predicate: ({ queryKey }) => {
          return (
            queryKey[0] === 'all TowRequests' ||
            queryKey[0] === 'all tow requests' ||
            queryKey[0] === 'tow-request-ids' ||
            queryKey[0] === 'tow-request' ||
            queryKey[0] === 'towRequests' || // Add support for towRequestKeys pattern
            queryKey[0] === 'get my tow company employees' ||
            queryKey[0] === 'invite-validation' ||
            queryKey[0] === 'discard-invite'
          );
        },
      });
    }
  };

  useEffect(() => {
    const handleConnect = () => {
      if (process.env.NODE_ENV === 'development') {
        console.log('Socket connected, resetting joined rooms');
      }
      joinedRoomsRef.current.clear();
      processedNotificationsRef.current.clear();
      listenersSetupRef.current = false;
      setSocketJoined(false);

      if ((self?._id || self?.id) && socket && socket?.emit) {
        setSocketJoined(true);
        const userId = self?._id || self?.id;

        // Join user room for personal notifications
        if (!joinedRoomsRef.current.has(`user-${userId}`)) {
          socket?.emit('joinUserRoom', { userId });
          joinedRoomsRef.current.add(`user-${userId}`);
        }

        // Join tow request rooms
        if (ids?.length > 0) {
          ids?.forEach((towRequestId) => {
            if (!joinedRoomsRef.current.has(`tow-request-${towRequestId}`)) {
              socket?.emit('joinTowRequestRoom', { towRequestId });
              joinedRoomsRef.current.add(`tow-request-${towRequestId}`);
            }
          });
        }
      }
    };

    // Clean up existing listeners before adding new ones
    const cleanupListeners = () => {
      if (socket) {
        const userId = self?._id || self?.id;

        // Remove all existing listeners
        socket.off('connect');
        socket.off(`user-${userId}`);

        if (ids) {
          ids.forEach((towRequestId) => {
            socket.off(`tow-request-${towRequestId}`);
          });
        }
      }
    };

    // Generic notification handler
    const handleNotification = (type: string) => (notification: any) => {
      if (process.env.NODE_ENV === 'development') {
        console.log('Notification received:', type);
      }

      if (notification.isLocationUpdate) {
        const towRequestId = notification.towRequestId;
        if (self?.userType === 'tow-company-employee' && self?.isTowOperator) {
          toaster.create({
            title: 'Live Location Updated',
            description: 'Your location has been updated successfully',
            type: 'success',
            duration: 1000,
          });
        }

        updateTowRequestData(notification, towRequestId);

        return;
      }
      const towRequestId = notification.id || notification._id;

      // Create a unique key for deduplication
      const notificationKey = `${notification.type}-${towRequestId}-${notification.updatedBy}-${notification.message}`;

      // Check if we've already processed this notification
      if (processedNotificationsRef.current.has(notificationKey)) {
        if (process.env.NODE_ENV === 'development') {
          console.log('Duplicate notification ignored:', notificationKey);
        }
        return;
      }

      // Mark this notification as processed
      processedNotificationsRef.current.add(notificationKey);

      // Clean up old notifications (keep only last 100 to prevent memory leaks)
      if (processedNotificationsRef.current.size > 100) {
        const notificationsArray = Array.from(processedNotificationsRef.current);
        processedNotificationsRef.current.clear();
        notificationsArray.slice(-50).forEach((key) => processedNotificationsRef.current.add(key));
      }

      // Handle assignment modal for tow operators
      if (notification.type === 'requestAssigned' && self?.userType === 'tow-company-employee' && self?.isTowOperator) {
        showAssignmentModal(notification.towRequest || notification);

        toaster.create({
          title: '🚛 New Tow Assignment',
          description: `You've been assigned tow request ${towRequestId}`,
          type: 'info',
          duration: 0,
          persistent: true,
          link: {
            href: routes.towRequest.details(towRequestId),
            label: 'View Details',
            prefetch: true,
          },
        } as any);

        if (towRequestId) {
          updateTowRequestData(notification, towRequestId);
        }
        invalidateQueries(towRequestId, notification.type);
        return;
      }

      // Skip chat notifications - handled by ChatContext
      if (notification.type === 'chat_message_received' || notification.category === 'chat') {
        return;
      }

      // Handle other notifications
      if (notification.updatedBy !== self?.id) {
        const link = getNotificationLink(notification.type, notification, towRequestId);
        toaster.create({
          title: getNotificationTitle(notification.type),
          description: notification?.message || `Updates received on Tow request `,
          type: getNotificationType(notification.type),
          duration: 10000,
          link: {
            href: link,
            label: getButtonText(notification.type, notification),
            prefetch: true,
          },
        } as any);
      }

      if (towRequestId) {
        updateTowRequestData(notification, towRequestId);
      }
      invalidateQueries(towRequestId, notification.type);
    };

    // Clean up existing listeners first
    cleanupListeners();

    if (socket && !listenersSetupRef.current) {
      // Add listeners only once
      socket.on('connect', handleConnect);
      socket.on(`user-${self?._id || self?.id}`, handleNotification('user-notification'));

      if (ids) {
        ids.forEach((towRequestId) => {
          socket.on(`tow-request-${towRequestId}`, handleNotification('tow-request-notification'));
        });
      }

      listenersSetupRef.current = true;
    }

    // Trigger socket connection if not already connected
    if (!socketJoined && (self?._id || self?.id) && socket && socket?.emit) {
      if (!socket.connected) {
        console.log('🔌 Socket not connected, attempting to connect...');
        socket.connect();
      } else {
        // If already connected, trigger the connect handler to join rooms
        handleConnect();
      }
    }

    // Cleanup function
    return () => {
      cleanupListeners();

      // Clear processed notifications on cleanup
      processedNotificationsRef.current.clear();

      // Reset listeners setup flag
      listenersSetupRef.current = false;
    };
  }, [self?._id, self?.id, socket?.id, ids?.length, queryClient, showAssignmentModal]);

  return {
    socket,
    socketJoined,
  };
};
