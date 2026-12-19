import {expect,it} from 'vitest'
import {callFrames} from './callFrames'
import {questions,callTopic} from './practice'

it('maps each result to a return in the displayed example',()=>{
  const items=questions.filter(q=>q.group===callTopic)
  expect(items).toHaveLength(10)
  expect(items.map(q=>{
    const steps=callFrames(q.id)
    const lines=q.expression.split('\n')
    for(const s of steps)expect(lines[s.line-1]?.trim()).toBeTruthy()
    const end=steps.at(-1)!
    expect(lines[end.line-1]).toContain('return')
    expect(end.frames).toHaveLength(1)
    return Number(end.frames[0].split(' ').at(-1))
  })).toEqual([11,36,27,45,10,6,8,37,10,29])
})
it('resumes both callers and keeps their names separate',()=>{
  const path=callFrames('c.callread.nested')
  expect(path.map(s=>s.line)).toEqual([9,10,5,2,5,6,10,11])
  expect(path[3].frames).toEqual(['run: x=3','twice: x=3','inc: 返回 4'])
  expect(path[6].frames).toEqual(['run: x=3, y=8'])
})
it('retains writes, local pointer changes and early return paths',()=>{
  expect(callFrames('c.callread.take')[3].frames).toEqual(['run: x=7','take: p→x, old=3'])
  expect(callFrames('c.callread.redirect')[4].frames[0]).toBe('run: x=2, y=9, r→x')
  expect(callFrames('c.callread.guard').map(s=>s.line)).toEqual([7,8,2,3,8,9])
})
