import { Stats } from './Stats'
import { PrincipleLink } from './BitLesson'
import { useEffect,useState } from 'react'
import { type Question,type Attempt,questionKey,questions } from '../domain/practice'
import { summarize,starKey,masteryKey,attemptKey,roundOf } from '../domain/review'
import { setMark,useMarks } from '../marks'
import { practiceStore,readAttempts } from '../practiceStore'
import { go,practicePath,type Route } from '../navigation'

const tabs=[
  ['review','错题本','答错的题会自动收录到这里。'],
  ['history','历史','提交一次答案，就能在这里回看。'],
  ['favorites','收藏','点题目旁的星星，把想再看的题留在这里。'],
  ['mastered','已掌握','在错题本标记掌握后，题目会移到这里。']
] as const
const date=(time:number)=>new Date(time).toLocaleString('zh-CN',{hour12:false})
const labels=(q:Question,ids:string[])=>q.options.filter(o=>ids.includes(o.id)).map(o=>o.id+' · '+o.value).join('、')

export function Star({q}:{q:Question}){
  const {mode,marks}=useMarks()
  const key=starKey(q)
  const saved=!!marks[key]
  return <button className="star" aria-label={saved?'取消收藏':'收藏本题'} aria-pressed={saved}
    title={saved?'取消收藏':'收藏本题'} disabled={mode==='loading'||mode==='saving'}
    onClick={()=>setMark(key,saved?'':'1')}>{saved?'★':'☆'}</button>
}

function History({attempt:a}:{attempt:Attempt}){
  const q=questions.find(item=>questionKey(item)===attemptKey(a))
  const round=roundOf(a)
  return <article>
    <div className="row">
      <span className={a.correct?'pass':'miss'}>{a.correct?'答对':'答错'} · {round===1?'首次作答':'重练 '+(round-1)}</span>
      <small>{date(a.time)}</small>
    </div>
    <h2>{q?.prompt??a.questionId+' · 旧版 v'+a.version}</h2>
    <p>当时选择　{q?labels(q,a.selectedIds):a.selectedIds.join('、')}</p>
    {q && <details><summary>查看正确答案与解析</summary>
      <code>{q.expression}</code>
      <p>正确答案　{labels(q,q.correctIds)}</p><p>{q.explanation}</p>
      <button onClick={()=>go(practicePath(q.id))}>打开原题 →</button>
    </details>}
  </article>
}

export function Review({route}:{route:Route}){
  const [data,setData]=useState<Awaited<ReturnType<typeof readAttempts>>>()
  const {marks,mode}=useMarks()
  const [now,tick]=useState(Date.now)
  const [busy,setBusy]=useState(false)
  useEffect(()=>{
    let live=true
    const update=()=>readAttempts().then(d=>{if(live)setData(d)})
    update()
    window.addEventListener('focus',update)
    const timer=setInterval(()=>tick(Date.now()),30000)
    return ()=>{live=false;window.removeEventListener('focus',update);clearInterval(timer)}
  },[route])
  if(!data||mode==='loading') return <section>正在读取本机记录…</section>
  if(route==="stats") return <Stats records={data.records} marks={marks} limited={data.limited||mode==="memory"}/>
  const attempts=[...data.records].sort((a,b)=>b.time-a.time)
  const rows=summarize(attempts,marks)
  const pending=rows.filter(x=>x.due!==null).sort((a,b)=>a.due!-b.due!)
  const mastered=rows.filter(x=>x.mastered)
  const favorites=rows.filter(x=>x.starred)
  const counts=[pending.length,attempts.length,favorites.length,mastered.length]
  const index=tabs.findIndex(t=>t[0]===route)
  const items=route==='favorites'?favorites:route==='mastered'?mastered:pending
  const due=pending.filter(x=>x.due!<=now).length
  async function retry(q:Question){
    setBusy(true)
    const origin=location.hash
    try {
      await practiceStore(q).reviewAgain()
      if(location.hash===origin) go(practicePath(q.id))
    } finally {setBusy(false)}
  }
  return <div className="review">
    <div className="reviewTabs">{tabs.map(([path,label],i)=>
      <button key={path} aria-pressed={path===route} onClick={()=>go(path)}>{label} <b>{counts[i]}</b></button>)}</div>
    {(data.limited||mode==='memory') && <p className="notice">本机存储受限，记录可能不完整，新增内容可能只在本次有效。</p>}
    <div className="grid">
      <section>
        <h1>{tabs[index][1]}</h1>
        {!counts[index] ? <div className="blank"><p>{tabs[index][2]}</p>
          <button className="go" onClick={()=>go('practice')}>去随手练 →</button></div>
        : route==='history'?attempts.map(a=><History key={a.id} attempt={a}/>):
        items.map(({q,latest,lastMiss,mastered,wrong,due})=>
          <article key={q.id}>
            <div className="row"><small>{q.group} · {q.difficulty}</small><Star q={q}/></div>
            <h2>{q.prompt}</h2>
            <code>{q.expression}</code>
            {lastMiss && <p>答错时选择　{labels(q,lastMiss.selectedIds)}</p>}
            {lastMiss && q.type==='multi' && <p className="missDetail">
              {q.correctIds.filter(id=>!lastMiss.selectedIds.includes(id)).map(id=>'漏选 '+id+'　')}
              {lastMiss.selectedIds.filter(id=>!q.correctIds.includes(id)).map(id=>'错选 '+id+'　')}
            </p>}
            <div className="tags">
              {wrong>0 && <span className="miss">错过 {wrong} 次</span>}
              {latest?.correct && <span className="pass">最近答对</span>}
              {mastered && <span className="pass">已掌握</span>}
              {due!==null && <small>{due<=now?'现在可复习':'下次复习 · '+date(due)}</small>}
            </div>
            <PrincipleLink id={q.id}/>
            <div className="reviewActions">
              {lastMiss && <button disabled={mode==='saving'}
                onClick={()=>setMark(masteryKey(q),mastered?'':lastMiss.id)}>{mastered?'移回错题本':'标记已掌握'}</button>}
              <button className="go" disabled={busy} onClick={()=>retry(q)}>{latest?'重新练习':'去练习'} →</button>
            </div>
          </article>)}
      </section>
      <aside><small>本机复习计划</small><h2>现在可复习 {due} 题</h2>
        <p>答错后可以立即重练。答对后，隔 24 小时再复习。</p>
        <p>标记已掌握后暂停复习。再答错时，题目会自动回到错题本。</p>
        <div className="hint"><b>累计提交 {attempts.length} 次</b>首答和重练分别记录。收藏与掌握标记不计入答题次数。</div>
      </aside>
    </div>
  </div>
}
