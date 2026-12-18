import { expect, it } from 'vitest'
import { parseRoute } from './navigation'
import { validTheme } from './preferences'

it('restores known deep links',()=>{
  expect(parseRoute('#/learn/3')).toBe('learn/3')
  expect(parseRoute('#/lab')).toBe('lab')
})
it('rejects invalid chapter numbers and trailing content',()=>{
  for(const hash of ['', '#/learn/0', '#/learn/4', '#/lab/more', '#/learn/%']) {
    expect(parseRoute(hash)).toBe('practice')
  }
})
it('restores valid preferences and defaults on missing or corrupted data',()=>{
  for(const value of [null,undefined,-1,0,5,1.5,'2',{}]) expect(validTheme(value)).toBe(3)
  expect(validTheme(4)).toBe(4)
})

import { bitLessons, combine } from './domain/bitLessons'
import { questions } from './domain/practice'

it('links each bit question to its own reloadable lesson',()=>{
  expect(bitLessons.map(l=>l.q.id).sort()).toEqual(questions.filter(q=>q.group==='位运算').map(q=>q.id).sort())
  for(const lesson of bitLessons) expect(parseRoute('#/'+lesson.path)).toBe(lesson.path)
  expect(parseRoute('#/learn/bits/missing')).toBe('practice')
})
it('shows the low byte for set, mask, toggle and flag examples',()=>{
  expect(bitLessons.map(l=>combine(l.input,l.mask,l.op))).toEqual([22,11,4,8,178,37,147,197,43,8,160,2,66,0])
})

import { allLessons, cLessons } from './domain/cLessons'
it('maps each verified practice question to one reloadable lesson',()=>{
  expect(allLessons.map(l=>l.id).sort()).toEqual(questions.map(q=>q.id).sort())
  for(const l of allLessons) expect(parseRoute('#/'+l.path)).toBe(l.path)
  expect(parseRoute('#/learn/c/c.flags')).toBe('practice')
})
it('provides three complete steps and a source for every C guide',()=>{
  for(const l of cLessons) {
    expect(l.steps).toHaveLength(3)
    expect(l.steps.flat().every(s=>s.trim().length>0)).toBe(true)
    expect(l.q.sources[0].sections).toBeTruthy()
  }
})
