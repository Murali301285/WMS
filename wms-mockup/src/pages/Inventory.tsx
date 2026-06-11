import { DataTable, Toolbar, Stat, SearchSelect } from '../components'
import { inventory, handlingUnits } from '../mockData'

export default function Inventory() {
  return (
    <>
      <div className="muted" style={{ margin: '2px 0 12px', fontSize: 12.5 }}>Real-time stock by customer / SKU / lot — derived from the inventory ledger</div>
      <div className="grid cols-4" style={{ marginBottom: 14 }}>
        <Stat label="Total Units On Hand" value="9,790" />
        <Stat label="Reserved (open orders)" value="1,050" />
        <Stat label="HUs in Storage" value="498" />
        <Stat label="Lots Expiring ≤ 90 d" value="1" delta="XYZ010 · L250310" />
      </div>
      <Toolbar placeholder="Search SKU / lot / customer…">
        <SearchSelect className="sm" options={['All Customers', 'C001 · ABC Electronics', 'C002 · XYZ Medical', 'C003 · Sunrise Foods', 'C004 · Rahul Traders']} />
        <SearchSelect className="sm" options={['All Zones', 'Zone A', 'Zone B', 'Receiving Dock', 'Kitting Stn']} />
      </Toolbar>
      <DataTable cols={[
        { key: 'customer', label: 'Customer' }, { key: 'sku', label: 'SKU', mono: true },
        { key: 'desc', label: 'Description' }, { key: 'lot', label: 'Lot', mono: true },
        { key: 'onHand', label: 'On Hand', num: true }, { key: 'reserved', label: 'Reserved', num: true },
        { key: 'available', label: 'Available', num: true }, { key: 'locations', label: 'Locations', num: true },
        { key: 'aging', label: 'Aging', num: true },
      ]} rows={inventory} />
      <h3 style={{ fontSize: 14.5, margin: '18px 0 10px' }}>Handling Units</h3>
      <DataTable cols={[
        { key: 'hu', label: 'HU', mono: true }, { key: 'customer', label: 'Customer', mono: true },
        { key: 'sku', label: 'SKU', mono: true }, { key: 'lot', label: 'Lot', mono: true },
        { key: 'qty', label: 'Qty', num: true }, { key: 'uom', label: 'UOM' },
        { key: 'location', label: 'Location', mono: true }, { key: 'status', label: 'Status', badge: true },
      ]} rows={handlingUnits} />
    </>
  )
}
