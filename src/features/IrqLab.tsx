import {useEffect,useState} from 'react'
import {irqTrace,owner,type Priority} from '../domain/irq'
import {cLessons} from '../domain/cLessons'
import {go,practicePath} from '../navigation'

const exercises=cLessons.filter(l=>l.q.group==='中断与抢占')
const code=['main()','request(A)','enter(A)','request(B)','if B < A: run(B)','    resume(A)','else: continue(A)','    finish(A) → run(B)','return to main']
export function IrqLab({origin}:{origin?:string}){
  const [p,setP]=useState<Priority>(origin==='c.irq.equal'?2:origin==='c.irq.wait'||origin==='c.irq.tail'?3:1)
  const [i,setI]=useState(0)
  const [playing,play]=useState(false)
  const steps=irqTrace(p)
  const s=steps[i]
  const last=i===steps.length-1
  function seek(n:number){play(false);setI(n)}
  useEffect(()=>{
    if(!playing)return
    if(last){play(false);return}
    const timer=setTimeout(()=>setI(n=>n+1),1900)
    return ()=>clearTimeout(timer)
  },[playing,last,i])
  return <div className="grid irq"><section>
    <div className="row"><label>抢占优先级</label><small>A 固定为 2 · 数字越小越优先</small></div>
    <div className="segments">{([1,2,3] as const).map(n=>
      <button key={n} aria-pressed={n===p} onClick={()=>{play(false);setP(n)}}>B = {n}</button>)}</div>
    <div className="irqBoard">
      <div className="row"><b>执行时间轴</b><small>事件 {i} / 6</small></div>
      <div className="irqTrack">
        <small>事件</small>{steps.map((_,j)=><small key={j} className={j===i?'now':''}>{j}</small>)}
        {['主程序','A','B'].map(name=><div className="irqLane" key={name}>
          <b>{name}</b>{steps.map((f,j)=>{
            const status=owner(f)===name?'执行':name==='主程序'?'暂停':name==='A'?f.a:f.b
            return <span key={j} data-state={j<=i?status:''} className={j===i?'now':''}>{j>i?'':status==='执行'?'▶':status==='挂起'?'待':status==='暂停'?'Ⅱ':'·'}</span>
          })}</div>)}
      </div>
      <div className="irqKey">▶ 执行　 待 挂起　 Ⅱ 暂停　 · 空闲</div>
      <div className="irqStatus"><b>当前 · {owner(s)}</b><span>A {s.a}</span><span>B {s.b}</span></div>
    </div>
    <div className="irqNote" role="status"><h2>{s.title}</h2><p>{s.detail}</p></div>
    <div className="stepControls">
      <button disabled={!i} onClick={()=>seek(i-1)}>上一步</button>
      <button className="go" disabled={last} onClick={()=>seek(i+1)}>下一步</button>
      <button onClick={()=>{if(last)setI(0);play(!playing)}}>{playing?'暂停':last?'重播':'播放'}</button>
      <button onClick={()=>{seek(0);setP(1)}}>复位</button>
    </div>
    <p className="bitHelp">走到事件 4，切换 B 的优先级，对比同一时刻的执行者。</p>
    {origin && <button className="principle" onClick={()=>go(practicePath(origin))}>回到对应练习 →</button>}
    <button className="logLink" onClick={()=>go('lab')}>返回实验室</button>
  </section><aside>
    <small>事件伪代码 · A 与 B 代表抢占优先级</small>
    <div className="listing">{code.map((line,n)=><div key={n} aria-current={n===s.line?'step':undefined}>{line}</div>)}</div>
    <p className="bitHelp">模拟 Cortex-M4 的两个外部中断，均已使能、未屏蔽，各请求一次。只比较抢占优先级。每列是一个观察点，列宽不代表耗时。未模拟压栈周期、迟到异常或真实外设。实验不计分。</p>
    <div className="topics"><small>关联练习 · {exercises.length} 题</small>
      {exercises.map((l,j)=><button key={l.id} onClick={()=>go(practicePath(l.id))}><b>{j+1}</b>{l.title}<span>›</span></button>)}</div>
  </aside></div>
}
