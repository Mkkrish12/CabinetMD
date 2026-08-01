import type { MedDraft } from '@/components/MedForm'

const KNOWN = [
  'lisinopril', 'metformin', 'atorvastatin', 'levothyroxine', 'omeprazole',
  'aspirin', 'amlodipine', 'sertraline', 'ibuprofen', 'claritin', 'tylenol',
]

export function parseTranscript(text: string): MedDraft {
  const lower = text.toLowerCase()

  let name = ''
  for (const k of KNOWN) {
    if (lower.includes(k)) {
      name = k.charAt(0).toUpperCase() + k.slice(1)
      break
    }
  }
  if (!name) {
    const m = lower.match(/take\s+([a-z]+)/)
    if (m) name = m[1].charAt(0).toUpperCase() + m[1].slice(1)
  }

  const strengthMatch = lower.match(/(\d+)\s*(mg|mcg|ml|milligrams?|micrograms?)/)
  const strength = strengthMatch ? `${strengthMatch[1]} ${normalizeUnit(strengthMatch[2])}` : ''

  let frequency = 'Once daily'
  let timesPerDay = 1
  if (/twice|two times/.test(lower)) {
    frequency = 'Twice daily'
    timesPerDay = 2
  } else if (/three times|thrice/.test(lower)) {
    frequency = 'Three times daily'
    timesPerDay = 3
  }

  const withMeals = /with (meals|food|breakfast|dinner)/.test(lower)
  const instructions = `Take ${strength ? '' : 'as directed '}${frequency.toLowerCase()}${
    withMeals ? ' with meals' : ''
  }.`

  return {
    name: name || 'New medication',
    strength,
    activeIngredient: name,
    frequency,
    instructions,
    type: 'Rx',
    reminderEnabled: true,
    reminderTime: '08:00',
    timesOfDay: timesPerDay === 2 ? ['8:00 AM', '6:30 PM'] : ['8:00 AM'],
    quantity: timesPerDay * 30,
  }
}

function normalizeUnit(u: string): string {
  if (u.startsWith('milli')) return 'mg'
  if (u.startsWith('micro')) return 'mcg'
  return u
}
