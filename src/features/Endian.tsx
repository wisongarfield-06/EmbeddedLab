import {useState} from 'react'
import {decodeBytes,encodeBytes,hex,samples} from '../domain/endian'

export function Endian(){
  const [index,setIndex]=useState(1)
  const [little,setLittle]=useState(true)
  const [wireLittle,setWireLittle]=useState(false)
  const [guess,setGuess]=useState<number|null>(null)
  const {value,size}=samples[index]
  const memory=encodeBytes(value,size,little)
  const wire=encodeBytes(value,size,wireLittle)
  const received=decodeBytes(memory,wireLittle)
  const choices=[value,decodeBytes(memory,!little)].sort((a,b)=>a-b)
  function tabs(label:string,items:string[],active:number,select:(i:number)=>void){
    return <div className="segments" role="group" aria-label={label}>
      {items.map((item,i)=><button key={item} aria-pressed={active===i}
        onClick={()=>{select(i);setGuess(null)}}>{item}</button>)}
    </div>
  }
  function row(title:string,bytes:number[],lowFirst:boolean){
    return <div className="byteLane"><b>{title}</b><div>{bytes.map((v,i)=>{
      const rank=lowFirst?i:size-1-i
      return <span key={i} className={rank===0?'lowByte':rank===size-1?'highByte':''}>
        <i>{rank===0?'最低':rank===size-1?'最高':'B'+rank}</i><strong>{hex(v,1)}</strong>
      </span>
    })}</div></div>
  }
  return <div className="walk endianLab">
    <div className="traceTitle"><b>字节序实验</b><small>模拟 · 不计分</small></div>
    {tabs('十六进制数值',samples.map(s=>hex(s.value,s.size)),index,setIndex)}
    <small>原值 0x{hex(value,size)} · {size*8} 位无符号整数</small>
    {tabs('内存字节序',['小端内存','大端内存'],little?0:1,i=>setLittle(i===0))}
    {tabs('协议字节序',['高字节先发','低字节先发'],wireLittle?1:0,i=>setWireLittle(i===1))}
    <div className="byteLanes">
      {row('内存 · 低地址 → 高地址',memory,little)}
      {row('协议要求 · 先发 → 后发',wire,wireLittle)}
    </div>
    {guess===null?<><p>若直接按地址递增发送内存字节，按协议解码会得到什么？</p>
      <div className="segments" role="group" aria-label="预测接收值">
        {choices.map(n=><button key={n} onClick={()=>setGuess(n)}>0x{hex(n,size)}</button>)}
      </div></>:
      <div role="status"><p><b>{guess===received?'预测正确':'再看顺序'} · 0x{hex(received,size)}</b><br/>
      {received===value?'两行相同，本例接收值与原值一致。':'两行顺序相反。应按第二行组包，接收方才能还原原值。'}</p>
      <button className="retryLayout" onClick={()=>setGuess(null)}>重新预测</button></div>}
  </div>
}
