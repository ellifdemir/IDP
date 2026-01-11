import { motion } from 'framer-motion'
import { Activity, GitBranch, Plus, Database, Wrench, TrendingUp, ShieldAlert } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { toast } from 'react-hot-toast'
import StatusIndicator from '../components/StatusIndicator'
import TechRadar from '../components/TechRadar'
import LoadingSpinner from '../components/LoadingSpinner'
import { pipelines, costData } from '../data/mockData'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useToast } from '../hooks/useToast'
import Toast from '../components/Toast'

const ACTIONS_CONFIG = [
  {
    label: 'Yeni Mikroservis',
    icon: Plus,
    path: '/templates',
    color: 'accent-blue',
  },
  {
    label: 'Veritabanı İste',
    icon: Database,
    path: '/templates',
    action: 'database',
    color: 'accent-green',
  },
  {
    label: 'Acil Düzeltme',
    icon: Wrench,
    action: 'hotfix',
    color: 'yellow-500',
  },
]

const Skeleton = ({ className }) => (
  <div className={`animate-pulse bg-slate-800/50 rounded ${className}`} />
)

export default function Dashboard() {
  const navigate = useNavigate()
  const { toasts, removeToast, warning, info } = useToast()
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [recentPipelines, setRecentPipelines] = useState([])
  const [stats, setStats] = useState({ cost: 0, vulnerabilities: 0 })

  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true)
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
        // Use the new portal-data endpoint
        const response = await fetch(`${API_URL}/api/portal-data`)
        
        if (response.ok) {
          const data = await response.json()
          const fetchedServices = data.services || []
          setServices(fetchedServices)

          // Generate recent pipelines from services
          const servicePipelines = (data.pipelines || []).map((p, index) => ({
              id: index + 1,
              service: p.name,
              status: p.status === 'Başarılı' ? 'success' : 'failed',
              branch: 'main',
              commit: 'latest',
              time: formatTimeAgo(p.time),
          }))
          setRecentPipelines(servicePipelines)

          // Calculate Stats
          // Backend sends pre-calculated stats
          setStats(data.stats || { cost: 0, vulnerabilities: 0 })
        }
      } catch (err) {
        console.error('Error fetching services:', err)
        // Fallback to mock data
        toast.error('GitHub verileri çekilemedi!')
        setRecentPipelines(pipelines)
      } finally {
        setLoading(false)
      }
    }

    fetchServices()
  }, [])

  const formatTimeAgo = (dateString) => {
    if (!dateString) return 'Bilinmiyor'
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now - date
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Az önce'
    if (diffMins < 60) return `${diffMins} dk önce`
    if (diffHours < 24) return `${diffHours} saat önce`
    if (diffDays < 7) return `${diffDays} gün önce`
    return date.toLocaleDateString('tr-TR')
  }

  const getStatusFromRepo = (repo) => {
    const daysSinceUpdate = Math.floor(
      (new Date() - new Date(repo.updatedAt)) / (1000 * 60 * 60 * 24)
    )
    
    if (daysSinceUpdate < 7) return 'healthy'
    if (daysSinceUpdate < 30) return 'degraded'
    return 'down'
  }

  const healthyCount = services.filter(s => getStatusFromRepo(s) === 'healthy').length
  const totalCount = services.length

  const handleAction = (action) => {
    if (action.path) {
      navigate(action.path)
    } else if (action.action === 'hotfix') {
      warning('Acil düzeltme modülü yakında aktif edilecek')
    } else if (action.action === 'database') {
      navigate('/templates')
      setTimeout(() => {
        info('Veritabanı şablonları sayfasına yönlendirildiniz')
      }, 500)
    }
  }

  return (
    <div className="p-4 md:p-8 min-w-0">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold mb-2">Kontrol Paneli</h1>
        <p className="text-slate-400">Geliştirme altyapınızın genel bakışı</p>
      </motion.div>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6 min-w-0">
        {/* Service Health Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2 glass rounded-xl p-6 border border-slate-800"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Activity className="text-accent-blue" size={20} />
              Servis & Güvenlik Durumu
            </h2>
            {loading ? (
              <div className="w-4 h-4 border-2 border-accent-blue border-t-transparent rounded-full animate-spin" />
            ) : (
              <StatusIndicator status={healthyCount === totalCount && totalCount > 0 ? 'healthy' : 'degraded'} />
            )}
          </div>
          <div className="flex items-end gap-4">
            <div className="flex-1">
              {loading ? (
                <div className="space-y-2">
                  <Skeleton className="h-10 w-24" />
                  <Skeleton className="h-4 w-32" />
                </div>
              ) : (
                <>
                  <div className="text-4xl font-bold text-accent-green mb-2">
                    {stats.healthyServices}/{stats.totalServices}
                  </div>
                  <p className="text-slate-400 text-sm mb-1">Çalışan servisler</p>
                  {stats.activeAlerts > 0 && (
                    <div className="flex items-center gap-2 text-yellow-500 text-xs mt-2 bg-yellow-500/10 p-2 rounded-lg inline-flex">
                      <ShieldAlert size={14} />
                      <span>{stats.activeAlerts} Güvenlik Açığı Tespit Edildi</span>
                    </div>
                  )}
                </>
              )}
            </div>
            <div className="relative">
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-20 h-20 rounded-full bg-accent-green/20 flex items-center justify-center"
              >
                <Activity className="text-accent-green" size={40} />
              </motion.div>
              <motion.div
                animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 rounded-full bg-accent-green/20"
              />
            </div>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-xl p-6 border border-slate-800"
        >
          <h2 className="text-lg font-semibold mb-4">Hızlı İşlemler</h2>
          <div className="space-y-3">
            {ACTIONS_CONFIG.map((action) => {
              const Icon = action.icon
              const colorClasses = {
                'accent-blue': 'hover:bg-accent-blue/20 hover:border-accent-blue/30 text-accent-blue',
                'accent-green': 'hover:bg-accent-green/20 hover:border-accent-green/30 text-accent-green',
                'yellow-500': 'hover:bg-yellow-500/20 hover:border-yellow-500/30 text-yellow-500',
              }
              const colorClass = colorClasses[action.color] || colorClasses['accent-blue']
              return (
                <motion.button
                  key={action.label}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleAction(action)}
                  className={`w-full flex items-center gap-3 p-3 rounded-lg bg-slate-800/30 ${colorClass} border border-slate-800 transition-all group`}
                >
                  <Icon className="group-hover:scale-110 transition-transform" size={18} />
                  <span className="text-sm font-medium">{action.label}</span>
                </motion.button>
              )
            })}
          </div>
        </motion.div>

        {/* Infrastructure Costs */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="glass rounded-xl p-6 border border-slate-800"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <TrendingUp className="text-accent-green" size={20} />
              Aylık Maliyetler
            </h2>
          </div>
          {loading ? (
            <div className="space-y-2 mb-4">
              <Skeleton className="h-8 w-32" />
              <Skeleton className="h-4 w-24" />
            </div>
          ) : (
            <>
              <div className="text-3xl font-bold mb-2">${stats.totalCost}</div>
              <p className="text-slate-400 text-xs mb-4">Repo başına $450 baz alınmıştır</p>
            </>
          )}
          <div className="h-24 min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={costData}>
                <Line 
                  type="monotone" 
                  dataKey="cost" 
                  stroke="#10b981" 
                  strokeWidth={2}
                  dot={false}
                />
                <Tooltip
                  contentStyle={{ 
                    backgroundColor: '#0f172a', 
                    border: '1px solid #1e293b',
                    borderRadius: '8px'
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 min-w-0">
        {/* Recent Pipelines */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass rounded-xl p-6 border border-slate-800"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <GitBranch className="text-accent-blue" size={20} />
              Son Pipeline'lar
            </h2>
          </div>
          <div className="space-y-3">
            {loading ? (
              [...Array(3)].map((_, i) => (
                <div key={i} className="flex items-center gap-4 p-4 rounded-lg border border-slate-800/50">
                  <Skeleton className="w-2 h-2 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
              ))
            ) : recentPipelines.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-sm">
                Henüz pipeline bulunmuyor
              </div>
            ) : (
              recentPipelines.map((pipeline) => (
              <motion.div
                key={pipeline.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center justify-between p-4 rounded-lg bg-slate-800/30 border border-slate-800 hover:border-slate-700 transition-colors"
              >
                <div className="flex items-center gap-4 flex-1">
                  <div className={`w-2 h-2 rounded-full ${
                    pipeline.status === 'success' ? 'bg-accent-green' :
                    pipeline.status === 'failed' ? 'bg-red-500' :
                    'bg-yellow-500 animate-pulse'
                  }`} />
                  <div className="flex-1">
                    <div className="font-medium">{pipeline.service}</div>
                    <div className="text-sm text-slate-400">
                      {pipeline.branch} • {pipeline.commit} • {pipeline.time}
                    </div>
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                  pipeline.status === 'success' ? 'bg-accent-green/20 text-accent-green' :
                  pipeline.status === 'failed' ? 'bg-red-500/20 text-red-500' :
                  'bg-yellow-500/20 text-yellow-500'
                }`}>
                  {pipeline.status === 'success' ? 'Başarılı' : pipeline.status === 'failed' ? 'Başarısız' : 'Çalışıyor'}
                </div>
              </motion.div>
              ))
            )}
          </div>
        </motion.div>

        {/* Tech Radar */}
        <TechRadar />
      </div>
      <Toast toasts={toasts} onRemove={removeToast} />
    </div>
  )
}
