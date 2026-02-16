"use client";

import { useState } from 'react';
import { 
  Shield, 
  ShieldAlert, 
  History, 
  Search, 
  AlertTriangle, 
  CheckCircle2, 
  Info, 
  Clock, 
  Fingerprint, 
  Terminal,
  RefreshCw,
  Cpu,
  Monitor
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSecurity, AuditLog, SecurityEvent } from '@/hooks/useSecurity';

export default function SecurityPage() {
  const { logs, events, loading, refresh } = useSecurity();
  const [activeTab, setActiveTab] = useState<'logs' | 'alerts'>('logs');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredLogs = logs.filter(log => 
    log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.entity.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.ip?.includes(searchTerm)
  );

  const filteredEvents = events.filter(event => 
    event.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return 'bg-red-500/10 text-red-500 border-red-500/20';
      case 'HIGH': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'MEDIUM': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      default: return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    }
  };

  const getLogIcon = (action: string) => {
    if (action.includes('delete')) return <ShieldAlert className="text-red-500" size={16} />;
    if (action.includes('start') || action.includes('save') || action.includes('upload')) return <CheckCircle2 className="text-green-500" size={16} />;
    if (action.includes('login')) return <Fingerprint className="text-blue-500" size={16} />;
    return <Info className="text-muted-foreground" size={16} />;
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">RexShield Security</h1>
          <p className="text-muted-foreground font-medium">Professional audit logging and automated anomaly detection.</p>
        </div>
        <button 
          onClick={refresh}
          disabled={loading}
          className="bg-white/5 border border-white/10 px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-white/10 transition-all disabled:opacity-50"
        >
          <RefreshCw size={18} className={cn(loading && "animate-spin")} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass p-6 rounded-[2rem] border border-white/5 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500">
            <History size={24} />
          </div>
          <div>
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Total Audit Logs</p>
            <p className="text-3xl font-black mt-1">{loading ? '...' : logs.length}</p>
          </div>
        </div>
        <div className="glass p-6 rounded-[2rem] border border-white/5 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-orange-500/10 flex items-center justify-center text-orange-500">
            <ShieldAlert size={24} />
          </div>
          <div>
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Security Alerts</p>
            <p className="text-3xl font-black mt-1">{loading ? '...' : events.length}</p>
          </div>
        </div>
        <div className="glass p-6 rounded-[2rem] border border-white/5 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center text-green-500">
            <Shield size={24} />
          </div>
          <div>
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider">System Status</p>
            <p className="text-3xl font-black mt-1">PROTECTED</p>
          </div>
        </div>
      </div>

      <div className="glass rounded-[2rem] overflow-hidden">
        {/* Tabs */}
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <div className="flex bg-white/5 p-1 rounded-2xl border border-white/10 gap-1">
            <button 
              onClick={() => setActiveTab('logs')}
              className={cn(
                "px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                activeTab === 'logs' ? "bg-primary text-primary-foreground shadow-lg" : "text-muted-foreground hover:text-foreground"
              )}
            >
              Audit Timeline
            </button>
            <button 
              onClick={() => setActiveTab('alerts')}
              className={cn(
                "px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                activeTab === 'alerts' ? "bg-primary text-primary-foreground shadow-lg" : "text-muted-foreground hover:text-foreground"
              )}
            >
              Security Alerts
            </button>
          </div>

          <div className="relative group max-w-xs w-full ml-4">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" size={16} />
            <input 
              type="text" 
              placeholder="Search security data..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl py-2.5 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all font-medium text-xs"
            />
          </div>
        </div>

        <div className="overflow-x-auto min-h-[400px]">
          {activeTab === 'logs' ? (
            <table className="w-full text-left">
              <thead>
                <tr className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em] border-b border-white/5">
                  <th className="px-8 py-5">Action</th>
                  <th className="px-8 py-5">Target</th>
                  <th className="px-8 py-5">Identity (IP)</th>
                  <th className="px-8 py-5">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="px-8 py-20 text-center text-muted-foreground animate-pulse font-bold">Initializing RexShield scanner...</td>
                  </tr>
                ) : filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-8 py-20 text-center text-muted-foreground font-medium">No audit logs found matching your criteria.</td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => (
                    <tr key={log.id} className="group hover:bg-white/[0.02] transition-colors">
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center border border-white/5 group-hover:scale-110 transition-transform">
                            {getLogIcon(log.action)}
                          </div>
                          <span className="font-bold text-sm uppercase tracking-wider">{log.action.replace(/_/g, ' ')}</span>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{log.entity}</span>
                          <span className="text-sm font-medium truncate max-w-[200px]">{log.entityId || 'Global System'}</span>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 rounded-lg bg-white/5 border border-white/5">
                            <Monitor size={12} className="text-muted-foreground" />
                          </div>
                          <code className="text-[10px] font-bold bg-white/5 px-2 py-1 rounded-md text-primary">{log.ip || 'INTERNAL'}</code>
                        </div>
                      </td>
                      <td className="px-8 py-5 text-[10px] text-muted-foreground font-black uppercase tracking-widest">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : (
            <div className="p-8 grid grid-cols-1 gap-4">
               {loading ? (
                <div className="py-20 text-center text-muted-foreground animate-pulse font-bold uppercase tracking-widest">Scanning for anomalies...</div>
              ) : filteredEvents.length === 0 ? (
                <div className="py-20 flex flex-col items-center gap-4">
                   <div className="w-16 h-16 rounded-[2rem] bg-green-500/10 flex items-center justify-center text-green-500">
                      <Shield size={32} />
                   </div>
                   <span className="text-muted-foreground font-bold uppercase tracking-widest">No security threats detected</span>
                </div>
              ) : (
                filteredEvents.map((event) => (
                  <div key={event.id} className="glass p-6 rounded-3xl border border-white/5 flex items-start gap-6 hover:border-white/10 transition-all group">
                    <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border",
                      getSeverityColor(event.severity)
                    )}>
                      {event.type.includes('abuse') ? <Cpu size={24} /> : <AlertTriangle size={24} />}
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center justify-between">
                         <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md bg-white/5 border border-white/10">{event.type}</span>
                            <span className={cn(
                                "text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md border",
                                getSeverityColor(event.severity)
                            )}>{event.severity}</span>
                         </div>
                         <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{new Date(event.createdAt).toLocaleString()}</span>
                      </div>
                      <p className="text-lg font-bold">
                        {event.description}
                      </p>
                      {event.metadata && (
                        <div className="bg-black/20 p-4 rounded-2xl border border-white/5 overflow-hidden">
                           <pre className="text-[10px] font-mono text-muted-foreground/60 whitespace-pre-wrap">
                             {JSON.stringify(JSON.parse(event.metadata), null, 2)}
                           </pre>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
