import type { Severity } from '@/types'

export const severityStyles: Record<
  Severity,
  { chip: string; ring: string; text: string; dot: string; label: string }
> = {
  red: {
    chip: 'bg-danger-soft text-danger',
    ring: 'border-danger/30',
    text: 'text-danger',
    dot: 'bg-danger',
    label: 'Needs attention',
  },
  yellow: {
    chip: 'bg-warning-soft text-warning',
    ring: 'border-warning/30',
    text: 'text-warning',
    dot: 'bg-warning',
    label: 'Review',
  },
  green: {
    chip: 'bg-success-soft text-success',
    ring: 'border-success/30',
    text: 'text-success',
    dot: 'bg-success',
    label: 'All good',
  },
}
