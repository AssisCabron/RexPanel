"use client";

import { useState, useEffect } from 'react';
import { 
  Settings as SettingsIcon, 
  Save, 
  Globe, 
  ShieldCheck, 
  Palette, 
  Info, 
  CheckCircle2, 
  AlertCircle,
  Loader2,
  Lock,
  Unlock,
  Type
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSettings } from '@/hooks/useSettings';

export default function SettingsPage() {
  const { settings, loading, isSaving, updateSettings } = useSettings();
  const [activeTab, setActiveTab] = useState<'general' | 'security' | 'branding'>('general');
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    if (settings) {
      setFormData(settings);
    }
  }, [settings]);

  const handleSave = async () => {
    setMessage(null);
    try {
      await updateSettings(formData);
      setMessage({ type: 'success', text: 'All configurations have been successfully saved.' });
      setTimeout(() => setMessage(null), 5000);
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    }
  };

  const updateField = (key: string, value: string) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const tabs = [
    { id: 'general', label: 'General', icon: <Globe size={18} /> },
    { id: 'security', label: 'Security', icon: <ShieldCheck size={18} /> },
    { id: 'branding', label: 'Branding', icon: <Palette size={18} /> },
  ] as const;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">Host Settings</h1>
          <p className="text-muted-foreground font-medium">Manage global configurations and platform policies.</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={isSaving || loading}
          className="bg-primary text-primary-foreground px-8 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-primary/90 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-primary/20 disabled:opacity-50"
        >
          {isSaving ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
          <span>{isSaving ? 'Saving Changes...' : 'Save Configuration'}</span>
        </button>
      </div>

      {message && (
        <div className={cn(
          "p-4 rounded-2xl border flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-300",
          message.type === 'success' ? "bg-green-500/10 border-green-500/20 text-green-400" : "bg-red-500/10 border-red-500/20 text-red-400"
        )}>
          {message.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          <span className="font-semibold text-sm">{message.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Navigation Sidebar */}
        <div className="lg:col-span-1 space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "w-full flex items-center gap-3 px-6 py-4 rounded-2xl font-bold transition-all text-sm",
                activeTab === tab.id 
                  ? "bg-primary/10 text-primary border border-primary/20 shadow-lg shadow-primary/5" 
                  : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
              )}
            >
              <span className={cn(activeTab === tab.id ? "text-primary" : "text-muted-foreground")}>
                {tab.icon}
              </span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="lg:col-span-3 space-y-6">
          <div className="glass rounded-[2rem] p-8 border border-white/5 space-y-8">
            {activeTab === 'general' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                <div className="flex items-center gap-3 pb-2 border-b border-white/5">
                  <div className="w-10 h-10 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                    <Globe size={20} />
                  </div>
                  <h2 className="text-xl font-bold">General Configuration</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">System Name</label>
                    <div className="relative group">
                       <Type size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
                       <input 
                         type="text" 
                         value={formData['system_name'] || ''}
                         onChange={(e) => updateField('system_name', e.target.value)}
                         placeholder="RexHost"
                         className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium"
                       />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Support URL</label>
                    <div className="relative group">
                       <Globe size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
                       <input 
                         type="text" 
                         value={formData['support_url'] || ''}
                         onChange={(e) => updateField('support_url', e.target.value)}
                         placeholder="https://discord.gg/rexhost"
                         className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary/40 outline-none transition-all font-medium"
                       />
                    </div>
                  </div>
                </div>

                <div className="bg-white/5 p-6 rounded-3xl border border-white/10 flex items-start gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                    <Info size={20} />
                  </div>
                  <div className="space-y-1">
                    <p className="font-bold text-sm">System Information</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      All changes to the System Name will be reflected across the panel and daemon. 
                      Audit logs will track who performed these modifications.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                <div className="flex items-center gap-3 pb-2 border-b border-white/5">
                  <div className="w-10 h-10 rounded-2xl bg-orange-500/10 flex items-center justify-center text-orange-500">
                    <ShieldCheck size={20} />
                  </div>
                  <h2 className="text-xl font-bold">Security & Policies</h2>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-6 rounded-3xl bg-white/5 border border-white/10 group hover:border-primary/20 transition-all">
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "w-12 h-12 rounded-2xl flex items-center justify-center transition-all",
                        formData['public_registration'] === 'true' ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"
                      )}>
                        {formData['public_registration'] === 'true' ? <Unlock size={24} /> : <Lock size={24} />}
                      </div>
                      <div className="space-y-1">
                        <p className="font-bold">Public Registration</p>
                        <p className="text-xs text-muted-foreground">Allow new users to create accounts without invitation.</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => updateField('public_registration', formData['public_registration'] === 'true' ? 'false' : 'true')}
                      className={cn(
                        "px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all border",
                        formData['public_registration'] === 'true' 
                          ? "bg-green-500/10 text-green-500 border-green-500/20" 
                          : "bg-red-500/10 text-red-500 border-red-500/20"
                      )}
                    >
                      {formData['public_registration'] === 'true' ? 'Enabled' : 'Disabled'}
                    </button>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Default User Role</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button 
                        onClick={() => updateField('default_role', 'user')}
                        className={cn(
                          "py-4 rounded-2xl font-bold border transition-all text-sm uppercase tracking-wider",
                          formData['default_role'] === 'user' 
                            ? "bg-primary/10 border-primary text-primary" 
                            : "bg-white/5 border-white/10 text-muted-foreground hover:bg-white/10"
                        )}
                      >
                        Standard User
                      </button>
                      <button 
                        onClick={() => updateField('default_role', 'admin')}
                        className={cn(
                          "py-4 rounded-2xl font-bold border transition-all text-sm uppercase tracking-wider",
                          formData['default_role'] === 'admin' 
                            ? "bg-primary/10 border-primary text-primary" 
                            : "bg-white/5 border-white/10 text-muted-foreground hover:bg-white/10"
                        )}
                      >
                        Administrator
                      </button>
                    </div>
                    <p className="text-[10px] text-muted-foreground font-medium mt-2 px-2 italic">
                      Warning: New users will automatically receive this role upon registration.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'branding' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                <div className="flex items-center gap-3 pb-2 border-b border-white/5">
                  <div className="w-10 h-10 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-500">
                    <Palette size={20} />
                  </div>
                  <h2 className="text-xl font-bold">Visual Branding</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="space-y-4">
                      <label className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Accent Color</label>
                      <div className="flex flex-wrap gap-2">
                         {['#00e6ff', '#e11d48', '#7c3aed', '#10b981', '#f59e0b'].map(color => (
                            <button 
                              key={color}
                              onClick={() => updateField('accent_color', color)}
                              className={cn(
                                "w-10 h-10 rounded-xl border-2 transition-all",
                                formData['accent_color'] === color ? "border-white scale-110" : "border-transparent hover:scale-105"
                              )}
                              style={{ backgroundColor: color }}
                            />
                         ))}
                      </div>
                   </div>
                </div>

                <div className="glass p-8 rounded-[2rem] border border-white/10 flex flex-col items-center justify-center text-center space-y-4 opacity-50 grayscale">
                   <Palette size={48} className="text-muted-foreground" />
                   <div className="space-y-1">
                      <p className="font-bold text-lg uppercase tracking-wider">Logo & Assets</p>
                      <p className="text-xs text-muted-foreground max-w-sm">
                        Enterprise branding features including custom logos, favicons, and advanced CSS overrides will be available in the next major update.
                      </p>
                   </div>
                   <span className="px-4 py-1.5 bg-white/10 rounded-full text-[10px] font-black uppercase tracking-widest">Available Soon</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
