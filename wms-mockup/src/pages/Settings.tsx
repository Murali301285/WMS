import { useState } from 'react'
import { PageHead, Tabs, Field, CField, Switch, DataTable, Modal, MockNote, SearchSelect, Icon } from '../components'
import { useStore } from '../store'

const TABS = ['General', 'Users & Roles', 'Security', 'Alerts & Notifications', 'WhatsApp Chatbot', 'Integrations & API', 'Subscription']

const seedUsers = [
  { name: 'Suresh M', email: 'suresh@chinergy.in', role: 'Org Admin', scope: 'All companies', mfa: 'On', status: 'Active' },
  { name: 'Lakshmi R', email: 'lakshmi@chinergy.in', role: 'Warehouse Manager', scope: 'WH01', mfa: 'On', status: 'Active' },
  { name: 'Operator 1', email: 'op1@chinergy.in', role: 'Operator', scope: 'WH01', mfa: 'Off', status: 'Active' },
  { name: 'Operator 2', email: 'op2@chinergy.in', role: 'Operator', scope: 'WH01', mfa: 'Off', status: 'Active' },
  { name: 'Meena K', email: 'meena@chinergy.in', role: 'Billing', scope: 'All companies', mfa: 'On', status: 'Active' },
  { name: 'Ravi Kumar', email: 'ravi@abcelectronics.in', role: 'Customer Portal', scope: 'C001', mfa: 'On', status: 'Active' },
]

const alertEvents = [
  'ASN created / vehicle at gate', 'GRN complete / discrepancy', 'Low stock (below reorder)',
  'Lot expiry approaching', 'Order dispatched', 'Delivered + POD', 'Invoice generated', 'Calendar event reminder',
]

export default function Settings() {
  const { theme, toggleTheme } = useStore()
  const [tab, setTab] = useState('General')
  const [users, setUsers] = useState(seedUsers)
  const [invite, setInvite] = useState(false)
  const [inv, setInv] = useState({ name: '', email: '', role: 'Operator', scope: 'WH01' })
  const [apiKey, setApiKey] = useState('')
  const genKey = () => setApiKey('sk_live_' + Array.from({ length: 28 }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]).join(''))

  return (
    <>
      <PageHead title="Settings" sub="Organization, users, security, notifications, chatbot, integrations and subscription" />
      <Tabs tabs={TABS} active={tab} onChange={setTab} />

      {tab === 'General' && (
        <div className="card" style={{ maxWidth: 760 }}>
          <h3>General</h3>
          <div className="form-grid">
            <Field label="Organization name" value="Chinergy Trading" />
            <Field label="Currency" options={['₹ INR', '$ USD', '€ EUR']} />
            <Field label="Timezone" options={['Asia/Kolkata (IST)', 'Asia/Dubai (GST)', 'UTC']} />
            <Field label="Financial-year start" options={['April', 'January']} />
          </div>
          <div style={{ marginTop: 16 }}>
            <Switch checked={theme === 'dark'} onChange={toggleTheme} label="Dark mode" />
          </div>
          <div style={{ marginTop: 14 }}><button className="btn primary">Save</button></div>
        </div>
      )}

      {tab === 'Users & Roles' && (<>
        <div className="toolbar"><button className="btn primary" onClick={() => setInvite(true)}>+ Invite user</button></div>
        <DataTable
          exportName="users"
          cols={[
            { key: 'name', label: 'Name' }, { key: 'email', label: 'Email', mono: true },
            { key: 'role', label: 'Role' }, { key: 'scope', label: 'Scope' },
            { key: 'mfa', label: 'MFA' }, { key: 'status', label: 'Status', badge: true },
          ]}
          rows={users}
          actions={{}}
        />
        {invite && (
          <Modal title="Invite user" onClose={() => setInvite(false)}>
            <div className="form-grid">
              <CField label="Full name" value={inv.name} onChange={v => setInv(s => ({ ...s, name: v }))} />
              <CField label="Email" value={inv.email} onChange={v => setInv(s => ({ ...s, email: v }))} type="email" />
              <CField label="Role" value={inv.role} onChange={v => setInv(s => ({ ...s, role: v }))}
                options={['Org Admin', 'Warehouse Manager', 'Supervisor', 'Operator', 'Billing', 'Customer Portal']} />
              <CField label="Scope" value={inv.scope} onChange={v => setInv(s => ({ ...s, scope: v }))}
                options={['All companies', 'WH01', 'WH02', 'C001', 'C002', 'C003']} />
            </div>
            <div style={{ marginTop: 14, display: 'flex', gap: 8 }}>
              <button className="btn primary" onClick={() => {
                if (!inv.name || !inv.email) return alert('Name and email are required')
                setUsers(u => [...u, { ...inv, mfa: 'Off', status: 'Invited' }])
                setInvite(false); setInv({ name: '', email: '', role: 'Operator', scope: 'WH01' })
              }}>Send invite</button>
              <button className="btn" onClick={() => setInvite(false)}>Cancel</button>
            </div>
          </Modal>
        )}
      </>)}

      {tab === 'Security' && (
        <div className="grid cols-2">
          <div className="card">
            <h3>Access policy</h3>
            <div className="p-row"><span>Enforce MFA for Admin / Manager</span><Switch checked onChange={() => {}} /></div>
            <div className="p-row"><span>Single Sign-On (SAML / OIDC)</span><Switch /></div>
            <div className="p-row"><span>Session timeout</span>
              <SearchSelect className="sm" options={['15 minutes', '30 minutes', '1 hour']} /></div>
            <div className="field" style={{ marginTop: 12 }}>
              <label>IP allowlist (one CIDR per line, blank = allow all)</label>
              <textarea rows={3} placeholder={'203.0.113.0/24\n198.51.100.42/32'} />
            </div>
          </div>
          <div className="card">
            <h3>Data protection</h3>
            <div className="p-row"><span>Encryption at rest</span><span className="badge green">AES-256 ✓</span></div>
            <div className="p-row"><span>Encryption in transit</span><span className="badge green">TLS 1.3 ✓</span></div>
            <div className="p-row"><span>Database backups</span><span>Daily 02:00 IST · last run OK</span></div>
            <div className="p-row"><span>Backup restore test</span><span>Monthly · last 01 Jun 2026</span></div>
            <div className="p-row"><span>Audit log retention</span>
              <SearchSelect className="sm" options={['365 days', '180 days', '730 days']} /></div>
          </div>
        </div>
      )}

      {tab === 'Alerts & Notifications' && (<>
        <div className="grid cols-3" style={{ marginBottom: 14 }}>
          <div className="card"><div className="p-row" style={{ border: 0, padding: 0 }}><span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--text)' }}><span style={{ color: 'var(--primary)' }}><Icon name="mail" size={15} /></span>Email</span><Switch checked onChange={() => {}} /></div><div className="muted" style={{ fontSize: 12 }}>SMTP / SES · live</div></div>
          <div className="card"><div className="p-row" style={{ border: 0, padding: 0 }}><span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--text)' }}><span style={{ color: 'var(--primary)' }}><Icon name="phone" size={15} /></span>SMS</span><Switch /></div><div className="muted" style={{ fontSize: 12 }}>MSG91 / Twilio · planned</div></div>
          <div className="card"><div className="p-row" style={{ border: 0, padding: 0 }}><span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--text)' }}><span style={{ color: 'var(--primary)' }}><Icon name="chat" size={15} /></span>WhatsApp</span><Switch /></div><div className="muted" style={{ fontSize: 12 }}>Business Cloud API · planned</div></div>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Trigger event</th><th>Email</th><th>SMS</th><th>WhatsApp</th></tr></thead>
            <tbody>
              {alertEvents.map((e, i) => (
                <tr key={e}>
                  <td>{e}</td>
                  <td><input type="checkbox" defaultChecked /></td>
                  <td><input type="checkbox" defaultChecked={i === 4 || i === 5} /></td>
                  <td><input type="checkbox" defaultChecked={i === 1 || i === 4} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>)}

      {tab === 'WhatsApp Chatbot' && (
        <div className="grid cols-2">
          <div className="card">
            <h3>Chatbot configuration</h3>
            <div className="p-row"><span>Enable WhatsApp chatbot</span><Switch checked onChange={() => {}} /></div>
            <div className="form-grid" style={{ marginTop: 12 }}>
              <Field label="Business number" value="+91 80470 12345" />
              <Field label="Display name" value="Chinergy WMS Bot" />
              <Field label="Webhook verify token" value="••••••••••" />
            </div>
            <MockNote>customers can query stock, order status and invoices by chatting with the business number.</MockNote>
          </div>
          <div className="card">
            <h3>Sample conversation</h3>
            <div className="chat">
              <div className="bub user">stock ABC001</div>
              <div className="bub bot">📦 <b>ABC001 · Mobile Charger 20W</b><br />On hand: 1,180 · Reserved: 200 · Available: 980<br />Locations: 4 · Lot B240601</div>
              <div className="bub user">order SO0021</div>
              <div className="bub bot">🧾 <b>SO0021</b> — Picking in progress (1/2 lines)<br />Due: 11 Jun · Ship to: Flipkart FC, Hoskote</div>
              <div className="bub user">invoice may</div>
              <div className="bub bot">💰 May 2026 invoice: <b>₹32,798</b> (Paid ✓)<br />PDF: chinergy.in/inv/BILL-2026-05-C001</div>
            </div>
          </div>
        </div>
      )}

      {tab === 'Integrations & API' && (<>
        <div className="grid cols-4" style={{ marginBottom: 14 }}>
          {[
            ['🧮 Tally', 'Accounting'], ['📚 Zoho Books', 'Accounting'],
            ['🛒 Shopify', 'E-commerce'], ['📦 Amazon MCF', 'E-commerce'],
            ['🚚 Shiprocket', 'Shipping'], ['🛻 Delhivery', 'Shipping'],
            ['💳 Razorpay', 'Payments'], ['🏦 Stripe', 'Payments'],
          ].map(([name, kind]) => (
            <div className="card" key={name}>
              <b>{name}</b>
              <div className="muted" style={{ fontSize: 12, margin: '4px 0 10px' }}>{kind}</div>
              <button className="btn sm">Connect</button>
            </div>
          ))}
        </div>
        <div className="grid cols-2">
          <div className="card">
            <h3>REST API</h3>
            <div className="kv">
              <span className="k">Base URL</span><span className="mono">https://api.chinergy.in/v1</span>
              <span className="k">Auth</span><span className="mono">Bearer &lt;API key&gt;</span>
              <span className="k">Endpoints</span><span className="mono">/items · /inventory · /orders · /asn · /invoices</span>
              <span className="k">Rate limit</span><span>120 req/min</span>
              <span className="k">Docs</span><span className="mono">api.chinergy.in/docs (OpenAPI)</span>
            </div>
            <div style={{ marginTop: 12, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <button className="btn primary sm" onClick={genKey}>Generate API key</button>
              {apiKey && <span className="mono" style={{ background: 'var(--th-bg)', padding: '6px 10px', borderRadius: 6 }}>{apiKey}</span>}
            </div>
          </div>
          <div className="card">
            <h3>Webhooks</h3>
            <div className="kv">
              <span className="k">Endpoint</span><span className="mono">POST https://yourapp.com/webhook</span>
              <span className="k">Events</span><span className="mono">grn.completed · order.dispatched · stock.low · invoice.generated</span>
              <span className="k">Signature</span><span className="mono">X-Chinergy-Signature (HMAC-SHA256)</span>
              <span className="k">Retries</span><span>5× exponential backoff</span>
            </div>
          </div>
        </div>
      </>)}

      {tab === 'Subscription' && (
        <div className="grid cols-2">
          <div className="card">
            <h3>Current plan</h3>
            <div style={{ fontSize: 24, fontWeight: 700, margin: '6px 0' }}>Enterprise <span className="badge green">Active</span></div>
            <div className="muted" style={{ marginBottom: 12 }}>₹24,999 / month · billed annually · renews 01 Jan 2027</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn primary sm">Upgrade</button>
              <button className="btn sm">Billing history</button>
            </div>
          </div>
          <div className="card">
            <h3>Usage vs limits</h3>
            {[
              ['Locations', 12, 20], ['Users', 48, 100], ['API calls (this month)', 120000, 500000], ['Storage (GB)', 320, 1024],
            ].map(([label, used, max]) => (
              <div key={String(label)} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 4 }}>
                  <span>{label}</span><span className="muted">{Number(used).toLocaleString()} / {Number(max).toLocaleString()}</span>
                </div>
                <div className="bar-track"><div className="bar-fill" style={{ width: `${(Number(used) / Number(max)) * 100}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
