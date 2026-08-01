import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  Camera,
  Check,
  FileText,
  Keyboard,
  Loader2,
  Mic,
  MicOff,
  Sparkles,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { ScanLoader } from '@/components/ScanLoader'
import { MedForm, type MedDraft } from '@/components/MedForm'
import { PillIcon } from '@/components/PillIcon'
import { useAppStore } from '@/store/useAppStore'
import { useToastStore } from '@/store/useToastStore'
import { useGemmaStore } from '@/store/useGemmaStore'
import { demoMedications } from '@/data/mockData'
import { celebrate } from '@/lib/confetti'
import { parseTranscript } from '@/lib/voice'
import { gemmaExtractFromImage, gemmaExtractMedication, gemmaSummarize } from '@/lib/gemma'
import { fileToBase64 } from '@/lib/image'
import type { Medication } from '@/types'

type Mode = 'menu' | 'cabinet' | 'prescription' | 'voice' | 'manual'
type Phase = 'input' | 'scanning' | 'thinking' | 'review'

const methods = [
  { id: 'cabinet', icon: Camera, title: 'Scan Medicine Cabinet', desc: 'Snap a shelf, we detect every bottle', grad: 'from-primary to-teal-400' },
  { id: 'prescription', icon: FileText, title: 'Scan Prescription', desc: 'Read the label with AI OCR', grad: 'from-indigo-500 to-blue-400' },
  { id: 'voice', icon: Mic, title: 'Add by Voice', desc: 'Just say what you take', grad: 'from-accent to-amber-400' },
  { id: 'manual', icon: Keyboard, title: 'Manual Entry', desc: 'Type the details yourself', grad: 'from-slate-700 to-slate-500' },
] as const

function futureDate(months: number): string {
  const d = new Date()
  d.setMonth(d.getMonth() + months)
  return d.toISOString().slice(0, 10)
}

const rxOcrResult: MedDraft = {
  name: 'Sertraline',
  activeIngredient: 'Sertraline HCl',
  strength: '50 mg',
  form: 'Tablet',
  type: 'Rx',
  frequency: 'Once daily',
  instructions: 'Take 1 tablet by mouth every morning.',
  refills: 3,
  quantity: 30,
  prescriber: 'Dr. Priya Menon',
  pharmacy: 'Cornerstone Pharmacy',
  conditionTreated: 'Mood support',
  reminderTime: '08:00',
  reminderEnabled: true,
  timesOfDay: ['8:00 AM'],
  expiration: futureDate(12),
  pillColorShape: { shape: 'oval', color: '#fde68a' },
}

export function AddMedication() {
  const navigate = useNavigate()
  const addMedication = useAppStore((s) => s.addMedication)
  const updateMedication = useAppStore((s) => s.updateMedication)
  const loadDemoCabinet = useAppStore((s) => s.loadDemoCabinet)
  const pushToast = useToastStore((s) => s.push)

  const gemmaOn = useGemmaStore((s) => s.enabled)

  const [mode, setMode] = useState<Mode>('menu')
  const [phase, setPhase] = useState<Phase>('input')
  const [draft, setDraft] = useState<MedDraft | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [imageB64, setImageB64] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const reset = () => {
    setMode('menu')
    setPhase('input')
    setDraft(null)
    setImagePreview(null)
    setImageB64(null)
  }

  const resolveVoiceDraft = async (text: string) => {
    setPhase('thinking')
    let result: MedDraft
    try {
      result = gemmaOn ? await gemmaExtractMedication(text) : parseTranscript(text)
    } catch {
      result = parseTranscript(text)
    }
    setDraft(result)
    setPhase('review')
  }

  const resolvePrescriptionDraft = async () => {
    setPhase('thinking')
    let result: MedDraft = rxOcrResult
    try {
      if (gemmaOn && imageB64) result = await gemmaExtractFromImage(imageB64)
    } catch {
      result = rxOcrResult
    }
    setDraft(result)
    setPhase('review')
  }

  const finishSingle = (med: Medication) => {
    addMedication(med)
    celebrate()
    pushToast({ tone: 'success', title: 'Medication added', description: `${med.name} is in your cabinet.` })
    if (gemmaOn && med.plainLanguageSummary.startsWith('Added to your cabinet')) {
      gemmaSummarize(med.name, med.strength, med.conditionTreated)
        .then((summary) => summary && updateMedication(med.id, { plainLanguageSummary: summary }))
        .catch(() => {})
    }
    navigate('/cabinet')
  }

  const onPickImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImagePreview(URL.createObjectURL(file))
      fileToBase64(file)
        .then(setImageB64)
        .catch(() => setImageB64(null))
    }
    setPhase('scanning')
  }

  /* --------------------------- Menu --------------------------- */
  if (mode === 'menu') {
    return (
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Add a medication</h1>
        <p className="mb-5 mt-1 text-sm text-ink-soft">Choose the easiest way for you.</p>
        <div className="grid gap-3">
          {methods.map((m, i) => (
            <motion.button
              key={m.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setMode(m.id)
                setPhase(m.id === 'manual' ? 'review' : 'input')
                if (m.id === 'voice') setDraft(null)
              }}
              className="text-left"
            >
              <Card className="flex items-center gap-4 p-4">
                <div className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${m.grad} text-white shadow-soft`}>
                  <m.icon className="h-7 w-7" />
                </div>
                <div className="flex-1">
                  <p className="text-[16px] font-bold text-ink">{m.title}</p>
                  <p className="text-sm text-ink-soft">{m.desc}</p>
                </div>
              </Card>
            </motion.button>
          ))}
        </div>
      </div>
    )
  }

  const activeMethod = methods.find((m) => m.id === mode)!

  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <button
          onClick={reset}
          className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white shadow-soft"
          aria-label="Back"
        >
          <ArrowLeft className="h-5 w-5 text-ink" />
        </button>
        <h2 className="text-lg font-bold text-ink">{activeMethod.title}</h2>
      </div>

      <AnimatePresence mode="wait">
        {/* -------------------- CABINET SCAN -------------------- */}
        {mode === 'cabinet' && (
          <motion.div key="cabinet" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {phase === 'input' && (
              <UploadPrompt
                icon={Camera}
                title="Scan your medicine cabinet"
                desc="Take or upload a photo of your shelf. Our AI will detect each medication."
                onPick={() => fileRef.current?.click()}
              />
            )}
            {phase === 'scanning' && (
              <ScanLoader
                title="Scanning cabinet…"
                steps={['Reading labels…', 'Identifying medications…', 'Checking expiration…', 'Reviewing active ingredients…']}
                onComplete={() => setPhase('review')}
              />
            )}
            {phase === 'review' && (
              <div>
                <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-success">
                  <Check className="h-4 w-4" /> Detected {demoMedications.length} medications
                </p>
                <div className="space-y-2.5">
                  {demoMedications.map((m) => (
                    <Card key={m.id} className="flex items-center gap-3 p-3.5">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-50">
                        <PillIcon pill={m.pillColorShape} size={38} />
                      </div>
                      <div className="flex-1">
                        <p className="text-[15px] font-bold text-ink">{m.name} {m.strength}</p>
                        <p className="text-xs text-ink-soft">{m.frequency}</p>
                      </div>
                      <Check className="h-5 w-5 text-success" />
                    </Card>
                  ))}
                </div>
                <Button
                  className="mt-5 w-full gap-2"
                  size="lg"
                  onClick={() => {
                    loadDemoCabinet()
                    celebrate()
                    pushToast({ tone: 'success', title: 'Cabinet built!', description: '8 medications added.' })
                    navigate('/cabinet')
                  }}
                >
                  <Sparkles className="h-4 w-4" /> Add all to cabinet
                </Button>
              </div>
            )}
          </motion.div>
        )}

        {/* -------------------- PRESCRIPTION SCAN -------------------- */}
        {mode === 'prescription' && (
          <motion.div key="prescription" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {phase === 'input' && (
              <UploadPrompt
                icon={FileText}
                title="Scan a prescription label"
                desc="Upload a photo of the label. We'll extract the details for you."
                onPick={() => fileRef.current?.click()}
              />
            )}
            {phase === 'scanning' && (
              <ScanLoader
                title={gemmaOn ? 'Reading label with Gemma…' : 'Reading label…'}
                steps={['Detecting text…', 'Extracting medication & dose…', 'Reading frequency & refills…', 'Preparing your entry…']}
                onComplete={resolvePrescriptionDraft}
              />
            )}
            {phase === 'thinking' && <Thinking label="Analyzing label with Gemma…" />}
            {phase === 'review' && draft && (
              <div>
                {imagePreview && (
                  <img src={imagePreview} alt="Label" className="mb-4 h-32 w-full rounded-2xl object-cover" />
                )}
                <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-success">
                  <Check className="h-4 w-4" /> Details extracted — review & save
                </p>
                <MedForm initial={draft} submitLabel="Save medication" onSubmit={finishSingle} onCancel={reset} />
              </div>
            )}
          </motion.div>
        )}

        {/* -------------------- VOICE -------------------- */}
        {mode === 'voice' && (
          <motion.div key="voice" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {phase === 'thinking' && <Thinking label="Understanding with Gemma…" />}
            {phase !== 'review' && phase !== 'thinking' && (
              <VoiceCapture onResult={resolveVoiceDraft} />
            )}
            {phase === 'review' && draft && (
              <div>
                <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-success">
                  <Check className="h-4 w-4" /> Heard you — review & save
                </p>
                <MedForm initial={draft} submitLabel="Save medication" onSubmit={finishSingle} onCancel={reset} />
              </div>
            )}
          </motion.div>
        )}

        {/* -------------------- MANUAL -------------------- */}
        {mode === 'manual' && (
          <motion.div key="manual" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <MedForm submitLabel="Save medication" onSubmit={finishSingle} onCancel={reset} />
          </motion.div>
        )}
      </AnimatePresence>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={onPickImage}
      />
    </div>
  )
}

function UploadPrompt({
  icon: Icon,
  title,
  desc,
  onPick,
}: {
  icon: typeof Camera
  title: string
  desc: string
  onPick: () => void
}) {
  return (
    <div className="flex flex-col items-center py-6 text-center">
      <button
        onClick={onPick}
        className="flex w-full flex-col items-center gap-4 rounded-3xl border-2 border-dashed border-primary/30 bg-primary-soft/30 px-6 py-12 transition-colors hover:bg-primary-soft/50"
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-primary text-white shadow-soft">
          <Icon className="h-8 w-8" />
        </div>
        <div>
          <p className="text-[16px] font-bold text-ink">{title}</p>
          <p className="mt-1 text-sm text-ink-soft">{desc}</p>
        </div>
        <span className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white">
          Upload photo
        </span>
      </button>
    </div>
  )
}

function Thinking({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center py-16 text-center">
      <motion.div
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ repeat: Infinity, duration: 1.4 }}
        className="mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-primary text-white shadow-lift"
      >
        <Loader2 className="h-8 w-8 animate-spin" />
      </motion.div>
      <p className="text-[15px] font-semibold text-ink">{label}</p>
      <p className="mt-1 text-sm text-ink-soft">This can take a few seconds.</p>
    </div>
  )
}

function VoiceCapture({ onResult }: { onResult: (text: string) => void }) {
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const fallback = 'I take Metformin 500 mg twice a day with meals.'

  const start = () => {
    const SR =
      (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition

    if (!SR) {
      simulate()
      return
    }

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const rec = new (SR as any)()
      rec.lang = 'en-US'
      rec.interimResults = false
      setListening(true)
      rec.onresult = (e: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => {
        const text = e.results[0][0].transcript
        setTranscript(text)
        setListening(false)
        setTimeout(() => onResult(text), 700)
      }
      rec.onerror = () => {
        setListening(false)
        simulate()
      }
      rec.onend = () => setListening(false)
      rec.start()
    } catch {
      simulate()
    }
  }

  const simulate = () => {
    setListening(true)
    setTranscript('')
    let i = 0
    const timer = setInterval(() => {
      i += 1
      setTranscript(fallback.slice(0, Math.round((fallback.length * i) / 14)))
      if (i >= 14) {
        clearInterval(timer)
        setListening(false)
        setTimeout(() => onResult(fallback), 600)
      }
    }, 120)
  }

  return (
    <div className="flex flex-col items-center py-6 text-center">
      <motion.button
        onClick={start}
        whileTap={{ scale: 0.94 }}
        animate={listening ? { scale: [1, 1.08, 1] } : {}}
        transition={listening ? { repeat: Infinity, duration: 1.1 } : {}}
        className={`flex h-24 w-24 items-center justify-center rounded-full text-white shadow-lift ${
          listening ? 'bg-accent' : 'bg-primary'
        }`}
      >
        {listening ? <MicOff className="h-10 w-10" /> : <Mic className="h-10 w-10" />}
      </motion.button>
      <p className="mt-5 text-[15px] font-semibold text-ink">
        {listening ? 'Listening…' : 'Tap and tell me what you take'}
      </p>
      <p className="mt-1 max-w-xs text-sm text-ink-soft">
        e.g. "I take Metformin 500 mg twice a day with meals."
      </p>
      {transcript && (
        <Card className="mt-5 w-full">
          <CardContent className="text-left text-[15px] text-ink">"{transcript}"</CardContent>
        </Card>
      )}
    </div>
  )
}
