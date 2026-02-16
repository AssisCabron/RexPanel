"use client";

import { useState, useEffect } from 'react';
import { Download, Loader2, Globe, FileCode } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import axios from 'axios';
import { cn } from '@/lib/utils';
import { API_BASE_URL } from '@/lib/constants';

interface InstallCoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  serverId: string;
  node?: { ip: string; port: number };
  onDownloaded: () => void;
  hasInstallScript?: boolean;
}

export function InstallCoreModal({ isOpen, onClose, serverId, node, onDownloaded, hasInstallScript }: InstallCoreModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [installMethod, setInstallMethod] = useState<'url' | 'paper' | 'auto'>(hasInstallScript ? 'auto' : 'paper');
  const [versions, setVersions] = useState<string[]>([]);
  const [versionLoading, setVersionLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    url: '',
    fileName: 'server.jar',
    version: ''
  });

  useEffect(() => {
    if (isOpen) {
        if (hasInstallScript) {
            setInstallMethod('auto');
        } else {
            setInstallMethod('paper');
        }
    }
  }, [isOpen, hasInstallScript]);

  useEffect(() => {
    if (isOpen && installMethod === 'paper' && versions.length === 0) {
      const fetchVersions = async () => {
        setVersionLoading(true);
        try {
          const daemonUrl = node ? `http://${node.ip}:${node.port}` : API_BASE_URL;
          const res = await axios.get(`${daemonUrl}/api/proxy/paper`);
          // Extract and flatten versions from the object structure
          const allVersions = Object.keys(res.data.versions)
            .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))
            .flatMap(v => res.data.versions[v]);
          
          setVersions(allVersions);
          if (allVersions.length > 0) {
            setFormData(prev => ({ ...prev, version: allVersions[0] }));
          }
        } catch (err) {
          setError('Failed to fetch PaperMC versions');
        } finally {
          setVersionLoading(false);
        }
      };
      fetchVersions();
    }
  }, [isOpen, installMethod, versions.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const hasNodeInfo = node && node.ip && node.port;
    const daemonUrl = hasNodeInfo ? `http://${node.ip}:${node.port}` : API_BASE_URL;
    const baseUrl = `${daemonUrl}/api/servers/${serverId}`;
    
    console.log(`[RexHost] Installing core. Target Daemon: ${daemonUrl} (Node info present: ${!!hasNodeInfo})`);

    try {
      // Lazy sync before action to ensure node knows about the server
      if (hasNodeInfo) {
        // Fetch server details from API_BASE_URL (Master) to sync with Worker
        const { data: serverDetails } = await axios.get(`${API_BASE_URL}/api/servers/${serverId}`);
        await axios.post(`${daemonUrl}/api/servers/sync`, { server: serverDetails });
      }

      if (installMethod === 'paper') {
        await axios.post(`${baseUrl}/install/paper`, {
          version: formData.version,
          fileName: formData.fileName
        });
      } else if (installMethod === 'auto') {
        await axios.post(`${baseUrl}/install`, {});
      } else {
        await axios.post(`${baseUrl}/download`, {
          url: formData.url,
          fileName: formData.fileName
        });
      }
      onDownloaded();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to download core');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={() => !loading && onClose()} title="Install Server Core">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <div className="flex bg-white/5 p-1 rounded-xl border border-white/5">
            {hasInstallScript && (
             <button
              type="button"
              onClick={() => setInstallMethod('auto')}
              className={cn(
                "flex-1 py-2 px-4 rounded-lg text-xs font-bold transition-all",
                installMethod === 'auto' ? "bg-primary text-primary-foreground shadow-lg" : "text-muted-foreground hover:text-white"
              )}
            >
              Auto Install
            </button>
            )}
            <button
              type="button"
              onClick={() => setInstallMethod('paper')}
              className={cn(
                "flex-1 py-2 px-4 rounded-lg text-xs font-bold transition-all",
                installMethod === 'paper' ? "bg-primary text-primary-foreground shadow-lg" : "text-muted-foreground hover:text-white"
              )}
            >
              PaperMC
            </button>
            <button
              type="button"
              onClick={() => setInstallMethod('url')}
              className={cn(
                "flex-1 py-2 px-4 rounded-lg text-xs font-bold transition-all",
                installMethod === 'url' ? "bg-primary text-primary-foreground shadow-lg" : "text-muted-foreground hover:text-white"
              )}
            >
              Custom URL
            </button>
          </div>

          <p className="text-sm text-muted-foreground px-1">
            {installMethod === 'auto'
              ? "We will automatically install the server using the configuration defined in the Egg. This includes downloading required files and setting up the environment."
              : installMethod === 'paper' 
              ? "Select your desired Minecraft version. We'll automatically fetch the latest stable PaperMC build for you." 
              : "Paste a direct download link for your server JAR. The file will be saved to your server's root directory."}
          </p>

          {installMethod === 'paper' ? (
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Minecraft Version</label>
              <div className="relative group">
                <FileCode size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <select 
                  required
                  disabled={versionLoading}
                  value={formData.version}
                  onChange={e => setFormData({...formData, version: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium appearance-none"
                >
                  {versionLoading ? (
                    <option className="bg-[#0a0a0c]">Loading versions...</option>
                  ) : (
                    versions.map(v => (
                      <option key={v} value={v} className="bg-[#0a0a0c]">{v}</option>
                    ))
                  )}
                </select>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Download URL</label>
              <div className="relative group">
                <Globe size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <input 
                  type="url" 
                  required
                  placeholder="https://example.com/server.jar"
                  value={formData.url}
                  onChange={e => setFormData({...formData, url: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium"
                />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Save As</label>
            <div className="relative group">
              <FileCode size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <input 
                type="text" 
                required
                placeholder="server.jar"
                value={formData.fileName}
                onChange={e => setFormData({...formData, fileName: e.target.value})}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium"
              />
            </div>
          </div>
        </div>

        {error && (
          <div className="text-xs text-destructive bg-destructive/10 border border-destructive/20 p-4 rounded-xl font-medium">
            {error}
          </div>
        )}

        <button 
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold hover:bg-primary/90 transition-all flex items-center justify-center gap-2 group shadow-xl shadow-primary/20 disabled:opacity-50"
        >
          {loading ? (
             <>
               <Loader2 size={20} className="animate-spin" />
               Downloading...
             </>
          ) : (
            <>
              <Download size={20} />
              Start Installation
            </>
          )}
        </button>
      </form>
    </Modal>
  );
}
