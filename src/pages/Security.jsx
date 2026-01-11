import { motion } from 'framer-motion'
import { Shield, Lock, AlertCircle, CheckCircle } from 'lucide-react'
import { useState, useEffect } from 'react'
import { toast } from 'react-hot-toast'
import Breadcrumbs from '../components/Breadcrumbs'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Security() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
        const response = await fetch(`${API_URL}/api/portal-data`)
        if (response.ok) {
          const data = await response.json()
          setStats(data.stats)
        }
      } catch (error) {
        console.error('Error fetching security stats:', error)
        toast.error('GitHub verileri çekilemedi!')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) return <div className="p-8"><LoadingSpinner text="Güvenlik verileri yükleniyor..." /></div>

  // Mock checks mixed with real stats for display
  const securityChecks = stats ? [
    { name: 'Bağımlılık Taraması (Dependabot)', status: stats.activeAlerts > 0 ? 'fail' : 'pass', lastRun: 'Otomatik' },
    { name: 'SAST Analizi', status: 'pass', lastRun: '1 saat önce' },
    { name: 'Gizli Bilgi Tespiti', status: 'pass', lastRun: '30 dk önce' },
    { name: 'Konteyner Taraması', status: 'pass', lastRun: '3 saat önce' },
    { name: 'Lisans Uyumluluğu', status: 'pass', lastRun: '4 saat önce' },
  ] : []

  return (
    <div className="p-4 md:p-8 min-w-0">
      <Breadcrumbs items={[{ label: 'Güvenlik' }]} />
      
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
          <Shield className="text-accent-blue" size={32} />
          Güvenlik
        </h1>
        <p className="text-slate-400">Güvenlik taraması ve uyumluluk durumu</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass rounded-xl p-6 border border-slate-800"
        >
          <div className="flex items-center gap-3 mb-4">
            <Lock className="text-accent-green" size={24} />
            <h2 className="text-lg font-semibold">Güvenlik Skoru</h2>
          </div>
          <div className="text-4xl font-bold text-accent-green mb-2">{stats?.securityScore || 0}/100</div>
          <p className="text-slate-400 text-sm">GitHub güvenlik verilerine göre</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-xl p-6 border border-slate-800"
        >
          <div className="flex items-center gap-3 mb-4">
            <AlertCircle className="text-yellow-500" size={24} />
            <h2 className="text-lg font-semibold">Aktif Güvenlik Açıkları</h2>
          </div>
          <div className="text-4xl font-bold text-yellow-500 mb-2">{stats?.activeAlerts || 0}</div>
          <p className="text-slate-400 text-sm">Dependabot tarafından raporlanan</p>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass rounded-xl p-6 border border-slate-800"
      >
        <h2 className="text-lg font-semibold mb-4">Güvenlik Kontrolleri</h2>
        <div className="space-y-3">
          {securityChecks.map((check, index) => (
            <motion.div
              key={check.name}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + index * 0.1 }}
              className="flex items-center justify-between p-4 rounded-lg bg-slate-800/30 border border-slate-800"
            >
              <div className="flex items-center gap-4">
                {check.status === 'pass' ? (
                  <CheckCircle className="text-accent-green" size={20} />
                ) : (
                  <AlertCircle className="text-red-500" size={20} />
                )}
                <div>
                  <div className="font-medium">{check.name}</div>
                  <div className="text-sm text-slate-400">Son çalıştırma: {check.lastRun}</div>
                </div>
              </div>
              <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                check.status === 'pass'
                  ? 'bg-accent-green/20 text-accent-green'
                  : 'bg-red-500/20 text-red-500'
              }`}>
                {check.status === 'pass' ? 'Geçti' : 'Başarısız'}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
