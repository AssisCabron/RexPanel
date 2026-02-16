"use client";

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Info, CheckCircle, AlertCircle, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

type NotificationType = 'info' | 'success' | 'error' | 'warning';

interface NotificationOptions {
  title: string;
  message: string;
  type?: NotificationType;
}

interface NotificationContextType {
  notify: (options: NotificationOptions) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [content, setContent] = useState<NotificationOptions>({ title: '', message: '', type: 'info' });

  const notify = (options: NotificationOptions) => {
    setContent({ ...options, type: options.type || 'info' });
    setIsOpen(true);
  };

  const getIcon = () => {
    switch (content.type) {
      case 'success': return <CheckCircle className="text-emerald-400" size={48} />;
      case 'error': return <AlertCircle className="text-rose-400" size={48} />;
      case 'warning': return <AlertTriangle className="text-amber-400" size={48} />;
      default: return <Info className="text-primary" size={48} />;
    }
  };

  const getTypeStyles = () => {
    switch (content.type) {
      case 'success': return "bg-emerald-400/10 border-emerald-400/20";
      case 'error': return "bg-rose-400/10 border-rose-400/20";
      case 'warning': return "bg-amber-400/10 border-amber-400/20";
      default: return "bg-primary/10 border-primary/20";
    }
  };

  return (
    <NotificationContext.Provider value={{ notify }}>
      {children}
      <Modal 
        isOpen={isOpen} 
        onClose={() => setIsOpen(false)} 
        title={content.title}
      >
        <div className="flex flex-col items-center gap-6 py-4 text-center">
          <div className={cn("p-4 rounded-3xl border", getTypeStyles())}>
            {getIcon()}
          </div>
          <p className="text-muted-foreground leading-relaxed font-medium">
            {content.message}
          </p>
          <button 
            onClick={() => setIsOpen(false)}
            className="mt-4 w-full bg-white/5 hover:bg-white/10 border border-white/10 py-4 rounded-2xl font-bold transition-all active:scale-95"
          >
            Acknowledge
          </button>
        </div>
      </Modal>
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
}
