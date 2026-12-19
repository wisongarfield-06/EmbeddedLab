import { useState } from 'react'
import { cLessons, type CLesson } from '../domain/cLessons'
import { go, dmaPath, deadlockPath, semaphorePath, mutexPath, schedulePath, irqPath, ringPath, stackPath, pointerPath, practicePath } from '../navigation'

const groups = [...new Set(cLessons.map(l=>l.q.group))]
export function CDirectory({active}:{active?:CLesson}) {
  return <div className="cDirectory">
    <small>专题知识页 · {cLessons.length} 道关联练习</small>
    {groups.map(group=><details key={group} open={active?.q.group===group}>
      <summary>{group}</summary>
      {cLessons.filter(l=>l.q.group===group).map(l=>
        <button key={l.id} aria-current={active===l?'page':undefined}
          onClick={()=>go(l.path)}>{l.title}</button>)}
    </details>)}
  </div>
}

export function CPage({lesson}:{lesson:CLesson}) {
  const {q,steps,title}=lesson
  return <><section className="bitPage cPage">
    <div className="row"><label>{q.group}</label><small>{q.difficulty}</small></div>
    <h1>{title}</h1>
    <code>{q.expression}</code>
    <Walk steps={steps}/>
    <button className="go" onClick={()=>go(practicePath(q.id))}>回到对应练习 →</button>
    {q.group==='DMA' && <button className="principle" onClick={()=>go(dmaPath(q.id))}>进入 DMA 实验 →</button>}
    {q.group==='死锁' && <button className="principle" onClick={()=>go(deadlockPath(q.id))}>进入死锁实验 →</button>}
    {q.group==='信号量' && <button className="principle" onClick={()=>go(semaphorePath(q.id))}>进入信号量实验 →</button>}
    {q.group==='互斥锁' && <button className="principle" onClick={()=>go(mutexPath(q.id))}>进入互斥锁实验 →</button>}
    {q.group==='任务调度' && <button className="principle" onClick={()=>go(schedulePath(q.id))}>进入任务调度 →</button>}
    {q.group==='中断与抢占' && <button className="principle" onClick={()=>go(irqPath(q.id))}>进入中断实验 →</button>}
    {q.group==='环形缓冲区' && <button className="principle" onClick={()=>go(ringPath(q.id))}>进入环形缓冲区 →</button>}
    {q.group==='栈与函数调用' && <button className="principle" onClick={()=>go(stackPath(q.id))}>进入调用栈实验 →</button>}
    {q.group==='指针与数组' && <button className="principle" onClick={()=>go(pointerPath(q.id))}>进入指针实验 →</button>}
    <div className="analysis"><details><summary>面试追问 · 先想一想</summary>
      <p>{q.followUp}</p><details><summary>查看参考思路</summary><p>{q.followUpAnswer}</p></details>
    </details></div>
    {q.sources.map(source=><div key={source.url}>
      <a target="_blank" rel="noreferrer" href={source.url}>{source.version} · {source.sections} ↗</a>
    </div>)}
  </section><aside><CDirectory active={lesson}/>
    <p className="hint"><b>关联练习</b>{q.prompt}</p>
    <button className="principle" onClick={()=>go('learn/1')}>返回学习路线 →</button>
  </aside></>
}

export function Walk({steps}:{steps:CLesson["steps"]}){
  const [index,setIndex]=useState(0)
  const [,value,explanation]=steps[index]
  return (
    <div className="walk">
      <div className="traceTitle"><b>分步推导</b><small>第 {index+1} / 3 步</small></div>
      <div className="segments">{steps.map(([name],i)=>
        <button key={name} aria-pressed={i===index} onClick={()=>setIndex(i)}>{name}</button>)}</div>
      <div aria-live="polite" aria-atomic="true">
        <output>{value}</output><p>{explanation}</p>
      </div>
    </div>
  )
}
