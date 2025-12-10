'use client';

import { ChatMessage, ChatRoom } from '../_services/chat.service';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  useAddParticipant,
  useCreateDirectChat,
  useCreateRoom,
  useCreateTowRequestChat,
  useDeleteMessage,
  useEditMessage,
  useMarkRoomAsRead,
  useRemoveParticipant,
  useRoom,
  useRoomMessages,
  useSendMessage,
  useUnreadCount,
  useUserRooms,
} from '../_hooks/useChatQueries';

import { chatKeys } from '../_hooks/useChatQueries';
import { usePathname } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { useSelf } from '../_hooks/useSelf';
import { useSocketContext } from './SocketContext';

interface ChatContextType {
  // State
  rooms: ChatRoom[];
  currentRoom: ChatRoom | null;
  messages: ChatMessage[];
  onlineUsers: { id: string; name: string; email: string; avatar?: string }[];
  typingUsers: { userId: string; name: string; isTyping: boolean }[];
  isLoading: boolean;
  error: string | null;

  // Actions
  setCurrentRoom: (room: ChatRoom | null) => void;
  loadRooms: () => Promise<void>;
  loadMessages: (roomId: string) => Promise<void>;
  sendMessage: (
    content: string,
    messageType?: 'text' | 'image' | 'file' | 'system',
    replyTo?: string,
    metadata?: any
  ) => Promise<void>;
  markAsRead: (roomId: string) => Promise<void>;
  editMessage: (messageId: string, content: string) => Promise<void>;
  deleteMessage: (messageId: string) => Promise<void>;
  createRoom: (roomData: any) => Promise<ChatRoom>;
  createDirectChat: (targetUserId: string) => Promise<ChatRoom>;
  createTowRequestChat: (towRequestId: string) => Promise<ChatRoom>;
  getTowRequestChatRoom: (towRequestId: string) => Promise<ChatRoom | null>;
  joinRoom: (roomId: string) => void;
  leaveRoom: (roomId: string) => void;
  setTyping: (isTyping: boolean) => void;
  clearError: () => void;
  updateRoomName: (roomId: string, name: string) => Promise<void>;
  refetchRooms: () => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider = ({ children }: { children: React.ReactNode }) => {
  const { socket } = useSocketContext();
  const { self } = useSelf();
  const queryClient = useQueryClient();
  const pathname = usePathname();

  // State
  const [currentRoom, setCurrentRoom] = useState<ChatRoom | null>(null);
  const [onlineUsers, setOnlineUsers] = useState<{ id: string; name: string; email: string; avatar?: string }[]>([]);
  const [typingUsers, setTypingUsers] = useState<{ userId: string; name: string; isTyping: boolean }[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Debug sequence counter
  const sequenceRef = useRef(0);
  const getNextSequence = () => ++sequenceRef.current;

  // Typing timeout ref
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const debouncedMarkAsReadTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastMarkAsReadTimeRef = useRef<number>(0);

  // React Query hooks
  const { data: roomsData, isLoading: isLoadingRooms, error: roomsError, refetch: refetchRooms } = useUserRooms();
  const {
    data: messagesData,
    isLoading: isLoadingMessages,
    error: messagesError,
  } = useRoomMessages(currentRoom?.id || '', undefined, undefined, !!currentRoom?.id);
  // Ensure we always return arrays, never null
  const rooms = roomsData || [];
  const messages = messagesData || [];

  // Mutations
  const createRoomMutation = useCreateRoom();
  const createDirectChatMutation = useCreateDirectChat();
  const sendMessageMutation = useSendMessage();
  const markAsReadMutation = useMarkRoomAsRead();
  const editMessageMutation = useEditMessage();
  const deleteMessageMutation = useDeleteMessage();
  const createTowRequestChatMutation = useCreateTowRequestChat();

  // Combined loading state
  const isLoading = isLoadingRooms || isLoadingMessages;

  // Combined error state
  const combinedError = error || roomsError?.message || messagesError?.message || null;

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Load user's chat rooms (now handled by React Query)
  const loadRooms = useCallback(async () => {
    // This is now handled by the useUserRooms hook
    // Keep for backward compatibility but it's a no-op
  }, []);

  // Load messages for a room (now handled by React Query)
  const loadMessages = useCallback(async (roomId: string) => {
    // This is now handled by the useRoomMessages hook
    // Keep for backward compatibility but it's a no-op
  }, []);

  // Send message
  // Function to update message cache after sending a message
  const updateMessageCache = useCallback(
    (message: ChatMessage, roomId: string) => {
      // Update messages cache
      queryClient.setQueriesData({ queryKey: chatKeys.messages(roomId) }, (oldMessages: ChatMessage[] | undefined) => {
        if (!oldMessages) return [message];

        // Check if message already exists to prevent duplicates
        const messageExists = oldMessages.some((msg) => msg.id === message.id);
        if (messageExists) return oldMessages;

        return [...oldMessages, message];
      });

      // Update room's last message
      queryClient.setQueryData(chatKeys.room(roomId), (oldRoom: ChatRoom | undefined) => {
        if (!oldRoom) return oldRoom;
        return {
          ...oldRoom,
          lastMessage: {
            id: message.id,
            content: message.content,
            messageType: message.messageType,
            createdAt: message.createdAt,
            sender: message.sender,
          },
          updatedAt: message.createdAt,
        };
      });

      // Update rooms list to show new last message
      queryClient.setQueryData(chatKeys.rooms(), (oldRooms: ChatRoom[] | undefined) => {
        if (!oldRooms) return oldRooms;
        return oldRooms.map((room) =>
          room.id === roomId
            ? {
                ...room,
                lastMessage: {
                  id: message.id,
                  content: message.content,
                  messageType: message.messageType,
                  createdAt: message.createdAt,
                  sender: message.sender,
                },
                updatedAt: message.createdAt,
              }
            : room
        );
      });
    },
    [queryClient]
  );

  const sendMessage = useCallback(
    async (
      content: string,
      messageType: 'text' | 'image' | 'file' | 'system' = 'text',
      replyTo?: string,
      metadata?: any
    ) => {
      if (!currentRoom || !self?.id) return;

      try {
        // Only use socket event for real-time updates - this will handle both storage and broadcasting
        if (socket) {
          socket.emit('chatEvent', {
            eventType: 'sendMessage',
            roomId: currentRoom.id,
            userId: self.id,
            payload: {
              content,
              messageType,
              replyTo,
              metadata,
            },
          });
          // Return immediately for socket events since they're fire-and-forget
          return;
        } else {
          // Fallback to HTTP API if socket is not available
          const result = await sendMessageMutation.mutateAsync({
            roomId: currentRoom.id,
            content,
            messageType,
            replyTo,
            metadata,
          });

          // Update cache with the sent message
          if (result?.id) {
            updateMessageCache(result, currentRoom.id);
          }
        }
      } catch (err: any) {
        setError(err.message || 'Failed to send message');
      }
    },
    [currentRoom, self?.id, socket, sendMessageMutation, updateMessageCache]
  );

  const updateRoomName = useCallback(
    async (roomId: string, name: string) => {
      try {
        const { updateRoomName: updateRoomNameService } = await import('../_services/chat.service');
        const updatedRoom = await updateRoomNameService(roomId, name);
        
        if (updatedRoom) {
          // Update the room in the cache
          queryClient.setQueriesData({ queryKey: chatKeys.rooms() }, (oldRooms: ChatRoom[] | undefined) => {
            if (!oldRooms) return oldRooms;
            return oldRooms.map((room) => 
              room.id === roomId ? { ...room, name: updatedRoom.name, updatedAt: updatedRoom.updatedAt } : room
            );
          });

          // Update current room if it's the same room
          if (currentRoom?.id === roomId) {
            setCurrentRoom({ ...currentRoom, name: updatedRoom.name, updatedAt: updatedRoom.updatedAt });
          }
        }
      } catch (error) {
        console.error('Error updating room name:', error);
        setError('Failed to update room name');
      }
    },
    [queryClient, currentRoom]
  );

  // Mark room as read with debouncing
  const markAsRead = useCallback(
    async (roomId: string) => {
      const seq = getNextSequence();
      console.log(`🔍 [${seq}] ChatContext: markAsRead called`, {
        roomId,
        selfId: self?.id,
        hasSocket: !!socket,
        socketConnected: socket?.connected,
      });

      if (!self?.id || !roomId) {
        console.log(`🔍 [${seq}] ChatContext: markAsRead aborted - missing self.id or roomId`);
        return;
      }

      // Only proceed if socket is connected to avoid unnecessary API calls
      if (!socket?.connected) {
        console.log(`🔍 [${seq}] ChatContext: markAsRead aborted - socket not connected`);
        return;
      }

      try {
        // Emit socket event for real-time updates
        console.log(`🔍 [${seq}] ChatContext: Emitting markAsRead socket event`);
        socket.emit('chatEvent', {
          eventType: 'markAsRead',
          roomId,
          userId: self.id,
        });

        // Use React Query mutation
        console.log(`🔍 [${seq}] ChatContext: Calling markAsReadMutation.mutateAsync`);
        await markAsReadMutation.mutateAsync(roomId);
        console.log(`🔍 [${seq}] ChatContext: markAsReadMutation completed successfully`);
      } catch (err: any) {
        console.error(`🔍 [${seq}] ChatContext: markAsRead error:`, err);
        setError(err.message || 'Failed to mark messages as read');
      }
    },
    [self?.id, socket, markAsReadMutation]
  );

  // Debounced version of markAsRead to prevent multiple rapid calls
  const debouncedMarkAsRead = useCallback(
    (roomId: string) => {
      const seq = getNextSequence();
      const now = Date.now();
      const timeSinceLastCall = now - lastMarkAsReadTimeRef.current;

      console.log(`🔍 [${seq}] ChatContext: debouncedMarkAsRead called`, {
        roomId,
        timeSinceLastCall,
        clearingPreviousTimeout: !!debouncedMarkAsReadTimeoutRef.current,
      });

      // Rate limiting: prevent calls more frequent than 1 second
      if (timeSinceLastCall < 1000) {
        console.log(`🔍 [${seq}] ChatContext: markAsRead rate limited - too soon since last call`);
        return;
      }

      if (debouncedMarkAsReadTimeoutRef.current) {
        clearTimeout(debouncedMarkAsReadTimeoutRef.current);
      }

      debouncedMarkAsReadTimeoutRef.current = setTimeout(() => {
        console.log(`🔍 [${seq}] ChatContext: debouncedMarkAsRead timeout executing`);
        lastMarkAsReadTimeRef.current = Date.now();
        markAsRead(roomId);
      }, 500); // Reduced to 500ms since it's the only markAsRead call now
    },
    [markAsRead]
  );

  // Edit message
  const editMessage = useCallback(
    async (messageId: string, content: string) => {
      if (!self?.id || !currentRoom) return;

      try {
        // Use socket event for real-time updates
        if (socket) {
          socket.emit('chatEvent', {
            eventType: 'editMessage',
            roomId: currentRoom.id,
            userId: self.id,
            payload: {
              messageId,
              content,
            },
          });
        } else {
          // Fallback to HTTP API if socket is not available
          await editMessageMutation.mutateAsync({ messageId, content });
        }
      } catch (err: any) {
        setError(err.message || 'Failed to edit message');
      }
    },
    [self?.id, currentRoom, socket, editMessageMutation]
  );

  // Delete message
  const deleteMessage = useCallback(
    async (messageId: string) => {
      if (!self?.id || !currentRoom) return;

      try {
        // Use socket event for real-time updates
        if (socket) {
          socket.emit('chatEvent', {
            eventType: 'deleteMessage',
            roomId: currentRoom.id,
            userId: self.id,
            payload: {
              messageId,
            },
          });
        } else {
          // Fallback to HTTP API if socket is not available
          await deleteMessageMutation.mutateAsync(messageId);
        }
      } catch (err: any) {
        setError(err.message || 'Failed to delete message');
      }
    },
    [self?.id, currentRoom, socket, deleteMessageMutation]
  );

  // Create room
  const createRoom = useCallback(
    async (roomData: any) => {
      if (!self?.id) throw new Error('User not authenticated');

      try {
        // Use React Query mutation
        const room = await createRoomMutation.mutateAsync(roomData);
        if (!room) throw new Error('Failed to create room');
        return room;
      } catch (err: any) {
        setError(err.message || 'Failed to create room');
        throw err;
      }
    },
    [self?.id, createRoomMutation]
  );

  // Create direct chat
  const createDirectChat = useCallback(
    async (targetUserId: string) => {
      if (!self?.id) throw new Error('User not authenticated');

      try {
        // Use React Query mutation
        const room = await createDirectChatMutation.mutateAsync(targetUserId);
        if (!room) throw new Error('Failed to create direct chat');
        return room;
      } catch (err: any) {
        setError(err.message || 'Failed to create direct chat');
        throw err;
      }
    },
    [self?.id, createDirectChatMutation]
  );

  // Create tow request chat
  const createTowRequestChat = useCallback(
    async (towRequestId: string) => {
      if (!self?.id) throw new Error('User not authenticated');

      try {
        // Emit socket event for real-time updates
        if (socket) {
          socket.emit('chatEvent', {
            eventType: 'createTowRequestChat',
            roomId: '', // Will be set by backend
            userId: self.id,
            payload: { towRequestId },
          });
        }

        // Use React Query mutation
        const room = await createTowRequestChatMutation.mutateAsync(towRequestId);
        if (!room) throw new Error('Failed to create tow request chat');
        return room;
      } catch (err: any) {
        setError(err.message || 'Failed to create tow request chat');
        throw err;
      }
    },
    [self?.id, socket, createTowRequestChatMutation]
  );

  // Get tow request chat room
  const getTowRequestChatRoom = useCallback(
    async (towRequestId: string) => {
      if (!self?.id) throw new Error('User not authenticated');

      try {
        const { getTowRequestChatRoom: getTowRequestChatRoomService } = await import('../_services/chat.service');
        const room = await getTowRequestChatRoomService(towRequestId);
        return room;
      } catch (err: any) {
        setError(err.message || 'Failed to get tow request chat room');
        throw err;
      }
    },
    [self?.id]
  );

  // Join room
  const joinRoom = useCallback(
    (roomId: string) => {
      const seq = getNextSequence();
      console.log(`🔍 [${seq}] ChatContext: joinRoom called`, {
        roomId,
        hasSocket: !!socket,
        socketConnected: socket?.connected,
        selfId: self?.id,
      });

      if (!socket || !self?.id) {
        console.log(`🔍 [${seq}] ChatContext: joinRoom aborted - missing socket or self.id`);
        return;
      }

      console.log(`🔍 [${seq}] ChatContext: Emitting joinRoom socket event`);
      socket.emit('chatEvent', {
        eventType: 'joinRoom',
        roomId,
        userId: self.id,
      });
    },
    [socket, self?.id]
  );

  // Leave room
  const leaveRoom = useCallback(
    (roomId: string) => {
      const seq = getNextSequence();
      console.log(`🔍 [${seq}] ChatContext: leaveRoom called`, {
        roomId,
        hasSocket: !!socket,
        socketConnected: socket?.connected,
        selfId: self?.id,
      });

      if (!socket || !self?.id) {
        console.log(`🔍 [${seq}] ChatContext: leaveRoom aborted - missing socket or self.id`);
        return;
      }

      console.log(`🔍 [${seq}] ChatContext: Emitting leaveRoom socket event`);
      socket.emit('chatEvent', {
        eventType: 'leaveRoom',
        roomId,
        userId: self.id,
      });
    },
    [socket, self?.id]
  );

  // Set typing indicator
  const setTyping = useCallback(
    (isTyping: boolean) => {
      if (!socket || !self?.id || !currentRoom) return;

      socket.emit('chatEvent', {
        eventType: 'typing',
        roomId: currentRoom.id,
        userId: self.id,
        payload: { isTyping },
      });

      // Clear previous timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      // Set timeout to stop typing indicator
      if (isTyping) {
        typingTimeoutRef.current = setTimeout(() => {
          socket.emit('chatEvent', {
            eventType: 'typing',
            roomId: currentRoom.id,
            userId: self.id,
            payload: { isTyping: false },
          });
        }, 3000);
      }
    },
    [socket, self?.id, currentRoom]
  );

  // Socket event handlers (simplified for React Query)
  useEffect(() => {
    const seq = getNextSequence();
    console.log(`🔍 [${seq}] ChatContext: Socket event handlers effect triggered`, {
      hasSocket: !!socket,
      socketConnected: socket?.connected,
      selfId: self?.id,
    });

    if (!socket || !self?.id) {
      console.log(`🔍 [${seq}] ChatContext: Socket event handlers aborted - missing socket or self.id`);
      return;
    }

    // Generic chat notification handler
    const handleChatNotification = (data: any) => {
      const notificationSeq = getNextSequence();
      const { eventType, roomId, userId, message, messageId, isTyping, timestamp } = data;
   
      console.log(`🔍 [${notificationSeq}] ChatContext: Received chatNotification`, {
        eventType,
        roomId,
        userId,
        isCurrentRoom: currentRoom?.id === roomId,
        currentRoomId: currentRoom?.id,
      });

      switch (eventType) {
        case 'newMessage':

            console.log(`🔍 [${notificationSeq}] ChatContext: Processing newMessage`, message);
            console.log('🔍 keys 111', chatKeys.messages(roomId));

            // Immediately update the messages cache with the new message
          if (message) {
            updateMessageCache(message, roomId);
          }

          if(currentRoom?.id !== roomId){
            refetchRooms();
          }

          // Note: Toast notifications are now handled by GlobalNotificationProvider
          console.log(`🔍 [${notificationSeq}] ChatContext: Message processed`, {
            messageId: message?.id,
            roomId,
            senderId: message?.sender?.id,
            selfId: self?.id,
          });
          break;

        case 'userJoined':
          console.log(`🔍 [${notificationSeq}] ChatContext: Processing userJoined`, { userId, roomId });
          break;

        case 'userLeft':
          console.log(`🔍 [${notificationSeq}] ChatContext: Processing userLeft`, { userId, roomId });
          break;

        case 'messagesRead':
          if (userId !== self.id) {
            console.log(`🔍 [${notificationSeq}] ChatContext: Processing messagesRead`, { userId, roomId });
          }
          break;

        case 'userTyping':
          if (userId !== self.id) {
            console.log(`🔍 [${notificationSeq}] ChatContext: Processing userTyping`, { userId, isTyping, roomId });
            setTypingUsers((prev) => {
              const filtered = prev.filter((user) => user.userId !== userId);
              return isTyping ? [...filtered, { userId, name: 'User', isTyping }] : filtered;
            });
          }
          break;

        case 'roomCreated':
          console.log(`🔍 [${notificationSeq}] ChatContext: Processing roomCreated`, message);
          if (message) {
            setCurrentRoom(message);

            // Note: Room creation notifications are handled by GlobalNotificationProvider
          }
          break;

        case 'towRequestEvent':
          console.log(`🔍 [${notificationSeq}] ChatContext: Processing towRequestEvent`, message);
          // Tow request events are handled as system messages in the chat
          // No additional notification needed as the message will appear in chat
          break;

        case 'messageUpdated':
          console.log(`🔍 [${notificationSeq}] ChatContext: Processing messageUpdated`, message);

          // Update the message in the cache
          if (message) {
            queryClient.setQueriesData({ queryKey: chatKeys.messages(roomId) }, (oldMessages: ChatMessage[] | undefined) => {
              if (!oldMessages) return oldMessages;
              return oldMessages.map((msg) => (msg.id === message.id ? message : msg));
            });
          }
          break;

        case 'messageDeleted':
          console.log(`🔍 [${notificationSeq}] ChatContext: Processing messageDeleted`, messageId);

          // Remove the message from the cache
          if (messageId) {
            queryClient.setQueriesData({ queryKey: chatKeys.messages(roomId) }, (oldMessages: ChatMessage[] | undefined) => {
              if (!oldMessages) return oldMessages;
              return oldMessages.filter((msg) => msg.id !== messageId);
            });
          }
          break;

        default:
          console.log(`🔍 [${notificationSeq}] ChatContext: Unknown chat event type:`, eventType);
      }
    };

    // Chat error handler
    const handleChatError = (data: { message: string }) => {
      const errorSeq = getNextSequence();
      console.error(`🔍 [${errorSeq}] ChatContext: Received chatError`, data);
      setError(data.message);
    };

    // Chat room created handler
    const handleChatRoomCreated = (data: {
      roomId: string;
      roomName: string;
      roomType: string;
      participants: string[];
      createdAt: string;
      message: string;
    }) => {
      const roomCreatedSeq = getNextSequence();
      console.log(`🔍 [${roomCreatedSeq}] ChatContext: Received chatRoomCreated`, data);
      console.log(`🔍 [${roomCreatedSeq}] ChatContext: Refreshing rooms list...`);

      // Refresh the rooms list to include the new room
      if (self?.id) {
        refetchRooms()
          .then(() => {
            console.log(`🔍 [${roomCreatedSeq}] ChatContext: Rooms list refreshed successfully`);
          })
          .catch((error) => {
            console.error(`🔍 [${roomCreatedSeq}] ChatContext: Error refreshing rooms list:`, error);
          });
      }
    };

    // Chat room updated handler
    const handleChatRoomUpdated = (data: {
      roomId: string;
      updateType: string;
      data: any;
      updatedAt: string;
    }) => {
      const roomUpdatedSeq = getNextSequence();
      console.log(`🔍 [${roomUpdatedSeq}] ChatContext: Received chatRoomUpdated`, data);

      // Update the specific room in the cache
      if (data.updateType === 'nameChanged') {
        queryClient.setQueriesData({ queryKey: chatKeys.rooms() }, (oldRooms: ChatRoom[] | undefined) => {
          if (!oldRooms) return oldRooms;
          return oldRooms.map((room) => 
            room.id === data.roomId 
              ? { ...room, name: data.data.newName, updatedAt: new Date(data.updatedAt) }
              : room
          );
        });

        // Note: Room update notifications are handled by GlobalNotificationProvider
      }

      console.log(`🔍 [${roomUpdatedSeq}] ChatContext: Room updated successfully`);
    };

    // Register event listeners
    console.log(`🔍 [${seq}] ChatContext: Registering socket event listeners`);
    socket.on('chatNotification', handleChatNotification);
    socket.on('chatError', handleChatError);
    socket.on('chatRoomCreated', handleChatRoomCreated);
    socket.on('chatRoomUpdated', handleChatRoomUpdated);
    
    // Handle unread count updates
    const handleUnreadCountUpdate = (data: { totalUnreadCount: number }) => {
      console.log('🔔 Unread count updated:', data);
      // Invalidate unread messages query to refetch
      queryClient.invalidateQueries({ queryKey: ['unread-messages'] });
    };
    
    socket.on('unreadCountUpdate', handleUnreadCountUpdate);

    // Cleanup
    return () => {
      console.log(`🔍 [${seq}] ChatContext: Cleaning up socket event listeners`);
      socket.off('chatNotification', handleChatNotification);
      socket.off('chatError', handleChatError);
      socket.off('chatRoomCreated', handleChatRoomCreated);
      socket.off('chatRoomUpdated', handleChatRoomUpdated);
      socket.off('unreadCountUpdate', handleUnreadCountUpdate);
    };
  }, [socket, self?.id]); // Remove currentRoom dependency to prevent recreation

  // Load rooms when user changes
  useEffect(() => {
    if (self?.id) {
      loadRooms();
    }
  }, [self?.id]); // Remove loadRooms dependency since it's a no-op

  // Load messages when current room changes
  useEffect(() => {
    const seq = getNextSequence();
    console.log(`🔍 [${seq}] ChatContext: Room change effect triggered`, {
      currentRoom: currentRoom?.id,
      selfId: self?.id,
      hasSocket: !!socket,
      socketConnected: socket?.connected,
    });

    if (currentRoom && self?.id && socket?.connected) {
      console.log(`🔍 [${seq}] ChatContext: Processing room change`, {
        roomId: currentRoom.id,
        roomName: currentRoom.name,
        roomType: currentRoom.type,
      });

      // Only join room and mark as read, loadMessages is handled by React Query
      console.log(`🔍 [${seq}] ChatContext: Calling joinRoom`);
      joinRoom(currentRoom.id);

      // Use debounced markAsRead to prevent multiple calls
      console.log(`🔍 [${seq}] ChatContext: Calling debouncedMarkAsRead`);
      debouncedMarkAsRead(currentRoom.id);

      return () => {
        console.log(`🔍 [${seq}] ChatContext: Cleanup - leaving room`, currentRoom.id);
        leaveRoom(currentRoom.id);
      };
    }

    return () => {
      if (currentRoom) {
        console.log(`🔍 [${seq}] ChatContext: Cleanup - leaving room (fallback)`, currentRoom.id);
        leaveRoom(currentRoom.id);
      }
    };
  }, [currentRoom?.id, self?.id, socket?.connected]); // Remove debouncedMarkAsRead dependency and add socket connection check

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      if (debouncedMarkAsReadTimeoutRef.current) {
        clearTimeout(debouncedMarkAsReadTimeoutRef.current);
      }
    };
  }, []);

  const value: ChatContextType = useMemo(
    () => ({
      // State
      rooms,
      currentRoom,
      messages,
      onlineUsers,
      typingUsers,
      isLoading,
      error: combinedError,

      // Actions
      setCurrentRoom,
      loadRooms,
      loadMessages,
      sendMessage,
      markAsRead,
      editMessage,
      deleteMessage,
      createRoom,
      createDirectChat,
      createTowRequestChat,
      getTowRequestChatRoom,
      joinRoom,
      leaveRoom,
      setTyping,
      clearError,
      updateRoomName,
      refetchRooms,
    }),
    [
      rooms,
      currentRoom,
      messages,
      onlineUsers,
      typingUsers,
      isLoading,
      combinedError,
      setCurrentRoom,
      loadRooms,
      loadMessages,
      sendMessage,
      markAsRead,
      editMessage,
      deleteMessage,
      createRoom,
      createDirectChat,
      createTowRequestChat,
      getTowRequestChatRoom,
      joinRoom,
      leaveRoom,
      setTyping,
      clearError,
      updateRoomName,
      refetchRooms,
    ]
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

export const useChatContext = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChatContext must be used within a ChatProvider');
  }
  return context;
};
