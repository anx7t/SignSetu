import { Tricolour } from '@/components/brand/Logo'

// Shared phone-shaped shell for all app screens.
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-cream">
      <Tricolour />
      <div className="mx-auto flex min-h-[calc(100dvh-4px)] max-w-md flex-col">{children}</div>
    </div>
  )
}
