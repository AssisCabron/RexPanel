"use client";

import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { Terminal, Play, Square, RefreshCcw, Send } from 'lucide-react';
import { cn } from '@/lib/utils';
import { API_BASE_URL } from '@/lib/constants';

export default function ServerConsole({ params }: { params: { id: string } }) {
  const [logs, setLogs] = useState<{data: string, type?: string}[]>([]);
  const [status, setStatus] = useState<'stopped' | 'running' | 'starting'>('stopped');
  const [command, setCommand] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    socketRef.current = io(API_BASE_URL);
    
    socketRef.current.emit('join', params.id);

    socketRef.current.on('console', (data) => {
      if (data.isHistory) {
        // If it's history, replace or prepend. Here we replace for simplicity on load.
        setLogs(data.data.split('\n').map((line: string) => ({ data: line + '\n' })));
      } else {
        setLogs((prev) => [...prev, data]);
      }
    });

    socketRef.current.on('status', (data) => {
      setStatus(data.status);
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [params.id]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const handleStart = async () => {
    setStatus('starting');
    await fetch(`${API_BASE_URL}/api/servers/${params.id}/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        command: 'node',
        args: ['-e', 'setInterval(() => console.log("Server Heartbeat: " + new Date().toLocaleTimeString()), 2000)'],
        cwd: process.cwd()
      })
    });
  };

  const handleStop = async () => {
    await fetch(`${API_BASE_URL}/api/servers/${params.id}/stop`, {
      method: 'POST'
    });
  };

  const sendCommand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!command.trim()) return;
    
    socketRef.current?.emit('command', { id: params.id, command });
    setLogs(prev => [...prev, { data: `> ${command}\n`, type: 'input' }]);
    setCommand('');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
            <Terminal size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Server Console</h1>
            <div className="flex items-center gap-2 mt-1">
              <div className={cn(
                "w-2 h-2 rounded-full",
                status === 'running' ? "bg-green-500" : status === 'starting' ? "bg-yellow-500" : "bg-red-500"
              )}></div>
              <span className="text-sm text-muted-foreground capitalize">{status}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={handleStart}
            disabled={status !== 'stopped'}
            className="flex items-center gap-2 px-4 py-2 bg-green-500/10 text-green-500 rounded-xl hover:bg-green-500/20 disabled:opacity-50 transition-colors font-semibold"
          >
            <Play size={18} /> Start
          </button>
          <button 
            onClick={handleStop}
            disabled={status === 'stopped'}
            className="flex items-center gap-2 px-4 py-2 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500/20 disabled:opacity-50 transition-colors font-semibold"
          >
            <Square size={18} /> Stop
          </button>
          <button className="p-2 hover:bg-white/5 rounded-xl transition-colors">
            <RefreshCcw size={20} className="text-muted-foreground" />
          </button>
        </div>
      </div>

      <div className="glass rounded-2xl flex flex-col h-[600px] overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6 font-mono text-sm space-y-1 scrollbar-thin scrollbar-thumb-white/10" ref={scrollRef}>
          {logs.length === 0 && (
            <div className="h-full flex items-center justify-center text-muted-foreground italic">
              Terminal ready. Click "Start" to begin.
            </div>
          )}
          {logs.map((log, idx) => (
            <div key={idx} className={cn(
              "whitespace-pre-wrap leading-relaxed",
              log.type === 'error' ? "text-red-400" : log.type === 'input' ? "text-primary font-bold" : "text-foreground/90"
            )}>
              {log.data}
            </div>
          ))}
        </div>
        
        <form onSubmit={sendCommand} className="p-4 border-t border-white/5 bg-black/20">
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-primary font-bold font-mono">{'>'}</span>
            <input 
              type="text" 
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              placeholder="Type a command..." 
              className="w-full bg-transparent py-2 pl-8 pr-12 focus:outline-none font-mono"
            />
            <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 p-2 hover:bg-white/5 rounded-lg text-muted-foreground transition-colors">
              <Send size={18} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
