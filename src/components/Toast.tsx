import { CheckCircle, Info, AlertTriangle, XCircle, X } from 'lucide-react';
import useToastStore, { type ToastType } from '../stores/useToastStore';
import { cn } from '../lib/utils';

const iconMap: Record<ToastType, React.ReactNode> = {
  success: <CheckCircle className="w-5 h-5 text-green-500" />,
  info: <Info className="w-5 h-5 text-blue-500" />,
  warning: <AlertTriangle className="w-5 h-5 text-amber-500" />,
  error: <XCircle className="w-5 h-5 text-red-500" />,
};

const bgMap: Record<ToastType, string> = {
  success: 'bg-green-50 border-green-200',
  info: 'bg-blue-50 border-blue-200',
  warning: 'bg-amber-50 border-amber-200',
  error: 'bg-red-50 border-red-200',
};

export default function Toast() {
  const { toasts, removeToast } = useToastStore();

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[9999] flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            'pointer-events-auto',
            'flex items-center gap-3',
            'px-4 py-3 rounded-xl shadow-lg border',
            'animate-toast-in',
            'min-w-[200px] max-w-[90vw]',
            bgMap[toast.type]
          )}
        >
          {iconMap[toast.type]}
          <span className="text-ink-700 dark:text-ink-950 text-sm font-medium flex-1">
            {toast.message}
          </span>
          <button
            onClick={() => removeToast(toast.id)}
            className="p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-ink-400 dark:text-ink-300 hover:text-ink-600 dark:hover:text-ink-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
