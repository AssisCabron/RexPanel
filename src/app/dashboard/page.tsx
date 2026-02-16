"use client";

import { 
  Server, 
  Cpu, 
  MemoryStick as Memory, 
  Database,
  ArrowUpRight,
  Activity,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useStats } from '@/hooks/useStats';
import { useServers } from '@/hooks/useServers';
import { useUser } from '@/hooks/useUser';
import { useNodes } from '@/hooks/useNodes';
import Link from 'next/link';

export default function Dashboard() {
  const { stats, loading: statsLoading } = useStats();
  const { servers, loading: serversLoading } = useServers();
  const { user } = useUser();

  const statCards = [
    { 
      label: 'Total Servers', 
      value: stats?.servers.total.toString() || '0', 
      icon: Server, 
      trend: stats?.servers.online === 0 ? 'All offline' : `${stats?.servers.online} online`, 
      color: 'text-blue-400' 
    },
    { 
      label: 'Average CPU', 
      value: `${stats?.cpu || '0'}%`, 
      icon: Cpu, 
      trend: 'Real-time load', 
      color: 'text-purple-400' 
    },
    { 
      label: 'Memory Info', 
      value: `${stats?.memory.used || '0'}GB`, 
      icon: Memory, 
      trend: `of ${stats?.memory.total || '0'}GB`, 
      color: 'text-green-400' 
    },
    { 
      label: 'RAM Usage', 
      value: `${stats?.memory.percentage || '0'}%`, 
      icon: Activity, 
      trend: 'System total', 
      color: 'text-orange-400',
      adminOnly: true
    },
  ];

  const filteredStatCards = statCards.filter(card => !card.adminOnly || user?.role === 'admin');

  if (statsLoading && !stats) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="animate-spin text-primary" size={48} />
        <p className="text-muted-foreground animate-pulse">Loading system metrics...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">System Overview</h1>
        <p className="text-muted-foreground">Monitor and manage your game servers across all Windows nodes.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredStatCards.map((stat) => (
          <div key={stat.label} className="glass p-6 rounded-2xl group hover:border-primary/50 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className={cn("p-3 rounded-xl bg-white/5 transition-transform group-hover:scale-110", stat.color)}>
                <stat.icon size={24} />
              </div>
              <ArrowUpRight size={20} className="text-muted-foreground group-hover:text-primary transition-colors" />
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-bold">{stat.value}</span>
              <span className="text-sm text-foreground/60 font-medium">{stat.label}</span>
              <span className="text-xs text-muted-foreground mt-2">{stat.trend}</span>
            </div>
          </div>
        ))}

        {user?.role === 'admin' && stats?.network && (
          <div className="glass p-6 rounded-2xl group border-emerald-500/20 hover:border-emerald-500/50 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400">
                <Activity size={24} />
              </div>
              <div className="text-[10px] font-black bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded border border-emerald-500/20">NETWORK SECURE</div>
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-bold">{stats.network.pps}</span>
                <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Packets/Sec</span>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Traffic: {stats.network.throughput} MB/s</span>
                <span className={cn(stats.network.activeBlocks > 0 ? "text-orange-400" : "text-emerald-500")}>
                    {stats.network.activeBlocks} Blocks
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {user?.role === 'admin' && stats?.nodes && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Activity className="text-primary" />
            <h2 className="text-xl font-bold">Nodes Health</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {stats.nodes.map((node) => (
              <div key={node.nodeId} className="glass-light p-5 rounded-2xl border border-white/5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        "w-2 h-2 rounded-full",
                        node.status === 'online' ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" : "bg-rose-500"
                      )} />
                      <span className="font-bold text-sm truncate max-w-[120px]">{node.nodeName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className={cn(
                            "px-1.5 py-0.5 rounded text-[7px] font-black uppercase tracking-wider border",
                            node.healthStatus === 'healthy' ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" :
                            node.healthStatus === 'attention' ? "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" :
                            node.healthStatus === 'critical' ? "bg-rose-500/10 text-rose-500 border-rose-500/20" :
                            "bg-white/5 text-muted-foreground border-white/10"
                        )}>
                            {node.healthStatus || 'Checking'}
                        </div>
                        <div className="text-primary font-black text-[7px] bg-primary/10 px-1.5 py-0.5 rounded border border-primary/20">
                            SCORE: {node.score ?? '--'}
                        </div>
                    </div>
                  </div>
                  <span className={cn(
                    "text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-lg ml-auto",
                    node.status === 'online' ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
                  )}>
                    {node.status}
                  </span>
                </div>
                
                <div className="space-y-3 pt-2">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[10px] font-black uppercase text-muted-foreground">
                      <span>CPU Load</span>
                      <span className={cn(parseFloat(node.cpu) > 80 ? "text-rose-400" : "text-foreground")}>{node.cpu}%</span>
                    </div>
                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div 
                        className={cn("h-full transition-all duration-500", parseFloat(node.cpu) > 80 ? "bg-rose-500" : "bg-primary")}
                        style={{ width: `${Math.min(100, parseFloat(node.cpu))}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[10px] font-black uppercase text-muted-foreground">
                      <span>RAM ({node.memory.used}GB)</span>
                      <span>{node.memory.percentage}%</span>
                    </div>
                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-blue-500 transition-all duration-500"
                        style={{ width: `${Math.min(100, parseFloat(node.memory.percentage))}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Activity className="text-primary" />
              <h2 className="text-xl font-bold">Recent Servers</h2>
            </div>
            <button className="text-sm text-primary hover:underline font-medium">View all</button>
          </div>
          
          <div className="space-y-4">
            {serversLoading ? (
               <div className="flex items-center justify-center py-10 text-muted-foreground gap-2">
                 <Loader2 size={18} className="animate-spin" />
                 <span>Loading servers...</span>
               </div>
            ) : servers.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-white/10 rounded-xl">
                <p className="text-sm text-muted-foreground mb-4">No servers found</p>
                {user?.role === 'admin' && (
                  <Link href="/servers" className="text-primary text-xs font-bold hover:underline">Create your first server</Link>
                )}
              </div>
            ) : (
              servers.slice(0, 5).map((server) => (
                <div key={server.id} className="flex items-center justify-between p-4 rounded-xl border border-white/5 hover:bg-white/5 transition-colors cursor-pointer group">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center font-bold text-blue-400 group-hover:scale-110 transition-transform">
                      {server.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-semibold">{server.name}</h3>
                      <span className="text-xs text-muted-foreground">{server.id.substring(0, 8)} • Node-01</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <div className="text-sm font-medium capitalize">{server.status || 'Offline'}</div>
                      <div className="text-xs text-muted-foreground">managed</div>
                    </div>
                    <div className={cn(
                      "w-2 h-2 rounded-full",
                      server.status === 'running' ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" : "bg-white/20"
                    )}></div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="glass rounded-2xl p-6">
          <h2 className="text-xl font-bold mb-6">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-4">
            {user?.role === 'admin' ? (
              <>
                <Link href="/servers" className="flex flex-col items-center gap-3 p-4 rounded-xl border border-white/5 hover:bg-primary/10 hover:border-primary/50 transition-all group text-center">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                    <Server size={20} />
                  </div>
                  <span className="text-xs font-semibold">New Server</span>
                </Link>
                <button className="flex flex-col items-center gap-3 p-4 rounded-xl border border-white/5 hover:bg-purple-500/10 hover:border-purple-500/50 transition-all group text-center">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
                    <Database size={20} />
                  </div>
                  <span className="text-xs font-semibold">Backups</span>
                </button>
              </>
            ) : (
              <div className="col-span-2 text-center py-6 text-muted-foreground text-sm font-medium italic">
                No quick actions available.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
