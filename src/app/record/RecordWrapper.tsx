'use client'

import { useEffect, useState, type ComponentType } from 'react'

export default function RecordWrapper() {
  const [Client, setClient] = useState<ComponentType | null>(null)
  useEffect(() => {
    import('./RecordClient').then(m => setClient(() => m.default))
  }, [])
  if (!Client) return null
  return <Client />
}
