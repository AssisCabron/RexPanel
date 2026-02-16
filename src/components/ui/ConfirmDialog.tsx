"use client";

import { Modal } from './Modal';
import { AlertCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'primary' | 'warning';
  loading?: boolean;
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'primary',
  loading = false
}: ConfirmDialogProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-sm">
      <div className="space-y-6">
        <div className="flex items-start gap-4 p-4 rounded-2xl bg-white/5 border border-white/5">
          <div className={cn(
            "p-2 rounded-lg shrink-0",
            variant === 'danger' ? "bg-red-500/10 text-red-400" : 
            variant === 'warning' ? "bg-orange-500/10 text-orange-400" :
            "bg-primary/10 text-primary"
          )}>
            <AlertCircle size={24} />
          </div>
          <p className="text-sm text-muted-foreground font-medium leading-relaxed">
            {description}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <button
            onClick={onConfirm}
            disabled={loading}
            className={cn(
              "w-full py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 shadow-lg disabled:opacity-50",
              variant === 'danger' ? "bg-red-500 text-white hover:bg-red-600 shadow-red-500/20" :
              variant === 'warning' ? "bg-orange-500 text-white hover:bg-orange-600 shadow-orange-500/20" :
              "bg-primary text-primary-foreground hover:bg-primary/90 shadow-primary/20"
            )}
          >
            {loading ? <Loader2 size={20} className="animate-spin" /> : confirmText}
          </button>
          <button
            onClick={onClose}
            disabled={loading}
            className="w-full py-4 bg-white/5 hover:bg-white/10 text-muted-foreground rounded-2xl font-bold transition-all"
          >
            {cancelText}
          </button>
        </div>
      </div>
    </Modal>
  );
}
