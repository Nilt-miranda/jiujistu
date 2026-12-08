import { BELTS, type BeltColor } from '../lib/types'
import Belt from './Belt'

export default function BeltPicker({ value, onChange, disabled }: { value: BeltColor; onChange: (b: BeltColor) => void; disabled?: boolean }) {
  return (
    <div className="grid grid-cols-5 gap-1.5">
      {(Object.keys(BELTS) as BeltColor[]).map((b) => (
        <button key={b} type="button" disabled={disabled} aria-pressed={value === b} onClick={() => onChange(b)}
          className={`flex flex-col items-center gap-1.5 rounded-xl border py-2 text-xs ${value === b ? 'border-ok bg-ok/15 text-ok' : 'border-line bg-card text-zinc-400'}`}>
          <Belt belt={b} />{BELTS[b].label}
        </button>
      ))}
    </div>
  )
}
