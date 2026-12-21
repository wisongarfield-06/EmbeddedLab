import {useState} from 'react'
import cases from '../../content/resource-cases.json'

const names:Record<string,string>={P:'申请 p',Q:'申请 q',p:'释放 p',q:'释放 q',X:'p 申请失败',Y:'q 申请失败'}

export function ResourceLab({id,code}:{id:string,code:string}){
  const [fixed,setFixed]=useState(false)
  const [selected,select]=useState(0)
  const data=cases[id as keyof typeof cases]
  const {line,trigger,tests}=data
  const patches=[data,...('extra' in data?[data.extra]:[])]
  const {events,result}=tests[selected]
  return <section className="walk flowLab resourceLab" aria-label="资源释放纠错实验">
    <div className="traceTitle"><b>资源释放纠错</b><small>只读示例</small></div>
    <div className="repairTabs">
      {['定位缺陷','验证修复'].map((label,i)=>
        <button key={label} aria-pressed={fixed===(i===1)} onClick={()=>setFixed(i===1)}>{label}</button>)}
    </div>
    <div className={'flowCode'+(fixed?'':' flawed')}>
      {code.split('\n').map((source,i)=>{
        const patch=patches.find(p=>p.line===i+1)
        return <div key={i} className={fixed && patch?'patched':''} aria-current={i+1===line?'step':undefined}>
          <span>{i+1}</span><samp>{fixed && patch?patch.replacement:source}</samp>
        </div>
      })}
    </div>
    {fixed ? <>
      <b>修复后 · 选择执行路径</b>
      <div className="repairInputs">{tests.map(({label},i)=>
        <button key={label} aria-pressed={i===selected} onClick={()=>select(i)}>{label}</button>)}</div>
      <div role="status">
        <ol>{[...events].map((event,i)=><li key={i} className={'XY'.includes(event)?'failed':'pq'.includes(event)?'released':''}>{names[event]}</li>)}</ol>
        <b>返回 {result} · 未释放 0 块</b>
      </div>
      <small>按发生顺序展示动态块的申请与释放。预设路径已用 GCC 核对，切换不计分。</small>
    </> : <div role="status">
      <b>第 {line} 行 · 清理路径检查</b>
      <div>{trigger}。</div>
      <small>只分析缺陷，不运行原代码。</small>
    </div>}
  </section>
}
