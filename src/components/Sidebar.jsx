import { motion } from 'framer-motion'
import { 
  LayoutDashboard, 
  Package, 
  FileCode, 
  Activity, 
  Shield, 
  BookOpen, 
  DollarSign,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import { NavLink } from 'react-router-dom'

const menuItems = [
  { icon: LayoutDashboard, label: 'Kontrol Paneli', path: '/' },
  { icon: Package, label: 'Katalog', path: '/catalog' },
  { icon: FileCode, label: 'Oluştur', path: '/templates' },
  { icon: Activity, label: 'İzleme', path: '/monitoring' },
  { icon: Shield, label: 'Güvenlik', path: '/security' },
  { icon: BookOpen, label: 'Dökümanlar', path: '/docs' },
  { icon: DollarSign, label: 'FinOps', path: '/finops' },
]

export default function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose }) {
  return (
    <>
      {/* Mobile Sidebar - Overlay Model */}
      <motion.aside
        initial={false}
        animate={{ 
          x: mobileOpen ? 0 : -256,
        }}
        className="md:hidden fixed left-0 top-0 h-full w-64 glass border-r border-slate-800 z-50"
      >
        <div className="flex flex-col h-full">
          {/* Logo/Header */}
          <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-blue to-accent-green flex items-center justify-center">
                <span className="text-white font-bold text-sm">IDP</span>
              </div>
              <span className="font-semibold text-lg">Geliştirici Portalı</span>
            </div>
            <button
              onClick={onMobileClose}
              className="p-2 rounded-lg hover:bg-slate-800/50 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onMobileClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                      isActive
                        ? 'bg-accent-blue/20 text-accent-blue border border-accent-blue/30 neon-glow'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
                    }`
                  }
                >
                  <Icon size={20} />
                  <span className="font-medium">{item.label}</span>
                </NavLink>
              )
            })}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-slate-800 text-xs text-slate-500">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-accent-green animate-pulse"></div>
              <span>Tüm sistemler çalışıyor</span>
            </div>
            <div>Aramak için <kbd className="px-1.5 py-0.5 bg-slate-800 rounded">Ctrl+K</kbd> tuşuna basın</div>
          </div>
        </div>
      </motion.aside>

      {/* Desktop Sidebar - Push Model */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 80 : 256 }}
        className={`hidden md:block h-full glass border-r border-slate-800 z-40 flex-shrink-0 transition-all duration-300 ${collapsed ? 'w-20' : 'w-64'}`}
      >
      <div className="flex flex-col h-full">
        {/* Logo/Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800">
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-2"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-blue to-accent-green flex items-center justify-center">
                <span className="text-white font-bold text-sm">IDP</span>
              </div>
              <span className="font-semibold text-lg">Geliştirici Portalı</span>
            </motion.div>
          )}
          <button
            onClick={onToggle}
            className="p-2 rounded-lg hover:bg-slate-800/50 transition-colors"
          >
            {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    isActive
                      ? 'bg-accent-blue/20 text-accent-blue border border-accent-blue/30 neon-glow'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
                  }`
                }
              >
                <Icon size={20} />
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="font-medium"
                  >
                    {item.label}
                  </motion.span>
                )}
              </NavLink>
            )
          })}
        </nav>

        {/* Footer */}
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-4 border-t border-slate-800 text-xs text-slate-500"
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-accent-green animate-pulse"></div>
              <span>Tüm sistemler çalışıyor</span>
            </div>
            <div>Aramak için <kbd className="px-1.5 py-0.5 bg-slate-800 rounded">Ctrl+K</kbd> tuşuna basın</div>
          </motion.div>
        )}
      </div>
      </motion.aside>
    </>
  )
}
