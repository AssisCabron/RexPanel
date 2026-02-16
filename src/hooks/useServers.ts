import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '@/lib/constants';

export interface Server {
  id: string;
  name: string;
  command: string;
  args: string;
  cwd: string;
  status: 'running' | 'stopped' | 'starting' | 'error';
  memory: number;
  cpu: number;
  disk: number;
  port: number;
  createdAt: string;
  ownerId?: string;
  owner?: {
    id: string;
    username: string;
    email: string;
  };
  nodeId?: string;
  node?: {
    id: string;
    name: string;
    ip: string;
    port: number;
  };
  eggId?: string;
  egg?: {
    id: string;
    name: string;
    category: string;
    installation_script?: string;
  };
  docker_image?: string;
  turboMode?: boolean;
  subUserRole?: 'owner' | 'subuser' | 'admin' | 'none';
  subUserPermissions?: string[];
  stats?: {
    cpu: string;
    memory: {
      used: number;
      total: number;
      percentage: string;
    };
  };
}

export function useServers() {
  const [servers, setServers] = useState<Server[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchServers = async () => {
    setLoading(true);
    try {
      const userId = localStorage.getItem('rexhost_user_id');
      const res = await axios.get(`${API_BASE_URL}/api/servers`, {
        headers: userId ? { 'x-user-id': userId } : {}
      });
      setServers(res.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch servers');
    } finally {
      setLoading(false);
    }
  };

  const createServer = async (serverData: any) => {
    try {
      const userId = localStorage.getItem('rexhost_user_id');
      const res = await axios.post(`${API_BASE_URL}/api/servers`, serverData, {
        headers: userId ? { 'x-user-id': userId } : {}
      });
      setServers(prev => [...prev, res.data]);
      return res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || 'Failed to create server');
    }
  };

  const deleteServer = async (id: string) => {
    try {
      const userId = localStorage.getItem('rexhost_user_id');
      await axios.delete(`${API_BASE_URL}/api/servers/${id}`, {
        headers: userId ? { 'x-user-id': userId } : {}
      });
      setServers(prev => prev.filter(s => s.id !== id));
    } catch (err: any) {
      throw new Error(err.response?.data?.error || 'Failed to delete server');
    }
  };

  const getDaemonUrl = (server: Server) => {
    if (server.node?.ip && server.node?.port) {
      return `http://${server.node.ip}:${server.node.port}`;
    }
    return API_BASE_URL;
  };

  const syncWithNode = async (server: Server) => {
    const nodeUrl = getDaemonUrl(server);
    await axios.post(`${nodeUrl}/api/servers/sync`, { server });
  };

  const startServer = async (id: string) => {
    const s = servers.find(srv => srv.id === id);
    if (!s) return;
    const baseUrl = getDaemonUrl(s);
    try {
      const userId = localStorage.getItem('rexhost_user_id');
      await syncWithNode(s);
      await axios.post(`${baseUrl}/api/servers/${id}/start`, {}, {
        headers: userId ? { 'x-user-id': userId } : {}
      });
      setServers(prev => prev.map(srv => srv.id === id ? { ...srv, status: 'starting' } : srv));
    } catch (err: any) {
      const error = new Error(err.response?.data?.error || 'Failed to start server');
      (error as any).code = err.response?.data?.code;
      throw error;
    }
  };

  const stopServer = async (id: string) => {
    const s = servers.find(srv => srv.id === id);
    if (!s) return;
    const baseUrl = getDaemonUrl(s);
    try {
      const userId = localStorage.getItem('rexhost_user_id');
      await syncWithNode(s);
      await axios.post(`${baseUrl}/api/servers/${id}/stop`, {}, {
        headers: userId ? { 'x-user-id': userId } : {}
      });
      setServers(prev => prev.map(srv => srv.id === id ? { ...srv, status: 'stopped' } : srv));
    } catch (err: any) {
      throw new Error(err.response?.data?.error || 'Failed to stop server');
    }
  };

  const updateTurboMode = async (id: string, enabled: boolean) => {
    const s = servers.find(srv => srv.id === id);
    if (!s) return;
    const baseUrl = getDaemonUrl(s);
    try {
      const userId = localStorage.getItem('rexhost_user_id');
      await axios.post(`${baseUrl}/api/servers/${id}/boost/turbo`, { enabled }, {
        headers: userId ? { 'x-user-id': userId } : {}
      });
      setServers(prev => prev.map(srv => srv.id === id ? { ...srv, turboMode: enabled } : srv));
    } catch (err: any) {
      throw new Error(err.response?.data?.error || 'Failed to toggle Turbo Mode');
    }
  };

  const runCleanup = async (id: string) => {
    const s = servers.find(srv => srv.id === id);
    if (!s) return;
    const baseUrl = getDaemonUrl(s);
    try {
      const userId = localStorage.getItem('rexhost_user_id');
      const res = await axios.post(`${baseUrl}/api/servers/${id}/boost/cleanup`, {}, {
        headers: userId ? { 'x-user-id': userId } : {}
      });
      return res.data.spaceSaved;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || 'Failed to run cleanup');
    }
  };

  useEffect(() => {
    fetchServers();
    const interval = setInterval(fetchServers, 30000); // Less frequent polling since we have WebSockets
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (servers.length === 0) return;

    // Connect to each unique node's daemon
    const nodes = Array.from(new Set(servers.map(s => getDaemonUrl(s))));
    const { io } = require('socket.io-client');
    const sockets: any[] = [];

    nodes.forEach(url => {
      const socket = io(url);
      sockets.push(socket);

      socket.on('connect', () => {
        // Join rooms for all servers on this node
        servers.filter(s => getDaemonUrl(s) === url).forEach(s => {
          socket.emit('join', s.id);
        });
      });

      socket.on('container_stats', (data: any) => {
        setServers(prev => prev.map(s => 
          s.id === data.id ? { ...s, stats: data } : s
        ));
      });
    });

    return () => {
      sockets.forEach(s => s.disconnect());
    };
  }, [servers.map(s => s.id).join(',')]); // Re-connect if server list changes

  return { 
    servers, 
    loading, 
    error, 
    fetchServers, 
    createServer, 
    deleteServer, 
    startServer, 
    stopServer,
    updateTurboMode,
    runCleanup
  };
}
