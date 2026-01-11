import { motion } from 'framer-motion'
import { CheckCircle, AlertCircle, XCircle } from 'lucide-react'

const statusConfig = {
  healthy: { color: 'text-accent-green', bg: 'bg-accent-green/20', icon: CheckCircle, label: 'Sağlıklı' },
  degraded: { color: 'text-yellow-500', bg: 'bg-yellow-500/20', icon: AlertCircle, label: 'Bozuk' },
  down: { color: 'text-red-500', bg: 'bg-red-500/20', icon: XCircle, label: 'Kapalı' },
}

export default function StatusIndicator({ status = 'healthy', showLabel = true, size = 'md' }) {
  const config = statusConfig[status] || statusConfig.healthy
  const Icon = config.icon
  
  const sizeClasses = {
    sm: 'w-2 h-2',
    md: 'w-3 h-3',
    lg: 'w-4 h-4',
  }

  return (
    <div className="flex items-center gap-2">
      <div className="relative">
        <motion.div
          animate={status === 'healthy' ? { scale: [1, 1.2, 1] } : {}}
          transition={{ duration: 2, repeat: Infinity }}
          className={`${sizeClasses[size]} rounded-full ${config.bg} flex items-center justify-center`}
        >
          <Icon className={`${config.color} ${sizeClasses[size]}`} />
        </motion.div>
        {status === 'healthy' && (
          <motion.div
            animate={{ scale: [1, 2, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
            className={`absolute inset-0 ${sizeClasses[size]} rounded-full ${config.bg}`}
          />
        )}
      </div>
      {showLabel && (
        <span className={`text-xs font-medium ${config.color}`}>
          {config.label}
        </span>
      )}
    </div>
  )
}
