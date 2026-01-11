import { motion } from 'framer-motion'
import { techRadar } from '../data/mockData'

const quadrants = [
  { name: 'Languages & Frameworks', x: 0, y: 0 },
  { name: 'Tools', x: 1, y: 0 },
  { name: 'Platforms', x: 0, y: 1 },
  { name: 'Techniques', x: 1, y: 1 },
]

const rings = {
  adopt: { label: 'Benimse', color: '#10b981', radius: 60 },
  trial: { label: 'Dene', color: '#3b82f6', radius: 100 },
  assess: { label: 'Değerlendir', color: '#f59e0b', radius: 140 },
  hold: { label: 'Beklet', color: '#ef4444', radius: 180 },
}

export default function TechRadar() {
  const getPosition = (item) => {
    const quadrant = quadrants[Math.floor(Math.random() * 4)]
    const ring = rings[item.ring]
    const angle = Math.random() * Math.PI / 2
    const distance = ring.radius * (0.3 + Math.random() * 0.4)
    
    return {
      x: 200 + (quadrant.x === 0 ? -1 : 1) * Math.cos(angle) * distance,
      y: 200 + (quadrant.y === 0 ? -1 : 1) * Math.sin(angle) * distance,
      color: ring.color,
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass rounded-xl p-6 border border-slate-800"
    >
      <h2 className="text-lg font-semibold mb-6">Teknoloji Radarı</h2>
      
      <div className="relative w-full h-96">
        <svg viewBox="0 0 400 400" className="w-full h-full">
          {/* Grid lines */}
          <line x1="200" y1="0" x2="200" y2="400" stroke="#1e293b" strokeWidth="1" />
          <line x1="0" y1="200" x2="400" y2="200" stroke="#1e293b" strokeWidth="1" />
          
          {/* Rings */}
          {Object.entries(rings).map(([key, ring]) => (
            <circle
              key={key}
              cx="200"
              cy="200"
              r={ring.radius}
              fill="none"
              stroke={ring.color}
              strokeWidth="2"
              strokeDasharray="5,5"
              opacity="0.3"
            />
          ))}
          
          {/* Tech items */}
          {techRadar.map((item, index) => {
            const pos = getPosition(item)
            return (
              <g key={item.name}>
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r="8"
                  fill={pos.color}
                  className="cursor-pointer hover:r-10 transition-all"
                />
                <text
                  x={pos.x}
                  y={pos.y - 12}
                  textAnchor="middle"
                  fill="#e2e8f0"
                  fontSize="12"
                  className="pointer-events-none"
                >
                  {item.name}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      {/* Legend */}
      <div className="mt-6 flex flex-wrap gap-4 justify-center">
        {Object.entries(rings).map(([key, ring]) => (
          <div key={key} className="flex items-center gap-2">
            <div 
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: ring.color }}
            />
            <span className="text-sm text-slate-400">{ring.label}</span>
          </div>
        ))}
      </div>
    </motion.div>
  )
}
