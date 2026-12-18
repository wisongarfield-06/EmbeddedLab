import {useEffect,useState} from 'react'
import {advance,demo,replay,type Action,type Limit} from '../domain/semaphore'
import {cLessons} from '../domain/cLessons'
import {go,practicePath} from '../navigation'

const exercises=cLessons.filter(l=>l.q.group==='信号量')
export function SemaphoreLab({origin}:{origin?:string}){
  const initial=origin==='c.sem.binary'||origin==='c.sem.wait'?1:3
  const [limit,setLimit]=useState<Limit>(initial)
  const [i,setI]=useState(0)
  const [manual,setManual]=useState<ReturnType<typeof advance>|null>(null)
  const [playing,play]=useState(false)
  const frames=replay(limit,demo)
  const s=manual??frames[i]
  const last=i===frames.length-1
  function seek(n:number){play(false);setManual(null);setI(n)}
  function act(action:Action){play(false);setManual(advance(s,limit,action))}
  useEffect(()=>{
    if(!playing)return
    if(last){play(false);return}
    const timer=setTimeout(()=>setI(n=>n+1),1800)
    return ()=>clearTimeout(timer)
  },[playing,last,i])
  return <div className="grid scheduler semaphore"><section>
    <div className="row"><label>事件通知</label><small>{manual?'手动操作':`事件 ${i} / ${frames.length-1}`}</small></div>
    <div className="segments">{([1,3] as const).map(n=>
      <button key={n} aria-pressed={n===limit} onClick={()=>{if(n!==limit){seek(manual?0:i);setLimit(n)}}}>{n===1?'二值信号量':'计数信号量'}</button>)}</div>
    <div className="dispatch">
      <div className="row"><b>待取通知</b><small>处理任务 · {s.consumer==='可取'?'可发起获取':s.consumer}</small></div>
      <div className="semGauge"><output>{s.count} / {limit}</output>
        {Array.from({length:limit},(_,j)=><span key={j} className={j<s.count?'stored':''}>{j<s.count?'有':'空'}</span>)}</div>
      <div className="semTotals">{[s.received,s.taken,s.rejected].map((value,j)=>
        <div key={j}><small>{['到达','已取','发送失败'][j]}</small><b>{value}</b></div>)}</div>
      <div className="semCode">{s.code}</div>
    </div>
    <div className="irqNote" role="status"><h2>{s.title}</h2><p>{s.detail}</p></div>
    <div className="stepControls">
      <button disabled={!!manual||!i} onClick={()=>seek(i-1)}>上一步</button>
      <button className="go" disabled={!!manual||last} onClick={()=>seek(i+1)}>下一步</button>
      <button onClick={()=>{if(manual||last)seek(0);play(!playing)}}>{playing?'暂停':manual||last?'重播':'播放'}</button>
      <button onClick={()=>{seek(0);setLimit(initial)}}>复位</button>
    </div>
    <div className="semInput">
      <button onClick={()=>act('give')}>发送 Give</button>
      <button disabled={s.consumer==='等待'} onClick={()=>act('take')}>{s.consumer==='已唤醒'?'继续 Take':'获取 Take'}</button>
    </div>
    <p className="bitHelp">手动收发会接管当前状态。手动模式切换类型时从零开始。</p>
    {origin && <button className="principle" onClick={()=>go(practicePath(origin))}>回到对应练习 →</button>}
    <button className="logLink" onClick={()=>go('lab')}>返回实验室</button>
  </section><aside>
    <small>对比实验 · 连续发送四次</small><h2>能记住几次通知？</h2>
    <p className="bitHelp">在事件 7 切换信号量类型。观察待取与失败次数，再检查到达数是否等于已取、待取和发送失败之和。</p>
    {!manual && <div className="listing">{frames.map((f,n)=><div key={n} aria-current={n===i?'step':undefined}>{n}　{f.code}</div>)}</div>}
    <p className="hint">单个生产者与单个消费者，初值为 0，等待不超时。连续发送期间消费者未运行。信号量只记录数量，不保存消息内容或先后顺序。实验不计分。</p>
    <div className="topics"><small>关联练习 · {exercises.length} 题</small>
      {exercises.map((l,j)=><button key={l.id} onClick={()=>go(practicePath(l.id))}><b>{j+1}</b>{l.title}<span>›</span></button>)}</div>
  </aside></div>
}
