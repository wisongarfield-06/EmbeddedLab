import {expect,it} from 'vitest'
import cases from '../../content/boundary-cases.json'
import {questions,boundaryTopic} from './practice'

const batch=questions.filter(q=>q.group===boundaryTopic)
it('keeps each diagnostic and its patch attached to a single graded item',()=>{
  expect(batch.map(q=>q.id)).toEqual(Object.keys(cases))
  expect(batch).toHaveLength(10)
  for(const q of batch){
    expect(q.type).toBe('single')
    const lines=q.expression.split('\n')
    const c=cases[q.id as keyof typeof cases]
    expect(lines[c.access-1]).toContain('[')
    expect(lines[c.line-1]).toBeTruthy()
    expect(lines[c.line-1]).not.toBe(c.replacement)
    expect(q.explanation).toContain(c.trigger)
    expect(q.options.find(o=>o.id===q.correctIds[0])?.value).toContain('第 '+c.line+' 行')
  }
})
it('offers distinct inputs for each fix including the failing boundary',()=>{
  for(const c of Object.values(cases)){
    expect(new Set(c.tests.map(t=>t[0])).size).toBe(4)
    expect(c.tests.map(t=>t[0])).toContain(Number(c.trigger.match(/n = (-?\d+)/)?.[1]))
  }
})
