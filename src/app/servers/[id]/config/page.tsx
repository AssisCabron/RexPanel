"use client";

import { use } from 'react';
import { ConfigEditor } from '@/components/servers/ConfigEditor';
import { useServerContext } from '../ServerContext';

export default function ServerConfigPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { server } = useServerContext();

  if (!server?.node) return null;

  const daemonUrl = `http://${server.node.ip}:${server.node.port}`;

  return (
    <div className="glass p-5 rounded-[2rem] border border-white/5 min-h-[520px] animate-in fade-in slide-in-from-bottom-4 duration-500">
      <ConfigEditor serverId={id} daemonUrl={daemonUrl} />
    </div>
  );
}
