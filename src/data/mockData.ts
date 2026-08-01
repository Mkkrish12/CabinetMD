import type {
  AdherenceDay,
  AuditFinding,
  CanIResponse,
  Medication,
  MonthlyAdherence,
  NotificationEntry,
  OtcIngredientInfo,
  Patient,
  SafetyBriefItem,
  TravelRule,
} from '@/types'

/* -------------------------------------------------------------------------- */
/* Date helpers                                                               */
/* -------------------------------------------------------------------------- */

const NOW = new Date()

function iso(d: Date): string {
  return d.toISOString().slice(0, 10)
}

function addDays(base: Date, days: number): Date {
  const d = new Date(base)
  d.setDate(d.getDate() + days)
  return d
}

function addMonths(base: Date, months: number): Date {
  const d = new Date(base)
  d.setMonth(d.getMonth() + months)
  return d
}

/* -------------------------------------------------------------------------- */
/* Patient                                                                    */
/* -------------------------------------------------------------------------- */

export const patient: Patient = {
  name: 'Eleanor Whitfield',
  firstName: 'Eleanor',
  age: 74,
  caregiver: {
    name: 'Emma Whitfield',
    relation: 'Daughter',
    phone: '(555) 018-0142',
  },
}

/* -------------------------------------------------------------------------- */
/* Demo cabinet — 8 medications                                               */
/* -------------------------------------------------------------------------- */

export const demoMedications: Medication[] = [
  {
    id: 'lisinopril',
    name: 'Lisinopril',
    activeIngredient: 'Lisinopril',
    strength: '10 mg',
    dose: '1 tablet',
    form: 'Tablet',
    type: 'Rx',
    frequency: 'Once daily, morning',
    instructions: 'Take 1 tablet by mouth every morning.',
    timesOfDay: ['8:00 AM'],
    reminderTime: '08:00',
    reminderEnabled: true,
    conditionTreated: 'High blood pressure',
    prescriber: 'Dr. Alan Reyes',
    pharmacy: 'Cornerstone Pharmacy',
    startDate: iso(addMonths(NOW, -22)),
    expiration: iso(addMonths(NOW, 9)),
    refills: 2,
    quantity: 30,
    pillsRemaining: 12,
    pillColorShape: { shape: 'round', color: '#f7b7c2' },
    plainLanguageSummary:
      'Helps relax your blood vessels so your heart does not have to work as hard. It keeps your blood pressure in a healthy range.',
    commonSideEffects: ['Dry cough', 'Dizziness', 'Headache'],
    notes: 'Best taken at the same time each morning.',
  },
  {
    id: 'metformin',
    name: 'Metformin',
    activeIngredient: 'Metformin HCl',
    strength: '500 mg',
    dose: '1 tablet',
    form: 'Tablet',
    type: 'Rx',
    frequency: 'Twice daily, with meals',
    instructions: 'Take 1 tablet by mouth twice a day with breakfast and dinner.',
    timesOfDay: ['8:00 AM', '6:30 PM'],
    reminderTime: '08:00',
    reminderEnabled: true,
    conditionTreated: 'Type 2 diabetes',
    prescriber: 'Dr. Alan Reyes',
    pharmacy: 'Cornerstone Pharmacy',
    startDate: iso(addMonths(NOW, -20)),
    expiration: iso(addMonths(NOW, 11)),
    refills: 3,
    quantity: 60,
    pillsRemaining: 34,
    pillColorShape: { shape: 'oval', color: '#ffffff', secondColor: '#e2e8f0' },
    plainLanguageSummary:
      'Lowers the amount of sugar your body makes and helps your body use insulin better, keeping blood sugar steady.',
    commonSideEffects: ['Upset stomach', 'Nausea', 'Loss of appetite'],
    notes: 'Taking with food reduces stomach upset.',
  },
  {
    id: 'atorvastatin',
    name: 'Atorvastatin',
    activeIngredient: 'Atorvastatin Calcium',
    strength: '20 mg',
    dose: '1 tablet',
    form: 'Tablet',
    type: 'Rx',
    frequency: 'Once daily, evening',
    instructions: 'Take 1 tablet by mouth every evening.',
    timesOfDay: ['9:00 PM'],
    reminderTime: '21:00',
    reminderEnabled: true,
    conditionTreated: 'High cholesterol',
    prescriber: 'Dr. Priya Menon',
    pharmacy: 'Cornerstone Pharmacy',
    startDate: iso(addMonths(NOW, -18)),
    expiration: iso(addMonths(NOW, 7)),
    refills: 1,
    quantity: 30,
    pillsRemaining: 21,
    pillColorShape: { shape: 'oval', color: '#ffffff' },
    plainLanguageSummary:
      'Lowers "bad" LDL cholesterol to protect your heart and blood vessels over time.',
    commonSideEffects: ['Muscle aches', 'Joint pain', 'Nausea'],
    notes: 'Avoid grapefruit and grapefruit juice while taking this.',
  },
  {
    id: 'tylenol-es',
    name: 'Tylenol Extra Strength',
    activeIngredient: 'Acetaminophen',
    strength: '500 mg',
    dose: '2 caplets',
    form: 'Caplet',
    type: 'OTC',
    frequency: 'As needed for pain',
    instructions: 'Take 2 caplets every 6 hours as needed. Do not exceed 6 caplets in 24 hours.',
    timesOfDay: [],
    reminderTime: '',
    reminderEnabled: false,
    conditionTreated: 'Pain / fever',
    prescriber: 'Over the counter',
    pharmacy: 'Cornerstone Pharmacy',
    startDate: iso(addMonths(NOW, -6)),
    expiration: iso(addMonths(NOW, 14)),
    refills: 0,
    quantity: 50,
    pillsRemaining: 38,
    pillColorShape: { shape: 'oval', color: '#e11d48' },
    plainLanguageSummary:
      'Relieves mild to moderate pain and lowers fever. Contains acetaminophen.',
    commonSideEffects: ['Rare when used as directed'],
    notes: 'Contains acetaminophen — avoid combining with other acetaminophen products.',
  },
  {
    id: 'tylenol-pm',
    name: 'Tylenol PM',
    activeIngredient: 'Acetaminophen + Diphenhydramine',
    strength: '500 mg / 25 mg',
    dose: '2 caplets',
    form: 'Caplet',
    type: 'OTC',
    frequency: 'As needed at bedtime',
    instructions: 'Take 2 caplets at bedtime as needed for pain with sleeplessness.',
    timesOfDay: ['10:00 PM'],
    reminderTime: '',
    reminderEnabled: false,
    conditionTreated: 'Nighttime pain / sleeplessness',
    prescriber: 'Over the counter',
    pharmacy: 'Cornerstone Pharmacy',
    startDate: iso(addMonths(NOW, -4)),
    expiration: iso(addMonths(NOW, 10)),
    refills: 0,
    quantity: 24,
    pillsRemaining: 16,
    pillColorShape: { shape: 'capsule', color: '#38bdf8', secondColor: '#0ea5e9' },
    plainLanguageSummary:
      'Combines a pain reliever with a sleep aid for nighttime relief. Contains acetaminophen and diphenhydramine.',
    commonSideEffects: ['Drowsiness', 'Dry mouth', 'Dizziness'],
    notes: 'Also contains acetaminophen and can cause drowsiness.',
  },
  {
    id: 'ibuprofen',
    name: 'Ibuprofen',
    activeIngredient: 'Ibuprofen',
    strength: '200 mg',
    dose: '1-2 tablets',
    form: 'Tablet',
    type: 'OTC',
    frequency: 'As needed for pain',
    instructions: 'Take 1-2 tablets every 6-8 hours with food as needed.',
    timesOfDay: [],
    reminderTime: '',
    reminderEnabled: false,
    conditionTreated: 'Pain / inflammation',
    prescriber: 'Over the counter',
    pharmacy: 'Cornerstone Pharmacy',
    startDate: iso(addMonths(NOW, -8)),
    expiration: iso(addMonths(NOW, 16)),
    refills: 0,
    quantity: 40,
    pillsRemaining: 29,
    pillColorShape: { shape: 'round', color: '#b45309' },
    plainLanguageSummary:
      'An anti-inflammatory that relieves pain, swelling, and fever. Take with food to protect your stomach.',
    commonSideEffects: ['Stomach upset', 'Heartburn'],
    notes: 'May raise blood pressure — use cautiously with Lisinopril.',
  },
  {
    id: 'claritin',
    name: 'Claritin',
    activeIngredient: 'Loratadine',
    strength: '10 mg',
    dose: '1 tablet',
    form: 'Tablet',
    type: 'OTC',
    frequency: 'Once daily',
    instructions: 'Take 1 tablet by mouth once daily for allergy symptoms.',
    timesOfDay: ['9:00 AM'],
    reminderTime: '',
    reminderEnabled: false,
    conditionTreated: 'Seasonal allergies',
    prescriber: 'Over the counter',
    pharmacy: 'Cornerstone Pharmacy',
    startDate: iso(addMonths(NOW, -10)),
    expiration: iso(addMonths(NOW, 12)),
    refills: 0,
    quantity: 30,
    pillsRemaining: 22,
    pillColorShape: { shape: 'oval', color: '#ffffff', secondColor: '#e0f2fe' },
    plainLanguageSummary:
      'A non-drowsy antihistamine that relieves sneezing, runny nose, and itchy eyes.',
    commonSideEffects: ['Headache', 'Dry mouth'],
    notes: 'Non-drowsy for most people.',
  },
  {
    id: 'amoxicillin',
    name: 'Amoxicillin',
    activeIngredient: 'Amoxicillin',
    strength: '500 mg',
    dose: '1 capsule',
    form: 'Capsule',
    type: 'Rx',
    frequency: 'Three times daily (completed course)',
    instructions: 'Was taken 3 times a day for 10 days. Course finished.',
    timesOfDay: [],
    reminderTime: '',
    reminderEnabled: false,
    conditionTreated: 'Bacterial infection (past)',
    prescriber: 'Dr. Alan Reyes',
    pharmacy: 'Cornerstone Pharmacy',
    startDate: iso(addMonths(NOW, -14)),
    expiration: iso(addMonths(NOW, -3)),
    refills: 0,
    quantity: 30,
    pillsRemaining: 6,
    pillColorShape: { shape: 'capsule', color: '#f472b6', secondColor: '#fce7f3' },
    plainLanguageSummary:
      'An antibiotic used to treat bacterial infections. This bottle is expired and should be safely discarded.',
    commonSideEffects: ['Nausea', 'Diarrhea', 'Rash'],
    notes: 'EXPIRED — do not take. Return to pharmacy for safe disposal.',
  },
]

/* -------------------------------------------------------------------------- */
/* Today's Safety Brief                                                       */
/* -------------------------------------------------------------------------- */

export const safetyBriefItems: SafetyBriefItem[] = [
  {
    id: 'food',
    icon: '🍊',
    category: 'Food',
    headline: 'Avoid grapefruit today',
    detail: 'Grapefruit can raise Atorvastatin levels in your blood.',
    medication: 'Atorvastatin',
    tone: 'yellow',
  },
  {
    id: 'coffee',
    icon: '☕',
    category: 'Coffee',
    headline: 'Wait after your thyroid dose',
    detail: 'Give it 30-60 minutes after morning meds before coffee for best absorption.',
    medication: 'Lisinopril',
    tone: 'green',
  },
  {
    id: 'alcohol',
    icon: '🍺',
    category: 'Alcohol',
    headline: 'Alcohol may increase drowsiness',
    detail: 'Tylenol PM plus alcohol can make you extra sleepy and unsteady.',
    medication: 'Tylenol PM',
    tone: 'yellow',
  },
  {
    id: 'otc',
    icon: '💊',
    category: 'OTC',
    headline: 'Watch your acetaminophen',
    detail: 'Tylenol and Tylenol PM both contain acetaminophen — do not stack them.',
    medication: 'Tylenol Extra Strength',
    tone: 'red',
  },
  {
    id: 'timing',
    icon: '⏰',
    category: 'Timing',
    headline: 'Take Metformin with meals',
    detail: 'Taking it with breakfast and dinner reduces stomach upset.',
    medication: 'Metformin',
    tone: 'green',
  },
]

/* -------------------------------------------------------------------------- */
/* Medication Audit findings                                                  */
/* -------------------------------------------------------------------------- */

export const auditMeta = {
  medicationsReviewed: 8,
  pairsReviewed: 28,
}

export const auditFindings: AuditFinding[] = [
  {
    id: 'expired',
    severity: 'red',
    title: 'Expired medication',
    detail: 'Amoxicillin 500 mg expired 3 months ago and should be discarded.',
    medication: 'Amoxicillin',
    action: 'Return to pharmacy for safe disposal',
  },
  {
    id: 'duplicate',
    severity: 'red',
    title: 'Duplicate active ingredient',
    detail: 'Tylenol Extra Strength and Tylenol PM both contain acetaminophen.',
    medication: 'Tylenol Extra Strength + Tylenol PM',
    action: 'Avoid taking both together',
  },
  {
    id: 'interaction',
    severity: 'yellow',
    title: 'Possible interaction',
    detail: 'Ibuprofen may reduce the blood-pressure benefit of Lisinopril.',
    medication: 'Ibuprofen + Lisinopril',
    action: 'Use ibuprofen sparingly; ask your doctor',
  },
  {
    id: 'unreadable',
    severity: 'yellow',
    title: 'Hard-to-read label',
    detail: 'The Claritin label photo was blurry — confirm the strength.',
    medication: 'Claritin',
    action: 'Re-scan or confirm details',
  },
  {
    id: 'inventory',
    severity: 'yellow',
    title: 'Low inventory',
    detail: 'Only 12 Lisinopril tablets remaining (about 12 days).',
    medication: 'Lisinopril',
    action: 'Request a refill soon',
  },
  {
    id: 'reminder',
    severity: 'green',
    title: 'Reminders on track',
    detail: 'All 3 daily prescriptions have active reminders.',
    medication: 'Lisinopril, Metformin, Atorvastatin',
    action: 'No action needed',
  },
]

/* -------------------------------------------------------------------------- */
/* "Can I...?" responses                                                      */
/* -------------------------------------------------------------------------- */

export const canIResponses: CanIResponse[] = [
  {
    id: 'grapefruit',
    question: 'Can I eat grapefruit?',
    verdict: 'no',
    answer: 'Best to avoid grapefruit.',
    explanation: 'Grapefruit can increase the level of Atorvastatin in your blood, raising the risk of side effects.',
    medication: 'Atorvastatin',
    guidance: 'Choose oranges or berries instead while on this medication.',
  },
  {
    id: 'alcohol',
    question: 'Can I drink alcohol?',
    verdict: 'caution',
    answer: 'A little, with caution.',
    explanation: 'Alcohol can add to the drowsiness from Tylenol PM and may affect blood sugar with Metformin.',
    medication: 'Tylenol PM, Metformin',
    guidance: 'Keep it light, never with Tylenol PM, and stay hydrated.',
  },
  {
    id: 'advil',
    question: 'Can I take Advil?',
    verdict: 'caution',
    answer: 'Occasionally, but be careful.',
    explanation: 'Advil (ibuprofen) can blunt Lisinopril and irritate the stomach with frequent use.',
    medication: 'Lisinopril',
    guidance: 'Prefer acetaminophen for routine aches; use ibuprofen sparingly with food.',
  },
  {
    id: 'tylenol',
    question: 'Can I take Tylenol?',
    verdict: 'caution',
    answer: 'Yes — but watch the total dose.',
    explanation: 'You already have Tylenol Extra Strength and Tylenol PM. Both contain acetaminophen.',
    medication: 'Tylenol Extra Strength, Tylenol PM',
    guidance: 'Stay under 3,000 mg acetaminophen per day across all products.',
  },
  {
    id: 'dayquil',
    question: 'Can I take DayQuil?',
    verdict: 'no',
    answer: 'Skip DayQuil for now.',
    explanation: 'DayQuil contains acetaminophen, adding to your Tylenol products, and a decongestant that can raise blood pressure.',
    medication: 'Tylenol products, Lisinopril',
    guidance: 'Try a single-ingredient remedy and ask your pharmacist.',
  },
  {
    id: 'vitamins',
    question: 'Can I take vitamins?',
    verdict: 'yes',
    answer: 'Yes, generally fine.',
    explanation: 'A standard daily multivitamin does not interact meaningfully with your current medications.',
    medication: 'None',
    guidance: 'Take with food and keep your care team in the loop.',
  },
]

/* -------------------------------------------------------------------------- */
/* OTC Checker                                                                */
/* -------------------------------------------------------------------------- */

export const otcOptions: OtcIngredientInfo[] = [
  {
    id: 'advil',
    name: 'Advil',
    activeIngredients: ['Ibuprofen 200 mg'],
    flags: [
      {
        type: 'interaction',
        severity: 'yellow',
        message: 'May reduce Lisinopril effectiveness and irritate the stomach.',
      },
    ],
  },
  {
    id: 'tylenol',
    name: 'Tylenol',
    activeIngredients: ['Acetaminophen 500 mg'],
    flags: [
      {
        type: 'duplicate',
        severity: 'red',
        message: 'Duplicate: you already take Tylenol Extra Strength & Tylenol PM (acetaminophen).',
      },
    ],
  },
  {
    id: 'nyquil',
    name: 'NyQuil',
    activeIngredients: ['Acetaminophen', 'Dextromethorphan', 'Doxylamine'],
    flags: [
      {
        type: 'duplicate',
        severity: 'red',
        message: 'Contains acetaminophen — stacks with your Tylenol products.',
      },
      {
        type: 'sedation',
        severity: 'yellow',
        message: 'Doxylamine adds drowsiness on top of Tylenol PM.',
      },
    ],
  },
  {
    id: 'benadryl',
    name: 'Benadryl',
    activeIngredients: ['Diphenhydramine 25 mg'],
    flags: [
      {
        type: 'duplicate',
        severity: 'yellow',
        message: 'Same sedating ingredient as Tylenol PM (diphenhydramine).',
      },
      {
        type: 'sedation',
        severity: 'yellow',
        message: 'Can cause strong drowsiness and confusion in older adults.',
      },
    ],
  },
  {
    id: 'dayquil',
    name: 'DayQuil',
    activeIngredients: ['Acetaminophen', 'Dextromethorphan', 'Phenylephrine'],
    flags: [
      {
        type: 'duplicate',
        severity: 'red',
        message: 'Acetaminophen duplicates your Tylenol products.',
      },
      {
        type: 'interaction',
        severity: 'yellow',
        message: 'Phenylephrine can raise blood pressure — caution with Lisinopril.',
      },
    ],
  },
]

/* -------------------------------------------------------------------------- */
/* Travel rules                                                               */
/* -------------------------------------------------------------------------- */

export const travelRules: TravelRule[] = [
  {
    country: 'Japan',
    flag: '🇯🇵',
    status: 'warning',
    summary: '6 medications ready · 1 needs documentation',
    notes: [
      'Carry medications in original labeled bottles.',
      'Bring a copy of your prescriptions.',
      'Some stimulants are restricted — none in your cabinet.',
    ],
  },
  {
    country: 'South Korea',
    flag: '🇰🇷',
    status: 'restricted',
    summary: '5 medications ready · controlled med needs advance authorization',
    notes: [
      'Apply for narcotic import approval before travel if applicable.',
      'Carry original prescription and a physician letter.',
    ],
    medNote: {
      medication: 'Adderall (example controlled med)',
      status: 'Advance authorization required',
      guidance: [
        'Apply for approval before you travel.',
        'Carry the original prescription bottle.',
        'Bring a signed physician letter.',
      ],
      officialUrl: 'https://www.mfds.go.kr',
    },
  },
  {
    country: 'United Arab Emirates',
    flag: '🇦🇪',
    status: 'restricted',
    summary: 'Controlled medication documentation required',
    notes: [
      'Register controlled medications before arrival.',
      'Carry a doctor letter and prescriptions for all meds.',
    ],
  },
  {
    country: 'Singapore',
    flag: '🇸🇬',
    status: 'warning',
    summary: 'Review quantity limits before you go',
    notes: [
      'Bring no more than a reasonable personal supply.',
      'Carry prescriptions for all medications.',
    ],
  },
  {
    country: 'United Kingdom',
    flag: '🇬🇧',
    status: 'ready',
    summary: 'All medications ready to travel',
    notes: [
      'Keep meds in carry-on in original packaging.',
      'A prescription copy is recommended but not required.',
    ],
  },
]

export const travelChecklist: string[] = [
  'Bring original prescription bottles',
  "Bring a doctor's letter",
  'Carry medications in your carry-on',
  'Pack enough medication for the whole trip',
  'Check rules for any transit countries',
  'Review destination medication rules',
]

/* -------------------------------------------------------------------------- */
/* Family notification log                                                    */
/* -------------------------------------------------------------------------- */

export const notificationSeed: NotificationEntry[] = [
  { id: 'n1', recipient: 'Emma', relation: 'Daughter', timestamp: iso(addDays(NOW, -3)) + ' 08:14', message: 'Missed morning dose', medication: 'Lisinopril 10 mg' },
  { id: 'n2', recipient: 'Emma', relation: 'Daughter', timestamp: iso(addDays(NOW, -8)) + ' 18:40', message: 'Missed evening dose', medication: 'Metformin 500 mg' },
  { id: 'n3', recipient: 'Emma', relation: 'Daughter', timestamp: iso(addDays(NOW, -12)) + ' 21:20', message: 'Snoozed dose', medication: 'Atorvastatin 20 mg' },
  { id: 'n4', recipient: 'Emma', relation: 'Daughter', timestamp: iso(addDays(NOW, -19)) + ' 08:05', message: 'Refill running low', medication: 'Lisinopril 10 mg' },
  { id: 'n5', recipient: 'Emma', relation: 'Daughter', timestamp: iso(addDays(NOW, -26)) + ' 08:22', message: 'Missed morning dose', medication: 'Metformin 500 mg' },
  { id: 'n6', recipient: 'Emma', relation: 'Daughter', timestamp: iso(addDays(NOW, -33)) + ' 09:00', message: 'All doses taken — great day!', medication: 'Daily summary' },
  { id: 'n7', recipient: 'Emma', relation: 'Daughter', timestamp: iso(addDays(NOW, -41)) + ' 21:10', message: 'Missed evening dose', medication: 'Atorvastatin 20 mg' },
  { id: 'n8', recipient: 'Emma', relation: 'Daughter', timestamp: iso(addDays(NOW, -52)) + ' 08:30', message: 'Snoozed dose', medication: 'Lisinopril 10 mg' },
  { id: 'n9', recipient: 'Emma', relation: 'Daughter', timestamp: iso(addDays(NOW, -58)) + ' 18:15', message: 'Missed dinner dose', medication: 'Metformin 500 mg' },
]

/* -------------------------------------------------------------------------- */
/* Seeded adherence history                                                   */
/* -------------------------------------------------------------------------- */

function hashSeed(str: string): number {
  let h = 1779033703 ^ str.length
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  return h >>> 0
}

function mulberry32(seed: number): () => number {
  let a = seed
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function generateAdherenceHistory(medId: string, months = 24): AdherenceDay[] {
  const rand = mulberry32(hashSeed(medId))
  const totalDays = Math.round(months * 30.4)
  const start = addDays(NOW, -(totalDays - 1))
  const days: AdherenceDay[] = []

  const roughPatchStart = totalDays - Math.round(6 * 30.4)
  const roughPatchEnd = roughPatchStart + 10
  const streakStart = totalDays - 21

  for (let i = 0; i < totalDays; i++) {
    const date = addDays(start, i)
    const dow = date.getDay()
    const isWeekend = dow === 0 || dow === 6

    let takenChance = 0.94
    if (isWeekend) takenChance -= 0.06
    if (i >= roughPatchStart && i < roughPatchEnd) takenChance -= 0.55
    if (i >= streakStart) takenChance = 1

    const roll = rand()
    let status: AdherenceDay['status']
    if (roll < takenChance) {
      status = 'taken'
    } else {
      status = rand() < 0.6 ? 'missed' : 'skipped'
    }

    days.push({ date: iso(date), status })
  }

  return days
}

export function monthlyAdherence(history: AdherenceDay[]): MonthlyAdherence[] {
  const buckets = new Map<string, { taken: number; missed: number; skipped: number }>()
  for (const day of history) {
    const month = day.date.slice(0, 7)
    if (!buckets.has(month)) buckets.set(month, { taken: 0, missed: 0, skipped: 0 })
    buckets.get(month)![day.status] += 1
  }
  return Array.from(buckets.entries()).map(([month, counts]) => {
    const total = counts.taken + counts.missed + counts.skipped
    return {
      month,
      taken: counts.taken,
      missed: counts.missed,
      skipped: counts.skipped,
      rate: total ? Math.round((counts.taken / total) * 100) : 0,
    }
  })
}

export function last7Days(history: AdherenceDay[]): AdherenceDay[] {
  return history.slice(-7)
}

export function overallAdherenceRate(history: AdherenceDay[]): number {
  if (!history.length) return 0
  const taken = history.filter((d) => d.status === 'taken').length
  return Math.round((taken / history.length) * 100)
}

export function currentStreak(history: AdherenceDay[]): number {
  let streak = 0
  for (let i = history.length - 1; i >= 0; i--) {
    if (history[i].status === 'taken') streak++
    else break
  }
  return streak
}
