import {it,expect} from 'vitest'
import {moveSteps,writingTasks,emptyWork,validateWork} from './writing'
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
  expect(writingTasks).toHaveLength(10)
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
