import { PageHead, DataTable, Stat, MockNote } from '../components'
import { inventory, salesOrders, asns } from '../mockData'

export default function CustomerPortal() {
  const mine = inventory.filter(r => r.customer.startsWith('C001'))
  const myOrders = salesOrders.filter(r => r.customer.startsWith('C001'))
  const myAsns = asns.filter(r => r.customer.startsWith('C001'))
  return (
    <>
      <PageHead title="Customer Portal — C001 · ABC Electronics" sub="What a tenant sees: only their own inventory, inbound and orders (enforced by RBAC + row-level security)" actions={<><button className="btn">⬆ Upload ASN</button><button className="btn primary">⬆ Upload Sales Order</button></>} />
      <MockNote>logged in as ravi@abcelectronics.in — Customer Portal role. Other tenants' data is invisible by design.</MockNote>
      <div className="grid cols-4" style={{ marginBottom: 14 }}>
        <Stat label="Units On Hand" value="4,330" />
        <Stat label="Pallets Occupied" value="25" />
        <Stat label="Open Orders" value="2" />
        <Stat label="MTD Charges" value="₹12,410" />
      </div>
      <h3 style={{ fontSize: 14.5, margin: '0 0 10px' }}>My Inventory</h3>
      <DataTable cols={[
        { key: 'sku', label: 'SKU', mono: true }, { key: 'desc', label: 'Description' },
        { key: 'lot', label: 'Lot', mono: true }, { key: 'onHand', label: 'On Hand', num: true },
        { key: 'reserved', label: 'Reserved', num: true }, { key: 'available', label: 'Available', num: true },
        { key: 'aging', label: 'Aging', num: true },
      ]} rows={mine} />
      <div className="grid cols-2" style={{ marginTop: 16 }}>
        <div>
          <h3 style={{ fontSize: 14.5, margin: '0 0 10px' }}>My Inbound</h3>
          <DataTable cols={[
            { key: 'id', label: 'ASN', mono: true }, { key: 'expected', label: 'Expected' },
            { key: 'units', label: 'Units', num: true }, { key: 'status', label: 'Status', badge: true },
          ]} rows={myAsns} />
        </div>
        <div>
          <h3 style={{ fontSize: 14.5, margin: '0 0 10px' }}>My Orders</h3>
          <DataTable cols={[
            { key: 'id', label: 'SO', mono: true }, { key: 'units', label: 'Units', num: true },
            { key: 'due', label: 'Due' }, { key: 'status', label: 'Status', badge: true },
          ]} rows={myOrders} />
        </div>
      </div>
    </>
  )
}
