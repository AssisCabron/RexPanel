"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Server, User, Mail, Lock, CheckCircle2, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import axios from 'axios';
import { API_BASE_URL } from '@/lib/constants';

export default function SetupPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  useEffect(() => {
    // Check if setup is already complete
    axios.get(`${API_BASE_URL}/api/setup/status`)
      .then(res => {
        if (res.data.isSetupComplete) {
          router.push('/dashboard');
        }
      })
      .catch(console.error);
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await axios.post(`${API_BASE_URL}/api/setup/complete`, {
        username: formData.username,
        email: formData.email,
        password: formData.password
      });
      setStep(3); // Completion step
    } catch (err: any) {
      setError(err.response?.data?.error || 'Initialization failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-foreground flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/10 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="max-w-xl w-full glass rounded-3xl p-10 relative z-10 animate-in fade-in zoom-in duration-500">
        <div className="flex flex-col items-center text-center mb-10">
          <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center text-primary mb-6">
            <Server size={32} />
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-2 text-gradient underline-offset-4 decoration-primary">RexHost Setup</h1>
          <p className="text-muted-foreground italic">Welcome! Let's initialize your professional game panel.</p>
        </div>

        {/* Progress Bar */}
        <div className="flex items-center justify-between mb-12 relative">
          <div className="absolute top-1/2 left-0 w-full h-1 bg-white/5 -translate-y-1/2 z-0"></div>
          <div 
            className="absolute top-1/2 left-0 h-1 bg-primary -translate-y-1/2 z-0 transition-all duration-500"
            style={{ width: step === 1 ? '0%' : step === 2 ? '50%' : '100%' }}
          ></div>
          <div className={cn("w-10 h-10 rounded-full flex items-center justify-center z-10 transition-all", step >= 1 ? "bg-primary text-white" : "bg-white/10 text-muted-foreground")}>1</div>
          <div className={cn("w-10 h-10 rounded-full flex items-center justify-center z-10 transition-all", step >= 2 ? "bg-primary text-white" : "bg-white/10 text-muted-foreground")}>2</div>
          <div className={cn("w-10 h-10 rounded-full flex items-center justify-center z-10 transition-all", step >= 3 ? "bg-primary text-white" : "bg-white/10 text-muted-foreground")}>3</div>
        </div>

        {step === 1 && (
          <div className="space-y-8 animate-in slide-in-from-right duration-300">
            <div>
              <h2 className="text-xl font-bold mb-4">Database Initialization</h2>
              <p className="text-muted-foreground text-sm leading-relaxed mb-6">
                RexHost uses a powerful SQLite engine optimized for Windows. No extra database server installation is required. Everything is ready for high-performance data processing.
              </p>
              <div className="p-4 rounded-xl bg-blue-500/5 border border-primary/20 flex items-start gap-4">
                <div className="p-2 rounded-lg bg-primary/20 text-primary mt-1">
                  <CheckCircle2 size={18} />
                </div>
                <div>
                  <span className="text-sm font-semibold block mb-1">SQLite Auto-Configured</span>
                  <span className="text-xs text-muted-foreground italic">File: apps/daemon/dev.db</span>
                </div>
              </div>
            </div>
            <button 
              onClick={() => setStep(2)}
              className="w-full py-4 px-6 bg-primary text-primary-foreground rounded-2xl font-bold hover:bg-primary/90 transition-all flex items-center justify-center gap-2 group"
            >
              Configure Admin <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        )}

        {step === 2 && (
          <form onSubmit={handleSubmit} className="space-y-6 animate-in slide-in-from-right duration-300">
            <div>
              <h2 className="text-xl font-bold mb-6">Create Admin Account</h2>
              <div className="space-y-4">
                <div className="relative">
                  <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input 
                    type="text" 
                    required
                    placeholder="Username" 
                    value={formData.username}
                    onChange={e => setFormData({...formData, username: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-primary/50 transition-all outline-none"
                  />
                </div>
                <div className="relative">
                  <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input 
                    type="email" 
                    required
                    placeholder="Admin Email" 
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-primary/50 transition-all outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="relative">
                    <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input 
                      type="password" 
                      required
                      placeholder="Password" 
                      value={formData.password}
                      onChange={e => setFormData({...formData, password: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-primary/50 transition-all outline-none"
                    />
                  </div>
                  <div className="relative">
                    <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input 
                      type="password" 
                      required
                      placeholder="Confirm" 
                      value={formData.confirmPassword}
                      onChange={e => setFormData({...formData, confirmPassword: e.target.value})}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-primary/50 transition-all outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {error && <p className="text-red-400 text-sm font-medium">{error}</p>}

            <div className="flex gap-4">
              <button 
                type="button"
                onClick={() => setStep(1)}
                className="flex-1 py-4 px-6 bg-white/5 hover:bg-white/10 text-foreground rounded-2xl font-bold transition-all outline-none"
              >
                Back
              </button>
              <button 
                type="submit"
                disabled={loading}
                className="flex-[2] py-4 px-6 bg-primary text-primary-foreground rounded-2xl font-bold hover:bg-primary/90 disabled:opacity-50 transition-all outline-none"
              >
                {loading ? 'Initializing...' : 'Finish Setup'}
              </button>
            </div>
          </form>
        )}

        {step === 3 && (
          <div className="text-center space-y-8 animate-in zoom-in duration-500">
            <div className="w-24 h-24 rounded-full bg-green-500/20 text-green-500 flex items-center justify-center mx-auto mb-6 shadow-[0_0_40px_rgba(34,197,94,0.2)]">
              <CheckCircle2 size={48} />
            </div>
            <div>
              <h2 className="text-3xl font-bold mb-4">Setup Complete!</h2>
              <p className="text-muted-foreground leading-relaxed">
                Congratulations! RexHost has been successfully initialized. All setup routes are now locked for maximum security.
              </p>
            </div>
            <button 
              onClick={() => router.push('/dashboard')}
              className="w-full py-4 px-6 bg-primary text-primary-foreground rounded-2xl font-bold hover:bg-primary/90 transition-all shadow-[0_0_20px_rgba(59,130,246,0.3)]"
            >
              Go to Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
