"use client";

import { useState, useEffect, use } from 'react';
import axios from 'axios';
import { 
  Database as DbIcon, 
  Trash2, 
  Loader2, 
  Copy, 
  Check, 
  ShieldCheck,
  Server,
  Key,
  Database,
  ExternalLink,
  Info
} from 'lucide-react';
import { useServerContext } from '../ServerContext';
import { useNotification } from '@/context/NotificationContext';
import { DatabaseExplorer } from '@/components/servers/DatabaseExplorer';
import { cn } from '@/lib/utils';

export default function DatabasePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { server } = useServerContext();
  const { notify } = useNotification();
  const [db, setDb] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [showExplorer, setShowExplorer] = useState(false);
  const fetchDb = async () => {
    if (!server?.node) return;
    setLoading(true);
    const daemonUrl = `http://${server.node.ip}:${server.node.port}`;
    try {
      const res = await axios.get(`${daemonUrl}/api/servers/${id}/database`);
      setDb(res.data);
    } catch {
      setDb(null);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchDb();
  }, [id, server?.node]);

  const createDb = async () => {
    if (!server?.node) return;
    setCreating(true);
    const daemonUrl = `http://${server.node.ip}:${server.node.port}`;
    try {
      const res = await axios.post(`${daemonUrl}/api/servers/${id}/database`);
      setDb(res.data);
      notify({
        title: 'Database Created',
        message: 'Your MySQL instance is now ready to use.',
        type: 'success'
      });
    } catch (err: any) {
      notify({
        title: 'Creation Failed',
        message: err.response?.data?.error || 'Failed to instantiate database.',
        type: 'error'
      });
    }
    setCreating(false);
  };

  const deleteDb = async () => {
    if (!confirm('Are you sure? This will PERMANENTLY delete all data in this database.')) return;
    if (!server?.node) return;
    setDeleting(true);
    const daemonUrl = `http://${server.node.ip}:${server.node.port}`;
    try {
      await axios.delete(`${daemonUrl}/api/servers/${id}/database`);
      setDb(null);
      notify({
        title: 'Database Deleted',
        message: 'The MySQL instance and all data have been removed.',
        type: 'success'
      });
    } catch (err: any) {
      notify({
        title: 'Deletion Failed',
        message: 'Could not remove the database instance.',
        type: 'error'
      });
    }
    setDeleting(false);
  };

  const copy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 1500);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground">
        <Loader2 size={32} className="animate-spin" />
      </div>
    );
  }

  if (!db) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-6 text-center animate-in fade-in zoom-in-95 duration-500">
        <div className="w-20 h-20 rounded-full bg-primary/5 flex items-center justify-center text-primary/40">
          <Database size={40} />
        </div>
        <div className="max-w-md space-y-2">
          <h2 className="text-2xl font-bold tracking-tight">No Database Instance</h2>
          <p className="text-muted-foreground">This server doesn't have a linked database yet. You can create a dedicated MySQL 8.0 instance with a single click.</p>
        </div>
        <button 
          onClick={createDb}
          disabled={creating}
          className="bg-primary/20 text-primary border border-primary/20 px-8 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-primary/30 transition-all disabled:opacity-50"
        >
          {creating ? <Loader2 size={18} className="animate-spin" /> : <DbIcon size={18} />}
          {creating ? 'Creating Instance...' : 'Create Database'}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-3">
             <ShieldCheck size={24} className="text-emerald-400" /> Database Security
          </h2>
          <p className="text-sm text-muted-foreground">Your database is isolated in a private network and accessible only by this server.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowExplorer(!showExplorer)}
            className={cn(
              "px-6 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2",
              showExplorer ? "bg-primary text-primary-foreground shadow-lg" : "bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20"
            )}
          >
            {showExplorer ? <Database size={14} /> : <ExternalLink size={14} />}
            {showExplorer ? 'Hide Explorer' : 'Manage Data (RexDB)'}
          </button>
          <button 
            onClick={deleteDb}
            disabled={deleting}
            className="bg-rose-400/10 text-rose-400 border border-rose-400/20 px-4 py-2 rounded-xl text-xs font-bold hover:bg-rose-400/20 active:scale-95 transition-all disabled:opacity-50 flex items-center gap-2"
          >
            {deleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
            Delete Instance
          </button>
        </div>
      </div>

      {showExplorer && server?.node ? (
        <div className="animate-in fade-in slide-in-from-top-4 duration-500">
           <DatabaseExplorer 
            serverId={id} 
            daemonUrl={`http://${server.node.ip}:${server.node.port}`} 
           />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Info Card */}
          <div className="glass p-6 rounded-[2rem] border border-white/5 space-y-6">
            <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-primary">
              <Info size={14} /> Connection Information
            </div>
            
            <div className="space-y-4">
              <InfoRow 
                label="Hostname" 
                value={`rex-db-${id}`} 
                icon={<Server size={14} />} 
                onCopy={() => copy(`rex-db-${id}`, 'host')}
                copied={copied === 'host'}
              />
              <InfoRow 
                label="Database Name" 
                value={db.name} 
                icon={<Database size={14} />} 
                onCopy={() => copy(db.name, 'name')}
                copied={copied === 'name'}
              />
              <InfoRow 
                label="Username" 
                value={db.username} 
                icon={<Server size={14} />} 
                onCopy={() => copy(db.username, 'user')}
                copied={copied === 'user'}
              />
              <InfoRow 
                label="Password" 
                value={db.password} 
                icon={<Key size={14} />} 
                isPassword
                onCopy={() => copy(db.password, 'pass')}
                copied={copied === 'pass'}
              />
            </div>
          </div>

          {/* Instructions Card */}
          <div className="bg-primary/5 p-6 rounded-[2rem] border border-primary/10 flex flex-col justify-between">
            <div className="space-y-4">
              <h3 className="font-bold flex items-center gap-2">
                <ExternalLink size={18} className="text-primary" /> How to connect?
              </h3>
              <div className="space-y-4 text-sm text-muted-foreground leading-relaxed">
                <p>
                  To connect your application to this database, use the <span className="text-white font-bold">Hostname</span> provided. 
                  Since they are on the same private network, they communicate instantly and securely.
                </p>
                <div className="bg-black/40 rounded-xl p-4 font-mono text-xs border border-white/5 space-y-1">
                  <div className="text-primary/50"># Example Connection</div>
                  <div>DB_HOST=rex-db-{id}</div>
                  <div>DB_USER={db.username}</div>
                  <div>DB_NAME={db.name}</div>
                </div>
              </div>
            </div>
            
            <div className="mt-6 p-4 rounded-xl bg-amber-400/5 border border-amber-400/10 flex gap-3 items-start">
               <ShieldCheck size={18} className="text-amber-400 shrink-0" />
               <p className="text-[10px] text-amber-400/80 leading-tight">
                 External access is disabled by default for maximum security. Use the provided internal hostname.
               </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value, icon, onCopy, copied, isPassword = false }: any) {
  const [show, setShow] = useState(!isPassword);

  return (
    <div className="space-y-1 group">
      <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/50 flex items-center gap-1.5">
        {icon} {label}
      </div>
      <div className="flex items-center gap-2">
        <div className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm font-mono truncate">
          {show ? value : '••••••••••••••••'}
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {isPassword && (
            <button 
              onClick={() => setShow(!show)}
              className="p-2 hover:bg-white/5 rounded-lg transition-colors text-muted-foreground hover:text-white"
            >
              <Key size={14} />
            </button>
          )}
          <button 
            onClick={onCopy}
            className="p-2 hover:bg-white/5 rounded-lg transition-colors text-muted-foreground hover:text-white"
          >
            {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
          </button>
        </div>
      </div>
    </div>
  );
}
