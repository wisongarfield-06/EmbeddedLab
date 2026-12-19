import {useState} from 'react'
import {arrivals,simulateCounter,type Arrival} from '../domain/sharedCounter'

export function SharedCounter(){
  const [at,setAt]=useState<Arrival>('读写之间')
  const [guard,setGuard]=useState(false)
  const [guess,setGuess]=useState<number|null>(null)
  const [index,setIndex]=useState(0)
  const {steps,count}=simulateCounter(at,guard)
  const shown=guess!==null
  const last=index===steps.length-1
  function reset(){setIndex(0);setGuess(null)}
  return <div className="walk sharedLab">
    <div className="traceTitle"><b>中断插入实验</b><small>独立练习 · 不计分</small></div>
    <p>单核模拟，初值 4。主循环和中断各加 1 次。中断何时到达？</p>
    <div className="segments" role="group" aria-label="到达时机">
      {arrivals.map(a=><button key={a} aria-pressed={at===a} onClick={()=>{setAt(a);reset()}}>{a}</button>)}
    </div>
    <div className="segments pair" role="group" aria-label="保护方式">
      {['不保护','保护读写'].map((s,i)=><button key={s} aria-pressed={guard===!!i}
        onClick={()=>{setGuard(!!i);reset()}}>{s}</button>)}
    </div>
    <small>{guard?'读到写之间到达的请求会挂起，写回后执行一次。':'中断到达后立即执行，主循环随后继续。'}</small>
    {!shown?<><p>两边都执行完，计数是多少？</p>
      <div className="segments pair">{[5,6].map(n=><button key={n} onClick={()=>setGuess(n)}>预测 {n}</button>)}</div></>:
      <>
        <div role="status" aria-atomic="true">
          <div className="timelineBox">
            <div><b>第 {index+1} / {steps.length} 步</b><b>计数</b></div>
            {steps.slice(0,index+1).map((s,i)=><div key={i} className={s.actor==='中断'?'isrEvent':''}>
              <b>{s.actor}</b><span>{s.detail}</span><strong>{s.count}</strong>
            </div>)}
          </div>
          {last&&<p><b>{guess===count?'预测正确':'再看时序'} · 最终为 {count}</b><br/>
            {count===5?'中断已写入 5，主循环仍用旧值 4 加一，再写入 5。少计一次。':
            guard&&at==='读写之间'?'中断延后，基于写回的 5 再加一。两次更新都保留。':'两次更新先后完成，后一次读到 5。两次更新都保留。'}</p>}
        </div>
        <div className="segments pair">
          <button disabled={index===0} onClick={()=>setIndex(index-1)}>上一步</button>
          <button onClick={()=>last?reset():setIndex(index+1)}>{last?'重新预测':'推演下一步'}</button>
        </div>
      </>}
  </div>
}
