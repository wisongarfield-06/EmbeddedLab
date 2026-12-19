import {it,expect} from 'vitest'
import {arrivals,simulateCounter} from './sharedCounter'

it('loses one increment only between the unprotected read and write',()=>{
  expect(arrivals.map(a=>simulateCounter(a,false).count)).toEqual([6,5,6])
  expect(arrivals.map(a=>simulateCounter(a,true).count)).toEqual([6,6,6])
})
it('retains the saved value across an interrupt',()=>{
  const {steps}=simulateCounter('读写之间',false)
  expect(steps.map(s=>s.count)).toEqual([4,5,5])
  expect(steps[2].detail).toBe('写回 4 + 1')
})
it('services the pending interrupt exactly once after writeback',()=>{
  const {steps}=simulateCounter('读写之间',true)
  expect(steps.map(s=>s.actor)).toEqual(['主循环','挂起','主循环','中断'])
  expect(steps.map(s=>s.count)).toEqual([4,4,5,6])
})
