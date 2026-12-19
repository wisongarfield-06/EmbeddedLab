import {expect,it} from 'vitest'
import {dispatchTrace,handlers} from './callback'
import {callbackTopic,filterBank} from './practice'

it('registers without calling and hides results until return',()=>{
  for(const h of handlers){
    expect(dispatchTrace(h,0)).toMatchObject({called:false,output:null})
    expect(dispatchTrace(h,1)).toMatchObject({called:h!=='空槽',output:null})
  }
})
it('dispatches the same sample to two compatible handlers',()=>{
  expect(dispatchTrace('bias',2)).toMatchObject({called:true,output:8})
  expect(dispatchTrace('twice',2)).toMatchObject({called:true,output:12})
})
it('returns the sample without calling an empty slot',()=>{
  expect(dispatchTrace('空槽',2)).toMatchObject({called:false,output:6})
})
it('includes ten callback questions in C practice',()=>{
  expect(filterBank(true,callbackTopic,'入门')).toHaveLength(5)
  expect(filterBank(true,callbackTopic,'进阶')).toHaveLength(5)
  expect(filterBank(true,callbackTopic).map(q=>q.correctIds.join(''))).toEqual(['B','AC','A','AB','C','A','B','C','A','BC'])
})
