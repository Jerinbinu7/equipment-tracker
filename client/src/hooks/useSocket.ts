import { useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import type { ConnectionState, Equipment } from '../types/equipment';

interface UseSocketOptions {
  onCreated: (item: Equipment) => void;
  onUpdated: (item: Equipment) => void;
  onStatusChanged: (item: Equipment) => void;
  onDeleted: (payload: { id: string }) => void;
  onReconnect: () => void;
}

export function useSocket(options: UseSocketOptions) {
  const [connectionState, setConnectionState] = useState<ConnectionState>('disconnected');
  const optionsRef = useRef(options);
  optionsRef.current = options;

  useEffect(() => {
    const socketUrl = import.meta.env.VITE_SOCKET_URL || window.location.origin;
    const socket: Socket = io(socketUrl, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });

    let hasConnectedOnce = false;

    const handleConnect = () => {
      setConnectionState('connected');
      if (hasConnectedOnce) {
        optionsRef.current.onReconnect();
      }
      hasConnectedOnce = true;
    };

    const handleDisconnect = () => {
      setConnectionState('disconnected');
    };

    const handleReconnectAttempt = () => {
      setConnectionState('reconnecting');
    };

    const handleCreated = (item: Equipment) => optionsRef.current.onCreated(item);
    const handleUpdated = (item: Equipment) => optionsRef.current.onUpdated(item);
    const handleStatusChanged = (item: Equipment) => optionsRef.current.onStatusChanged(item);
    const handleDeleted = (payload: { id: string }) => optionsRef.current.onDeleted(payload);

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.io.on('reconnect_attempt', handleReconnectAttempt);
    socket.on('equipment:created', handleCreated);
    socket.on('equipment:updated', handleUpdated);
    socket.on('equipment:statusChanged', handleStatusChanged);
    socket.on('equipment:deleted', handleDeleted);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.io.off('reconnect_attempt', handleReconnectAttempt);
      socket.off('equipment:created', handleCreated);
      socket.off('equipment:updated', handleUpdated);
      socket.off('equipment:statusChanged', handleStatusChanged);
      socket.off('equipment:deleted', handleDeleted);
      socket.disconnect();
    };
  }, []);

  return { connectionState };
}
