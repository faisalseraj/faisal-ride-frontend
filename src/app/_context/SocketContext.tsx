"use client"

import { createContext, useContext, useEffect } from 'react';

import { useSelf } from '../_hooks/useSelf';
import { useSocket } from '../_hooks/useSocket';

// const defaultValues: { socket: Socket | undefined } = { socket: undefined };
const defaultValues: { socket: any } = { socket: undefined };
const SocketContext = createContext(defaultValues);

const SocketProvider = ({ children }: any) => {
  const socket = useSocket();
  const { self } = useSelf();

  useEffect(() => {
    const sequenceNumber = Date.now();
    console.log(`🔍 [${sequenceNumber}] SocketContext: Effect triggered`, { 
      hasSelf: !!self?.id, 
      hasSocket: !!socket, 
      socketConnected: socket?.connected,
      selfId: self?.id 
    });

    if (self?.id && socket) {
      console.log(`🔍 [${sequenceNumber}] SocketContext: Processing socket connection`);
      
      // Only connect if not already connected
      if (!socket.connected) {
        console.log(`🔍 [${sequenceNumber}] SocketContext: Socket not connected, calling connect()`);
        socket.connect();
      } else {
        console.log(`🔍 [${sequenceNumber}] SocketContext: Socket already connected`);
        // Authenticate immediately if already connected
        if (self?.id) {
          console.log(`🔍 [${sequenceNumber}] SocketContext: Authenticating user ${self.id} (already connected)`);
          socket.emit('authenticate', { userId: self.id });
        }
      }
      
      // Handle connection events - only register once
      if (!socket._contextListenersAdded) {
        const handleConnect = () => {
          console.log(`🔍 [${sequenceNumber}] SocketContext: Socket connected successfully`);
          // Authenticate the user with the socket
          if (self?.id) {
            console.log(`🔍 [${sequenceNumber}] SocketContext: Authenticating user ${self.id}`);
            socket.emit('authenticate', { userId: self.id });
          }
        };
        
        const handleDisconnect = (reason: string) => {
          console.log(`🔍 [${sequenceNumber}] SocketContext: Socket disconnected:`, reason);
        };

        const handleConnectError = (error: any) => {
          console.error(`🔍 [${sequenceNumber}] SocketContext: Connection error:`, error);
        };
        
        console.log(`🔍 [${sequenceNumber}] SocketContext: Registering socket event listeners`);
        socket.on('connect', handleConnect);
        socket.on('disconnect', handleDisconnect);
        socket.on('connect_error', handleConnectError);
        
        socket._contextListenersAdded = true;
        
        return () => {
          console.log(`🔍 [${sequenceNumber}] SocketContext: Cleaning up socket listeners`);
          socket.off('connect', handleConnect);
          socket.off('disconnect', handleDisconnect);
          socket.off('connect_error', handleConnectError);
          socket._contextListenersAdded = false;
        };
      } else {
        console.log(`🔍 [${sequenceNumber}] SocketContext: Socket event listeners already registered`);
      }
    } else {
      console.log(`🔍 [${sequenceNumber}] SocketContext: Skipping socket setup - missing self.id or socket`);
    }
  }, [socket, self?.id]); // Only depend on self.id, not the entire self object
  return <SocketContext.Provider value={{ socket }}>{children}</SocketContext.Provider>;
};

export const useSocketContext = () => useContext(SocketContext);

export default SocketProvider;
