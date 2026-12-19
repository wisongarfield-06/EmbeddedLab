import {it,expect} from 'vitest'
import {linkCases} from './linkage'
import {filterBank,linkTopic} from './practice'
it('includes only ten new linkage exercises',()=>{
  expect(filterBank(true,linkTopic,'入门')).toHaveLength(5)
  expect(filterBank(true,linkTopic,'进阶')).toHaveLength(5)
  expect(filterBank(true,linkTopic).map(q=>q.correctIds.join(''))).toEqual(['B','B','A','AC','B','C','AB','B','A','BC'])
})
it('gives results only for shared and separate objects',()=>{
  expect(linkCases.map(c=>c.valid)).toEqual([true,false,false,true])
  expect(linkCases.filter(c=>c.valid).map(c=>c.result)).toEqual(['匹配成功 · 返回 7','独立对象 · 返回 9'])
})
