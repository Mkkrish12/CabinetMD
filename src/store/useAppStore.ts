import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { DoseStatus, Medication, NotificationEntry, TravelRule } from '@/types'
import { demoMedications, notificationSeed, patient, travelRules } from '@/data/mockData'

export interface TravelPlan {
  destination: string
  startDate: string
  endDate: string
  days: number
}

interface AppState {
  patient: typeof patient
  medications: Medication[]
  doseLog: Record<string, DoseStatus>
  notifications: NotificationEntry[]
  hasLoadedDemo: boolean
  onboardingDone: boolean
  travelPlan: TravelPlan | null

  addMedication: (med: Medication) => void
  updateMedication: (id: string, patch: Partial<Medication>) => void
  deleteMedication: (id: string) => void
  toggleReminder: (id: string) => void
  setDoseStatus: (medId: string, time: string, status: DoseStatus) => void
  addNotification: (entry: NotificationEntry) => void
  loadDemoCabinet: () => void
  resetDemo: () => void
  setTravelPlan: (plan: TravelPlan | null) => void
  completeOnboarding: () => void
}

export function todayKey(medId: string, time: string): string {
  const today = new Date().toISOString().slice(0, 10)
  return `${today}:${medId}:${time}`
}

export function makeId(prefix = 'med'): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      patient,
      medications: [],
      doseLog: {},
      notifications: notificationSeed,
      hasLoadedDemo: false,
      onboardingDone: false,
      travelPlan: null,

      addMedication: (med) =>
        set((s) => ({ medications: [med, ...s.medications] })),

      updateMedication: (id, patch) =>
        set((s) => ({
          medications: s.medications.map((m) => (m.id === id ? { ...m, ...patch } : m)),
        })),

      deleteMedication: (id) =>
        set((s) => ({ medications: s.medications.filter((m) => m.id !== id) })),

      toggleReminder: (id) =>
        set((s) => ({
          medications: s.medications.map((m) =>
            m.id === id ? { ...m, reminderEnabled: !m.reminderEnabled } : m,
          ),
        })),

      setDoseStatus: (medId, time, status) =>
        set((s) => ({ doseLog: { ...s.doseLog, [todayKey(medId, time)]: status } })),

      addNotification: (entry) =>
        set((s) => ({ notifications: [entry, ...s.notifications] })),

      loadDemoCabinet: () =>
        set(() => ({
          medications: demoMedications.map((m) => ({ ...m })),
          hasLoadedDemo: true,
        })),

      resetDemo: () =>
        set(() => ({
          medications: [],
          doseLog: {},
          notifications: notificationSeed,
          hasLoadedDemo: false,
          travelPlan: null,
        })),

      setTravelPlan: (plan) => set(() => ({ travelPlan: plan })),

      completeOnboarding: () => set(() => ({ onboardingDone: true })),
    }),
    {
      name: 'cabinetmd',
      version: 1,
    },
  ),
)

export function getTravelRules(): TravelRule[] {
  return travelRules
}
