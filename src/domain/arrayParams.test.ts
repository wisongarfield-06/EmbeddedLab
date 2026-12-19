import {it,expect} from 'vitest'
import {arrayView} from './arrayParams'
import {filterBank,paramTopic} from './practice'
it('separates ten parameter exercises from existing pointers',()=>{
  expect(filterBank(true,'指针与数组')).toHaveLength(14)
  expect(filterBank(true,paramTopic,'入门')).toHaveLength(5)
  expect(filterBank(true,paramTopic,'进阶')).toHaveLength(5)
  expect(filterBank(true,paramTopic).map(q=>q.correctIds.join(''))).toEqual(['B','AC','C','B','B','A','BC','C','BC','B'])
})
it('keeps element size independent of pointer width',()=>{
  for(const width of [4,8] as const){
    expect(arrayView(false,width,2)).toMatchObject({arrayBytes:16,pointerBytes:width,offset:8,selected:[9],remaining:2})
    expect(arrayView(true,width,1)).toMatchObject({arrayBytes:24,pointerBytes:width,offset:12,selected:[12,15,18],remaining:1})
  }
})
it('never reads past either array',()=>{
  for(const matrix of [true,false]){
    const n=matrix?2:4
    expect(arrayView(matrix,8,n)).toMatchObject({remaining:0,selected:[]})
    for(const i of [-1,0.5,n+1])expect(()=>arrayView(matrix,8,i)).toThrow()
  }
})
