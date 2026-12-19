import {useState} from 'react'
import {clearFlags,replaceMode} from '../domain/registerMask'

const hex=(n:number)=>'0x'+n.toString(16).toUpperCase().padStart(2,'0')
const bits=[7,6,5,4,3,2,1,0]
export function RegisterMask({flags}:{flags:boolean}){
  const [ack,setAck]=useState(flags)
  const [choice,setChoice]=useState(0)
  const [guess,setGuess]=useState<number|null>(null)
  const values=ack?[2,32,34,0]:[2,0,7,9]
  const value=values[choice]
  const old=ack?0x22:0xb6
  const mask=ack?value:0x1c
  const result=ack?clearFlags(old,value):replaceMode(old,value)
  const shown=guess!==null
  const answers=result===null?[]:[result,old,mask,0xbe,0x20,0x04]
    .filter((n,i,a)=>a.indexOf(n)===i).slice(0,3).sort((a,b)=>a-b)
  function row(label:string,n:number|null){
    return <div className="regRow"><span>{label}</span>{bits.map(i=>
      <span key={i} className={mask&(1<<i)?'selectedBit':''}>{n===null?'·':(n>>i)&1}</span>)}
      <strong>{n===null?'?':hex(n)}</strong></div>
  }
  return <div className="walk regLab">
    <div className="traceTitle"><b>寄存器实验</b><small>模拟 · 不计分</small></div>
    <div className="segments">{['字段替换','写一清零'].map((s,i)=>
      <button key={s} aria-pressed={ack===!!i} onClick={()=>{setAck(!!i);setChoice(0);setGuess(null)}}>{s}</button>)}</div>
    <small>{ack?'全部为写一清零位，无新事件。选择写入值。':'普通读写，替换高亮的 bit 4…2。选择模式值。'}</small>
    <div className="segments">{values.map((v,i)=><button key={v} aria-pressed={choice===i}
      onClick={()=>{setChoice(i);setGuess(null)}}>{ack?hex(v):v}</button>)}</div>
    <div className="regBoard">
      <div className="regRow"><span>位号</span>{bits.map(i=><span key={i}>{i}</span>)}<span>HEX</span></div>
      {row('原值',old)}{row(ack?'写入':'掩码',mask)}
      {!ack&&shown&&row('清空',old&~mask)}
      {row('结果',result===null?old:shown?result:null)}
    </div>
    <div role="status" aria-atomic="true">
      {result===null?<p>拒绝写入。9 超出三位范围 0～7，原值保持 0xB6。</p>:shown?
        <p><b>{guess===result?'判断正确':'再看一遍'} · {hex(result)}</b><br/>
        {ack?'写 1 清除对应标志，写 0 保持。':'清空字段得到 0xA2，再按位或 '+hex(value<<2)+'。'}
        {old===result?'没有位变化。':'变化位为 '+bits.filter(i=>(old^result)&(1<<i)).join('、')+'。'}</p>:
        <p>预测操作后的寄存器值</p>}
    </div>
    {result!==null&&<div className="segments">{shown?<button onClick={()=>setGuess(null)}>重新预测</button>:
      answers.map(n=><button key={n} onClick={()=>setGuess(n)}>{hex(n)}</button>)}</div>}
  </div>
}
