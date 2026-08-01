import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

type Tone = 'primary' | 'accent' | 'success' | 'warning' | 'danger' | 'neutral' | 'rx' | 'otc'

const tones: Record<Tone, string> = {
  primary: 'bg-primary-soft text-primary-hover',
  accent: 'bg-accent-soft text-accent',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  neutral: 'bg-slate-100 text-ink-soft',
  rx: 'bg-indigo-50 text-indigo-600',
  otc: 'bg-emerald-50 text-emerald-600',
}

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone
}

export function Badge({ className, tone = 'neutral', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold',
        tones[tone],
        className,
      )}
      {...props}
    />
  )
}
