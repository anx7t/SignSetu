'use client'
import { useEffect } from 'react'

// Keeps the phone screen on while a counter screen is open (it would dim mid-conversation otherwise).
// Silently does nothing on browsers without the Wake Lock API.
export function useWakeLock() {
  useEffect(() => {
    let lock: WakeLockSentinel | null = null
    const grab = () => {
      if (document.visibilityState === 'visible' && 'wakeLock' in navigator)
        navigator.wakeLock.request('screen').then((l) => { lock = l }).catch(() => {})
    }
    grab()
    document.addEventListener('visibilitychange', grab) // the lock is dropped whenever the tab is hidden
    return () => { document.removeEventListener('visibilitychange', grab); lock?.release().catch(() => {}) }
  }, [])
}
