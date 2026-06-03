import { AnimatePresence, motion } from 'motion/react'
import { X, CheckCircle2, XCircle, Info } from 'lucide-react'
import { useToastStore, type ToastType } from '@/stores/toast-store'

const easing = [0.23, 1, 0.32, 1] as const

const iconMap: Record<ToastType, React.ReactNode> = {
  success: <CheckCircle2 size={16} className="text-success shrink-0" />,
  error: <XCircle size={16} className="text-danger shrink-0" />,
  info: <Info size={16} className="text-accent shrink-0" />,
}

const bgMap: Record<ToastType, string> = {
  success: 'bg-surface-secondary border-success/40',
  error: 'bg-surface-secondary border-danger/40',
  info: 'bg-surface-secondary border-accent/40',
}

export function ToastContainer() {
  const { toasts, removeToast } = useToastStore()

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2.5">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            layout
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 80, scale: 0.96 }}
            transition={{ duration: 0.2, ease: easing }}
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-xl shadow-black/25 backdrop-blur-sm min-w-[280px] max-w-sm ${bgMap[toast.type]}`}
          >
            {iconMap[toast.type]}
            <span className="text-sm text-text-primary font-medium flex-1">
              {toast.message}
            </span>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-text-muted hover:text-text-primary transition-colors duration-150 shrink-0 p-0.5"
            >
              <X size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
