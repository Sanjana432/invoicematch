import {strict as assert} from 'node:assert';
import {test} from 'node:test';
import {match} from './match.js';
import {run} from './scenario.js';

const order = [{sku:'A',ordered:3,unit:1000}];
const receipt = {id:'GR',sku:'A',quantity:4};
const first = {id:'X1',sku:'A',quantity:3,unit:1015};

test('tolerance is inclusive, replays never reserve again, and excess receipts cannot increase order cap',()=>{
  const report = match(order, [receipt,receipt], [first,first,{...first,unit:1000},{...first,id:'X2',quantity:1}], 150);
  assert.deepEqual(report.decisions.map(row=>row.state),['Approved','Duplicate replay','Conflicting replay','Insufficient received stock']);
  assert.equal(report.lines[0][1].booked,3);
  assert.equal(report.lines[0][1].received,4);
  assert.equal(report.decisions[0].variance,45);
});

test('a price exception leaves stock available for a separate invoice',()=>{
  const report = match(order,[receipt],[first,{...first,id:'X2',unit:1000}],149);
  assert.deepEqual(report.decisions.map(row=>row.state),['Price variance','Approved']);
});

test('conflicting receipts are rejected before matching',()=>{
  assert.throws(()=>match(order,[receipt,{...receipt,quantity:3}],[],0),/Conflicting receipt/);
});

test('new receipt and bounded price difference clear two separate exceptions',()=>{
  const partial = run({mode:'partial',tolerance:'0'});
  const received = run({mode:'received',tolerance:'150'});
  assert.deepEqual(partial.metrics,[['Approved amount','$570.00'],['Exception rows',4],['Duplicate rows',1]]);
  assert.deepEqual(received.metrics,[['Approved amount','$1,012.96'],['Exception rows',2],['Duplicate rows',1]]);
  assert.throws(()=>run({mode:'partial',tolerance:'-1'}),RangeError);
});
