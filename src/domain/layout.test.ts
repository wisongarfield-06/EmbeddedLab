import {expect,it} from 'vitest'
import {layout,orders} from './layout'

it('maps every byte of the original order',()=>{
  expect(layout(orders[0])).toEqual(['tag','间隙','间隙','间隙','id','id','id','id','len','len','尾补','尾补'])
})
it('places the spare byte at different positions in B and C',()=>{
  expect(layout(orders[1])).toEqual(['id','id','id','id','len','len','tag','尾补'])
  expect(layout(orders[2])).toEqual(['tag','间隙','len','len','id','id','id','id'])
})
it('aligns the complete object to the largest member present',()=>{
  expect(layout(['len','tag'])).toEqual(['len','len','tag','尾补'])
  expect(layout(['tag'])).toEqual(['tag'])
})
