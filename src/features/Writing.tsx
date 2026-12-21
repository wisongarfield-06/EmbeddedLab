import {useEffect,useState} from 'react'
import {writingTasks,writingPath,topics,listStart,reverseSteps,fields,fieldScan,stringStart,moveSteps,ratings,type Work} from '../domain/writing'
import {loadWork,saveWork} from '../writingStore'
import {go} from '../navigation'

function ReverseDemo(){
  const [count,choose]=useState(3)
  const [pos,seek]=useState(0)
  const steps=reverseSteps(['A','B','C'].slice(0,count))
  const {done,rest,detached,saved,code,message}=steps[pos]
  const chain=(items:string[])=>[...items,'NULL'].join(' → ')
  return <div className="moveDemo reverseDemo">
    <div className="row"><b>反转单链表</b><span>{pos} / {steps.length-1} 步</span></div>
    <select aria-label="链表场景" value={count} onChange={e=>{choose(+e.target.value);seek(0)}}>
      <option value="3">三个节点</option><option value="1">单节点</option><option value="0">空链表</option>
    </select>
    <pre>{code}</pre>
    <div className="listTrack"><small>已反转 · prev</small><b>{chain(done)}</b></div>
    <div className="listTrack pending"><small>保存的后继 · next</small>
      <b>{saved?chain(detached?rest:rest.slice(1)):rest.length?'本轮尚未保存':'循环结束'}</b></div>
    <div className="listTrack active"><small>当前节点 · cur</small>
      <b>{detached?chain([detached,...done]):chain(rest)}</b></div>
    <div role="status">{message}</div>
    <div className="flowControls">
      <button disabled={!pos} onClick={()=>seek(pos-1)}>上一步</button>
      <button disabled={!pos} onClick={()=>seek(0)}>重置</button>
      <button disabled={pos===steps.length-1} onClick={()=>seek(pos+1)}>下一步</button>
    </div>
  </div>
}

function ScanDemo(){
  const [mode,setMode]=useState(0)
  const [pos,setPos]=useState(0)
  const field=fields[mode]
  const steps=fieldScan(field)
  const {read,length,message}=steps[pos]
  return <div className="moveDemo scanDemo">
    <select aria-label="扫描场景" value={mode} onChange={e=>{setMode(+e.target.value);setPos(0)}}>
      {fields.map((f,i)=><option key={f.label} value={i}>{f.label}</option>)}
    </select>
    <div className="row"><b>可读 {field.cap} 字节</b><b>已计入 {length}</b></div>
    <div className="memoryCells">{field.bytes.map((v,i)=>
      <div key={i} className={i>=field.cap?'outside':i===read?'reading':i<length?'counted':''}>
        <small>[{i}]</small><strong>{v}</strong>
        <small>{i>=field.cap?'范围外':i===read?'当前':i<length?'正文':'未读'}</small>
      </div>)}</div>
    <div role="status">{message}</div>
    <div className="flowControls">
      <button disabled={!pos} onClick={()=>setPos(pos-1)}>上一步</button>
      <button disabled={!pos} onClick={()=>setPos(0)}>重置</button>
      <button disabled={pos===steps.length-1} onClick={()=>setPos(pos+1)}>下一步</button>
    </div>
  </div>
}

function MoveDemo(){
  const [mode,setMode]=useState(0)
  const [pos,setPos]=useState(0)
  const [dst,src,n]=[[1,0,4],[0,1,4],[1,1,3],[3,0,2],[5,5,0]][mode]
  const {cells,read,write}=moveSteps(dst,src,n)[pos]
  return <div className="moveDemo">
    <select aria-label="移动场景" value={mode} onChange={e=>{setMode(+e.target.value);setPos(0)}}>
      {['右移 · 重叠','左移 · 重叠','同址','不重叠','零长度'].map((v,i)=><option key={v} value={i}>{v}</option>)}
    </select>
    <p>源 {src} → 目标 {dst} · {n} 字节</p>
    <div className="memoryCells">{cells.map((v,i)=><div key={i} className={write===i?'writing':read===i?'reading':''}>
      <small>[{i}]</small><strong>{v}</strong></div>)}</div>
    <div role="status">{!n?'无需读写':pos?`第 ${pos} 步 · 读 [${read}]，写 [${write}]`:'初始数组'}</div>
    <div className="flowControls">
      <button disabled={!pos} onClick={()=>setPos(pos-1)}>上一步</button>
      <button onClick={()=>setPos(0)}>重置</button>
      <button disabled={pos===n} onClick={()=>setPos(pos+1)}>下一步</button>
    </div>
  </div>
}

export function Writing({id}:{id:string}){
  const index=writingTasks.findIndex(t=>t.id===id)
  const task=writingTasks[index]
  const topic=topics.find(t=>index>=t.start && index<t.end)!
  const offset=topic.start
  const size=topic.end-offset
  const isString=offset===stringStart
  const isList=offset===listStart
  const [work,setWork]=useState<Work>()
  const [status,tell]=useState('读取中')
  const [level,show]=useState(0)
  useEffect(()=>{let active=true
    loadWork(id).then(r=>{if(active){setWork(r.work);tell(r.status)}})
    return ()=>{active=false}
  },[id])
  function change(patch:Partial<Work>){
    if(!work)return
    const next={...work,...patch}
    setWork(next);tell('保存中')
    saveWork(work,next).then(tell)
  }
  if(!work)return <section>读取中…</section>
  return <><section className="writing">
    <div className="row"><b>{topic.label} · {index-offset+1} / {size}</b><button onClick={()=>go('practice')}>返回客观题</button></div>
    <div className="repairTabs" role="group" aria-label="手写专题">
      {topics.map(t=><button key={t.label} aria-pressed={topic===t} onClick={()=>go(writingPath(t.start))}>{t.label} {t.end-t.start}</button>)}
    </div>
    <select aria-label="手写选题" value={id} onChange={e=>go(writingPath(e.target.selectedIndex+offset))}>
      {writingTasks.slice(offset,offset+size).map((t,i)=><option key={t.id} value={t.id}>{i+1}. {t.title}</option>)}
    </select>
    <h1>{task.title}</h1><p>{task.goal}</p>
    {isList&&<><small>{task.difficulty} · 前置知识为{task.prerequisite}</small>
      <pre>{'typedef struct Node {\n    int value;\n    struct Node *next;\n} Node;'}</pre></>}
    <pre>{task.signature}</pre>
    <small>已包含 &lt;stddef.h&gt;。{isList?'除判环题外，输入均无环。空链用 NULL 表示。节点存活，不分配、不释放，n 为节点数。':'指针有效，容量真实，以字节为单位。'}</small>
    <div className="sample">{task.example}</div>
    <div className="row"><label htmlFor="codeInput">我的实现</label><small role="status">{status}</small></div>
    <textarea id="codeInput" rows={8} spellCheck={false} autoCorrect="off" autoCapitalize="off" maxLength={24000}
      value={work.code} placeholder="在这里写 C 函数，或用纸笔完成…" onChange={e=>change({code:e.target.value,checks:0,rating:''})}/>
    <label><input type="checkbox" checked={work.offline} onChange={e=>change({offline:e.target.checked,rating:''})}/>我已在线下手写</label>
    <div className="row"><b>分级提示</b><small>已查看 {work.hints} / 3</small></div>
    {task.hints.slice(0,level).map((h,i)=><p className="hintText" key={i}>{i+1} · {h}</p>)}
    {level>=2 && index===0 && <MoveDemo/>}
    {level>=2 && isString && index===stringStart && <ScanDemo/>}
    {level>=2 && index===listStart && <ReverseDemo/>}
    {level===3 && <><pre>{task.solution}</pre><p>{task.cost}</p></>}
    <div className="repairTabs">
      {level<3 && <button onClick={()=>{show(level+1);if(work.hints<=level)change({hints:level+1})}}>
        {['查看方向提示','查看边界提示','查看参考实现'][level]}</button>}
      {level>0 && <button onClick={()=>show(0)}>收起提示</button>}
    </div>
    <a href={'https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf#page='+task.page} target="_blank" rel="noreferrer">参考 · C11 N1570 §{task.section} ↗</a>
  </section>
  <aside className="writing">
    <b>边界自测</b>
    <ul>{task.cases.map(v=><li key={v}>{v}</li>)}</ul>
    <details><summary>面试追问</summary><p>{task.question}</p><details><summary>参考思路</summary><p>{task.answer}</p></details></details>
    <h2>自评记录</h2>
    <small>本页不执行你的代码。自评单独保存，不计入客观题准确率。</small>
    {['核对返回值和边界样例',isList?'检查空指针、节点顺序与链接':isString?'检查容量与终止条件':'检查读写范围与重叠约束','能说明时间和空间复杂度'].map((v,i)=><label key={v}>
      <input type="checkbox" checked={!!(work.checks & (1<<i))} onChange={()=>change({checks:work.checks^(1<<i),rating:''})}/>{v}</label>)}
    {!work.code.trim()&&!work.offline && <small>输入代码或确认线下手写后即可自评。</small>}
    <div className="repairTabs">{ratings.map(v=><button key={v} disabled={!work.code.trim()&&!work.offline}
      aria-pressed={work.rating===v} onClick={()=>change({rating:v})}>{v}</button>)}</div>
    <p>{work.rating?'我的自评 · '+work.rating:'尚未自评'}</p>
    <button className="go" onClick={()=>go(writingPath((index+1)%writingTasks.length))}>下一道手写题 →</button>
  </aside></>
}
