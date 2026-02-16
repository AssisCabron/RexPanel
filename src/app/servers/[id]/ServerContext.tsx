"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useServers, Server } from '@/hooks/useServers';

interface ServerStats {
  cpu: string;
  memory: {
    used: number;
    total: number;
    percentage: string;
  };
}

interface ServerContextType {
  server: Server | null;
  stats: ServerStats | null;
  loading: boolean;
  error: string | null;
  startServer: (id: string) => Promise<void>;
  stopServer: (id: string) => Promise<void>;
  updateTurboMode: (id: string, enabled: boolean) => Promise<void>;
  runCleanup: (id: string) => Promise<number>;
  setServer: React.Dispatch<React.SetStateAction<Server | null>>;
}

const ServerContext = createContext<ServerContextType | undefined>(undefined);

export function ServerProvider({ id, children }: { id: string; children: React.ReactNode }) {
  const { 
    servers, 
    loading: serversLoading, 
    startServer, 
    stopServer, 
    updateTurboMode, 
    runCleanup, 
    error: serversError 
  } = useServers();
  const [server, setServer] = useState<Server | null>(null);
  const [stats, setStats] = useState<ServerStats | null>(null);

  useEffect(() => {
    const s = servers.find(srv => srv.id === id);
    if (s) setServer(s);
  }, [servers, id]);

  useEffect(() => {
    if (!server?.node) return;
    
    const { io } = require('socket.io-client');
    const socket = io(`http://${server.node.ip}:${server.node.port}`);
    
    socket.on('connect', () => {
      socket.emit('join', id);
    });

    socket.on('container_stats', (data: ServerStats) => {
      setStats(data);
    });

    return () => {
      socket.disconnect();
    };
  }, [id, server?.node]);

  return (
    <ServerContext.Provider value={{ 
      server, 
      stats,
      loading: serversLoading && !server, 
      error: serversError,
      startServer, 
      stopServer,
      updateTurboMode,
      runCleanup,
      setServer
    }}>
      {children}
    </ServerContext.Provider>
  );
}

export function useServerContext() {
  const context = useContext(ServerContext);
  if (context === undefined) {
    throw new Error('useServerContext must be used within a ServerProvider');
  }
  return context;
}
