import {useState} from 'react'
import {dispatchTrace,handlers,phases,type Handler} from '../domain/callback'

export function CallbackTrace(){
  const [handler,bind]=useState<Handler>('bias')
  const [step,go]=useState<0|1|2>(0)
  const trace=dispatchTrace(handler,step)
  return <div className="walk callbackTrace">
    <div className="traceTitle"><b>回调分发实验</b><small>独立示例</small></div>
    <div className="segments" role="group" aria-label="选择回调">
      {handlers.map((h,i)=><button key={h} aria-pressed={h===handler}
        onClick={()=>{bind(h);go(0)}}>{['偏移 +2','放大 ×2','未注册'][i]}</button>)}
    </div>
    <ol>{phases.map((phase,i)=><li key={phase} aria-current={i===step?'step':undefined}>{i+1} · {phase}</li>)}</ol>
    <div role="status" aria-atomic="true">
      <div className="pointerLine"><samp>{trace.code}</samp></div>
      <div className="arrayFacts">
        <div>采样输入<samp>x = {trace.input}</samp><b>{handler==='空槽'?'slot = NULL':'slot → '+handler}</b></div>
        <div>分发结果<samp>{trace.called?handler+'(6)':step===0?'等待触发':'跳过调用'}</samp>
          <b>{trace.output===null?'尚未返回':'返回 '+trace.output}</b></div>
      </div>
      <div className="arrayRead">{trace.note}</div>
    </div>
    <button className="go" onClick={()=>go(step===0?1:step===1?2:0)}>
      {['触发采样','查看返回值','复位演示'][step]}
    </button>
  </div>
}
