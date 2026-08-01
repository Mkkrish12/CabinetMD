import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  CheckCircle2,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  XCircle,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { ScanLoader } from '@/components/ScanLoader'
import { SectionHeader } from '@/components/SectionHeader'
import {
  auditFindings,
  auditMeta,
  canIResponses,
  otcOptions,
  safetyBriefItems,
} from '@/data/mockData'
import { severityStyles } from '@/lib/severity'
import { cn } from '@/lib/utils'
import { GemmaBadge } from '@/components/GemmaBadge'
import { useAppStore } from '@/store/useAppStore'
import { useGemmaStore } from '@/store/useGemmaStore'
import { gemmaAskCanI, gemmaAudit, gemmaSafetyBrief } from '@/lib/gemma'
import type { AuditFinding, CanIResponse, SafetyBriefItem, Severity } from '@/types'

type Tab = 'brief' | 'audit' | 'canI' | 'otc'

const tabs: { id: Tab; label: string }[] = [
  { id: 'brief', label: 'Brief' },
  { id: 'audit', label: 'Audit' },
  { id: 'canI', label: 'Can I…?' },
  { id: 'otc', label: 'OTC' },
]

export function Safety() {
  const [tab, setTab] = useState<Tab>('brief')

  return (
    <div>
      <header className="mb-4">
        <div className="flex items-start justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary-hover">
            <ShieldCheck className="h-3.5 w-3.5" /> Safety Copilot
          </span>
          <GemmaBadge />
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink">Your daily safety</h1>
        <p className="text-sm text-ink-soft">Personalized guidance for how you live, not just what you take.</p>
      </header>

      <div className="mb-5 grid grid-cols-4 gap-1 rounded-2xl bg-slate-100 p-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'relative rounded-xl py-2 text-sm font-semibold transition-colors',
              tab === t.id ? 'text-ink' : 'text-ink-soft',
            )}
          >
            {tab === t.id && (
              <motion.span
                layoutId="safety-tab"
                className="absolute inset-0 rounded-xl bg-white shadow-soft"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              />
            )}
            <span className="relative">{t.label}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {tab === 'brief' && <SafetyBrief />}
          {tab === 'audit' && <MedicationAudit />}
          {tab === 'canI' && <CanIChat />}
          {tab === 'otc' && <OtcChecker />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/* ------------------------------- Brief ------------------------------- */

function SafetyBrief() {
  const meds = useAppStore((s) => s.medications)
  const gemmaOn = useGemmaStore((s) => s.enabled)
  const [items, setItems] = useState<SafetyBriefItem[]>(safetyBriefItems)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let cancelled = false
    if (!gemmaOn) {
      setItems(safetyBriefItems)
      return
    }
    setLoading(true)
    gemmaSafetyBrief(meds)
      .then((res) => {
        if (!cancelled && res.length) setItems(res)
      })
      .catch(() => {
        if (!cancelled) setItems(safetyBriefItems)
      })
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [gemmaOn, meds])

  return (
    <div>
      <SectionHeader
        title="Today's Safety Brief"
        subtitle={loading ? 'Generating with Gemma…' : 'Only what matters right now'}
      />
      {loading && (
        <div className="mb-3 space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="shimmer h-20 rounded-3xl bg-white shadow-soft" />
          ))}
        </div>
      )}
      <div className="space-y-3">
        {items.map((item, i) => {
          const st = severityStyles[item.tone]
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
            >
              <Card className={cn('border-l-4 p-4', st.ring)}>
                <div className="flex gap-3.5">
                  <span className="text-2xl">{item.icon}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-bold uppercase tracking-wide text-ink-soft">{item.category}</p>
                      <span className={cn('h-1.5 w-1.5 rounded-full', st.dot)} />
                    </div>
                    <p className="mt-0.5 text-[15px] font-bold text-ink">{item.headline}</p>
                    <p className="mt-1 text-sm text-ink-soft">{item.detail}</p>
                    {item.medication && (
                      <Badge tone="neutral" className="mt-2">{item.medication}</Badge>
                    )}
                  </div>
                </div>
              </Card>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

/* ------------------------------- Audit ------------------------------- */

function MedicationAudit() {
  const meds = useAppStore((s) => s.medications)
  const gemmaOn = useGemmaStore((s) => s.enabled)
  const [state, setState] = useState<'idle' | 'scanning' | 'done'>('idle')
  const [findings, setFindings] = useState<AuditFinding[]>(auditFindings)

  const startAudit = () => {
    setState('scanning')
    if (gemmaOn) {
      gemmaAudit(meds)
        .then((r) => setFindings(r.length ? r : auditFindings))
        .catch(() => setFindings(auditFindings))
    } else {
      setFindings(auditFindings)
    }
  }

  if (state === 'scanning') {
    return (
      <ScanLoader
        title={gemmaOn ? 'Auditing with Gemma…' : 'Auditing your cabinet…'}
        steps={[
          `Reviewing ${auditMeta.medicationsReviewed} medications…`,
          `Checking ${auditMeta.pairsReviewed} medication pairs…`,
          'Scanning for duplicates & interactions…',
          'Checking expirations & inventory…',
        ]}
        onComplete={() => setState('done')}
      />
    )
  }

  if (state === 'idle') {
    return (
      <div className="flex flex-col items-center py-8 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-primary text-white shadow-lift">
          <ShieldCheck className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-bold text-ink">Run a Medication Audit</h2>
        <p className="mt-2 max-w-xs text-sm text-ink-soft">
          CabinetMD will review every medication and interaction pair for safety issues.
        </p>
        <Button className="mt-6 gap-2" size="lg" onClick={startAudit}>
          <Sparkles className="h-4 w-4" /> Start audit
        </Button>
      </div>
    )
  }

  const counts = findings.reduce(
    (acc, f) => {
      acc[f.severity]++
      return acc
    },
    { red: 0, yellow: 0, green: 0 } as Record<Severity, number>,
  )

  return (
    <div>
      <Card className="mb-4 bg-ink text-white">
        <CardContent>
          <p className="text-sm text-white/70">CabinetMD reviewed</p>
          <p className="text-2xl font-bold">
            {auditMeta.medicationsReviewed} meds · {auditMeta.pairsReviewed} pairs
          </p>
          <div className="mt-3 flex gap-2">
            <SummaryChip color="bg-danger" n={counts.red} label="Critical" />
            <SummaryChip color="bg-warning" n={counts.yellow} label="Review" />
            <SummaryChip color="bg-success" n={counts.green} label="Good" />
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {findings.map((f, i) => {
          const st = severityStyles[f.severity]
          const Icon = f.severity === 'red' ? XCircle : f.severity === 'yellow' ? TriangleAlert : CheckCircle2
          return (
            <motion.div
              key={f.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className={cn('border-l-4', st.ring)}>
                <CardContent className="flex gap-3">
                  <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', st.text)} />
                  <div className="flex-1">
                    <p className="text-[15px] font-bold text-ink">{f.title}</p>
                    <p className="mt-0.5 text-sm text-ink-soft">{f.detail}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <Badge tone="neutral">{f.medication}</Badge>
                      <span className={cn('text-xs font-semibold', st.text)}>→ {f.action}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>

      <Button variant="outline" className="mt-4 w-full gap-2" onClick={startAudit}>
        <RefreshCw className="h-4 w-4" /> Re-run audit
      </Button>
    </div>
  )
}

function SummaryChip({ color, n, label }: { color: string; n: number; label: string }) {
  return (
    <div className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">
      <span className={cn('h-2 w-2 rounded-full', color)} />
      {n} {label}
    </div>
  )
}

/* ------------------------------- Can I…? ------------------------------- */

interface ChatMsg {
  id: string
  role: 'user' | 'assistant'
  text?: string
  response?: CanIResponse
}

function CanIChat() {
  const meds = useAppStore((s) => s.medications)
  const gemmaOn = useGemmaStore((s) => s.enabled)
  const [messages, setMessages] = useState<ChatMsg[]>([])
  const [thinking, setThinking] = useState(false)
  const [input, setInput] = useState('')

  const rid = () => Math.random().toString(36).slice(2)
  const pushAssistant = (msg: Omit<ChatMsg, 'id' | 'role'>) =>
    setMessages((m) => [...m, { id: rid(), role: 'assistant', ...msg }])

  const cannedFor = (q: string) =>
    canIResponses.find((r) => q.toLowerCase().includes(r.id)) ||
    canIResponses.find((r) => r.question.toLowerCase() === q.toLowerCase())

  const ask = async (question: string) => {
    const q = question.trim()
    if (!q || thinking) return
    setInput('')
    setMessages((m) => [...m, { id: rid(), role: 'user', text: q }])
    setThinking(true)

    const canned = cannedFor(q)
    try {
      if (gemmaOn) {
        const r = await gemmaAskCanI(q, meds)
        pushAssistant({ response: { id: rid(), ...r } })
      } else if (canned) {
        await new Promise((res) => setTimeout(res, 700))
        pushAssistant({ response: canned })
      } else {
        await new Promise((res) => setTimeout(res, 700))
        pushAssistant({
          text: "I don't have specific guidance on that yet. For anything uncertain, check with your pharmacist.",
        })
      }
    } catch {
      if (canned) pushAssistant({ response: canned })
      else pushAssistant({ text: "I couldn't reach the AI just now. For anything uncertain, check with your pharmacist." })
    } finally {
      setThinking(false)
    }
  }

  return (
    <div>
      <SectionHeader title="Can I…?" subtitle="Ask about food, drinks & OTC meds" />

      <div className="mb-4 space-y-3">
        {messages.length === 0 && (
          <Card className="bg-primary-soft/40">
            <CardContent className="text-sm text-ink-soft">
              Ask me anything about what's safe with your medications. Try a suggestion below.
            </CardContent>
          </Card>
        )}

        {messages.map((msg) =>
          msg.role === 'user' ? (
            <div key={msg.id} className="flex justify-end">
              <div className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-[15px] font-medium text-white">
                {msg.text}
              </div>
            </div>
          ) : (
            <div key={msg.id} className="flex justify-start">
              {msg.response ? (
                <AnswerCard response={msg.response} />
              ) : (
                <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-white px-4 py-2.5 text-[15px] text-ink shadow-soft">
                  {msg.text}
                </div>
              )}
            </div>
          ),
        )}

        {thinking && (
          <div className="flex justify-start">
            <div className="flex gap-1 rounded-2xl rounded-bl-md bg-white px-4 py-3 shadow-soft">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="h-2 w-2 rounded-full bg-muted"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        {canIResponses.map((r) => (
          <button
            key={r.id}
            onClick={() => ask(r.question)}
            className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-ink-soft transition-colors hover:border-primary hover:text-primary"
          >
            {r.question}
          </button>
        ))}
      </div>

      <form
        className="flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          ask(input)
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question…"
          className="h-11 flex-1 rounded-2xl border border-slate-200 bg-white px-4 text-[15px] focus:border-primary focus:outline-none"
        />
        <Button type="submit" size="icon" aria-label="Send">
          <Send className="h-5 w-5" />
        </Button>
      </form>
    </div>
  )
}

function AnswerCard({ response }: { response: CanIResponse }) {
  const verdictMap = {
    yes: { tone: 'success' as const, icon: CheckCircle2, label: 'Yes' },
    caution: { tone: 'warning' as const, icon: TriangleAlert, label: 'Caution' },
    no: { tone: 'danger' as const, icon: XCircle, label: 'Avoid' },
  }
  const v = verdictMap[response.verdict]
  const Icon = v.icon
  return (
    <Card className="max-w-[92%]">
      <CardContent>
        <div className="mb-2 flex items-center gap-2">
          <Icon
            className={cn(
              'h-5 w-5',
              response.verdict === 'yes' ? 'text-success' : response.verdict === 'caution' ? 'text-warning' : 'text-danger',
            )}
          />
          <Badge tone={v.tone}>{v.label}</Badge>
        </div>
        <p className="text-[15px] font-bold text-ink">{response.answer}</p>
        <p className="mt-1.5 text-sm text-ink-soft">
          <span className="font-semibold text-ink">Why: </span>
          {response.explanation}
        </p>
        <div className="mt-2.5 space-y-1 text-sm">
          <p className="text-ink-soft"><span className="font-semibold text-ink">Medication: </span>{response.medication}</p>
          <p className="text-ink-soft"><span className="font-semibold text-ink">Tip: </span>{response.guidance}</p>
        </div>
      </CardContent>
    </Card>
  )
}

/* ------------------------------- OTC Checker ------------------------------- */

function OtcChecker() {
  const [selected, setSelected] = useState<string[]>([])

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))

  const chosen = otcOptions.filter((o) => selected.includes(o.id))
  const flags = chosen.flatMap((o) => o.flags.map((f) => ({ ...f, product: o.name })))

  return (
    <div>
      <SectionHeader title="OTC Checker" subtitle="Tap to check against your cabinet" />
      <div className="mb-4 flex flex-wrap gap-2">
        {otcOptions.map((o) => (
          <button
            key={o.id}
            onClick={() => toggle(o.id)}
            className={cn(
              'rounded-2xl border px-4 py-2.5 text-sm font-semibold transition-colors',
              selected.includes(o.id)
                ? 'border-primary bg-primary text-white'
                : 'border-slate-200 bg-white text-ink-soft',
            )}
          >
            {o.name}
          </button>
        ))}
      </div>

      {chosen.length === 0 ? (
        <Card className="bg-slate-50">
          <CardContent className="text-center text-sm text-ink-soft">
            Select one or more products to scan for duplicate ingredients, interactions, and sedation risks.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {flags.length === 0 && (
            <Card className={cn('border-l-4', severityStyles.green.ring)}>
              <CardContent className="flex items-center gap-2 text-sm font-semibold text-success">
                <CheckCircle2 className="h-5 w-5" /> No conflicts found — looks safe.
              </CardContent>
            </Card>
          )}
          {flags.map((f, i) => {
            const st = severityStyles[f.severity]
            return (
              <Card key={i} className={cn('border-l-4', st.ring)}>
                <CardContent className="flex gap-3">
                  <TriangleAlert className={cn('mt-0.5 h-5 w-5 shrink-0', st.text)} />
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-[15px] font-bold text-ink">{f.product}</p>
                      <Badge tone={f.severity === 'red' ? 'danger' : 'warning'}>{f.type}</Badge>
                    </div>
                    <p className="mt-0.5 text-sm text-ink-soft">{f.message}</p>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
