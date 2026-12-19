import {useState} from 'react'
import {callFrames} from '../domain/callFrames'

export function CallTrace({id,code}:{id:string,code:string}){
  const [pos,move]=useState(0)
  const steps=callFrames(id)
  const {line,action,frames}=steps[pos]
  const done=pos===steps.length-1
  return <section className="walk flowLab callLab" aria-label="函数调用推演">
    <div className="traceTitle"><b>函数调用推演</b><small>第 {pos+1} / {steps.length} 步</small></div>
    <div className="flowCode">
      {code.split('\n').map((source,i)=>
        <div key={i} aria-current={line===i+1?'step':undefined}>
          <span>{i+1}</span><samp>{source}</samp>
        </div>)}
    </div>
    <div role="status" aria-atomic="true">
      <div className="callNote">第 {line} 行 · {action}</div>
      <div className="callFrames">{frames.map((frame,i)=>{
        const [name,values]=frame.split(': ')
        return <div key={i} className={i===frames.length-1?'activeCall':''}>
          <b>{name}</b><samp>{values}</samp>
          <small>{done?'结束':i<frames.length-1?'等待':values.startsWith('返回')?'返回中':'当前'}</small>
        </div>
      })}</div>
    </div>
    <div className="flowControls">
      <button disabled={!pos} onClick={()=>move(pos-1)}>上一步</button>
      <button disabled={!pos} onClick={()=>move(0)}>重置</button>
      <button onClick={()=>move(done?0:pos+1)}>{done?'重新推演':'下一步'}</button>
    </div>
    <small>按调用顺序展示，省略实际栈布局。回放不计分。</small>
  </section>
}
