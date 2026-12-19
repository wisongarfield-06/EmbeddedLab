import {it,expect} from 'vitest'
import {squareCases,squareExpansion} from './macros'
import {filterBank,macroTopic} from './practice'
it('includes five beginner and five advanced macro exercises',()=>{
  expect(filterBank(true,macroTopic,'入门')).toHaveLength(5)
  expect(filterBank(true,macroTopic,'进阶')).toHaveLength(5)
  expect(filterBank(true,macroTopic).map(q=>q.correctIds.join(''))).toEqual(['B','A','AC','C','A','B','AB','B','A','BC'])
})
it('substitutes before doing arithmetic',()=>{
  expect(squareCases.map(c=>squareExpansion(c.body))).toEqual([
    '36 / 1 + 2 * 1 + 2','36 / (1 + 2) * (1 + 2)','36 / ((1 + 2) * (1 + 2))'])
  expect(squareCases.map(c=>c.result)).toEqual([40,36,4])
})
