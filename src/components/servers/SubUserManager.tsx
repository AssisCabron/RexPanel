"use client";

import { useState } from 'react';
import { 
  Users, UserPlus, Trash2, Loader2, Shield, 
  Terminal, FileText, Rocket, Settings, Database, Play, Square,
  ChevronDown, ChevronUp, Mail
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSubUsers, SubUser } from '@/hooks/useSubUsers';
import { useNotification } from '@/context/NotificationContext';

interface SubUserManagerProps {
  serverId: string;
  daemonUrl: string;
}

const ALL_PERMISSIONS = [
  { key: 'console', label: 'Console', icon: Terminal, desc: 'View output & send commands' },
  { key: 'files', label: 'Files', icon: FileText, desc: 'Browse, upload & edit files' },
  { key: 'startup', label: 'Startup', icon: Rocket, desc: 'Edit startup configuration' },
  { key: 'config', label: 'Config', icon: Settings, desc: 'Edit server.properties' },
  { key: 'database', label: 'Database', icon: Database, desc: 'Access RexDB Explorer' },
  { key: 'start', label: 'Start', icon: Play, desc: 'Start & restart the server' },
  { key: 'stop', label: 'Stop', icon: Square, desc: 'Stop the server' },
];

export function SubUserManager({ serverId, daemonUrl }: SubUserManagerProps) {
  const { notify } = useNotification();
  const { subUsers, loading, addSubUser, updatePermissions, removeSubUser } = useSubUsers(serverId, daemonUrl);
  
  const [email, setEmail] = useState('');
  const [selectedPerms, setSelectedPerms] = useState<string[]>(['console']);
  const [adding, setAdding] = useState(false);
  const [expandedUser, setExpandedUser] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const togglePerm = (key: string, current: string[]) => {
    return current.includes(key) ? current.filter(p => p !== key) : [...current, key];
  };

  const handleAdd = async () => {
    if (!email.trim()) return;
    setAdding(true);
    try {
      const result = await addSubUser(email.trim(), selectedPerms);
      setEmail('');
      setSelectedPerms(['console']);
      if (result.autoCreated && result.generatedPassword) {
        notify({ 
          title: 'Account Created', 
          message: `New account created for ${email.trim()}.\n\nUsername: ${result.user.username}\nPassword: ${result.generatedPassword}\n\nShare these credentials with the user.`, 
          type: 'success' 
        });
      } else {
        notify({ title: 'Sub-User', message: `Successfully added ${email.trim()} as a sub-user.`, type: 'success' });
      }
    } catch (err: any) {
      notify({ title: 'Sub-User', message: err.response?.data?.error || 'Failed to add sub-user.', type: 'error' });
    }
    setAdding(false);
  };

  const handleRemove = async (su: SubUser) => {
    setRemovingId(su.id);
    try {
      await removeSubUser(su.id);
      notify({ title: 'Sub-User', message: `Removed ${su.user.username} from this server.`, type: 'success' });
    } catch (err: any) {
      notify({ title: 'Sub-User', message: err.response?.data?.error || 'Failed to remove sub-user.', type: 'error' });
    }
    setRemovingId(null);
  };

  const handlePermUpdate = async (su: SubUser, perm: string) => {
    const newPerms = togglePerm(perm, su.permissions);
    try {
      await updatePermissions(su.id, newPerms);
    } catch (err: any) {
      notify({ title: 'Sub-User', message: err.response?.data?.error || 'Failed to update permissions.', type: 'error' });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={32} className="animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
        <Users size={12} className="text-primary" /> Sub-User Management
      </div>

      {/* Add Sub-User Form */}
      <div className="glass rounded-2xl border border-white/5 p-5 space-y-4">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-muted-foreground">
          <UserPlus size={14} className="text-emerald-400" /> Add Sub-User
        </div>

        <div className="flex gap-3">
          <div className="relative flex-1">
            <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/50" />
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Enter user email..."
              className="w-full bg-black/40 border border-white/10 rounded-xl pl-11 pr-4 py-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/40"
              onKeyDown={e => e.key === 'Enter' && handleAdd()}
            />
          </div>
          <button
            onClick={handleAdd}
            disabled={adding || !email.trim()}
            className="bg-primary/20 text-primary hover:bg-primary/30 border border-primary/20 px-5 py-3 rounded-xl font-bold text-xs uppercase tracking-widest transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {adding ? <Loader2 size={14} className="animate-spin" /> : <UserPlus size={14} />}
            Add
          </button>
        </div>

        {/* Permission selector for new user */}
        <div className="space-y-2">
          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70">
            Initial Permissions
          </span>
          <div className="flex flex-wrap gap-2">
            {ALL_PERMISSIONS.map(p => {
              const Icon = p.icon;
              const active = selectedPerms.includes(p.key);
              return (
                <button
                  key={p.key}
                  onClick={() => setSelectedPerms(togglePerm(p.key, selectedPerms))}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all border",
                    active 
                      ? "bg-primary/20 text-primary border-primary/20" 
                      : "bg-white/5 text-muted-foreground border-white/10 hover:bg-white/10"
                  )}
                >
                  <Icon size={10} />
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sub-User List */}
      <div className="space-y-3">
        {subUsers.length === 0 ? (
          <div className="glass rounded-2xl border border-white/5 p-8 text-center">
            <Shield size={32} className="text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm font-bold text-muted-foreground/60">No sub-users yet</p>
            <p className="text-xs text-muted-foreground/40 mt-1">Add a user above to share access to this server.</p>
          </div>
        ) : (
          subUsers.map(su => {
            const isExpanded = expandedUser === su.id;
            return (
              <div key={su.id} className="glass rounded-2xl border border-white/5 overflow-hidden transition-all">
                {/* User Row */}
                <div 
                  className="flex items-center justify-between p-4 cursor-pointer hover:bg-white/[0.02] transition-colors"
                  onClick={() => setExpandedUser(isExpanded ? null : su.id)}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-black text-sm uppercase">
                      {su.user.username.charAt(0)}
                    </div>
                    <div>
                      <div className="text-sm font-bold">{su.user.username}</div>
                      <div className="text-[10px] text-muted-foreground/60 font-mono">{su.user.email}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex gap-1">
                      {su.permissions.slice(0, 3).map(p => {
                        const perm = ALL_PERMISSIONS.find(ap => ap.key === p);
                        if (!perm) return null;
                        const Icon = perm.icon;
                        return (
                          <div key={p} className="w-6 h-6 rounded-md bg-primary/10 flex items-center justify-center" title={perm.label}>
                            <Icon size={10} className="text-primary" />
                          </div>
                        );
                      })}
                      {su.permissions.length > 3 && (
                        <div className="w-6 h-6 rounded-md bg-white/5 flex items-center justify-center text-[9px] font-bold text-muted-foreground">
                          +{su.permissions.length - 3}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={e => { e.stopPropagation(); handleRemove(su); }}
                      disabled={removingId === su.id}
                      className="w-8 h-8 rounded-lg bg-rose-400/10 text-rose-400 hover:bg-rose-400/20 transition-all flex items-center justify-center disabled:opacity-50"
                    >
                      {removingId === su.id ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
                    </button>
                    {isExpanded ? <ChevronUp size={14} className="text-muted-foreground" /> : <ChevronDown size={14} className="text-muted-foreground" />}
                  </div>
                </div>

                {/* Expanded Permissions Editor */}
                {isExpanded && (
                  <div className="border-t border-white/5 p-4 space-y-3 bg-black/20 animate-in fade-in slide-in-from-top-2 duration-200">
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70">
                      Permissions
                    </span>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                      {ALL_PERMISSIONS.map(p => {
                        const Icon = p.icon;
                        const active = su.permissions.includes(p.key);
                        return (
                          <button
                            key={p.key}
                            onClick={() => handlePermUpdate(su, p.key)}
                            className={cn(
                              "flex items-center gap-2 p-3 rounded-xl text-left transition-all border",
                              active 
                                ? "bg-primary/10 border-primary/20 text-white" 
                                : "bg-white/[0.02] border-white/5 text-muted-foreground hover:bg-white/5"
                            )}
                          >
                            <div className={cn(
                              "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                              active ? "bg-primary/20 text-primary" : "bg-white/5 text-muted-foreground/50"
                            )}>
                              <Icon size={14} />
                            </div>
                            <div>
                              <div className="text-[11px] font-bold">{p.label}</div>
                              <div className="text-[9px] text-muted-foreground/50">{p.desc}</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
