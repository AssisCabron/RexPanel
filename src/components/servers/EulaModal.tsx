"use client";

import { useState } from 'react';
import { ShieldCheck, XCircle, ExternalLink, Loader2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import axios from 'axios';
import { cn } from '@/lib/utils';
import { API_BASE_URL } from '@/lib/constants';

interface EulaModalProps {
  isOpen: boolean;
  onClose: () => void;
  serverId: string;
  node?: { ip: string; port: number };
  onAccepted: () => void;
}

export function EulaModal({ isOpen, onClose, serverId, node, onAccepted }: EulaModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAccept = async () => {
    setLoading(true);
    setError('');
    try {
      const hasNodeInfo = node && node.ip && node.port;
      const daemonUrl = hasNodeInfo ? `http://${node.ip}:${node.port}` : API_BASE_URL;

      // Lazy sync before action
      if (hasNodeInfo) {
        const { data: serverDetails } = await axios.get(`${API_BASE_URL}/api/servers/${serverId}`);
        await axios.post(`${daemonUrl}/api/servers/sync`, { server: serverDetails });
      }

      await axios.post(`${daemonUrl}/api/servers/${serverId}/eula`);
      onAccepted();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to accept EULA');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={() => !loading && onClose()} title="Accept Minecraft EULA">
      <div className="space-y-6">
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary animate-pulse">
            <ShieldCheck size={32} />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold tracking-tight">EULA Agreement Required</h3>
            <p className="text-sm text-muted-foreground max-w-[280px]">
              Minecraft requires you to agree to their End User License Agreement to start the server.
            </p>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3">
          <p className="text-xs text-muted-foreground leading-relaxed">
            By clicking "Accept", you indicate your agreement to the Minecraft EULA. Note that this is a legal agreement between you and Mojang AB.
          </p>
          <a 
            href="https://www.minecraft.net/eula" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-xs font-bold text-primary hover:underline"
          >
            Read Official EULA <ExternalLink size={12} />
          </a>
        </div>

        {error && (
          <div className="text-xs text-destructive bg-destructive/10 border border-destructive/20 p-4 rounded-xl font-medium flex items-center gap-2">
            <XCircle size={14} />
            {error}
          </div>
        )}

        <div className="flex gap-3 mt-2">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 py-3 px-4 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold transition-all disabled:opacity-50"
          >
            Decline
          </button>
          <button
            onClick={handleAccept}
            disabled={loading}
            className="flex-[2] py-3 px-4 bg-primary text-primary-foreground rounded-xl font-bold hover:bg-primary/90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20 disabled:opacity-50"
          >
            {loading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              "I Accept"
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
}
