import { useState } from 'react'
import { PageHead, Stat, DataTable, Tabs, MockNote } from '../components'
import { salesOrders, inventory } from '../mockData'
import DashInventory from './DashInventory'
import InventoryLive from './Inventory'

function Bar({ label, pct, color }: { label: string; pct: number; color?: string }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 4 }}>
        <span>{label}</span><span className="muted">{pct}%</span>
      </div>
      <div className="bar-track"><div className="bar-fill" style={{ width: `${pct}%`, background: color }} /></div>
    </div>
  )
}

export default function Dashboard() {
  const [tab, setTab] = useState('Warehouse Ops')
  return (
    <>
      <PageHead title="Dashboard" sub="WH01 — Bengaluru · Wednesday, 10 Jun 2026" />
      <Tabs tabs={['Warehouse Ops', 'Management', 'Inventory', 'Live Inventory']} active={tab} onChange={setTab} />

      {tab === 'Warehouse Ops' && (
        <>
          <div className="grid cols-4" style={{ marginBottom: 14 }}>
            <Stat label="Occupancy" value="78%" delta="▲ 3% vs last week" up />
            <Stat label="Available Locations" value="142 / 640" />
            <Stat label="Receipts Today" value="2 ASN · 992 units" />
            <Stat label="Dispatches Today" value="1 DO · 100 units" />
          </div>
          <div className="grid cols-2">
            <div className="card">
              <h3>Zone Occupancy</h3>
              <Bar label="Zone A — Pallet racking" pct={84} />
              <Bar label="Zone B — Shelving" pct={71} />
              <Bar label="Receiving dock" pct={35} color="var(--amber)" />
              <Bar label="Kitting / break-bulk stations" pct={50} color="var(--violet)" />
            </div>
            <div className="card">
              <h3>Open Floor Tasks</h3>
              <div className="p-row"><span>Putaway tasks pending</span><b>2</b></div>
              <div className="p-row"><span>Pick lists open / in progress</span><b>2</b></div>
              <div className="p-row"><span>Packing queue</span><b>1</b></div>
              <div className="p-row"><span>GRN pending HU generation</span><b>1</b></div>
              <div className="p-row"><span>Break-bulk in progress</span><b>1</b></div>
            </div>
          </div>
          <div style={{ marginTop: 14 }}>
            <h3 style={{ fontSize: 14.5, margin: '0 0 10px' }}>Today's Orders</h3>
            <DataTable
              cols={[
                { key: 'id', label: 'SO #', mono: true }, { key: 'customer', label: 'Customer' },
                { key: 'units', label: 'Units', num: true }, { key: 'shipTo', label: 'Ship To' },
                { key: 'due', label: 'Due' }, { key: 'status', label: 'Status', badge: true },
              ]}
              rows={salesOrders.slice(0, 3)}
            />
          </div>
        </>
      )}

      {tab === 'Management' && (
        <>
          <MockNote>revenue and utilization figures are illustrative.</MockNote>
          <div className="grid cols-4" style={{ marginBottom: 14 }}>
            <Stat label="MTD Revenue" value="₹1.86 L" delta="▲ 12% vs May" up />
            <Stat label="Active Customers" value="4" />
            <Stat label="Storage Utilization" value="78%" />
            <Stat label="Unbilled Transactions" value="₹5,541" />
          </div>
          <div className="grid cols-2">
            <div className="card">
              <h3>Revenue by Customer (MTD)</h3>
              <Bar label="C002 · XYZ Medical" pct={48} />
              <Bar label="C001 · ABC Electronics" pct={34} />
              <Bar label="C003 · Sunrise Foods" pct={15} />
              <Bar label="C004 · Rahul Traders" pct={3} />
            </div>
            <div className="card">
              <h3>SKU Movement (Top 5, 30 days)</h3>
              <Bar label="XYZ011 · Paracetamol" pct={88} color="var(--violet)" />
              <Bar label="ABC002 · USB Cable" pct={72} color="var(--violet)" />
              <Bar label="ABC001 · Charger" pct={61} color="var(--violet)" />
              <Bar label="SUN005 · Rice 5kg" pct={33} color="var(--violet)" />
              <Bar label="XYZ010 · Gloves" pct={21} color="var(--violet)" />
            </div>
          </div>
          <div style={{ marginTop: 14 }}>
            <h3 style={{ fontSize: 14.5, margin: '0 0 10px' }}>Stock Aging Snapshot</h3>
            <DataTable
              cols={[
                { key: 'customer', label: 'Customer' }, { key: 'sku', label: 'SKU', mono: true },
                { key: 'onHand', label: 'On Hand', num: true }, { key: 'aging', label: 'Aging', num: true },
              ]}
              rows={inventory}
            />
          </div>
        </>
      )}

      {tab === 'Inventory' && <DashInventory />}
      {tab === 'Live Inventory' && <InventoryLive />}
    </>
  )
}
