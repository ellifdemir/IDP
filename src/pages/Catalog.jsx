import { motion } from 'framer-motion'
import { Search, Github } from 'lucide-react'
import { useState, useEffect } from 'react'
import { toast } from 'react-hot-toast'
import { Link } from 'react-router-dom'
import Breadcrumbs from '../components/Breadcrumbs'
import StatusIndicator from '../components/StatusIndicator'

const SkeletonCard = () => (
  <div className="glass rounded-xl p-6 border border-slate-800 h-full">
    <div className="flex items-start justify-between mb-4">
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-4 h-4 rounded-full bg-slate-800 animate-pulse" />
          <div className="h-6 w-32 bg-slate-800 rounded animate-pulse" />
        </div>
        <div className="space-y-2 mb-4">
          <div className="h-4 w-full bg-slate-800 rounded animate-pulse" />
          <div className="h-4 w-2/3 bg-slate-800 rounded animate-pulse" />
        </div>
        <div className="flex gap-2">
          <div className="h-4 w-16 bg-slate-800 rounded animate-pulse" />
          <div className="h-4 w-12 bg-slate-800 rounded animate-pulse" />
        </div>
      </div>
      <div className="w-3 h-3 rounded-full bg-slate-800 animate-pulse" />
    </div>
    <div className="pt-4 border-t border-slate-800 space-y-2">
      <div className="flex justify-between">
        <div className="h-4 w-12 bg-slate-800 rounded animate-pulse" />
        <div className="h-4 w-20 bg-slate-800 rounded animate-pulse" />
      </div>
      <div className="flex justify-between">
        <div className="h-4 w-20 bg-slate-800 rounded animate-pulse" />
        <div className="h-4 w-24 bg-slate-800 rounded animate-pulse" />
      </div>
    </div>
  </div>
)

export default function Catalog() {
  const [searchQuery, setSearchQuery] = useState('')
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true)
        setError(null)
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
        const response = await fetch(`${API_URL}/api/portal-data`)
        
        if (!response.ok) {
          throw new Error('Servisler yüklenemedi')
        }

        const data = await response.json()
        setServices(data.services || [])
      } catch (err) {
        console.error('Error fetching services:', err)
        setError(err.message)
        toast.error('GitHub verileri çekilemedi!')
      } finally {
        setLoading(false)
      }
    }

    fetchServices()
  }, [])

  const filteredServices = services.filter(service =>
    service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (service.description && service.description.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  const getStatusFromRepo = (repo) => {
    // Basit bir status belirleme mantığı
    // Gerçek uygulamada health check yapılabilir
    const lastUpdate = repo.updated_at || repo.updatedAt
    const daysSinceUpdate = Math.floor(
      (new Date() - new Date(lastUpdate)) / (1000 * 60 * 60 * 24)
    )
    
    if (daysSinceUpdate < 7) return 'healthy'
    if (daysSinceUpdate < 30) return 'degraded'
    return 'down'
  }

  const formatDate = (dateString) => {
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

  return (
    <div className="p-4 md:p-8 min-w-0">
      <Breadcrumbs items={[{ label: 'Katalog' }]} />
      
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold mb-2">Servis Kataloğu</h1>
        <p className="text-slate-400">Tüm servisleri görüntüleyin ve yönetin</p>
      </motion.div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input
            type="text"
            placeholder="Servis ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 glass rounded-xl border border-slate-800 focus:border-accent-blue focus:outline-none focus:ring-2 focus:ring-accent-blue/20"
          />
        </div>
      </div>

      {/* Services Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : error ? (
        <div className="text-center py-12">
          <div className="text-red-400 mb-4">⚠️ {error}</div>
          <p className="text-slate-400 mb-4">Backend sunucusuna bağlanılamadı.</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 rounded-lg bg-accent-blue/20 text-accent-blue border border-accent-blue/30 hover:bg-accent-blue/30 transition-colors"
          >
            Tekrar Dene
          </button>
        </div>
      ) : filteredServices.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-slate-400 mb-4">
            {searchQuery ? 'Arama sonucu bulunamadı' : 'Henüz servis bulunmuyor'}
          </p>
          {!searchQuery && (
            <Link
              to="/templates"
              className="inline-block px-4 py-2 rounded-lg bg-accent-blue/20 text-accent-blue border border-accent-blue/30 hover:bg-accent-blue/30 transition-colors"
            >
              İlk Servisi Oluştur
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service, index) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Link to={`/service/${service.name}`}>
                <div className="glass rounded-xl p-6 border border-slate-800 hover:border-accent-blue/50 hover:neon-glow transition-all cursor-pointer group h-full">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Github className="text-slate-400" size={16} />
                        <h3 className="text-lg font-semibold group-hover:text-accent-blue transition-colors">
                          {service.name}
                        </h3>
                      </div>
                      {service.description && (
                        <p className="text-sm text-slate-400 mb-2 line-clamp-2">
                          {service.description}
                        </p>
                      )}
                      <div className="flex items-center gap-3 text-xs text-slate-500">
                        <span>{service.language}</span>
                        {(service.stars || service.stargazers_count) > 0 && <span>⭐ {service.stars || service.stargazers_count}</span>}
                      </div>
                    </div>
                    <StatusIndicator status={getStatusFromRepo(service)} />
                  </div>
                  <div className="space-y-2 text-sm pt-4 border-t border-slate-800">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Sahip</span>
                      <span className="text-slate-200">{service.owner?.login || service.owner}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Son Güncelleme</span>
                      <span className="text-slate-200">{formatDate(service.updated_at || service.updatedAt)}</span>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
