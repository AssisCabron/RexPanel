"use client";

import { useState } from 'react';
import { 
  Dna, 
  Plus, 
  Search, 
  Terminal, 
  Tag, 
  Layers, 
  Package,
  Loader2,
  FileCode,
  Info,
  Settings,
  Upload
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEggs, Egg } from '@/hooks/useEggs';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Trash2 } from 'lucide-react';

export default function EggsPage() {
  const { eggs, loading, createEgg, updateEgg, deleteEgg, importEgg } = useEggs();
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importJson, setImportJson] = useState('');
  const [editingEgg, setEditingEgg] = useState<Egg | null>(null);
  const [viewingEgg, setViewingEgg] = useState<Egg | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'Minecraft',
    docker_image: 'eclipse-temurin:17-jre',
    docker_images: '',
    startup_command: ''
  });
  
  const [actionLoading, setActionLoading] = useState(false);
  const [errorStatus, setErrorStatus] = useState('');

  const filteredEggs = eggs.filter(egg => 
    egg.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    egg.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateEgg = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setErrorStatus('');
    try {
      await createEgg(formData);
      setIsCreateModalOpen(false);
      setFormData({ name: '', description: '', category: 'Minecraft', docker_image: 'eclipse-temurin:17-jre', docker_images: '', startup_command: '' });
    } catch (err: any) {
      setErrorStatus(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateEgg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEgg) return;
    setActionLoading(true);
    setErrorStatus('');
    try {
      await updateEgg(editingEgg.id, formData);
      setEditingEgg(null);
    } catch (err: any) {
      setErrorStatus(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteEgg = async () => {
    if (!deleteId) return;
    setActionLoading(true);
    try {
      await deleteEgg(deleteId);
      setDeleteId(null);
    } catch (err: any) {
      setErrorStatus(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleImportEgg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!importJson.trim()) return;
    
    setActionLoading(true);
    setErrorStatus('');
    try {
      const parsed = JSON.parse(importJson);
      await importEgg(parsed);
      setIsImportModalOpen(false);
      setImportJson('');
    } catch (err: any) {
      setErrorStatus(err.message || 'Invalid JSON format');
    } finally {
      setActionLoading(false);
    }
  };

  const openConfigureModal = (egg: Egg) => {
    setEditingEgg(egg);
    setFormData({
      name: egg.name,
      description: egg.description || '',
      category: egg.category,
      docker_image: egg.docker_image,
      docker_images: egg.docker_images || '',
      startup_command: egg.startup_command
    });
    setErrorStatus('');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">Eggs</h1>
          <p className="text-muted-foreground font-medium">Manage game templates and startup configurations.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => {
              setImportJson('');
              setErrorStatus('');
              setIsImportModalOpen(true);
            }}
            className="bg-white/5 border border-white/10 text-foreground px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-white/10 active:scale-[0.98] transition-all hover:border-primary/50"
          >
            <Upload size={20} className="text-primary" />
            <span>Import Egg</span>
          </button>
          <button 
            onClick={() => setIsCreateModalOpen(true)}
            className="bg-primary text-primary-foreground px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-primary/90 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-primary/20"
          >
            <Plus size={20} />
            <span>New Egg</span>
          </button>
        </div>
      </div>

      <div className="glass rounded-[2rem] overflow-hidden">
        <div className="p-6 border-b border-white/5 flex items-center gap-4">
          <div className="relative flex-1 max-w-md group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search eggs by name or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 transition-all font-medium text-sm"
            />
          </div>
          <div className="bg-white/5 px-4 py-3 rounded-2xl border border-white/10 text-xs font-bold text-muted-foreground tracking-wider uppercase">
            {filteredEggs.length} Ready Templates
          </div>
        </div>

        <div className="divide-y divide-white/5">
          {loading ? (
            <div className="px-8 py-20 text-center">
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="animate-spin text-primary" size={32} />
                <span className="text-muted-foreground font-medium">Loading templates...</span>
              </div>
            </div>
          ) : filteredEggs.length === 0 ? (
            <div className="px-8 py-20 text-center">
              <div className="flex flex-col items-center gap-4 opacity-50">
                <Dna size={48} />
                <span className="text-muted-foreground font-medium">No templates available</span>
              </div>
            </div>
          ) : (
            filteredEggs.map((egg) => (
              <div key={egg.id} className="p-8 group hover:bg-white/[0.02] transition-colors relative overflow-hidden">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 relative z-10">
                    <div className="flex items-start gap-6 max-w-2xl">
                        <div className="w-16 h-16 rounded-[1.5rem] bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                            <Package size={28} />
                        </div>
                        <div className="space-y-2">
                            <div className="flex items-center gap-3">
                                <h3 className="text-xl font-bold">{egg.name}</h3>
                                <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                                    {egg.category}
                                </span>
                            </div>
                            <p className="text-sm text-muted-foreground font-medium line-clamp-2">
                                {egg.description || 'Global template for game server orchestration. Includes pre-configured startup flags and container isolation.'}
                            </p>
                        </div>
                    </div>

                    <div className="flex-1 lg:max-w-md">
                        <div className="bg-black/40 rounded-2xl p-4 border border-white/5 group-hover:border-primary/20 transition-colors">
                            <div className="flex items-center gap-2 mb-2 text-primary font-bold text-[10px] uppercase tracking-widest">
                                <Terminal size={12} />
                                Startup Command
                            </div>
                            <code className="text-[11px] font-mono text-muted-foreground break-all leading-relaxed">
                                {egg.startup_command}
                            </code>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button 
                            onClick={() => setViewingEgg(egg)}
                            className="p-3 hover:bg-white/5 rounded-xl transition-all text-muted-foreground"
                        >
                            <Info size={18} />
                        </button>
                        <button 
                            onClick={() => openConfigureModal(egg)}
                            className="p-3 hover:bg-white/5 rounded-xl transition-all text-muted-foreground"
                        >
                            <Settings size={18} />
                        </button>
                        <button 
                            onClick={() => setDeleteId(egg.id)}
                            className="p-3 hover:bg-white/5 rounded-xl transition-all text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                            <Trash2 size={18} />
                        </button>
                    </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal De Criação */}
      <Modal isOpen={isCreateModalOpen} onClose={() => !actionLoading && setIsCreateModalOpen(false)} title="Create New Egg">
        <form onSubmit={handleCreateEgg} className="space-y-6">
            <div className="space-y-4">
                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Egg Name</label>
                    <input 
                        type="text" 
                        required
                        placeholder="e.g. Minecraft (Valkyrie)"
                        value={formData.name}
                        onChange={e => setFormData({...formData, name: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Docker Image</label>
                    <input 
                        type="text" 
                        required
                        placeholder="e.g. eclipse-temurin:17-jre"
                        value={formData.docker_image}
                        onChange={e => setFormData({...formData, docker_image: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium font-mono text-sm"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Startup Command</label>
                    <div className="relative group">
                        <Terminal size={18} className="absolute left-4 top-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                        <textarea 
                            required
                            rows={3}
                            placeholder="java -Xms128M -Xmx{{MEMORY}}M -jar paper.jar"
                            value={formData.startup_command}
                            onChange={e => setFormData({...formData, startup_command: e.target.value})}
                            className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-5 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium font-mono text-sm resize-none"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Category</label>
                        <select 
                            value={formData.category}
                            onChange={e => setFormData({...formData, category: e.target.value})}
                            className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium appearance-none cursor-pointer"
                        >
                            <option value="Minecraft">Minecraft</option>
                            <option value="Source">Source Engine</option>
                            <option value="General">General App</option>
                            <option value="Database">Database</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Icon Template</label>
                        <div className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 flex items-center justify-between font-medium text-muted-foreground opacity-50">
                            <span>Standard</span>
                            <Layers size={18} />
                        </div>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Description (Optional)</label>
                    <textarea 
                        rows={2}
                        placeholder="Briefly describe this configuration..."
                        value={formData.description}
                        onChange={e => setFormData({...formData, description: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium resize-none"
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
                {actionLoading ? <Loader2 size={20} className="animate-spin" /> : <>Create Egg Configuration</>}
            </button>
        </form>
      </Modal>

      <ConfirmDialog 
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDeleteEgg}
        title="Delete Egg template"
        description="Are you sure you want to delete this game template? Servers using this egg will not be deleted, but they might fail to start if the template is missing."
        variant="danger"
        loading={actionLoading}
      />

      {/* Modal De Edição */}
      <Modal isOpen={!!editingEgg} onClose={() => !actionLoading && setEditingEgg(null)} title="Configure Egg Template">
        <form onSubmit={handleUpdateEgg} className="space-y-6">
            <div className="space-y-4">
                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Egg Name</label>
                    <input 
                        type="text" 
                        required
                        placeholder="e.g. Minecraft (Valkyrie)"
                        value={formData.name}
                        onChange={e => setFormData({...formData, name: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Docker Image</label>
                    <input 
                        type="text" 
                        required
                        placeholder="e.g. eclipse-temurin:17-jre"
                        value={formData.docker_image}
                        onChange={e => setFormData({...formData, docker_image: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium font-mono text-sm"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Startup Command</label>
                    <div className="relative group">
                        <Terminal size={18} className="absolute left-4 top-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                        <textarea 
                            required
                            rows={3}
                            placeholder="java -Xms128M -Xmx{{MEMORY}}M -jar paper.jar"
                            value={formData.startup_command}
                            onChange={e => setFormData({...formData, startup_command: e.target.value})}
                            className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-5 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium font-mono text-sm resize-none"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Category</label>
                        <select 
                            value={formData.category}
                            onChange={e => setFormData({...formData, category: e.target.value})}
                            className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium appearance-none cursor-pointer"
                        >
                            <option value="Minecraft">Minecraft</option>
                            <option value="Source">Source Engine</option>
                            <option value="General">General App</option>
                            <option value="Database">Database</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Icon Template</label>
                        <div className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 flex items-center justify-between font-medium text-muted-foreground opacity-50">
                            <span>Standard</span>
                            <Layers size={18} />
                        </div>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Description (Optional)</label>
                    <textarea 
                        rows={2}
                        placeholder="Briefly describe this configuration..."
                        value={formData.description}
                        onChange={e => setFormData({...formData, description: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium resize-none"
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
                {actionLoading ? <Loader2 size={20} className="animate-spin" /> : <>Save Template Changes</>}
            </button>
        </form>
      </Modal>

      {/* Modal De Importação */}
      <Modal isOpen={isImportModalOpen} onClose={() => !actionLoading && setIsImportModalOpen(false)} title="Import Pterodactyl/Pelican Egg">
        <form onSubmit={handleImportEgg} className="space-y-6">
            <div className="space-y-4">
                <p className="text-sm text-muted-foreground font-medium px-1">
                    Paste the JSON export of your egg from Pterodactyl or Pelican. We will automatically translate placeholders and configurations.
                </p>
                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">JSON Configuration</label>
                    <textarea 
                        required
                        rows={10}
                        placeholder='{ "name": "Paper", "startup": "java ...", ... }'
                        value={importJson}
                        onChange={e => setImportJson(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-mono text-[11px] resize-none"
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
                {actionLoading ? <Loader2 size={20} className="animate-spin" /> : <>Process Import</>}
            </button>
        </form>
      </Modal>

      {/* Modal De Detalhes */}
      <Modal isOpen={!!viewingEgg} onClose={() => setViewingEgg(null)} title="Egg Template Details">
        {viewingEgg && (
            <div className="space-y-8 animate-in zoom-in-95 duration-300">
                <div className="flex items-center gap-6">
                    <div className="w-20 h-20 rounded-[2rem] bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                        <Package size={40} />
                    </div>
                    <div className="space-y-1">
                        <h3 className="text-2xl font-black">{viewingEgg.name}</h3>
                        <div className="flex items-center gap-2">
                            <span className="bg-primary/20 text-primary text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-primary/10">
                                {viewingEgg.category}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-3">
                        <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground px-1">Template Description</h4>
                        <div className="glass-light p-6 rounded-3xl border border-white/5 text-sm font-medium leading-relaxed text-muted-foreground">
                            {viewingEgg.description || 'This template is used for orchestrating game server instances with optimized startup flags and isolated container runtime.'}
                        </div>
                    </div>
                    
                    <div className="space-y-3">
                        <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground px-1">Container Image</h4>
                        <div className="glass-light p-4 rounded-2xl border border-white/5 text-sm font-mono font-medium text-primary bg-primary/5">
                            {viewingEgg.docker_image}
                        </div>
                    </div>

                    <div className="space-y-3">
                        <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground px-1">Startup Logic</h4>
                        <div className="bg-black/40 p-6 rounded-3xl border border-white/5 group relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                                <Terminal size={64} />
                            </div>
                            <div className="flex items-center gap-2 mb-4 text-primary font-black text-[10px] uppercase tracking-widest relative z-10">
                                <FileCode size={14} /> Execution Command
                            </div>
                            <code className="text-xs font-mono text-muted-foreground block break-all leading-loose relative z-10 bg-white/5 p-4 rounded-xl border border-white/5">
                                {viewingEgg.startup_command}
                            </code>
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-between p-6 glass rounded-3xl border border-white/5 bg-primary/5">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                            <Tag size={18} />
                        </div>
                        <div>
                            <div className="text-[10px] uppercase tracking-widest font-black text-primary/70">Internal ID</div>
                            <div className="font-mono text-[10px] font-semibold text-muted-foreground">{viewingEgg.id}</div>
                        </div>
                    </div>
                </div>

                <button 
                    onClick={() => setViewingEgg(null)}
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
