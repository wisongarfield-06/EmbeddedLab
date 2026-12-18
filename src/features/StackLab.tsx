import {useEffect,useState} from 'react'
import {callTrace} from '../domain/stack'
import {questions} from '../domain/practice'
import {go,practicePath} from '../navigation'

const exercises=questions.filter(q=>q.group==='栈与函数调用')

export function StackLab({origin}:{origin?:string}){
  const source=exercises.find(q=>q.id===origin)
  const [recursive,setRecursive]=useState(origin?.startsWith('c.call.rec')??false)
  const [input,setInput]=useState(3)
  const [index,setIndex]=useState(0)
  const [playing,play]=useState(false)
  const {code,steps}=callTrace(recursive,input)
  const step=steps[index]
  const last=steps.length-1
  function seek(i:number){play(false);setIndex(i)}
  useEffect(()=>{
    if(!playing) return
    if(index===last){play(false);return}
    const id=setTimeout(()=>setIndex(i=>i+1),1800)
    return ()=>clearTimeout(id)
  },[playing,index,last])
  return <div className="grid stackLab">
    <section>
      <div className="stackSetup">
        <div className="segments">{['嵌套调用','递归求和'].map((name,i)=>
          <button key={name} aria-pressed={recursive===!!i} onClick={()=>{seek(0);setRecursive(!!i)}}>{name}</button>)}</div>
        <select aria-label="输入 a" value={input} onChange={e=>{seek(0);setInput(Number(e.target.value))}}>
          {[1,2,3].map(n=><option value={n} key={n}>a = {n}</option>)}
        </select>
      </div>
      <div className="callBoard">
        <div className="row"><b>调用栈 · {step.frames.length} 层</b><small>第 {index+1} / {steps.length} 步</small></div>
        <div className="frames">
          {step.frames.map(({fn,locals},i)=><div className="frame" key={step.frames.length-i}>
            <span>{i?'等待':'当前'}</span><b>{fn}()</b><code>{locals}</code></div>)}
          {!step.frames.length && <p>调用栈已清空</p>}
        </div>
      </div>
      <p className="stepNote" aria-live="polite"><b>{step.action}</b>　{step.note}</p>
      <div className="stepControls">
        <button disabled={!index} onClick={()=>seek(index-1)}>上一步</button>
        <button className="go" disabled={index===last} onClick={()=>seek(index+1)}>下一步</button>
        <button onClick={()=>{if(index===last)setIndex(0);play(!playing)}}>{playing?'暂停':index===last?'重播':'播放'}</button>
        <button onClick={()=>{seek(0);setInput(3)}}>复位</button>
      </div>
      <div className="listing">{code.map((s,i)=><div key={i} aria-current={step.line===i?'step':undefined}>{s}</div>)}</div>
      <p className="modelNote">按 C 语义展示调用关系和已赋值的变量。图中顺序不代表实际内存地址或栈增长方向。</p>
      {source && <button className="principle" onClick={()=>go(practicePath(source.id))}>返回原题 →</button>}
    </section>
    <aside><small>实验任务</small><h2>{recursive?'每层的 n 相同吗？':'返回值去了哪里？'}</h2>
      <p>{recursive?'把 a 设为 3，走到 sum(1)。观察每层的 n，再追踪 rest 如何从 1 变到 3。':'进入 inc 后，留意等待中的 calc。试着预测 inc 返回后，哪个变量会消失，哪个变量会得到新值。'}</p>
      <div className="hint"><b>再试一次</b>切换输入 a，比较最大层数和最终的 out。实验不计入答题统计。</div>
      <div className="topics"><small>配套练习 · {exercises.length} 题</small>
        {exercises.map((q,i)=><button key={q.id} onClick={()=>go(practicePath(q.id))}>
          <b>{i+1}</b>{q.prerequisites[0]}<span>›</span></button>)}</div>
    </aside>
  </div>
}
