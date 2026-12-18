import { useState } from 'react'
import { tickTrace } from '../domain/lifetime'

export function Lifetime(){
  const [keep,setKeep]=useState(true)
  const [step,setStep]=useState(3)
  const frames=tickTrace(keep)
  const {call,a,b,label,returned}=frames[step]
  const status=(value:number|null)=>value===null ? (step?'已结束':'未创建') : String(value)
  return <div className="walk lifetime">
    <div className="traceTitle"><b>返回后，谁还在？</b><small>{step+1} / 7</small></div>
    <div className="segments" role="group" aria-label="变量 b 的声明">
      <button aria-pressed={keep} onClick={()=>setKeep(true)}>原题 · static b</button>
      <button aria-pressed={!keep} onClick={()=>setKeep(false)}>对比 · 普通 b</button>
    </div>
    <div className="lifeChart" aria-live="polite">
      <div><b>{call?'第 '+call+' 次调用 · '+label:'程序启动'}</b><span>{returned===null?'': '返回 '+returned}</span></div>
      {(['a','b'] as const).map(name=><div key={name}>
        <span>{name} · {name==='b'&&keep?'静态':'自动'}</span>
        <div className="lifeTrack" aria-hidden="true">{frames.map((f,i)=>
          <i key={i} className={f[name]===null?'absent':name==='b'&&keep?'kept':'local'} aria-current={step===i?'step':undefined}>{f[name]??'–'}</i>)}</div>
        <b>{status(name==='a'?a:b)}</b>
      </div>)}
    </div>
    <div className="lifeControls">
      <button disabled={!step} onClick={()=>setStep(step-1)}>上一步</button>
      <button onClick={()=>setStep(0)}>复位</button>
      <button disabled={step===6} onClick={()=>setStep(step+1)}>下一步</button>
    </div>
    <p>每列是一个时刻，白框标出当前列。短横线表示对象尚未创建或生命周期已结束。</p>
  </div>
}
