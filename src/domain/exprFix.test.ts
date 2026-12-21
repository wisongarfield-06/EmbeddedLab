import {expect,it} from 'vitest'
import cases from '../../content/expression-fixes.json'
import {questions,exprFixTopic} from './practice'

const items=questions.filter(q=>q.group===exprFixTopic)
it('keeps the corrected expression, source and choice aligned',()=>{
  expect(items.map(q=>q.id)).toEqual(Object.keys(cases))
  expect(items).toHaveLength(10)
  for(const q of items){
    const c=cases[q.id as keyof typeof cases]
    expect(q.expression.split('\n')[c.line-1]).toBeTruthy()
    expect(q.expression.split('\n')[c.line-1]).not.toBe(c.replacement)
    expect(q.options.find(o=>o.id===q.correctIds[0])?.value).toContain('第 '+c.line+' 行')
    expect(q.explanation).toContain(c.trigger)
  }
})
it('shows a counterexample per case and never assigns a value to undefined execution',()=>{
  for(const [id,c] of Object.entries(cases)){
    expect(new Set(c.tests.map(t=>t[0])).size).toBe(4)
    expect(c.tests.some(([,old,next])=>old!==next)).toBe(true)
    for(const [n,old,next] of c.tests){
      expect(old===null).toBe(id==='c.exprfix.order'||(id==='c.exprfix.guard' && n===0))
      expect(Number.isInteger(next)).toBe(true)
    }
  }
})
it('uses paired inputs to distinguish bit zero and bit two',()=>{
  expect(cases['c.exprfix.mask'].tests).toEqual([[0,0,0],[1,1,0],[4,0,1],[5,1,1]])
})
