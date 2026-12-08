import { CircleAlert } from 'lucide-react'

export default function FormError({ message }: { message: string }) {
  if (!message) return null
  return (
    <p role="alert" className="flex items-center gap-2 rounded-xl border border-red-400/40 bg-red-400/10 px-4 py-3 text-sm text-red-400">
      <CircleAlert size={18} className="shrink-0" />{message}
    </p>
  )
}
