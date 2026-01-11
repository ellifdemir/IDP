import { useState, useCallback } from 'react'

let toastId = 0

export function useToast() {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((toast) => {
    const id = ++toastId
    setToasts((prev) => [...prev, { ...toast, id }])
    return id
  }, [])

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }, [])

  const success = useCallback(
    (message, title = 'Başarılı') => {
      return addToast({ type: 'success', message, title })
    },
    [addToast]
  )

  const error = useCallback(
    (message, title = 'Hata') => {
      return addToast({ type: 'error', message, title })
    },
    [addToast]
  )

  const warning = useCallback(
    (message, title = 'Uyarı') => {
      return addToast({ type: 'warning', message, title })
    },
    [addToast]
  )

  const info = useCallback(
    (message, title = 'Bilgi') => {
      return addToast({ type: 'info', message, title })
    },
    [addToast]
  )

  return { toasts, addToast, removeToast, success, error, warning, info }
}
