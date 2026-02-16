"use client";

import { useState } from 'react';
import { 
  Server as ServerIcon, 
  User as UserIcon, 
  Plus, 
  Search, 
  Terminal, 
  Activity, 
  Cpu, 
  Database, 
  Globe,
  Loader2,
  Power,
  ExternalLink,
  ChevronRight,
  MoreVertical,
  Trash2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useServers, Server } from '@/hooks/useServers';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { CreateServerModal } from '@/components/servers/CreateServerModal';
import Link from 'next/link';
import { useUser } from '@/hooks/useUser';

export default function ServersPage() {
  const { servers, loading, createServer, deleteServer, startServer, stopServer } = useServers();
  const { user } = useUser();
  const [searchTerm, setSearchTerm] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const filteredServers = servers.filter(server => 
    server.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    server.node?.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateServer = async (data: any) => {
    await createServer(data);
  };

  const handleDeleteServer = async () => {
    if (!deleteId) return;
    setActionLoading(true);
    try {
      await deleteServer(deleteId);
      setDeleteId(null);
    } catch (err: any) {
      console.error(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const statusColors = {
    running: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
    starting: "text-blue-400 bg-blue-400/10 border-blue-400/20 animate-pulse",
    stopped: "text-slate-400 bg-slate-400/10 border-slate-400/20",
    error: "text-rose-400 bg-rose-400/10 border-rose-400/20"
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">Servers</h1>
          <p className="text-muted-foreground font-medium">Orchestrate and monitor your active instances.</p>
        </div>
        {user?.role === 'admin' && (
          <button 
            onClick={() => setIsCreateModalOpen(true)}
            className="bg-primary text-primary-foreground px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-primary/90 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-primary/20"
          >
            <Plus size={20} />
            <span>New Server</span>
          </button>
        )}
      </div>

      <div className="glass rounded-[2rem] overflow-hidden">
        <div className="p-6 border-b border-white/5 flex flex-col md:flex-row md:items-center gap-4">
          <div className="relative flex-1 max-w-md group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search servers by name or node..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 transition-all font-medium text-sm"
            />
          </div>
          <div className="flex items-center gap-2">
             <div className="bg-emerald-400/10 text-emerald-400 px-4 py-3 rounded-2xl border border-emerald-400/20 text-xs font-bold tracking-wider uppercase flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {servers.filter(s => s.status === 'running').length} Online
             </div>
             <div className="bg-white/5 px-4 py-3 rounded-2xl border border-white/10 text-xs font-bold text-muted-foreground tracking-wider uppercase">
                {servers.length} Total
             </div>
          </div>
        </div>

        <div className="divide-y divide-white/5">
          {loading ? (
            <div className="px-8 py-20 text-center">
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="animate-spin text-primary" size={32} />
                <span className="text-muted-foreground font-medium">Loading instances...</span>
              </div>
            </div>
          ) : filteredServers.length === 0 ? (
            <div className="px-8 py-20 text-center">
              <div className="flex flex-col items-center gap-4 opacity-50">
                <ServerIcon size={48} />
                <span className="text-muted-foreground font-medium">No active servers found</span>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredServers.map((server) => (
                    <div key={server.id} className="bg-black/20 p-6 rounded-2xl border border-white/5 hover:bg-white/[0.04] hover:scale-[1.01] hover:shadow-2xl transition-all group relative overflow-hidden">
                        <div className="flex items-start justify-between mb-6">
                            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                <Database size={24} />
                            </div>
                            <div className={cn(
                                "px-3 py-1.5 rounded-xl border text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5",
                                statusColors[server.status as keyof typeof statusColors] || statusColors.stopped
                            )}>
                                {server.status}
                            </div>
                        </div>

                        <div className="space-y-4 mb-6">
                            <div>
                                <h3 className="text-lg font-bold truncate group-hover:text-primary transition-colors">{server.name}</h3>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
                                    <Globe size={12} />
                                    <span>{server.node?.name || 'Local'}</span>
                                    <span className="opacity-20">•</span>
                                    <span>{server.node?.ip || '127.0.0.1'}</span>
                                </div>
                                {user?.role === 'admin' && server.owner && (
                                  <div className="flex items-center gap-2 text-[10px] text-primary/70 font-bold uppercase tracking-wider">
                                      <UserIcon size={12} />
                                      <span className="truncate">{server.owner.username} ({server.owner.email})</span>
                                  </div>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                                    <div className="text-[10px] uppercase font-black text-muted-foreground/50 mb-1 flex items-center gap-1">
                                        <Cpu size={10} /> CPU
                                    </div>
                                    <div className="text-sm font-bold tracking-tight">{server.stats?.cpu || '0.0'}%</div>
                                </div>
                                <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                                    <div className="text-[10px] uppercase font-black text-muted-foreground/50 mb-1 flex items-center gap-1">
                                        <Activity size={10} /> RAM
                                    </div>
                                    <div className="text-sm font-bold tracking-tight">{server.stats?.memory.used || 0} / {server.memory >= 1024 ? `${(server.memory / 1024).toFixed(1)}GB` : `${server.memory}MB`}</div>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <Link 
                                href={`/servers/${server.id}`}
                                className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"
                            >
                                <Terminal size={14} /> Console
                            </Link>
                            <button 
                                onClick={() => server.status === 'running' ? stopServer(server.id) : startServer(server.id)}
                                className={cn(
                                    "p-3 rounded-xl border transition-all active:scale-95",
                                    server.status === 'running' 
                                        ? "bg-rose-400/10 border-rose-400/20 text-rose-400 hover:bg-rose-400/20" 
                                        : "bg-emerald-400/10 border-emerald-400/20 text-emerald-400 hover:bg-emerald-400/20"
                                )}
                            >
                                <Power size={14} />
                            </button>
                            {user?.role === 'admin' && (
                                <button 
                                    onClick={() => setDeleteId(server.id)}
                                    className="p-3 bg-white/5 hover:bg-rose-400/10 border border-white/10 hover:border-rose-400/20 rounded-xl text-muted-foreground hover:text-rose-400 transition-all"
                                >
                                    <Trash2 size={14} />
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog 
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDeleteServer}
        title="Delete Server Instance"
        description="Are you sure you want to delete this server? This will permanently remove all files and data. This action cannot be undone."
        variant="danger"
        loading={actionLoading}
      />

      <CreateServerModal 
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreated={handleCreateServer}
      />
    </div>
  );
}
