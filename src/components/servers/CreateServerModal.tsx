"use client";

import { useState } from 'react';
import { 
  Server, 
  User as UserIcon, 
  Cpu, 
  Database, 
  Layers, 
  Layout, 
  Terminal,
  Loader2,
  HardDrive
} from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { useUsers } from '@/hooks/useUsers';
import { useNodes } from '@/hooks/useNodes';
import { useEggs } from '@/hooks/useEggs';

interface CreateServerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (data: any) => Promise<void>;
}

export function CreateServerModal({ isOpen, onClose, onCreated }: CreateServerModalProps) {
  const { users } = useUsers();
  const { nodes } = useNodes();
  const { eggs } = useEggs();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    ownerId: '',
    nodeId: '',
    eggId: '',
    docker_image: '',
    memory: '1024',
    cpu: '100',
    disk: '10240'
  });

  // Derived state for available images based on selected egg
  const selectedEgg = eggs.find(e => e.id === formData.eggId);
  const availableImages = selectedEgg?.docker_images 
    ? selectedEgg.docker_images.split('\n').map(line => {
        const [name, image] = line.split('=');
        return { name: name.trim(), image: image?.trim() };
      }).filter(item => item.name && item.image) 
    : [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await onCreated(formData);
      onClose();
      setFormData({
        name: '',
        ownerId: '',
        nodeId: '',
        eggId: '',
        docker_image: '',
        memory: '1024',
        cpu: '100',
        disk: '10240'
      });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={() => !loading && onClose()} title="Deploy New Instance">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Server Name</label>
            <input 
              type="text" 
              required
              placeholder="e.g. My Survival World"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Instance Owner</label>
              <select 
                required
                value={formData.ownerId}
                onChange={e => setFormData({...formData, ownerId: e.target.value})}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium appearance-none"
              >
                <option value="" className="bg-[#0a0a0c] text-white">Select User</option>
                {users.map(u => (
                  <option key={u.id} value={u.id} className="bg-[#0a0a0c] text-white">{u.username} ({u.email})</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Target Node</label>
              <select 
                required
                value={formData.nodeId}
                onChange={e => setFormData({...formData, nodeId: e.target.value})}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium appearance-none"
              >
                <option value="" className="bg-[#0a0a0c] text-white">Select Node</option>
                <option value="auto" className="bg-[#0a0a0c] text-primary font-bold">Automatic (RexShield Load Balancer)</option>
                {nodes.map(n => (
                  <option key={n.id} value={n.id} className="bg-[#0a0a0c] text-white">{n.name} ({n.ip})</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Game Template (Egg)</label>
            <select 
              required
              value={formData.eggId}
              onChange={e => setFormData({...formData, eggId: e.target.value})}
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium appearance-none"
            >
              <option value="" className="bg-[#0a0a0c] text-white">Select Template</option>
              {eggs.map(egg => (
                <option key={egg.id} value={egg.id} className="bg-[#0a0a0c] text-white">{egg.name} - {egg.category}</option>
              ))}
            </select>
          </div>

          {/* Docker Image Selection (if egg has multiple images) */}
          {availableImages.length > 0 && (
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Docker Image Version</label>
              <select 
                value={formData.docker_image}
                onChange={e => setFormData({...formData, docker_image: e.target.value})}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium appearance-none"
              >
                <option value="" className="bg-[#0a0a0c] text-white">Default ({selectedEgg?.docker_image})</option>
                {availableImages.map((img, idx) => (
                  <option key={idx} value={img.image} className="bg-[#0a0a0c] text-white">{img.name}</option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Memory (MB)</label>
              <input 
                type="number" 
                required
                value={formData.memory}
                onChange={e => setFormData({...formData, memory: e.target.value})}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">CPU (%)</label>
              <input 
                type="number" 
                required
                value={formData.cpu}
                onChange={e => setFormData({...formData, cpu: e.target.value})}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Disk (MB)</label>
              <input 
                type="number" 
                required
                value={formData.disk}
                onChange={e => setFormData({...formData, disk: e.target.value})}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium"
              />
            </div>
          </div>
        </div>

        {error && (
          <div className="text-xs text-destructive bg-destructive/10 border border-destructive/20 p-4 rounded-xl font-medium">
            {error}
          </div>
        )}

        <button 
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold hover:bg-primary/90 transition-all flex items-center justify-center gap-2 group shadow-xl shadow-primary/20 disabled:opacity-50"
        >
          {loading ? <Loader2 size={20} className="animate-spin" /> : <>Deploy Server Instance</>}
        </button>
      </form>
    </Modal>
  );
}
