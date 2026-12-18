import {it,expect} from 'vitest'
import {questions,questionKey,type Attempt} from './practice'
import {masteryKey,starKey} from './review'
import {statistics} from './stats'

function record(i:number,correct:boolean,n=1):Attempt{
  const q=questions[i]
  return {questionId:q.id,version:q.version,id:questionKey(q)+':'+n,correct,time:n,selectedIds:[]}
}
it('keeps empty rates distinct from zero even with a favorite',()=>{
  const s=statistics([],{[starKey(questions[0])]:'1'})
  expect(s).toMatchObject({count:0,covered:0,rate:null,next:questions[0]})
  expect(s.topics.every(t=>t.rate===null)).toBe(true)
})
it('counts retries but deduplicates coverage and drops corrected suggestions',()=>{
  const s=statistics([record(0,true,2),record(0,false)],{})
  expect(s).toMatchObject({count:2,correct:1,covered:1,rate:0.5})
  expect(s.topics[0]).toMatchObject({covered:1,rate:0.5})
  expect(s.focus).toBeUndefined()
})
it('selects the lowest accuracy topic with unresolved errors and respects mastery',()=>{
  const miss=record(4,false)
  const records=[record(0,false),record(1,true),miss]
  expect(statistics(records,{}).focus?.group).toBe(questions[4].group)
  const s=statistics(records,{[masteryKey(questions[4])]:miss.id})
  expect(s.focus?.group).toBe(questions[0].group)
  expect(s.rate).toBe(1/3)
})
it('counts older versions only in all-time scores',()=>{
  const s=statistics([{...record(0,true),version:0}],{})
  expect(s).toMatchObject({count:1,rate:1,covered:0})
  expect(s.archived).toBe(1)
})
it('does not suggest new questions once all have been submitted',()=>{
  const s=statistics(questions.map((_,i)=>record(i,true)),{})
  expect(s.next).toBeUndefined()
  expect(s.focus).toBeUndefined()
  expect(s.rate).toBe(1)
})
