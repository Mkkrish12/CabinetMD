import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type GemmaStatus = 'unknown' | 'checking' | 'online' | 'offline'
export type GemmaProvider = 'ollama' | 'google'

const ENV = import.meta.env

const DEFAULTS = {
  provider: ((ENV.VITE_GEMMA_PROVIDER as GemmaProvider) || 'ollama') as GemmaProvider,
  baseUrl: (ENV.VITE_OLLAMA_URL as string) || 'http://localhost:11434',
  model: (ENV.VITE_GEMMA_MODEL as string) || 'gemma3',
  visionModel: (ENV.VITE_GEMMA_VISION_MODEL as string) || 'gemma3',
  apiKey: (ENV.VITE_GEMMA_API_KEY as string) || '',
  googleModel: (ENV.VITE_GOOGLE_MODEL as string) || 'gemma-3-27b-it',
}

interface GemmaState {
  enabled: boolean
  provider: GemmaProvider
  // Ollama (local)
  baseUrl: string
  model: string
  visionModel: string
  // Google AI Studio / Gemini API (hosted)
  apiKey: string
  googleModel: string
  // Runtime
  status: GemmaStatus
  lastError: string | null
  setConfig: (
    patch: Partial<
      Pick<
        GemmaState,
        'enabled' | 'provider' | 'baseUrl' | 'model' | 'visionModel' | 'apiKey' | 'googleModel'
      >
    >,
  ) => void
  setStatus: (status: GemmaStatus, error?: string | null) => void
}

export const useGemmaStore = create<GemmaState>()(
  persist(
    (set) => ({
      enabled: true,
      ...DEFAULTS,
      status: 'unknown',
      lastError: null,
      setConfig: (patch) => set((s) => ({ ...s, ...patch, status: 'unknown' })),
      setStatus: (status, error = null) => set({ status, lastError: error }),
    }),
    { name: 'cabinetmd-gemma', version: 2 },
  ),
)
