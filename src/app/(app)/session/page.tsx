'use client'
import { useRouter } from 'next/navigation'
import { Users } from 'lucide-react'
import { genCode } from '@/lib/room'

export default function SessionCreate() {
  const router = useRouter()

  function start() {
    router.push(`/session/${genCode()}/staff`)
  }

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-cream px-6">
      <div className="mb-8 grid size-20 place-items-center rounded-3xl bg-teal/10 text-teal">
        <Users className="size-10" />
      </div>
      <h1 className="text-3xl font-extrabold text-navy">Two-way session</h1>
      <p className="mt-3 max-w-xs text-center text-muted">
        Start a session on staff&apos;s device, then share the code with the patient so
        they can sign on their own screen.
      </p>
      <button
        onClick={start}
        className="mt-10 flex h-16 w-full max-w-xs items-center justify-center rounded-full bg-navy text-lg font-bold text-cream active:scale-[0.98]"
      >
        Start session
      </button>
    </div>
  )
}
