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
