"use client";

import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '@/lib/constants';

export interface Egg {
  id: string;
  name: string;
  description: string | null;
  author: string;
  category: string;
  docker_image: string;
  docker_images: string | null;
  startup_command: string;
  installation_script: string | null;
  installation_container: string | null;
  installation_entrypoint: string | null;
  variables: string | null;
  createdAt: string;
}

export function useEggs() {
  const [eggs, setEggs] = useState<Egg[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEggs = async () => {
    setLoading(true);
    try {
      const userId = localStorage.getItem('rexhost_user_id');
      const res = await axios.get(`${API_BASE_URL}/api/eggs`, {
        headers: userId ? { 'x-user-id': userId } : {}
      });
      setEggs(res.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch eggs');
    } finally {
      setLoading(false);
    }
  };

  const createEgg = async (eggData: any) => {
    try {
      const userId = localStorage.getItem('rexhost_user_id');
      const res = await axios.post(`${API_BASE_URL}/api/eggs`, eggData, {
        headers: userId ? { 'x-user-id': userId } : {}
      });
      setEggs(prev => [...prev, res.data]);
      return res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || 'Failed to create egg');
    }
  };

  const updateEgg = async (id: string, data: any) => {
    try {
      const userId = localStorage.getItem('rexhost_user_id');
      const res = await axios.patch(`${API_BASE_URL}/api/eggs/${id}`, data, {
        headers: userId ? { 'x-user-id': userId } : {}
      });
      setEggs(prev => prev.map(e => e.id === id ? res.data : e));
      return res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || 'Failed to update egg');
    }
  };

  const deleteEgg = async (id: string) => {
    try {
      const userId = localStorage.getItem('rexhost_user_id');
      await axios.delete(`${API_BASE_URL}/api/eggs/${id}`, {
        headers: userId ? { 'x-user-id': userId } : {}
      });
      setEggs(prev => prev.filter(e => e.id !== id));
    } catch (err: any) {
      throw new Error(err.response?.data?.error || 'Failed to delete egg');
    }
  };

  const importEgg = async (json: any) => {
    try {
      const userId = localStorage.getItem('rexhost_user_id');
      const res = await axios.post(`${API_BASE_URL}/api/eggs/import`, json, {
        headers: userId ? { 'x-user-id': userId } : {}
      });
      setEggs(prev => [...prev, res.data]);
      return res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || 'Failed to import egg');
    }
  };

  useEffect(() => {
    fetchEggs();
  }, []);

  return { eggs, loading, error, fetchEggs, createEgg, updateEgg, deleteEgg, importEgg };
}
