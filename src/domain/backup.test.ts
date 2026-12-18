import {it,expect} from 'vitest'
import {advance,initial,q,key} from './practice'
import {starKey,masteryKey} from './review'
import {snapshot,validate,plan} from './backup'

const wrong=advance({...initial,selected:'A'},{type:'submit',time:100}).result!
const correct=advance({number:2,selected:'B'},{type:'submit',time:200}).result!
const empty=snapshot([],new Map(),{})
const file=snapshot([wrong],new Map([[key,{number:2,selected:'C'}]]),{[starKey(q)]:'1',[masteryKey(q)]:wrong.id})
it('round trips empty files and complete progress without double counting',()=>{
  expect(validate(JSON.parse(JSON.stringify(empty)))).toEqual(empty)
  const changes=plan(empty,validate(JSON.parse(JSON.stringify(file))))
  expect(changes.additions).toEqual([wrong])
  expect(changes.rounds.get(key)).toEqual({number:2,selected:'C'})
  expect(changes.marks).toEqual({[starKey(q)]:'1',[masteryKey(q)]:wrong.id})
  expect(plan(file,file)).toMatchObject({additions:[],duplicates:1,marks:{}})
})
it('rejects invalid versions, malformed references and inconsistent grades',()=>{
  const e=file.entries[0]
  for(const bad of [null,{}, {...file,schemaVersion:2},{...file,entries:[e,e]},
    ...[{key:'unknown'},{history:[wrong,wrong]},{history:[{...wrong,correct:true}]},
      {history:[{...wrong,time:-1}]},{draft:'AA'},{mastered:'missing'},{star:'1'}]
      .map(change=>({...file,entries:[{...e,...change}]}))]){
    expect(()=>validate(bad)).toThrow()
  }
})
it('protects conflicting histories and unsent drafts',()=>{
  const different=snapshot([{...wrong,time:123}],new Map(),{})
  const newer=snapshot([wrong,correct],new Map(),{})
  expect(plan(file,different).conflicts).toEqual([key])
  expect(plan(file,newer).conflicts).toEqual([key])
  expect(plan(newer,file).marks[masteryKey(q)]).toBeUndefined()
})
it('appends only a matching continuation and restores the final answer',()=>{
  const changes=plan(snapshot([wrong],new Map(),{}),snapshot([wrong,correct],new Map(),{}))
  expect(changes.additions).toEqual([correct])
  expect(changes.rounds.get(key)).toEqual({number:2,selected:'B',result:correct})
})
