import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Loader2, Sparkles, X } from 'lucide-react'
import { useGemmaStore, type GemmaStatus } from '@/store/useGemmaStore'
import { checkGemmaHealth } from '@/lib/gemma'
import { Button } from '@/components/ui/Button'
import { Field, Input } from '@/components/ui/Input'
import { Switch } from '@/components/ui/Switch'
import { cn } from '@/lib/utils'

const statusMeta: Record<GemmaStatus, { dot: string; label: string }> = {
  unknown: { dot: 'bg-slate-300', label: 'Gemma' },
  checking: { dot: 'bg-warning animate-pulse', label: 'Checking…' },
  online: { dot: 'bg-success', label: 'Gemma live' },
  offline: { dot: 'bg-danger', label: 'Gemma offline' },
}

export function GemmaBadge() {
  const [open, setOpen] = useState(false)
  const enabled = useGemmaStore((s) => s.enabled)
  const status = useGemmaStore((s) => s.status)
  const meta = enabled ? statusMeta[status] : { dot: 'bg-slate-300', label: 'AI off' }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink-soft shadow-soft"
      >
        <span className={cn('h-2 w-2 rounded-full', meta.dot)} />
        {meta.label}
      </button>
      <AnimatePresence>{open && <GemmaSettings onClose={() => setOpen(false)} />}</AnimatePresence>
    </>
  )
}

function GemmaSettings({ onClose }: { onClose: () => void }) {
  const { enabled, provider, baseUrl, model, visionModel, apiKey, googleModel, status, lastError, setConfig } =
    useGemmaStore()
  const [form, setForm] = useState({ enabled, provider, baseUrl, model, visionModel, apiKey, googleModel })
  const [testing, setTesting] = useState(false)

  const save = () => {
    setConfig(form)
    onClose()
  }

  const test = async () => {
    setConfig(form)
    setTesting(true)
    await checkGemmaHealth()
    setTesting(false)
  }

  return (
    <motion.div
      className="absolute inset-0 z-[70] flex items-end justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-ink/40" onClick={onClose} />
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 340, damping: 34 }}
        className="no-scrollbar relative max-h-[85%] w-full overflow-y-auto rounded-t-[2rem] bg-bg p-5 pb-8"
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-primary text-white">
              <Sparkles className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-bold text-ink">Gemma AI</h2>
          </div>
          <button onClick={onClose} className="rounded-xl p-2 text-muted hover:bg-slate-100" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-4 flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-ink">Use Gemma</p>
            <p className="text-xs text-ink-soft">Local AI for voice, chat, audit & scanning</p>
          </div>
          <Switch checked={form.enabled} onChange={(v) => setForm((f) => ({ ...f, enabled: v }))} label="Toggle Gemma" />
        </div>

        <div className="mb-4">
          <span className="mb-1.5 block text-sm font-semibold text-ink-soft">Provider</span>
          <div className="grid grid-cols-2 gap-2">
            {([
              { id: 'ollama', label: 'Ollama (local)' },
              { id: 'google', label: 'Google API' },
            ] as const).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setForm((f) => ({ ...f, provider: p.id }))}
                className={cn(
                  'h-11 rounded-2xl border text-sm font-semibold transition-colors',
                  form.provider === p.id
                    ? 'border-primary bg-primary-soft text-primary-hover'
                    : 'border-slate-200 bg-white text-ink-soft',
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {form.provider === 'ollama' ? (
          <div className="space-y-4">
            <Field label="Ollama endpoint" hint="Where your local Gemma server runs">
              <Input value={form.baseUrl} onChange={(e) => setForm((f) => ({ ...f, baseUrl: e.target.value }))} placeholder="http://localhost:11434" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Text model">
                <Input value={form.model} onChange={(e) => setForm((f) => ({ ...f, model: e.target.value }))} placeholder="gemma3" />
              </Field>
              <Field label="Vision model">
                <Input value={form.visionModel} onChange={(e) => setForm((f) => ({ ...f, visionModel: e.target.value }))} placeholder="gemma3" />
              </Field>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <Field label="Google API key" hint="From Google AI Studio (aistudio.google.com/apikey)">
              <Input
                type="password"
                value={form.apiKey}
                onChange={(e) => setForm((f) => ({ ...f, apiKey: e.target.value }))}
                placeholder="AIza..."
              />
            </Field>
            <Field label="Gemma model" hint="e.g. gemma-3-27b-it, gemma-3-12b-it, gemma-3-4b-it">
              <Input value={form.googleModel} onChange={(e) => setForm((f) => ({ ...f, googleModel: e.target.value }))} placeholder="gemma-3-27b-it" />
            </Field>
          </div>
        )}

        <div className="mt-4 rounded-2xl bg-white p-3 shadow-soft">
          <div className="flex items-center gap-2 text-sm">
            <span className={cn('h-2.5 w-2.5 rounded-full', statusMeta[status].dot)} />
            <span className="font-semibold text-ink">Status: {statusMeta[status].label}</span>
          </div>
          {lastError && <p className="mt-1 text-xs text-danger">{lastError}</p>}
          {status === 'online' && !lastError && (
            <p className="mt-1 flex items-center gap-1 text-xs text-success">
              <Check className="h-3.5 w-3.5" /> Connected to Gemma.
            </p>
          )}
        </div>

        <details className="mt-4 rounded-2xl bg-primary-soft/40 p-4 text-sm text-ink-soft">
          <summary className="cursor-pointer font-semibold text-ink">Setup instructions</summary>
          {form.provider === 'ollama' ? (
            <ol className="mt-2 list-decimal space-y-1 pl-4">
              <li>Install Ollama from ollama.com</li>
              <li>Run: <code className="rounded bg-white px-1">ollama pull gemma3</code></li>
              <li>Allow the browser: set <code className="rounded bg-white px-1">OLLAMA_ORIGINS=*</code> then restart Ollama</li>
              <li>Click "Test connection" below</li>
            </ol>
          ) : (
            <ol className="mt-2 list-decimal space-y-1 pl-4">
              <li>Get a key at <code className="rounded bg-white px-1">aistudio.google.com/apikey</code></li>
              <li>Paste it above (or set <code className="rounded bg-white px-1">VITE_GEMMA_API_KEY</code> in .env)</li>
              <li>Pick a Gemma model, e.g. <code className="rounded bg-white px-1">gemma-3-27b-it</code></li>
              <li>Click "Test connection" below</li>
            </ol>
          )}
        </details>

        <div className="mt-5 flex gap-3">
          <Button variant="outline" className="flex-1 gap-2" onClick={test} disabled={testing}>
            {testing ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Test connection
          </Button>
          <Button className="flex-1" onClick={save}>
            Save
          </Button>
        </div>
      </motion.div>
    </motion.div>
  )
}
