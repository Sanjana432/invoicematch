const integer = (value, min, max) => Number.isSafeInteger(value) && value >= min && value <= max;
const text = (value) => typeof value === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(value);

export function match(order, receipts, invoices, tolerance) {
  if (![order, receipts, invoices].every(Array.isArray) || invoices.length > 1000 ||
      receipts.length > 1000 || order.length > 1000 || !integer(tolerance,0,500)) {
    throw new RangeError('Use up to 1000 records per collection and a tolerance of 0–500 basis points.');
  }
  const lines = new Map();
  for (const { sku, ordered, unit } of order) {
    if (!text(sku) || lines.has(sku) || !integer(ordered,1,100_000) || !integer(unit,1,1_000_000)) {
      throw new RangeError('Invalid purchase order line.');
    }
    lines.set(sku, { ordered, unit, received:0, booked:0 });
  }
  const receiptIds = new Map();
  for (const { id, sku, quantity } of receipts) {
    if (!text(id) || !lines.has(sku) || !integer(quantity,1,100_000)) throw new RangeError('Invalid receipt.');
    const key = JSON.stringify([sku,quantity]);
    if (receiptIds.has(id)) {
      if (receiptIds.get(id) !== key) throw new RangeError('Conflicting receipt replay.');
      continue;
    }
    receiptIds.set(id, key);
    lines.get(sku).received += quantity;
  }
  const invoiceIds = new Map();
  const result = [];
  for (const { id, sku, quantity, unit } of invoices) {
    if (!text(id) || !text(sku) || !integer(quantity,1,100_000) || !integer(unit,1,1_000_000)) {
      throw new RangeError('Invalid invoice line.');
    }
    const key = JSON.stringify([sku,quantity,unit]);
    const line = lines.get(sku);
    const available = line ? Math.min(line.ordered, line.received) - line.booked : 0;
    const amount = quantity * unit;
    const variance = line ? quantity * (unit - line.unit) : null;
    let state;
    if (invoiceIds.has(id)) {
      state = invoiceIds.get(id) === key ? 'Duplicate replay' : 'Conflicting replay';
    } else {
      invoiceIds.set(id,key);
      if (!line) state = 'No order line';
      else if (quantity > available) state = 'Insufficient received stock';
      else if (Math.abs(unit - line.unit) * 10000 > line.unit * tolerance) state = 'Price variance';
      else {
        state = 'Approved';
        line.booked += quantity;
      }
    }
    result.push({id,sku,quantity,amount,variance,available,state});
  }
  return {decisions:result, lines:[...lines.entries()]};
}
