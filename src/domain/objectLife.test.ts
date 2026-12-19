import {it,expect} from 'vitest'
import {modes,objectTrace} from './objectLife'
import {filterBank,lifeTopic} from './practice'

it('starts from the same sample without revealing a result',()=>{
  for(const mode of modes){
    expect(objectTrace(mode,0)).toMatchObject({source:3,saved:'未保存',result:null})
    expect(objectTrace(mode,1).result).toBeNull()
  }
})
it('removes the object and never evaluates the expired address',()=>{
  for(const phase of [2,3] as const)
    expect(objectTrace('借地址',phase)).toMatchObject({source:null,expired:true,result:null})
})
it('distinguishes overwritten data from an independent copy',()=>{
  expect(objectTrace('复用区',3)).toMatchObject({source:9,result:9,expired:false})
  expect(objectTrace('存副本',3)).toMatchObject({source:9,result:3,expired:false})
})
it('covers six separate ten-question batches for pointers and memory',()=>{
  const ids=new Set<string>()
  for(const group of ['数组与形参','二级指针','函数指针与回调','字符串边界','动态分配与释放',lifeTopic]){
    const batch=filterBank(true,group)
    expect(batch).toHaveLength(10)
    batch.forEach(q=>ids.add(q.id))
  }
  expect(ids.size).toBe(60)
  expect(filterBank(true,lifeTopic).map(q=>q.correctIds.join(''))).toEqual(['B','C','AC','A','A','AB','B','B','BC','C'])
})
