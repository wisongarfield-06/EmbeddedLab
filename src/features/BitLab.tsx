import {useEffect,useState} from 'react'
import {bitLessons,combine} from '../domain/bitLessons'
import {go,practicePath} from '../navigation'

const operations=['置位','清零','翻转','提取','检测']
const operators=['|','&~','^','&','&'] as const
const hex=(n:number)=>'0x'+n.toString(16).toUpperCase().padStart(2,'0')
const bits=[7,6,5,4,3,2,1,0]
const digit=(value:number,bit:number)=>(value>>bit)&1

export function BitLab({origin}:{origin?:string}){
  const preset=bitLessons.find(l=>l.id===origin)??bitLessons[0]
  const initial=['c.flags','c.bits.any','c.bits.all','c.bits.zero'].includes(preset.id)?4:operators.indexOf(preset.op)
  const [mode,setMode]=useState(initial)
  const [x,setX]=useState<number>(preset.input)
  const [mask,setMask]=useState<number>(preset.mask)
  const [editingX,edit]=useState(false)
  const [bit,select]=useState(Math.floor(Math.log2(preset.mask||1)))
  const [playing,play]=useState(false)
  const op=operators[mode]
  const result=combine(x,mask,op)
  const test=mode===4
  const effective=mode===1?255^mask:mask
  const any=result!==0
  const all=result===mask
  const changed=bits.filter(i=>digit(x^result,i))
  const expression=hex(x)+' '+(mode===1?'& ~':op+' ')+hex(mask)+' = '+hex(result)
  function focusBit(i:number){play(false);select(i)}
  function reset(){
    focusBit(Math.floor(Math.log2(preset.mask||1)))
    setX(preset.input);setMask(preset.mask);setMode(initial);edit(false)
  }
  useEffect(()=>{
    if(!playing)return
    if(bit===0){play(false);return}
    const id=setTimeout(()=>select(bit-1),1200)
    return ()=>clearTimeout(id)
  },[playing,bit])
  return <><section className="bitLab">
    <div className="labLinks"><button className="logLink" onClick={()=>go('dma')}>DMA 实验 →</button><button className="logLink" onClick={()=>go('deadlock')}>死锁实验 →</button><button className="logLink" onClick={()=>go('semaphore')}>信号量 →</button><button className="logLink" onClick={()=>go('mutex')}>互斥锁 →</button><button className="logLink" onClick={()=>go('schedule')}>任务调度 →</button><button className="logLink" onClick={()=>go('irq')}>中断实验 →</button><button className="logLink" onClick={()=>go('ring')}>环形缓冲区 →</button><button className="logLink" onClick={()=>go('stack')}>调用栈实验 →</button>
      <button className="logLink" onClick={()=>go('pointer')}>指针实验 →</button></div>
    <div className="segments">{operations.map((name,i)=>
      <button key={name} aria-pressed={mode===i} onClick={()=>{play(false);setMode(i)}}>{name}</button>)}</div>
    <div className="bitBoard">
      <div className="row"><b>逐位计算</b><small>低 8 位 · bit {bit}</small></div>
      <div className="binary">{[x,effective,result].map((value,i)=>
        <div key={i}><span>{['原值',mode===1?'~M':'掩码',test?'命中':'结果'][i]}</span>
        {bits.map(n=><b key={n} className={n===bit?'target':''}>{digit(value,n)}</b>)}<strong>{hex(value)}</strong></div>)}</div>
      <output>{expression}</output>
      <div className="calculation" aria-live="polite">bit {bit}　{digit(x,bit)} {mode===1?'&':op} {digit(effective,bit)} = {digit(result,bit)}
        <b>{test?digit(result,bit)?'命中':'未命中':digit(x^result,bit)?'变为 '+digit(result,bit):'保持不变'}</b></div>
    </div>
    <div className="stepControls">
      <button disabled={bit===7} onClick={()=>focusBit(bit+1)}>上一位</button>
      <button className="go" disabled={bit===0} onClick={()=>focusBit(bit-1)}>下一位</button>
      <button onClick={()=>{if(!playing)select(7);play(!playing)}}>{playing?'暂停':'演示'}</button>
      <button onClick={reset}>复位</button>
    </div>
    <div className="editBits">{[true,false].map(input=>
      <button key={String(input)} aria-pressed={input===editingX} onClick={()=>{play(false);edit(input)}}>
        {input?'原值 X':'掩码 M'} · {hex(input?x:mask)}</button>)}</div>
    <div className="bits" role="group" aria-label={editingX?'修改原值':'修改掩码'}>{bits.map(n=>{
      const value=digit(editingX?x:mask,n)
      return <button key={n} data-bit={'bit '+n} aria-label={'bit '+n} aria-pressed={!!value}
        className={value?'lit':''} onClick={()=>{focusBit(n);(editingX?setX:setMask)(v=>v^(1<<n))}}>{value}</button>
    })}</div>
    <p className="bitHelp">点上方数字切换{editingX?'原值':'掩码'}，计算结果会同步更新。</p>
    {test && <div className="hits"><b>任一命中 · {any?'是':'否'}</b><b>全部命中 · {all?'是':'否'}</b></div>}
    <p className="bitHelp">{test?(mask?'任一命中看结果是否非零，全部命中看结果是否等于掩码。':'零掩码没有选中任何位。结果与掩码相等，但没有实际命中。'):
      mode===1?'清零先取反掩码，再按位与。~M 行只显示取反后的低八位。':
      changed.length?'与原值相比，变化位为 bit '+changed.join('、')+'。':'结果与原值相同。'}</p>
    <button className="principle" onClick={()=>go(practicePath(preset.id))}>回到练习 →</button>
  </section><aside className="bitTasks">
    <small>实验任务 · {operations[mode]}</small><h2>{['同时打开多个开关','只清除目标位','切换指示灯状态','读出一个字段','检查多个标志'][mode]}</h2>
    <code>{test?'(x & m) == m':'x '+(mode===1?'& ~':op+' ')+'m'}</code>
    <p>{['试着选中原值里已经为 1 的位。再次置位会改变它吗？','选择需要关闭的位，观察取反后对应位置为什么变成 0。','试着同时选中一个 1 和一个 0，观察两处变化方向。','让掩码的低四位全为 1，高四位全为 0。结果保留了哪几位？','把原值调为 0x12，掩码调为 0x06。为什么只有一个条件成立？'][mode]}</p>
    <p className="hint">使用普通无符号变量模拟控制字，不涉及真实寄存器的读写副作用。实验不计分。</p>
    <div className="topics"><small>位运算练习 · {bitLessons.length} 题</small>
      {bitLessons.map(l=><button key={l.id} onClick={()=>go(practicePath(l.id))}><b>{l.op}</b>{l.title}<span>›</span></button>)}</div>
  </aside></>
}
