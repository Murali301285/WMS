import { useNavigate } from 'react-router-dom'
import { Pinwheel, Icon } from '../components'

const features = [
  { ico: 'box', title: 'Storage', desc: 'Co-located, bin-level storage billed per pallet per day.' },
  { ico: 'truck', title: 'Inbound receiving', desc: 'ASN, gate entry and barcode-scanned GRN at the dock.' },
  { ico: 'pin', title: 'Putaway', desc: 'Scan HU → scan bin, with system-suggested locations.' },
  { ico: 'layers', title: 'Inventory management', desc: 'Live stock by SKU, lot and bin with a full audit trail.' },
  { ico: 'tool', title: 'Break bulk', desc: 'Split pallets into smaller units — both HUs stay tracked.' },
  { ico: 'grid', title: 'Kitting', desc: 'BOM-based assembly that turns components into kit SKUs.' },
  { ico: 'cart', title: 'Pick & Pack', desc: 'FEFO/FIFO pick lists with scan-validated packing.' },
  { ico: 'send', title: 'Dispatch', desc: 'Invoice, e-way bill and shipping labels in one step.' },
  { ico: 'home', title: 'Last-mile delivery', desc: 'Transporter tracking with proof-of-delivery capture.' },
  { ico: 'rupee', title: 'Billing — storage & transactions', desc: 'Automatic monthly GST invoices from per-customer rate cards.' },
]

export default function Login() {
  const nav = useNavigate()
  return (
    <div className="login-wrap">
      <div className="login-left">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Pinwheel size={46} className="pin-spin" />
            <div style={{ lineHeight: 1 }}>
              <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'Georgia, serif' }}>Chinergy</div>
              <div style={{ fontSize: 11, letterSpacing: 3, textTransform: 'uppercase', color: '#ffe9d2', marginTop: 4 }}>Warehouse Management</div>
            </div>
          </div>
          <p className="login-tag">
            Run your entire warehousing business from one secure platform — multi-company
            inventory, barcode-driven operations and per-unit billing for individuals
            and organizations, from inbound to dispatch.
          </p>
          <div className="login-feats">
            {features.map(f => (
              <div className="login-feat" key={f.title}>
                <span className="fi"><Icon name={f.ico} size={18} /></span>
                <span>
                  <b className="ft">{f.title}</b>
                  <span className="fd">{f.desc}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <button className="hiw-btn" title="How the system works" onClick={() => nav('/how-it-works')}>
        <Icon name="doc" size={15} /> How it works
      </button>
      <div className="login-right">
        <div className="login-card">
          <h2>Sign in</h2>
          <p className="muted" style={{ margin: '4px 0 22px' }}>Welcome back. Please enter your details.</p>
          <div className="field" style={{ marginBottom: 14 }}>
            <label>Work email</label>
            <input type="email" defaultValue="ops@chinergy.in" />
          </div>
          <div className="field" style={{ marginBottom: 14 }}>
            <label>Password</label>
            <input type="password" defaultValue="password" />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, fontSize: 13 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input type="checkbox" defaultChecked /> Remember me
            </label>
            <a href="#" style={{ color: '#ea7317', fontWeight: 600 }}>Forgot password?</a>
          </div>
          <button className="login-btn" onClick={() => { sessionStorage.setItem('wms-auth', '1'); nav('/') }}>Sign in →</button>
          <div className="muted" style={{ textAlign: 'center', marginTop: 18, fontSize: 12 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><span style={{ color: 'var(--primary)' }}><Icon name="shield" size={13} /></span>Protected by MFA · SOC 2 / ISO 27001 aligned</span>
          </div>
        </div>
      </div>
    </div>
  )
}
