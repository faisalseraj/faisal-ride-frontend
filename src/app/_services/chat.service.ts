import { call } from '.';

export interface ChatRoom {
  id: string;
  name?: string;
  type: 'direct' | 'group' | 'tow-request';
  participants: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
    isOnline?: boolean;
    lastSeen?: Date;
  }[];
  lastMessage?: {
    id: string;
    content: string;
    senderId: string;
    senderName: string;
    messageType: 'text' | 'image' | 'file' | 'system';
    createdAt: Date;
  };
  unreadCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ChatMessage {
  id: string;
  roomId: string;
  sender: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  content: string;
  messageType: 'text' | 'image' | 'file' | 'system';
  replyTo?: {
    id: string;
    content: string;
    senderName: string;
  };
  isEdited: boolean;
  editedAt?: Date;
  isDeleted: boolean;
  readBy: {
    userId: string;
    userName: string;
    readAt: Date;
  }[];
  metadata?: {
    fileName?: string;
    fileSize?: number;
    fileType?: string;
    imageUrl?: string;
    [key: string]: any;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateRoomRequest {
  name?: string;
  type: 'direct' | 'group' | 'tow-request';
  participants: string[];
  towRequestId?: string;
  metadata?: {
    description?: string;
    avatar?: string;
    [key: string]: any;
  };
  [key: string]: any;
}

export interface SendMessageRequest {
  roomId: string;
  content: string;
  messageType?: 'text' | 'image' | 'file' | 'system';
  replyTo?: string;
  metadata?: {
    fileName?: string;
    fileSize?: number;
    fileType?: string;
    imageUrl?: string;
    [key: string]: any;
  };
  [key: string]: any;
}

// ---------- Room Management ----------
export const createRoom = async (roomData: CreateRoomRequest): Promise<ChatRoom | null> => {
  const response = await call<{ success: boolean; message: string; data: ChatRoom }>({
    method: 'POST',
    path: 'v1/chat/rooms',
    data: roomData,
  });
  return response?.data || null;
};

export const getUserRooms = async (): Promise<ChatRoom[] | null> => {
  const response = await call<{ success: boolean; message: string; data: ChatRoom[] }>({
    method: 'GET',
    path: 'v1/chat/rooms',
  });
  return response?.data || null;
};

export const getRoomById = async (roomId: string): Promise<ChatRoom | null> => {
  const response = await call<{ success: boolean; message: string; data: ChatRoom }>({
    method: 'GET',
    path: `v1/chat/rooms/${roomId}`,
  });
  return response?.data || null;
};

export const addParticipant = async (roomId: string, participantId: string): Promise<void | null> => {
  return await call<void>({
    method: 'POST',
    path: 'v1/chat/rooms/participants',
    data: { roomId, participantId },
  });
};

export const removeParticipant = async (roomId: string, participantId: string): Promise<void | null> => {
  return await call<void>({
    method: 'DELETE',
    path: 'v1/chat/rooms/participants',
    data: { roomId, participantId },
  });
};

// ---------- Message Management ----------
export const sendMessage = async (messageData: SendMessageRequest): Promise<ChatMessage | null> => {
  const response = await call<{ success: boolean; message: string; data: ChatMessage }>({
    method: 'POST',
    path: 'v1/chat/messages',
    data: messageData,
  });
  return response?.data || null;
};

export const getRoomMessages = async (roomId: string, page = 1, limit = 50): Promise<ChatMessage[] | null> => {
  const response = await call<{ success: boolean; message: string; data: ChatMessage[] }>({
    method: 'GET',
    path: 'v1/chat/messages',
    query: { roomId: roomId, page: page.toString(), limit: limit.toString() },
  });
  return response?.data || null;
};

export const markRoomAsRead = async (roomId: string): Promise<void | null> => {
  return await call<void>({
    method: 'POST',
    path: 'v1/chat/messages/read',
    data: { roomId },
  });
};

export const markAllRoomsAsRead = async (): Promise<{ markedRooms: number } | null> => {
  const response = await call<{ data: { markedRooms: number } }>({
    method: 'POST',
    path: 'v1/chat/messages/read-all',
  });
  return response?.data || null;
};

export const editMessage = async (messageId: string, content: string): Promise<ChatMessage | null> => {
  const response = await call<{ success: boolean; message: string; data: ChatMessage }>({
    method: 'PUT',
    path: 'v1/chat/messages/edit',
    data: { messageId, content },
  });
  return response?.data || null;
};

export const deleteMessage = async (messageId: string): Promise<void | null> => {
  return await call<void>({
    method: 'DELETE',
    path: `v1/chat/messages/${messageId}`,
  });
};

export const getUnreadCount = async (roomId: string): Promise<number> => {
  const response = await call<{ success: boolean; message: string; data: { unreadCount: number } }>({
    method: 'GET',
    path: 'v1/chat/unread-count',
    query: { roomId },
  });
  return response?.data?.unreadCount || 0;
};

// ---------- Direct Chat Management ----------
export const createDirectChat = async (targetUserId: string): Promise<ChatRoom | null> => {
  const response = await call<{ success: boolean; message: string; data: ChatRoom }>({
    method: 'POST',
    path: 'v1/chat/direct',
    data: { targetUserId },
  });
  return response?.data || null;
};

export const getDirectChats = async (): Promise<ChatRoom[] | null> => {
  const response = await call<{ success: boolean; message: string; data: ChatRoom[] }>({
    method: 'GET',
    path: 'v1/chat/direct',
  });
  return response?.data || null;
};

// ---------- Tow Request Integration ----------
export const createTowRequestChat = async (towRequestId: string): Promise<ChatRoom | null> => {
  const response = await call<{ success: boolean; message: string; data: ChatRoom }>({
    method: 'POST',
    path: `v1/chat/tow-request/${towRequestId}`,
  });
  return response?.data || null;
};

export const getTowRequestChatRoom = async (towRequestId: string): Promise<ChatRoom | null> => {
  const response = await call<{ success: boolean; message: string; data: ChatRoom }>({
    method: 'GET',
    path: `v1/chat/tow-request/${towRequestId}`,
  });
  return response?.data || null;
};

// ---------- Room Management ----------
export const updateRoomName = async (roomId: string, name: string): Promise<ChatRoom | null> => {
  const response = await call<{ success: boolean; message: string; data: ChatRoom }>({
    method: 'PUT',
    path: `v1/chat/rooms/${roomId}/name`,
    data: { name },
  });
  return response?.data || null;
};

// ---------- Unread Count Management ----------
export const getTotalUnreadCount = async (): Promise<number> => {
  const response = await call<{ success: boolean; message: string; data: { totalUnreadCount: number } }>({
    method: 'GET',
    path: 'v1/chat/total-unread-count',
  });
  return response?.data?.totalUnreadCount || 0;
};
