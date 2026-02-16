"use client";

import { useState, useEffect } from 'react';
import axios from 'axios';
import { Rocket, Save, Loader2, Terminal, Lock } from 'lucide-react';
import { useNotification } from '@/context/NotificationContext';
import { useUser } from '@/hooks/useUser';
import { cn } from '@/lib/utils';

interface StartupEditorProps {
  serverId: string;
  daemonUrl: string;
  server: {
    command: string;
    args: string;
    memory?: number;
  };
  onUpdate: (server: any) => void;
}

export function StartupEditor({ serverId, daemonUrl, server, onUpdate }: StartupEditorProps) {
  const { notify } = useNotification();
  const { user } = useUser();
  const [command, setCommand] = useState(server.command || 'java');
  const [args, setArgs] = useState(server.args || '');
  const [memory, setMemory] = useState(String(server.memory || 1024));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (!isDirty && !saving) {
      setCommand(server.command || 'java');
      setArgs(server.args || '');
      setMemory(String(server.memory || 1024));
    }
  }, [server.command, server.args, server.memory, isDirty, saving]);

  const saveSettings = async () => {
    setSaving(true);
    try {
      const userId = localStorage.getItem('rexhost_user_id');
      const res = await axios.put(`${daemonUrl}/api/servers/${serverId}`, {
        command,
        args,
        memory: parseInt(memory)
      }, {
        headers: userId ? { 'x-user-id': userId } : {}
      });
      onUpdate(res.data);
      setSaved(true);
      setIsDirty(false);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      notify({
        title: 'Startup Settings',
        message: 'Failed to update startup configuration. Ensure daemon is online.',
        type: 'error'
      });
    }
    setSaving(false);
  };

  // Build the full preview of the startup command
  const fullCommand = `${command} ${args}`.replace('{{MEMORY}}', memory);

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          <Rocket size={12} className="text-primary" /> Startup Configuration
        </div>
        <button
          onClick={saveSettings}
          disabled={saving || !isDirty}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all",
            saved ? 'bg-emerald-400/20 text-emerald-400' : 
            isDirty ? 'bg-primary/20 text-primary hover:bg-primary/30' : 'bg-white/5 text-muted-foreground cursor-not-allowed opacity-50'
          )}
        >
          {saving ? <Loader2 size={12} className="animate-spin" /> : saved ? '✓ Saved' : <><Save size={12} /> Save</>}
        </button>
      </div>

      <div className="space-y-4">
        {/* Memory */}
        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70">
            Memory Allocation (MB)
          </label>
          <div className="relative">
            <input
              type="number"
              value={memory}
              onChange={e => { setMemory(e.target.value); setSaved(false); setIsDirty(true); }}
              min={256}
              step={256}
              disabled={!isAdmin}
              className={cn(
                "w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/40",
                !isAdmin && "opacity-50 cursor-not-allowed pl-10"
              )}
            />
            {!isAdmin && (
              <Lock size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/50" />
            )}
          </div>
          <div className="flex gap-2">
            {[512, 1024, 2048, 4096].map(val => (
              <button
                key={val}
                disabled={!isAdmin}
                onClick={() => { setMemory(String(val)); setSaved(false); setIsDirty(true); }}
                className={cn(
                  "px-3 py-1 rounded-lg text-[10px] font-bold transition-all",
                  memory === String(val) 
                    ? 'bg-primary/20 text-primary border border-primary/20' 
                    : 'bg-white/5 text-muted-foreground border border-white/10 hover:bg-white/10',
                  !isAdmin && "opacity-50 cursor-not-allowed"
                )}
              >
                {val >= 1024 ? `${val/1024}GB` : `${val}MB`}
              </button>
            ))}
          </div>
        </div>

        {/* Command */}
        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70">
            Startup Command
          </label>
          <input
            type="text"
            value={command}
            onChange={e => { setCommand(e.target.value); setSaved(false); setIsDirty(true); }}
            className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/40"
            placeholder="java"
          />
        </div>

        {/* Arguments */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70">
              Startup Arguments
            </label>
            <button
              onClick={async () => {
                try {
                  const userId = localStorage.getItem('rexhost_user_id');
                  const res = await axios.get(`${daemonUrl}/api/boost/java-flags?memory=${memory}`, {
                    headers: userId ? { 'x-user-id': userId } : {}
                  });
                  setArgs(res.data.flags);
                  setSaved(false);
                  setIsDirty(true);
                } catch {
                  notify({
                    title: 'RexBoost',
                    message: 'Could not fetch optimized flags for this memory allocation.',
                    type: 'warning'
                  });
                }
              }}
              className="text-[9px] font-black uppercase text-primary hover:text-primary/80 transition-colors flex items-center gap-1 bg-primary/5 px-2 py-0.5 rounded border border-primary/10"
            >
              🚀 Suggest Optimized Flags
            </button>
          </div>
          <textarea
            value={args}
            onChange={e => { setArgs(e.target.value); setSaved(false); setIsDirty(true); }}
            className="w-full h-24 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none"
            placeholder="-Xmx{{MEMORY}}M -Xms{{MEMORY}}M -jar server.jar nogui"
          />
          <p className="text-[10px] text-muted-foreground/50">
            Use <code className="bg-white/5 px-1 py-0.5 rounded text-primary">{"{{MEMORY}}"}</code> as a placeholder for the memory value.
          </p>
        </div>

        {/* Preview */}
        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/70 flex items-center gap-1.5">
            <Terminal size={10} /> Command Preview
          </label>
          <div className="bg-black/60 border border-white/5 rounded-xl p-4 font-mono text-[11px] text-emerald-400/80 break-all">
            $ {fullCommand}
          </div>
        </div>
      </div>
    </div>
  );
}
