import {useState,useEffect} from 'react'
import {modes,trace,values} from '../domain/pointer'
import {questions} from '../domain/practice'
import {go,practicePath} from '../navigation'

const exercises=questions.filter(q=>q.group==='指针与数组')

export function PointerLab({origin}:{origin?:string}){
  const source=exercises.find(q=>q.id===origin)
  const [mode,setMode]=useState(origin==='c.ptr.value'?1:['c.ptr.end','c.ptr.range','c.ptr.last','c.ptr.beyond'].includes(origin??'')?2:0)
  const [start,setStart]=useState(1)
  const [index,setIndex]=useState(0)
  const [playing,play]=useState(false)
  const steps=trace(mode,start)
  const step=steps[index]
  const last=steps.length-1
  const end=step.value===null
  function seek(i:number){play(false);setIndex(i)}
  useEffect(()=>{
    if(!playing) return
    if(index===last){play(false);return}
    const timer=setTimeout(()=>setIndex(i=>i+1),1800)
    return ()=>clearTimeout(timer)
  },[index,last,playing])
  return <div className="grid pointer">
    <section>
      <div className="row"><label>指针与数组</label><small>第 {index+1} / {steps.length} 步</small></div>
      <div className="segments">{modes.map((name,i)=><button key={name} aria-pressed={mode===i}
        onClick={()=>{seek(0);setMode(i)}}>{name}</button>)}</div>
      <div className="memoryMap">
        <div className="row"><b>int a[4]</b><small>点数值切换起点</small></div>
        <div className="cells">{[...step.a,null].map((value,i)=>{
          const here=i===step.p
          const props={className:here?'here':'','aria-current':here?'location' as const:undefined}
          const cell=<><span>{here?'p ↓':i===start?'起点':''}</span>
            <b>{value??'∅'}</b><span>{value===null?'尾后':'a['+i+']'}</span></>
          return value===null?<div key={i} {...props}>{cell}</div>:
            <button key={i} {...props} aria-label={'起点 '+i} aria-pressed={start===i}
              onClick={()=>{seek(0);setStart(i)}}>{cell}</button>
        })}</div>
        <div className="vars" aria-live="polite">
          <span>p − a<b>{step.p}</b></span><span>*p<b>{end?'不可读':step.value}</b></span><span>x<b>{step.x??'—'}</b></span>
        </div>
      </div>
      <div className="listing"><div>int a[] = {'{'+values.join(', ')+'}'};</div>
        {steps.map((s,i)=><div key={i} aria-current={index===i?'step':undefined}>{s.code}</div>)}</div>
      <p aria-live="polite" className="pointerNote">{step.note}</p>
      <div className="stepControls">
        <button disabled={!index} onClick={()=>seek(index-1)}>上一步</button>
        <button className="go" disabled={index===last} onClick={()=>seek(index+1)}>下一步</button>
        <button onClick={()=>{if(index===last)setIndex(0);play(!playing)}}>{playing?'暂停':index===last?'重播':'播放'}</button>
        <button onClick={()=>{seek(0);setStart(1)}}>复位</button>
      </div>
      {source && <button className="principle" onClick={()=>go(practicePath(source.id))}>返回原题 →</button>}
    </section>
    <aside><small>实验任务</small><h2>谁发生了变化？</h2>
      <p>从下标 1 开始，分别运行「移动指针」和「修改元素」。第二步的 x 都是 6，观察 p 和数组有何不同。</p>
      <p className="hint"><b>挑战一下</b>点最后一格，再移动指针。为什么第三步不会读取数组？</p>
      <button className="principle" onClick={()=>go('lab')}>切换到位实验 →</button>
      <div className="topics"><small>配套练习 · {exercises.length} 题</small>
        {exercises.map((q,i)=><button key={q.id} onClick={()=>go(practicePath(q.id))}>
          <b>{i+1}</b>{q.prerequisites[0]}<span>›</span></button>)}</div>
    </aside>
  </div>
}
