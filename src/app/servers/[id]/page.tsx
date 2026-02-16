"use client";

import { useState, useEffect, useRef, use } from 'react';
import { 
  Terminal as TerminalIcon, 
  ChevronRight,
  Loader2
} from 'lucide-react';
import { io, Socket } from 'socket.io-client';
import { useServerContext } from './ServerContext';
import Convert from 'ansi-to-html';

const converter = new Convert({ 
  newline: true, 
  bg: '#000',
  colors: {
    0: '#000', 1: '#A00', 2: '#0A0', 3: '#A50', 4: '#00A', 5: '#A0A', 6: '#0AA', 7: '#AAA',
    8: '#555', 9: '#F55', 10: '#5F5', 11: '#FF5', 12: '#55F', 13: '#F5F', 14: '#5FF', 15: '#FFF'
  } 
});

export default function ServerConsolePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { server, loading } = useServerContext();
  const [logs, setLogs] = useState<string[]>([]);
  const [command, setCommand] = useState('');
  const [socket, setSocket] = useState<Socket | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!server?.node) return;
    
    const daemonUrl = `http://${server.node.ip}:${server.node.port}`;
    const newSocket = io(daemonUrl);
    setSocket(newSocket);

    newSocket.on('connect', () => {
      newSocket.emit('join', id);
    });

    newSocket.on('console', (data: { data: string, isHistory?: boolean }) => {
      if (data.isHistory) {
        setLogs(data.data.split('\n'));
      } else {
        setLogs(prev => [...prev, data.data]);
      }
    });

    return () => {
      newSocket.close();
    };
  }, [id, server?.node]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const handleSendCommand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!command.trim() || !socket || !server?.node) return;
    
    const daemonUrl = `http://${server.node.ip}:${server.node.port}`;
    try {
      await fetch(`${daemonUrl}/api/servers/${id}/command`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: command.trim() })
      });
      
      setLogs(prev => [...prev, `\x1b[34m> ${command}\x1b[0m`]);
      setCommand('');
    } catch (err: any) {
      setLogs(prev => [...prev, `\x1b[31m[RexHost] Failed to send command: ${err.message}\x1b[0m`]);
    }
  };

  return (
    <div className="glass rounded-[2rem] overflow-hidden flex flex-col h-[600px] border border-white/5 shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="p-4 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-rose-400/50" />
            <div className="w-3 h-3 rounded-full bg-amber-400/50" />
            <div className="w-3 h-3 rounded-full bg-emerald-400/50" />
          </div>
          <div className="h-4 w-px bg-white/10 mx-2" />
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
            <TerminalIcon size={14} className="text-primary" /> Live Terminal Instance
          </div>
        </div>
        <div className="text-[10px] font-mono text-muted-foreground/50">ID: {id}</div>
      </div>
      
      <div 
        ref={scrollRef}
        className="flex-1 p-6 font-mono text-sm overflow-y-auto bg-black/40 selection:bg-primary/30 scrollbar-thin scrollbar-thumb-white/10"
      >
        <div className="space-y-1">
          {logs.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center opacity-20 py-20">
              <TerminalIcon size={64} className="mb-4" />
              <p className="font-bold">Waiting for terminal stream...</p>
            </div>
          ) : (
            logs.map((log, i) => (
              <div key={i} className="whitespace-pre-wrap break-all leading-relaxed text-slate-300 font-mono text-[13px]">
                <span className="text-slate-600 mr-2 select-none">[{new Date().toLocaleTimeString()}]</span>
                <span dangerouslySetInnerHTML={{ __html: converter.toHtml(log) }} />
              </div>
            ))
          )}
        </div>
      </div>

      <form onSubmit={handleSendCommand} className="p-4 bg-white/[0.02] border-t border-white/5">
        <div className="relative group">
          <ChevronRight size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-primary group-focus-within:translate-x-1 transition-transform" />
          <input 
            type="text" 
            placeholder="Enter command to send to console..."
            value={command}
            onChange={e => setCommand(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 transition-all font-mono text-sm"
          />
        </div>
      </form>
    </div>
  );
}
