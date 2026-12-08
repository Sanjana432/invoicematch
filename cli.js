import {readFileSync,statSync} from 'node:fs';
import {match} from './match.js';

try {
  const file = process.argv[2];
  if (!file || statSync(file).size > 1_000_000) throw new RangeError('Pass a JSON file of at most 1 MB.');
  const {order,receipts,invoices,tolerance} = JSON.parse(readFileSync(file,'utf8'));
  console.log(JSON.stringify(match(order,receipts,invoices,tolerance),null,2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
