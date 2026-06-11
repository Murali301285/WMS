// ─── Mock data for all modules (no backend) ───────────────────────────────

export const customers = [
  { code: 'C001', name: 'ABC Electronics', type: 'Organization', gst: '29ABCDE1234F1Z5', contact: 'Ravi Kumar', phone: '+91 98450 11223', sla: 'Standard', status: 'Active', skus: 24, pallets: 25 },
  { code: 'C002', name: 'XYZ Medical', type: 'Organization', gst: '27XYZAB5678G1Z3', contact: 'Priya Sharma', phone: '+91 99860 44556', sla: 'Premium (FEFO)', status: 'Active', skus: 41, pallets: 38 },
  { code: 'C003', name: 'Sunrise Foods', type: 'Organization', gst: '33SUNRF9012H1Z8', contact: 'Arjun Mehta', phone: '+91 97400 77889', sla: 'Standard', status: 'Active', skus: 17, pallets: 12 },
  { code: 'C004', name: 'Rahul Traders (Individual)', type: 'Individual', gst: '—', contact: 'Rahul N', phone: '+91 96321 22334', sla: 'Basic', status: 'On Hold', skus: 5, pallets: 3 },
]

export const skus = [
  { sku: 'ABC001', customer: 'C001', desc: 'Mobile Charger 20W', uom: 'EA', weight: '0.12 kg', dims: '8×4×3 cm', shelfLife: '—', barcode: '8901234567890', stock: 1180 },
  { sku: 'ABC002', customer: 'C001', desc: 'USB Cable Type-C 1m', uom: 'EA', weight: '0.05 kg', dims: '10×6×2 cm', shelfLife: '—', barcode: '8901234567906', stock: 2350 },
  { sku: 'ABC003', customer: 'C001', desc: 'User Manual (Starter)', uom: 'EA', weight: '0.02 kg', dims: '15×10×0.2 cm', shelfLife: '—', barcode: '8901234567913', stock: 800 },
  { sku: 'XYZ010', customer: 'C002', desc: 'Surgical Gloves Box (100)', uom: 'BOX', weight: '0.9 kg', dims: '24×12×8 cm', shelfLife: '24 mo', barcode: '8902223334441', stock: 640 },
  { sku: 'XYZ011', customer: 'C002', desc: 'Paracetamol 500mg Strip', uom: 'STRIP', weight: '0.01 kg', dims: '9×4×0.5 cm', shelfLife: '18 mo', barcode: '8902223334458', stock: 5200 },
  { sku: 'SUN005', customer: 'C003', desc: 'Basmati Rice 5kg Bag', uom: 'BAG', weight: '5.0 kg', dims: '40×30×10 cm', shelfLife: '12 mo', barcode: '8903334445552', stock: 420 },
]

export const locations = [
  { code: 'WH01-A01-01-01', zone: 'A', type: 'Pallet', status: 'Occupied', hu: 'HU000001', customer: 'C001' },
  { code: 'WH01-A01-01-02', zone: 'A', type: 'Pallet', status: 'Occupied', hu: 'HU000002', customer: 'C001' },
  { code: 'WH01-A01-02-01', zone: 'A', type: 'Pallet', status: 'Empty', hu: '—', customer: '—' },
  { code: 'WH01-A02-01-01', zone: 'A', type: 'Pallet', status: 'Occupied', hu: 'HU000007', customer: 'C002' },
  { code: 'WH01-B01-01-01', zone: 'B', type: 'Shelf', status: 'Occupied', hu: 'HU000012', customer: 'C002' },
  { code: 'WH01-B01-01-02', zone: 'B', type: 'Shelf', status: 'Blocked', hu: '—', customer: '—' },
  { code: 'WH01-B02-03-04', zone: 'B', type: 'Shelf', status: 'Empty', hu: '—', customer: '—' },
]

export const asns = [
  { id: 'ASN0007', customer: 'C001 · ABC Electronics', expected: '2026-06-11', lines: 3, units: 1500, vehicle: 'KA01 AB 1234', status: 'In Transit' },
  { id: 'ASN0006', customer: 'C002 · XYZ Medical', expected: '2026-06-10', lines: 2, units: 800, vehicle: 'MH12 CD 5678', status: 'At Gate' },
  { id: 'ASN0005', customer: 'C003 · Sunrise Foods', expected: '2026-06-09', lines: 1, units: 200, vehicle: 'TN09 EF 9012', status: 'GRN Complete' },
  { id: 'ASN0004', customer: 'C001 · ABC Electronics', expected: '2026-06-08', lines: 4, units: 2100, vehicle: 'KA05 GH 3456', status: 'Putaway Done' },
]

export const grns = [
  { id: 'GRN0042', asn: 'ASN0006', customer: 'C002', received: '2026-06-10 11:32', lines: 2, expectedQty: 800, receivedQty: 792, discrepancy: '-8 (damaged)', status: 'Pending HU' },
  { id: 'GRN0041', asn: 'ASN0005', customer: 'C003', received: '2026-06-09 15:04', lines: 1, expectedQty: 200, receivedQty: 200, discrepancy: '—', status: 'HU Generated' },
  { id: 'GRN0040', asn: 'ASN0004', customer: 'C001', received: '2026-06-08 10:18', lines: 4, expectedQty: 2100, receivedQty: 2100, discrepancy: '—', status: 'Putaway Done' },
]

export const handlingUnits = [
  { hu: 'HU000001', customer: 'C001', sku: 'ABC001', lot: 'B240601', qty: 100, uom: 'CTN', location: 'WH01-A01-01-01', status: 'Stored' },
  { hu: 'HU000002', customer: 'C001', sku: 'ABC002', lot: 'B240602', qty: 150, uom: 'CTN', location: 'WH01-A01-01-02', status: 'Stored' },
  { hu: 'HU000007', customer: 'C002', sku: 'XYZ010', lot: 'L250310', qty: 80, uom: 'BOX', location: 'WH01-A02-01-01', status: 'Stored' },
  { hu: 'HU000012', customer: 'C002', sku: 'XYZ011', lot: 'L250415', qty: 500, uom: 'STRIP', location: 'WH01-B01-01-01', status: 'Reserved' },
  { hu: 'HU000015', customer: 'C003', sku: 'SUN005', lot: 'F260102', qty: 200, uom: 'BAG', location: 'Receiving Dock', status: 'Pending Putaway' },
  { hu: 'HU000100', customer: 'C001', sku: 'ABC001', lot: 'B240601', qty: 20, uom: 'CTN', location: 'Break-bulk Stn', status: 'Split (new)' },
]

export const putawayTasks = [
  { hu: 'HU000015', sku: 'SUN005', qty: 200, from: 'Receiving Dock', suggested: 'WH01-B02-03-04', priority: 'High', assigned: 'Operator 2', status: 'Open' },
  { hu: 'HU000016', sku: 'XYZ010', qty: 60, from: 'Receiving Dock', suggested: 'WH01-A01-02-01', priority: 'Normal', assigned: '—', status: 'Open' },
  { hu: 'HU000014', sku: 'ABC003', qty: 90, from: 'Receiving Dock', suggested: 'WH01-A02-01-01', priority: 'Normal', assigned: 'Operator 1', status: 'Done' },
]

export const inventory = [
  { customer: 'C001 · ABC Electronics', sku: 'ABC001', desc: 'Mobile Charger 20W', lot: 'B240601', onHand: 1180, reserved: 200, available: 980, locations: 4, aging: '38 d' },
  { customer: 'C001 · ABC Electronics', sku: 'ABC002', desc: 'USB Cable Type-C 1m', lot: 'B240602', onHand: 2350, reserved: 350, available: 2000, locations: 6, aging: '38 d' },
  { customer: 'C002 · XYZ Medical', sku: 'XYZ010', desc: 'Surgical Gloves Box', lot: 'L250310', onHand: 640, reserved: 0, available: 640, locations: 3, aging: '92 d' },
  { customer: 'C002 · XYZ Medical', sku: 'XYZ011', desc: 'Paracetamol 500mg', lot: 'L250415', onHand: 5200, reserved: 500, available: 4700, locations: 2, aging: '56 d' },
  { customer: 'C003 · Sunrise Foods', sku: 'SUN005', desc: 'Basmati Rice 5kg', lot: 'F260102', onHand: 420, reserved: 0, available: 420, locations: 2, aging: '12 d' },
]

export const movements = [
  { id: 'MV0091', hu: 'HU000002', sku: 'ABC002', qty: 150, moved: 150, from: 'WH01-A01-01-02', to: 'WH01-A01-02-01', by: 'Operator 1', at: '2026-06-10 09:42', reason: 'Re-slotting' },
  { id: 'MV0090', hu: 'HU000001', sku: 'ABC001', qty: 100, moved: 100, from: 'Receiving', to: 'WH01-A01-01-01', by: 'Operator 2', at: '2026-06-09 16:21', reason: 'Putaway' },
  { id: 'MV0089', hu: 'HU000012', sku: 'XYZ011', qty: 400, moved: 120, from: 'WH01-B01-02-01', to: 'WH01-B01-01-01', by: 'Operator 3', at: '2026-06-09 11:05', reason: 'Consolidation' },
]

export const breakbulkOrders = [
  { id: 'BB0012', customer: 'C001', sourceHu: 'HU000001', sku: 'ABC001', sourceQty: 100, splitQty: 20, newHu: 'HU000100', date: '2026-06-09', status: 'Completed' },
  { id: 'BB0013', customer: 'C002', sourceHu: 'HU000007', sku: 'XYZ010', sourceQty: 80, splitQty: 30, newHu: '—', date: '2026-06-10', status: 'In Progress' },
]

export const kits = [
  { kit: 'KIT001', name: 'Starter Kit', customer: 'C001', components: 'ABC001 ×1, ABC002 ×1, ABC003 ×1', built: 250, status: 'Active BOM' },
]

export const kittingOrders = [
  { id: 'KO0005', kit: 'KIT001', customer: 'C001', qtyOrdered: 300, qtyBuilt: 250, station: 'Kitting Stn 1', due: '2026-06-12', status: 'In Progress' },
  { id: 'KO0004', kit: 'KIT001', customer: 'C001', qtyOrdered: 500, qtyBuilt: 500, station: 'Kitting Stn 1', due: '2026-06-05', status: 'Completed' },
]

export const salesOrders = [
  { id: 'SO0021', customer: 'C001 · ABC Electronics', lines: 2, units: 320, shipTo: 'Flipkart FC, Hoskote', due: '2026-06-11', status: 'Picking' },
  { id: 'SO0020', customer: 'C002 · XYZ Medical', lines: 1, units: 500, shipTo: 'Apollo Pharmacy DC, Pune', due: '2026-06-11', status: 'Allocated' },
  { id: 'SO0019', customer: 'C001 · ABC Electronics', lines: 3, units: 150, shipTo: 'Amazon FC, Bidadi', due: '2026-06-10', status: 'Packed' },
  { id: 'SO0018', customer: 'C003 · Sunrise Foods', lines: 1, units: 100, shipTo: 'More Megastore, Chennai', due: '2026-06-09', status: 'Dispatched' },
  { id: 'SO0017', customer: 'C002 · XYZ Medical', lines: 2, units: 240, shipTo: 'MedPlus DC, Hyderabad', due: '2026-06-08', status: 'Delivered' },
]

export const pickLists = [
  { id: 'PL0034', so: 'SO0021', picker: 'Operator 1', lines: 2, picked: 1, status: 'In Progress', zone: 'A' },
  { id: 'PL0033', so: 'SO0020', picker: '—', lines: 1, picked: 0, status: 'Open', zone: 'B' },
  { id: 'PL0032', so: 'SO0019', picker: 'Operator 3', lines: 3, picked: 3, status: 'Completed', zone: 'A' },
]

export const pickTasks = [
  { line: 1, location: 'WH01-A01-01-01', hu: 'HU000001', sku: 'ABC001', desc: 'Mobile Charger 20W', qty: 200, picked: 200, status: 'Picked' },
  { line: 2, location: 'WH01-A01-01-02', hu: 'HU000002', sku: 'ABC002', desc: 'USB Cable Type-C', qty: 120, picked: 0, status: 'Pending' },
]

export const packing = [
  { id: 'PK0027', so: 'SO0019', cartons: 5, weight: '12.4 kg', packedBy: 'Packer 2', slip: 'PS0019', status: 'Ready for Dispatch' },
  { id: 'PK0028', so: 'SO0021', cartons: 0, weight: '—', packedBy: '—', slip: '—', status: 'Awaiting Pick' },
]

export const dispatches = [
  { id: 'DO0011', so: 'SO0018', customer: 'C003', transporter: 'SafeXpress', vehicle: 'TN10 KL 4455', invoice: 'INV-26-0098', ewb: 'EWB1029384756', status: 'In Transit' },
  { id: 'DO0010', so: 'SO0017', customer: 'C002', transporter: 'BlueDart Surface', vehicle: 'TS07 MN 8899', invoice: 'INV-26-0095', ewb: 'EWB1029384701', status: 'Delivered' },
]

export const deliveries = [
  { do: 'DO0011', so: 'SO0018', eta: '2026-06-11', lastScan: 'Chennai Hub · 06:40', pod: '—', status: 'In Transit' },
  { do: 'DO0010', so: 'SO0017', eta: '2026-06-09', lastScan: 'Delivered · 14:22', pod: 'POD_DO0010.jpg', status: 'Delivered ✓' },
]

export const rateCard = [
  { activity: 'Storage (pallet/day)', C001: '₹25', C002: '₹32', C003: '₹25' },
  { activity: 'Receiving (per carton)', C001: '₹10', C002: '₹12', C003: '₹10' },
  { activity: 'Dispatch (per carton)', C001: '₹15', C002: '₹18', C003: '₹15' },
  { activity: 'Kitting (per kit)', C001: '₹8', C002: '—', C003: '—' },
  { activity: 'Break bulk (per carton)', C001: '₹5', C002: '₹6', C003: '₹5' },
]

export const billingTxns = [
  { date: '2026-06-09', customer: 'C001', activity: 'Storage', detail: '25 pallets × ₹25', amount: 625 },
  { date: '2026-06-09', customer: 'C002', activity: 'Storage', detail: '38 pallets × ₹32', amount: 1216 },
  { date: '2026-06-09', customer: 'C001', activity: 'Break bulk', detail: '20 cartons × ₹5', amount: 100 },
  { date: '2026-06-08', customer: 'C001', activity: 'Receiving', detail: '210 cartons × ₹10', amount: 2100 },
  { date: '2026-06-08', customer: 'C003', activity: 'Dispatch', detail: '100 cartons × ₹15', amount: 1500 },
]

export const invoices = [
  { id: 'BILL-2026-05-C001', customer: 'C001 · ABC Electronics', period: 'May 2026', storage: '₹19,375', txn: '₹8,420', gst: '₹5,003', total: '₹32,798', status: 'Paid' },
  { id: 'BILL-2026-05-C002', customer: 'C002 · XYZ Medical', period: 'May 2026', storage: '₹37,696', txn: '₹6,110', gst: '₹7,885', total: '₹51,691', status: 'Sent' },
  { id: 'BILL-2026-05-C003', customer: 'C003 · Sunrise Foods', period: 'May 2026', storage: '₹9,300', txn: '₹4,200', gst: '₹2,430', total: '₹15,930', status: 'Draft' },
]

export const alerts = [
  { at: '2026-06-10 08:15', type: 'Expiry', channel: 'Email ✓', to: 'ops@xyzmedical.in', msg: 'Lot L250310 (XYZ010) expires in 90 days', status: 'Sent' },
  { at: '2026-06-10 07:00', type: 'Low Stock', channel: 'Email ✓', to: 'ravi@abcelectronics.in', msg: 'ABC003 available below reorder level (800 < 1000)', status: 'Sent' },
  { at: '2026-06-09 18:30', type: 'Dispatch', channel: 'Email ✓ · SMS (planned)', to: '+91 97400 77889', msg: 'SO0018 dispatched via SafeXpress, EWB1029384756', status: 'Sent' },
  { at: '2026-06-09 11:32', type: 'GRN Discrepancy', channel: 'Email ✓ · WhatsApp (planned)', to: 'priya@xyzmedical.in', msg: 'GRN0042: 8 units damaged vs ASN0006', status: 'Sent' },
]

export const users = [
  { name: 'Suresh M', email: 'suresh@chinergy.in', role: 'Org Admin', warehouse: 'All', mfa: 'Enabled', status: 'Active' },
  { name: 'Lakshmi R', email: 'lakshmi@chinergy.in', role: 'Warehouse Manager', warehouse: 'WH01', mfa: 'Enabled', status: 'Active' },
  { name: 'Operator 1', email: 'op1@chinergy.in', role: 'Operator', warehouse: 'WH01', mfa: '—', status: 'Active' },
  { name: 'Ravi Kumar', email: 'ravi@abcelectronics.in', role: 'Customer Portal', warehouse: '— (C001)', mfa: 'Enabled', status: 'Active' },
]

export const statusColor: Record<string, string> = {
  'Active': 'green', 'On Hold': 'amber', 'Blocked': 'red', 'Empty': 'gray', 'Occupied': 'blue',
  'In Transit': 'blue', 'At Gate': 'amber', 'GRN Complete': 'green', 'Putaway Done': 'green',
  'Pending HU': 'amber', 'HU Generated': 'blue', 'Stored': 'green', 'Reserved': 'violet',
  'Pending Putaway': 'amber', 'Split (new)': 'violet', 'Open': 'amber', 'Done': 'green',
  'Completed': 'green', 'In Progress': 'blue', 'Picking': 'blue', 'Allocated': 'violet',
  'Packed': 'violet', 'Dispatched': 'blue', 'Delivered': 'green', 'Delivered ✓': 'green',
  'Ready for Dispatch': 'green', 'Awaiting Pick': 'gray', 'Paid': 'green', 'Sent': 'blue',
  'Draft': 'gray', 'Partially Received': 'violet', 'Closed': 'gray', 'Requested': 'amber',
  'Inspection': 'blue', 'Quarantine': 'red', 'QC-Hold': 'amber', 'Damaged': 'red',
  'Released': 'green', 'Inactive': 'gray', 'Over': 'amber', 'Ready to Ship': 'amber', 'Passed': 'green', 'Failed': 'red', 'Counting': 'blue', 'Pending approval': 'amber', 'Approved': 'green', 'Rejected': 'red', 'Active BOM': 'green', 'Pending': 'gray', 'Picked': 'green', 'High': 'red', 'Normal': 'gray', 'Expired': 'gray', 'Storage': 'blue', 'Inbound': 'green', 'Outbound': 'amber', 'Processing': 'violet', 'VAS': 'gray', 'Returns': 'red', 'Documentation': 'gray',
}
