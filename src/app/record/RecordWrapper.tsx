'use client'

import { useEffect, useState } from 'react'
import RecordClient from './RecordClient'

export default function RecordWrapper() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setMounted(true) }, [])
  if (!mounted) return null
  return <RecordClient />
}
