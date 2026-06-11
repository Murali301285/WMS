import { useEffect, useRef, useState } from 'react'
import { Icon } from './components'

type Msg = { role: 'bot' | 'user'; text: string }

/* ── Groq integration stub ───────────────────────────────────────────────
   TODO: wire the real Groq API here.
   POST https://api.groq.com/openai/v1/chat/completions
   headers: { Authorization: `Bearer ${GROQ_API_KEY}` }   // key from Settings → Integrations & API
   body: { model: 'llama-3.3-70b-versatile', messages: [...] }
   For the wireframe we answer from mock data.                              */
async function askAssistant(q: string): Promise<string> {
  await new Promise(r => setTimeout(r, 600))
  const t = q.toLowerCase()
  if (t.includes('stock') || t.includes('abc001'))
    return '📦 ABC001 · Mobile Charger 20W — On hand 1,180 · Reserved 200 · Available 980 (WH01, Lot B240601).'
  if (t.includes('invoice'))
    return '💰 Latest invoice CL/INV/26-27/0482 · ABC Electronics · ₹2,14,500 · Paid ✓'
  if (t.includes('order') || t.includes('so00'))
    return '🧾 SO0021 is in Picking (1/2 lines done) · due 11 Jun · ship to Flipkart FC, Hoskote.'
  if (t.includes('expiry'))
    return '⏳ 2 lots already expired, 2 due within 7 days — see Insights → Expiry & Warranty.'
  if (t.includes('low'))
    return '⚠ Low stock: ABC003 (800/1000) and SRV001 (35/50). Want me to draft a purchase order?'
  return 'I can help with stock levels, orders, invoices, expiry and low-stock questions. (Live Groq answers coming once the API key is connected.)'
}

const GREETING: Msg = { role: 'bot', text: "👋 Hi! I'm your Chinergy assistant. Ask me about stock, orders, invoices or expiry." }

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [full, setFull] = useState(false)
  const [msgs, setMsgs] = useState<Msg[]>([GREETING])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  // FAB position: null = default (bottom-right via CSS); {x,y} while user has dragged it
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)
  const drag = useRef<{ sx: number; sy: number; ox: number; oy: number; moved: boolean } | null>(null)
  const bodyRef = useRef<HTMLDivElement>(null)

  // window resized → snap FAB back to its default corner
  useEffect(() => {
    const onResize = () => setPos(null)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: 'smooth' })
  }, [msgs, open])

  const onFabDown = (e: React.MouseEvent) => {
    const r = (e.target as HTMLElement).closest('.chat-fab')!.getBoundingClientRect()
    drag.current = { sx: e.clientX, sy: e.clientY, ox: r.left, oy: r.top, moved: false }
    const move = (ev: MouseEvent) => {
      if (!drag.current) return
      const dx = ev.clientX - drag.current.sx
      const dy = ev.clientY - drag.current.sy
      if (Math.abs(dx) + Math.abs(dy) > 5) drag.current.moved = true
      if (drag.current.moved) {
        setPos({
          x: Math.min(Math.max(8, drag.current.ox + dx), window.innerWidth - 64),
          y: Math.min(Math.max(8, drag.current.oy + dy), window.innerHeight - 64),
        })
      }
    }
    const up = () => {
      if (drag.current && !drag.current.moved) setOpen(o => !o) // plain click toggles the panel
      drag.current = null
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseup', up)
    }
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
  }

  const send = async () => {
    const q = input.trim()
    if (!q || busy) return
    setMsgs(m => [...m, { role: 'user', text: q }])
    setInput('')
    setBusy(true)
    const a = await askAssistant(q)
    setMsgs(m => [...m, { role: 'bot', text: a }])
    setBusy(false)
  }

  return (
    <>
      <button
        className="chat-fab"
        title="Chinergy assistant"
        style={pos ? { left: pos.x, top: pos.y, right: 'auto', bottom: 'auto' } : undefined}
        onMouseDown={onFabDown}
      >
        <Icon name={open ? 'x' : 'chat'} size={22} />
      </button>

      {open && (
        <div className={`chat-panel ${full ? 'full' : ''}`}>
          <div className="chat-h">
            <span className="txn-ico"><Icon name="bot" size={16} /></span>
            <b>Chinergy AI</b>
            <span className="chat-tag">Groq · planned</span>
            <span style={{ flex: 1 }} />
            <button className="txn-x" title={full ? 'Exit full screen' : 'Full screen'} onClick={() => setFull(f => !f)}>
              <Icon name="expand" size={14} />
            </button>
            <button className="txn-x" title="Close" onClick={() => { setOpen(false); setFull(false) }}>✕</button>
          </div>
          <div className="chat-body" ref={bodyRef}>
            {msgs.map((m, i) => (
              <div key={i} className={`bub ${m.role === 'user' ? 'user' : 'bot'}`}>{m.text}</div>
            ))}
            {busy && <div className="bub bot muted">…thinking</div>}
          </div>
          <div className="chat-in">
            <input
              placeholder="Ask about stock, orders, invoices…"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && send()}
            />
            <button className="btn primary" onClick={send} disabled={busy || !input.trim()}>Send</button>
          </div>
        </div>
      )}
    </>
  )
}
