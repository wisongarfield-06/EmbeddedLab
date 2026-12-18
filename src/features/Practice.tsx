import { useEffect, useState, useSyncExternalStore } from 'react'
import { q } from '../domain/practice'
import { dispatch, loadRound, snapshot, subscribe } from '../practiceStore'
import { go } from '../navigation'
import { Directory } from './Lessons'

function Explanation({selected,correct}:{selected:string,correct:boolean}) {
  const source=q.sources[0]
  return <div className="analysis">
    <div id="feedback" role="status" className="result">
      <b>{correct?'答对了！':'再看一下变化的位。'}</b>
      {q.options.find(o=>o.id===selected)?.reason}
    </div>
    <h2>逐位看结果</h2>
    <div className="binary" aria-label="只展示低八位，从右数第三格为 bit 2">
      {['00010010','00000100','00010110'].map((row,i)=>
        <div key={row}><span>{['原值','掩码','结果'][i]}</span>
          {Array.from(row,(digit,j)=><b key={j} className={j===5?'target':''}>{digit}</b>)}
          <strong>{['0x12','0x04','0x16'][i]}</strong></div>)}
    </div>
    <p>{q.explanation}</p>
    <details><summary>面试追问 · 重复置位</summary>
      <p>{q.followUp}</p><p>{q.followUpAnswer}</p>
    </details>
    <details><summary>依据与前置知识</summary>
      <p>前置知识 · {q.prerequisites.join('、')}</p>
      <a target="_blank" rel="noreferrer" href={source.url}>{source.title} · {source.version} ↗</a>
      <p>{source.sections} · 核实于 {source.verifiedAt}</p>
    </details>
  </div>
}

export function Practice() {
  const {round,status}=useSyncExternalStore(subscribe,snapshot)
  const [empty,warn]=useState(false)
  useEffect(loadRound,[])
  const {result,selected}=round
  const message = {
    loading:'正在读取练习…', saving:'保存中…', memory:'仅本次有效，无法保存到本机',
    conflict:'另一页面已更新，已载入最新作答',
    saved:result?'作答已保存':selected?'草稿已保存':''
  }[status]
  return <><section className="quiz">
    <div className="row"><label>单选练习 · 第 {round.number} 次</label><small>{q.difficulty} · 位运算</small></div>
    <h1>{q.prompt.split('，')[0]}，<span style={{whiteSpace:'nowrap'}}>{q.prompt.split('，')[1]}</span></h1>
    <code>{q.expression.split(/(\||<<|1u)/).map((part,i)=>part==='1u'?<i key={i}>{part}</i>:
      part==='|'||part==='<<'?<b key={i}>{part}</b>:part)}</code>
    <div className="answers">
      {q.options.map(({id,value})=>{
        const checked = selected===id
        const state = result ? (q.correctIds.includes(id)?'correct':checked?'wrong':'') : checked?'on':''
        return <button key={id} disabled={!!result||status==='loading'} className={'choice '+state}
          aria-pressed={checked} onClick={()=>{dispatch({type:'pick',id});warn(false)}}>
          <span>{id}</span>{value}<em>{({correct:'正确答案',wrong:'选错了',on:'已选','':''})[state]}</em>
        </button>
      })}
      <div className={'save-state '+status} role="status">{message}</div>
      {result ? <Explanation selected={selected} correct={result.correct}/> :
        <div id="feedback" role="status">{empty?'请先选择一个答案。':selected?'已选 '+selected+'，提交前可以改选。':'选择一项，再提交答案。'}</div>}
      <div className="actions">
        <button disabled={status==='loading'} onClick={()=>{dispatch({type:'retry'});warn(false)}}>重新练习</button>
        {result ? <button key="verify" className="go" onClick={()=>go('lab')}>动手验证 →</button>
          : <button key="submit" disabled={status==='loading'} className="go"
            onClick={()=>selected?dispatch({type:'submit',time:Date.now()}):warn(true)}>提交答案 →</button>}
      </div>
    </div>
  </section><Directory/></>
}
