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
    <p className="hint"><b>小提示</b>从右向左数，最低位是 bit 0。</p>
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
    <small>位实验　/　8 BIT</small><h1>拨动掩码，观察按位或</h1>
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

// Keep the accepted example separate from any future graded content.
export function Practice() {
  const [selection,select] = useState(-1)
  const [submitted,submit] = useState(false)
  const [empty,warn] = useState(false)
  const feedback = ['0x14 清掉了原本为 1 的 bit 1。按位或会保留它。','答对了！你点亮了 bit 2，也保留了原来的 1。','0x12 的 bit 2 仍为 0，需要把它置 1。']
  return <><section className="quiz">
    <div className="row"><label>单选练习</label><small>入门 · 位运算</small></div>
    <h1>把 0x12 的 bit 2 置为 1，<span style={{whiteSpace:'nowrap'}}>结果是多少？</span></h1>
    <code>0x12 <b>|</b> (<i>1u</i> <b>&lt;&lt;</b> 2)</code>
    <div className="answers">
      {['0x14','0x16','0x12'].map((answer,i)=>{
        const checked = selection===i
        const state = submitted ? (i===1?'correct':checked?'wrong':'') : checked?'on':''
        return <button key={answer} disabled={submitted} className={'choice '+state} aria-pressed={checked}
          onClick={()=>{select(i);warn(false)}}>
          <span>{'ABC'[i]}</span>{answer}<em>{({correct:'正确答案',wrong:'选错了',on:'已选','':''})[state]}</em>
        </button>
      })}
      <div id="feedback" role="status" className={submitted?'result':''}>
        {submitted ? feedback[selection]+' 1 左移两位得到 0x04，所以 0x12 | 0x04 = 0x16。'
          : empty?'请先选择一个答案。':selection<0?'选择一项，再提交答案。':'已选 '+'ABC'[selection]+'，提交前可以改选。'}
      </div>
      <div className="actions">
        <button onClick={()=>{select(-1);submit(false);warn(false)}}>重新练习</button>
        {submitted ? <button key="verify" className="go" onClick={()=>go('lab')}>动手验证 →</button>
          : <button key="submit" className="go" onClick={()=>selection<0?warn(true):submit(true)}>提交答案 →</button>}
      </div>
    </div>
  </section><Directory/></>
}
