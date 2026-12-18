import question from '../../content/bit-set.json'

export const q = question
export const key = q.id + '@' + q.version
if (q.reviewStatus !== 'verified' || q.type !== 'single' || q.correctIds.length !== 1 ||
    !q.options.some(o=>o.id===q.correctIds[0]) || !q.sources.length) {
  throw new Error('题目未通过单选题准入检查')
}

export type Attempt = {
  id:string, questionId:string, version:number, selectedIds:string[], correct:boolean, time:number
}
export type Round = { number:number, selected:string, result?:Attempt }
export const initial:Round = {number:1,selected:''}
export type Action = {type:'pick', id:string} | {type:'submit', time:number} | {type:'retry'}

export function advance(round:Round, action:Action):Round {
  if (action.type==='retry') {
    return {number:round.number+(round.result ? 1 : 0),selected:''}
  }
  if (round.result) return round
  if (action.type==='pick') {
    return q.options.some(o=>o.id===action.id) ? {...round,selected:action.id} : round
  }
  if (!round.selected) return round
  return {...round,result:{
    id:key+':'+round.number,questionId:q.id,version:q.version,
    selectedIds:[round.selected],correct:q.correctIds.includes(round.selected),time:action.time
  }}
}
