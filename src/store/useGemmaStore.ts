import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type GemmaStatus = 'unknown' | 'checking' | 'online' | 'offline'

interface GemmaState {
  enabled: boolean
  baseUrl: string
  model: string
  visionModel: string
  status: GemmaStatus
  lastError: string | null
  setConfig: (patch: Partial<Pick<GemmaState, 'enabled' | 'baseUrl' | 'model' | 'visionModel'>>) => void
  setStatus: (status: GemmaStatus, error?: string | null) => void
}

export const useGemmaStore = create<GemmaState>()(
  persist(
    (set) => ({
      enabled: true,
      baseUrl: 'http://localhost:11434',
      model: 'gemma3',
      visionModel: 'gemma3',
      status: 'unknown',
      lastError: null,
      setConfig: (patch) => set((s) => ({ ...s, ...patch, status: 'unknown' })),
      setStatus: (status, error = null) => set({ status, lastError: error }),
    }),
    { name: 'cabinetmd-gemma', version: 1 },
  ),
)
