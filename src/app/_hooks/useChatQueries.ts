import {
  ChatMessage,
  ChatRoom,
  CreateRoomRequest,
  SendMessageRequest,
  addParticipant,
  createDirectChat,
  createRoom,
  createTowRequestChat,
  deleteMessage,
  editMessage,
  getDirectChats,
  getRoomById,
  getRoomMessages,
  getUnreadCount,
  getUserRooms,
  markAllRoomsAsRead,
  markRoomAsRead,
  removeParticipant,
  sendMessage,
} from '../_services/chat.service';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSelf } from './useSelf';

// Query Keys
export const chatKeys = {
  all: ['chat'] as const,
  rooms: () => [...chatKeys.all, 'rooms'] as const,
  room: (id: string) => [...chatKeys.rooms(), id] as const,
  messages: (roomId: string) => [...chatKeys.all, 'messages', roomId] as const,
  unreadCount: (roomId: string) => [...chatKeys.all, 'unreadCount', roomId] as const,
  directChats: () => [...chatKeys.all, 'directChats'] as const,
};

// ---------- Query Hooks (GET operations) ----------

// Get user's chat rooms
export const useUserRooms = () => {
  console.log('🔍 useUserRooms: Hook called');
  const { self } = useSelf();
  return useQuery({
    queryKey: chatKeys.rooms(),
    queryFn: () => {
      console.log('🔍 useUserRooms: Query function executing');
      return getUserRooms();
    },
    enabled: Boolean(self?.id || self?._id),
    staleTime: 5 * 60 * 1000, // 5 minutes - increase stale time
    gcTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: false, // Prevent refetch on window focus
    refetchOnMount: false, // Prevent refetch on mount if data exists
    refetchOnReconnect: false, // Prevent refetch on reconnect
  });
};

// Get room by ID
export const useRoom = (roomId: string, enabled = true) => {
  return useQuery({
    queryKey: chatKeys.room(roomId),
    queryFn: () => getRoomById(roomId),
    enabled: enabled && !!roomId,
    staleTime: 2 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });
};

// Get room messages
export const useRoomMessages = (roomId: string, page = 1, limit = 50, enabled = true) => {
  console.log('🔍 useRoomMessages: Hook called', {
    roomId,
    page,
    limit,
    enabled,
    isEnabled: enabled && !!roomId,
  });

  return useQuery({
    queryKey: [...chatKeys.messages(roomId), { page, limit }],
    queryFn: () => {
      console.log('🔍 useRoomMessages: Query function executing', { roomId, page, limit });
      return getRoomMessages(roomId, page, limit);
    },
    enabled: enabled && !!roomId,
    staleTime: 5 * 60 * 1000, // 5 minutes - increase stale time to prevent excessive refetching
    gcTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: false, // Prevent refetch on window focus
    refetchOnMount: false, // Prevent refetch on mount if data exists
    refetchOnReconnect: false, // Prevent refetch on reconnect
  });
};

// Get unread count for a room
export const useUnreadCount = (roomId: string, enabled = true) => {
  return useQuery({
    queryKey: chatKeys.unreadCount(roomId),
    queryFn: () => getUnreadCount(roomId),
    enabled: enabled && !!roomId,
    staleTime: 30 * 1000, // 30 seconds
    gcTime: 2 * 60 * 1000, // 2 minutes
    refetchInterval: 30 * 1000, // Refetch every 30 seconds
  });
};

// Get direct chats
export const useDirectChats = (enabled = true) => {
  return useQuery({
    queryKey: chatKeys.directChats(),
    queryFn: getDirectChats,
    enabled,
    staleTime: 2 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });
};

// ---------- Mutation Hooks (POST/PUT/DELETE operations) ----------

// Create room
export const useCreateRoom = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (roomData: CreateRoomRequest) => createRoom(roomData),
    onSuccess: (newRoom) => {
      // Invalidate and refetch rooms list
      queryClient.invalidateQueries({ queryKey: chatKeys.rooms() });

      // Add the new room to cache
      if (newRoom) {
        queryClient.setQueryData(chatKeys.room(newRoom.id), newRoom);
      }
    },
  });
};

// Add participant to room
export const useAddParticipant = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ roomId, participantId }: { roomId: string; participantId: string }) =>
      addParticipant(roomId, participantId),
    onSuccess: (_, { roomId }) => {
      // Invalidate room data to refetch updated participants
      queryClient.invalidateQueries({ queryKey: chatKeys.room(roomId) });
      queryClient.invalidateQueries({ queryKey: chatKeys.rooms() });
    },
  });
};

// Remove participant from room
export const useRemoveParticipant = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ roomId, participantId }: { roomId: string; participantId: string }) =>
      removeParticipant(roomId, participantId),
    onSuccess: (_, { roomId }) => {
      // Invalidate room data to refetch updated participants
      queryClient.invalidateQueries({ queryKey: chatKeys.room(roomId) });
      queryClient.invalidateQueries({ queryKey: chatKeys.rooms() });
    },
  });
};

// Send message
export const useSendMessage = () => {
  const queryClient = useQueryClient();
  console.log('🔍 useSendMessage: Hook called');
  return useMutation({
    mutationFn: (messageData: SendMessageRequest) => sendMessage(messageData),
    onSuccess: (newMessage, { roomId }) => {
      if (newMessage) {
        // Add message to cache
        queryClient.setQueriesData({ queryKey: chatKeys.messages(roomId) }, (oldMessages: ChatMessage[] | undefined) => {
          return oldMessages ? [...oldMessages, newMessage] : [newMessage];
        });
        // Update room's last message
        queryClient.setQueryData(chatKeys.room(roomId), (oldRoom: ChatRoom | undefined) => {
          if (!oldRoom) return oldRoom;
          return {
            ...oldRoom,
            lastMessage: {
              id: newMessage.id,
              content: newMessage.content,
              senderId: newMessage.sender.id,
              senderName: newMessage.sender.name,
              messageType: newMessage.messageType,
              createdAt: newMessage.createdAt,
            },
          };
        });

        // Invalidate rooms list to update last message
        queryClient.invalidateQueries({ queryKey: chatKeys.rooms() });
      }
    },
    onError: (error, { roomId }) => {
      console.log('🔍 useSendMessage: On error', { error, roomId });
    },
  });
};

// Mark room as read
export const useMarkRoomAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (roomId: string) => markRoomAsRead(roomId),
    onSuccess: (_, roomId) => {
      // Update room's unread count to 0
      queryClient.setQueryData(chatKeys.room(roomId), (oldRoom: ChatRoom | undefined) => {
        if (!oldRoom) return oldRoom;
        return { ...oldRoom, unreadCount: 0 };
      });

      // Invalidate unread count query
      queryClient.invalidateQueries({ queryKey: chatKeys.unreadCount(roomId) });

      // Invalidate rooms list to update unread count
      queryClient.invalidateQueries({ queryKey: chatKeys.rooms() });
    },
  });
};

// Edit message
export const useEditMessage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ messageId, content }: { messageId: string; content: string }) => editMessage(messageId, content),
    onSuccess: (updatedMessage, { messageId }) => {
      if (updatedMessage) {
        // Update message in cache
        queryClient.setQueriesData(
          { queryKey: chatKeys.messages(updatedMessage.roomId) },
          (oldMessages: ChatMessage[] | undefined) => {
            if (!oldMessages) return oldMessages;
            return oldMessages.map((msg) => (msg.id === messageId ? updatedMessage : msg));
          }
        );
      }
    },
  });
};

// Delete message
export const useDeleteMessage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (messageId: string) => deleteMessage(messageId),
    onSuccess: (_, messageId) => {
      // Find which room this message belongs to and update cache
      queryClient.setQueriesData({ queryKey: chatKeys.all, exact: false }, (oldData: any) => {
        if (Array.isArray(oldData)) {
          return oldData.map((msg: ChatMessage) => (msg.id === messageId ? { ...msg, isDeleted: true } : msg));
        }
        return oldData;
      });
    },
  });
};

// Create direct chat
export const useCreateDirectChat = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (targetUserId: string) => createDirectChat(targetUserId),
    onSuccess: (newRoom) => {
      // Invalidate and refetch rooms list
      queryClient.invalidateQueries({ queryKey: chatKeys.rooms() });
      queryClient.invalidateQueries({ queryKey: chatKeys.directChats() });

      // Add the new room to cache
      if (newRoom) {
        queryClient.setQueryData(chatKeys.room(newRoom.id), newRoom);
      }
    },
    onError: (error) => {
      console.error('Failed to create direct chat:', error);
    },
  });
};

// Create tow request chat
export const useCreateTowRequestChat = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (towRequestId: string) => createTowRequestChat(towRequestId),
    onSuccess: (newRoom) => {
      // Invalidate and refetch rooms list
      queryClient.invalidateQueries({ queryKey: chatKeys.rooms() });

      // Add the new room to cache
      if (newRoom) {
        queryClient.setQueryData(chatKeys.room(newRoom.id), newRoom);
      }
    },
  });
};

// Mark all rooms as read
export const useMarkAllRoomsAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => markAllRoomsAsRead(),
    onSuccess: (result) => {
      if (result?.markedRooms) {
        // Update all rooms' unread count to 0
        queryClient.setQueryData(chatKeys.rooms(), (oldRooms: ChatRoom[] | undefined) => {
          if (!oldRooms) return oldRooms;
          return oldRooms.map((room) => ({ ...room, unreadCount: 0 }));
        });

        // Invalidate all unread count queries
        queryClient.invalidateQueries({ queryKey: ['unread-messages'] });
      }
    },
  });
};
