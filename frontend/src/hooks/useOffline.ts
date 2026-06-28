import { useState, useEffect } from 'react'
import { useSyncStore } from '../store/useSyncStore'

export function useOffline() {
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const { setIsOnline: setStoreOnline } = useSyncStore()

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true)
      setStoreOnline(true)
    }

    const handleOffline = () => {
      setIsOnline(false)
      setStoreOnline(false)
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [setStoreOnline])

  return isOnline
}
