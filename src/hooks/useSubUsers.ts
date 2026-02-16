"use client";

import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

export interface SubUser {
  id: string;
  userId: string;
  serverId: string;
  permissions: string[];
  createdAt: string;
  user: {
    id: string;
    username: string;
    email: string;
  };
}

export function useSubUsers(serverId: string, daemonUrl: string) {
  const [subUsers, setSubUsers] = useState<SubUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const getHeaders = () => {
    const userId = localStorage.getItem('rexhost_user_id');
    return userId ? { 'x-user-id': userId } : {};
  };

  const fetchSubUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(`${daemonUrl}/api/servers/${serverId}/subusers`, {
        headers: getHeaders()
      });
      setSubUsers(res.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch sub-users');
    } finally {
      setLoading(false);
    }
  }, [serverId, daemonUrl]);

  useEffect(() => {
    fetchSubUsers();
  }, [fetchSubUsers]);

  const addSubUser = async (email: string, permissions: string[]) => {
    const res = await axios.post(`${daemonUrl}/api/servers/${serverId}/subusers`, {
      email,
      permissions
    }, { headers: getHeaders() });
    setSubUsers(prev => [...prev, res.data]);
    return res.data;
  };

  const updatePermissions = async (subUserId: string, permissions: string[]) => {
    const res = await axios.put(`${daemonUrl}/api/servers/${serverId}/subusers/${subUserId}`, {
      permissions
    }, { headers: getHeaders() });
    setSubUsers(prev => prev.map(su => su.id === subUserId ? res.data : su));
    return res.data;
  };

  const removeSubUser = async (subUserId: string) => {
    await axios.delete(`${daemonUrl}/api/servers/${serverId}/subusers/${subUserId}`, {
      headers: getHeaders()
    });
    setSubUsers(prev => prev.filter(su => su.id !== subUserId));
  };

  return { subUsers, loading, error, addSubUser, updatePermissions, removeSubUser, refresh: fetchSubUsers };
}
