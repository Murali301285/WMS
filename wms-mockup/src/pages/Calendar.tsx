import { useState } from 'react'
import { PageHead, Modal, CField } from '../components'
import { useStore, CalEvent } from '../store'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const DOWS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const COLORS = ['#ea7317', '#2563eb', '#15803d', '#6d28d9', '#b91c1c', '#0e7490']
const REMINDERS = ['None', '10 min before', '30 min before', '1 hour before', '1 day before']
const pad = (n: number) => String(n).padStart(2, '0')
const dstr = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`

const emptyForm = { title: '', date: '', allDay: false, start: '09:00', end: '10:00', reminder: 'None', location: '', notes: '', color: COLORS[0] }

export default function Calendar() {
  const { events, addEvent, deleteEvent } = useStore()
  const today = new Date()
  const todayStr = dstr(today.getFullYear(), today.getMonth(), today.getDate())
  const [ym, setYm] = useState({ y: today.getFullYear(), m: today.getMonth() })
  const [form, setForm] = useState<typeof emptyForm | null>(null)
  const set = (k: string) => (v: string) => setForm(f => (f ? { ...f, [k]: v } : f))

  const first = new Date(ym.y, ym.m, 1)
  const offset = (first.getDay() + 6) % 7
  const dim = new Date(ym.y, ym.m + 1, 0).getDate()
  const cells: (number | null)[] = [...Array(offset).fill(null), ...Array.from({ length: dim }, (_, i) => i + 1)]
  while (cells.length % 7) cells.push(null)

  const move = (d: number) => setYm(({ y, m }) => {
    const nm = m + d
    return { y: y + Math.floor(nm / 12), m: ((nm % 12) + 12) % 12 }
  })
  const byDate = (ds: string) => events.filter(e => e.date === ds)
  const upcoming = [...events].filter(e => e.date >= todayStr).sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))

  const save = () => {
    if (!form) return
    if (!form.title.trim()) return alert('Event title is required')
    if (!form.allDay && form.end < form.start) return alert('End time must be after start time')
    addEvent({ ...form, start: form.allDay ? '' : form.start, end: form.allDay ? '' : form.end })
    setForm(null)
  }

  return (
    <>
      <PageHead title="Calendar" sub="Click any day to add an event — events & reminders also appear in the notification bell" />
      <div className="cal-head">
        <h2>{MONTHS[ym.m]} {ym.y}</h2>
        <button className="btn sm" onClick={() => move(-1)}>‹ Prev</button>
        <button className="btn sm" onClick={() => setYm({ y: today.getFullYear(), m: today.getMonth() })}>Today</button>
        <button className="btn sm" onClick={() => move(1)}>Next ›</button>
        <span style={{ flex: 1 }} />
        <button className="btn primary sm" onClick={() => setForm({ ...emptyForm, date: todayStr })}>+ New event</button>
      </div>
      <div className="cal-grid">
        {DOWS.map(d => <div key={d} className="cal-dow">{d}</div>)}
        {cells.map((d, i) => {
          if (d === null) return <div key={i} className="cal-cell blank" />
          const ds = dstr(ym.y, ym.m, d)
          return (
            <div key={i} className={`cal-cell ${ds === todayStr ? 'today' : ''}`}
              onClick={() => setForm({ ...emptyForm, date: ds })}>
              <div className="cal-day">{d}</div>
              {byDate(ds).map(e => (
                <span key={e.id} className="cal-ev" style={{ background: e.color }} title={e.title}>
                  {e.allDay ? '' : e.start + ' '}{e.title}
                </span>
              ))}
            </div>
          )
        })}
      </div>

      <h3 style={{ fontSize: 14.5, margin: '20px 0 10px' }}>Upcoming events</h3>
      <div className="card">
        {upcoming.length === 0 && <div className="muted">Nothing scheduled.</div>}
        {upcoming.map(e => <UpcomingRow key={e.id} e={e} onDelete={() => deleteEvent(e.id)} />)}
      </div>

      {form && (
        <Modal title="New event" onClose={() => setForm(null)}>
          <div className="form-grid">
            <div style={{ gridColumn: '1 / -1' }}>
              <CField label="Title" value={form.title} onChange={set('title')} placeholder="e.g. ASN0008 expected" />
            </div>
            <CField label="Date" value={form.date} onChange={set('date')} type="date" />
            <div className="field">
              <label>All-day</label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, paddingTop: 6, cursor: 'pointer', fontSize: 13 }}>
                <input type="checkbox" checked={form.allDay}
                  onChange={e => setForm(f => (f ? { ...f, allDay: e.target.checked } : f))} />
                All-day event
              </label>
            </div>
            <CField label="Start time" value={form.start} onChange={set('start')} type="time" disabled={form.allDay} />
            <CField label="End time" value={form.end} onChange={set('end')} type="time" disabled={form.allDay} />
            <CField label="Reminder" value={form.reminder} onChange={set('reminder')} options={REMINDERS} />
            <CField label="Location" value={form.location} onChange={set('location')} placeholder="Dock 1 / WH01…" />
          </div>
          <div className="field" style={{ margin: '12px 0' }}>
            <label>Notes</label>
            <textarea rows={2} value={form.notes} onChange={e => setForm(f => (f ? { ...f, notes: e.target.value } : f))} />
          </div>
          <div className="field" style={{ marginBottom: 14 }}>
            <label>Colour</label>
            <div className="color-row">
              {COLORS.map(c => (
                <span key={c} className={`color-dot ${form.color === c ? 'sel' : ''}`} style={{ background: c }}
                  onClick={() => setForm(f => (f ? { ...f, color: c } : f))} />
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn primary" onClick={save}>Save event</button>
            <button className="btn" onClick={() => setForm(null)}>Cancel</button>
          </div>
        </Modal>
      )}
    </>
  )
}

function UpcomingRow({ e, onDelete }: { e: CalEvent; onDelete: () => void }) {
  return (
    <div className="p-row">
      <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ width: 10, height: 10, borderRadius: '50%', background: e.color, flexShrink: 0 }} />
        <span>
          <b>{e.title}</b>
          {e.location && <span className="muted"> · {e.location}</span>}
          <br />
          <span className="muted" style={{ fontSize: 12 }}>
            {e.date} {e.allDay ? '· All day' : `· ${e.start}–${e.end}`}
            {e.reminder !== 'None' && ` · ⏰ ${e.reminder}`}
          </span>
        </span>
      </span>
      <button className="btn sm danger" title="Delete event" onClick={onDelete}>🗑</button>
    </div>
  )
}
