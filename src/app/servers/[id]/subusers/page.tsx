"use client";

import { use } from 'react';
import { SubUserManager } from '@/components/servers/SubUserManager';
import { useServerContext } from '../ServerContext';

export default function ServerSubUsersPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { server } = useServerContext();

  if (!server?.node) return null;

  const daemonUrl = `http://${server.node.ip}:${server.node.port}`;

  return (
    <div className="glass p-6 rounded-[2rem] border border-white/5">
      <SubUserManager serverId={id} daemonUrl={daemonUrl} />
    </div>
  );
}
