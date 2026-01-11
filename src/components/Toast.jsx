import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react'
import { useEffect } from 'react'

const icons = {
  success: CheckCircle,
  error: XCircle,
  warning: AlertCircle,
  info: Info,
}

export default function Toast({ toasts, onRemove }) {
  useEffect(() => {
    toasts.forEach((toast) => {
      if (toast.autoClose !== false) {
        const timer = setTimeout(() => {
          onRemove(toast.id)
        }, toast.duration || 3000)
        return () => clearTimeout(timer)
      }
    })
  }, [toasts, onRemove])

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon = icons[toast.type] || Info
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 100, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 100, scale: 0.9 }}
              className="glass rounded-xl p-4 border border-slate-800 shadow-2xl min-w-[300px] max-w-md"
            >
              <div className="flex items-start gap-3">
                <Icon
                  className={`${
                    toast.type === 'success'
                      ? 'text-accent-green'
                      : toast.type === 'error'
                      ? 'text-red-500'
                      : toast.type === 'warning'
                      ? 'text-yellow-500'
                      : 'text-accent-blue'
                  } flex-shrink-0`}
                  size={20}
                />
                <div className="flex-1">
                  {toast.title && (
                    <div className="font-semibold text-sm mb-1">{toast.title}</div>
                  )}
                  <div className="text-sm text-slate-300">{toast.message}</div>
                </div>
                <button
                  onClick={() => onRemove(toast.id)}
                  className="text-slate-400 hover:text-slate-200 transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
