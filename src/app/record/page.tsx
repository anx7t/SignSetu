'use client'

import dynamic from 'next/dynamic'

const RecordClient = dynamic(() => import('./RecordClient'), { ssr: false })

export default function RecordPage() {
  return <RecordClient />
}
