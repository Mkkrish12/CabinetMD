import type { PillColorShape } from '@/types'
import { cn } from '@/lib/utils'

interface PillIconProps {
  pill: PillColorShape
  size?: number
  className?: string
}

export function PillIcon({ pill, size = 44, className }: PillIconProps) {
  const { shape, color, secondColor } = pill

  if (shape === 'capsule') {
    return (
      <div
        className={cn('flex overflow-hidden rounded-full shadow-inner ring-1 ring-black/5', className)}
        style={{ width: size, height: size * 0.5 }}
      >
        <div className="h-full w-1/2" style={{ background: color }} />
        <div className="h-full w-1/2" style={{ background: secondColor ?? '#f8fafc' }} />
      </div>
    )
  }

  const dims =
    shape === 'oval'
      ? { width: size, height: size * 0.62, borderRadius: size }
      : { width: size * 0.82, height: size * 0.82, borderRadius: '9999px' }

  return (
    <div
      className={cn('relative shadow-inner ring-1 ring-black/5', className)}
      style={{ ...dims, background: color }}
    >
      <span
        className="absolute left-1/2 top-1/2 h-[1.5px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ width: '55%', background: 'rgba(0,0,0,0.12)' }}
      />
    </div>
  )
}
