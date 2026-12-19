import {it,expect} from 'vitest'
import {allocationView,paths} from './allocation'
import {allocationTopic,filterBank} from './practice'

it('does not expose data when the first allocation fails',()=>{
  expect(allocationView('首次失败',0)).toMatchObject({live:false,bytes:[],owner:'p = NULL',capacity:0})
})
it('keeps the original object after a failed resize',()=>{
  expect(allocationView('扩容失败',1)).toMatchObject({owner:'p → A',bytes:[...'UART'],capacity:4})
})
it('preserves only the initialized prefix on successful growth',()=>{
  expect(allocationView('扩容成功',1)).toMatchObject({owner:'p → B',bytes:[...'UART??'],capacity:6})
})
it('exposes no data after release or on a blocked second release',()=>{
  for(const path of paths.slice(0,2)){
    for(const step of [2,3] as const){
      expect(allocationView(path,step)).toMatchObject({live:false,capacity:0,owner:'p = NULL',bytes:[]})
    }
  }
})
it('includes ten questions with the two difficulty levels',()=>{
  expect(filterBank(true,allocationTopic,'入门')).toHaveLength(5)
  expect(filterBank(true,allocationTopic,'进阶')).toHaveLength(5)
  expect(filterBank(true,allocationTopic).map(q=>q.correctIds.join(''))).toEqual(['B','AC','B','BC','A','B','C','B','AC','B'])
})
