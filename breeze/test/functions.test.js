const test = require('node:test');
const assert = require('node:assert/strict');
const scan = require('../lib/functions');
test('directivas, callbacks e condições sem execução', () => {
  assert.deepEqual(scan(`function f(){ 'use breeze'; el.classList.remove('hidden!'); setTimeout(()=>el.classList.add(ok?'opacity[0]':'opacity[1]'),100); } function g(){el.classList.add('flex')}`), ['hidden!','opacity[0]','opacity[1]']);
  assert.deepEqual(scan(`"use breeze"; el.className='flex gap[2]'; el.setAttribute('class','block'); el.classList.toggle('hidden', false);`), ['flex','gap[2]','block','hidden']);
  assert.deepEqual(scan(`// "use breeze"\nel.classList.add('flex');`), []);
});
