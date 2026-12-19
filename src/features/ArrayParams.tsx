import {useState} from 'react'
import {arrayView} from '../domain/arrayParams'

export function ArrayParams({matrixStart}:{matrixStart:boolean}){
  const [matrix,setMatrix]=useState(matrixStart)
  const [bytes,setBytes]=useState<4|8>(8)
  const [index,move]=useState(0)
  const view=arrayView(matrix,bytes,index)
  return <div className="walk memoryMap arrayParams">
    <div className="traceTitle"><b>传进去的是什么？</b><small>假设 int 占 4 B</small></div>
    <div className="segments" role="group" aria-label="数组维度">
      {[false,true].map(m=><button key={String(m)} aria-pressed={matrix===m}
        onClick={()=>{setMatrix(m);move(0)}}>{m?'二维数组':'一维数组'}</button>)}
    </div>
    <div className="segments" role="group" aria-label="指针大小假设">
      {([4,8] as const).map(n=><button key={n} aria-pressed={n===bytes}
        onClick={()=>setBytes(n)}>指针 {n} B</button>)}
    </div>
    <div className="arrayFacts" aria-live="polite">
      <div>调用处<samp>{view.arrayType}</samp><b>sizeof v = {view.arrayBytes} B</b></div>
      <div>函数内<samp>{view.adjusted}</samp><b>sizeof a = {view.pointerBytes} B</b></div>
    </div>
    <p>形参 <samp>{view.param}</samp> 调整为 <samp>{view.adjusted}</samp>。点下方格子移动指针。</p>
    <div className={'cells'+(matrix?' byRow':'')} role="group" aria-label="指针位置">
      {Array.from({length:view.count+1},(_,i)=>
        <button key={i} aria-pressed={index===i} className={index===i?'here':''} onClick={()=>move(i)}>
          <span>+{i*view.stride} B</span>
          <b>{i===view.count?'尾后':matrix?view.data.slice(i*3,i*3+3).join(' '):view.data[i]}</b>
        </button>)}
    </div>
    <div className="arrayRead" role="status">
      <b>a + {index} · 偏移 {view.offset} B</b>
      <div>步长 {view.stride} B · 剩余 {view.remaining} {view.unit}</div>
      {view.remaining ? (matrix?'当前行 ':'当前值 ')+view.selected.join('、') : '仅可作边界，不可解引用'}
    </div>
    <small>偏移从首地址起算。剩余量由示例数组推导，函数需另获长度。</small>
  </div>
}
