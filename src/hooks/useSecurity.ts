"use client";

import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '@/lib/constants';

export interface AuditLog {
  id: string;
  action: string;
  entity: string;
  entityId: string | null;
  userId: string | null;
  ip: string | null;
  metadata: string | null;
  createdAt: string;
}

export interface SecurityEvent {
  id: string;
  type: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  metadata: string | null;
  createdAt: string;
}

export function useSecurity() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalLogs, setTotalLogs] = useState(0);

  const fetchLogs = async (limit = 100, offset = 0) => {
    try {
      const userId = localStorage.getItem('rexhost_user_id');
      const res = await axios.get(`${API_BASE_URL}/api/admin/audit-logs`, {
        params: { limit, offset },
        headers: userId ? { 'x-user-id': userId } : {}
      });
      setLogs(res.data.logs);
      setTotalLogs(res.data.total);
    } catch (err) {
      setError('Failed to fetch audit logs');
    }
  };

  const fetchEvents = async () => {
    try {
      const userId = localStorage.getItem('rexhost_user_id');
      const res = await axios.get(`${API_BASE_URL}/api/admin/security-events`, {
        headers: userId ? { 'x-user-id': userId } : {}
      });
      setEvents(res.data);
    } catch (err) {
      setError('Failed to fetch security events');
    }
  };

  const refresh = async () => {
    setLoading(true);
    await Promise.all([fetchLogs(), fetchEvents()]);
    setLoading(false);
  };

  useEffect(() => {
    refresh();
  }, []);

  return { logs, events, loading, error, totalLogs, refresh };
}
