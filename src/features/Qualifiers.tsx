import {useState} from 'react'
import {declarations,operations,testAccess,type Operation} from '../domain/qualifiers'

export function Qualifiers(){
  const [index,select]=useState(0)
  const [op,choose]=useState<Operation>('p = &y')
  const [guess,predict]=useState<boolean|null>(null)
  const d=declarations[index]
  const v=testAccess(d,op)
  const shown=guess!==null
  return <div className="walk qualifiers">
    <div className="traceTitle"><b>限定符实验</b><small>独立练习 · 不计分</small></div>
    <div className="segments" role="group" aria-label="声明类型">
      {declarations.map((item,i)=><button key={item.label} aria-pressed={i===index}
        onClick={()=>{select(i);predict(null)}}>{item.label}</button>)}
    </div>
    <div className="pointerLine"><samp>{d.code} = &amp;x;</samp></div>
    <small>每次从 x = 3、y = 9 开始。{index===3?'模拟外部状态，x 和 y 均为 volatile unsigned。':'x 和 y 均为 unsigned。'}</small>
    <div className="segments ops" role="group" aria-label="选择操作">
      {operations.map(item=><button key={item} aria-pressed={item===op}
        onClick={()=>{choose(item);predict(null)}}>{item}</button>)}
    </div>
    <div role="status" aria-atomic="true">
      <div className="arrayFacts">
        <div>指针变量<b>p → {shown?v.p:'x'}</b></div>
        <div>目标数据<b>x = {shown?v.x:3} · y = 9</b></div>
      </div>
      <div className={'arrayRead'+(shown&&!v.allowed?' restricted':'')}>
        <b>{shown?(guess===v.allowed?'判断正确':'再看声明')+' · '+(v.allowed?'允许':'不允许'):'这条操作符合 C 类型约束吗？'}</b>
        <div>{shown?v.note:'先看星号两侧，再判断操作修改了谁。'}</div>
      </div>
    </div>
    <div className="guessButtons">
      {shown?<button onClick={()=>predict(null)}>重新判断</button>:
        <><button onClick={()=>predict(true)}>允许</button><button onClick={()=>predict(false)}>不允许</button></>}
    </div>
  </div>
}
