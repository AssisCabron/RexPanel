"use client";

import { useState } from 'react';
import { 
  Server as ServerIcon, 
  Plus, 
  Search, 
  MoreVertical, 
  Trash2, 
  Activity, 
  Globe, 
  Cpu, 
  HardDrive,
  Loader2,
  MapPin,
  Settings,
  RefreshCw
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useNodes, Node } from '@/hooks/useNodes';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Dropdown } from '@/components/ui/Dropdown';

export default function NodesPage() {
  const { nodes, loading, createNode, updateNode, deleteNode, fetchNodes } = useNodes();
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingNode, setEditingNode] = useState<Node | null>(null);
  const [viewingNode, setViewingNode] = useState<Node | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    ip: '',
    port: '3001',
    location: 'Belo Horizonte, BR'
  });
  
  const [actionLoading, setActionLoading] = useState(false);
  const [errorStatus, setErrorStatus] = useState('');

  const filteredNodes = nodes.filter(node => 
    node.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    node.ip.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateNode = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setErrorStatus('');
    try {
      await createNode(formData);
      setIsCreateModalOpen(false);
      setFormData({ name: '', ip: '', port: '3001', location: 'Belo Horizonte, BR' });
    } catch (err: any) {
      setErrorStatus(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateNode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNode) return;
    setActionLoading(true);
    setErrorStatus('');
    try {
      await updateNode(editingNode.id, formData);
      setEditingNode(null);
    } catch (err: any) {
      setErrorStatus(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const openConfigureModal = (node: Node) => {
    setEditingNode(node);
    setFormData({
      name: node.name,
      ip: node.ip,
      port: node.port.toString(),
      location: node.location || ''
    });
    setErrorStatus('');
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setActionLoading(true);
    try {
      await deleteNode(deleteId);
      setDeleteId(null);
    } catch (err: any) {
      setErrorStatus(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">Nodes</h1>
          <p className="text-muted-foreground font-medium">Manage and monitor your infrastructure nodes.</p>
        </div>
        <div className="flex items-center gap-3">
            <button 
                onClick={() => fetchNodes()}
                className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-all text-muted-foreground border border-white/5"
            >
                <RefreshCw size={20} className={cn(loading && "animate-spin")} />
            </button>
            <button 
                onClick={() => setIsCreateModalOpen(true)}
                className="bg-primary text-primary-foreground px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-primary/90 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-primary/20"
            >
                <Plus size={20} />
                <span>Create Node</span>
            </button>
        </div>
      </div>

      {/* Nodes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
             Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="glass rounded-[2rem] p-8 h-64 animate-pulse bg-white/5" />
             ))
        ) : filteredNodes.length === 0 ? (
            <div className="col-span-full glass rounded-[2rem] p-20 flex flex-col items-center justify-center gap-4 text-center opacity-50">
                <Activity size={64} />
                <div className="space-y-1">
                    <h3 className="text-xl font-bold">No nodes found</h3>
                    <p className="text-sm font-medium">Start by adding your first daemon node.</p>
                </div>
            </div>
        ) : (
            filteredNodes.map((node) => (
                <div key={node.id} className="group glass rounded-[2.5rem] p-8 hover:scale-[1.02] transition-all duration-300 relative overflow-hidden border border-white/5">
                    {/* Background Pattern */}
                    <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-125 transition-transform duration-500">
                        <Globe size={120} />
                    </div>

                    <div className="flex flex-col h-full space-y-6 relative z-10">
                        <div className="flex items-start justify-between">
                                <div className="flex items-center gap-2">
                                    <h3 className="text-xl font-bold tracking-tight">{node.name}</h3>
                                    <div className={cn(
                                        "w-2 h-2 rounded-full",
                                        node.status === 'online' ? "bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.5)]" :
                                        node.status === 'offline' ? "bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.5)]" :
                                        "bg-yellow-500 animate-pulse shadow-[0_0_12px_rgba(245,158,11,0.5)]"
                                    )} />
                                    <div className={cn(
                                        "px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-wider border",
                                        node.healthStatus === 'healthy' ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" :
                                        node.healthStatus === 'attention' ? "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" :
                                        node.healthStatus === 'critical' ? "bg-rose-500/10 text-rose-500 border-rose-500/20" :
                                        "bg-white/5 text-muted-foreground border-white/10"
                                    )}>
                                        {node.healthStatus || 'Checking'}
                                    </div>
                                    <div className="ml-auto text-primary font-black text-[10px] bg-primary/10 px-2 py-0.5 rounded border border-primary/20">
                                        SCORE: {node.score ?? '--'}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 text-muted-foreground text-xs font-bold uppercase tracking-wider">
                                    <MapPin size={12} />
                                    {node.location || 'Unknown Location'}
                                </div>
                            <Dropdown 
                                trigger={
                                    <button className="p-2 hover:bg-white/10 rounded-xl transition-all text-muted-foreground">
                                        <MoreVertical size={18} />
                                    </button>
                                }
                                items={[
                                    { label: 'Configure', icon: <Settings size={16} />, onClick: () => openConfigureModal(node) },
                                    { label: 'Delete Node', icon: <Trash2 size={16} />, variant: 'danger', onClick: () => setDeleteId(node.id) }
                                ]}
                            />
                        </div>

                        <div className="space-y-4 pt-4 border-t border-white/5">
                            <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
                                        <Cpu size={16} />
                                    </div>
                                    <span className="font-semibold text-muted-foreground">IP Address</span>
                                </div>
                                <span className="font-bold font-mono">{node.ip}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
                                        <ServerIcon size={16} />
                                    </div>
                                    <span className="font-semibold text-muted-foreground">Servers</span>
                                </div>
                                <span className="font-bold">{node._count?.servers || 0} Instances</span>
                            </div>
                        </div>

                        <div className="mt-auto pt-4">
                            <button 
                                onClick={() => setViewingNode(node)}
                                className="w-full py-3 bg-white/5 hover:bg-white/10 rounded-2xl text-sm font-bold transition-all border border-white/5"
                            >
                                View Details
                            </button>
                        </div>
                    </div>
                </div>
            ))
        )}
      </div>

      {/* Modal De Criação */}
      <Modal isOpen={isCreateModalOpen} onClose={() => !actionLoading && setIsCreateModalOpen(false)} title="Add New Node">
        <form onSubmit={handleCreateNode} className="space-y-6">
            <div className="space-y-4">
                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Node Name</label>
                    <input 
                        type="text" 
                        required
                        placeholder="My Main Node"
                        value={formData.name}
                        onChange={e => setFormData({...formData, name: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium"
                    />
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                    <div className="col-span-2 space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">IP Address</label>
                        <input 
                            type="text" 
                            required
                            placeholder="127.0.0.1"
                            value={formData.ip}
                            onChange={e => setFormData({...formData, ip: e.target.value})}
                            className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium font-mono"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Port</label>
                        <input 
                            type="number" 
                            required
                            placeholder="3001"
                            value={formData.port}
                            onChange={e => setFormData({...formData, port: e.target.value})}
                            className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium"
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Location</label>
                    <input 
                        type="text" 
                        required
                        placeholder="e.g. Belo Horizonte, BR"
                        value={formData.location}
                        onChange={e => setFormData({...formData, location: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium"
                    />
                </div>
            </div>

            {errorStatus && (
                <div className="text-xs text-destructive bg-destructive/10 border border-destructive/20 p-4 rounded-xl font-medium">
                    {errorStatus}
                </div>
            )}

            <button 
                type="submit"
                disabled={actionLoading}
                className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold hover:bg-primary/90 transition-all flex items-center justify-center gap-2 group shadow-xl shadow-primary/20 disabled:opacity-50"
            >
                {actionLoading ? <Loader2 size={20} className="animate-spin" /> : <>Register Node</>}
            </button>
        </form>
      </Modal>

      <ConfirmDialog 
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Node"
        description="Are you sure you want to delete this node? This will not delete the servers on it, but they will be unreachable until moved."
        variant="danger"
        loading={actionLoading}
      />

      {/* Modal De Edição */}
      <Modal isOpen={!!editingNode} onClose={() => !actionLoading && setEditingNode(null)} title="Configure Node">
        <form onSubmit={handleUpdateNode} className="space-y-6">
            <div className="space-y-4">
                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Node Name</label>
                    <input 
                        type="text" 
                        required
                        placeholder="My Main Node"
                        value={formData.name}
                        onChange={e => setFormData({...formData, name: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium"
                    />
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                    <div className="col-span-2 space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">IP Address</label>
                        <input 
                            type="text" 
                            required
                            placeholder="127.0.0.1"
                            value={formData.ip}
                            onChange={e => setFormData({...formData, ip: e.target.value})}
                            className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium font-mono"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Port</label>
                        <input 
                            type="number" 
                            required
                            placeholder="3001"
                            value={formData.port}
                            onChange={e => setFormData({...formData, port: e.target.value})}
                            className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium"
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Location</label>
                    <input 
                        type="text" 
                        required
                        placeholder="e.g. Belo Horizonte, BR"
                        value={formData.location}
                        onChange={e => setFormData({...formData, location: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium"
                    />
                </div>
            </div>

            {errorStatus && (
                <div className="text-xs text-destructive bg-destructive/10 border border-destructive/20 p-4 rounded-xl font-medium">
                    {errorStatus}
                </div>
            )}

            <button 
                type="submit"
                disabled={actionLoading}
                className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold hover:bg-primary/90 transition-all flex items-center justify-center gap-2 group shadow-xl shadow-primary/20 disabled:opacity-50"
            >
                {actionLoading ? <Loader2 size={20} className="animate-spin" /> : <>Save Changes</>}
            </button>
        </form>
      </Modal>

      {/* Modal De Detalhes */}
      <Modal isOpen={!!viewingNode} onClose={() => setViewingNode(null)} title="Node Details">
        {viewingNode && (
            <div className="space-y-8 animate-in zoom-in-95 duration-300">
                <div className="grid grid-cols-2 gap-4">
                    <div className="glass-light p-6 rounded-3xl border border-white/5">
                        <div className="text-[10px] uppercase tracking-widest font-black text-muted-foreground mb-2">Node Name</div>
                        <div className="text-lg font-bold">{viewingNode.name}</div>
                    </div>
                    <div className="glass-light p-6 rounded-3xl border border-white/5">
                        <div className="text-[10px] uppercase tracking-widest font-black text-muted-foreground mb-2">Location</div>
                        <div className="text-lg font-bold">{viewingNode.location}</div>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="flex items-center justify-between px-2">
                        <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground">Technical Info</h4>
                    </div>
                    <div className="glass-light rounded-3xl border border-white/5 overflow-hidden divide-y divide-white/5">
                        <div className="flex items-center justify-between p-5">
                            <span className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                                <Cpu size={14} /> IP Endpoint
                            </span>
                            <span className="font-mono text-sm font-bold bg-white/5 px-3 py-1 rounded-lg">
                                {viewingNode.ip}:{viewingNode.port}
                            </span>
                        </div>
                        <div className="flex items-center justify-between p-5">
                            <span className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                                <Activity size={14} /> Status
                            </span>
                            <span className={cn(
                                "text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-lg",
                                viewingNode.status === 'online' ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
                            )}>
                                {viewingNode.status}
                            </span>
                        </div>
                        <div className="flex items-center justify-between p-5">
                            <span className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                                <ServerIcon size={14} /> Active Servers
                            </span>
                            <span className="font-bold">{viewingNode._count?.servers || 0}</span>
                        </div>
                    </div>
                </div>

                <div className="p-6 glass rounded-3xl border border-white/5 bg-primary/5 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                        <Globe size={20} />
                    </div>
                    <div className="flex-1">
                        <div className="text-[10px] uppercase tracking-widest font-black text-primary/70">Orchestration ID</div>
                        <div className="font-mono text-xs font-semibold text-muted-foreground truncate">{viewingNode.id}</div>
                    </div>
                </div>

                <button 
                    onClick={() => setViewingNode(null)}
                    className="w-full py-4 bg-white/5 hover:bg-white/10 border border-white/5 rounded-2xl font-bold transition-all"
                >
                    Close Overview
                </button>
            </div>
        )}
      </Modal>
    </div>
  );
}
