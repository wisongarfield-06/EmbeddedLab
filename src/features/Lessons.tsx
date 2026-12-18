import { cLessons } from '../domain/cLessons'
import { CDirectory, CPage } from './CLesson'
import { bitLessons } from '../domain/bitLessons'
import { BitPage, TopicList } from './BitLesson'
import { useState } from 'react'
import { go, type Route } from '../navigation'

const lessons = [
  ['读懂二进制','0x12 写成八位二进制是 0001 0010。每四位对应一个十六进制数字。'],
  ['找到 bit 2','从右往左，最低位编号为 0。右数第三格就是 bit 2。'],
  ['用掩码置位','把 1 左移两位得到 0000 0100。按位或能把目标位置 1，其他位保持原值。']
]
const chapters: Route[] = ['learn/1','learn/2','learn/3']
const hex = (v: number) => '0x' + v.toString(16).toUpperCase().padStart(2,'0')

export function Directory({ active }: { active?: number }) {
  return <aside>
    <small>学习路线 · 3 小节</small><h2>位操作入门</h2>
    {lessons.map(([title], i) => <button key={title} onClick={() => go(chapters[i])}
      className={active===i ? 'item on' : 'item'} aria-current={active===i ? 'step' : undefined}>
      <b>0{i+1}</b>{title}
    </button>)}
    <TopicList/><CDirectory/><p className="hint"><b>小提示</b>从右向左数，最低位是 bit 0。</p>
  </aside>
}

function Bits({ value, toggle }: { value:number, toggle?:(bit:number)=>void }) {
  return <div className="bits">{Array.from({length:8}, (_, i) => {
    const bit = 7-i
    const digit = (value >> bit) & 1
    const props = { 'data-bit':'bit '+bit, className:digit ? 'lit' : '' }
    return toggle
      ? <button {...props} key={bit} aria-label={'bit '+bit} aria-pressed={!!digit} onClick={()=>toggle(bit)}>{digit}</button>
      : <span {...props} key={bit}>{digit}</span>
  })}</div>
}

export function Learn({ route }: { route:Route }) {
  const guide=cLessons.find(item=>item.path===route)
  if(guide) return <CPage key={guide.id} lesson={guide}/>
  const topic=bitLessons.find(item=>item.path===route)
  if(topic) return <BitPage key={topic.id} lesson={topic}/>
  const i = chapters.indexOf(route)
  return <><section>
    <small>学习路线　/　0{i+1}</small><h1>{lessons[i][0]}</h1>
    <Bits value={18}/><p>{lessons[i][1]}</p>
    <button className="go" onClick={()=>go('practice')}>做一道练习 →</button>
  </section><Directory active={i}/></>
}

export function Lab() {
  const [mask,setMask] = useState(4)
  return <><section>
    <div className="row"><button className="logLink" onClick={()=>go('stack')}>调用栈实验 →</button><button className="logLink" onClick={()=>go('pointer')}>指针实验 →</button></div><h1>拨动掩码，观察按位或</h1>
    <small>输入 X · 0x12</small><Bits value={18}/>
    <small>掩码 M · 点击切换</small><Bits value={mask} toggle={bit=>setMask(m=>m^(1<<bit))}/>
    <small>输出 X | M</small><Bits value={18|mask}/>
  </section><aside>
    <h2>实时结果</h2><output>0x12 | {hex(mask)} = {hex(18|mask)}</output>
    <p>本次新增 {((mask & ~18).toString(2).match(/1/g) || []).length} 个 1。输入中已有的 1 会保留。</p>
    <p>试着关掉 bit 2，再打开 bit 0。观察原来的 1 是否改变。</p>
    <div className="actions"><button onClick={()=>setMask(4)}>复位</button>
    <button className="go" onClick={()=>go('practice')}>回到练习 →</button></div>
  </aside></>
}
