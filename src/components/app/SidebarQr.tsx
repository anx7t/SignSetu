'use client'
import { usePathname } from 'next/navigation'
import { useState, useEffect } from 'react'
import QRCode from 'react-qr-code'

export function SidebarQr() {
  const pathname = usePathname()
  const [origin, setOrigin] = useState('')

  useEffect(() => {
    setOrigin(window.location.origin)
  }, [])

  if (!origin) return null

  const isStaffPage = pathname.endsWith('/staff')
  const url = isStaffPage
    ? origin + pathname.replace(/\/staff$/, '')
    : origin + pathname

  return (
    <div className="mt-8 flex items-center gap-4">
      <div className="rounded-2xl bg-white p-1.5 shadow-soft">
        <QRCode value={url} size={88} />
      </div>
      <div>
        <p className="max-w-[10rem] text-sm font-semibold text-navy">
          {isStaffPage ? 'Patient scans this to join' : 'Scan to open on your phone'}
        </p>
        <p className="mt-1 text-[9px] font-mono text-muted break-all max-w-[10rem]">{url}</p>
      </div>
    </div>
  )
}
