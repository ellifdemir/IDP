import { motion } from 'framer-motion'
import { useParams, Link } from 'react-router-dom'
import { Users, MessageSquare, GitBranch, Activity, Github, Database, ExternalLink } from 'lucide-react'
import { useState, useMemo, useEffect } from 'react'
import { toast } from 'react-hot-toast'
import Breadcrumbs from '../components/Breadcrumbs'
import StatusIndicator from '../components/StatusIndicator'
import LogModal from '../components/LogModal'
import LoadingSpinner from '../components/LoadingSpinner'
import { getMetricsByEnv } from '../data/mockData'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts'

export default function ServiceDetail() {
  const { id: repoName } = useParams()
  const [activeEnv, setActiveEnv] = useState('prod')
  const [logModalOpen, setLogModalOpen] = useState(false)
  const [service, setService] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [provisioning, setProvisioning] = useState(false);

  const envs = ['dev', 'staging', 'prod']











  useEffect(() => {
    const fetchServiceDetails = async () => {
      try {
        setLoading(true)
        setError(null)
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
        const response = await fetch(`${API_URL}/api/services/${repoName}`)

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('Servis bulunamadı')
          }
          throw new Error('Servis detayları yüklenemedi')
        }

        const data = await response.json()
        setService(data)
      } catch (err) {
        console.error('Error fetching service details:', err)
        setError(err.message)
        toast.error('GitHub verileri çekilemedi!')
      } finally {
        setLoading(false)
      }
    }

    if (repoName) {
      fetchServiceDetails()
    }
  }, [repoName])




  const metrics = useMemo(() => {
    if (!service) return getMetricsByEnv(activeEnv)

    const hash = service.name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
    const baseRanges = {
      dev: { cpu: [10, 20], memory: [15, 25] },
      staging: { cpu: [30, 40], memory: [35, 45] },
      prod: { cpu: [60, 80], memory: [65, 80] },
    }

    const range = baseRanges[activeEnv] || baseRanges.prod
    const times = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00']

    return {
      cpu: times.map((time, i) => ({
        time,
        value: Math.floor((hash + i * 7) % (range.cpu[1] - range.cpu[0]) + range.cpu[0]),
      })),
      memory: times.map((time, i) => ({
        time,
        value: Math.floor((hash + i * 11) % (range.memory[1] - range.memory[0]) + range.memory[0]),
      })),
    }
  }, [activeEnv, service])

  const currentCpuUsage = metrics.cpu[metrics.cpu.length - 1]?.value || 0
  const currentMemoryUsage = metrics.memory[metrics.memory.length - 1]?.value || 0

  const formatDate = (dateString) => {
    if (!dateString) return 'Bilinmiyor'
    const date = new Date(dateString)
    return date.toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <div className="p-4 md:p-8 min-w-0">
        <LoadingSpinner text="Servis detayları yükleniyor..." />
      </div>
    )
  }

  if (error || !service) {
    return (
      <div className="p-4 md:p-8 min-w-0">
        <div className="text-center py-12">
          <div className="text-red-400 mb-4">⚠️ {error || 'Servis bulunamadı'}</div>
          <Link
            to="/catalog"
            className="inline-block px-4 py-2 rounded-lg bg-accent-blue/20 text-accent-blue border border-accent-blue/30 hover:bg-accent-blue/30 transition-colors"
          >
            Kataloga Dön
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-8 min-w-0">
      <Breadcrumbs items={[
        { label: 'Katalog', path: '/catalog' },
        { label: service.name }
      ]} />

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <Github className="text-slate-400" size={24} />
              <h1 className="text-3xl font-bold">{service.name}</h1>
            </div>
            {service.description && (
              <p className="text-slate-400 mb-3">{service.description}</p>
            )}
            <div className="flex items-center gap-4 flex-wrap">
              <StatusIndicator status={service.status || 'healthy'} />
              <span className="text-slate-400">Branch: {service.defaultBranch || 'main'}</span>
              {service.language && (
                <span className="text-slate-400">• {service.language}</span>
              )}
              {service.stars > 0 && (
                <span className="text-slate-400">• ⭐ {service.stars}</span>
              )}
            </div>
          </div>
          {service.url && (
            <a
              href={service.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-4 px-4 py-2 rounded-lg bg-slate-800/30 text-slate-200 border border-slate-800 hover:bg-slate-800/50 hover:border-accent-blue/30 transition-all flex items-center gap-2"
            >
              <ExternalLink size={16} />
              GitHub'da Aç
            </a>
          )}
        </div>
      </motion.div>

      {/* Environment Switcher */}
      <div className="mb-6 flex gap-2">
        {envs.map((env) => (
          <motion.button
            key={env}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveEnv(env)}
            layoutId="env-switcher"
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${activeEnv === env
              ? 'bg-accent-blue/20 text-accent-blue border border-accent-blue/30 neon-glow'
              : 'bg-slate-800/30 text-slate-400 border border-slate-800 hover:border-slate-700'
              }`}
          >
            {env.toUpperCase()}
          </motion.button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Metrics */}
        <motion.div
          key={activeEnv}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="lg:col-span-2 glass rounded-xl p-6 border border-slate-800"
        >
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Activity className="text-accent-blue" size={20} />
            Kubernetes Metrikleri
          </h2>

          <div className="space-y-6">
            {/* CPU Usage */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-slate-400">CPU Kullanımı</span>
                <span className="text-sm font-semibold text-accent-blue">{currentCpuUsage}%</span>
              </div>
              <div className="h-32 min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={metrics.cpu}>
                    <defs>
                      <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="#3b82f6"
                      fillOpacity={1}
                      fill="url(#colorCpu)"
                      strokeWidth={2}
                    />
                    <XAxis dataKey="time" stroke="#475569" />
                    <YAxis stroke="#475569" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        border: '1px solid #1e293b',
                        borderRadius: '8px'
                      }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Memory Usage */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-slate-400">Bellek Kullanımı</span>
                <span className="text-sm font-semibold text-accent-green">{currentMemoryUsage}%</span>
              </div>
              <div className="h-32 min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={metrics.memory}>
                    <defs>
                      <linearGradient id="colorMemory" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="#10b981"
                      fillOpacity={1}
                      fill="url(#colorMemory)"
                      strokeWidth={2}
                    />
                    <XAxis dataKey="time" stroke="#475569" />
                    <YAxis stroke="#475569" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        border: '1px solid #1e293b',
                        borderRadius: '8px'
                      }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Service Info */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass rounded-xl p-6 border border-slate-800"
        >
          <h2 className="text-lg font-semibold mb-4">Servis Bilgileri</h2>

          <div className="space-y-4">
            <div>
              <div className="flex items-center gap-2 text-slate-400 mb-2">
                <Users size={16} />
                <span className="text-sm">Servis Sahibi</span>
              </div>
              <p className="text-slate-200 font-medium">
                {service.catalogInfo?.owner || service.owner}
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 text-slate-400 mb-2">
                <GitBranch size={16} />
                <span className="text-sm">Varsayılan Branch</span>
              </div>
              <div className="flex items-center gap-2">
                <StatusIndicator status={service.status || 'healthy'} />
                <span className="text-slate-200">{service.defaultBranch || 'main'}</span>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 text-slate-400 mb-2">
                <Activity size={16} />
                <span className="text-sm">Son Güncelleme</span>
              </div>
              <p className="text-slate-200 text-sm">{formatDate(service.updatedAt)}</p>
            </div>

            {service.url && (
              <div>
                <div className="flex items-center gap-2 text-slate-400 mb-2">
                  <Github size={16} />
                  <span className="text-sm">GitHub Repository</span>
                </div>
                <a
                  href={service.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent-blue hover:underline text-sm flex items-center gap-1"
                >
                  {service.url}
                  <ExternalLink size={14} />
                </a>
              </div>
            )}

            <div className="pt-4 border-t border-slate-800">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setLogModalOpen(true)}
                className="w-full py-2 rounded-lg bg-accent-blue/20 text-accent-blue border border-accent-blue/30 hover:bg-accent-blue/30 transition-colors font-medium"
              >
                Logları Görüntüle
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
      {service && (
        <LogModal
          isOpen={logModalOpen}
          onClose={() => setLogModalOpen(false)}
          env={activeEnv}
          repoName={service.name || repoName} // service.name her zaman daha garantidir
        />
      )}
    </div>
  )
}
