"use client";

import { use, useState } from 'react';
import { ServerProvider, useServerContext } from './ServerContext';
import { 
  Power, 
  RefreshCcw, 
  Cpu, 
  Activity, 
  HardDrive,
  Loader2,
  Trash2,
  Activity as StatusIcon,
  Copy,
  Check,
  ShieldAlert,
  Globe,
  Download,
  Rocket,
  Lock
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { InstallCoreModal } from '@/components/servers/InstallCoreModal';
import { EulaModal } from '@/components/servers/EulaModal';
import { useNotification } from '@/context/NotificationContext';
import { useUser } from '@/hooks/useUser';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Database as DbIcon, FileText, Settings, LayoutDashboard, Users } from 'lucide-react';

function ServerLayoutInner({ children, id }: { children: React.ReactNode; id: string }) {
  const { server, stats, loading, startServer, stopServer, updateTurboMode, runCleanup } = useServerContext();
  const { user } = useUser();
  const { notify } = useNotification();
  const pathname = usePathname();
  const [copied, setCopied] = useState(false);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [isEulaModalOpen, setIsEulaModalOpen] = useState(false);

  const isAdmin = user?.role === 'admin';

  const copyId = () => {
    navigator.clipboard.writeText(id);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (loading) {
    return (
      <div className="h-[80vh] flex flex-col items-center justify-center gap-4">
        <Loader2 size={40} className="animate-spin text-primary" />
        <span className="text-muted-foreground font-medium">Connecting to instance...</span>
      </div>
    );
  }

  if (!server) {
    return (
      <div className="h-[80vh] flex flex-col items-center justify-center gap-6">
        <div className="w-20 h-20 rounded-full bg-rose-400/10 flex items-center justify-center text-rose-400">
          <ShieldAlert size={40} />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold">Instance Not Found</h2>
          <p className="text-muted-foreground">The server you are looking for does not exist or has been deleted.</p>
        </div>
      </div>
    );
  }

  const isOwnerOrAdmin = isAdmin || server.ownerId === user?.id;
  const perms: string[] = isOwnerOrAdmin 
    ? ['console','files','startup','config','database','start','stop'] 
    : (server.subUserPermissions || []);
  const hasPerm = (p: string) => perms.includes(p);

  return (
    <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-black tracking-tight flex items-center gap-3">
              {server.name}
              <span className={cn(
                "w-3 h-3 rounded-full",
                server.status === 'running' ? "bg-emerald-400 animate-pulse" : "bg-slate-400"
              )} />
            </h1>
            <div className="flex items-center gap-4 text-xs font-medium text-muted-foreground">
              <button 
                onClick={copyId}
                className="flex items-center gap-1.5 hover:text-primary transition-colors cursor-pointer group"
              >
                <code className="bg-white/5 px-2 py-0.5 rounded border border-white/10 group-hover:border-primary/20">{id}</code>
                {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
              </button>
              <span className="opacity-20">•</span>
              <span className="flex items-center gap-1.5 text-primary">
                <StatusIcon size={12} /> {server.status.toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {hasPerm('start') && (
            <button 
              onClick={async () => {
                try {
                  await startServer(id);
                } catch (err: any) {
                  if (err.code === 'SERVER_JAR_MISSING') {
                    setIsInstallModalOpen(true);
                  } else {
                    notify({
                      title: 'Process Error',
                      message: err.message,
                      type: 'error'
                    });
                  }
                }
              }}
              disabled={server.status === 'running'}
              className="flex-1 md:flex-none bg-emerald-400/10 text-emerald-400 border border-emerald-400/20 px-6 py-3 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-400/20 active:scale-95 transition-all disabled:opacity-50"
            >
              <Power size={18} /> Start
            </button>
          )}
          {hasPerm('start') && (
            <button 
              onClick={() => stopServer(id)}
              disabled={server.status === 'stopped'}
              className="flex-1 md:flex-none bg-rose-400/10 text-rose-400 border border-rose-400/20 px-6 py-3 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-rose-400/20 active:scale-95 transition-all disabled:opacity-50"
            >
              <RefreshCcw size={18} /> Restart
            </button>
          )}
          {hasPerm('stop') && (
            <button 
              onClick={() => stopServer(id)}
              disabled={server.status === 'stopped'}
              className="flex-1 md:flex-none bg-slate-400/10 text-slate-400 border border-slate-400/20 px-4 py-3 rounded-2xl font-bold hover:bg-rose-400/10 hover:text-rose-400 hover:border-rose-400/20 active:scale-95 transition-all disabled:opacity-50"
            >
              <Power size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1.5 bg-white/[0.03] p-1.5 rounded-2xl border border-white/5 w-fit">
        {hasPerm('console') && <TabLink href={`/servers/${id}`} icon={<LayoutDashboard size={14} />} label="Console" />}
        {hasPerm('files') && <TabLink href={`/servers/${id}/files`} icon={<FileText size={14} />} label="Files" />}
        {hasPerm('config') && <TabLink href={`/servers/${id}/config`} icon={<Settings size={14} />} label="Config" />}
        {hasPerm('database') && <TabLink href={`/servers/${id}/database`} icon={<DbIcon size={14} />} label="Databases" />}
        {hasPerm('startup') && <TabLink href={`/servers/${id}/startup`} icon={<Rocket size={14} />} label="Startup" />}
        {isOwnerOrAdmin && (
          <TabLink href={`/servers/${id}/subusers`} icon={<Users size={14} />} label="Users" />
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Content Area */}
        <div className="lg:col-span-3">
          {(() => {
            const path = pathname.split('/').pop();
            // Map paths to permissions
            const pathPermMap: Record<string, string> = {
              'files': 'files',
              'database': 'database',
              'config': 'config',
              'startup': 'startup',
              'subusers': 'admin' // Only owner/admin
            };
            
            const requiredPerm = pathPermMap[path || ''];
            if (requiredPerm && requiredPerm !== 'admin' && !hasPerm(requiredPerm)) {
              return (
                <div className="glass rounded-[2rem] border border-white/5 p-12 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-rose-400/10 flex items-center justify-center text-rose-400 mx-auto">
                    <ShieldAlert size={32} />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-xl font-black">Access Denied</h2>
                    <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                      You do not have the <span className="text-white font-mono">{requiredPerm}</span> permission required to access this area.
                    </p>
                  </div>
                </div>
              );
            }
            
            // Special check for subusers page
            if (path === 'subusers' && !isOwnerOrAdmin) {
               return (
                <div className="glass rounded-[2rem] border border-white/5 p-12 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-rose-400/10 flex items-center justify-center text-rose-400 mx-auto">
                    <Lock size={32} />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-xl font-black">Owner Only</h2>
                    <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                      Only the server owner or administrators can manage sub-users.
                    </p>
                  </div>
                </div>
              );
            }

            return children;
          })()}
        </div>

        {/* Right Sidebar Details */}
        <div className="space-y-4">
          <div className="glass p-5 rounded-[2rem] border border-white/5 min-h-[520px]">
             <div className="space-y-6 animate-in fade-in duration-200">
                {/* Resource Monitoring */}
                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <Activity size={14} className="text-primary" /> Resource Monitoring
                  </h3>
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold px-1">
                        <span className="text-muted-foreground">Processor</span>
                        <span className="text-emerald-400">{stats?.cpu || '0.0'}% / {server.cpu}%</span>
                      </div>
                      <div className="h-2 bg-white/5 rounded-full overflow-hidden border border-white/5">
                        <div className="h-full bg-emerald-400 transition-all duration-500" style={{ width: `${Math.min(100, (parseFloat(stats?.cpu || '0') / (server.cpu || 100)) * 100)}%` }} />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold px-1">
                        <span className="text-muted-foreground">Memory</span>
                        <span className="text-primary">{stats?.memory.used || 0}MB / {server.memory}MB</span>
                      </div>
                      <div className="h-2 bg-white/5 rounded-full overflow-hidden border border-white/5">
                        <div className="h-full bg-primary transition-all duration-500" style={{ width: `${stats?.memory.percentage || '0'}%` }} />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold px-1">
                        <span className="text-muted-foreground">Storage</span>
                        <span className="text-blue-400">0GB / {(server.disk / 1024).toFixed(1)}GB</span>
                      </div>
                      <div className="h-2 bg-white/5 rounded-full overflow-hidden border border-white/5">
                        <div className="h-full bg-blue-400 transition-all duration-500" style={{ width: '0%' }} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="h-px bg-white/5" />

                {/* Technical Info */}
                <div className="space-y-3">
                  <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground">Technical Info</h3>
                  <div className="space-y-3">
                    <div>
                      <div className="text-[10px] text-muted-foreground/50 font-black uppercase">Node Connectivity</div>
                      <div className="text-sm font-bold flex items-center gap-2 mt-1">
                        <Globe size={14} className="text-primary" /> {server.node?.ip}:{server.port || 25565}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-muted-foreground/50 font-black uppercase">Deployment Node</div>
                      <div className="text-sm font-bold mt-1">{server.node?.name || 'Local Instance'}</div>
                    </div>
                  </div>
                </div>

                <div className="h-px bg-white/5" />

                {/* RexBoost Performance */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                      <Rocket size={14} className="text-primary" /> RexBoost
                    </h3>
                    <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold text-muted-foreground">TURBO</span>
                        <button 
                            onClick={() => isAdmin && updateTurboMode(id, !server.turboMode)}
                            disabled={!isAdmin}
                            className={cn(
                                "w-8 h-4 rounded-full transition-all relative border",
                                server.turboMode ? "bg-primary border-primary" : "bg-white/5 border-white/10",
                                !isAdmin && "opacity-50 cursor-not-allowed"
                            )}
                        >
                            <div className={cn(
                                "absolute top-0.5 w-2.5 h-2.5 rounded-full bg-white transition-all",
                                server.turboMode ? "left-4.5" : "left-0.5"
                            )} />
                        </button>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <button 
                      onClick={async () => {
                        const saved = await runCleanup(id);
                        notify({
                          title: 'RexBoost Cleanup',
                          message: `Optimization complete! Saved ${(saved / (1024 * 1024)).toFixed(2)} MB of redundant data.`,
                          type: 'success'
                        });
                      }}
                      className="w-full bg-white/5 hover:bg-white/10 text-muted-foreground border border-white/10 py-2.5 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all flex items-center justify-center gap-2"
                    >
                      <Trash2 size={12} /> Run Auto-Cleanup
                    </button>
                  </div>
                </div>

                <div className="h-px bg-white/5" />

                {/* Actions */}
                <div className="space-y-2">
                  <button 
                    onClick={() => setIsInstallModalOpen(true)}
                    disabled={!isAdmin}
                    className="w-full bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 py-3 rounded-2xl font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {!isAdmin ? <Lock size={14} /> : <Download size={14} />} Install Core
                  </button>
                  <button 
                    onClick={() => {}}
                    disabled={!isAdmin}
                    className="w-full bg-rose-400/10 hover:bg-rose-400/20 text-rose-400 border border-rose-400/20 py-3 rounded-2xl font-bold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {!isAdmin ? <Lock size={14} /> : <Trash2 size={14} />} Reinstall
                  </button>
                </div>
              </div>
          </div>
        </div>
      </div>

      <InstallCoreModal 
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
        serverId={id}
        node={server?.node}
        onDownloaded={() => {}}
        hasInstallScript={!!server?.egg?.installation_script}
      />

      <EulaModal
        isOpen={isEulaModalOpen}
        onClose={() => setIsEulaModalOpen(false)}
        serverId={id}
        node={server?.node}
        onAccepted={() => {
          startServer(id);
        }}
      />
    </div>
  );
}

function TabLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link 
      href={href}
      className={cn(
        "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all",
        isActive 
          ? "bg-primary/20 text-primary shadow-[0_0_20px_rgba(var(--primary),0.1)]" 
          : "text-muted-foreground hover:bg-white/5 hover:text-white"
      )}
    >
      {isActive && <div className="w-1 h-1 rounded-full bg-primary" />}
      {icon}
      {label}
    </Link>
  );
}

export default function ServerLayout({ children, params }: { children: React.ReactNode; params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <ServerProvider id={id}>
      <ServerLayoutInner id={id}>
        {children}
      </ServerLayoutInner>
    </ServerProvider>
  );
}
