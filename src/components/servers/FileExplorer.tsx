"use client";

import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import {
  Folder,
  File,
  ChevronRight,
  ArrowLeft,
  Upload,
  FolderPlus,
  Trash2,
  Save,
  X,
  Loader2,
  Download,
  FileText
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useNotification } from '@/context/NotificationContext';

interface FileEntry {
  name: string;
  type: 'file' | 'directory';
  size: number;
  modified: string;
}

interface FileExplorerProps {
  serverId: string;
  daemonUrl: string;
}

export function FileExplorer({ serverId, daemonUrl }: FileExplorerProps) {
  const { notify } = useNotification();
  const [currentPath, setCurrentPath] = useState('/');
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingFile, setEditingFile] = useState<string | null>(null);
  const [fileContent, setFileContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchFiles = async (dirPath: string = currentPath) => {
    setLoading(true);
    try {
      const res = await axios.get(`${daemonUrl}/api/servers/${serverId}/files`, {
        params: { path: dirPath }
      });
      setFiles(res.data.files);
    } catch (err) {
      setFiles([]);
    }
    setLoading(false);
  };

  useEffect(() => { fetchFiles(); }, [currentPath]);

  const navigateTo = (folder: string) => {
    const newPath = currentPath === '/' ? `/${folder}` : `${currentPath}/${folder}`;
    setCurrentPath(newPath);
    setEditingFile(null);
  };

  const goBack = () => {
    if (currentPath === '/') return;
    const parts = currentPath.split('/').filter(Boolean);
    parts.pop();
    setCurrentPath(parts.length === 0 ? '/' : '/' + parts.join('/'));
    setEditingFile(null);
  };

  const openFile = async (fileName: string) => {
    const filePath = currentPath === '/' ? `/${fileName}` : `${currentPath}/${fileName}`;
    try {
      const res = await axios.get(`${daemonUrl}/api/servers/${serverId}/files/content`, {
        params: { path: filePath }
      });
      setFileContent(res.data.content);
      setEditingFile(filePath);
    } catch {
      notify({
        title: 'File Explorer',
        message: 'Cannot open this file. It may be a binary file or too large for the editor.',
        type: 'warning'
      });
    }
  };

  const saveFile = async () => {
    if (!editingFile) return;
    setSaving(true);
    try {
      await axios.put(`${daemonUrl}/api/servers/${serverId}/files/content`, {
        path: editingFile,
        content: fileContent
      });
    } catch (err) {
      notify({
        title: 'File Explorer',
        message: 'Failed to save file changes. Check your storage permissions.',
        type: 'error'
      });
    }
    setSaving(false);
  };

  const uploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('path', currentPath);
    try {
      await axios.post(`${daemonUrl}/api/servers/${serverId}/files/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      fetchFiles();
    } catch {
      notify({
        title: 'Upload Error',
        message: 'File upload failed. Ensure you have free disk space.',
        type: 'error'
      });
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const deleteItem = async (name: string) => {
    const targetPath = currentPath === '/' ? `/${name}` : `${currentPath}/${name}`;
    setDeleting(name);
    try {
      await axios.delete(`${daemonUrl}/api/servers/${serverId}/files/delete`, {
        data: { path: targetPath }
      });
      fetchFiles();
    } catch {
      notify({
        title: 'Delete Error',
        message: 'Failed to delete the selected item.',
        type: 'error'
      });
    }
    setDeleting(null);
  };

  const createFolder = async () => {
    if (!newFolderName.trim()) return;
    const targetPath = currentPath === '/' ? `/${newFolderName}` : `${currentPath}/${newFolderName}`;
    try {
      await axios.post(`${daemonUrl}/api/servers/${serverId}/files/mkdir`, { path: targetPath });
      setNewFolderName('');
      setShowNewFolder(false);
      fetchFiles();
    } catch {
      notify({
        title: 'Directory Error',
        message: 'Failed to create the new folder.',
        type: 'error'
      });
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '—';
    if (bytes < 1024) return `${bytes}B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
  };

  const breadcrumbs = ['root', ...currentPath.split('/').filter(Boolean)];

  // File editor view
  if (editingFile) {
    const fileName = editingFile.split('/').pop();
    return (
      <div className="space-y-3 animate-in fade-in duration-200">
        <div className="flex items-center justify-between">
          <button onClick={() => setEditingFile(null)} className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-white transition-colors">
            <ArrowLeft size={14} /> Back
          </button>
          <button
            onClick={saveFile}
            disabled={saving}
            className="flex items-center gap-1.5 bg-primary/20 text-primary px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-primary/30 transition-all disabled:opacity-50"
          >
            {saving ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />}
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-bold text-primary uppercase tracking-wider">
          <FileText size={12} /> {fileName}
        </div>
        <textarea
          value={fileContent}
          onChange={e => setFileContent(e.target.value)}
          className="w-full h-[400px] bg-black/60 border border-white/10 rounded-xl p-4 font-mono text-xs text-slate-300 focus:outline-none focus:ring-2 focus:ring-primary/40 resize-none scrollbar-thin scrollbar-thumb-white/10"
          spellCheck={false}
        />
      </div>
    );
  }

  // File browser view
  return (
    <div className="space-y-3 animate-in fade-in duration-200">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground overflow-x-auto scrollbar-none">
        {breadcrumbs.map((crumb, i) => (
          <span key={i} className="flex items-center gap-1 shrink-0">
            {i > 0 && <ChevronRight size={10} className="opacity-30" />}
            <span className={cn("hover:text-primary cursor-pointer transition-colors", i === breadcrumbs.length - 1 && "text-white")}>{crumb}</span>
          </span>
        ))}
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        {currentPath !== '/' && (
          <button onClick={goBack} className="bg-white/5 hover:bg-white/10 border border-white/10 p-2 rounded-lg transition-all" title="Go back">
            <ArrowLeft size={14} />
          </button>
        )}
        <button onClick={() => fileInputRef.current?.click()} className="bg-white/5 hover:bg-white/10 border border-white/10 p-2 rounded-lg transition-all" title="Upload">
          <Upload size={14} />
        </button>
        <button onClick={() => setShowNewFolder(!showNewFolder)} className="bg-white/5 hover:bg-white/10 border border-white/10 p-2 rounded-lg transition-all" title="New Folder">
          <FolderPlus size={14} />
        </button>
        <input ref={fileInputRef} type="file" className="hidden" onChange={uploadFile} />
      </div>

      {/* New folder input */}
      {showNewFolder && (
        <div className="flex gap-2 animate-in slide-in-from-top-2 duration-200">
          <input
            type="text"
            value={newFolderName}
            onChange={e => setNewFolderName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && createFolder()}
            placeholder="Folder name..."
            className="flex-1 bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/40"
            autoFocus
          />
          <button onClick={createFolder} className="bg-primary/20 text-primary px-3 rounded-lg text-xs font-bold hover:bg-primary/30 transition-all">
            Create
          </button>
          <button onClick={() => { setShowNewFolder(false); setNewFolderName(''); }} className="bg-white/5 px-2 rounded-lg hover:bg-white/10 transition-all">
            <X size={14} />
          </button>
        </div>
      )}

      {/* File listing */}
      <div className="space-y-0.5 max-h-[450px] overflow-y-auto scrollbar-thin scrollbar-thumb-white/10">
        {loading ? (
          <div className="flex items-center justify-center py-12 text-muted-foreground">
            <Loader2 size={20} className="animate-spin" />
          </div>
        ) : files.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground text-xs">Empty directory</div>
        ) : (
          files.map(file => (
            <div
              key={file.name}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 group transition-all cursor-pointer"
              onClick={() => file.type === 'directory' ? navigateTo(file.name) : openFile(file.name)}
            >
              {file.type === 'directory' ? (
                <Folder size={16} className="text-amber-400 shrink-0" />
              ) : (
                <File size={16} className="text-slate-400 shrink-0" />
              )}
              <span className="flex-1 text-xs font-medium truncate">{file.name}</span>
              <span className="text-[10px] text-muted-foreground/50 shrink-0">{formatSize(file.size)}</span>
              <button
                onClick={(e) => { e.stopPropagation(); deleteItem(file.name); }}
                className="opacity-0 group-hover:opacity-100 text-rose-400 hover:text-rose-300 p-1 rounded transition-all"
              >
                {deleting === file.name ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
