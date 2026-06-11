import { useRef, useState } from 'react'
import * as XLSX from 'xlsx-js-style'
import { Icon, Tabs, DataTable, Col } from './components'
import { TxnModal } from './txn'

/* ── Excel template download + Excel upload + PDF-AI upload (shared by all masters) ── */
export function ExcelTools({ entity, headers, sample, onRows, onPdf }: {
  entity: string
  headers: string[]
  sample: (string | number)[][]
  onRows: (rows: Record<string, any>[]) => void
  onPdf?: (fileName: string) => void
}) {
  const xlsRef = useRef<HTMLInputElement>(null)
  const pdfRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)

  const template = () => {
    const wb = XLSX.utils.book_new()
    const ws = XLSX.utils.aoa_to_sheet([[`Chinergy WMS — ${entity} import template`], headers, ...sample])
    ;(ws as any)['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: headers.length - 1 } }]
    ;(ws as any)['A1'].s = {
      font: { bold: true, sz: 13, color: { rgb: 'FFFFFF' } },
      fill: { fgColor: { rgb: 'EA7317' } },
      alignment: { horizontal: 'center', vertical: 'center' },
    }
    ;(ws as any)['!rows'] = [{ hpt: 26 }, { hpt: 18 }]
    headers.forEach((_, i) => {
      const cell = (ws as any)[XLSX.utils.encode_cell({ r: 1, c: i })]
      if (cell) cell.s = {
        font: { bold: true, color: { rgb: '7A3B00' } },
        fill: { fgColor: { rgb: 'FDEEDD' } },
        border: { bottom: { style: 'thin', color: { rgb: 'EA7317' } } },
      }
    })
    ;(ws as any)['!cols'] = headers.map((h, i) => ({
      wch: Math.max(h.length, ...sample.map(r => String(r[i] ?? '').length), 10) + 2,
    }))
    XLSX.utils.book_append_sheet(wb, ws, 'Template')
    const inst = XLSX.utils.aoa_to_sheet([
      ['How to use this template'],
      ['1. Fill one row per record below the orange header row (a sample row is provided).'],
      ['2. Do not rename, delete or reorder the header columns.'],
      ['3. Dates in YYYY-MM-DD format; numbers without commas or units.'],
      ['4. Save the file and import it with the "Upload Excel" button.'],
      ['5. Rows with a missing mandatory field are skipped and reported after import.'],
    ])
    ;(inst as any)['A1'].s = { font: { bold: true, sz: 12, color: { rgb: 'EA7317' } } }
    ;(inst as any)['!cols'] = [{ wch: 80 }]
    XLSX.utils.book_append_sheet(wb, inst, 'Instructions')
    XLSX.writeFile(wb, `${entity.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-template.xlsx`)
  }

  const upload = async (f?: File) => {
    if (!f) return
    try {
      const wb = XLSX.read(await f.arrayBuffer())
      const ws = wb.Sheets[wb.SheetNames[0]]
      const rows = XLSX.utils.sheet_to_json<Record<string, any>>(ws, { range: 1 }) // skip title row
      if (!rows.length) return alert('No data rows found — please use the downloaded template.')
      onRows(rows)
    } catch {
      alert('Could not read this file — please upload the .xlsx template.')
    }
  }

  const pdf = (f?: File) => {
    if (!f) return
    if (f.type !== 'application/pdf') return alert('Only PDF files are supported')
    if (f.size > 5 * 1024 * 1024) return alert('PDF exceeds the 5 MB limit')
    setBusy(true)
    // TODO Groq integration: POST the PDF text/images to
    // https://api.groq.com/openai/v1/chat/completions with an extraction prompt,
    // then map the JSON answer onto the form. Mocked below.
    setTimeout(() => { setBusy(false); onPdf?.(f.name) }, 1200)
  }

  return (
    <span style={{ display: 'inline-flex', gap: 8, flexWrap: 'wrap' }}>
      <button className="btn" onClick={template} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
        <Icon name="download" size={14} /> Excel template
      </button>
      <button className="btn" onClick={() => xlsRef.current?.click()} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
        <Icon name="layers" size={14} /> Upload Excel
      </button>
      {onPdf && (
        <button className="btn" disabled={busy} onClick={() => pdfRef.current?.click()} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Icon name="doc" size={14} /> {busy ? 'Reading PDF with AI…' : 'Upload PDF (AI)'}
        </button>
      )}
      <input ref={xlsRef} type="file" accept=".xlsx,.xls" hidden
        onChange={e => { upload(e.target.files?.[0]); e.target.value = '' }} />
      <input ref={pdfRef} type="file" accept="application/pdf" hidden
        onChange={e => { pdf(e.target.files?.[0]); e.target.value = '' }} />
    </span>
  )
}

/* ── Transaction history modal with From/To dates (defaults: month start → today) ── */
export type TxnTab = { label: string; cols: Col[]; rows: Record<string, any>[] }

const pad2 = (n: number) => String(n).padStart(2, '0')
export const monthStart = () => { const d = new Date(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-01` }
export const todayIso = () => { const d = new Date(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}` }

export function TxnHistoryModal({ title, onClose, tabs }: { title: string; onClose: () => void; tabs: TxnTab[] }) {
  const [from, setFrom] = useState(monthStart())
  const [to, setTo] = useState(todayIso())
  const [tab, setTab] = useState(tabs[0].label)
  const cur = tabs.find(t => t.label === tab)!
  const rows = cur.rows.filter(r => !r.date || (r.date >= from && r.date <= to))
  return (
    <TxnModal xl ico="repeat" title={title} onClose={onClose}
      footer={<button className="btn primary" onClick={onClose}>Close</button>}>
      <div className="toolbar" style={{ alignItems: 'flex-end' }}>
        <div className="field" style={{ width: 170 }}>
          <label>From date</label>
          <input type="date" value={from} onChange={e => setFrom(e.target.value)} />
        </div>
        <div className="field" style={{ width: 170 }}>
          <label>To date</label>
          <input type="date" value={to} onChange={e => setTo(e.target.value)} />
        </div>
        <span className="muted" style={{ fontSize: 12, paddingBottom: 9 }}>default: current month start → today</span>
      </div>
      <Tabs tabs={tabs.map(t => t.label)} active={tab} onChange={setTab} />
      <DataTable cols={cur.cols} rows={rows} exportName={`${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${tab.toLowerCase()}`} />
    </TxnModal>
  )
}
