"use client";

import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '@/lib/constants';

export interface Node {
  id: string;
  name: string;
  ip: string;
  port: number;
  status: string;
  healthStatus: 'healthy' | 'attention' | 'critical' | 'offline';
  score: number;
  location: string | null;
  createdAt: string;
  cpu?: string;
  memory?: {
    total: string;
    used: string;
    percentage: string;
  };
  _count?: {
    servers: number;
  };
}

export function useNodes() {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNodes = async () => {
    setLoading(true);
    try {
      const userId = localStorage.getItem('rexhost_user_id');
      const res = await axios.get(`${API_BASE_URL}/api/nodes`, {
        headers: userId ? { 'x-user-id': userId } : {}
      });
      setNodes(res.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch nodes');
    } finally {
      setLoading(false);
    }
  };

  const createNode = async (nodeData: any) => {
    try {
      const userId = localStorage.getItem('rexhost_user_id');
      const res = await axios.post(`${API_BASE_URL}/api/nodes`, nodeData, {
        headers: userId ? { 'x-user-id': userId } : {}
      });
      setNodes(prev => [...prev, res.data]);
      return res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || 'Failed to create node');
    }
  };

  const updateNode = async (id: string, data: any) => {
    try {
      const userId = localStorage.getItem('rexhost_user_id');
      const res = await axios.patch(`${API_BASE_URL}/api/nodes/${id}`, data, {
        headers: userId ? { 'x-user-id': userId } : {}
      });
      setNodes(prev => prev.map(n => n.id === id ? { ...res.data, status: n.status } : n));
      return res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || 'Failed to update node');
    }
  };

  const deleteNode = async (id: string) => {
    try {
      const userId = localStorage.getItem('rexhost_user_id');
      await axios.delete(`${API_BASE_URL}/api/nodes/${id}`, {
        headers: userId ? { 'x-user-id': userId } : {}
      });
      setNodes(prev => prev.filter(n => n.id !== id));
    } catch (err: any) {
      throw new Error(err.response?.data?.error || 'Failed to delete node');
    }
  };

  useEffect(() => {
    fetchNodes();
    
    // Poll health every 30 seconds
    const interval = setInterval(() => {
      fetchNodes();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  return { nodes, loading, error, fetchNodes, createNode, updateNode, deleteNode };
}
