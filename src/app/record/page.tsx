'use client'
import { useState, useEffect } from 'react'
import RecordClient from './RecordClient'

export default function RecordPage() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  if (!mounted) return <div className="min-h-screen bg-zinc-950" />
  return <RecordClient />
}
