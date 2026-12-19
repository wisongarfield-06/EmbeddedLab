import {useState} from 'react'
import {actions,tracePointer,type Action} from '../domain/doublePointer'

export function DoublePointer(){
  const [mode,select]=useState<Action>('传 p')
  const [after,show]=useState(false)
  const [outer,setOuter]=useState(false)
  const v=tracePointer(mode,after,outer)
  return <div className="walk arrayParams doublePointer">
    <div className="traceTitle"><b>指针追踪实验</b><small>独立示例</small></div>
    <div className="segments modes" role="group" aria-label="指针操作">
      {actions.map(a=><button key={a} aria-pressed={a===mode}
        onClick={()=>{select(a);show(false)}}>{a}</button>)}
    </div>
    {v.guard && <div className="segments" role="group" aria-label="空指针位置">
      {[false,true].map(o=><button key={String(o)} aria-pressed={outer===o}
        onClick={()=>{setOuter(o);show(false)}}>{o?'外层 pp 为空':'内层 p 为空'}</button>)}
    </div>}
    <div className="pointerLine"><samp>{v.line}</samp></div>
    <div role="status" aria-atomic="true">
      <div className="arrayFacts">
        <div>调用者<samp>int *p</samp><b>{v.p==='NULL'?'p = NULL':'p → '+v.p}</b></div>
        <div>函数内<samp>{v.copy?'int *q':'int **pp'}</samp><b>{v.param}</b></div>
      </div>
      <div className="targets">{(['x','y'] as const).map(t=>
        <div key={t} className={v.p===t?'active':''}>
          <samp>{t} = {t==='x'?v.x:9}</samp>{v.p===t && <small>p 指向这里</small>}
        </div>)}</div>
      <div className="arrayRead"><b>{after?(v.guard?'条件为假':'执行后'):'执行前'}</b>
        <div>{after?v.detail:v.guard?'先猜一猜，条件会在哪一步停止？':'先预测一下，哪一个变量会改变？'}</div>
      </div>
    </div>
    <button className="go" onClick={()=>show(!after)}>{after?'复位演示':'执行一步'}</button>
  </div>
}
