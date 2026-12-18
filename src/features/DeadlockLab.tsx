import {useEffect,useState} from 'react'
import {lockTrace,locks,modes,tasks,type Mode} from '../domain/deadlock'
import {cLessons} from '../domain/cLessons'
import {go,practicePath} from '../navigation'

const exercises=cLessons.filter(l=>l.q.group==='死锁')
export function DeadlockLab({origin}:{origin?:string}){
  const initial=origin==='c.dead.order'||origin==='c.dead.safe'?modes[1]:
    origin==='c.dead.timeout'||origin==='c.dead.cleanup'?modes[2]:modes[0]
  const [mode,setMode]=useState<Mode>(initial)
  const [i,setI]=useState(0)
  const [playing,play]=useState(false)
  const frames=lockTrace(mode)
  const s=frames[i]
  const last=i===frames.length-1
  function seek(n:number){play(false);setI(n)}
  useEffect(()=>{
    if(!playing)return
    if(last){play(false);return}
    const timer=setTimeout(()=>setI(n=>n+1),1900)
    return ()=>clearTimeout(timer)
  },[playing,last,i])
  const status=s.cycle?(last?'死锁':'循环等待 · 可超时'):last?'全部完成':s.wait.A||s.wait.B?'单向等待':'无等待'
  return <div className="grid scheduler deadlock"><section>
    <div className="row"><label>双任务 · 双锁</label><small>事件 {i} / {frames.length-1}</small></div>
    <div className="segments">{modes.map(m=>
      <button key={m} aria-pressed={m===mode} onClick={()=>{seek(Math.min(i,lockTrace(m).length-1));setMode(m)}}>{m}</button>)}</div>
    <div className="dispatch">
      <div className="row"><b>资源归属</b><small>X 串口 · Y 存储</small></div>
      <div className="lockPair">{locks.map(l=><div key={l}><b>{l}</b><span>{s.owner[l]?s.owner[l]+' 持有':'可用'}</span></div>)}</div>
      <div className="row"><b>任务等待关系</b><small className={s.cycle?'cycle':''}>{status}</small></div>
      {tasks.map(t=>{
        const l=s.wait[t]
        return <div className="waitEdge" key={t}><b>任务 {t}</b>
          {l?<><span>等 {l} →</span><b>任务 {s.owner[l]}</b></>:<span>未等待</span>}</div>
      })}
      <div className="semCode">{s.code}</div>
    </div>
    <div className="irqNote" role="status"><h2>{s.cycle&&last?'两项任务互相等待':s.title}</h2><p>{s.detail}</p></div>
    <div className="stepControls">
      <button disabled={!i} onClick={()=>seek(i-1)}>上一步</button>
      <button className="go" disabled={last} onClick={()=>seek(i+1)}>下一步</button>
      <button onClick={()=>{if(last)setI(0);play(!playing)}}>{playing?'暂停':last?'重播':'播放'}</button>
      <button onClick={()=>seek(0)}>复位</button>
    </div>
    <p className="bitHelp">走到事件 4，切换三种策略，对比等待关系。切换时按新策略从头推演到当前序号。</p>
    {origin && <button className="principle" onClick={()=>go(practicePath(origin))}>回到对应练习 →</button>}
    <button className="logLink" onClick={()=>go('lab')}>返回实验室</button>
  </section><aside>
    <small>操作顺序 · 伪代码</small>
    <div className="listing">{frames.map((f,n)=><div key={n} aria-current={n===i?'step':undefined}>{n}　{f.code}</div>)}</div>
    <p className="bitHelp">两把普通互斥锁，仅持有者可释放。按预设顺序交错执行，默认无限等待。超时模式仅 B 首次申请 X 有时限。回退和重试由应用执行，切换模式不代表真实解锁。实验不计分。</p>
    <div className="topics"><small>关联练习 · {exercises.length} 题</small>
      {exercises.map((l,j)=><button key={l.id} onClick={()=>go(practicePath(l.id))}><b>{j+1}</b>{l.title}<span>›</span></button>)}</div>
  </aside></div>
}
