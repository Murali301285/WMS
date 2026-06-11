import { useState } from 'react'
import { Icon, SearchSelect, Badge } from '../components'
import { TxnModal } from '../txn'

const inr = (n: number) => '₹' + n.toLocaleString('en-IN')

type Lot = { on: string; lot: string; supplier: string; qty: number; rate: number }
type Txn = { date: string; customer: string; billTo: string; shipTo: string; qty: number; price: number; tax: number }
type Item = {
  sku: string; name: string; brand: string; category: string; tint: string
  company: string; location: string; address: string; shipped: string
  hsn: string; desc: string; qty: number; billed: number; unit: number
  lots: Lot[]; txns: Txn[]
}

const items: Item[] = [
  {
    sku: 'ABC001', name: 'Mobile Charger 20W', brand: 'VoltX', category: 'Finished', tint: 'green',
    company: 'ABC Electronics', location: 'WH01 — Bengaluru', address: 'Plot 14, Bommasandra Industrial Area, Bengaluru 560099', shipped: '26 May 2026',
    hsn: '8504', desc: '20W fast charger with USB-C PD output. BIS certified, 1-year replacement warranty.',
    qty: 1380, billed: 200, unit: 449,
    lots: [
      { on: 'Apr 26, 2026, 09:25 AM', lot: 'B240601', supplier: 'VoltX Manufacturing', qty: 800, rate: 310 },
      { on: 'May 26, 2026, 10:25 AM', lot: 'B240602', supplier: 'VoltX Manufacturing', qty: 380, rate: 308 },
      { on: 'Jun 08, 2026, 11:25 AM', lot: 'B240603', supplier: 'VoltX Manufacturing', qty: 200, rate: 305 },
    ],
    txns: [
      { date: '04 Jun', customer: 'Flipkart FC', billTo: 'Bengaluru 560103', shipTo: 'Hoskote WH, KA', qty: 120, price: 449, tax: 18 },
      { date: '02 Jun', customer: 'Amazon FC', billTo: 'Bengaluru 560300', shipTo: 'Bidadi FC, KA', qty: 50, price: 445, tax: 18 },
      { date: '28 May', customer: 'Croma Retail', billTo: 'Chennai 600001', shipTo: 'Same as bill to', qty: 30, price: 452, tax: 18 },
    ],
  },
  {
    sku: 'ABC002', name: 'USB Cable Type-C 1m', brand: 'VoltX', category: 'Finished', tint: 'green',
    company: 'ABC Electronics', location: 'WH01 — Bengaluru', address: 'Plot 14, Bommasandra Industrial Area, Bengaluru 560099', shipped: '26 May 2026',
    hsn: '8544', desc: 'Braided USB-C to USB-A cable, 1 metre, 3A rated.',
    qty: 2700, billed: 350, unit: 199,
    lots: [
      { on: 'May 26, 2026, 10:40 AM', lot: 'B240602', supplier: 'VoltX Manufacturing', qty: 2000, rate: 95 },
      { on: 'Jun 08, 2026, 11:40 AM', lot: 'B240604', supplier: 'VoltX Manufacturing', qty: 700, rate: 92 },
    ],
    txns: [
      { date: '04 Jun', customer: 'Flipkart FC', billTo: 'Bengaluru 560103', shipTo: 'Hoskote WH, KA', qty: 200, price: 199, tax: 18 },
      { date: '30 May', customer: 'Reliance Digital', billTo: 'Mumbai 400001', shipTo: 'Bhiwandi DC, MH', qty: 150, price: 195, tax: 18 },
    ],
  },
  {
    sku: 'XYZ011', name: 'Paracetamol 500mg Strip', brand: 'CureWell', category: 'Finished', tint: 'green',
    company: 'XYZ Medical', location: 'WH01 — Bengaluru', address: 'Plot 14, Bommasandra Industrial Area, Bengaluru 560099', shipped: '15 Apr 2026',
    hsn: '3004', desc: 'Paracetamol 500 mg, strip of 15 tablets. Lot-tracked with FEFO picking.',
    qty: 5700, billed: 500, unit: 28,
    lots: [
      { on: 'Apr 15, 2026, 09:10 AM', lot: 'L250415', supplier: 'MedSafe Industries', qty: 4000, rate: 17 },
      { on: 'Jun 01, 2026, 02:25 PM', lot: 'L250601', supplier: 'MedSafe Industries', qty: 1700, rate: 16.5 },
    ],
    txns: [
      { date: '03 Jun', customer: 'Apollo Pharmacy DC', billTo: 'Pune 411001', shipTo: 'Same as bill to', qty: 500, price: 28, tax: 12 },
    ],
  },
  {
    sku: 'KIT001', name: 'Starter Kit (WIP)', brand: 'VoltX', category: 'Semi Finished', tint: 'violet',
    company: 'ABC Electronics', location: 'Kitting Unit — Hosur', address: 'SIPCOT Phase 1, Hosur 635126', shipped: '05 Jun 2026',
    hsn: '8504', desc: 'Charger + cable + manual kit, assembled at Hosur kitting station against KO0005.',
    qty: 300, billed: 250, unit: 660,
    lots: [{ on: 'Jun 05, 2026, 04:25 PM', lot: 'KO0005', supplier: 'Kitting Stn 1 (internal)', qty: 300, rate: 540 }],
    txns: [{ date: '06 Jun', customer: 'Flipkart FC', billTo: 'Bengaluru 560103', shipTo: 'Hoskote WH, KA', qty: 250, price: 660, tax: 18 }],
  },
  {
    sku: 'ABC003', name: 'User Manual (Starter)', brand: '—', category: 'Packaging', tint: 'amber',
    company: 'ABC Electronics', location: 'WH01 — Bengaluru', address: 'Plot 14, Bommasandra Industrial Area, Bengaluru 560099', shipped: '20 May 2026',
    hsn: '4901', desc: 'Printed user manual inserted in every Starter Kit. Reorder pending with PackWell.',
    qty: 1050, billed: 250, unit: 6,
    lots: [{ on: 'May 20, 2026, 11:00 AM', lot: 'PW-0520', supplier: 'PackWell Solutions', qty: 1050, rate: 4 }],
    txns: [{ date: '06 Jun', customer: 'Kitting Stn 1 (consume)', billTo: '—', shipTo: 'Hosur Unit', qty: 250, price: 6, tax: 0 }],
  },
  {
    sku: 'SUN005', name: 'Basmati Rice 5kg Bag', brand: 'Sunrise', category: 'Finished', tint: 'green',
    company: 'Sunrise Foods', location: 'WH01 — Bengaluru', address: 'Plot 14, Bommasandra Industrial Area, Bengaluru 560099', shipped: '02 Jun 2026',
    hsn: '1006', desc: 'Premium aged basmati, 5 kg bag. 12-month shelf life, lot F260102.',
    qty: 520, billed: 100, unit: 620,
    lots: [{ on: 'Jun 02, 2026, 08:45 AM', lot: 'F260102', supplier: 'Sunrise Mills', qty: 520, rate: 470 }],
    txns: [{ date: '09 Jun', customer: 'More Megastore', billTo: 'Chennai 600001', shipTo: 'Same as bill to', qty: 100, price: 620, tax: 5 }],
  },
]

const CATS = ['All', 'Finished', 'Semi Finished', 'Packaging', 'Raw Material']
const LOCS = ['All locations', 'WH01 — Bengaluru', 'WH02 — Chennai', 'Kitting Unit — Hosur']
const COMPS = ['All', 'ABC Electronics', 'XYZ Medical', 'Sunrise Foods']
const BARS = [38, 62, 48, 78, 55, 70, 52, 88, 66, 50, 84, 60, 68, 95]

const ageChip = (on: string) => {
  const d = Math.round((new Date('2026-06-10').getTime() - new Date(on).getTime()) / 86400000)
  if (d > 30) return <span className="badge amber">{d}d · Aging</span>
  if (d > 7) return <span className="badge blue">{d}d · OK</span>
  return <span className="badge green">{d}d · Fresh</span>
}

export default function DashInventory() {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('All')
  const [loc, setLoc] = useState('All locations')
  const [comp, setComp] = useState('All')
  const [detail, setDetail] = useState<Item | null>(null)
  const [txnFor, setTxnFor] = useState<Item | null>(null)

  const list = items
    .filter(i => !q || (i.name + i.sku).toLowerCase().includes(q.toLowerCase()))
    .filter(i => cat === 'All' || i.category === cat)
    .filter(i => loc === 'All locations' || i.location === loc)
    .filter(i => comp === 'All' || i.company === comp)
  const tQty = list.reduce((s, i) => s + i.qty, 0)
  const tAvail = list.reduce((s, i) => s + (i.qty - i.billed), 0)
  const tVal = list.reduce((s, i) => s + i.qty * i.unit, 0)
  const tLeft = list.reduce((s, i) => s + (i.qty - i.billed) * i.unit, 0)

  return (
    <>
      <div className="grid cols-4" style={{ marginBottom: 14 }}>
        {[
          { ico: 'box', l: 'Total SKUs', v: '6', d: '▲ +2.4%', up: true },
          { ico: 'rupee', l: 'Stock value', v: inr(tVal), d: '▲ +5.1%', up: true },
          { ico: 'alert', l: 'Low-stock items', v: '2', d: '▼ needs review', up: false },
          { ico: 'tool', l: 'Open job-work', v: '3', d: '3 due soon', up: true },
        ].map(c => (
          <div className="card" key={c.l}>
            <div className="stat-row">
              <span className="muted" style={{ fontSize: 12.5 }}>{c.l}</span>
              <span className="icon-chip"><Icon name={c.ico} /></span>
            </div>
            <div style={{ fontSize: 24, fontWeight: 700 }}>{c.v}</div>
            <div style={{ fontSize: 12, color: c.up ? 'var(--green)' : 'var(--red)' }}>{c.d}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <h3 style={{ margin: 0 }}>Inventory details</h3>
          <span style={{ flex: 1 }} />
          <input type="search" placeholder="🔍 Search items…" value={q} onChange={e => setQ(e.target.value)}
            style={{ border: '1px solid var(--border)', borderRadius: 7, padding: '7px 11px', fontSize: 13, background: 'var(--surface)', color: 'var(--text)', width: 200 }} />
          <SearchSelect className="sm" options={CATS} value={cat} onChange={setCat} />
          <SearchSelect className="sm" options={LOCS} value={loc} onChange={setLoc} />
          <SearchSelect className="sm" options={COMPS} value={comp} onChange={setComp} />
        </div>
        <div className="sum-strip">
          <div className="sum-cell"><div className="l">Items</div><div className="v">{list.length}</div></div>
          <div className="sum-cell"><div className="l">Total qty</div><div className="v">{tQty.toLocaleString('en-IN')}</div></div>
          <div className="sum-cell"><div className="l">Available</div><div className="v">{tAvail.toLocaleString('en-IN')}</div></div>
          <div className="sum-cell"><div className="l">Total value</div><div className="v">{inr(tVal)}</div></div>
          <div className="sum-cell"><div className="l">Value left</div><div className="v left-val">{inr(tLeft)}</div></div>
        </div>
        <div className="inv-grid">
          {list.map(i => {
            const avail = i.qty - i.billed
            return (
              <div key={i.sku} className={`inv-card tint-${i.tint}`} onClick={() => setDetail(i)}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <b>{i.name}</b>
                  <span className={`badge ${i.tint}`} style={{ flexShrink: 0 }}>{i.category}</span>
                </div>
                <div className="muted" style={{ fontSize: 12 }}>{i.company}</div>
                <div className="muted" style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 4, margin: '2px 0 8px' }}>
                  <Icon name="pin" size={12} /> {i.location}
                </div>
                <div className="inv-kv"><span className="muted">No. of qty</span><b>{i.qty.toLocaleString('en-IN')}</b></div>
                <div className="inv-kv"><span className="muted">Billed qty</span><b>{i.billed.toLocaleString('en-IN')}</b></div>
                <div className="inv-kv"><span className="muted">Total available</span><b>{avail.toLocaleString('en-IN')}</b></div>
                <div className="inv-sep" />
                <div className="inv-kv"><span className="muted">Item value (unit)</span><b>{inr(i.unit)}</b></div>
                <div className="inv-kv"><span className="muted">Total value</span><b>{inr(i.qty * i.unit)}</b></div>
                <div className="inv-kv"><span className="muted">Total left value</span><span className="left-val">{inr(avail * i.unit)}</span></div>
                <div className="bar-track" style={{ marginTop: 8 }}>
                  <div className="bar-fill" style={{ width: `${(avail / i.qty) * 100}%` }} />
                </div>
                <button className="btn vt" onClick={e => { e.stopPropagation(); setTxnFor(i) }}>
                  View transactions ({i.txns.length})
                </button>
              </div>
            )
          })}
        </div>
      </div>

      <div className="grid cols-2" style={{ marginTop: 14 }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <h3>Stock movement (last 14 days)</h3>
            <a style={{ color: 'var(--primary)', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>View report →</a>
          </div>
          <div className="mini-bars">
            {BARS.map((h, i) => <span key={i} style={{ height: `${h}%` }} />)}
          </div>
        </div>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <h3>Low-stock alerts</h3>
            <a style={{ color: 'var(--primary)', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>All</a>
          </div>
          {[
            { name: 'User Manual (Starter)', sku: 'ABC003', chip: '800 / 1000' },
            { name: 'Thermal Label Roll 4x6', sku: 'SRV001', chip: '35 / 50' },
          ].map(a => (
            <div className="p-row" key={a.sku}>
              <span><b>{a.name}</b><br /><span className="muted mono" style={{ fontSize: 12 }}>{a.sku}</span></span>
              <span className="badge red">{a.chip}</span>
            </div>
          ))}
          <button className="btn" style={{ width: '100%', marginTop: 12 }}>Create purchase order</button>
        </div>
      </div>

      <div className="grid cols-2" style={{ marginTop: 14 }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <h3>Recent invoices</h3>
            <a style={{ color: 'var(--primary)', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>All</a>
          </div>
          <table>
            <thead><tr><th>Invoice</th><th>Customer</th><th className="num">Amount</th><th>Status</th></tr></thead>
            <tbody>
              <tr><td className="mono">CL/INV/26-27/0482</td><td>ABC Electronics</td><td className="num">₹2,14,500</td><td><Badge>Paid</Badge></td></tr>
              <tr><td className="mono">CL/INV/26-27/0481</td><td>XYZ Medical</td><td className="num">₹88,200</td><td><span className="badge amber">Unpaid</span></td></tr>
              <tr><td className="mono">CL/INV/26-27/0480</td><td>Sunrise Foods</td><td className="num">₹12,400</td><td><span className="badge red">Overdue</span></td></tr>
            </tbody>
          </table>
        </div>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <h3>Alerts sent</h3>
            <a style={{ color: 'var(--primary)', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>Configure</a>
          </div>
          {[
            { ico: 'mail', t: 'Email', d: 'Reorder alert → procurement@chinergy.in', at: '2 min ago' },
            { ico: 'chat', t: 'WhatsApp', d: 'DC CL/DC/26-27/0120 dispatched → customer', at: '18 min ago' },
            { ico: 'phone', t: 'SMS', d: 'Low stock: Thermal Label Roll 4x6', at: '1 hr ago' },
            { ico: 'bot', t: 'WA Chatbot', d: '"stock ABC001" answered', at: '2 hr ago' },
          ].map(a => (
            <div className="p-row" key={a.t}>
              <span style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <span className="icon-chip" style={{ width: 30, height: 30 }}><Icon name={a.ico} size={15} /></span>
                <span><b>{a.t}</b><br /><span className="muted" style={{ fontSize: 12 }}>{a.d}</span></span>
              </span>
              <span className="muted" style={{ fontSize: 11.5, flexShrink: 0 }}>{a.at}</span>
            </div>
          ))}
        </div>
      </div>

      {detail && <ItemModal i={detail} onClose={() => setDetail(null)} onTxns={() => { setTxnFor(detail); setDetail(null) }} />}
      {txnFor && <TxnsModal i={txnFor} onClose={() => setTxnFor(null)} />}
    </>
  )
}

function ItemModal({ i, onClose, onTxns }: { i: Item; onClose: () => void; onTxns: () => void }) {
  const avail = i.qty - i.billed
  return (
    <TxnModal xl ico="box" title={i.name} onClose={onClose}
      footer={<><button className="btn" onClick={onClose}>Close</button>
        <button className="btn primary" onClick={onTxns}>View transactions ({i.txns.length})</button></>}>
      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 20 }}>
        <div>
          <div className="prod-img">
            <Icon name="box" size={72} />
            <span className="tag">Product</span>
          </div>
          <div className="thumbs">
            {[0, 1, 2, 3].map(n => (
              <span key={n} className={`thumb ${n === 0 ? 'sel' : ''}`}><Icon name="box" size={22} /></span>
            ))}
          </div>
        </div>
        <div>
          <div className="chip-row">
            <span className={`badge ${i.tint}`}>{i.category}</span>
            <span className="badge green">In stock</span>
            <span className="muted" style={{ fontSize: 13 }}>Brand: <b style={{ color: 'var(--text)' }}>{i.brand}</b></span>
          </div>
          <div style={{ fontSize: 26, fontWeight: 700 }}>{inr(i.unit)} <span className="muted" style={{ fontSize: 13, fontWeight: 400 }}>/ unit</span></div>
          <p className="muted" style={{ fontSize: 13, margin: '8px 0' }}>{i.desc}</p>
          <div className="own-box">
            <span className="icon-chip" style={{ width: 32, height: 32 }}><Icon name="box" size={16} /></span>
            <span><span className="muted" style={{ fontSize: 10.5, textTransform: 'uppercase', letterSpacing: 0.5 }}>Owned by</span><br /><b>{i.company}</b></span>
          </div>
          <div className="grid cols-2" style={{ gap: 0 }}>
            <div className="inv-kv" style={{ paddingRight: 16 }}><span className="muted">SKU / HSN</span><b>{i.sku} / {i.hsn}</b></div>
            <div className="inv-kv"><span className="muted">Available now</span><b>{avail.toLocaleString('en-IN')} / {i.qty.toLocaleString('en-IN')}</b></div>
            <div className="inv-kv" style={{ paddingRight: 16 }}><span className="muted">Billed qty</span><b>{i.billed.toLocaleString('en-IN')}</b></div>
            <div className="inv-kv"><span className="muted">Total value</span><b>{inr(i.qty * i.unit)}</b></div>
            <div className="inv-kv" style={{ paddingRight: 16 }}><span className="muted">Value left</span><b>{inr(avail * i.unit)}</b></div>
            <div className="inv-kv"><span className="muted">Received from</span><b>{i.lots[0]?.supplier ?? '—'}</b></div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', margin: '16px 0 8px' }}>
            <span className="sec-title" style={{ margin: 0 }}>Inward details &amp; ageing</span>
            <span className="muted" style={{ fontSize: 12 }}>Last received on Jun 10, 2026</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Added on</th><th>Lot</th><th>Supplier</th><th className="num">Qty</th><th className="num">Rate</th><th className="num">Amount</th><th>Age in stock</th></tr></thead>
              <tbody>
                {i.lots.map(l => (
                  <tr key={l.lot + l.on}>
                    <td>{l.on}</td><td className="mono">{l.lot}</td><td>{l.supplier}</td>
                    <td className="num">{l.qty.toLocaleString('en-IN')}</td><td className="num">{inr(l.rate)}</td>
                    <td className="num">{inr(l.qty * l.rate)}</td><td>{ageChip(l.on.split(',').slice(0, 2).join(','))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="loc-box">
            <b style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Icon name="pin" size={14} /> {i.location}</b>
            <div className="muted" style={{ fontSize: 12.5, margin: '4px 0' }}>{i.address}</div>
            <div className="muted" style={{ fontSize: 12.5, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Icon name="truck" size={14} /> Shipped to warehouse on <b style={{ color: 'var(--text)' }}>{i.shipped}</b>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <a className="btn sm" href={`https://maps.google.com/maps?q=${encodeURIComponent(i.address)}`} target="_blank" rel="noreferrer">🔗 Open in Google Maps</a>
              <button className="btn sm">Show map</button>
            </div>
          </div>
        </div>
      </div>
    </TxnModal>
  )
}

function TxnsModal({ i, onClose }: { i: Item; onClose: () => void }) {
  const avail = i.qty - i.billed
  return (
    <TxnModal xl ico="doc" title={`Transactions · ${i.name}`} onClose={onClose}
      footer={<button className="btn primary" onClick={onClose}>Close</button>}>
      <div className="chip-row">
        <span className={`badge ${i.tint}`}>{i.category}</span>
        <span className="badge gray">{i.company}</span>
        <span className="badge gray">📍 {i.location}</span>
        <span className="badge blue">Available {avail.toLocaleString('en-IN')}</span>
        <span className="badge green">Left value {inr(avail * i.unit)}</span>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>Customer</th><th>Bill to</th><th>Ship to</th><th className="num">Qty</th><th className="num">Price/qty</th><th className="num">Order value</th><th className="num">Tax %</th><th className="num">Total value</th></tr></thead>
          <tbody>
            {i.txns.map((t, n) => {
              const ov = t.qty * t.price
              return (
                <tr key={n}>
                  <td>{t.date}</td><td><b>{t.customer}</b></td><td className="muted">{t.billTo}</td><td className="muted">{t.shipTo}</td>
                  <td className="num">{t.qty.toLocaleString('en-IN')}</td><td className="num">{inr(t.price)}</td>
                  <td className="num">{inr(ov)}</td><td className="num">{t.tax}%</td>
                  <td className="num"><b>{inr(ov * (1 + t.tax / 100))}</b></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </TxnModal>
  )
}
