import {useState} from 'react'
import {allocationView,paths,type Path,type Step} from '../domain/allocation'

export function Allocation(){
  const [path,select]=useState<Path>('扩容成功')
  const [step,move]=useState<Step>(0)
  const v=allocationView(path,step)
  return <div className="walk allocation">
    <div className="traceTitle"><b>动态内存实验</b><small>模拟 4 B → 6 B</small></div>
    <div className="segments" role="group" aria-label="分配场景">
      {paths.map(p=><button key={p} aria-pressed={p===path}
        onClick={()=>{select(p);move(0)}}>{p}</button>)}
    </div>
    <div role="status" aria-atomic="true">
      <div className="pointerLine"><samp>{v.code}</samp></div>
      <div className="arrayFacts">
        <div>指针变量<b>{v.owner}</b></div>
        <div>分配对象<b>{v.status}</b></div>
      </div>
      {v.live && <div className="byteGrid">{v.bytes.map((byte,i)=>
        <div key={i} className={byte==='?'?'stale':'payload'}>
          <small>[{i}]</small><samp>{byte}</samp>
        </div>)}</div>}
      <div className={'arrayRead'+(v.failed||step===3?' halted':'')}>
        <b>可用容量 {v.capacity} B · 待释放 {Number(v.live)} 块</b>
        <div>{v.note}</div>
      </div>
    </div>
    <div className="heapControls">
      <button onClick={()=>move(0)}>复位</button>
      {!v.failed && step<3 && <button className="go" onClick={()=>move(step===0?1:step===1?2:3)}>
        {['尝试扩容','释放内存','检查旧别名释放'][step]}
      </button>}
    </div>
    <small>A、B 标识不同对象，实际地址可能相同。</small>
  </div>
}
