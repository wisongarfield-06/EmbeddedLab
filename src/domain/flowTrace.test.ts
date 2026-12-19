import {expect,it} from 'vitest'
import {questions,flowTopic} from './practice'
import {flowTrace} from './flowTrace'

const items=questions.filter(q=>q.group===flowTopic)
it('ends at the correct return line on every path',()=>{
  expect(items).toHaveLength(10)
  expect(items.map(q=>{
    const frames=flowTrace(q.id)
    const lines=q.expression.split('\n')
    for(const step of frames)expect(lines[step.line-1]?.trim()).toBeTruthy()
    expect(frames.slice(0,-1).every(f=>f.output===undefined)).toBe(true)
    expect(lines[frames.at(-1)!.line-1]).toContain('return')
    return frames.at(-1)!.output
  })).toEqual([6,2,5,7,9,3,6,4,3,-1])
})
it('distinguishes zero trips, one trip and inclusive upper bound',()=>{
  expect(flowTrace('c.flow.zero').map(f=>f.line)).toEqual([1,2,6])
  expect(flowTrace('c.flow.once').map(f=>f.line)).toEqual([1,3,4,5,6])
  expect(flowTrace('c.flow.sum').filter(f=>f.line===3).map(f=>f.sum)).toEqual([1,3,6])
})
it('continues with the update expression but breaks immediately',()=>{
  const afterJump=(key:string)=>{
    const steps=flowTrace('c.flow.'+key)
    return steps[steps.findIndex(s=>s.line===4)+1]
  }
  expect(afterJump('skip')).toMatchObject({line:2,i:3,sum:1})
  expect(afterJump('stop')).toMatchObject({line:7,i:3,sum:3})
  expect(flowTrace('c.flow.early').at(-1)).toMatchObject({line:4,i:1,sum:2,output:-1})
})
