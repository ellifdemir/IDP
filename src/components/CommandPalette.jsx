import { motion, AnimatePresence } from 'framer-motion'
import { Command } from 'cmdk'
import { Search, Package, FileCode, BookOpen, Activity, LayoutDashboard, Shield, DollarSign } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { services } from '../data/mockData'

const commands = [
  { id: 'dashboard', label: 'Kontrol Paneline Git', icon: LayoutDashboard, path: '/', category: 'Navigasyon' },
  { id: 'catalog', label: 'Kataloğu Görüntüle', icon: Package, path: '/catalog', category: 'Navigasyon' },
  { id: 'templates', label: 'Şablondan Oluştur', icon: FileCode, path: '/templates', category: 'Navigasyon' },
  { id: 'monitoring', label: 'İzleme', icon: Activity, path: '/monitoring', category: 'Navigasyon' },
  { id: 'security', label: 'Güvenlik', icon: Shield, path: '/security', category: 'Navigasyon' },
  { id: 'docs', label: 'Dökümanlar', icon: BookOpen, path: '/docs', category: 'Navigasyon' },
  { id: 'finops', label: 'FinOps', icon: DollarSign, path: '/finops', category: 'Navigasyon' },
]

export default function CommandPalette({ open, onOpenChange }) {
  const navigate = useNavigate()
  
  const allCommands = [
    ...commands,
    ...services.map(service => ({
      id: service.id,
      label: service.name,
      icon: Package,
      path: `/service/${service.id}`,
      category: 'Servisler',
    })),
  ]

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={() => onOpenChange(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            className="fixed top-1/4 left-1/2 -translate-x-1/2 w-full max-w-2xl z-50"
          >
            <Command className="glass rounded-2xl border border-slate-800 shadow-2xl overflow-hidden bg-slate-900/95">
              <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-800">
                <Search className="text-slate-400" size={20} />
                <Command.Input
                  placeholder="Servisler, dökümanlar, işlemler ara..."
                  className="flex-1 bg-transparent outline-none text-slate-100 placeholder:text-slate-500"
                  autoFocus
                />
                <kbd className="px-2 py-1 text-xs bg-slate-800 rounded">ESC</kbd>
              </div>
              <Command.List className="max-h-96 overflow-auto p-2">
                <Command.Empty className="px-4 py-8 text-center text-slate-500">
                  Sonuç bulunamadı.
                </Command.Empty>
                <Command.Group heading="Navigasyon">
                  {commands.map((cmd) => {
                    const Icon = cmd.icon
                    return (
                      <Command.Item
                        key={cmd.id}
                        value={cmd.label}
                        onSelect={() => {
                          navigate(cmd.path)
                          onOpenChange(false)
                        }}
                        className="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer hover:bg-slate-800/50 data-[selected]:bg-accent-blue/20 data-[selected]:text-accent-blue"
                      >
                        <Icon size={18} />
                        <span>{cmd.label}</span>
                      </Command.Item>
                    )
                  })}
                </Command.Group>
                <Command.Group heading="Servisler">
                  {services.map((service) => (
                    <Command.Item
                      key={service.id}
                      value={service.name}
                      onSelect={() => {
                        navigate(`/service/${service.id}`)
                        onOpenChange(false)
                      }}
                      className="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer hover:bg-slate-800/50 data-[selected]:bg-accent-blue/20 data-[selected]:text-accent-blue"
                    >
                      <Package size={18} />
                      <span>{service.name}</span>
                    </Command.Item>
                  ))}
                </Command.Group>
              </Command.List>
            </Command>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
