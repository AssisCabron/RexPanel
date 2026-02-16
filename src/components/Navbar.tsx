"use client";

import { Bell, Search, User } from 'lucide-react';

import { useUser } from '@/hooks/useUser';

export function Navbar() {
  const { user } = useUser();

  return (
    <header className="h-20 glass sticky top-0 z-40 px-8 flex items-center justify-between border-b-0">
      <div className="relative w-96">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
        <input 
          type="text" 
          placeholder="Search for servers, nodes..." 
          className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-12 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all font-medium text-sm"
        />
      </div>

      <div className="flex items-center gap-4">
        <button className="p-3 hover:bg-white/5 rounded-xl transition-colors relative">
          <Bell size={20} className="text-muted-foreground" />
          <span className="absolute top-3 right-3 w-2 h-2 bg-primary rounded-full border-2 border-[#050811]"></span>
        </button>
        <div className="h-8 w-px bg-white/10 mx-2"></div>
        <button className="flex items-center gap-3 px-3 py-2 hover:bg-white/5 rounded-xl transition-colors text-muted-foreground hover:text-foreground">
          <span className="text-sm font-semibold">{user?.username || 'Loading...'}</span>
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
            <User size={18} className="text-primary" />
          </div>
        </button>
      </div>
    </header>
  );
}
