import {useEffect,useState} from 'react'
import {actors,mutexTrace} from '../domain/mutex'
import {cLessons} from '../domain/cLessons'
import {go,practicePath} from '../navigation'

const exercises=cLessons.filter(l=>l.q.group==='互斥锁')
const names={H:'告警',M:'计算',L:'日志'}
export function MutexLab({origin}:{origin?:string}){
  const initial=origin!=='c.mutex.inversion' && origin!=='c.mutex.medium'
  const [inherit,change]=useState(initial)
  const [i,setI]=useState(0)
  const [playing,play]=useState(false)
  const steps=mutexTrace(inherit)
  const s=steps[i]
  const last=i===steps.length-1
  function seek(n:number){play(false);setI(n)}
  useEffect(()=>{
    if(!playing)return
    if(last){play(false);return}
    const timer=setTimeout(()=>setI(n=>n+1),2000)
    return ()=>clearTimeout(timer)
  },[playing,last,i])
  return <div className="grid scheduler mutex"><section>
    <div className="row"><label>串口共享</label><small>事件 {i} / {steps.length-1}</small></div>
    <div className="segments">{[false,true].map(flag=>
      <button key={String(flag)} aria-pressed={inherit===flag} onClick={()=>{play(false);change(flag)}}>{flag?'优先级继承':'无继承对照'}</button>)}</div>
    <div className="dispatch">
      <div className="row"><b>CPU · {s.cpu} {names[s.cpu]}</b><small>有效优先级</small></div>
      <div className="cpuStrip">{steps.map((f,j)=><div key={j} aria-current={j===i?'step':undefined}>
        <small>{j}</small><b data-task={j<=i?f.cpu:''}>{j<=i?f.cpu:'·'}</b></div>)}</div>
      {actors.map(t=><div className="taskRow" key={t} data-status={s.states[t]}>
        <b>{t} · {names[t]}</b><small>{t==='H'?'3':t==='M'?'2':s.priority===3?'1 → 3':'1'}</small><span>{s.states[t]}</span>
      </div>)}
      <div className="lockBar"><b>UART</b><span>{s.owner?s.owner+' 持锁':'锁可用'}</span><span>{s.states.H==='等锁'?'H 等锁':'无人等锁'}</span></div>
    </div>
    <div className="irqNote" role="status"><h2>{s.title}</h2><p>{s.detail}</p></div>
    <div className="stepControls">
      <button disabled={!i} onClick={()=>seek(i-1)}>上一步</button>
      <button className="go" disabled={last} onClick={()=>seek(i+1)}>下一步</button>
      <button onClick={()=>{if(last)setI(0);play(!playing)}}>{playing?'暂停':last?'重播':'播放'}</button>
      <button onClick={()=>{seek(0);change(initial)}}>复位</button>
    </div>
    <p className="bitHelp">在事件 3 切换模式。M 不用串口，为什么仍能让 H 等得更久？</p>
    {origin && <button className="principle" onClick={()=>go(practicePath(origin))}>回到对应练习 →</button>}
    <button className="logLink" onClick={()=>go('lab')}>返回实验室</button>
  </section><aside>
    <small>串口争用 · 事件伪代码</small>
    <div className="listing">{steps.map((f,n)=><div key={n} aria-current={n===i?'step':undefined}>{n}　{f.code}</div>)}</div>
    <p className="bitHelp">单核抢占调度，任务优先级越大越优先。仅有一把普通互斥锁，H 等锁期间不会超时。每列展示事件后的状态，列宽不代表耗时。</p>
    <p className="hint">FreeRTOS 互斥锁自带基础优先级继承。无继承模式仅作教学对照。切换会按新规则重算轨迹，不计分。</p>
    <div className="topics"><small>关联练习 · {exercises.length} 题</small>
      {exercises.map((l,j)=><button key={l.id} onClick={()=>go(practicePath(l.id))}><b>{j+1}</b>{l.title}<span>›</span></button>)}</div>
  </aside></div>
}
