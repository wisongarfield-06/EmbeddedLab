import { expect,it } from 'vitest'
import { advance,initial,q,questions,filterBank,integerTopic,expressionTopic } from './practice'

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

it('requires all and only the selected correct options, independent of order',()=>{
  const multi=questions.find(item=>item.id==='c.flags')!
  for(const [picks,correct] of [['A',false],['C',false],['ABC',false],['CA',true],['ABCB',true]] as const) {
    const draft=[...picks].reduce((r,id)=>advance(r,{type:'pick',id},multi),initial)
    expect(advance(draft,submit,multi).result?.correct).toBe(correct)
  }
  const a=advance(initial,{type:'pick',id:'A'},multi)
  expect(advance(advance(a,{type:'pick',id:'A'},multi),submit,multi)).toEqual(initial)
})
it('keeps attempts distinct across the entire bank and checks content metadata',()=>{
  const keys=new Set()
  for(const item of questions){
    expect(item.prerequisites.length).toBeGreaterThan(0)
    expect(item.followUpAnswer).toBeTruthy()
    expect(item.sources[0].sections).toContain('§')
    const draft=advance(initial,{type:'pick',id:'A'},item)
    keys.add(advance(draft,submit,item).result?.id)
  }
  expect(keys.size).toBe(290)
})
it('isolates C practice and partitions the new topic by level',()=>{
  expect(filterBank(true)).toHaveLength(220)
  const items=filterBank(true,integerTopic)
  expect(items).toHaveLength(10)
  expect(filterBank(true,'DMA')).toHaveLength(0)
  expect(filterBank(true,integerTopic,'入门')).toHaveLength(4)
  expect(filterBank(true,integerTopic,'进阶')).toHaveLength(6)
  expect(items.map(q=>q.correctIds.join(''))).toEqual(['B','C','AC','A','A','BC','B','B','B','AB'])
})
it('keeps sequencing examples distinct from the two original expression questions',()=>{
  const items=filterBank(true,expressionTopic)
  expect(filterBank(true,'嵌入式表达式')).toHaveLength(2)
  expect(items.map(q=>q.correctIds.join(''))).toEqual(['B','AC','C','B','A','BC','C','B','AC','B'])
  expect(filterBank(true,expressionTopic,'入门')).toHaveLength(5)
  expect(filterBank(true,expressionTopic,'进阶')).toHaveLength(5)
})
