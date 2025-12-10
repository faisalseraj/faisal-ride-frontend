import { getSelfFromCookies } from './useSelf';
import { io } from 'socket.io-client';
import { useEffect } from 'react';

// Global socket instance to prevent recreation
let globalSocket: any = null;

export const useSocket = () => {
  const sequenceNumber = Date.now();
  console.log(`🔍 [${sequenceNumber}] useSocket: Hook called`);

  const getSocketUrl = () => {
    if (process.env.NEXT_PUBLIC_SOCKET_URL) {
      return process.env.NEXT_PUBLIC_SOCKET_URL;
    }
    return process.env.NEXT_PUBLIC_SOCKET_URL;
  };

  const socketServer = getSocketUrl();
  const { token } = getSelfFromCookies();

  console.log(`🔍 [${sequenceNumber}] useSocket: Socket configuration`, {
    socketServer,
    hasToken: !!token,
    hasGlobalSocket: !!globalSocket,
    globalSocketConnected: globalSocket?.connected
  });

  // Only create socket once and reuse it
  if (!globalSocket) {
    console.log(`🔍 [${sequenceNumber}] useSocket: Creating new global socket`);
    globalSocket = io(socketServer, {
      autoConnect: false,
      extraHeaders: { Authorization: token ?? '' },
      transports: ['websocket', 'polling'],
      timeout: 20000,
      forceNew: false, // Reuse existing connection
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });
  } else {
    console.log(`🔍 [${sequenceNumber}] useSocket: Reusing existing global socket`);
  }

  // Add event listeners only once
  if (!globalSocket._listenersAdded) {
    console.log(`🔍 [${sequenceNumber}] useSocket: Adding socket event listeners`);
    
    globalSocket.on('connect', () => {
      console.log(`🔍 [${sequenceNumber}] useSocket: Socket connected successfully!`);
    });

    globalSocket.on('disconnect', (reason: string) => {
      console.log(`🔍 [${sequenceNumber}] useSocket: Socket disconnected:`, reason);
    });

    globalSocket.on('connect_error', (error: any) => {
      console.error(`🔍 [${sequenceNumber}] useSocket: Socket connection error:`, error);
    });

    globalSocket._listenersAdded = true;
    console.log(`🔍 [${sequenceNumber}] useSocket: Socket event listeners added`);
  } else {
    console.log(`🔍 [${sequenceNumber}] useSocket: Socket event listeners already added`);
  }

  useEffect(() => {
    return () => {
      // Don't disconnect on cleanup to maintain connection
      if (process.env.NODE_ENV === 'development') {
        console.log('🧹 Socket hook cleanup');
      }
    };
  }, []);

  return globalSocket;
};
