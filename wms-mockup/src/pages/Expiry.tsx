import { useState } from 'react'
import * as XLSX from 'xlsx-js-style'
import { PageHead, Stat, SearchSelect } from '../components'

type Row = { item: string; ref: string; type: 'Expiry' | 'Warranty' | 'AMC'; location: string; due: string }
const TODAY = new Date('2026-06-10')

const rows: Row[] = [
  { item: 'Label Roll A4', ref: 'LOT-4410', type: 'Expiry', location: 'WH01 — Zone B', due: '2026-06-02' },
  { item: 'Edible Oil Blend (WIP)', ref: 'LOT-3301', type: 'Expiry', location: 'WH01 — Zone A', due: '2026-06-08' },
  { item: 'Industrial Pump X2', ref: 'SN-PX2-0088', type: 'Warranty', location: 'Kitting Unit — Hosur', due: '2026-06-13' },
  { item: 'Sunflower Oil 1L', ref: 'LOT-0934', type: 'Expiry', location: 'WH01 — Zone A', due: '2026-06-15' },
  { item: 'Forklift — Toyota', ref: 'AMC-FK-02', type: 'AMC', location: 'WH01 — Dock', due: '2026-06-19' },
  { item: 'Wheat Flour 5kg', ref: 'LOT-1120', type: 'Expiry', location: 'WH01 — Zone B', due: '2026-06-22' },
  { item: 'Industrial Pump X2', ref: 'SN-PX2-0091', type: 'Warranty', location: 'Kitting Unit — Hosur', due: '2026-06-28' },
  { item: 'Surgical Gloves Box', ref: 'LOT-2255', type: 'Expiry', location: 'WH01 — Zone A', due: '2026-07-06' },
]

const daysLeft = (due: string) => Math.round((new Date(due).getTime() - TODAY.getTime()) / 86400000)
const fmtDue = (due: string) => new Date(due).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const typeCls: Record<string, string> = { Expiry: 'amber', Warranty: 'blue', AMC: 'violet' }

function statusOf(d: number) {
  if (d < 0) return { text: `Expired ${-d}d ago`, cls: 'red' }
  if (d <= 7) return { text: `${d}d left`, cls: 'red' }
  if (d <= 14) return { text: `${d}d left`, cls: 'amber' }
  return { text: `${d}d left`, cls: 'amber' }
}

export default function Expiry() {
  const [range, setRange] = useState('This month')
  const [type, setType] = useState('All')

  const inRange = (d: number) => (range === 'This week' ? d <= 7 : range === 'This month' ? d <= 30 : true)
  const filtered = rows.filter(r => inRange(daysLeft(r.due))).filter(r => type === 'All' || r.type === type)
  const expired = rows.filter(r => daysLeft(r.due) < 0).length
  const urgent = rows.filter(r => { const d = daysLeft(r.due); return d >= 0 && d <= 7 }).length
  const tracked = rows.filter(r => r.type !== 'Expiry').length

  const exportXlsx = () => {
    const headers = ['#', 'Item', 'Lot / Serial', 'Type', 'Location', 'Due date', 'Status']
    const data = filtered.map((r, i) => [i + 1, r.item, r.ref, r.type, r.location, fmtDue(r.due), statusOf(daysLeft(r.due)).text])
    const ws = XLSX.utils.aoa_to_sheet([headers, ...data])
    headers.forEach((_, i) => { const c = (ws as any)[XLSX.utils.encode_cell({ r: 0, c: i })]; if (c) c.s = { font: { bold: true } } })
    ;(ws as any)['!cols'] = headers.map((h, i) => ({ wch: Math.max(h.length, ...data.map(d => String(d[i]).length)) + 2 }))
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Expiry')
    XLSX.writeFile(wb, 'expiry-warranty.xlsx')
  }

  return (
    <>
      <PageHead title="Expiry & Warranty" sub="Goods nearing expiry, warranty end or AMC renewal — act before they lapse" />
      <div className="grid cols-4" style={{ marginBottom: 14 }}>
        <Stat label="In selected range" value={String(filtered.length)} delta={range.toLowerCase()} up />
        <Stat label="Already expired" value={String(expired)} delta="▼ needs action" />
        <Stat label="≤ 7 days" value={String(urgent)} delta="▼ urgent" />
        <Stat label="Warranty / AMC" value={String(tracked)} delta="tracked" up />
      </div>

      <div className="toolbar">
        {['This week', 'This month', 'All'].map(rg => (
          <button key={rg} className={`pg ${range === rg ? 'on' : ''}`} onClick={() => setRange(rg)}>{rg}</button>
        ))}
        <span style={{ flex: 1 }} />
        <SearchSelect className="sm" options={['All', 'Expiry', 'Warranty', 'AMC']} value={type} onChange={setType} />
        <button className="btn sm" onClick={exportXlsx}>⬇ Export</button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>#</th><th>Item</th><th>Lot / Serial</th><th>Type</th><th>Location</th><th>Due date</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {filtered.length === 0 && <tr><td colSpan={8} className="muted" style={{ textAlign: 'center', padding: 24 }}>Nothing in this range</td></tr>}
            {filtered.map((r, i) => {
              const d = daysLeft(r.due)
              const st = statusOf(d)
              return (
                <tr key={r.ref} style={d < 0 ? { background: 'var(--red-soft)' } : undefined}>
                  <td className="muted">{i + 1}</td>
                  <td><b>{r.item}</b></td>
                  <td className="mono">{r.ref}</td>
                  <td><span className={`badge ${typeCls[r.type]}`}>{r.type}</span></td>
                  <td>{r.location}</td>
                  <td>{fmtDue(r.due)}</td>
                  <td><span className={`badge ${st.cls}`}>{st.text}</span></td>
                  <td><button className="icon-btn" title="Set reminder" style={{ width: 28, height: 28, fontSize: 13 }}>🔔</button></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </>
  )
}
