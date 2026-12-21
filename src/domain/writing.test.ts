import {it,expect} from 'vitest'
import {listStart,reverseSteps,fields,fieldScan,stringStart,moveSteps,writingTasks,emptyWork,validateWork} from './writing'
import {validate,plan,snapshot,fingerprint} from './backup'
import {parseRoute} from '../navigation'
import {writingPath} from './writing'
const work={...emptyWork(writingTasks[0].id),code:'/* test */',rating:'基本掌握',hints:2,checks:3}
const old=snapshot([],new Map(),{})
const file={...old,writing:[work]}
it('preserves old files, restores new work and skips conflicting edits',()=>{
  expect(validate(old)).toEqual(old)
  expect(validate(file)).toEqual(file)
  expect(plan(old,file).writing).toEqual([work])
  expect(plan(file,file).writing).toEqual([])
  expect(plan(file,{...file,writing:[{...work,code:'x'}]}).conflicts).toEqual([work.key])
  expect(fingerprint(file)).not.toBe(fingerprint(old))
})
it('rejects malformed or duplicate writing records',()=>{
  for(const patch of [{key:'other'},{code:0},{rating:'通过'},{hints:4},{checks:-1},{code:' '},{offline:1}]){
    expect(()=>validateWork([{...work,...patch}])).toThrow()
  }
  expect(()=>validateWork([work,work])).toThrow()
})
it('maps every task to a stable route with hints and sample cases',()=>{
  expect(writingTasks).toHaveLength(30)
  writingTasks.forEach((t,i)=>{
    expect(parseRoute('#/'+writingPath(i))).toBe(writingPath(i))
    expect(t.hints).toHaveLength(2)
    expect(t.cases).toHaveLength(3)
  })
})
it('moves only within the destination for all valid five-byte intervals',()=>{
  for(let n=0;n<=5;n++)for(let s=0;s<=5-n;s++)for(let d=0;d<=5-n;d++){
    const steps=moveSteps(d,s,n)
    const expected=[...'ABCDE']
    expected.copyWithin(d,s,s+n)
    expect(steps.at(-1)?.cells).toEqual(expected)
    expect(steps[0].cells.join('')).toBe('ABCDE')
    expect(steps).toHaveLength(n+1)
  }
})
it('preserves the original memory tasks and separates string keys',()=>{
  expect(stringStart).toBe(10)
  expect(new Set(writingTasks.map(t=>t.id)).size).toBe(30)
  expect(writingTasks.slice(10,listStart).every(t=>t.id.startsWith('write.str.'))).toBe(true)
  const other={...emptyWork(writingTasks[10].id),code:'abc'}
  const incoming={...old,writing:[work,other]}
  expect(plan(file,validate(incoming)).writing).toEqual([other])
})
it('never reads beyond capacity or beyond the first zero',()=>{
  fields.forEach((field,i)=>{
    const steps=fieldScan(field)
    expect(steps.at(-1)?.length).toBe([2,3,4,0,0][i])
    expect(steps.length-1).toBe([3,4,4,1,0][i])
    for(const s of steps.slice(1))expect(s.read).toBeLessThan(field.cap)
  })
})
it('keeps the successor reachable at every reversal step',()=>{
  for(const nodes of [[],['A'],['A','B','C']]){
    const steps=reverseSteps(nodes)
    expect(steps).toHaveLength(3*nodes.length+1)
    for(const [i,s] of steps.entries()){
      expect([...s.done].reverse().concat(s.detached?[s.detached]:[],s.rest)).toEqual(nodes)
      if(i%3===2)expect(s.saved).toBe(steps[i-1].rest[1]??'NULL')
    }
    expect(steps.at(-1)?.done).toEqual([...nodes].reverse())
  }
})
it('appends the list exercises after both existing topics',()=>{
  expect(listStart).toBe(20)
  expect(writingTasks.slice(listStart).every(t=>t.id.startsWith('write.list.')&&t.difficulty&&t.prerequisite)).toBe(true)
})
