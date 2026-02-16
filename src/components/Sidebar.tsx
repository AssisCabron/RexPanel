"use client";

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { 
  LayoutDashboard, 
  Server, 
  HardDrive, 
  Database,
  Settings, 
  Users, 
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Package,
  LogOut,
  Terminal,
  FolderOpen,
  Settings as SettingsIcon,
  Rocket,
  ChevronLeft as BackIcon
} from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/hooks/useUser';
import { useServers } from '@/hooks/useServers';

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
  { icon: Server, label: 'Servers', href: '/servers' },
  { icon: HardDrive, label: 'Nodes', href: '/nodes', adminOnly: true },
  { icon: Package, label: 'Eggs', href: '/eggs', adminOnly: true },
  { icon: Users, label: 'Users', href: '/users', adminOnly: true },
  { icon: ShieldCheck, label: 'Security', href: '/security', adminOnly: true },
  { icon: SettingsIcon, label: 'Settings', href: '/settings', adminOnly: true },
];

const getServerItems = (serverId: string, isOwnerOrAdmin: boolean, permissions: string[]) => [
  { icon: BackIcon, label: 'Back to Panel', href: '/servers' },
  { icon: Terminal, label: 'Console', href: `/servers/${serverId}`, perm: 'console' },
  { icon: FolderOpen, label: 'Files', href: `/servers/${serverId}/files`, perm: 'files' },
  { icon: Database, label: 'Databases', href: `/servers/${serverId}/database`, perm: 'database' },
  { icon: SettingsIcon, label: 'Config', href: `/servers/${serverId}/config`, perm: 'config' },
  { icon: Rocket, label: 'Startup', href: `/servers/${serverId}/startup`, perm: 'startup' },
  { icon: Users, label: 'Users', href: `/servers/${serverId}/subusers`, adminOnly: true },
].filter(item => {
  if (isOwnerOrAdmin) return true;
  if (item.adminOnly) return false;
  if (item.perm) return permissions.includes(item.perm);
  return true;
});

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const { user, loading: userLoading } = useUser();
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem('rexhost_user_id');
    router.push('/login');
  };

  const filteredItems = menuItems.filter(item => !item.adminOnly || user?.role === 'admin');

  // Server Context Detection
  // Matches /servers/[id] and any sub-paths like /servers/[id]/files
  const serverPathMatch = pathname.match(/^\/servers\/([a-zA-Z0-9-]+)(?:\/.*)?$/);
  const serverId = serverPathMatch ? serverPathMatch[1] : null;
  const isServerPage = !!serverId;
  
  const { servers } = useServers();
  const activeServer = servers.find(s => s.id === serverId);
  const isOwnerOrAdmin = user?.role === 'admin' || activeServer?.ownerId === user?.id;
  const permissions = activeServer?.subUserPermissions || [];
  
  // Use server items if on a server page
  const displayItems = isServerPage ? getServerItems(serverId, !!isOwnerOrAdmin, permissions) : filteredItems;

  return (
    <aside className={cn(
      "h-screen glass sticky top-0 transition-all duration-300 flex flex-col z-50",
      collapsed ? "w-20" : "w-64"
    )}>
      <div className="p-6 flex items-center justify-between">
        {!collapsed && (
          <Image 
            src="/logo.png" 
            alt="RexHost Logo" 
            width={120} 
            height={100} 
            className="object-contain"
            priority
          />
        )}
        {collapsed && (
          <Image 
            src="/logo.png" 
            alt="RexHost Logo" 
            width={100} 
            height={100} 
            className="object-contain mx-auto"
          />
        )}
        <button 
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            "p-2 hover:bg-white/5 rounded-lg transition-colors",
            !collapsed ? "ml-auto" : "mx-auto mt-4"
          )}
        >
          {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4">
        {displayItems.map((item) => {
          // Check for active state correctly
          let isActive = false;
          if (isServerPage && item.label !== 'Back to Panel') {
            // Console is the base path, others are subpaths
            if (item.label === 'Console') {
              isActive = pathname === item.href;
            } else {
              isActive = pathname.startsWith(item.href);
            }
          } else {
            isActive = pathname === item.href;
          }
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-4 p-3 rounded-xl transition-all group",
                isActive 
                  ? "bg-primary/10 text-primary" 
                  : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
              )}
            >
              <item.icon size={collapsed ? 24 : 20} className={cn(
                "transition-colors",
                isActive ? "text-primary" : "group-hover:text-foreground"
              )} />
              {!collapsed && <span className="font-medium">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/[0.05] space-y-2">
        {!collapsed ? (
          <div className="flex items-center justify-between group/user">
            <div className="flex items-center gap-3 p-2">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary shrink-0 uppercase">
                {user?.username.slice(0, 2) || (userLoading ? '...' : '?')}
              </div>
              <div className="flex flex-col overflow-hidden">
                <span className="text-sm font-semibold truncate leading-none mb-1">
                  {userLoading ? 'Loading...' : user?.username}
                </span>
                <span className="text-[10px] text-muted-foreground truncate uppercase tracking-wider font-bold">
                  {user?.role || 'Guest Access'}
                </span>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              className="p-2 hover:bg-destructive/10 text-muted-foreground hover:text-destructive rounded-lg transition-all opacity-0 group-hover/user:opacity-100"
              title="Logout"
            >
              <LogOut size={18} />
            </button>
          </div>
        ) : (
          <button 
            onClick={handleLogout}
            className="w-10 h-10 mx-auto rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary hover:bg-destructive/20 hover:text-destructive transition-colors uppercase group"
          >
            <span className="group-hover:hidden">{user?.username.slice(0, 2) || '?'}</span>
            <LogOut size={18} className="hidden group-hover:block" />
          </button>
        )}
      </div>
    </aside>
  );
}
