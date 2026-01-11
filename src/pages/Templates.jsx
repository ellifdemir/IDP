import { motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import Breadcrumbs from '../components/Breadcrumbs'
import ServiceWizard from '../components/ServiceWizard'
import { templates } from '../data/mockData'
import { useState } from 'react'

export default function Templates() {
  const [wizardOpen, setWizardOpen] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState(null)

  const handleCreateService = (template) => {
    setSelectedTemplate(template)
    setWizardOpen(true)
  }

  return (
    <div className="p-4 md:p-8 min-w-0">
      <Breadcrumbs items={[{ label: 'Oluştur', path: '/templates' }, { label: 'Şablonlar' }]} />
      
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center gap-3 mb-2">
          <Sparkles className="text-accent-blue" size={32} />
          <h1 className="text-3xl font-bold">Yazılım Şablonları</h1>
        </div>
        <p className="text-slate-400">Önceden yapılandırılmış şablonlardan yeni servisler oluşturun</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map((template, index) => (
          <motion.div
            key={template.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.02, y: -4 }}
            className="glass rounded-xl p-6 border border-slate-800 hover:border-accent-blue/50 hover:neon-glow transition-all cursor-pointer group relative overflow-hidden"
          >
            {/* Neon glow effect on hover */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-br from-accent-blue/0 to-accent-green/0 group-hover:from-accent-blue/10 group-hover:to-accent-green/10 transition-all duration-300"
              initial={false}
            />
            
            <div className="relative z-10">
              <div className="text-4xl mb-4">{template.icon}</div>
              <h3 className="text-xl font-semibold mb-2 group-hover:text-accent-blue transition-colors">
                {template.name}
              </h3>
              <p className="text-slate-400 text-sm mb-4">{template.description}</p>
              <div className="flex flex-wrap gap-2">
                {template.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-1 text-xs rounded-lg bg-slate-800/50 text-slate-300 border border-slate-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => handleCreateService(template)}
                className="mt-4 w-full py-2 rounded-lg bg-accent-blue/20 text-accent-blue border border-accent-blue/30 hover:bg-accent-blue/30 transition-colors font-medium"
              >
                Servis Oluştur
              </motion.button>
            </div>
          </motion.div>
        ))}
      </div>
      <ServiceWizard
        isOpen={wizardOpen}
        onClose={() => {
          setWizardOpen(false)
          setSelectedTemplate(null)
        }}
        template={selectedTemplate}
      />
    </div>
  )
}
