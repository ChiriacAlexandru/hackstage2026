import { AlertCircle } from 'lucide-react'

export function FormError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <div role="alert" className="mb-5 flex items-start gap-2 rounded-control border border-error bg-surface-soft px-4 py-3 text-[15px] text-error">
      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
      <span>{message}</span>
    </div>
  )
}
