import {useState} from 'react'
import {squareCases,squareExpansion} from '../domain/macros'

export function MacroWalk(){
  const [choice,choose]=useState(0)
  const [step,show]=useState(2)
  const item=squareCases[choice]
  return <div className="walk macroWalk">
    <div className="traceTitle"><b>括号放在哪？</b><small>同一条调用</small></div>
    <div className="segments" role="group" aria-label="括号写法">
      {squareCases.map((c,i)=><button key={c.name} aria-pressed={choice===i} onClick={()=>choose(i)}>{c.name}</button>)}
    </div>
    <div className="macroBoard" aria-live="polite">
      <samp>#define SQR(x) <b>{item.body}</b></samp>
      <samp>36 / SQR(1 + 2)</samp>
      {step>=1 && <div>展开后<samp>{squareExpansion(item.body)}</samp></div>}
      {step===2 && <div>按优先级分组<output>{item.grouped} = {item.result}</output></div>}
    </div>
    <div className="segments" role="group" aria-label="展开步骤">
      {['看原式','宏展开','算结果'].map((s,i)=><button key={s} aria-pressed={step===i} onClick={()=>show(i)}>{s}</button>)}
    </div>
    <p>{['先猜一猜，除号右侧的哪些部分会成为除数？','把两处 x 分别换成 1 + 2，保留宏定义里已有的括号。',item.why][step]}</p>
  </div>
}
