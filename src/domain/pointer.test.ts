import {expect,it} from 'vitest'
import {trace,values} from './pointer'

for(const start of [0,1,2,3]) it('keeps array, pointer and x in sync from '+start,()=>{
  const move=trace(0,start)
  expect(move[1]).toMatchObject({a:values,p:start+1,x:values[start]})
  expect(move[2].x).toBe(values[start+1]??values[start])
  const edit=trace(1,start)
  expect(edit[0].a).toEqual(values)
  expect(edit[1]).toMatchObject({p:start,x:values[start],value:values[start]+1})
  expect(edit[2].x).toBe(values[start]+1)
  const edge=trace(2,start)
  expect(edge[2]).toMatchObject({p:4,value:null,x:4-start})
  expect(edge[4]).toMatchObject({p:3,x:12})
  for(const s of [...move,...edit,...edge]) expect(s.value).toBe(s.a[s.p]??null)
})
it('rejects invalid starting positions',()=>{
  for(const i of [-1,4,0.5]) expect(()=>trace(0,i)).toThrow()
})
