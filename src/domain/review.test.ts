import {it,expect} from 'vitest'
import {q,key,type Attempt} from './practice'
import {summarize,masteryKey,starKey,day} from './review'

const attempt=(n:number,correct:boolean):Attempt=>({
  id:key+':'+n,questionId:q.id,version:q.version,selectedIds:[correct?'B':'A'],correct,time:n*1000
})

it('groups retries without counting a bookmark as an attempt',()=>{
  const marks={[starKey(q)]:'1'}
  expect(summarize([],marks)[0]).toMatchObject({starred:true,wrong:0,due:null})
  const rows=summarize([attempt(10,true),attempt(1,false),attempt(9,false)],marks)
  expect(rows[0]).toMatchObject({wrong:2,due:10000+day,mastered:false})
})
it('a later wrong answer reopens a mastered question',()=>{
  const marks={[masteryKey(q)]:key+':1'}
  expect(summarize([attempt(1,false),attempt(2,true)],marks)[0].due).toBeNull()
  expect(summarize([attempt(1,false),attempt(3,false)],marks)[0]).toMatchObject({mastered:false,due:3000})
})
it('does not map old answers onto a different question revision',()=>{
  expect(summarize([{...attempt(1,false),version:0}],{})[0].wrong).toBe(0)
})
