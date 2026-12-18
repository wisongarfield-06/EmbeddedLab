import { useState } from 'react'

export function ShortCircuit(){
  const [cached,setCached]=useState(2)
  const [logical,setLogical]=useState(true)
  const reads=logical && cached!==0 ? 0 : 1
  const value=logical ? Number(Boolean(cached || reads)) : cached | reads
  return <div className="walk circuit">
    <div className="traceTitle"><b>换个条件试试</b><small>每次从 reads = 0 开始</small></div>
    <div className="segments" role="group" aria-label="缓存值">
      {[2,0].map(n=><button key={n} aria-pressed={cached===n} onClick={()=>setCached(n)}>cached = {n}</button>)}
    </div>
    <div className="segments" role="group" aria-label="运算符">
      <button aria-pressed={logical} onClick={()=>setLogical(true)}>逻辑或 ||</button>
      <button aria-pressed={!logical} onClick={()=>setLogical(false)}>按位或 |</button>
    </div>
    <div aria-live="polite">
      <output>{cached} {logical?'||':'|'} ++reads</output>
      <div className="values"><span>{reads?'执行':'跳过'}右侧</span><b>reads = {reads}</b><b>ok = {value}</b></div>
      <p>{!logical?'按位或计算两侧，结果保留两边所有置位的位。':cached?'左侧非零，逻辑或短路，读数次数不变。':'左侧为零，必须执行右侧才能确定真假。'}</p>
    </div>
  </div>
}
