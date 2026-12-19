import {it,expect} from 'vitest'
import {memoryTrace} from './memoryTrace'
import {questions,memoryTopic} from './practice'

it('keeps every step on an existing source line and every access in bounds',()=>{
  const items=questions.filter(q=>q.group===memoryTopic)
  expect(items).toHaveLength(10)
  for(const q of items){
    const code=q.expression.split('\n')
    const steps=memoryTrace(q.id)
    for(const [index,s] of steps.entries()){
      expect(code[s.line-1]?.trim()).toBeTruthy()
      for(const i of [s.read,s.write]) if(i!==undefined) expect(s.cells[i]).toBeDefined()
      if(index) s.cells.forEach((v,i)=>{
        if(i!==s.write) expect(v).toBe(steps[index-1].cells[i])
      })
    }
    expect(steps).toEqual(memoryTrace(q.id))
  }
})
const trace=(key:string)=>memoryTrace('c.memread.'+key)
it('distinguishes overlapping shifts and saved copies',()=>{
  expect(trace('forward').map(s=>s.cells)).toEqual([[2,5,8],[2,2,8],[2,2,2],[2,2,2]])
  expect(trace('backward').at(-1)?.cells).toEqual([2,2,5])
  expect(trace('saved').at(-1)?.cells).toEqual([9,4])
})
it('tracks effective indices and terminates before invalid reads',()=>{
  for(const [key,indices,value] of [
    ['sum',[0,1,2],11],['stride',[1,3],10],['offset',[3],9],['last',[2],5],
    ['empty',[],-1],['one',[0],6],['reject',[],-1]
  ] as const){
    const steps=trace(key)
    expect(steps.flatMap(s=>s.read??[])).toEqual(indices)
    expect(steps.at(-1)?.result).toBe(value)
  }
})
