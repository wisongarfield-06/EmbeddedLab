import {useState} from 'react'
import cases from '../../content/boundary-cases.json'

export function BoundaryLab({id,code}:{id:string,code:string}){
  const [fixed,setFixed]=useState(false)
  const [selected,select]=useState(0)
  const {line,access,replacement,trigger,tests}=cases[id as keyof typeof cases]
  const [input,result]=tests[selected]
  return <section className="walk flowLab boundaryLab" aria-label="边界纠错实验">
    <div className="traceTitle"><b>边界纠错</b><small>只读示例</small></div>
    <div className="repairTabs">
      {['定位缺陷','验证修复'].map((label,i)=>
        <button key={label} aria-pressed={fixed===(i===1)} onClick={()=>setFixed(i===1)}>{label}</button>)}
    </div>
    <div className={'flowCode'+(fixed?'':' flawed')}>
      {code.split('\n').map((source,i)=>
        <div key={i} aria-current={i+1===(fixed?line:access)?'step':undefined}>
          <span>{i+1}</span><samp>{fixed && i+1===line?replacement:source}</samp>
        </div>)}
    </div>
    {fixed ? <>
      <b>第 {line} 行已修改 · 选择测试输入</b>
      <div className="repairInputs">{tests.map(([n],i)=>
        <button key={n} aria-pressed={i===selected} onClick={()=>select(i)}>n={n}</button>)}</div>
      <div role="status">修复后 · run({input}) 预期返回 <strong>{result}</strong></div>
      <small>预设用例已用 GCC 核对。切换输入不计分。</small>
    </> : <div role="status">
      <b>首次违规访问 · 第 {access} 行</b>
      <div>{trigger}</div>
      <small>原代码在这里发生未定义行为，不预测返回值。</small>
    </div>}
  </section>
}
