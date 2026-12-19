import {expect,it} from 'vitest'
import {inspectBuffer,capacities} from './stringBounds'
import {boundsTopic,filterBank} from './practice'

it('blocks a write past the last byte without changing data',()=>{
  expect(inspectBuffer(4,false,'补零')).toMatchObject({blocked:true,cells:[...'UART'],remaining:0,hasZero:false})
})
it('never reports a length for an unterminated array',()=>{
  for(const cap of capacities){
    const scan=inspectBuffer(cap,false,'扫描')
    expect(scan).toMatchObject({length:null,blocked:true,remaining:cap-4})
    expect(scan.cells).toHaveLength(cap)
  }
})
it('preserves old data beyond the terminator and stops scanning at zero',()=>{
  for(const cap of [5,6] as const){
    const written=inspectBuffer(cap,false,'补零')
    expect(written.cells[4]).toBe('\\0')
    expect(inspectBuffer(cap,written.hasZero,'扫描')).toMatchObject({length:4,blocked:false,remaining:cap-5})
  }
  expect(inspectBuffer(6,true,'扫描').cells[5]).toBe('#')
})
it('keeps the boundary practice in the C bank with both levels',()=>{
  expect(filterBank(true,boundsTopic,'入门')).toHaveLength(5)
  expect(filterBank(true,boundsTopic,'进阶')).toHaveLength(5)
  expect(filterBank(true,boundsTopic).map(q=>q.correctIds.join(''))).toEqual(['B','AC','A','C','B','BC','B','AB','A','C'])
})
