import { it,expect } from 'vitest'
import { tickTrace } from './lifetime'
import { filterBank,scopeTopic } from './practice'

it('tracks distinct automatic objects and one persistent static object',()=>{
  const frames=tickTrace(true)
  expect(frames.map(f=>f.a)).toEqual([null,0,1,null,0,1,null])
  expect(frames.map(f=>f.b)).toEqual([0,0,1,1,1,2,2])
  expect(frames.map(f=>f.returned)).toEqual([null,null,null,2,null,null,3])
})
it('ends both automatic lifetimes at each return in the comparison',()=>{
  const frames=tickTrace(false)
  expect(frames.map(f=>f.b)).toEqual([null,0,1,null,0,1,null])
  expect(frames.filter(f=>f.returned).map(f=>f.returned)).toEqual([2,2])
})
it('keeps scope exercises separate from prior qualifier material',()=>{
  expect(filterBank(true,scopeTopic,'入门')).toHaveLength(5)
  expect(filterBank(true,scopeTopic,'进阶')).toHaveLength(5)
  expect(filterBank(true,scopeTopic).map(q=>q.correctIds.join(''))).toEqual(['B','C','AC','B','BC','A','B','C','AB','A'])
})
