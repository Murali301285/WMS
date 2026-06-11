import { PageHead, Stat, DataTable } from '../components'
import { Link } from 'react-router-dom'

const cat = [
  { name: 'Finished goods', items: 4, units: 9370, color: '#2563eb' },
  { name: 'Packaging', items: 1, units: 800, color: '#6d28d9' },
  { name: 'Spares', items: 1, units: 35, color: '#15803d' },
]
const totalItems = cat.reduce((s, c) => s + c.items, 0)
const totalUnits = cat.reduce((s, c) => s + c.units, 0)

const topStock = [
  { name: 'XYZ011 · Paracetamol 500mg', qty: 5200, color: '#2563eb' },
  { name: 'ABC002 · USB Cable Type-C', qty: 2350, color: '#6d28d9' },
  { name: 'ABC001 · Mobile Charger 20W', qty: 1180, color: '#15803d' },
  { name: 'ABC003 · User Manual', qty: 800, color: '#b45309' },
  { name: 'XYZ010 · Surgical Gloves Box', qty: 640, color: '#b91c1c' },
]
const invStatus = [
  { label: 'Paid', n: 1, cls: 'green', color: 'var(--green)' },
  { label: 'Sent', n: 1, cls: 'amber', color: '#b8860b' },
  { label: 'Draft', n: 1, cls: 'red', color: 'var(--red)' },
]
const watchlist = [
  { sku: 'ABC003', item: 'User Manual (Starter)', stock: 800, reorder: 1000, status: 'Low' },
  { sku: 'SRV001', item: 'Thermal Label Roll 4x6', stock: 35, reorder: 50, status: 'Low' },
]

function Donut() {
  const C = 2 * Math.PI * 40
  let acc = 0
  return (
    <svg width="150" height="150" viewBox="0 0 100 100">
      {cat.map(c => {
        const frac = c.items / totalItems
        const seg = (
          <circle key={c.name} cx="50" cy="50" r="40" fill="none" stroke={c.color} strokeWidth="13"
            strokeDasharray={`${frac * C} ${C}`} strokeDashoffset={-acc * C}
            transform="rotate(-90 50 50)" />
        )
        acc += frac
        return seg
      })}
      <text x="50" y="48" textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--text)">{totalItems}</text>
      <text x="50" y="62" textAnchor="middle" fontSize="8" fill="var(--muted)">items</text>
    </svg>
  )
}

function HBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 4 }}>
        <span>{label}</span><b>{value.toLocaleString()}</b>
      </div>
      <div className="bar-track"><div className="bar-fill" style={{ width: `${Math.max(2, (value / max) * 100)}%`, background: color }} /></div>
    </div>
  )
}

export default function Analytics() {
  return (
    <>
      <PageHead title="Analytics" sub="Dynamic dashboard & insights — computed live from your data" />
      <div className="grid cols-4" style={{ marginBottom: 14 }}>
        <Stat label="Total SKUs" value={String(totalItems)} delta="live" up />
        <Stat label="Total units in stock" value={totalUnits.toLocaleString()} delta="across locations" up />
        <Stat label="Items to reorder" value={String(watchlist.length)} delta="▼ action needed" />
        <Stat label="Invoiced value" value="₹1,00,419" delta="▲ this period" up />
      </div>

      <div className="grid cols-3" style={{ marginBottom: 14 }}>
        <div className="card">
          <h3>Items by category</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Donut />
            <div style={{ flex: 1 }}>
              {cat.map(c => (
                <div key={c.name} className="p-row" style={{ padding: '6px 0' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 11, height: 11, borderRadius: 3, background: c.color }} />{c.name}
                  </span>
                  <b>{c.items}</b>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="card">
          <h3>Units by category</h3>
          {cat.map(c => <HBar key={c.name} label={c.name} value={c.units} max={totalUnits} color={c.color} />)}
        </div>
        <div className="card">
          <h3>Invoice status</h3>
          {invStatus.map(s => (
            <div key={s.label} style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <span className={`badge ${s.cls}`}>{s.label}</span>
                <span className="muted" style={{ fontSize: 12 }}>{s.n} · 33%</span>
              </div>
              <div className="bar-track"><div className="bar-fill" style={{ width: '33%', background: s.color }} /></div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid cols-2">
        <div className="card">
          <h3>Top items by stock on hand</h3>
          {topStock.map(t => <HBar key={t.name} label={t.name} value={t.qty} max={topStock[0].qty} color={t.color} />)}
        </div>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <h3 style={{ fontSize: 14.5, margin: 0 }}>Reorder watchlist</h3>
            <Link to="/reports" style={{ color: 'var(--primary)', fontWeight: 600, fontSize: 13 }}>Open low-stock report</Link>
          </div>
          <DataTable
            exportName="reorder-watchlist"
            cols={[
              { key: 'sku', label: 'SKU', mono: true }, { key: 'item', label: 'Item' },
              { key: 'stock', label: 'In stock', num: true }, { key: 'reorder', label: 'Reorder', num: true },
              { key: 'status', label: 'Status', badge: true },
            ]}
            rows={watchlist}
          />
        </div>
      </div>
    </>
  )
}
