export type MedType = 'Rx' | 'OTC'

export type PillShape = 'round' | 'oval' | 'capsule'

export interface PillColorShape {
  shape: PillShape
  color: string
  secondColor?: string
}

export interface Medication {
  id: string
  name: string
  activeIngredient: string
  strength: string
  dose: string
  form: string
  type: MedType
  frequency: string
  instructions: string
  timesOfDay: string[]
  reminderTime: string
  reminderEnabled: boolean
  conditionTreated: string
  prescriber: string
  pharmacy: string
  startDate: string
  expiration: string
  refills: number
  quantity: number
  pillsRemaining: number
  pillColorShape: PillColorShape
  plainLanguageSummary: string
  commonSideEffects: string[]
  notes: string
}

export type DoseStatus = 'taken' | 'missed' | 'skipped' | 'snoozed' | 'pending'

export interface AdherenceDay {
  date: string
  status: 'taken' | 'missed' | 'skipped'
}

export interface MonthlyAdherence {
  month: string
  taken: number
  missed: number
  skipped: number
  rate: number
}

export interface Caregiver {
  name: string
  relation: string
  phone: string
}

export interface Patient {
  name: string
  firstName: string
  age: number
  caregiver: Caregiver
}

export type Severity = 'red' | 'yellow' | 'green'

export interface SafetyBriefItem {
  id: string
  icon: string
  category: string
  headline: string
  detail: string
  medication?: string
  tone: Severity
}

export interface AuditFinding {
  id: string
  severity: Severity
  title: string
  detail: string
  medication: string
  action: string
}

export interface CanIResponse {
  id: string
  question: string
  verdict: 'yes' | 'no' | 'caution'
  answer: string
  explanation: string
  medication: string
  guidance: string
}

export interface OtcIngredientInfo {
  id: string
  name: string
  activeIngredients: string[]
  flags: {
    type: 'duplicate' | 'interaction' | 'sedation'
    severity: Severity
    message: string
  }[]
}

export interface TravelRule {
  country: string
  flag: string
  status: 'ready' | 'warning' | 'restricted'
  summary: string
  notes: string[]
  medNote?: {
    medication: string
    status: string
    guidance: string[]
    officialUrl: string
  }
}

export interface NotificationEntry {
  id: string
  recipient: string
  relation: string
  timestamp: string
  message: string
  medication: string
}
