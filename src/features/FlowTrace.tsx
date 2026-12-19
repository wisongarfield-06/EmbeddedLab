import {useState} from 'react'
import {flowTrace} from '../domain/flowTrace'

export function FlowTrace({id,code}:{id:string,code:string}){
  const [pos,move]=useState(0)
  const steps=flowTrace(id)
  const frame=steps[pos]
  const done=pos===steps.length-1
  return <section className="walk flowLab" aria-label="单步推演">
    <div className="traceTitle"><b>单步推演</b><small>第 {pos+1} / {steps.length} 步</small></div>
    <div className="flowCode">
      {code.split('\n').map((line,index)=>
        <div key={index} aria-current={frame.line===index+1?'step':undefined}>
          <span>{index+1}</span><samp>{line}</samp>
        </div>)}
    </div>
    <div role="status" aria-atomic="true">
      <div className="flowNote">第 {frame.line} 行执行后 · {frame.note}</div>
      <div className="flowVars">{['i','sum','返回值'].map((name,i)=>{
        const key=(['i','sum','output'] as const)[i]
        const changed=pos>0&&steps[pos-1][key]!==frame[key]
        return <div key={key} className={changed?'updated':''}>
          {name}{changed?' · 新值':''}<strong>{frame[key]??'—'}</strong>
        </div>
      })}</div>
    </div>
    <div className="flowControls">
      <button disabled={!pos} onClick={()=>move(pos-1)}>上一步</button>
      <button disabled={!pos} onClick={()=>move(0)}>重置</button>
      <button onClick={()=>move(done?0:pos+1)}>{done?'重新推演':'下一步'}</button>
    </div>
    <small>高亮行已执行，回放不计分。</small>
  </section>
}
