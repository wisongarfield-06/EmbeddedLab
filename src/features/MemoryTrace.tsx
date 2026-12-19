import {useState} from 'react'
import {memoryTrace} from '../domain/memoryTrace'

export function MemoryTrace({id,code}:{id:string,code:string}){
  const [pos,move]=useState(0)
  const steps=memoryTrace(id)
  const {line,note,cells,read,write}=steps[pos]
  const done=pos===steps.length-1
  return <section className="walk flowLab memoryLab" aria-label="内存访问推演">
    <div className="traceTitle"><b>内存访问推演</b><small>第 {pos+1} / {steps.length} 步</small></div>
    <div className="flowCode">
      {code.split('\n').map((source,i)=>
        <div key={i} aria-current={line===i+1?'step':undefined}>
          <span>{i+1}</span><samp>{source}</samp>
        </div>)}
    </div>
    <div role="status" aria-atomic="true">
      <div className="callNote">第 {line} 行 · {note}</div>
      <div className="memoryCells">
        {cells.map((v,i)=><div key={i} className={i===read?'reading':i===write?'writing':''}>
          <samp>a[{i}]</samp><strong>{v}</strong>
          <small>{i===read?'读取':i===write?'写入':'—'}</small>
        </div>)}
      </div>
      <small>{read===undefined && write===undefined
        ? done?'提前退出，未读取数组':'本步无元素读写（初始化除外）'
        : done?'读取 a['+read+'] 后返回':'蓝色标读，橙色标写'}</small>
    </div>
    <div className="flowControls">
      <button disabled={!pos} onClick={()=>move(pos-1)}>上一步</button>
      <button disabled={!pos} onClick={()=>move(0)}>重置</button>
      <button onClick={()=>move(done?0:pos+1)}>{done?'重新推演':'下一步'}</button>
    </div>
    <small>方格表示数组元素，数字为本步执行后的值。回放不计分。</small>
  </section>
}
