import { motion } from 'framer-motion'
import { DollarSign, TrendingUp, TrendingDown, PieChart } from 'lucide-react'
import { useState, useEffect } from 'react'
import { toast } from 'react-hot-toast'
import Breadcrumbs from '../components/Breadcrumbs'
import LoadingSpinner from '../components/LoadingSpinner'
import { PieChart as RechartsPieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'

export default function FinOps() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
        const response = await fetch(`${API_URL}/api/portal-data`)
        if (response.ok) {
          const result = await response.json()
          setData(result)
        }
      } catch (error) {
        console.error('Error fetching finops data:', error)
        toast.error('GitHub verileri çekilemedi!')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) return <div className="p-8"><LoadingSpinner text="Maliyet verileri hesaplanıyor..." /></div>

  const COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#64748b', '#ef4444']
  
  // Calculate cost distribution based on repo size (simulated logic)
  const costByService = data?.services?.slice(0, 6).map((service, index) => ({
    name: service.name,
    value: service.size || 100, // Use repo size as a proxy for cost
    color: COLORS[index % COLORS.length]
  })) || []

  const totalCost = data?.stats?.totalCost || 0
  const previousMonthCost = parseFloat(totalCost.replace(/,/g, '')) * 0.95 // Simulated previous month

  return (
    <div className="p-4 md:p-8 min-w-0">
      <Breadcrumbs items={[{ label: 'FinOps' }]} />
      
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
          <DollarSign className="text-accent-green" size={32} />
          FinOps
        </h1>
        <p className="text-slate-400">Altyapı maliyet yönetimi ve optimizasyonu</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass rounded-xl p-6 border border-slate-800"
        >
          <div className="flex items-center justify-between mb-4">
            <DollarSign className="text-accent-green" size={24} />
            <TrendingUp className="text-accent-green" size={20} />
          </div>
          <div className="text-3xl font-bold mb-1">${totalCost}</div>
          <p className="text-slate-400 text-sm">Bu Ay</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-xl p-6 border border-slate-800"
        >
          <div className="flex items-center justify-between mb-4">
            <TrendingUp className="text-yellow-500" size={24} />
          </div>
          <div className="text-3xl font-bold mb-1">+5.2%</div>
          <p className="text-slate-400 text-sm">Geçen Ay: ${(previousMonthCost).toLocaleString()}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-xl p-6 border border-slate-800"
        >
          <div className="flex items-center justify-between mb-4">
            <TrendingDown className="text-accent-blue" size={24} />
          </div>
          <div className="text-3xl font-bold mb-1">$1.2k</div>
          <p className="text-slate-400 text-sm">Tahmini Tasarruf</p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="glass rounded-xl p-6 border border-slate-800"
        >
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <PieChart className="text-accent-blue" size={20} />
            Servise Göre Maliyet
          </h2>
          <div className="h-64 min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsPieChart>
                <Pie
                  data={costByService}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {costByService.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ 
                    backgroundColor: '#0f172a', 
                    border: '1px solid #1e293b',
                    borderRadius: '8px'
                  }}
                />
              </RechartsPieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="glass rounded-xl p-6 border border-slate-800"
        >
          <h2 className="text-lg font-semibold mb-4">En Yüksek Maliyet Kaynakları</h2>
          <div className="space-y-4">
            {costByService.slice(0, 5).map((service, index) => (
              <div key={service.name} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-4 h-4 rounded"
                    style={{ backgroundColor: service.color }}
                  />
                  <span className="text-sm font-medium">{service.name}</span>
                </div>
                <span className="text-sm font-semibold">Size: {service.value}KB</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
