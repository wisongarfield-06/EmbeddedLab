import {useState} from 'react'
import {linkCases} from '../domain/linkage'

export function Linkage(){
  const [mode,setMode]=useState(0)
  const [stage,setStage]=useState(2)
  const item=linkCases[mode]
  return <div className="walk linkage">
    <div className="traceTitle"><b>两个文件，几份变量？</b><small>第 {stage+1} / 3 步</small></div>
    <div className="segments linkModes" role="group" aria-label="链接情景">
      {linkCases.map((c,i)=><button key={c.label} aria-pressed={mode===i} onClick={()=>setMode(i)}>{c.label}</button>)}
    </div>
    <div className="linkBoard" aria-live="polite">
      <div><b>a.c</b><samp>{item.a}</samp></div>
      <div><b>b.c</b><samp>{item.b}</samp></div>
      <p>read_level() 在 b.c 读取 level</p>
      {stage>=1 && <div className="objects">
        <span>a.o<strong>{item.left}</strong></span>
        <span>b.o<strong>{item.right}</strong></span>
      </div>}
      {stage===2 && <output className={item.valid?'valid':'conflict'}>{item.result}</output>}
    </div>
    <div className="segments" role="group" aria-label="构建阶段">
      {['源文件','编译','链接'].map((s,i)=><button key={s} aria-pressed={stage===i} onClick={()=>setStage(i)}>{s}</button>)}
    </div>
    <p>{['看声明的位置、static 和初始化式，猜一猜 b.c 需要另一份定义吗？','分别编译时，每个翻译单元只看自己的声明。此处按源码标注定义和引用。',item.detail][stage]}</p>
    <small>教学模型 · 只追踪 level，省略入口与优化。</small>
  </div>
}
