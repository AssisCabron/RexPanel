"use client";

import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '@/lib/constants';

export interface SystemStats {
  cpu: string;
  memory: {
    total: string;
    used: string;
    percentage: string;
  };
  servers: {
    total: number;
    online: number;
  };
  network?: {
    pps: number;
    throughput: string;
    activeBlocks: number;
  };
  nodes: Array<{
    nodeId: string;
    nodeName: string;
    status: 'online' | 'offline';
    healthStatus: 'healthy' | 'attention' | 'critical' | 'offline';
    score: number;
    cpu: string;
    memory: {
      total: string;
      used: string;
      percentage: string;
    };
  }>;
}

export function useStats() {
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const userId = localStorage.getItem('rexhost_user_id');
        const res = await axios.get(`${API_BASE_URL}/api/stats`, {
          headers: userId ? { 'x-user-id': userId } : {}
        });
        setStats(res.data);
        setError(null);
      } catch (err) {
        setError('Failed to fetch stats');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
    const interval = setInterval(fetchStats, 5000); // Poll every 5 seconds

    return () => clearInterval(interval);
  }, []);

  return { stats, loading, error };
}
