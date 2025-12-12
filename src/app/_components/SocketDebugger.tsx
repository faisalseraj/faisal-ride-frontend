'use client';

import { useEffect, useState } from 'react';

import { useSelf } from '../_hooks/useSelf';
import { useSocketContext } from '../_context/SocketContext';

export const SocketDebugger = () => {
  const { socket } = useSocketContext();
  const { self } = useSelf();
  const [logs, setLogs] = useState<string[]>([]);
  const [isVisible, setIsVisible] = useState(false);

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev.slice(-9), `[${timestamp}] ${message}`]);
  };

  useEffect(() => {
    if (!socket) return;

    const handleConnect = () => addLog('✅ Connected');
    const handleDisconnect = (reason: string) => addLog(`❌ Disconnected: ${reason}`);
    const handleError = (error: any) => addLog(`🚨 Error: ${error.message || error}`);

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleError);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error', handleError);
    };
  }, [socket]);

  const testConnection = async () => {
    addLog('🔄 Testing connection...');
    
    // Test backend accessibility
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/socket-test`);
      const data = await response.json();
      addLog(`✅ Backend accessible: ${data.message}`);
    } catch (error) {
      addLog(`❌ Backend error: ${error}`);
    }

    // Test socket connection
    if (socket) {
      addLog(`Socket state: ${socket.connected ? 'Connected' : 'Disconnected'}`);
      if (!socket.connected) {
        addLog('🔄 Attempting to connect...');
        socket.connect();
      }
    } else {
      addLog('❌ No socket instance');
    }
  };

  const clearLogs = () => setLogs([]);

  if (!isVisible) {
    return (
      <button
        onClick={() => setIsVisible(true)}
        className="fixed bottom-4 right-4 bg-blue-500 text-white p-2 rounded-full shadow-lg z-50"
        title="Socket Debugger"
      >
        🔌
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 bg-white border border-gray-300 rounded-lg shadow-lg p-4 w-80 z-50">
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-bold text-sm">Socket Debugger</h3>
        <button
          onClick={() => setIsVisible(false)}
          className="text-gray-500 hover:text-gray-700"
        >
          ✕
        </button>
      </div>
      
      <div className="text-xs mb-2">
        <div>User: {self?.id ? '✅' : '❌'}</div>
        <div>Socket: {socket ? '✅' : '❌'}</div>
        <div>Connected: {socket?.connected ? '✅' : '❌'}</div>
        <div>Socket ID: {socket?.id || 'N/A'}</div>
        <div>URL: {process.env.NEXT_PUBLIC_SOCKET_URL || 'Not set'}</div>
      </div>

      <div className="space-y-1 mb-2">
        <button
          onClick={testConnection}
          className="w-full bg-blue-500 text-white text-xs px-2 py-1 rounded"
        >
          Test Connection
        </button>
        <button
          onClick={clearLogs}
          className="w-full bg-gray-500 text-white text-xs px-2 py-1 rounded"
        >
          Clear Logs
        </button>
      </div>

      <div className="bg-gray-100 p-2 rounded text-xs h-32 overflow-y-auto">
        {logs.length === 0 ? (
          <div className="text-gray-500">No logs yet...</div>
        ) : (
          logs.map((log, index) => (
            <div key={index} className="mb-1 font-mono">
              {log}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
