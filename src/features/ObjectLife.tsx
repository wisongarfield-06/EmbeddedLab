import {useState} from 'react'
import {modes,objectTrace,type Mode,type Phase} from '../domain/objectLife'

export function ObjectLife(){
  const [mode,select]=useState<Mode>('借地址')
  const [phase,move]=useState<Phase>(0)
  const v=objectTrace(mode,phase)
  return <div className="walk objectLife">
    <div className="traceTitle"><b>对象生命周期</b><small>第 {phase+1} / 4 步</small></div>
    <div className="segments" role="group" aria-label="保存方式">
      {modes.map(m=><button key={m} aria-pressed={mode===m}
        onClick={()=>{select(m);move(0)}}>{m}</button>)}
    </div>
    <ol>{['创建','保存',mode==='借地址'?'离开':'覆盖','读取'].map((s,i)=>
      <li key={s} aria-current={i===phase?'step':undefined}>{s}</li>)}</ol>
    <div role="status" aria-atomic="true">
      <div className="pointerLine"><samp>{v.line}</samp></div>
      <div className="arrayFacts">
        <div>源对象<b>{v.source===null?'已失效':'x = '+v.source}</b></div>
        <div>保存的内容<b>{v.saved}</b></div>
      </div>
      <div className={'arrayRead'+(v.expired?' stopped':'')}>
        <b>{phase===3?(v.expired?'已拦截失效访问':'读取结果 · '+v.result):v.expired?'生命周期结束':'对象有效'}</b>
        <div>{v.note}</div>
      </div>
    </div>
    <div className="heapControls">
      <button onClick={()=>move(0)}>复位</button>
      <button className="go" onClick={()=>move(phase===0?1:phase===1?2:phase===2?3:0)}>
        {['保存'+(mode==='存副本'?'数值':'地址'),mode==='借地址'?'离开内层块':'写入新值','检查读取','再试一次'][phase]}
      </button>
    </div>
  </div>
}
