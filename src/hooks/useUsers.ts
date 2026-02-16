"use client";

import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '@/lib/constants';

export interface User {
  id: string;
  username: string;
  email: string;
  role: string;
  createdAt: string;
}

export function useUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const userId = localStorage.getItem('rexhost_user_id');
      const res = await axios.get(`${API_BASE_URL}/api/users`, {
        headers: userId ? { 'x-user-id': userId } : {}
      });
      setUsers(res.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const createUser = async (userData: any) => {
    try {
      const userId = localStorage.getItem('rexhost_user_id');
      const res = await axios.post(`${API_BASE_URL}/api/users`, userData, {
        headers: userId ? { 'x-user-id': userId } : {}
      });
      setUsers(prev => [...prev, res.data]);
      return res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || 'Failed to create user');
    }
  };

  const updateUser = async (id: string, data: any) => {
    try {
      const userId = localStorage.getItem('rexhost_user_id');
      const res = await axios.patch(`${API_BASE_URL}/api/users/${id}`, data, {
        headers: userId ? { 'x-user-id': userId } : {}
      });
      setUsers(prev => prev.map(u => u.id === id ? res.data : u));
      return res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.error || 'Failed to update user');
    }
  };

  const deleteUser = async (id: string) => {
    try {
      const userId = localStorage.getItem('rexhost_user_id');
      await axios.delete(`${API_BASE_URL}/api/users/${id}`, {
        headers: userId ? { 'x-user-id': userId } : {}
      });
      setUsers(prev => prev.filter(u => u.id !== id));
    } catch (err: any) {
      throw new Error(err.response?.data?.error || 'Failed to delete user');
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return { users, loading, error, fetchUsers, createUser, updateUser, deleteUser };
}
