"use client";

import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '@/lib/constants';

export interface UserInfo {
  id: string;
  username: string;
  email: string;
  role: string;
}

export function useUser() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshUser = async () => {
    setLoading(true);
    const userId = localStorage.getItem('rexhost_user_id');
    if (!userId) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const res = await axios.get(`${API_BASE_URL}/api/me`, {
        headers: { 'x-user-id': userId }
      });
      setUser(res.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch user');
      localStorage.removeItem('rexhost_user_id');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  return { user, loading, error, refreshUser };
}
