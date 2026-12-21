import question from '../../content/bit-set.json'
import additions from '../../content/c-foundations.json'

export const q = {...question,group:'位运算'}
export type Question = typeof q
export const questions = [q,...additions]
export const questionKey = (item:Question)=>item.id+'@'+item.version
export const key = questionKey(q)
const ids = new Set<string>()
for (const item of questions) {
  const answers = new Set(item.correctIds)
  const choices = new Set(item.options.map(option=>option.id))
  if (ids.has(item.id) || item.reviewStatus!=='verified' || !item.sources.length ||
      !['single','multi','judge'].includes(item.type) || !answers.size ||
      answers.size!==item.correctIds.length || (item.type==='multi' ? answers.size<2 : answers.size!==1) ||
      choices.size!==item.options.length || item.options.some(o=>!(/^[A-Z]$/.test(o.id)) || !o.reason) ||
      item.correctIds.some(id=>!choices.has(id))) throw Error('题目校验失败 '+item.id)
  ids.add(item.id)
}

export type Attempt = {
  id:string, questionId:string, version:number, selectedIds:string[], correct:boolean, time:number
}
export type Round = { number:number, selected:string, result?:Attempt }
export const initial:Round = {number:1,selected:''}
export type Action = {type:'pick', id:string} | {type:'submit', time:number} | {type:'retry'}

export function advance(round:Round, action:Action, item:Question=q):Round {
  if (action.type==='retry') {
    return {number:round.number+(round.result ? 1 : 0),selected:''}
  }
  if (round.result) return round
  if (action.type==='pick') {
    if (!item.options.some(o=>o.id===action.id)) return round
    // Sorted single-letter IDs preserve the EL-004 draft format.
    const selected = item.type!=='multi' ? action.id : round.selected.includes(action.id)
      ? round.selected.replace(action.id,'') : [...round.selected,action.id].sort().join('')
    return {...round,selected}
  }
  if (!round.selected) return round
  return {...round,result:{
    id:questionKey(item)+':'+round.number,questionId:item.id,version:item.version,
    selectedIds:[...round.selected],correct:[...item.correctIds].sort().join('')===round.selected,time:action.time
  }}
}

export const integerTopic = '整型提升与转换'
export const expressionTopic = '表达式求值'
export const scopeTopic = '作用域与存储期'
export const linkTopic = '声明、定义与链接'
export const macroTopic = '预处理与宏'
export const paramTopic = '数组与形参'
export const doubleTopic = '二级指针'
export const callbackTopic = '函数指针与回调'
export const boundsTopic = '字符串边界'
export const allocationTopic = '动态分配与释放'
export const lifeTopic = '对象生命周期'
export const memoryTopic = '内存访问读码'
export const exprFixTopic = '表达式纠错'
export const resourceTopic = '资源释放纠错'
export const boundaryTopic = '边界缺陷定位'
export const callTopic = '函数调用读码'
export const flowTopic = '分支与循环读码'
export const buildTopic = '宏与编译链接综合'
export const endianTopic = '字节序与协议'
export const layoutTopic = '结构体布局推导'
export const sharedTopic = '共享变量与中断'
export const registerTopic = '寄存器掩码'
export const qualifierTopic = '嵌入式 C 限定符'
const cGroups = new Set(['位运算','指针与数组','栈与函数调用','字符串与内存','结构体与对齐','限定符与存储期','嵌入式表达式',integerTopic,expressionTopic,scopeTopic,linkTopic,macroTopic,paramTopic,doubleTopic,callbackTopic,boundsTopic,allocationTopic,lifeTopic,qualifierTopic,registerTopic,sharedTopic,layoutTopic,endianTopic,buildTopic,flowTopic,callTopic,memoryTopic,boundaryTopic,resourceTopic,exprFixTopic])
export const cBank = questions.filter(q=>cGroups.has(q.group))
export function filterBank(cOnly:boolean,topic='',level=''){
  return (cOnly?cBank:questions).filter(q=>
    (!topic||q.group===topic) && (!level||q.difficulty===level))
}
