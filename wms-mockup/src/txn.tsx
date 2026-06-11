import { ReactNode, useState } from 'react'
import { FileUpload, SearchSelect, Icon } from './components'

/* Document-entry modal: gradient header, ✕-only close, footer actions */
export function TxnModal({ ico, title, onClose, children, footer, xl }: {
  ico: string; title: string; onClose: () => void; children: ReactNode; footer?: ReactNode; xl?: boolean
}) {
  return (
    <div className="modal-ov">
      <div className={`modal wide txn ${xl ? 'xl' : ''}`}>
        <div className="txn-h">
          <span className="txn-ico"><Icon name={ico} size={16} /></span>
          <b>{title}</b>
          <span style={{ flex: 1 }} />
          <button className="txn-x" onClick={onClose} title="Close">✕</button>
        </div>
        <div className="modal-b">{children}</div>
        {footer && <div className="txn-f">{footer}</div>}
      </div>
    </div>
  )
}

export function SecTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return <div className="sec-title"><span>{children}</span><span style={{ flex: 1 }} />{right}</div>
}

export function TxnFooter({ onClose, onDraft, onPost, postLabel = 'Post' }: {
  onClose: () => void; onDraft?: () => void; onPost?: () => void; postLabel?: string
}) {
  return (
    <>
      <button className="btn" onClick={onClose}>Cancel</button>
      {onDraft && <button className="btn" onClick={onDraft}>Save draft</button>}
      {onPost && <button className="btn primary" onClick={onPost}>{postLabel}</button>}
    </>
  )
}

/* Line items with live amounts & totals */
const PRICES: Record<string, number> = {
  'ABC001 · Mobile Charger 20W': 449,
  'ABC002 · USB Cable Type-C 1m': 199,
  'ABC003 · User Manual (Starter)': 6,
  'XYZ010 · Surgical Gloves Box (100)': 720,
  'XYZ011 · Paracetamol 500mg Strip': 28,
  'SRV001 · Thermal Label Roll 4x6': 180,
}
export const ITEM_OPTIONS = Object.keys(PRICES)
export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN')

type Line = { item: string; qty: number; rate: number; tax: number }

export function LineItems({ simple = false }: { simple?: boolean }) {
  const [lines, setLines] = useState<Line[]>([
    { item: ITEM_OPTIONS[0], qty: 1, rate: PRICES[ITEM_OPTIONS[0]], tax: 18 },
  ])
  const upd = (i: number, k: keyof Line, v: string) =>
    setLines(ls => ls.map((l, j) => {
      if (j !== i) return l
      if (k === 'item') return { ...l, item: v, rate: PRICES[v] ?? 0 }
      return { ...l, [k]: +v || 0 }
    }))
  const sub = lines.reduce((s, l) => s + l.qty * l.rate, 0)
  const tax = lines.reduce((s, l) => s + (l.qty * l.rate * l.tax) / 100, 0)
  return (
    <div>
      <div className="table-wrap" style={{ overflow: 'visible' }}>
        <table className="li-table">
          <thead>
            <tr>
              <th>Item</th><th className="num">Qty</th>
              {!simple && <th className="num">Rate</th>}
              {!simple && <th className="num">Tax %</th>}
              {!simple && <th className="num">Amount</th>}
              <th style={{ width: 36 }} />
            </tr>
          </thead>
          <tbody>
            {lines.map((l, i) => (
              <tr key={i}>
                <td>
                  <SearchSelect options={ITEM_OPTIONS} value={l.item} onChange={v => upd(i, 'item', v)} />
                </td>
                <td className="num"><input type="number" min={0} value={l.qty} onChange={e => upd(i, 'qty', e.target.value)} /></td>
                {!simple && <td className="num"><input type="number" min={0} value={l.rate} onChange={e => upd(i, 'rate', e.target.value)} /></td>}
                {!simple && <td className="num"><input type="number" min={0} value={l.tax} onChange={e => upd(i, 'tax', e.target.value)} /></td>}
                {!simple && <td className="num"><b>{inr(l.qty * l.rate)}</b></td>}
                <td>
                  <button className="row-x" title="Remove line"
                    onClick={() => setLines(ls => ls.length > 1 ? ls.filter((_, j) => j !== i) : ls)}>🗑</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-start', marginTop: 10, gap: 12, flexWrap: 'wrap' }}>
        <button className="btn sm" onClick={() => setLines(ls => [...ls, { item: ITEM_OPTIONS[0], qty: 1, rate: PRICES[ITEM_OPTIONS[0]], tax: 18 }])}>
          ＋ Add line
        </button>
        <span style={{ flex: 1 }} />
        {!simple && (
          <div className="totals">
            <div><span className="muted">Subtotal</span><b>{inr(sub)}</b></div>
            <div><span className="muted">Tax</span><b>{inr(tax)}</b></div>
            <div className="grand"><span>Total</span><b>{inr(sub + tax)}</b></div>
          </div>
        )}
      </div>
    </div>
  )
}

/* Terms & conditions with standard-terms insert */
const STD_TERMS = `1. Goods once dispatched will not be taken back without prior approval.
2. Delivery challan must be acknowledged with receiver name, signature and stamp.
3. Shortage/damage claims within 48 hours of receipt.
4. Goods remain the property of the consignor until invoiced.`

export function TermsBlock() {
  const [t, setT] = useState('')
  return (
    <div style={{ margin: '14px 0' }}>
      <SecTitle right={<a style={{ color: 'var(--primary)', fontWeight: 600, fontSize: 12.5, cursor: 'pointer' }} onClick={() => setT(STD_TERMS)}>Insert standard terms</a>}>
        Terms &amp; conditions
      </SecTitle>
      <textarea rows={4} placeholder="Enter terms & conditions…" value={t} onChange={e => setT(e.target.value)} />
    </div>
  )
}

/* Insurance details block */
export function InsuranceBlock() {
  return (
    <div style={{ margin: '14px 0' }}>
      <SecTitle>Insurance details</SecTitle>
      <div className="form-grid">
        <div className="field"><label>Insurance provider</label><input placeholder="e.g. ICICI Lombard" /></div>
        <div className="field"><label>Policy / cover note no.</label><input /></div>
        <div className="field"><label>Valid from</label><input type="date" /></div>
        <div className="field"><label>Valid to</label><input type="date" /></div>
      </div>
      <div className="field" style={{ marginTop: 10 }}>
        <label>Notes</label>
        <input placeholder="Sum insured, coverage…" />
      </div>
      <div style={{ marginTop: 10 }}><FileUpload label="Upload policy" pdf /></div>
    </div>
  )
}
