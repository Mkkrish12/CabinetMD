import { useGemmaStore } from '@/store/useGemmaStore'
import type { AuditFinding, CanIResponse, Medication, SafetyBriefItem, Severity } from '@/types'

type MedDraft = Partial<Medication>

interface ChatOptions {
  system?: string
  prompt: string
  images?: string[]
  json?: boolean
  model?: string
  temperature?: number
  timeoutMs?: number
}

const GOOGLE_BASE = 'https://generativelanguage.googleapis.com/v1beta'

function cfg() {
  return useGemmaStore.getState()
}

/** Is Gemma turned on in settings? (Does not guarantee it is reachable.) */
export function gemmaEnabled(): boolean {
  return cfg().enabled
}

async function withTimeout(input: RequestInfo, init: RequestInit, timeoutMs: number) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), timeoutMs)
  try {
    return await fetch(input, { ...init, signal: ctrl.signal })
  } finally {
    clearTimeout(timer)
  }
}

/* -------------------------------------------------------------------------- */
/* Provider: Ollama (local)                                                   */
/* -------------------------------------------------------------------------- */

async function ollamaChat(opts: ChatOptions): Promise<string> {
  const { baseUrl, model: defaultModel } = cfg()
  const model = opts.model ?? defaultModel
  const messages: Record<string, unknown>[] = []
  if (opts.system) messages.push({ role: 'system', content: opts.system })
  messages.push({
    role: 'user',
    content: opts.prompt,
    ...(opts.images?.length ? { images: opts.images } : {}),
  })

  const res = await withTimeout(
    `${baseUrl}/api/chat`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages,
        stream: false,
        ...(opts.json ? { format: 'json' } : {}),
        options: { temperature: opts.temperature ?? 0.2 },
      }),
    },
    opts.timeoutMs ?? 30000,
  )

  if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`)
  const data = (await res.json()) as { message?: { content?: string } }
  const content = data.message?.content
  if (!content) throw new Error('Empty response from Gemma')
  return content
}

/* -------------------------------------------------------------------------- */
/* Provider: Google AI Studio / Gemini API (hosted, key-based)                */
/* -------------------------------------------------------------------------- */

async function googleChat(opts: ChatOptions): Promise<string> {
  const { apiKey, googleModel } = cfg()
  if (!apiKey) throw new Error('Missing Google API key')

  // Gemma models have no system role, so fold the system prompt into the user turn.
  const text = opts.system ? `${opts.system}\n\n${opts.prompt}` : opts.prompt
  const parts: Record<string, unknown>[] = [{ text }]
  for (const b64 of opts.images ?? []) {
    parts.push({ inline_data: { mime_type: 'image/jpeg', data: b64 } })
  }

  const res = await withTimeout(
    `${GOOGLE_BASE}/models/${googleModel}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: { temperature: opts.temperature ?? 0.2 },
      }),
    },
    opts.timeoutMs ?? 30000,
  )

  if (!res.ok) {
    let detail = `HTTP ${res.status}`
    try {
      const err = (await res.json()) as { error?: { message?: string } }
      if (err.error?.message) detail = err.error.message
    } catch {
      /* ignore */
    }
    throw new Error(`Google API: ${detail}`)
  }

  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[]
  }
  const content = (data.candidates?.[0]?.content?.parts ?? [])
    .map((p) => p.text ?? '')
    .join('')
    .trim()
  if (!content) throw new Error('Empty response from Gemma')
  return content
}

/** Route a chat request to the configured provider. */
async function chat(opts: ChatOptions): Promise<string> {
  return cfg().provider === 'google' ? googleChat(opts) : ollamaChat(opts)
}

/* -------------------------------------------------------------------------- */
/* Health check                                                               */
/* -------------------------------------------------------------------------- */

export async function checkGemmaHealth(): Promise<boolean> {
  const { provider, baseUrl, model, apiKey, googleModel, setStatus } = cfg()
  setStatus('checking')
  try {
    if (provider === 'google') {
      if (!apiKey) throw new Error('Add a Google API key to connect')
      const res = await withTimeout(
        `${GOOGLE_BASE}/models/${googleModel}?key=${encodeURIComponent(apiKey)}`,
        { method: 'GET' },
        6000,
      )
      if (!res.ok) {
        const err = (await res.json().catch(() => null)) as { error?: { message?: string } } | null
        throw new Error(err?.error?.message || `HTTP ${res.status}`)
      }
      setStatus('online', null)
      return true
    }

    const res = await withTimeout(`${baseUrl}/api/tags`, { method: 'GET' }, 4000)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = (await res.json()) as { models?: { name: string }[] }
    const names = (data.models ?? []).map((m) => m.name)
    const hasModel = names.some((n) => n.startsWith(model))
    setStatus('online', hasModel ? null : `Model "${model}" not pulled. Run: ollama pull ${model}`)
    return true
  } catch (err) {
    setStatus('offline', err instanceof Error ? err.message : 'Cannot reach Gemma')
    return false
  }
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function parseJson<T>(raw: string): T {
  let text = raw.trim()
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i)
  if (fence) text = fence[1].trim()
  const first = text.indexOf('{')
  const firstArr = text.indexOf('[')
  const start = firstArr !== -1 && (firstArr < first || first === -1) ? firstArr : first
  if (start > 0) text = text.slice(start)
  return JSON.parse(text) as T
}

function medContext(meds: Medication[]): string {
  if (!meds.length) return 'The user currently has no medications listed.'
  return meds
    .map(
      (m) =>
        `- ${m.name} ${m.strength} (${m.type}); active ingredient: ${m.activeIngredient}; for ${m.conditionTreated || 'unspecified'}; ${m.frequency}`,
    )
    .join('\n')
}

/* -------------------------------------------------------------------------- */
/* Feature calls                                                              */
/* -------------------------------------------------------------------------- */

export async function gemmaExtractMedication(transcript: string): Promise<MedDraft> {
  const raw = await chat({
    json: true,
    system:
      'You extract structured medication data from a spoken sentence. Return ONLY JSON with keys: name (string), activeIngredient (string), strength (e.g. "500 mg"), form (Tablet/Capsule/Liquid), type ("Rx" or "OTC"), frequency (short phrase), instructions (one sentence), timesPerDay (integer 1-4). Use empty string if unknown.',
    prompt: `Sentence: "${transcript}"`,
    timeoutMs: 25000,
  })
  const j = parseJson<{
    name?: string
    activeIngredient?: string
    strength?: string
    form?: string
    type?: string
    frequency?: string
    instructions?: string
    timesPerDay?: number
  }>(raw)

  const perDay = Math.min(4, Math.max(1, Number(j.timesPerDay) || 1))
  return {
    name: j.name || 'New medication',
    activeIngredient: j.activeIngredient || j.name || '',
    strength: j.strength || '',
    form: j.form || 'Tablet',
    type: j.type === 'OTC' ? 'OTC' : 'Rx',
    frequency: j.frequency || 'Once daily',
    instructions: j.instructions || '',
    reminderEnabled: true,
    reminderTime: '08:00',
    timesOfDay: perDay === 2 ? ['8:00 AM', '6:30 PM'] : perDay >= 3 ? ['8:00 AM', '1:00 PM', '6:30 PM'] : ['8:00 AM'],
    quantity: perDay * 30,
  }
}

export async function gemmaExtractFromImage(base64: string): Promise<MedDraft> {
  const { visionModel } = cfg()
  const raw = await chat({
    model: visionModel,
    json: true,
    images: [base64],
    system:
      'You read a photo of a prescription or medication label. Return ONLY JSON with keys: name, activeIngredient, strength, form, type ("Rx"/"OTC"), frequency, instructions, refills (integer), quantity (integer). Use empty string / 0 if not visible.',
    prompt: 'Extract the medication details from this label image.',
    timeoutMs: 60000,
  })
  const j = parseJson<Record<string, unknown>>(raw)
  return {
    name: String(j.name || 'New medication'),
    activeIngredient: String(j.activeIngredient || j.name || ''),
    strength: String(j.strength || ''),
    form: String(j.form || 'Tablet'),
    type: j.type === 'OTC' ? 'OTC' : 'Rx',
    frequency: String(j.frequency || 'Once daily'),
    instructions: String(j.instructions || ''),
    refills: Number(j.refills) || 0,
    quantity: Number(j.quantity) || 30,
    reminderEnabled: true,
    reminderTime: '08:00',
    timesOfDay: ['8:00 AM'],
  }
}

export async function gemmaAskCanI(
  question: string,
  meds: Medication[],
): Promise<Omit<CanIResponse, 'id'>> {
  const raw = await chat({
    json: true,
    system:
      'You are a cautious medication safety assistant. Given the user\'s medications and a "Can I...?" question, respond ONLY as JSON with keys: verdict ("yes"|"caution"|"no"), answer (short sentence), explanation (one sentence why), medication (which of their meds is relevant, or "None"), guidance (one practical tip). Never give a definitive medical diagnosis; keep it general and safe.',
    prompt: `User medications:\n${medContext(meds)}\n\nQuestion: ${question}`,
    timeoutMs: 25000,
  })
  const j = parseJson<Partial<CanIResponse>>(raw)
  return {
    question,
    verdict: j.verdict === 'yes' || j.verdict === 'no' ? j.verdict : 'caution',
    answer: j.answer || 'It depends — check with your pharmacist.',
    explanation: j.explanation || '',
    medication: j.medication || 'None',
    guidance: j.guidance || '',
  }
}

export async function gemmaAudit(meds: Medication[]): Promise<AuditFinding[]> {
  const raw = await chat({
    json: true,
    system:
      'You audit a medication list for safety. Return ONLY JSON: {"findings":[{"severity":"red"|"yellow"|"green","title":string,"detail":string,"medication":string,"action":string}]}. Look for expired meds, duplicate active ingredients, possible interactions, and low inventory. Include at least one "green" positive if things look fine.',
    prompt: `Today is ${new Date().toISOString().slice(0, 10)}.\nMedications (with expiration & pills remaining):\n${meds
      .map((m) => `- ${m.name} ${m.strength} (${m.activeIngredient}); expires ${m.expiration}; ${m.pillsRemaining} left`)
      .join('\n')}`,
    timeoutMs: 35000,
  })
  const j = parseJson<{ findings?: Partial<AuditFinding>[] }>(raw)
  return (j.findings ?? []).map((f, i) => ({
    id: `g-${i}`,
    severity: (['red', 'yellow', 'green'].includes(f.severity as string) ? f.severity : 'yellow') as Severity,
    title: f.title || 'Finding',
    detail: f.detail || '',
    medication: f.medication || '',
    action: f.action || '',
  }))
}

export async function gemmaSafetyBrief(meds: Medication[]): Promise<SafetyBriefItem[]> {
  const raw = await chat({
    json: true,
    system:
      'You create a short daily medication safety brief. Return ONLY JSON: {"items":[{"category":"Food"|"Coffee"|"Alcohol"|"OTC"|"Timing","headline":string,"detail":string,"medication":string,"tone":"red"|"yellow"|"green"}]}. Keep each detail to one short sentence. Focus on food/drink/OTC/timing interactions relevant to the meds.',
    prompt: `User medications:\n${medContext(meds)}`,
    timeoutMs: 30000,
  })
  const j = parseJson<{ items?: Partial<SafetyBriefItem>[] }>(raw)
  const iconFor: Record<string, string> = {
    Food: '🍊', Coffee: '☕', Alcohol: '🍺', OTC: '💊', Timing: '⏰',
  }
  return (j.items ?? []).map((it, i) => ({
    id: `g-${i}`,
    icon: iconFor[it.category as string] ?? '💡',
    category: it.category || 'Tip',
    headline: it.headline || '',
    detail: it.detail || '',
    medication: it.medication || undefined,
    tone: (['red', 'yellow', 'green'].includes(it.tone as string) ? it.tone : 'green') as Severity,
  }))
}

export async function gemmaSummarize(name: string, strength: string, condition?: string): Promise<string> {
  const raw = await chat({
    system:
      'Explain a medication to an older adult in one warm, plain-language sentence (max 30 words). No markdown, no disclaimers.',
    prompt: `Medication: ${name} ${strength}${condition ? ` for ${condition}` : ''}.`,
    timeoutMs: 20000,
    temperature: 0.4,
  })
  return raw.trim().replace(/^["']|["']$/g, '')
}
