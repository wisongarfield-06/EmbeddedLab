import {useEffect,useState} from 'react'
import {schedule,tasks,type Priority} from '../domain/schedule'
import {cLessons} from '../domain/cLessons'
import {go,practicePath} from '../navigation'

const exercises=cLessons.filter(l=>l.q.group==='任务调度')
const labels={A:'日志',B:'采样',Idle:'空闲'}
const lines=['run(A)  // B 等通知','tick()','notify(B)  // 节拍之间','tick()','wait(current)','wait(current)','notify(A)']
export function ScheduleLab({origin}:{origin?:string}){
  const initial=origin==='c.task.slice'||origin==='c.task.off'?2:origin==='c.task.low'?1:3
  const [p,setP]=useState<Priority>(initial)
  const [slice,setSlice]=useState(origin!=='c.task.off')
  const [i,setI]=useState(0)
  const [playing,play]=useState(false)
  const steps=schedule(p,slice)
  const s=steps[i]
  const last=i===steps.length-1
  function seek(n:number){play(false);setI(n)}
  useEffect(()=>{
    if(!playing)return
    if(last){play(false);return}
    const timer=setTimeout(()=>setI(n=>n+1),1800)
    return ()=>clearTimeout(timer)
  },[playing,last,i])
  return <div className="grid scheduler"><section>
    <div className="row"><label>采样任务 B</label><small>任务优先级越大越优先</small></div>
    <div className="segments">{([1,2,3] as const).map(n=>
      <button key={n} aria-pressed={n===p} onClick={()=>{play(false);setP(n)}}>B = {n}</button>)}</div>
    <div className="row slice"><small>日志 A 固定为 2</small>
      <button role="switch" aria-checked={slice} onClick={()=>{play(false);setSlice(!slice)}}>同级时间片 <b>{slice?'开':'关'}</b></button></div>
    <div className="dispatch">
      <div className="row"><b>CPU · {labels[s.cpu]}任务</b><small>事件 {i} / 6</small></div>
      <div className="cpuStrip">{steps.map((f,j)=><div key={j} aria-current={j===i?'step':undefined}>
        <small>{j}</small><b data-task={j<=i?f.cpu:''}>{j<=i?f.cpu:'·'}</b></div>)}</div>
      {tasks.map(t=><div className="taskRow" key={t} data-status={s.states[t]}>
        <b>{t} · {labels[t]}</b><small>优先级 {t==='A'?2:t==='B'?p:0}</small><span>{s.states[t]}</span>
      </div>)}
    </div>
    <div className="irqNote" role="status"><h2>{s.title}</h2><p>{s.detail}</p></div>
    <div className="stepControls">
      <button disabled={!i} onClick={()=>seek(i-1)}>上一步</button>
      <button className="go" disabled={last} onClick={()=>seek(i+1)}>下一步</button>
      <button onClick={()=>{if(last)setI(0);play(!playing)}}>{playing?'暂停':last?'重播':'播放'}</button>
      <button onClick={()=>{seek(0);setP(initial);setSlice(origin!=='c.task.off')}}>复位</button>
    </div>
    <p className="bitHelp">在事件 3 选择 B = 2，开关时间片，观察谁在运行。</p>
    {origin && <button className="principle" onClick={()=>go(practicePath(origin))}>回到对应练习 →</button>}
    <button className="logLink" onClick={()=>go('lab')}>返回实验室</button>
  </section><aside>
    <small>调度事件 · 伪代码</small>
    <div className="listing">{lines.map((line,n)=><div key={n} aria-current={n===i?'step':undefined}>{n}　{line}</div>)}</div>
    <p className="bitHelp">单核 FreeRTOS 抢占式模型。每次 wait 都让当前任务阻塞。除图示事件外没有额外切换。修改设置会暂停并重算整条轨迹，横轴不表示耗时。</p>
    <p className="hint">这里的任务优先级数值越大越优先。上一实验中 Cortex-M4 的中断抢占优先级数值越小越优先。实验不计分。</p>
    <div className="topics"><small>关联练习 · {exercises.length} 题</small>
      {exercises.map((l,j)=><button key={l.id} onClick={()=>go(practicePath(l.id))}><b>{j+1}</b>{l.title}<span>›</span></button>)}</div>
  </aside></div>
}
