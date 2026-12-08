import { match } from './match.js';

const order = [{sku:'CABLE',ordered:100,unit:500}, {sku:'CASE',ordered:30,unit:2200}, {sku:'TRAY',ordered:15,unit:1800}];
const receipts = [
  {id:'GR-1',sku:'CABLE',quantity:60}, {id:'GR-2',sku:'CABLE',quantity:30},
  {id:'GR-3',sku:'CASE',quantity:12}, {id:'GR-4',sku:'TRAY',quantity:20},
];
const invoices = [
  {id:'INV-1',sku:'CABLE',quantity:60,unit:500},
  {id:'INV-2',sku:'CABLE',quantity:35,unit:500},
  {id:'INV-3',sku:'CASE',quantity:12,unit:2233},
  {id:'INV-3',sku:'CASE',quantity:12,unit:2233},
  {id:'INV-4',sku:'TRAY',quantity:15,unit:1800},
  {id:'INV-5',sku:'TRAY',quantity:1,unit:1800},
  {id:'INV-6',sku:'UNLISTED',quantity:1,unit:9900},
];
const money = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD'});
const dollars = (cents) => money.format(cents / 100);

export function run({mode, tolerance}) {
  if (!['partial','received'].includes(mode)) throw new RangeError('Choose a receiving snapshot.');
  if (!/^\d{1,3}$/.test(tolerance ?? '')) throw new RangeError('Enter a tolerance from 0–500 basis points.');
  const receiptSnapshot = mode === 'received' ? [...receipts, {id:'GR-5',sku:'CABLE',quantity:10}] : receipts;
  const {decisions} = match(order,receiptSnapshot,invoices,Number(tolerance));
  const approved = decisions.filter(row => row.state === 'Approved');
  const pending = decisions.filter(row => !['Approved','Duplicate replay'].includes(row.state));
  return {
    summary:'Each approved line reserves both ordered and received quantity for this replay.',
    metrics:[['Approved amount',dollars(approved.reduce((sum,row)=>sum+row.amount,0))],['Exception rows',pending.length],['Duplicate rows',decisions.length-approved.length-pending.length]],
    chart:{title:'Line amount awaiting review (USD)',points:pending.map(row=>({label:row.id,value:row.amount/100,detail:row.id+' · '+row.state+' · '+dollars(row.amount)}))},
    table:{title:'Three-way match decisions',columns:['Invoice line','SKU','Qty','Available before','Invoice amount','Price delta','Decision'],rows:decisions.map(row=>[row.id,row.sku,row.quantity,row.available,dollars(row.amount),row.variance===null?null:dollars(row.variance),row.state])},
  };
}
