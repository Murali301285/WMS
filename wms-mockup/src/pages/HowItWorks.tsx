import { useNavigate } from 'react-router-dom'
import { Icon, Pinwheel } from '../components'

type Step = { ico: string; title: string; brief: string; inputs: string[] }

const setup: Step[] = [
  { ico: 'folder', title: '1 · Group & Companies', brief: 'Create your organization and the legal entities under it.',
    inputs: ['Company name, GSTIN, state', 'Invoice series prefix (e.g. CL/INV/26-27/)', 'Address, contact & working hours', 'Logo upload'] },
  { ico: 'user', title: '2 · Users & Roles', brief: 'Invite your team and decide who can do what.',
    inputs: ['Name & work email (invite is mailed)', 'Role: Admin / Manager / Supervisor / Operator / Billing / Portal', 'Scope: company, warehouse or customer', 'MFA enforcement for admins'] },
  { ico: 'pin', title: '3 · Warehouses, Racks & Bins', brief: 'Build the physical map the barcodes will follow.',
    inputs: ['Warehouse + zones (A, B…)', 'Racks, levels, bins with dimensions & capacity', 'Auto-generate location codes (WH01-A01-01-01)', 'Print Code-128 location labels'] },
  { ico: 'box', title: '4 · Items / SKUs', brief: 'Catalogue everything you will stock, per customer.',
    inputs: ['SKU code, name, brand, EAN barcode', 'Category, HSN, UoM, shelf life', 'Tracking: None / Lot-Batch / Serial', 'Sales & purchase price, reorder level, photo'] },
  { ico: 'rupee', title: '5 · Customers & Rate Cards', brief: 'Who you store for, and what each activity costs them.',
    inputs: ['Customer code, GSTIN, credit terms', 'Billing & shipping address ("same as" supported)', 'Rate card: storage/day, receiving, dispatch, kitting, break-bulk', 'Alert contacts (email now, SMS/WhatsApp later)'] },
  { ico: 'truck', title: '6 · Tax, UoM & Doc Series', brief: 'Complete the reference masters used by billing.',
    inputs: ['GST rates (CGST+SGST / IGST)', 'Units of measure & decimals', 'Document number series per company'] },
]

const daily: Step[] = [
  { ico: 'doc', title: 'ASN', brief: 'Customer announces an inbound shipment.',
    inputs: ['Reference auto (ASN0008)', 'Customer, expected date, vehicle', 'Expected line items'] },
  { ico: 'truck', title: 'Gate Entry', brief: 'Vehicle arrives and is logged at the dock.',
    inputs: ['Vehicle & driver details', 'Seal number, dock door', 'Creates GRN-pending'] },
  { ico: 'download', title: 'GRN / Receiving', brief: 'Staff scan each SKU; shortages & damage flagged.',
    inputs: ['Scan SKU EAN per carton', 'Lot / expiry / serial capture', 'Discrepancy alert to customer'] },
  { ico: 'qr', title: 'HU Labels', brief: 'Every pallet/carton gets a barcode — the unit everything moves by.',
    inputs: ['Units per HU', 'Print HU000123 labels (Code 128)'] },
  { ico: 'shield', title: 'QC & Holds', brief: 'Sampling on receipt; failed stock goes to Quarantine — never pickable.',
    inputs: ['Sampling rule per customer (AQL)', 'States: QC-Hold / Quarantine / Damaged / Blocked', 'Release needs reason + audit log'] },
  { ico: 'pin', title: 'Putaway', brief: 'Scan HU → scan suggested bin. Inventory updates instantly.',
    inputs: ['System suggests bin by rules', 'Override allowed with reason', 'Audit trail logged'] },
  { ico: 'layers', title: 'Live Inventory', brief: 'Real-time stock by customer, SKU, lot and bin.',
    inputs: ['On-hand / reserved / available', 'Stock aging & expiry watch', 'Cycle counts — variances need maker-checker approval'] },
  { ico: 'tool', title: 'VAS — Break Bulk & Kitting', brief: 'Split pallets or assemble kits; billing is automatic.',
    inputs: ['Split qty → new HU + label', 'BOM-based kit builds', 'Charges auto-added to customer'] },
  { ico: 'cart', title: 'Order → Pick', brief: 'Customer order reserves stock; pickers follow scan-confirmed lists.',
    inputs: ['SO upload or API', 'FEFO/FIFO allocation', 'Scan location → HU → confirm qty'] },
  { ico: 'grid', title: 'Pack', brief: 'Every item scan-validated against the order. Wrong item = beep.',
    inputs: ['Scan order, scan items', 'Packing slip printed'] },
  { ico: 'send', title: 'Dispatch & Challan', brief: 'Invoice, e-way bill, shipping labels, DC — gate-out checklist.',
    inputs: ['Transporter & vehicle', 'GST invoice + EWB via API', 'Delivery challan (returnable / non-returnable)'] },
  { ico: 'home', title: 'Delivery & POD', brief: 'Track the vehicle; capture proof of delivery.',
    inputs: ['Status events to customer', 'Photo + signature + geo-stamp'] },
  { ico: 'repeat', title: 'Returns / RMA', brief: 'Returns land in quarantine, get inspected, then restocked, scrapped or sent back.',
    inputs: ['RMA with reason code + photos', 'Disposition: Restock / Scrap / RTV', 'Handling fee bills automatically'] },
  { ico: 'rupee', title: 'Billing & Insights', brief: 'Nightly storage billing, monthly GST invoice, live dashboards.',
    inputs: ['Storage snapshot per night', 'Activity charges from events', 'Analytics, reports, expiry alerts'] },
]

function Path({ steps, accent }: { steps: Step[]; accent?: boolean }) {
  return (
    <div className="wf-path">
      {steps.map((s, i) => (
        <div className={`wf-step ${accent ? 'accent' : ''}`} key={s.title}>
          <div className="wf-node">
            <span className="wf-ico"><Icon name={s.ico} size={20} /></span>
            {i < steps.length - 1 && <span className="wf-link" />}
          </div>
          <b className="wf-title">{s.title}</b>
          <span className="wf-brief">{s.brief}</span>
          <div className="wf-more">
            <span className="wf-more-h">What you enter / what happens</span>
            <ul>{s.inputs.map(x => <li key={x}>{x}</li>)}</ul>
          </div>
        </div>
      ))}
    </div>
  )
}

export default function HowItWorks() {
  const nav = useNavigate()
  return (
    <div className="wf-page">
      <header className="wf-head">
        <Pinwheel size={36} className="pin-spin" />
        <div>
          <h1>How Chinergy WMS works</h1>
          <p>One-time setup, then a barcode-driven daily flow — hover any step for the full detail.</p>
        </div>
        <span style={{ flex: 1 }} />
        <button className="btn" style={{ background: 'rgba(255,255,255,0.15)', borderColor: 'rgba(255,255,255,0.4)', color: '#fff' }}
          onClick={() => nav('/login')}>← Back to sign in</button>
      </header>

      <div className="wf-body">
        <section>
          <div className="wf-sec">
            <span className="wf-badge">Phase 1</span>
            <h2>One-time setup</h2>
            <p className="muted">Done once by the admin, in this order — each step feeds the next.</p>
          </div>
          <Path steps={setup} />
        </section>

        <section style={{ marginTop: 40 }}>
          <div className="wf-sec">
            <span className="wf-badge">Phase 2</span>
            <h2>Daily operations — inbound to invoice</h2>
            <p className="muted">Every movement is a barcode scan; every scan updates inventory, the audit trail and billing.</p>
          </div>
          <Path steps={daily} accent />
        </section>

        <section className="wf-foot-grid">
          <div className="card">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span style={{ color: 'var(--primary)' }}><Icon name="shield" size={16} /></span>Who does what</h3>
            <div className="p-row"><span><b>Admin</b></span><span className="muted">Setup, users, rate cards, settings</span></div>
            <div className="p-row"><span><b>Warehouse Manager</b></span><span className="muted">GRN approvals, waves, adjustments</span></div>
            <div className="p-row"><span><b>Operator (handheld)</b></span><span className="muted">Receive, putaway, pick, pack — scan only</span></div>
            <div className="p-row"><span><b>Billing</b></span><span className="muted">Invoices, rate changes (maker-checker)</span></div>
            <div className="p-row" style={{ borderBottom: 'none' }}><span><b>Customer portal</b></span><span className="muted">Own stock, ASNs, orders, invoices only</span></div>
          </div>
          <div className="card">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span style={{ color: 'var(--primary)' }}><Icon name="bell" size={16} /></span>Alerts along the way</h3>
            <div className="p-row"><span>GRN discrepancy</span><span className="badge blue">Email</span></div>
            <div className="p-row"><span>Low stock / expiry approaching</span><span className="badge blue">Email</span></div>
            <div className="p-row"><span>Dispatched / Delivered + POD</span><span className="badge blue">Email</span></div>
            <div className="p-row" style={{ borderBottom: 'none' }}><span>SMS & WhatsApp</span><span className="badge amber">Coming soon</span></div>
          </div>
          <div className="card">
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span style={{ color: 'var(--primary)' }}><Icon name="qr" size={16} /></span>The three barcodes</h3>
            <div className="p-row"><span className="mono">LOC000012</span><span className="muted">Every bin / location</span></div>
            <div className="p-row"><span className="mono">HU000123</span><span className="muted">Every pallet / carton (Handling Unit)</span></div>
            <div className="p-row" style={{ borderBottom: 'none' }}><span className="mono">8901234567890</span><span className="muted">Customer SKU EAN</span></div>
          </div>
        </section>
      </div>
    </div>
  )
}
