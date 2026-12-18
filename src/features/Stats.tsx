import {questions,type Attempt} from '../domain/practice'
import {type Marks} from '../domain/review'
import {statistics} from '../domain/stats'
import {go,practicePath} from '../navigation'

const percent=(rate:number|null)=>rate===null?'—':Math.round(rate*100)+'%'

export function Stats({records,marks,limited}:{records:Attempt[],marks:Marks,limited:boolean}){
  const {count,correct,rate,topics,covered,archived,focus,next}=statistics(records,marks)
  const target=focus?.missed[0].q ?? next
  return <div className="stats">
    {limited && <p className="notice">存储受限，统计可能不完整。本次作答可能只在当前页面有效。</p>}
    <div className="grid">
      <section>
        <div className="row"><h1>学习概览</h1><button className="logLink" onClick={()=>go('history')}>作答历史 ›</button></div>
        <button className="backupLink" onClick={()=>go('backup')}>备份与恢复 <span>本机 JSON　›</span></button>
        <div className="totals">
          <div className="ring" style={{background:`conic-gradient(#3461eb ${(rate??0)*100}%,#dbe4ff 0)`}}>
            <div><b>{percent(rate)}</b>正确率</div>
          </div>
          <dl>
            <div><dt>累计提交</dt><dd>{count} 次</dd></div>
            <div><dt>答对</dt><dd>{correct} 次</dd></div>
            <div><dt>练过的题</dt><dd>{covered} / {questions.length}</dd></div>
          </dl>
        </div>
        {!count && <div className="startStats"><p>提交第一份答案后，这里会显示正确率和各专题表现。</p>
          <button className="go" onClick={()=>go('practice')}>开始练习 →</button></div>}
        <div className="row"><h2>专题表现</h2><small>答对次数 / 提交次数</small></div>
        {topics.map(t=><div className="topicScore" key={t.group}>
          <div className="row"><b>{t.group}</b>
            {t.count?<span>{t.correct} / {t.count} <strong>{percent(t.rate)}</strong></span>:<small>未练习</small>}
          </div>
          <div className="track"><div style={{width:(t.rate??0)*100+'%'}}/></div>
          <small>已练 {t.covered} / {t.size} 题{t.missed.length>0 && <em> · {t.missed.length} 题待巩固</em>}</small>
        </div>)}
      </section>
      <aside>
        {count>0 && <div className="suggest">
          <small>{focus?'优先巩固':next?'继续探索':'已练完整个题库'}</small>
          <h2>{target?.group??'回顾作答历史'}</h2>
          {focus && <p>这个专题有 {focus.missed.length} 道题最近一次答错，尚未标记掌握。先看看最近错的这道题。</p>}
          {target && <p className="hint">{target.prompt}</p>}
          <button className="go" onClick={()=>go(target?practicePath(target.id):'history')}>
            {focus?'查看错题':next?'练一道新题':'查看历史'} →</button>
        </div>}
        <h2>统计说明</h2>
        <p>正确率按答对次数除以提交次数计算。每次重练提交都计入，练过的题按当前题库去重。</p>
        <p>草稿、收藏、浏览知识页和标记掌握都不改变正确率。</p>
        <p>优先巩固从仍有错题的专题中选取正确率最低的一组。样本较少时，仅供参考。</p>
        {archived>0 && <p>包含 {archived} 次旧版作答，仅计入累计数据。</p>}
      </aside>
    </div>
  </div>
}
