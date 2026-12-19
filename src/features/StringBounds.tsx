import {useState} from 'react'
import {capacities,inspectBuffer,type Capacity,type Operation} from '../domain/stringBounds'

export function StringBounds(){
  const [cap,resize]=useState<Capacity>(4)
  const [op,setOp]=useState<Operation>('接收')
  const [terminated,setZero]=useState(false)
  const view=inspectBuffer(cap,terminated,op)
  function reset(next:Capacity){
    resize(next)
    setOp('接收')
    setZero(false)
  }
  return <div className="walk stringBounds">
    <div className="traceTitle"><b>串口缓冲区实验</b><small>接收 UART</small></div>
    <div className="segments" role="group" aria-label="缓冲区容量">
      {capacities.map(c=><button key={c} aria-pressed={cap===c} onClick={()=>reset(c)}>{c} B</button>)}
    </div>
    <div role="status" aria-atomic="true">
      <div className="byteGrid">{view.cells.map((cell,i)=>
        <div key={i} className={i<view.n?'payload':cell==='#'?'stale':'endByte'}>
          <small>[{i}]</small><samp>{cell}</samp>
        </div>)}</div>
      <div className="byteFence">边界 · rx[{cap}] 不可读写</div>
      <div className="arrayFacts">
        <div>实收 / 容量<b>{view.n} / {cap} B</b></div>
        <div>剩余空间<b>{view.remaining} B</b></div>
      </div>
      <div className={'arrayRead'+(view.blocked?' halted':'')}>
        <b>{view.blocked?'已拦截越界'+(op==='补零'?'写入':'读取'):view.length!==null?'strlen = '+view.length:view.hasZero?'已补零':'尚无终止符'}</b>
        <div>{view.note}</div>
      </div>
    </div>
    <div className="byteActions">
      <button onClick={()=>reset(cap)}>复位</button>
      <button onClick={()=>{setZero(cap>view.n);setOp('补零')}}>补零</button>
      <button className="go" onClick={()=>setOp('扫描')}>扫描</button>
    </div>
  </div>
}
