import { createContext, useContext, useEffect, useState, ReactNode } from 'react'

export type Notif = { id: number; at: string; text: string; read: boolean }
export type CalEvent = {
  id: number; date: string; title: string; allDay: boolean; start: string; end: string
  reminder: string; location: string; notes: string; color: string
}

type Store = {
  theme: string; toggleTheme: () => void
  notifs: Notif[]; unread: number
  pushNotif: (text: string) => void; markAllRead: () => void; clearNotifs: () => void
  events: CalEvent[]; addEvent: (e: Omit<CalEvent, 'id'>) => void; deleteEvent: (id: number) => void
}

const Ctx = createContext<Store>(null as any)
export const useStore = () => useContext(Ctx)

let nid = 100
const nowHM = () => {
  const d = new Date()
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')
}

const seedNotifs: Notif[] = [
  { id: 1, at: '08:15', text: 'Expiry alert: Lot L250310 (XYZ010) expires in 90 days', read: false },
  { id: 2, at: '07:00', text: 'Low stock: ABC003 below reorder level (800 < 1000)', read: false },
  { id: 3, at: 'Yesterday', text: 'SO0018 dispatched via SafeXpress, EWB1029384756', read: true },
]

const seedEvents: CalEvent[] = [
  { id: 1, date: '2026-06-11', title: 'ASN0007 expected — ABC Electronics', allDay: true, start: '', end: '', reminder: '1 hour before', location: 'Dock 1', notes: '', color: '#ea7317' },
  { id: 2, date: '2026-06-12', title: 'KO0005 kitting due', allDay: false, start: '10:00', end: '12:00', reminder: '30 min before', location: 'Kitting Stn 1', notes: '', color: '#6d28d9' },
  { id: 3, date: '2026-06-15', title: 'Cycle count — Zone A', allDay: true, start: '', end: '', reminder: '1 day before', location: 'WH01', notes: '', color: '#2563eb' },
  { id: 4, date: '2026-06-30', title: 'Monthly invoice run', allDay: true, start: '', end: '', reminder: '1 day before', location: '', notes: 'Automatic job', color: '#b91c1c' },
]

export function AppProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState('light')
  const [notifs, setNotifs] = useState<Notif[]>(seedNotifs)
  const [events, setEvents] = useState<CalEvent[]>(seedEvents)

  useEffect(() => { document.body.dataset.theme = theme }, [theme])

  const pushNotif = (text: string) =>
    setNotifs(n => [{ id: ++nid, at: nowHM(), text, read: false }, ...n])

  const store: Store = {
    theme,
    toggleTheme: () => setTheme(t => (t === 'light' ? 'dark' : 'light')),
    notifs,
    unread: notifs.filter(n => !n.read).length,
    pushNotif,
    markAllRead: () => setNotifs(n => n.map(x => ({ ...x, read: true }))),
    clearNotifs: () => setNotifs([]),
    events,
    addEvent: e => {
      setEvents(ev => [...ev, { ...e, id: ++nid }])
      pushNotif(`Event added: "${e.title}" on ${e.date}` + (e.reminder !== 'None' ? ` · reminder ${e.reminder}` : ''))
    },
    deleteEvent: id => setEvents(ev => ev.filter(e => e.id !== id)),
  }
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>
}
