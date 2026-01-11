import { motion } from 'framer-motion'
import { BookOpen, FileText, Github, ChevronRight, Layout } from 'lucide-react'
import { useState, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'
import { toast } from 'react-hot-toast'
import Breadcrumbs from '../components/Breadcrumbs'
import LoadingSpinner from '../components/LoadingSpinner'

const WELCOME_DOC = `
# 🚀 IDP Portal Geliştirici Kılavuzu

Internal Developer Portal'a hoş geldiniz! Bu portal üzerinden mikroservislerinizi yönetebilir, dokümantasyonlarına erişebilir ve altyapı maliyetlerini izleyebilirsiniz.

## 📚 Özellikler

- **Servis Kataloğu**: Tüm mikroservislerinizi tek bir yerden görüntüleyin.
- **Şablonlar**: Best-practice'lere uygun yeni servisler oluşturun.
- **FinOps**: Altyapı maliyetlerinizi kontrol altında tutun.
- **Güvenlik**: Dependabot entegrasyonu ile güvenlik açıklarını takip edin.

## 🛠 Nasıl Kullanılır?

Sol menüden ilgilendiğiniz servisi seçerek o servise ait **README.md** dosyasına ve teknik dokümantasyonuna erişebilirsiniz.
`

export default function Docs() {
  const [services, setServices] = useState([])
  const [selectedRepo, setSelectedRepo] = useState(null)
  const [content, setContent] = useState(WELCOME_DOC)
  const [loading, setLoading] = useState(true)
  const [docLoading, setDocLoading] = useState(false)

  // 1. Servis Listesini Çek (Sidebar için)
  useEffect(() => {
    const fetchServices = async () => {
      try {
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
        const response = await fetch(`${API_URL}/api/portal-data`)
        if (response.ok) {
          const data = await response.json()
          setServices(data.services || [])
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

  // 2. Seçili Servisin Dokümanını Çek
  useEffect(() => {
    if (!selectedRepo) {
      setContent(WELCOME_DOC)
      return
    }

    const fetchDoc = async () => {
      setDocLoading(true)
      try {
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
        const response = await fetch(`${API_URL}/api/docs/${selectedRepo}`)
        
        if (response.ok) {
          const data = await response.json()
          setContent(data.content)
        } else {
          setContent('# Dokümantasyon Bulunamadı\n\nBu servis için README.md dosyası bulunmuyor veya erişilemiyor.')
        }
      } catch (error) {
        console.error('Error fetching doc:', error)
        setContent('# Hata\n\nDokümantasyon yüklenirken bir hata oluştu.')
        toast.error('Dokümantasyon çekilemedi!')
      } finally {
        setDocLoading(false)
      }
    }
    fetchDoc()
  }, [selectedRepo])

  return (
    <div className="p-4 md:p-8 min-w-0">
      <Breadcrumbs items={[{ label: 'Dökümanlar' }, ...(selectedRepo ? [{ label: selectedRepo }] : [])]} />
      
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
          <BookOpen className="text-accent-blue" size={32} />
          Dökümanlar
        </h1>
        <p className="text-slate-400">Servis dokümantasyonları ve kullanım kılavuzları</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
        {/* Sidebar - Service List */}
        <div className="md:col-span-1 space-y-4">
          <div className="glass rounded-xl p-4 border border-slate-800 sticky top-24">
            <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Layout size={16} />
              Servisler
            </h2>
            {loading ? (
              <div className="space-y-2">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-10 bg-slate-800/50 rounded animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="space-y-1">
                <button
                  onClick={() => setSelectedRepo(null)}
                  className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all text-left ${
                    !selectedRepo
                      ? 'bg-accent-blue/20 text-accent-blue border border-accent-blue/30'
                      : 'hover:bg-slate-800/50 text-slate-300 border border-transparent'
                  }`}
                >
                  <BookOpen size={18} />
                  <span className="text-sm font-medium">Genel Kılavuz</span>
                </button>
                
                {services.map((service) => (
                  <button
                    key={service.id}
                    onClick={() => setSelectedRepo(service.name)}
                    className={`w-full flex items-center justify-between p-3 rounded-lg transition-all text-left group ${
                      selectedRepo === service.name
                        ? 'bg-accent-blue/20 text-accent-blue border border-accent-blue/30'
                        : 'hover:bg-slate-800/50 text-slate-300 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <Github size={18} className={selectedRepo === service.name ? 'text-accent-blue' : 'text-slate-500 group-hover:text-slate-300'} />
                      <span className="text-sm font-medium truncate">{service.name}</span>
                    </div>
                    {selectedRepo === service.name && <ChevronRight size={16} />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Main Content - Markdown Viewer */}
        <motion.div
          layout
          className="md:col-span-3 glass rounded-xl p-8 border border-slate-800 min-h-[600px]"
        >
          {docLoading ? (
            <LoadingSpinner text="Doküman yükleniyor..." />
          ) : (
            <div className="prose prose-invert prose-slate max-w-none">
              <ReactMarkdown
                components={{
                  code({node, inline, className, children, ...props}) {
                    const match = /language-(\w+)/.exec(className || '')
                    return !inline ? (
                      <div className="bg-[#0d1117] rounded-lg p-4 my-4 border border-slate-800 overflow-x-auto shadow-inner">
                        <div className="flex items-center gap-2 mb-2 border-b border-slate-800 pb-2">
                          <div className="flex gap-1.5">
                            <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50" />
                            <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50" />
                            <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50" />
                          </div>
                          <span className="text-xs text-slate-500 font-mono ml-2">{match ? match[1] : 'terminal'}</span>
                        </div>
                        <code className={`${className} font-mono text-sm text-slate-300`} {...props}>
                          {children}
                        </code>
                      </div>
                    ) : (
                      <code className="bg-slate-800 px-1.5 py-0.5 rounded text-sm font-mono text-accent-blue" {...props}>
                        {children}
                      </code>
                    )
                  },
                  h1: ({node, ...props}) => <h1 className="text-3xl font-bold mb-6 pb-2 border-b border-slate-800 text-slate-100" {...props} />,
                  h2: ({node, ...props}) => <h2 className="text-2xl font-semibold mt-8 mb-4 text-slate-200" {...props} />,
                  h3: ({node, ...props}) => <h3 className="text-xl font-semibold mt-6 mb-3 text-slate-200" {...props} />,
                  p: ({node, ...props}) => <p className="mb-4 text-slate-300 leading-relaxed" {...props} />,
                  ul: ({node, ...props}) => <ul className="list-disc list-inside mb-4 space-y-1 text-slate-300" {...props} />,
                  ol: ({node, ...props}) => <ol className="list-decimal list-inside mb-4 space-y-1 text-slate-300" {...props} />,
                  a: ({node, ...props}) => <a className="text-accent-blue hover:underline transition-colors" target="_blank" rel="noopener noreferrer" {...props} />,
                  blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-accent-blue/50 pl-4 py-1 my-4 bg-accent-blue/5 rounded-r italic text-slate-400" {...props} />,
                }}
              >
                {content}
              </ReactMarkdown>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
