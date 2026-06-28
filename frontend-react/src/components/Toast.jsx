import React, { useState, useCallback, useEffect } from 'react';
import { CheckCircle2, XCircle, Info, AlertTriangle, X } from 'lucide-react';

let _id = 0;

const TOAST_CONFIG = {
  success: {
    icon: CheckCircle2,
    label: 'Berhasil',
    cls: 'sf-toast--success',
  },
  error: {
    icon: XCircle,
    label: 'Gagal',
    cls: 'sf-toast--error',
  },
  info: {
    icon: Info,
    label: 'Info',
    cls: 'sf-toast--info',
  },
  warning: {
    icon: AlertTriangle,
    label: 'Perhatian',
    cls: 'sf-toast--warning',
  },
};

/* ── Individual toast item ── */
const ToastItem = ({ id, type, message, onClose }) => {
  const [exiting, setExiting] = useState(false);

  const handleClose = useCallback(() => {
    setExiting(true);
    setTimeout(() => onClose(id), 250);
  }, [id, onClose]);

  useEffect(() => {
    const t = setTimeout(handleClose, 4500);
    return () => clearTimeout(t);
  }, [handleClose]);

  const cfg = TOAST_CONFIG[type] || TOAST_CONFIG.info;
  const Icon = cfg.icon;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={`sf-toast ${cfg.cls}`}
      style={{
        opacity: exiting ? 0 : 1,
        transform: exiting ? 'translateX(32px)' : 'translateX(0)',
        transition: 'opacity 250ms ease, transform 250ms ease',
      }}
    >
      {/* Icon */}
      <div className="sf-toast__icon">
        <Icon size={15} strokeWidth={2.5} />
      </div>

      {/* Body */}
      <div className="sf-toast__body">
        <p className="sf-toast__title">{cfg.label}</p>
        <p className="sf-toast__message">{message}</p>
      </div>

      {/* Close */}
      <button
        onClick={handleClose}
        className="sf-toast__close"
        aria-label="Tutup notifikasi"
      >
        <X size={14} strokeWidth={2.5} />
      </button>
    </div>
  );
};

/* ── Toast container ── */
export const ToastContainer = ({ toasts, removeToast }) => (
  <div
    aria-live="polite"
    className="fixed top-4 right-4 z-[9999] flex flex-col gap-2.5 pointer-events-none"
    style={{ maxWidth: 'calc(100vw - 32px)' }}
  >
    {toasts.map(t => (
      <div key={t.id} className="pointer-events-auto">
        <ToastItem {...t} onClose={removeToast} />
      </div>
    ))}
  </div>
);

/* ── Hook ── */
export function useToast() {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts(p => p.filter(t => t.id !== id));
  }, []);

  const add = useCallback((message, type = 'info') => {
    const id = ++_id;
    setToasts(p => [...p, { id, message, type }]);
  }, []);

  const toast = {
    success: (msg) => add(msg, 'success'),
    error:   (msg) => add(msg, 'error'),
    info:    (msg) => add(msg, 'info'),
    warning: (msg) => add(msg, 'warning'),
  };

  return { toasts, removeToast, toast };
}
