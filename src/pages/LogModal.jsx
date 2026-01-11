import { motion, AnimatePresence } from 'framer-motion'
import { X, Terminal, CheckCircle, XCircle, Loader2, AlertCircle } from 'lucide-react'
import { useState, useEffect, useRef } from 'react'

export default function LogModal({ isOpen, onClose, repoName }) {
  const [logs, setLogs] = useState(null) 
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const terminalEndRef = useRef(null)

  // 1. CANLI AKIŞ
  useEffect(() => {
    let interval;
    
    if (isOpen && repoName) {
      setLoading(true)
      fetchLogs().finally(() => setLoading(false))

      interval = setInterval(fetchLogs, 5000) 
    }

    return () => {
      if (interval) clearInterval(interval) // Temizlik: Bellek sızıntısını önler
    }
  }, [isOpen, repoName])

  // 2. OTOMATİK KAYDIRMA
  useEffect(() => {
    if (logs) {
      scrollToBottom()
    }
  }, [logs])

  const scrollToBottom = () => {
    setTimeout(() => {
      terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, 100)
  }

  const fetchLogs = async () => {
    try {
      setError(null)
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
      const response = await fetch(`${API_URL}/api/logs/${repoName}`)
      
      if (!response.ok) {
        throw new Error('Kubernetes logları şu an alınamıyor. Pod hazırlanıyor olabilir.')
      }

      const data = await response.json()
      
      // 3. KRİTİK DÜZENLEME: Backend'den gelen string metni diziye çevir
      if (data.logs && typeof data.logs === 'string') {
        setLogs({
          ...data,
          logs: data.logs.split('\n').filter(line => line.trim() !== "") // Satırları ayır
        });
      } else {
        setLogs(data)
      }
    } catch (err) {
      console.error("Fetch error:", err)
      setError(err.message)
    }
  }

  const formatTime = (dateString) => {
    if (!dateString) return '--:--:--'
    return new Date(dateString).toLocaleTimeString('tr-TR', {
      hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit'
    })
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-4xl h-[80vh] bg-[#0d1117] rounded-xl border border-slate-800 shadow-2xl flex flex-col overflow-hidden font-mono"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900/50">
              <div className="flex items-center gap-3">
                <Terminal className="text-slate-400" size={20} />
                <span className="font-semibold text-slate-200">Pod Logs: {repoName}</span>
                <span className="text-xs px-2 py-0.5 rounded-full border bg-blue-500/10 text-blue-500 border-blue-500/20 animate-pulse">
                    Live Tracking
                </span>
              </div>
              <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* Terminal Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent bg-black/20">
              {loading && !logs ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-3">
                  <Loader2 className="animate-spin" size={32} />
                  <p>Kubernetes bağlantısı kuruluyor...</p>
                </div>
              ) : error ? (
                <div className="flex flex-col items-center justify-center h-full text-red-400 gap-3">
                  <AlertCircle size={32} />
                  <p>{error}</p>
                </div>
              ) : logs?.logs && logs.logs.length > 0 ? (
                /* GERÇEK VERİ GÖSTERİMİ */
                <div className="font-mono text-xs md:text-sm space-y-1">
                  {logs.logs.map((line, i) => (
                    <div key={i} className={`px-2 py-0.5 rounded break-all transition-colors hover:bg-white/5 ${
                      line.includes('ERROR') || line.includes('error') ? 'text-red-400 bg-red-400/5' : 
                      line.includes('WARN') || line.includes('warning') ? 'text-yellow-400' : 
                      line.includes('notice') ? 'text-blue-400' : 'text-slate-300'
                    }`}>
                      {line}
                    </div>
                  ))}
                </div>
              ) : (
                /* Alternatif Job/Step Görünümü */
                logs?.jobs?.map((job) => (
                  <div key={job.id} className="space-y-2">
                    <div className="text-accent-blue font-bold border-b border-slate-800 pb-1 mb-2">
                      🚀 Job: {job.name}
                    </div>
                    {job.steps.map((step, index) => (
                      <div key={index} className="flex items-start gap-3 text-sm group hover:bg-slate-800/30 p-1 rounded">
                        <span className="text-slate-500 min-w-[85px] font-mono text-xs pt-0.5">
                          {formatTime(step.started_at)}
                        </span>
                        <div className="flex items-center gap-2">
                          {step.conclusion === 'success' ? (
                            <CheckCircle size={14} className="text-green-500" />
                          ) : (
                            <XCircle size={14} className="text-red-500" />
                          )}
                        </div>
                        <span className="text-slate-300">{step.name}</span>
                      </div>
                    ))}
                  </div>
                ))
              )}
              <div ref={terminalEndRef} />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}