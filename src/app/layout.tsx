import type { Metadata, Viewport } from 'next'
import { Inter, Noto_Sans_Devanagari, Noto_Sans_Bengali } from 'next/font/google'
import './globals.css'
import SwRegister from './sw-register'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const deva = Noto_Sans_Devanagari({ subsets: ['devanagari'], weight: ['400', '600'], variable: '--font-deva' })
const beng = Noto_Sans_Bengali({ subsets: ['bengali'], weight: ['400', '600'], variable: '--font-beng' })

export const metadata: Metadata = {
  title: 'SignSetu: live ISL interpreter for any counter',
  description: 'Every sign heard. Every word seen. A two-way Indian Sign Language interpreter that reads signs on a low-cost phone, even offline.',
  applicationName: 'SignSetu',
}

export const viewport: Viewport = { themeColor: '#1B2A6B', width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${deva.variable} ${beng.variable}`}>
      <body className="font-sans antialiased">
        {children}
        <SwRegister />
      </body>
    </html>
  )
}
