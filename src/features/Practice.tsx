import {writingTasks,writingPath} from '../domain/writing'
import { ExpressionFix } from './ExpressionFix'
import { ResourceLab } from './ResourceLab'
import { BoundaryLab } from './BoundaryLab'
import { MemoryTrace } from './MemoryTrace'
import { CallTrace } from './CallTrace'
import { FlowTrace } from './FlowTrace'
import { BuildLab } from './BuildLab'
import { Endian } from './Endian'
import { StructLayout } from './StructLayout'
import { SharedCounter } from './SharedCounter'
import { RegisterMask } from './RegisterMask'
import { Qualifiers } from './Qualifiers'
import { ObjectLife } from './ObjectLife'
import { Allocation } from './Allocation'
import { StringBounds } from './StringBounds'
import { CallbackTrace } from './CallbackTrace'
import { DoublePointer } from "./DoublePointer"
import { ArrayParams } from './ArrayParams'
import { MacroWalk } from './MacroWalk'
import { Linkage } from './Linkage'
import { Lifetime } from './Lifetime'
import { ShortCircuit } from './ShortCircuit'
import { Walk } from './CLesson'
import { cLessons } from '../domain/cLessons'
import { PrincipleLink } from './BitLesson'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { questions, cBank, integerTopic, expressionTopic, scopeTopic, linkTopic, macroTopic, exprFixTopic, resourceTopic, boundaryTopic, memoryTopic, callTopic, flowTopic, buildTopic, endianTopic, layoutTopic, sharedTopic, registerTopic, qualifierTopic, lifeTopic, allocationTopic, boundsTopic, callbackTopic, doubleTopic, paramTopic, filterBank, type Question } from '../domain/practice'
import { practiceStore } from '../practiceStore'
import { go, bitPath, dmaPath, deadlockPath, semaphorePath, mutexPath, schedulePath, irqPath, ringPath, stackPath, pointerPath, practicePath, type Route } from '../navigation'
import { Star } from './Review'
import { Directory } from './Lessons'

const shortcuts = [[exprFixTopic,'辨错'],[resourceTopic,'释放'],[boundaryTopic,'纠错'],[memoryTopic,'访存'],[callTopic,'调用'],[flowTopic,'读码'],[buildTopic,'构建'],[endianTopic,'字节序'],[layoutTopic,'对齐'],[sharedTopic,'共享'],[registerTopic,'掩码'],[qualifierTopic,'限定符'],[lifeTopic,'生存期'],[allocationTopic,'分配'],[boundsTopic,'边界'],[callbackTopic,'回调'],[doubleTopic,'二级'],[paramTopic,'形参'],[integerTopic,'整型'],[expressionTopic,'表达式'],[scopeTopic,'作用域'],[linkTopic,'链接'],[macroTopic,'宏']] as const
function Explanation({q,selected,correct}:{q:Question,selected:string,correct:boolean}) {
  const guide=shortcuts.some(([group])=>group===q.group) && cLessons.find(l=>l.id===q.id)
  return <div className="analysis">
    <div id="feedback" role="status" className="result">
      <b>{correct?'答对了！':'正确答案为 '+q.correctIds.join('、')+'。'}</b>
      {q.options.filter(o=>selected.includes(o.id)||q.correctIds.includes(o.id)).map(o=>
        <div key={o.id}>{o.id} · {o.reason}</div>)}
    </div>
    {q===questions[0] && <>
    <h2>逐位看结果</h2>
    <div className="binary" aria-label="只展示低八位，从右数第三格为 bit 2">
      {['00010010','00000100','00010110'].map((row,i)=>
        <div key={row}><span>{['原值','掩码','结果'][i]}</span>
          {Array.from(row,(digit,j)=><b key={j} className={j===5?'target':''}>{digit}</b>)}
          <strong>{['0x12','0x04','0x16'][i]}</strong></div>)}
    </div>
    </>}
    {guide ? <Walk steps={guide.steps}/> : <p>{q.explanation}</p>}
    {q.id==='c.scope.calls' && <Lifetime/>}
    {q.id==='c.link.share' && <Linkage/>}
    {q.id==='c.macro.square' && <MacroWalk/>}
    {q.group===exprFixTopic && <ExpressionFix key={q.id} id={q.id} code={q.expression}/>}
    {q.group===resourceTopic && <ResourceLab key={q.id} id={q.id} code={q.expression}/>}
    {q.group===boundaryTopic && <BoundaryLab key={q.id} id={q.id} code={q.expression}/>}
    {q.group===memoryTopic && <MemoryTrace key={q.id} id={q.id} code={q.expression}/>}
    {q.group===callTopic && <CallTrace key={q.id} id={q.id} code={q.expression}/>}
    {q.group===flowTopic && <FlowTrace key={q.id} id={q.id} code={q.expression}/>}
    {q.group===buildTopic && <BuildLab key={q.id}/>}
    {q.group===endianTopic && <Endian key={q.id}/>}
    {q.group===layoutTopic && <StructLayout key={q.id}/>}
    {q.group===sharedTopic && <SharedCounter key={q.id}/>}
    {q.group===registerTopic && <RegisterMask key={q.id} flags={['c.reg.ack','c.reg.rmw'].includes(q.id)}/>}
    {q.group===qualifierTopic && <Qualifiers key={q.id}/>}
    {q.group===lifeTopic && <ObjectLife key={q.id}/>}
    {q.group===allocationTopic && <Allocation key={q.id}/>}
    {q.group===boundsTopic && <StringBounds key={q.id}/>}
    {q.group===callbackTopic && <CallbackTrace key={q.id}/>}
    {q.group===doubleTopic && <DoublePointer key={q.id}/>}
    {q.group===paramTopic && <ArrayParams matrixStart={['c.param.matrix','c.param.stride'].includes(q.id)}/>}
    {q.id==='c.expr.or' && <ShortCircuit/>}
    <details><summary>面试追问</summary>
      <p>{q.followUp}</p><details><summary>查看参考思路</summary><p>{q.followUpAnswer}</p></details>
    </details>
    <details><summary>逐项解析</summary>
      {q.options.map(o=><p key={o.id}>{o.id} · {o.value}　{o.reason}</p>)}
    </details>
    <details><summary>依据与前置知识</summary>
      <p>前置知识 · {q.prerequisites.join('、')}</p>
      {q.sources.map(source=><div key={source.url}>
      <a target="_blank" rel="noreferrer" href={source.url}>{source.title} · {source.version} ↗</a>
      <p>{source.sections} · 核实于 {source.verifiedAt}</p>
    </div>)}
    </details>
  </div>
}

const kinds:Record<string,string> = {single:'单选',multi:'多选',judge:'判断'}
const groups = [...new Set(questions.map(item=>item.group))]

export function Practice({route}:{route:Route}) {
  const q = questions.find(item=>practicePath(item.id)===route) ?? questions[0]
  const [scope,change] = useState(()=>{
    try {
      const saved=JSON.parse(sessionStorage.getItem('c-scope')||'null')
      if(saved && typeof saved.topic==='string' && typeof saved.level==='string'
        && filterBank(true,saved.topic,saved.level).includes(q))
        return {cOnly:true,topic:String(saved.topic),level:String(saved.level)}
    } catch { /* Storage is optional in offline mode. */ }
    return {cOnly:false,topic:'',level:''}
  })
  const {cOnly,topic,level}=scope
  const match=(group:string,difficulty:string)=>filterBank(cOnly,group,difficulty)
  const list=match(topic,level)
  const pool=list.includes(q)?list:questions
  const index=pool.indexOf(q)
  useEffect(()=>{
    if(!list.includes(q)) change({cOnly:false,topic:'',level:''})
  },[q])
  useEffect(()=>{
    try {
      if(cOnly) sessionStorage.setItem('c-scope',JSON.stringify(scope))
      else sessionStorage.removeItem('c-scope')
    } catch { /* Keep in-memory filtering available. */ }
  },[scope])
  function filter(topic:string,level:string,only=cOnly){
    const first=filterBank(only,topic,level)[0]
    if(!first) return
    change({cOnly:only,topic,level})
    go(practicePath(first.id))
  }
  const next=pool[(index+1)%pool.length]
  return <><section className="quiz">
    <div className="segments scopeTabs" role="group" aria-label="练习范围">
      <button aria-pressed={!cOnly} onClick={()=>filter('','',false)}>全部 <span>{questions.length}</span></button>
      <button aria-pressed={cOnly && !shortcuts.some(([group])=>group===topic)} onClick={()=>filter('','',true)}>C 专项 <span>{cBank.length}</span></button>
      <button onClick={()=>go(writingPath(0))}>手写 <span>{writingTasks.length}</span></button>
      {shortcuts.map(([group,name])=><button key={group} aria-pressed={topic===group}
        onClick={()=>filter(group,'',true)}>{name} <span>{filterBank(true,group).length}</span></button>)}
    </div>
    <div className="filters">
      <select aria-label="知识点" value={topic} onChange={e=>filter(e.target.value,level,cOnly||shortcuts.some(([group])=>group===e.target.value))}>
        <option value="">全部主题</option>
        {groups.filter(g=>!cOnly||match(g,'').length).map(g=><option key={g} disabled={!match(g,level).length}>{g}</option>)}
      </select>
      <select aria-label="难度" value={level} onChange={e=>filter(topic,e.target.value)}>
        <option value="">全部难度</option>
        {['入门','进阶'].map(d=><option key={d} disabled={!match(topic,d).length}>{d}</option>)}
      </select>
    </div>
    <div className="pick">
      <button aria-label="上一题" disabled={index===0} onClick={()=>go(practicePath(pool[index-1].id))}>‹</button>
      <select aria-label="选题" value={q.id} onChange={e=>go(practicePath(e.target.value))}>
        {pool.map((item,i)=><option key={item.id} value={item.id}>{i+1} / {pool.length}　{item===questions[0]?'按位置位':item.prerequisites[0]}</option>)}
      </select>
      <button aria-label="下一题" disabled={index===pool.length-1} onClick={()=>go(practicePath(next.id))}>›</button>
    </div>
    <Card key={q.id} q={q} next={next} last={index===pool.length-1}/>
  </section><Directory/></>
}

function Card({q,next,last}:{q:Question,next:Question,last:boolean}) {
  const {dispatch, loadRound, snapshot, subscribe}=practiceStore(q)
  const {round,status}=useSyncExternalStore(subscribe,snapshot)
  const [empty,warn]=useState(false)
  useEffect(loadRound,[loadRound])
  const {result,selected}=round
  const prompt = empty ? '请先选择一个答案。'
    : selected ? '已选 '+[...selected].join('、')+' · 可改选'
    : q.type==='multi' ? '可选多项，选全后提交。' : '选择一项，再提交答案。'
  const message = {
    loading:'正在读取练习…', saving:'保存中…', memory:'仅本次有效，无法保存到本机',
    conflict:'另一页面已更新，已载入最新作答',
    saved:result?'作答已保存':selected?'草稿已保存':''
  }[status]
  return <>
    <div className="row"><label>{kinds[q.type]} · 第 {round.number} 次</label><small>{q.difficulty} · {q.group}</small><Star q={q}/></div>
    <h1>{q.prompt}</h1>
    <code>{q.group===boundaryTopic || q.group===resourceTopic || q.group===exprFixTopic ? q.expression.split('\n').map((line,i)=>`${i+1}  ${line}`).join('\n') : q.expression.split(/(\||<<|1u)/).map((part,i)=>part==='1u'?<i key={i}>{part}</i>:
      part==='|'||part==='<<'?<b key={i}>{part}</b>:part)}</code>
    <div className="answers">
      {q.options.map(({id,value})=>{
        const checked = selected.includes(id)
        const state = result ? (q.correctIds.includes(id)?'correct':checked?'wrong':'') : checked?'on':''
        return <button key={id} disabled={!!result||status==='loading'} className={'choice '+state}
          aria-pressed={checked} onClick={()=>{dispatch({type:'pick',id});warn(false)}}>
          <span>{id}</span>{value}<em>{({correct:checked?'正确':q.type==='multi'?'漏选':'正确答案',wrong:'错选',on:'已选','':''})[state]}</em>
        </button>
      })}
      <div className={result?undefined:'draftStatus'}>
        <div className={'save-state '+status} role="status">{message}</div>
        {!result && <div id="feedback" role="status">{prompt}</div>}
      </div>
      {result && <Explanation q={q} selected={selected} correct={result.correct}/>}
      <div className="actions">
        <button disabled={status==='loading'} onClick={()=>{dispatch({type:'retry'});warn(false)}}>重新练习</button>
        {result && q===questions[0] && <button key="verify" className="go" onClick={()=>go('lab')}>动手验证 →</button>}
        {result && next!==q && <button className="next" onClick={()=>go(practicePath(next.id))}>{last?'回到首题':'下一题 →'}</button>}
        {!result && <button key="submit" disabled={status==='loading'} className="go"
            onClick={()=>selected?dispatch({type:'submit',time:Date.now()}):warn(true)}>提交答案 →</button>}
      </div>
      {q.group==='位运算' && q!==questions[0] && <button className="bitLink" onClick={()=>go(bitPath(q.id))}>进入位实验 →</button>}
    {q.group==='DMA' && <button className="principle" onClick={()=>go(dmaPath(q.id))}>进入 DMA 实验 →</button>}
    {q.group==='死锁' && <button className="principle" onClick={()=>go(deadlockPath(q.id))}>进入死锁实验 →</button>}
    {q.group==='信号量' && <button className="principle" onClick={()=>go(semaphorePath(q.id))}>进入信号量实验 →</button>}
    {q.group==='互斥锁' && <button className="principle" onClick={()=>go(mutexPath(q.id))}>进入互斥锁实验 →</button>}
    {q.group==='任务调度' && <button className="principle" onClick={()=>go(schedulePath(q.id))}>进入任务调度 →</button>}
    {q.group==='中断与抢占' && <button className="principle" onClick={()=>go(irqPath(q.id))}>进入中断实验 →</button>}
    {q.group==='环形缓冲区' && <button className="principle" onClick={()=>go(ringPath(q.id))}>进入环形缓冲区 →</button>}
      {q.group==='栈与函数调用' && <button className="principle" onClick={()=>go(stackPath(q.id))}>进入调用栈实验 →</button>}
      {q.group==='指针与数组' && <button className="principle" onClick={()=>go(pointerPath(q.id))}>进入指针实验 →</button>}
      <PrincipleLink id={q.id}/>
    </div>
  </>
}
