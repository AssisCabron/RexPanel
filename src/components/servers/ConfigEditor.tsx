"use client";

import { useState, useEffect } from 'react';
import axios from 'axios';
import { Settings, Save, Loader2, RefreshCcw } from 'lucide-react';
import { useNotification } from '@/context/NotificationContext';

interface ConfigEditorProps {
  serverId: string;
  daemonUrl: string;
}

interface ConfigEntry {
  key: string;
  value: string;
  comment?: string;
}

export function ConfigEditor({ serverId, daemonUrl }: ConfigEditorProps) {
  const { notify } = useNotification();
  const [entries, setEntries] = useState<ConfigEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const loadConfig = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get(`${daemonUrl}/api/servers/${serverId}/files/content`, {
        params: { path: '/server.properties' }
      });
      const lines = res.data.content.split('\n');
      const parsed: ConfigEntry[] = [];
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIndex = trimmed.indexOf('=');
        if (eqIndex === -1) continue;
        parsed.push({
          key: trimmed.substring(0, eqIndex),
          value: trimmed.substring(eqIndex + 1)
        });
      }
      setEntries(parsed);
    } catch {
      setError('server.properties not found. Start your server once to generate it.');
      setEntries([]);
    }
    setLoading(false);
  };

  useEffect(() => { loadConfig(); }, []);

  const updateEntry = (index: number, value: string) => {
    const updated = [...entries];
    updated[index] = { ...updated[index], value };
    setEntries(updated);
    setSaved(false);
  };

  const saveConfig = async () => {
    setSaving(true);
    try {
      const header = '#Minecraft server properties\n#Managed by RexHost\n';
      const content = header + entries.map(e => `${e.key}=${e.value}`).join('\n') + '\n';
      await axios.put(`${daemonUrl}/api/servers/${serverId}/files/content`, {
        path: '/server.properties',
        content
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      notify({
        title: 'Config Editor',
        message: 'Failed to save server.properties. Check daemon connectivity.',
        type: 'error'
      });
    }
    setSaving(false);
  };

  // Group important keys at the top
  const importantKeys = ['server-port', 'motd', 'gamemode', 'difficulty', 'max-players', 'online-mode', 'pvp', 'enable-command-block', 'spawn-protection', 'view-distance', 'level-seed', 'level-name', 'level-type', 'white-list'];
  
  const sortedEntries = [...entries].sort((a, b) => {
    const aImportant = importantKeys.indexOf(a.key);
    const bImportant = importantKeys.indexOf(b.key);
    if (aImportant !== -1 && bImportant !== -1) return aImportant - bImportant;
    if (aImportant !== -1) return -1;
    if (bImportant !== -1) return 1;
    return a.key.localeCompare(b.key);
  });

  const getInputType = (key: string, value: string) => {
    if (value === 'true' || value === 'false') return 'boolean';
    if (/^\d+$/.test(value)) return 'number';
    return 'text';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-muted-foreground">
        <Loader2 size={20} className="animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4 animate-in fade-in duration-200">
        <div className="text-center py-12 space-y-3">
          <Settings size={32} className="mx-auto text-muted-foreground/30" />
          <p className="text-xs text-muted-foreground">{error}</p>
          <button onClick={loadConfig} className="flex items-center gap-1.5 mx-auto bg-white/5 hover:bg-white/10 px-4 py-2 rounded-lg text-xs font-bold transition-all">
            <RefreshCcw size={12} /> Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 animate-in fade-in duration-200">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          <Settings size={12} className="text-primary" /> Server Properties
        </div>
        <button
          onClick={saveConfig}
          disabled={saving}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
            saved ? 'bg-emerald-400/20 text-emerald-400' : 'bg-primary/20 text-primary hover:bg-primary/30'
          } disabled:opacity-50`}
        >
          {saving ? <Loader2 size={12} className="animate-spin" /> : saved ? '✓ Saved' : <><Save size={12} /> Save</>}
        </button>
      </div>

      <div className="space-y-1 max-h-[480px] overflow-y-auto scrollbar-thin scrollbar-thumb-white/10 pr-1">
        {sortedEntries.map((entry, i) => {
          const originalIndex = entries.findIndex(e => e.key === entry.key);
          const inputType = getInputType(entry.key, entry.value);
          const isImportant = importantKeys.includes(entry.key);
          
          return (
            <div
              key={entry.key}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-all ${
                isImportant ? 'bg-white/[0.03]' : 'hover:bg-white/[0.02]'
              }`}
            >
              <label className="flex-1 text-xs font-medium text-muted-foreground truncate min-w-0" title={entry.key}>
                {entry.key}
              </label>
              {inputType === 'boolean' ? (
                <button
                  onClick={() => updateEntry(originalIndex, entry.value === 'true' ? 'false' : 'true')}
                  className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${
                    entry.value === 'true'
                      ? 'bg-emerald-400/20 text-emerald-400 border border-emerald-400/20'
                      : 'bg-white/5 text-muted-foreground border border-white/10'
                  }`}
                >
                  {entry.value}
                </button>
              ) : (
                <input
                  type={inputType === 'number' ? 'number' : 'text'}
                  value={entry.value}
                  onChange={e => updateEntry(originalIndex, e.target.value)}
                  className="w-32 bg-black/40 border border-white/10 rounded-lg px-2 py-1 text-xs text-right focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
