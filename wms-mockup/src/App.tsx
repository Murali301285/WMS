import { useState } from 'react'
import { Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { useStore } from './store'
import { Pinwheel, SearchSelect, Icon } from './components'
import Dashboard from './pages/Dashboard'
import Masters from './pages/Masters'
import Inbound from './pages/Inbound'
import Putaway from './pages/Putaway'
import Movement from './pages/Movement'
import BreakBulk from './pages/BreakBulk'
import Kitting from './pages/Kitting'
import Orders from './pages/Orders'
import Picking from './pages/Picking'
import Packing from './pages/Packing'
import Dispatch from './pages/Dispatch'
import Delivery from './pages/Delivery'
import Billing from './pages/Billing'
import Alerts from './pages/Alerts'
import CustomerPortal from './pages/CustomerPortal'
import Mobile from './pages/Mobile'
import Login from './pages/Login'
import Calendar from './pages/Calendar'
import Settings from './pages/Settings'
import Profile from './pages/Profile'
import Analytics from './pages/Analytics'
import Reports from './pages/Reports'
import Expiry from './pages/Expiry'
import Challans from './pages/Challans'
import ChatWidget from './ChatWidget'
import HowItWorks from './pages/HowItWorks'
import Qc from './pages/Qc'
import Returns from './pages/Returns'

type Item = { to: string; label: string }
type Group = { label: string; ico: string; items: Item[] }

const groups: Group[] = [
  { label: 'Masters', ico: 'folder', items: [
    { to: '/masters?tab=items', label: 'Items' },
    { to: '/masters?tab=customers', label: 'Customers' },
    { to: '/masters?tab=locations', label: 'Locations & Bins' },
    { to: '/masters?tab=companies', label: 'Companies / Group' },
    { to: '/masters?tab=billing', label: 'Billing & Rate Cards' },
    { to: '/masters?tab=taxuom', label: 'Tax & UoM' },
  ]},
  { label: 'Transactions', ico: 'repeat', items: [
    { to: '/inbound', label: 'Inbound · ASN / GRN' },
    { to: '/putaway', label: 'Putaway' },
    { to: '/qc', label: 'QC & Holds' },
    { to: '/movement', label: 'Internal Movement' },
    { to: '/breakbulk', label: 'Break Bulk' },
    { to: '/kitting', label: 'Kitting' },
    { to: '/orders', label: 'Sales Orders' },
    { to: '/picking', label: 'Picking' },
    { to: '/packing', label: 'Packing' },
    { to: '/dispatch', label: 'Dispatch' },
    { to: '/challans', label: 'Delivery Challan' },
    { to: '/delivery', label: 'Delivery / POD' },
    { to: '/returns', label: 'Returns / RMA' },
    { to: '/billing', label: 'Billing Engine' },
  ]},
  { label: 'Insights', ico: 'chart', items: [
    { to: '/analytics', label: 'Analytics' },
    { to: '/reports', label: 'Reports' },
    { to: '/expiry', label: 'Expiry & Warranty' },
    { to: '/portal', label: 'Customer Portal' },
    { to: '/alerts', label: 'Alerts & Notifications' },
    { to: '/mobile', label: 'Handheld Views' },
  ]},
]

const titles: Record<string, string> = {
  '/': 'Dashboard', '/portal': 'Customer Portal', '/masters': 'Masters',
  '/inbound': 'Inbound', '/putaway': 'Putaway', '/inventory': 'Live Inventory',
  '/movement': 'Internal Movement', '/breakbulk': 'Break Bulk', '/kitting': 'Kitting',
  '/orders': 'Sales Orders', '/picking': 'Picking', '/packing': 'Packing',
  '/dispatch': 'Dispatch', '/challans': 'Delivery Challan', '/delivery': 'Delivery / POD', '/billing': 'Billing Engine',
  '/alerts': 'Alerts & Notifications', '/mobile': 'Handheld Views',
  '/analytics': 'Analytics', '/reports': 'Reports', '/expiry': 'Expiry & Warranty',
  '/qc': 'QC & Holds', '/returns': 'Returns / RMA',
  '/calendar': 'Calendar', '/settings': 'Settings', '/profile': 'My Profile',
}

export default function App() {
  const loc = useLocation()
  const nav = useNavigate()
  const store = useStore()
  const full = loc.pathname + loc.search
  const [collapsed, setCollapsed] = useState(false)
  const [open, setOpen] = useState<Record<string, boolean>>({}) // groups closed by default
  const [bellOpen, setBellOpen] = useState(false)
  const [avOpen, setAvOpen] = useState(false)

  if (loc.pathname === '/login') return <Login />
  if (loc.pathname === '/how-it-works') return <HowItWorks />
  // mock auth: app opens on the login page until signed in
  if (sessionStorage.getItem('wms-auth') !== '1') return <Navigate to="/login" replace />
  const isActive = (to: string) => (to.includes('?') ? full === to : loc.pathname === to)
  const closeDD = () => { setBellOpen(false); setAvOpen(false) }

  return (
    <div className={`layout ${collapsed ? 'collapsed' : ''}`}>
      <aside className="sidebar">
        <div className="brand">
          <Pinwheel size={30} className="pin-spin" />
          <span className="lbl">Chinergy<small>Warehouse Management</small></span>
        </div>
        <div className="nav-scroll">
          <NavLink to="/" className={`nav-item ${loc.pathname === '/' ? 'active' : ''}`}>
            <span className="ico"><Icon name="gauge" size={16} /></span><span className="lbl">Dashboard</span>
          </NavLink>
          {groups.map(g => (
            <div key={g.label}>
              <div className={`nav-parent ${open[g.label] ? 'open' : ''}`}
                onClick={() => setOpen(s => ({ ...s, [g.label]: !s[g.label] }))}>
                <span className="ico"><Icon name={g.ico} size={15} /></span><span className="lbl">{g.label}</span>
                <span className="chev">▶</span>
              </div>
              {open[g.label] && (
                <div className="nav-sub">
                  {g.items.map(i => (
                    <NavLink key={i.to} to={i.to} className={`nav-item ${isActive(i.to) ? 'active' : ''}`}>
                      <span className="lbl">{i.label}</span>
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="sidebar-bottom">
          <NavLink to="/calendar" className={`nav-item ${loc.pathname === '/calendar' ? 'active' : ''}`}>
            <span className="ico"><Icon name="calendar" size={16} /></span><span className="lbl">Calendar</span>
          </NavLink>
          <NavLink to="/settings" className={`nav-item ${loc.pathname === '/settings' ? 'active' : ''}`}>
            <span className="ico"><Icon name="gear" size={16} /></span><span className="lbl">Settings</span>
          </NavLink>
        </div>
        <div className="sidebar-foot">
          Plan: <b>Enterprise</b><br />
          Locations: <b>12 / 20</b> · Users: <b>48</b>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <button className="icon-btn" title="Toggle menu" onClick={() => setCollapsed(c => !c)}><Icon name="menu" size={16} /></button>
          <span>
            <span className="ctx-lbl">Group</span>
            <SearchSelect className="sm" options={['Chinergy Group']} />
          </span>
          <span>
            <span className="ctx-lbl">Company</span>
            <SearchSelect className="sm" options={['Chinergy Logistics Pvt Ltd', 'Chinergy Supply Chain LLP']} />
          </span>
          <span>
            <span className="ctx-lbl">Location</span>
            <SearchSelect className="sm" options={['WH01 — Bengaluru', 'WH02 — Chennai', 'Kitting Unit — Hosur']} />
          </span>
          <span style={{ flex: 1 }} />
          <input type="search" placeholder="Search anything…" />
          <button className="icon-btn" title="Toggle light/dark theme" onClick={store.toggleTheme}>
            <Icon name={store.theme === 'light' ? 'moon' : 'sun'} size={16} />
          </button>
          <span className="dd-wrap">
            <button className="icon-btn" title="Notifications"
              onClick={() => { setAvOpen(false); setBellOpen(b => !b); if (!bellOpen) store.markAllRead() }}>
              <Icon name="bell" size={16} />
              {store.unread > 0 && <span className="bell-dot">{store.unread}</span>}
            </button>
            {bellOpen && (
              <div className="dd" style={{ minWidth: 330 }}>
                <div className="dd-h"><b>Notifications</b></div>
                <div style={{ maxHeight: 300, overflowY: 'auto' }}>
                  {store.notifs.length === 0 && <div className="dd-item muted">No notifications</div>}
                  {store.notifs.map(n => (
                    <div key={n.id} className={`dd-item ${n.read ? '' : 'unread'}`}>
                      <span style={{ color: 'var(--primary)' }}><Icon name="bell" size={15} /></span>
                      <span>{n.text}<br /><span className="muted-sm">{n.at}</span></span>
                    </div>
                  ))}
                </div>
                <div className="dd-foot">
                  <button className="btn sm" onClick={store.clearNotifs}>Clear all</button>
                  <button className="btn sm" onClick={() => { closeDD(); nav('/alerts') }}>Alert settings</button>
                </div>
              </div>
            )}
          </span>
          <span className="dd-wrap">
            <button className="avatar" onClick={() => { setBellOpen(false); setAvOpen(a => !a) }}>LR</button>
            {avOpen && (
              <div className="dd">
                <div className="dd-h">
                  <b>Lakshmi R</b><br />
                  <span className="muted-sm">lakshmi@chinergy.in</span><br />
                  <span className="badge blue" style={{ marginTop: 4 }}>Warehouse Manager</span>
                </div>
                <button className="dd-item" onClick={() => { closeDD(); nav('/profile') }} style={{ alignItems: 'center' }}><Icon name="user" size={15} /> View Profile</button>
                <button className="dd-item" onClick={() => { closeDD(); sessionStorage.removeItem('wms-auth'); nav('/login', { replace: true }) }} style={{ alignItems: 'center' }}><Icon name="logout" size={15} /> Log out</button>
              </div>
            )}
          </span>
        </header>
        {(bellOpen || avOpen) && <div className="click-away" onClick={closeDD} />}
        <main className="content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/portal" element={<CustomerPortal />} />
            <Route path="/masters" element={<Masters />} />
            <Route path="/inbound" element={<Inbound />} />
            <Route path="/putaway" element={<Putaway />} />
            <Route path="/inventory" element={<Navigate to="/" replace />} />
            <Route path="/movement" element={<Movement />} />
            <Route path="/breakbulk" element={<BreakBulk />} />
            <Route path="/kitting" element={<Kitting />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/picking" element={<Picking />} />
            <Route path="/packing" element={<Packing />} />
            <Route path="/dispatch" element={<Dispatch />} />
            <Route path="/challans" element={<Challans />} />
            <Route path="/delivery" element={<Delivery />} />
            <Route path="/billing" element={<Billing />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/mobile" element={<Mobile />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/expiry" element={<Expiry />} />
            <Route path="/qc" element={<Qc />} />
            <Route path="/returns" element={<Returns />} />
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/profile" element={<Profile />} />
          </Routes>
        </main>
      </div>
      <ChatWidget />
    </div>
  )
}
