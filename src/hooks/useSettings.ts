"use client";

import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '@/lib/constants';

export function useSettings() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const userId = localStorage.getItem('rexhost_user_id');
      const res = await axios.get(`${API_BASE_URL}/api/settings`, {
        headers: userId ? { 'x-user-id': userId } : {}
      });
      setSettings(res.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch settings');
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (newSettings: Record<string, string>) => {
    setIsSaving(true);
    try {
      const userId = localStorage.getItem('rexhost_user_id');
      await axios.post(`${API_BASE_URL}/api/settings`, newSettings, {
        headers: { 'x-user-id': userId }
      });
      setSettings(prev => ({ ...prev, ...newSettings }));
      return true;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || 'Failed to update settings');
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  return { settings, loading, error, isSaving, fetchSettings, updateSettings };
}
