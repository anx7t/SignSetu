import dynamic from 'next/dynamic'

// ssr: false — this page uses camera + MediaPipe + browser APIs.
// No server render needed; dynamic import prevents hydration mismatch entirely.
const RecordClient = dynamic(() => import('./RecordClient'), { ssr: false })

export default function RecordPage() {
  return <RecordClient />
}
