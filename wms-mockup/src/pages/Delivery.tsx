import { useState } from 'react'
import { PageHead, DataTable, MockNote } from '../components'
import { TxnHistoryModal } from '../masterTools'
import { deliveries } from '../mockData'

export default function Delivery() {
  const [hist, setHist] = useState(false)
  return (
    <>
      <PageHead title="Delivery Tracking & POD" sub="Track vehicle, capture Proof of Delivery — V3 scope, wireframed for completeness" actions={<button className="btn" onClick={() => setHist(true)}>⟲ View previous deliveries</button>} />
      <MockNote>V3 module — transporter API integration (or driver PWA) updates status; POD photo/signature uploaded against the DO.</MockNote>
      <DataTable cols={[
        { key: 'do', label: 'DO #', mono: true }, { key: 'so', label: 'SO', mono: true },
        { key: 'eta', label: 'ETA' }, { key: 'lastScan', label: 'Last Scan / Event' },
        { key: 'pod', label: 'POD', mono: true }, { key: 'status', label: 'Status', badge: true },
      ]} rows={deliveries} />
      <div className="grid cols-2" style={{ marginTop: 16 }}>
        <div className="card">
          <h3>POD Capture (driver mobile)</h3>
          <div className="kv">
            <span className="k">DO</span><span className="mono">DO0011</span>
            <span className="k">Receiver name</span><span>____________</span>
            <span className="k">Photo</span><span>📷 Capture package at doorstep</span>
            <span className="k">Signature</span><span>✍️ Sign on screen</span>
            <span className="k">Geo-stamp</span><span>Auto (lat/long + time)</span>
          </div>
          <div style={{ marginTop: 12 }}><button className="btn primary">Mark Delivered</button></div>
        </div>
        <div className="card">
          <h3>Delivery Alerts</h3>
          <div className="p-row"><span>Out for delivery</span><span>Email ✓ · WhatsApp (planned)</span></div>
          <div className="p-row"><span>Delivered + POD link</span><span>Email ✓ · SMS (planned)</span></div>
          <div className="p-row"><span>Delivery exception</span><span>Email ✓ to CS team</span></div>
        </div>
      </div>
      {hist && (
        <TxnHistoryModal
          title="Previous deliveries"
          onClose={() => setHist(false)}
          tabs={[{
            label: 'Deliveries',
            cols: [
              { key: 'date', label: 'Date', mono: true }, { key: 'do', label: 'DO #', mono: true },
              { key: 'so', label: 'SO', mono: true }, { key: 'eta', label: 'ETA', mono: true },
              { key: 'lastScan', label: 'Last Scan / Event' }, { key: 'pod', label: 'POD', mono: true },
              { key: 'status', label: 'Status', badge: true },
            ],
            rows: [
              { date: '2026-06-11', do: 'DO0011', so: 'SO0018', eta: '2026-06-11', lastScan: 'Chennai Hub · 06:40', pod: '—', status: 'In Transit' },
              { date: '2026-06-09', do: 'DO0010', so: 'SO0017', eta: '2026-06-09', lastScan: 'Delivered · 14:22', pod: 'POD_DO0010.jpg', status: 'Delivered ✓' },
              { date: '2026-06-04', do: 'DO0009', so: 'SO0016', eta: '2026-06-04', lastScan: 'Delivered · 11:05', pod: 'POD_DO0009.jpg', status: 'Delivered ✓' },
              { date: '2026-05-30', do: 'DO0008', so: 'SO0014', eta: '2026-05-30', lastScan: 'Delivered · 16:48', pod: 'POD_DO0008.jpg', status: 'Delivered ✓' },
              { date: '2026-05-23', do: 'DO0007', so: 'SO0013', eta: '2026-05-23', lastScan: 'Delivered · 10:12', pod: 'POD_DO0007.jpg', status: 'Delivered ✓' },
            ],
          }]}
        />
      )}
    </>
  )
}
