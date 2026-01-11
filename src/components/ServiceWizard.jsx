import { motion, AnimatePresence } from 'framer-motion'
import { X, Check, Loader2, Github, GitBranch, Cloud, ArrowRight, ExternalLink } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const PROVISIONING_STEPS = [
  { id: 1, label: 'GitHub Reposu oluşturuluyor...', icon: Github },
  { id: 2, label: 'CI/CD Pipeline yapılandırılıyor...', icon: GitBranch },
  { id: 3, label: 'Crossplane ile Bulut kaynakları hazırlanıyor...', icon: Cloud },
  { id: 4, label: 'ArgoCD senkronizasyonu başlatılıyor...', icon: ArrowRight },
]

export default function ServiceWizard({ isOpen, onClose, template }) {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    serviceName: '',
    description: '',
    team: '',
    dbSize: 'medium',
    backupFrequency: 'daily',
  })
  const [provisioning, setProvisioning] = useState(false)
  const [currentProvisionStep, setCurrentProvisionStep] = useState(0)
  const [completed, setCompleted] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState(null)
  const [repoUrl, setRepoUrl] = useState(null)

  const teams = ['Backend Team', 'Frontend Team', 'DevOps Team', 'Platform Team']

  const handleInputChange = (field, value) => {
    if (field === 'serviceName') {
      value = value.toLowerCase().replace(/\s+/g, '-')
    }
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1)
    } else {
      handleCreate()
    }
  }

  const handleCreate = async () => {
    setProvisioning(true)
    setCurrentProvisionStep(0)
    setProgress(0)
    setError(null)
    setRepoUrl(null)

    try {
      // Backend URL - port 5000 veya 3001 olabilir
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
      
      // İlk adımı aktif et
      setCurrentProvisionStep(1)
      setProgress(25)

      const response = await fetch(`${API_URL}/api/create-repo`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          repoName: formData.serviceName,
          description: formData.description,
          templateType: template?.id || 'go-postgres',
          team: formData.team,
          dbSize: formData.dbSize,
          backupFrequency: formData.backupFrequency,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        const errorMessage = errorData.error || errorData.message || 'Failed to create repository'
        
        // Özel hata mesajları
        if (errorMessage.includes('already exists') || errorMessage.includes('422')) {
          throw new Error(`Bu isimde bir repository zaten mevcut: "${formData.serviceName}". Lütfen farklı bir isim deneyin.`)
        }
        
        throw new Error(errorMessage)
      }

      // Handle streaming response
      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let finalData = null

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value)
        const lines = chunk.split('\n').filter(line => line.trim())

        for (const line of lines) {
          try {
            const data = JSON.parse(line)
            
            // Progress güncellemeleri
            if (data.step) {
              setCurrentProvisionStep(data.step)
              setProgress(data.progress || 0)
            }

            // Repo URL'i kaydet
            if (data.repoUrl) {
              setRepoUrl(data.repoUrl)
            }

            // Başarılı sonuç
            if (data.success) {
              finalData = data
              setCurrentProvisionStep(PROVISIONING_STEPS.length)
              setProgress(100)
              if (data.repoUrl) {
                setRepoUrl(data.repoUrl)
              }
            }
          } catch (e) {
            console.error('Error parsing chunk:', e, line)
          }
        }
      }

      // İşlem tamamlandı
      if (finalData) {
        setTimeout(() => {
          setCompleted(true)
        }, 500)
      } else {
        // Eğer streaming'de success gelmediyse ama response OK ise
        setCurrentProvisionStep(PROVISIONING_STEPS.length)
        setProgress(100)
        setTimeout(() => {
          setCompleted(true)
        }, 500)
      }
    } catch (error) {
      console.error('Error creating repository:', error)
      
      // Hata mesajını kullanıcı dostu hale getir
      let errorMessage = error.message || 'Servis oluşturulurken bir hata oluştu'
      
      if (errorMessage.includes('Failed to fetch') || errorMessage.includes('NetworkError')) {
        errorMessage = 'Backend sunucusuna bağlanılamadı. Lütfen backend\'in çalıştığından emin olun (http://localhost:5000)'
      }
      
      setError(errorMessage)
      setProvisioning(false)
      setProgress(0)
    }
  }

  const handleClose = () => {
    if (!provisioning && !completed) {
      onClose()
    }
  }

  const handleFinish = () => {
    navigate(`/service/${formData.serviceName}`)
    onClose()
  }

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && !provisioning && !completed) {
        onClose()
      }
    }
    if (isOpen) {
      window.addEventListener('keydown', handleEscape)
      return () => window.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen, onClose, provisioning, completed])

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={handleClose}
          />
          
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: 'spring', duration: 0.3 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl max-h-[80vh] flex flex-col"
          >
            <div className="glass rounded-xl border border-slate-800 shadow-2xl overflow-hidden flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-800 flex-shrink-0">
              <div>
                <h2 className="text-2xl font-bold mb-1">
                  {completed ? 'Başarıyla Oluşturuldu!' : provisioning ? 'Servis Oluşturuluyor...' : `Yeni Servis: ${template?.name}`}
                </h2>
                {!completed && !provisioning && (
                  <p className="text-sm text-slate-400">Adım {step} / 3</p>
                )}
              </div>
              {!provisioning && !completed && (
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleClose}
                  className="p-2 rounded-lg hover:bg-red-500/20 hover:text-red-400 text-slate-400 transition-colors border border-transparent hover:border-red-500/30"
                  aria-label="Kapat"
                >
                  <X size={22} />
                </motion.button>
              )}
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto flex-1">
              {completed ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-8"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: 'spring' }}
                    className="w-20 h-20 rounded-full bg-accent-green/20 flex items-center justify-center mx-auto mb-4"
                  >
                    <Check className="text-accent-green" size={40} />
                  </motion.div>
                  <h3 className="text-xl font-semibold mb-2">Servis başarıyla oluşturuldu!</h3>
                  <p className="text-slate-400 mb-4">
                    {formData.serviceName} servisi hazır ve kullanıma hazır.
                  </p>
                  
                  {repoUrl && (
                    <motion.a
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      href={repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block mb-4 px-4 py-3 rounded-lg bg-slate-800/50 border border-slate-700 hover:border-accent-blue/30 transition-all group"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Github className="text-slate-400 group-hover:text-accent-blue transition-colors" size={20} />
                          <div>
                            <div className="text-sm font-medium text-slate-200">GitHub Repository</div>
                            <div className="text-xs text-slate-400">{repoUrl}</div>
                          </div>
                        </div>
                        <ExternalLink className="text-slate-400 group-hover:text-accent-blue transition-colors" size={16} />
                      </div>
                    </motion.a>
                  )}
                  
                  <div className="flex gap-3">
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={handleFinish}
                      className="flex-1 px-6 py-3 rounded-lg bg-accent-blue/20 text-accent-blue border border-accent-blue/30 hover:bg-accent-blue/30 transition-colors font-medium"
                    >
                      Servis Detayına Git
                    </motion.button>
                    {repoUrl && (
                      <motion.a
                        whileTap={{ scale: 0.95 }}
                        href={repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-6 py-3 rounded-lg bg-slate-800/30 text-slate-200 border border-slate-800 hover:bg-slate-800/50 transition-colors font-medium flex items-center gap-2"
                      >
                        <Github size={18} />
                        GitHub'da Aç
                      </motion.a>
                    )}
                  </div>
                </motion.div>
              ) : provisioning ? (
                <div className="py-8">
                  {error ? (
                    <div className="text-center py-8">
                      <div className="w-20 h-20 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
                        <X className="text-red-500" size={40} />
                      </div>
                      <h3 className="text-xl font-semibold mb-2 text-red-400">Hata Oluştu</h3>
                      <p className="text-slate-400 mb-6">{error}</p>
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          setError(null)
                          setProvisioning(false)
                        }}
                        className="px-6 py-3 rounded-lg bg-slate-800/30 text-slate-200 border border-slate-800 hover:bg-slate-800/50 transition-colors font-medium"
                      >
                        Geri Dön
                      </motion.button>
                    </div>
                  ) : (
                    <>
                      {/* Progress Bar */}
                      <div className="mb-6">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-slate-400">İlerleme</span>
                          <span className="text-sm font-semibold text-accent-blue">{progress}%</span>
                        </div>
                        <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            transition={{ duration: 0.3 }}
                            className="h-full bg-gradient-to-r from-accent-blue to-accent-green"
                          />
                        </div>
                      </div>

                      {/* Steps */}
                      {PROVISIONING_STEPS.map((provisionStep, index) => {
                        const Icon = provisionStep.icon
                        const isActive = currentProvisionStep === provisionStep.id
                        const isCompleted = currentProvisionStep > provisionStep.id

                        return (
                          <motion.div
                            key={provisionStep.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="flex items-center gap-4 mb-4"
                          >
                            <div
                              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                                isCompleted
                                  ? 'bg-accent-green/20'
                                  : isActive
                                  ? 'bg-accent-blue/20'
                                  : 'bg-slate-800/50'
                              }`}
                            >
                              {isCompleted ? (
                                <Check className="text-accent-green" size={20} />
                              ) : isActive ? (
                                <Loader2 className="text-accent-blue animate-spin" size={20} />
                              ) : (
                                <Icon className="text-slate-400" size={20} />
                              )}
                            </div>
                            <span
                              className={`${
                                isCompleted
                                  ? 'text-accent-green'
                                  : isActive
                                  ? 'text-accent-blue'
                                  : 'text-slate-400'
                              }`}
                            >
                              {provisionStep.label}
                            </span>
                          </motion.div>
                        )
                      })}
                    </>
                  )}
                </div>
              ) : (
                <AnimatePresence mode="wait">
                  {step === 1 && (
                    <motion.div
                      key="step1"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-4"
                    >
                      <div>
                        <label className="block text-sm font-medium mb-2">Servis Adı</label>
                        <input
                          type="text"
                          value={formData.serviceName}
                          onChange={(e) => handleInputChange('serviceName', e.target.value)}
                          placeholder="payment-api"
                          className="w-full px-4 py-3 glass rounded-lg border border-slate-800 focus:border-accent-blue focus:outline-none focus:ring-2 focus:ring-accent-blue/20"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Açıklama</label>
                        <textarea
                          value={formData.description}
                          onChange={(e) => handleInputChange('description', e.target.value)}
                          placeholder="Servis açıklaması..."
                          rows={3}
                          className="w-full px-4 py-3 glass rounded-lg border border-slate-800 focus:border-accent-blue focus:outline-none focus:ring-2 focus:ring-accent-blue/20"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Sorumlu Ekip</label>
                        <select
                          value={formData.team}
                          onChange={(e) => handleInputChange('team', e.target.value)}
                          className="w-full px-4 py-3 glass rounded-lg border border-slate-800 focus:border-accent-blue focus:outline-none focus:ring-2 focus:ring-accent-blue/20"
                        >
                          <option value="">Ekip seçin...</option>
                          {teams.map((team) => (
                            <option key={team} value={team}>
                              {team}
                            </option>
                          ))}
                        </select>
                      </div>
                    </motion.div>
                  )}

                  {step === 2 && (
                    <motion.div
                      key="step2"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-4"
                    >
                      <div>
                        <label className="block text-sm font-medium mb-2">Veritabanı Boyutu</label>
                        <div className="grid grid-cols-3 gap-3">
                          {['small', 'medium', 'large'].map((size) => (
                            <button
                              key={size}
                              onClick={() => handleInputChange('dbSize', size)}
                              className={`px-4 py-3 rounded-lg border transition-all ${
                                formData.dbSize === size
                                  ? 'bg-accent-blue/20 border-accent-blue/30 text-accent-blue'
                                  : 'bg-slate-800/30 border-slate-800 text-slate-400 hover:border-slate-700'
                              }`}
                            >
                              {size.charAt(0).toUpperCase() + size.slice(1)}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Yedekleme Sıklığı</label>
                        <select
                          value={formData.backupFrequency}
                          onChange={(e) => handleInputChange('backupFrequency', e.target.value)}
                          className="w-full px-4 py-3 glass rounded-lg border border-slate-800 focus:border-accent-blue focus:outline-none focus:ring-2 focus:ring-accent-blue/20"
                        >
                          <option value="hourly">Saatlik</option>
                          <option value="daily">Günlük</option>
                          <option value="weekly">Haftalık</option>
                        </select>
                      </div>
                    </motion.div>
                  )}

                  {step === 3 && (
                    <motion.div
                      key="step3"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-4"
                    >
                      <h3 className="text-lg font-semibold mb-4">Özet</h3>
                      <div className="space-y-3 glass rounded-lg p-4 border border-slate-800">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Servis Adı:</span>
                          <span className="font-medium">{formData.serviceName || '-'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Açıklama:</span>
                          <span className="font-medium">{formData.description || '-'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Ekip:</span>
                          <span className="font-medium">{formData.team || '-'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">DB Boyutu:</span>
                          <span className="font-medium">{formData.dbSize}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Yedekleme:</span>
                          <span className="font-medium">{formData.backupFrequency}</span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              )}
            </div>

            {/* Footer */}
            {!provisioning && !completed && (
              <div className="flex items-center justify-between p-6 border-t border-slate-800">
                <button
                  onClick={() => step > 1 && setStep(step - 1)}
                  disabled={step === 1}
                  className={`px-4 py-2 rounded-lg transition-all ${
                    step === 1
                      ? 'bg-slate-800/30 text-slate-500 cursor-not-allowed'
                      : 'bg-slate-800/30 text-slate-200 hover:bg-slate-800/50'
                  }`}
                >
                  Geri
                </button>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={handleNext}
                  disabled={step === 1 && !formData.serviceName}
                  className={`px-6 py-2 rounded-lg transition-all ${
                    step === 1 && !formData.serviceName
                      ? 'bg-slate-800/30 text-slate-500 cursor-not-allowed'
                      : 'bg-accent-blue/20 text-accent-blue border border-accent-blue/30 hover:bg-accent-blue/30'
                  }`}
                >
                  {step === 3 ? 'Şimdi Oluştur' : 'İleri'}
                </motion.button>
              </div>
            )}
          </div>
            </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
