import {useState} from 'react'
import cases from '../../content/expression-fixes.json'

export function ExpressionFix({id,code}:{id:string,code:string}){
  const {line,replacement,trigger,tests}=cases[id as keyof typeof cases]
  const [fixed,setFixed]=useState(false)
  const [selected,select]=useState(()=>tests.findIndex(([,old,next])=>old!==next))
  const [input,old,result]=tests[selected]
  return <section className="walk flowLab exprLab" aria-label="表达式纠错实验">
    <div className="traceTitle"><b>表达式纠错</b><small>第 {line} 行</small></div>
    <div className="repairTabs">
      {['定位缺陷','验证修复'].map((label,i)=>
        <button key={label} aria-pressed={fixed===(i===1)} onClick={()=>setFixed(i===1)}>{label}</button>)}
    </div>
    <div className={'flowCode'+(fixed?'':' flawed')}>
      {code.split('\n').map((source,i)=>
        <div key={i} aria-current={i+1===line?'step':undefined}>
          <span>{i+1}</span><samp>{fixed && i+1===line?replacement:source}</samp>
        </div>)}
    </div>
    {fixed ? <>
      <b>选择输入，比较返回值</b>
      <div className="repairInputs">{tests.map(([n],i)=>
        <button key={n} aria-pressed={i===selected} onClick={()=>select(i)}>n={n}</button>)}</div>
      <div role="status" aria-atomic="true">
        <div className="exprPair">
          <div>原式<strong>{old===null?'未定义':old}</strong></div>
          <div>修复后<strong>{result}</strong></div>
        </div>
        <small>n = {input} · {old===null?'原式未执行，只验证修复版。':old===result?'结果相同，这个输入没暴露缺陷。':'结果不同，这个输入能暴露缺陷。'}</small>
      </div>
    </> : <div role="status">{trigger}</div>}
    <small>预设用例，切换输入不计分。</small>
  </section>
}
