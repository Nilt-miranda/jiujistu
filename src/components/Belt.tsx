import { BELTS, type BeltColor } from '../lib/types'

export default function Belt({ belt }: { belt: BeltColor }) {
  const { label, color } = BELTS[belt]
  return (
    <span role="img" aria-label={`Faixa ${label.toLowerCase()}`} className="relative block h-3 w-11 overflow-hidden rounded-sm border border-zinc-600" style={{ background: color }}>
      {/* a ponta da faixa preta é vermelha */}
      <span className={`absolute inset-y-0 right-1.5 w-3 ${belt === 'preta' ? 'bg-red-600' : 'bg-black'}`} />
    </span>
  )
}
