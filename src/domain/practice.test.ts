import { expect,it } from 'vitest'
import { advance,initial,q } from './practice'

const submit = {type:'submit',time:123} as const
it('does not grade empty or unknown answers',()=>{
  expect(advance(initial,submit)).toBe(initial)
  expect(advance(initial,{type:'pick',id:'Z'})).toBe(initial)
})
it('checks the verified key against a C-compatible unsigned bit calculation',()=>{
  const expected = 0x12 | (1 << 2)
  for (const option of q.options) {
    const result = advance(advance(initial,{type:'pick',id:option.id}),submit).result!
    expect(result.correct).toBe(Number(option.value)===expected)
    expect(result.selectedIds).toEqual([option.id])
  }
})
it('grades only the last choice, locks a submission and separates retries',()=>{
  const draft = advance(initial,{type:'pick',id:'C'})
  expect(advance(draft,{type:'retry'})).toEqual(initial)
  const first = advance(advance(draft,{type:'pick',id:'B'}),submit)
  expect(first.result?.correct).toBe(true)
  expect(advance(first,{type:'pick',id:'A'})).toBe(first)
  expect(advance(first,{type:'submit',time:999})).toBe(first)
  const second = advance(advance(advance(first,{type:'retry'}),{type:'pick',id:'A'}),submit)
  expect(second.result?.id).not.toEqual(first.result?.id)
  expect(second.result?.correct).toBe(false)
})
