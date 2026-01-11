import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, useState, useRef } from 'react'
import { generateLogs } from '../data/mockData'

export default function LogModal({ isOpen, onClose, env }) {
  const [logs, setLogs] = useState([])
  const scrollRef = useRef(null)

  useEffect(() => {
    if (isOpen) {
      const initialLogs = generateLogs(env, 20)
      setLogs(initialLogs)

      const interval = setInterval(() => {
        setLogs((prev) => {
          const newLog = {
            id: prev.length,
            timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
            type: ['INFO', 'WARN', 'DEBUG'][Math.floor(Math.random() * 3)],
            message: [
              'Processing request',
              'Cache updated',
              'Health check passed',
              'Database query executed',
            ][Math.floor(Math.random() * 4)],
            env,
          }
          return [...prev.slice(-49), newLog]
        })
      }, 2000)

      return () => clearInterval(interval)
    }
  }, [isOpen, env])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [logs])

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    if (isOpen) {
      window.addEventListener('keydown', handleEscape)
      return () => window.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen, onClose])

  const getLogColor = (type) => {
    switch (type) {
      case 'ERROR':
        return 'text-red-400'
      case 'WARN':
        return 'text-yellow-400'
      case 'DEBUG':
        return 'text-slate-400'
      default:
        return 'text-green-400'
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={onClose}
          />
          
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: 'spring', duration: 0.3 }}
            className="relative w-full max-w-4xl max-h-[80vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="glass rounded-xl border border-slate-800 shadow-2xl h-full flex flex-col overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-slate-800 flex-shrink-0">
                <h2 className="text-xl font-semibold">
                  {env.toUpperCase()} Ortamı Canlı Logları
                </h2>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={onClose}
                  className="p-2 rounded-lg hover:bg-red-500/20 hover:text-red-400 text-slate-400 transition-colors border border-transparent hover:border-red-500/30"
                  aria-label="Kapat"
                >
                  <X size={22} />
                </motion.button>
              </div>

              {/* Log Content */}
              <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto bg-black p-6 font-mono text-sm"
                style={{ fontFamily: 'monospace' }}
              >
                {logs.map((log) => (
                  <div key={log.id} className="mb-1">
                    <span className="text-slate-500">{log.timestamp}</span>{' '}
                    <span className={getLogColor(log.type)}>[{log.type}]</span>{' '}
                    <span className="text-slate-200">{log.message}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
