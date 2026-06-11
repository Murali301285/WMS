import { ReactNode, useMemo, useState } from 'react'
import * as XLSX from 'xlsx-js-style'
import { statusColor } from './mockData'

/* ── Brand ─────────────────────────────────────────────── */
export function Pinwheel({ size = 34, className }: { size?: number; className?: string }) {
  const colors = ['#e63946', '#f4a261', '#ffb703', '#2a9d8f', '#06d6a0', '#457b9d', '#8338ec', '#ef476f']
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className}>
      {colors.map((c, i) => (
        <ellipse key={i} cx="50" cy="26" rx="11" ry="22" fill={c} opacity="0.92" transform={`rotate(${i * 45} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="9" fill="#fff" />
    </svg>
  )
}

export function ChinergyLogo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <Pinwheel size={compact ? 34 : 40} />
      {!compact && (
        <div style={{ lineHeight: 1 }}>
          <div style={{ fontSize: 26, fontWeight: 700, letterSpacing: 0.3, color: light ? '#fff' : '#3d3d3d', fontFamily: 'Georgia, serif' }}>
            Chinergy
          </div>
          <div style={{
            display: 'inline-block', marginTop: 3, padding: '2px 14px', fontSize: 11,
            letterSpacing: 2.5, textTransform: 'uppercase', color: '#fff', fontWeight: 600,
            background: 'linear-gradient(90deg, #f59e0b, #ea7317)',
            clipPath: 'polygon(6% 0, 94% 0, 100% 50%, 94% 100%, 6% 100%, 0 50%)',
          }}>
            Trading
          </div>
        </div>
      )}
    </div>
  )
}



/* ── Monochrome SVG icons (color follows currentColor / theme) ── */
const ICON_PATHS: Record<string, ReactNode> = {
  box: <><path d="M21 8l-9-5-9 5v8l9 5 9-5V8z" /><path d="M3 8l9 5 9-5" /><path d="M12 13v8" /></>,
  rupee: <><path d="M6 3h12" /><path d="M6 8h12" /><path d="M6 3c6 0 8 2 8 5s-2 5-8 5l8 8" /></>,
  alert: <><path d="M12 3L2 20h20L12 3z" /><path d="M12 10v5" /><path d="M12 18h.01" /></>,
  tool: <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 0 0 5.4-5.4l-2.8 2.8-2.5-2.5 2.3-3.3z" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
  chat: <path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z" />,
  phone: <><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M11 18h2" /></>,
  bot: <><rect x="4" y="8" width="16" height="11" rx="2" /><path d="M12 4v4" /><circle cx="9" cy="13" r="1" /><circle cx="15" cy="13" r="1" /></>,
  layers: <><path d="M12 3l9 5-9 5-9-5 9-5z" /><path d="M3 13l9 5 9-5" /><path d="M3 17l9 5 9-5" /></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
  cart: <><path d="M3 4h2l2.5 12h11l2.5-9H7" /><circle cx="9.5" cy="20" r="1.5" /><circle cx="17" cy="20" r="1.5" /></>,
  send: <><path d="M22 2L11 13" /><path d="M22 2l-7 20-4-9-9-4 20-7z" /></>,
  home: <><path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /><path d="M10 20v-6h4v6" /></>,
  gauge: <><circle cx="12" cy="13" r="8" /><path d="M12 13l4-4" /><path d="M5 3l1.5 1.5M19 3l-1.5 1.5" /></>,
  folder: <path d="M3 7V5h7l2 2h9v12H3V7z" />,
  repeat: <><path d="M17 2l4 4-4 4" /><path d="M21 6H8a5 5 0 0 0-5 5" /><path d="M7 22l-4-4 4-4" /><path d="M3 18h13a5 5 0 0 0 5-5" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M8 3v4M16 3v4M3 10h18" /></>,
  gear: <><circle cx="12" cy="12" r="3.5" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1" /></>,
  bell: <><path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7z" /><path d="M10 20a2 2 0 0 0 4 0" /></>,
  sun: <><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M19.4 4.6l-1.8 1.8M6.4 17.6l-1.8 1.8" /></>,
  moon: <path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z" />,
  menu: <><path d="M3 6h18" /><path d="M3 12h18" /><path d="M3 18h18" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 5-5.5 8-5.5s6.5 1.5 8 5.5" /></>,
  logout: <><path d="M9 21H4V3h5" /><path d="M16 17l5-5-5-5" /><path d="M21 12H9" /></>,
  eye: <><path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z" /><circle cx="12" cy="12" r="2.8" /></>,
  trash: <><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="M6 6l1 15h10l1-15" /><path d="M10 10v7M14 10v7" /></>,
  download: <><path d="M12 3v12" /><path d="M7 10l5 5 5-5" /><path d="M4 21h16" /></>,
  qr: <><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><path d="M14 14h3v3h-3zM19 19h2v2h-2zM14 19h2M19 14h2" /></>,
  x: <><path d="M5 5l14 14" /><path d="M19 5L5 19" /></>,
  expand: <><path d="M16 3h5v5" /><path d="M21 3l-7 7" /><path d="M8 21H3v-5" /><path d="M3 21l7-7" /></>,
  shield: <><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z" /><path d="M9 12l2 2 4-4" /></>,
  chart: <><path d="M4 20V10" /><path d="M10 20V4" /><path d="M16 20v-8" /><path d="M22 20H2" /></>,
  pin: <><path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></>,
  doc: <><path d="M6 2h9l4 4v16H6V2z" /><path d="M15 2v4h4" /><path d="M9 12h7M9 16h7" /></>,
  truck: <><rect x="2" y="6" width="13" height="10" /><path d="M15 10h4l3 3v3h-7" /><circle cx="7" cy="18" r="1.6" /><circle cx="17" cy="18" r="1.6" /></>,
}
export function Icon({ name, size = 18 }: { name: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {ICON_PATHS[name] ?? ICON_PATHS.box}
    </svg>
  )
}

/* ── Searchable dropdown (used for every dropdown in the app) ── */
export function SearchSelect({ value, onChange, options, placeholder, disabled, className }: {
  value?: string; onChange?: (v: string) => void; options: string[]
  placeholder?: string; disabled?: boolean; className?: string
}) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [local, setLocal] = useState(value ?? options[0] ?? '')
  const cur = onChange ? (value ?? '') : local
  const close = () => { setOpen(false); setQ('') }
  const pick = (o: string) => { if (onChange) onChange(o); else setLocal(o); close() }
  const filtered = options.filter(o => o.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className={`ss ${className ?? ''}`}>
      <button type="button" className="ss-btn" disabled={disabled}
        onClick={() => (open ? close() : setOpen(true))}>
        <span className="ss-val">{cur || placeholder || 'Select…'}</span>
        <span className="ss-car">▾</span>
      </button>
      {open && (
        <>
          <div className="ss-away" onClick={close} />
          <div className="ss-panel">
            <input autoFocus placeholder="Search…" value={q} onChange={e => setQ(e.target.value)} />
            <div className="ss-list">
              {filtered.length === 0 && <div className="ss-empty muted">No matches</div>}
              {filtered.map(o => (
                <div key={o} className={`ss-opt ${o === cur ? 'sel' : ''}`} onClick={() => pick(o)}>
                  {o === cur ? '✓ ' : ''}{o}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

/* ── Basics ────────────────────────────────────────────── */
export function PageHead({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) {
  return (
    <div className="page-head">
      <div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {actions && <div className="actions">{actions}</div>}
    </div>
  )
}

export function Badge({ children }: { children: string }) {
  return <span className={`badge ${statusColor[children] ?? 'gray'}`}>{children}</span>
}

export function Stat({ label, value, delta, up }: { label: string; value: string; delta?: string; up?: boolean }) {
  return (
    <div className="card stat">
      <span className="label">{label}</span>
      <span className="value">{value}</span>
      {delta && <span className={`delta ${up ? 'up' : 'down'}`}>{delta}</span>}
    </div>
  )
}

export function Toolbar({ placeholder, children }: { placeholder?: string; children?: ReactNode }) {
  if (!children) return null
  return <div className="toolbar">{children}</div>
}

export function Field({ label, type = 'text', value, options, placeholder, disabled }: {
  label: string; type?: string; value?: string; options?: string[]; placeholder?: string; disabled?: boolean
}) {
  return (
    <div className="field">
      <label>{label}</label>
      {options
        ? <SearchSelect options={options} value={value} disabled={disabled} placeholder={placeholder} />
        : <input type={type} defaultValue={value} placeholder={placeholder} disabled={disabled} />}
    </div>
  )
}

export function CField({ label, value, onChange, type = 'text', options, placeholder, disabled }: {
  label: string; value: string; onChange: (v: string) => void; type?: string
  options?: string[]; placeholder?: string; disabled?: boolean
}) {
  return (
    <div className="field">
      <label>{label}</label>
      {options
        ? <SearchSelect options={options} value={value} onChange={onChange} disabled={disabled} placeholder={placeholder} />
        : <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} disabled={disabled} />}
    </div>
  )
}

export function Tabs({ tabs, active, onChange }: { tabs: string[]; active: string; onChange: (t: string) => void }) {
  return (
    <div className="tabs">
      {tabs.map(t => (
        <div key={t} className={`tab ${t === active ? 'active' : ''}`} onClick={() => onChange(t)}>{t}</div>
      ))}
    </div>
  )
}

export function ScanBox({ label, placeholder }: { label: string; placeholder: string }) {
  return (
    <div className="scan-box">
      <div style={{ fontWeight: 600, marginBottom: 8 }}>{label}</div>
      <input placeholder={placeholder} />
      <div className="muted" style={{ marginTop: 8, fontSize: 12 }}>Scan barcode or type and press Enter</div>
    </div>
  )
}

export function Flow({ steps, current }: { steps: string[]; current?: number }) {
  return (
    <div className="flow" style={{ marginBottom: 14 }}>
      {steps.map((s, i) => (
        <span key={s} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span className="step" style={current !== undefined && i > current ? { opacity: 0.45 } : {}}>{s}</span>
          {i < steps.length - 1 && <span className="arr">→</span>}
        </span>
      ))}
    </div>
  )
}

export function MockNote({ children }: { children: ReactNode }) {
  return null // mock-screen indicator removed per design sign-off
}

export function Switch({ checked, onChange, label }: { checked?: boolean; onChange?: (v: boolean) => void; label?: string }) {
  const [local, setLocal] = useState(checked ?? false)
  const val = onChange ? (checked ?? false) : local
  const set = (v: boolean) => (onChange ? onChange(v) : setLocal(v))
  return (
    <label className="switch-row">
      <span className={`switch ${val ? 'on' : ''}`} onClick={() => set(!val)}><span className="knob" /></span>
      {label && <span>{label}</span>}
    </label>
  )
}

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  return (
    <div className="modal-ov">
      <div className={`modal ${wide ? 'wide' : ''}`} onClick={e => e.stopPropagation()}>
        <div className="modal-h">
          <h3>{title}</h3>
          <button className="btn sm" onClick={onClose}>✕</button>
        </div>
        <div className="modal-b">{children}</div>
      </div>
    </div>
  )
}

export function Stars({ n }: { n: number }) {
  return <span style={{ color: '#f59e0b', letterSpacing: 1 }}>{'★'.repeat(n)}{'☆'.repeat(5 - n)}</span>
}

/* ── Reusable Data Table ───────────────────────────────── */
export type Col = { key: string; label: string; num?: boolean; mono?: boolean; badge?: boolean; stars?: boolean; toggle?: boolean; files?: boolean; render?: (row: Record<string, any>) => any }
export type TableActions = {
  view?: boolean
  del?: boolean
  custom?: { icon: string; title: string }[]
  onAction?: (action: string, row: Record<string, any>) => void
  onToggle?: (row: Record<string, any>) => void
}

const SIZES: (number | 'All')[] = [10, 20, 50, 'All']

export function DataTable({ cols, rows, actions, exportName = 'data' }: {
  cols: Col[]; rows: Record<string, any>[]; actions?: TableActions; exportName?: string
}) {
  const [q, setQ] = useState('')
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null)
  const [size, setSize] = useState<number | 'All'>(10)
  const [page, setPage] = useState(1)
  const [deleted, setDeleted] = useState<Set<Record<string, any>>>(new Set())
  const [viewRow, setViewRow] = useState<Record<string, any> | null>(null)
  const [fileView, setFileView] = useState<string | null>(null)

  const fileChips = (v: string) => {
    if (!v || v === '—') return '—'
    const m = v.match(/^(\d+)\s+photos?$/i)
    const names = m
      ? Array.from({ length: +m[1] }, (_, i) => `photo-${i + 1}.jpg`)
      : v.split('·').map(x => x.trim()).filter(Boolean)
    return (
      <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>
        {names.map(n => (
          <button key={n} className="file-chip" title={`View ${n}`} onClick={() => setFileView(n)}>
            <Icon name={n.toLowerCase().endsWith('.pdf') ? 'doc' : 'eye'} size={12} /> {n}
          </button>
        ))}
      </span>
    )
  }

  const live = useMemo(() => rows.filter(r => !deleted.has(r)), [rows, deleted])
  const filtered = useMemo(() => {
    if (!q) return live
    const s = q.toLowerCase()
    return live.filter(r => cols.some(c => String(r[c.key] ?? '').toLowerCase().includes(s)))
  }, [live, q, cols])
  const sorted = useMemo(() => {
    if (!sort) return filtered
    const { key, dir } = sort
    return [...filtered].sort((a, b) => {
      const av = String(a[key] ?? ''), bv = String(b[key] ?? '')
      const an = parseFloat(av.replace(/[^0-9.-]/g, '')), bn = parseFloat(bv.replace(/[^0-9.-]/g, ''))
      if (!isNaN(an) && !isNaN(bn) && av.match(/\d/) && bv.match(/\d/)) return (an - bn) * dir
      return av.localeCompare(bv) * dir
    })
  }, [filtered, sort])

  const pageCount = size === 'All' ? 1 : Math.max(1, Math.ceil(sorted.length / size))
  const cur = Math.min(page, pageCount)
  const startIdx = size === 'All' ? 0 : (cur - 1) * size
  const pageRows = size === 'All' ? sorted : sorted.slice(startIdx, startIdx + (size as number))

  const clickSort = (key: string) =>
    setSort(s => (s && s.key === key ? (s.dir === 1 ? { key, dir: -1 } : null) : { key, dir: 1 }))

  const act = (name: string, row: Record<string, any>) => {
    if (actions?.onAction) return actions.onAction(name, row)
    if (name === 'view') setViewRow(row)
    if (name === 'delete') setDeleted(d => new Set(d).add(row))
  }

  const exportXlsx = () => {
    const headers = ['Sl. No.', ...cols.map(c => c.label)]
    const data = sorted.map((r, i) => [i + 1, ...cols.map(c => String(r[c.key] ?? ''))])
    const ws = XLSX.utils.aoa_to_sheet([headers, ...data])
    headers.forEach((_, i) => {
      const cell = (ws as any)[XLSX.utils.encode_cell({ r: 0, c: i })]
      if (cell) cell.s = { font: { bold: true } }
    })
    ;(ws as any)['!cols'] = headers.map((h, i) => ({
      wch: Math.min(42, Math.max(h.length, ...data.map(row => String(row[i] ?? '').length)) + 2),
    }))
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Data')
    XLSX.writeFile(wb, `${exportName}.xlsx`)
  }

  return (
    <div>
      <div className="dt-bar">
        <input type="search" placeholder="Search all columns…" value={q}
          onChange={e => { setQ(e.target.value); setPage(1) }} />
        <span className="muted" style={{ fontSize: 12.5 }}>{sorted.length} record{sorted.length === 1 ? '' : 's'}</span>
        <span style={{ flex: 1 }} />
        <button className="btn sm" onClick={exportXlsx} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Icon name="download" size={14} /> Export to Excel</button>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th style={{ width: 56 }}>Sl. No.</th>
              {cols.map(c => (
                <th key={c.key} className={`${c.num ? 'num' : ''} sortable`} onClick={() => clickSort(c.key)}>
                  {c.label}{' '}
                  <span className="sort-arrow">{sort?.key === c.key ? (sort.dir === 1 ? '▲' : '▼') : '⇅'}</span>
                </th>
              ))}
              {actions && <th style={{ width: 110 }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {pageRows.length === 0 && (
              <tr><td colSpan={cols.length + 2} className="muted" style={{ textAlign: 'center', padding: 24 }}>No matching records</td></tr>
            )}
            {pageRows.map((r, i) => (
              <tr key={startIdx + i}>
                <td className="muted">{startIdx + i + 1}</td>
                {cols.map(c => (
                  <td key={c.key} className={`${c.num ? 'num' : ''} ${c.mono ? 'mono' : ''}`}>
                    {c.render ? c.render(r)
                      : c.badge ? <Badge>{String(r[c.key])}</Badge>
                      : c.stars ? <Stars n={Number(r[c.key]) || 0} />
                      : c.files ? fileChips(String(r[c.key] ?? ''))
                      : c.toggle ? (
                        <span className={`switch ${r[c.key] === 'Active' ? 'on' : ''}`}
                          title={String(r[c.key])}
                          onClick={() => actions?.onToggle?.(r)}>
                          <span className="knob" />
                        </span>
                      )
                      : r[c.key]}
                  </td>
                ))}
                {actions && (
                  <td>
                    <span className="row-actions">
                      {actions.view !== false && <button title="View" onClick={() => act('view', r)}><Icon name="eye" size={15} /></button>}
                      {actions.custom?.map(c => (
                        <button key={c.title} title={c.title} onClick={() => act(c.title, r)}>{c.icon}</button>
                      ))}
                      {actions.del !== false && <button title="Delete" onClick={() => act('delete', r)}><Icon name="trash" size={15} /></button>}
                    </span>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="dt-foot">
        <span>
          Rows:{' '}
          {SIZES.map(s => (
            <button key={String(s)} className={`pg ${size === s ? 'on' : ''}`}
              onClick={() => { setSize(s); setPage(1) }}>{String(s)}</button>
          ))}
        </span>
        <span style={{ flex: 1 }} />
        <button className="pg" disabled={cur <= 1} onClick={() => setPage(1)}>« First</button>
        <button className="pg" disabled={cur <= 1} onClick={() => setPage(cur - 1)}>‹ Prev</button>
        <span className="muted" style={{ padding: '0 8px' }}>Page {cur} of {pageCount}</span>
        <button className="pg" disabled={cur >= pageCount} onClick={() => setPage(cur + 1)}>Next ›</button>
        <button className="pg" disabled={cur >= pageCount} onClick={() => setPage(pageCount)}>Last »</button>
      </div>
      {fileView && (
        <Modal title={fileView} onClose={() => setFileView(null)}>
          {fileView.toLowerCase().endsWith('.pdf') ? (
            <div className="file-prev">
              <span className="file-prev-ico"><Icon name="doc" size={44} /></span>
              <b>{fileView}</b>
              <span className="muted" style={{ fontSize: 12.5, textAlign: 'center' }}>
                PDF document — demo preview. In the real build this opens the stored file from the server.
              </span>
              <button className="btn sm" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Icon name="download" size={13} /> Download
              </button>
            </div>
          ) : (
            <div className="file-prev">
              <div className="file-prev-img">
                <Icon name="eye" size={40} />
                <span>photo preview</span>
              </div>
              <b>{fileView}</b>
              <span className="muted" style={{ fontSize: 12.5, textAlign: 'center' }}>
                Demo image placeholder — the real build shows the uploaded photo here.
              </span>
              <button className="btn sm" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Icon name="download" size={13} /> Download
              </button>
            </div>
          )}
        </Modal>
      )}
      {viewRow && (
        <Modal title="Record details" onClose={() => setViewRow(null)}>
          <div className="kv">
            {cols.map(c => (
              <span key={c.key} style={{ display: 'contents' }}>
                <span className="k">{c.label}</span><span>{String(viewRow[c.key] ?? '—')}</span>
              </span>
            ))}
          </div>
        </Modal>
      )}
    </div>
  )
}

/* ── Common master-form building blocks ────────────────── */
export function DynamicFields() {
  const [rows, setRows] = useState<{ label: string; value: string }[]>([
    { label: 'Alternate contact no', value: '78980800' },
  ])
  return (
    <div className="blk">
      <div className="blk-h">Additional details (custom fields)</div>
      {rows.map((r, i) => (
        <div key={i} className="dyn-row">
          <input placeholder="Label (e.g. Remarks)" value={r.label}
            onChange={e => setRows(rs => rs.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
          <input placeholder="Value" value={r.value}
            onChange={e => setRows(rs => rs.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} />
          <button className="btn sm danger" title="Remove" onClick={() => setRows(rs => rs.filter((_, j) => j !== i))}>×</button>
        </div>
      ))}
      <button className="btn sm" onClick={() => setRows(rs => [...rs, { label: '', value: '' }])}>＋ Add field</button>
    </div>
  )
}

type Addr = { l1: string; l2: string; city: string; state: string; pin: string }
const emptyAddr: Addr = { l1: '', l2: '', city: '', state: '', pin: '' }

function AddrInputs({ a, set, disabled }: { a: Addr; set: (k: keyof Addr, v: string) => void; disabled?: boolean }) {
  return (
    <div className="form-grid">
      <div className="field"><label>Address line 1</label><input value={a.l1} disabled={disabled} onChange={e => set('l1', e.target.value)} /></div>
      <div className="field"><label>Address line 2</label><input value={a.l2} disabled={disabled} onChange={e => set('l2', e.target.value)} /></div>
      <div className="field"><label>City</label><input value={a.city} disabled={disabled} onChange={e => set('city', e.target.value)} /></div>
      <div className="field"><label>State</label><input value={a.state} disabled={disabled} onChange={e => set('state', e.target.value)} /></div>
      <div className="field"><label>PIN code</label><input value={a.pin} disabled={disabled} onChange={e => set('pin', e.target.value)} /></div>
    </div>
  )
}

export function AddressBlock() {
  const [bill, setBill] = useState<Addr>(emptyAddr)
  const [ship, setShip] = useState<Addr>(emptyAddr)
  const [same, setSame] = useState(false)
  const shown = same ? bill : ship
  return (
    <div className="blk">
      <div className="blk-h">Billing address</div>
      <AddrInputs a={bill} set={(k, v) => setBill(b => ({ ...b, [k]: v }))} />
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '10px 0', fontSize: 13, cursor: 'pointer' }}>
        <input type="checkbox" checked={same} onChange={e => setSame(e.target.checked)} />
        Shipping address same as billing
      </label>
      <div className="blk-h">Shipping address</div>
      <AddrInputs a={shown} disabled={same} set={(k, v) => setShip(s => ({ ...s, [k]: v }))} />
    </div>
  )
}

export function FileUpload({ label = 'Logo / photo', pdf = false }: { label?: string; pdf?: boolean }) {
  const [name, setName] = useState('')
  const [url, setUrl] = useState('')
  const [err, setErr] = useState('')
  const onFile = (f: File | undefined) => {
    setErr(''); setName(''); setUrl('')
    if (!f) return
    if (f.size > 5 * 1024 * 1024) return setErr('File exceeds 5 MB limit')
    if (!pdf && !f.type.startsWith('image/')) return setErr('Only image files are allowed')
    if (pdf && f.type !== 'application/pdf') return setErr('Only PDF files are allowed')
    setName(f.name)
    if (pdf) setUrl(URL.createObjectURL(f))
  }
  return (
    <div className="field">
      <label>{label} {pdf ? '(PDF)' : '(image, max 5 MB)'}</label>
      <input type="file" accept={pdf ? 'application/pdf' : 'image/*'} onChange={e => onFile(e.target.files?.[0])} />
      {name && <div style={{ fontSize: 12.5, marginTop: 4 }}>📎 {name} {pdf && url && <a href={url} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', fontWeight: 600 }}>View</a>}</div>}
      {err && <div style={{ fontSize: 12.5, marginTop: 4, color: 'var(--red)' }}>⚠ {err}</div>}
    </div>
  )
}

export function MultiFileUpload({ label = 'Photos & documents' }: { label?: string }) {
  const [files, setFiles] = useState<{ name: string; size: string; url: string; isDoc: boolean }[]>([])
  const [err, setErr] = useState('')
  const onFiles = (list: FileList | null) => {
    if (!list) return
    setErr('')
    const rejected: string[] = []
    const add: typeof files = []
    Array.from(list).forEach(f => {
      if (f.size > 5 * 1024 * 1024) { rejected.push(f.name); return }
      add.push({
        name: f.name,
        size: f.size > 1024 * 1024 ? (f.size / 1048576).toFixed(1) + ' MB' : Math.round(f.size / 1024) + ' KB',
        url: URL.createObjectURL(f),
        isDoc: !f.type.startsWith('image/'),
      })
    })
    if (rejected.length) setErr('Over 5 MB — skipped: ' + rejected.join(', '))
    setFiles(fs => [...fs, ...add])
  }
  return (
    <div className="field">
      <label>{label} (images / PDF / docs · max 5 MB each)</label>
      <input type="file" multiple accept="image/*,.pdf,.doc,.docx,.xls,.xlsx"
        onChange={e => { onFiles(e.target.files); e.target.value = '' }} />
      {files.map((f, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, marginTop: 6 }}>
          <span style={{ color: 'var(--primary)' }}><Icon name={f.isDoc ? 'doc' : 'eye'} size={13} /></span>
          <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.name}</span>
          <span className="muted">{f.size}</span>
          <a href={f.url} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', fontWeight: 600 }}>View</a>
          <button className="row-x" title="Remove" onClick={() => setFiles(fs => fs.filter((_, j) => j !== i))}>×</button>
        </div>
      ))}
      {err && <div className="err">⚠ {err}</div>}
    </div>
  )
}

export function PhotoGallery({ label = 'Photos', max = 5 }: { label?: string; max?: number }) {
  const [photos, setPhotos] = useState<{ name: string; url: string; size: string }[]>([])
  const [err, setErr] = useState('')
  const onFiles = (list: FileList | null) => {
    if (!list) return
    setErr('')
    const errs: string[] = []
    const add: typeof photos = []
    Array.from(list).forEach(f => {
      if (photos.length + add.length >= max) { errs.push(`limit ${max} photos`); return }
      if (!f.type.startsWith('image/')) { errs.push(`${f.name}: not an image`); return }
      if (f.size > 5 * 1024 * 1024) { errs.push(`${f.name}: over 5 MB`); return }
      add.push({ name: f.name, url: URL.createObjectURL(f), size: f.size > 1048576 ? (f.size / 1048576).toFixed(1) + ' MB' : Math.round(f.size / 1024) + ' KB' })
    })
    if (errs.length) setErr('Skipped — ' + [...new Set(errs)].join('; '))
    setPhotos(ps => [...ps, ...add])
  }
  return (
    <div className="field">
      <label>{label} ({photos.length} / {max} · images only · max 5 MB each)</label>
      <input type="file" multiple accept="image/*" disabled={photos.length >= max}
        onChange={e => { onFiles(e.target.files); e.target.value = '' }} />
      {photos.length > 0 && (
        <div className="pg-grid">
          {photos.map((ph, i) => (
            <div key={i} className="pg-thumb" title={`${ph.name} · ${ph.size} — click to view`}>
              <img src={ph.url} alt={ph.name} onClick={() => window.open(ph.url, '_blank')} />
              <button className="pg-x" title="Remove" onClick={() => setPhotos(ps => ps.filter((_, j) => j !== i))}>×</button>
            </div>
          ))}
        </div>
      )}
      {err && <div className="err">⚠ {err}</div>}
    </div>
  )
}

export function NamedDocs({ max = 10 }: { max?: number }) {
  const [docs, setDocs] = useState<{ title: string; file: string; url: string; size: string }[]>([])
  const [title, setTitle] = useState('')
  const [pending, setPending] = useState<File | null>(null)
  const [err, setErr] = useState('')
  const pick = (f?: File) => {
    setErr('')
    if (!f) return
    const ok = /\.(pdf|docx?)$/i.test(f.name)
    if (!ok) { setErr('Only PDF or Word files (.pdf, .doc, .docx)'); return }
    if (f.size > 5 * 1024 * 1024) { setErr(`${f.name} is over the 5 MB limit`); return }
    setPending(f)
  }
  const add = () => {
    setErr('')
    if (docs.length >= max) return setErr(`Maximum ${max} documents`)
    if (!title.trim()) return setErr('Enter the document name first')
    if (!pending) return setErr('Choose a PDF or Word file')
    setDocs(d => [...d, {
      title: title.trim(), file: pending.name, url: URL.createObjectURL(pending),
      size: pending.size > 1048576 ? (pending.size / 1048576).toFixed(1) + ' MB' : Math.round(pending.size / 1024) + ' KB',
    }])
    setTitle(''); setPending(null)
  }
  return (
    <div className="blk">
      <div className="blk-h">Documents ({docs.length} / {max} · PDF or Word · max 5 MB each)</div>
      {docs.map((d, i) => (
        <div key={i} className="doc-row">
          <span style={{ color: 'var(--primary)' }}><Icon name="doc" size={15} /></span>
          <b style={{ minWidth: 140 }}>{d.title}</b>
          <span className="muted" style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.file} · {d.size}</span>
          <a href={d.url} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', fontWeight: 600, fontSize: 12.5 }}>View</a>
          <button className="row-x" title="Remove" onClick={() => setDocs(ds => ds.filter((_, j) => j !== i))}>×</button>
        </div>
      ))}
      {docs.length < max && (
        <div className="dyn-row" style={{ gridTemplateColumns: '1fr 1fr 90px' }}>
          <input placeholder="Document name (e.g. Fire NOC, Lease deed)" value={title} onChange={e => setTitle(e.target.value)} />
          <input type="file" accept=".pdf,.doc,.docx" onChange={e => { pick(e.target.files?.[0]); }} />
          <button className="btn sm primary" onClick={add}>＋ Add</button>
        </div>
      )}
      {pending && <div style={{ fontSize: 12, marginTop: 4 }} className="muted">Selected: {pending.name}</div>}
      {err && <div className="err">⚠ {err}</div>}
    </div>
  )
}

export function ContactHours() {
  return (
    <div className="blk">
      <div className="blk-h">Contact & working hours</div>
      <div className="form-grid">
        <Field label="Contact person" />
        <Field label="Email" type="email" />
        <Field label="Phone" placeholder="+91 …" />
        <Field label="Working hours" placeholder="Mon–Sat 09:00–18:00" />
      </div>
    </div>
  )
}
