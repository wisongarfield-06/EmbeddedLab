import {expect,it} from 'vitest'
import {tracePointer} from './doublePointer'
import {doubleTopic,filterBank} from './practice'

it('distinguishes changing a copy, the caller pointer and the target',()=>{
  expect(tracePointer('传 p',true)).toMatchObject({param:'q → y',p:'x',x:3})
  expect(tracePointer('传 &p',true)).toMatchObject({param:'pp → p',p:'y',x:3})
  expect(tracePointer('写整数',true)).toMatchObject({p:'x',x:7})
  expect(tracePointer('写整数',false)).toMatchObject({p:'x',x:3})
})
it('stops at the first null layer',()=>{
  expect(tracePointer('查空',true,true)).toMatchObject({param:'pp = NULL',p:'x'})
  expect(tracePointer('查空',true,false)).toMatchObject({param:'pp → p',p:'NULL'})
})
it('includes all ten double pointer answers and both levels',()=>{
  expect(filterBank(true,doubleTopic,'入门')).toHaveLength(5)
  expect(filterBank(true,doubleTopic,'进阶')).toHaveLength(5)
  expect(filterBank(true,doubleTopic).map(q=>q.correctIds.join(''))).toEqual(['B','C','AC','B','A','BC','A','B','AB','C'])
})
