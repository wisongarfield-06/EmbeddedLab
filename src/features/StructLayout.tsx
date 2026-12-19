import {useState} from 'react'
import {layout,orders,widths} from '../domain/layout'

export function StructLayout(){
  const [index,setIndex]=useState(0)
  const [guess,setGuess]=useState<number|null>(null)
  const fields=orders[index]
  const bytes=layout(fields)
  const labels=['A 原顺序','B 大到小','C 小到大']
  return <div className="walk structLab">
    <div className="traceTitle"><b>内存布局实验</b><small>模拟 · 不计分</small></div>
    <div className="segments" role="group" aria-label="排列顺序">
      {labels.map((label,i)=><button key={label} aria-pressed={index===i}
        onClick={()=>{setIndex(i);setGuess(null)}}>{label}</button>)}
    </div>
    <small>按题设排列，成员大小与对齐相同，整体按 4 字节补齐。</small>
    <div className="fieldOrder">{fields.map(name=><span key={name}>{name} · {widths[name]} B</span>)}</div>
    {guess===null?<><b>猜一猜，sizeof 是多少？</b>
      <div className="segments">{[7,8,12].map(n=><button key={n} onClick={()=>setGuess(n)}>{n} 字节</button>)}</div></>:
      <div role="status" aria-atomic="true">
        <div className="byteMap">
          <div><b>字节偏移</b><b>共 {bytes.length} B</b></div>
          {bytes.map((name,i)=><span key={i} className={'cell-'+name}><i>{i}</i>{name}</span>)}
        </div>
        <p><b>{guess===bytes.length?'预测正确':'再看布局'} · {bytes.length} 字节</b><br/>
          {['id 从偏移 4 开始。内部空出 3 字节，尾部再补 2 字节。','成员之间没有空隙。尾部补 1 字节，比 A 少 4 字节。','偏移 1 留空，id 刚好从 4 开始。和 B 一样大，空隙位置不同。'][index]}</p>
        <button className="retryLayout" onClick={()=>setGuess(null)}>重新预测</button>
      </div>}
  </div>
}
