import { allLessons } from '../domain/cLessons'
import { useState } from 'react'
import { bitLessons, combine, type BitLesson } from '../domain/bitLessons'
import { go, bitPath, practicePath } from '../navigation'

export function PrincipleLink({id}:{id:string}) {
  const lesson=allLessons.find(item=>item.id===id)
  return lesson ? <button className="principle" onClick={()=>go(lesson.path)}>
    查看原理 · {lesson.title} ↗
  </button> : null
}

export function TopicList({active}:{active?:BitLesson}) {
  return <div className="topics">
    <small>按操作学 · {bitLessons.length} 道关联练习</small>
    {bitLessons.map(item=><button key={item.id} aria-current={active===item?'page':undefined}
      onClick={()=>go(item.path)}><b>{item.op}</b>{item.title}<span>›</span></button>)}
  </div>
}

const hex=(x:number)=>'0x'+x.toString(16).toUpperCase().padStart(2,'0')
export function BitPage({lesson}:{lesson:BitLesson}) {
  const {input,mask,op,q}=lesson
  const source=q.sources[0]
  const [bit,select]=useState(Math.floor(Math.log2(mask||1)))
  const clear=op==='&~'
  const effective=clear?255^mask:mask
  const output=combine(input,mask,op)
  const digit=(value:number)=>(value>>bit)&1
  return <><section className="bitPage">
    <div className="row"><label>C · 位运算</label><small>低 8 位</small></div>
    <h1>{lesson.title}</h1><p>{lesson.rule}</p>
    {clear && <p>原掩码为 {hex(mask)}，下图 ~M 显示取反后的低八位。</p>}
    <div className="trace">
      <div className="traceTitle"><b>逐位拆解</b><small>点位号查看计算</small></div>
      <div className="positions">{Array.from({length:8},(_,i)=>7-i).map(n=>
        <button key={n} aria-pressed={bit===n} onClick={()=>select(n)}>bit {n}</button>)}</div>
      <div className="binary">
        {[input,effective,output].map((value,i)=><div key={i}>
          <span>{['原值',clear?'~M':op+' 掩码','结果'][i]}</span>
          {Array.from({length:8},(_,j)=><b key={j} className={bit===7-j?'target':''}>{(value>>(7-j))&1}</b>)}
          <strong>{hex(value)}</strong>
        </div>)}
      </div>
      <div className="calculation" aria-live="polite">bit {bit}　{digit(input)} {clear?'&':op} {digit(effective)} = {digit(output)}
        <b>{digit(input)===digit(output)?'保持不变':digit(output)?'变为 1':'变为 0'}</b></div>
    </div>
    <button className="go" onClick={()=>go(practicePath(q.id))}>回到对应练习 →</button>
    <button className="bitLink" onClick={()=>go(bitPath(q.id))}>进入位实验 →</button>
    <p>示例中的变量均为 unsigned。</p><code>{lesson.example}</code>
    <p className="hint"><b>容易弄错的地方</b>{lesson.tip}</p>
    <a target="_blank" rel="noreferrer" href={source.url}>{source.version} · {source.sections} ↗</a>
  </section><aside><TopicList active={lesson}/>
    <p className="hint"><b>关联练习</b>{q.prompt}</p>
    <button className="principle" onClick={()=>go('learn/1')}>从二进制基础开始 →</button>
  </aside></>
}
