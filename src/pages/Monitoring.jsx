import { motion } from 'framer-motion'
import { Activity, AlertTriangle, TrendingUp, Server, Cpu, HardDrive } from 'lucide-react'
import { useState, useEffect } from 'react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { toast } from 'react-hot-toast'
import Breadcrumbs from '../components/Breadcrumbs'
import StatusIndicator from '../components/StatusIndicator'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Monitoring() {
  const [services, setServices] = useState([])
  const [selectedService, setSelectedService] = useState(null)
  const [metrics, setMetrics] = useState([])
  const [k8sNodes, setK8sNodes] = useState([])
  const [loading, setLoading] = useState(true)
  const [metricsLoading, setMetricsLoading] = useState(false)

  // 1. Servis Listesini Çek
  useEffect(() => {
    const fetchServices = async () => {
      try {
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
        
        const response = await fetch(`${API_URL}/api/portal-data`)
        if (response.ok) {
          const data = await response.json()
          setServices(data.services || [])
          
          if (data.services && data.services.length > 0) {
            setSelectedService(data.services[0])
          }
        }
      } catch (error) {
        console.error('Error fetching services:', error)
        toast.error('GitHub verileri çekilemedi!')
      } finally {
        setLoading(false)
      }
    }
    fetchServices()
  }, [])

  // 2. Kubernetes Durumunu Çek
  useEffect(() => {
    const fetchK8sStatus = async () => {
      try {
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
        const response = await fetch(`${API_URL}/api/k8s/status`)
        if (response.ok) {
          const data = await response.json()
          setK8sNodes(data.nodes || [])
        }
      } catch (error) {
        console.error('Error fetching k8s status:', error)
      }
    }
    fetchK8sStatus()
  }, [])

  // 2. Seçili Servis İçin Metrikleri Çek
  useEffect(() => {
  if (!selectedService) return;

  const fetchMetrics = async () => {
    // Sadece ilk yüklemede loading gösterelim, canlı güncellemelerde arayüz titremesin
    // setMetricsLoading(true) -> Bu satırı opsiyonel olarak yoruma alabilirsiniz.

    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
      const response = await fetch(`${API_URL}/api/metrics/${selectedService.name}`)
      
      if (response.ok) {
        const result = await response.json()
        
        if (result.data && result.data.length > 0) {
          // ESKİ VERİYİ KORU, YENİSİNİ ÜZERİNE EKLE
          setMetrics(prevMetrics => {
            // Yeni gelen tekil veri noktasını alıyoruz
            const newDataPoint = result.data[0];
            
            // Mevcut diziye yeni noktayı ekleyip, grafiğin taşmaması için son 20 veriyi tutuyoruz
            const updatedMetrics = [...prevMetrics, newDataPoint].slice(-20);
            return updatedMetrics;
          });
        }
      }
    } catch (error) {
      console.error('Error fetching metrics:', error)
      // toast.error('Metrik verileri çekilemedi!') // Her hatada kullanıcıyı darlamamak için kapatılabilir.
    } finally {
      setMetricsLoading(false)
    }
  }

  // Hemen bir kez çalıştır
  fetchMetrics()

  // PERİYODİK GÜNCELLEME: Her 5 saniyede bir yeni veri çek
  const interval = setInterval(fetchMetrics, 5000);

  // Temizlik: Servis değiştiğinde veya sayfa kapandığında sayacı durdur
  return () => clearInterval(interval);

}, [selectedService]); // selectedService her değiştiğinde sayaç sıfırlanır ve yeni servis için başlar.
    

    
  return (
    <div className="p-4 md:p-8 min-w-0">
      <Breadcrumbs items={[{ label: 'İzleme' }]} />
      
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold mb-2">İzleme</h1>
        <p className="text-slate-400">Gerçek zamanlı sistem sağlığı ve performans metrikleri</p>
      </motion.div>

      {/* Yerel Altyapı Durumu (Kubernetes) */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-xl p-6 border border-slate-800 mb-6"
      >
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <HardDrive className="text-accent-blue" size={20} />
          Yerel Altyapı Durumu
        </h2>
        
        {k8sNodes.length === 0 ? (
           <div className="text-slate-400 text-sm">Kubernetes kümesi bulunamadı veya erişilemiyor.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {k8sNodes.map((node) => (
              <div key={node.name} className="flex items-center justify-between p-4 rounded-lg bg-slate-800/30 border border-slate-800">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <Server className="text-slate-400" size={24} />
                    <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-[#0d1117] ${
                      node.status === 'Ready' ? 'bg-accent-green animate-pulse' : 'bg-red-500 animate-pulse'
                    }`} />
                  </div>
                  <div>
                    <div className="font-medium flex items-center gap-2">
                      {node.name}
                      <span className="text-xs px-2 py-0.5 rounded-full bg-accent-blue/20 text-accent-blue border border-accent-blue/30">
                        Kind Cluster
                      </span>
                    </div>
                    <div className="text-sm text-slate-400">
                      {node.version} • {node.roles.join(', ')}
                    </div>
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                  node.status === 'Ready' 
                    ? 'bg-accent-green/20 text-accent-green' 
                    : 'bg-red-500/20 text-red-500'
                }`}>
                  {node.status === 'Ready' ? 'Sağlıklı' : 'Hatalı'}
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass rounded-xl p-6 border border-slate-800"
        >
          <div className="flex items-center justify-between mb-4">
            <Activity className="text-accent-blue" size={24} />
            <StatusIndicator status="healthy" />
          </div>
          <div className="text-3xl font-bold mb-1">98.7%</div>
          <p className="text-slate-400 text-sm">Çalışma Süresi (30 gün)</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-xl p-6 border border-slate-800"
        >
          <div className="flex items-center justify-between mb-4">
            <AlertTriangle className="text-yellow-500" size={24} />
            <StatusIndicator status="degraded" />
          </div>
          <div className="text-3xl font-bold mb-1">3</div>
          <p className="text-slate-400 text-sm">Aktif Uyarılar</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-xl p-6 border border-slate-800"
        >
          <div className="flex items-center justify-between mb-4">
            <TrendingUp className="text-accent-green" size={24} />
          </div>
          <div className="text-3xl font-bold mb-1">1.2s</div>
          <p className="text-slate-400 text-sm">Ortalama Yanıt Süresi</p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart Section */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2 glass rounded-xl p-6 border border-slate-800"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Activity className="text-accent-blue" size={20} />
              {selectedService ? `${selectedService.name} Metrikleri` : 'Servis Metrikleri'}
            </h2>
            {metricsLoading && <div className="text-xs text-slate-400 animate-pulse">Güncelleniyor...</div>}
          </div>

          <div className="h-[300px] w-full">
            {metricsLoading && metrics.length === 0 ? (
              <LoadingSpinner text="Grafik yükleniyor..." />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={metrics}>
                  <defs>
                    <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorRam" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="time" stroke="#475569" fontSize={12} />
                  <YAxis stroke="#475569" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                    itemStyle={{ fontSize: '12px' }}
                  />
                  <Area type="monotone" dataKey="cpu" name="CPU %" stroke="#3b82f6" fillOpacity={1} fill="url(#colorCpu)" />
                  <Area type="monotone" dataKey="ram" name="RAM %" stroke="#10b981" fillOpacity={1} fill="url(#colorRam)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>

        {/* Service List */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="glass rounded-xl p-6 border border-slate-800 flex flex-col h-[400px]"
        >
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Server className="text-slate-400" size={20} />
            Servis Listesi
          </h2>
          <div className="overflow-y-auto space-y-2 pr-2 scrollbar-thin scrollbar-thumb-slate-700">
            {loading ? (
              <LoadingSpinner />
            ) : (
              services.map((service) => (
                <div
                  key={service.id}
                  onClick={() => setSelectedService(service)}
                  className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${
                    selectedService?.id === service.id
                      ? 'bg-accent-blue/10 border-accent-blue/50'
                      : service.status === 'Bozuk'
                      ? 'bg-red-500/10 border-red-500/20 hover:border-red-500/40'
                      : 'bg-slate-800/30 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className="flex items-center gap-2 min-w-fit">
                      <StatusIndicator status={service.status === 'Sağlıklı' ? 'healthy' : 'degraded'} />
                      {service.latency && (
                        <span className="text-xs text-slate-500 font-mono">{service.latency}ms</span>
                      )}
                    </div>
                    <div className="truncate">
                      <div className={`font-medium truncate ${selectedService?.id === service.id ? 'text-accent-blue' : 'text-slate-200'}`}>
                        {service.name}
                      </div>
                      <div className="text-xs text-slate-500">{service.language || 'Unknown'}</div>
                    </div>
                  </div>
                  {selectedService?.id === service.id && <Activity size={16} className="text-accent-blue" />}
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
