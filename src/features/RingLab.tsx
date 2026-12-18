import {useEffect,useState} from 'react'
import {emptyRing,transfer,used,unread,type Event} from '../domain/ring'
import {cLessons} from '../domain/cLessons'
import {go,practicePath} from '../navigation'

const exercises=cLessons.filter(l=>l.q.group==='环形缓冲区')
const sequence=[...'ABCDEFGH',null,null,'I','J',null,null,null,null,null,null,null,null]
const start:Event={ring:emptyRing(),message:'点「下一步」模拟串口收发，或手动读写。',line:-1}
const demo=sequence.reduce((steps:Event[],byte)=>{
  steps.push(transfer(steps[steps.length-1].ring,byte))
  return steps
},[start])
const lines=['if (next(W) == R) reject();','else { buf[W] = b; W = next(W); }',
  'if (R == W) reject();','else { b = buf[R]; R = next(R); }']

export function RingLab({origin}:{origin?:string}){
  const [index,seek]=useState(0)
  const [manual,setManual]=useState<Event|null>(null)
  const [playing,play]=useState(false)
  const [byte,setByte]=useState('A')
  const {ring,message,line}=manual??demo[index]
  const count=used(ring)
  const last=index===sequence.length
  function jump(i:number){play(false);setManual(null);seek(i)}
  function act(b:string|null){
    play(false)
    const event=transfer(ring,b)
    setManual(event)
    if(b && event.line===1)setByte(String.fromCharCode(65+(b.charCodeAt(0)-64)%26))
  }
  useEffect(()=>{
    if(!playing)return
    if(last){play(false);return}
    const id=setTimeout(()=>seek(i=>i+1),1400)
    return ()=>clearTimeout(id)
  },[playing,index,last])
  return <div className="grid ringLab"><section>
    <div className="row"><label>UART · 接收模拟</label><small>{manual?'手动操作':`第 ${index} / ${sequence.length} 步`}</small></div>
    <div className="orbitBoard">
      <div className="row"><b>读 R · {ring.r}</b><b>写 W · {ring.w}</b></div>
      <div className="orbit" aria-label="顺时针排列的八个槽位">
        {ring.slots.map((value,i)=>{
          const a=Math.PI*i/4
          const read=i===ring.r,write=i===ring.w
          return <div key={i} className={'slot'+(value?' filled':'')+(read?' reader':'')+(write?' writer':'')}
            style={{left:50+39*Math.sin(a)+'%',top:50-39*Math.cos(a)+'%'}}>
            <small>{i}{read?' R':''}{write?' W':''}</small><b>{value??'–'}</b></div>
        })}
        <div className="orbitCore"><small>{count===7?'队满':count?'未读字节':'队空'}</small>
          <b>{count} / 7</b><small>可写 {7-count}</small></div>
      </div>
      <div className="fifo">读出顺序　<output>{unread(ring).join(' ')||'暂无数据'}</output></div>
    </div>
    <p className="ringNote" role="status">{message}</p>
    <div className="stepControls">
      <button disabled={!!manual||!index} onClick={()=>jump(index-1)}>上一步</button>
      <button className="go" disabled={!!manual||last} onClick={()=>jump(index+1)}>下一步</button>
      <button onClick={()=>{if(manual||last)jump(0);play(!playing)}}>{playing?'暂停':manual||last?'重演':'播放'}</button>
      <button onClick={()=>{jump(0);setByte('A')}}>复位</button>
    </div>
    <div className="ringInput">
      <select aria-label="写入字节" value={byte} onChange={e=>{play(false);setByte(e.target.value)}}>
        {[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(c=><option key={c}>{c}</option>)}</select>
      <button onClick={()=>act(byte)}>写入 {byte}</button><button onClick={()=>act(null)}>读出</button>
    </div>
    <p className="bitHelp">手动读写从当前状态接管。重演从空队列开始。</p>
    {origin && <button className="principle" onClick={()=>go(practicePath(origin))}>回到对应练习 →</button>}
    <button className="logLink" onClick={()=>go('lab')}>返回实验室</button>
  </section><aside>
    <small>观察任务 · 顺时针 ↻</small><h2>第八个字节去哪了？</h2>
    <p className="bitHelp">8 槽留一格。W 指向下次写入处，R 指向最早未读字节。先写满，再读两次，观察 W 如何从 7 回到 0。</p>
    <small>收发伪代码 · next(i) = (i + 1) % 8</small>
    <div className="listing">{lines.map((s,i)=><div key={i} aria-current={i===line?'step':undefined}>{s}</div>)}</div>
    <p className="bitHelp">上两行为写，下两行为读。按事件顺序执行，满时拒写，空时拒读。空槽隐藏旧值。未模拟真实中断和并发，不计分。</p>
    <div className="topics"><small>关联练习 · {exercises.length} 题</small>
      {exercises.map((l,i)=><button key={l.id} onClick={()=>go(practicePath(l.id))}><b>{i+1}</b>{l.title}<span>›</span></button>)}</div>
  </aside></div>
}
