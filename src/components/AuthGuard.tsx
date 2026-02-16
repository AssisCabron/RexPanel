"use client";

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useUser } from '@/hooks/useUser';
import { Loader2, ShieldCheck } from 'lucide-react';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState(false);

  const publicRoutes = ['/login', '/setup'];
  const isPublicRoute = publicRoutes.includes(pathname);

  useEffect(() => {
    if (!loading) {
      if (!user && !isPublicRoute) {
        setAuthorized(false);
        router.push('/login');
      } else {
        setAuthorized(true);
      }
    }
  }, [user, loading, pathname, router, isPublicRoute]);

  if (loading || (!authorized && !isPublicRoute)) {
    return (
      <div className="fixed inset-0 bg-background flex flex-col items-center justify-center z-[9999] space-y-4">
        <div className="relative">
          <Loader2 className="animate-spin text-primary w-12 h-12" />
          <ShieldCheck className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary w-5 h-5" />
        </div>
        <div className="flex flex-col items-center gap-1">
          <span className="text-lg font-bold tracking-tight text-white uppercase italic">RexShield</span>
          <span className="text-xs text-muted-foreground font-medium uppercase tracking-[0.2em]">Verifying Session Identity</span>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
