import {useEffect,useState} from 'react'
import {dmaTrace,patterns,source,type Pattern,type Width} from '../domain/dma'
import {cLessons} from '../domain/cLessons'
import {go,practicePath} from '../navigation'

const exercises=cLessons.filter(l=>l.q.group==='DMA')
export function DmaLab({origin}:{origin?:string}){
  const initial:Pattern=origin==='c.dma.fill'?'固定源':origin==='c.dma.overwrite'?'固定目标':'双端递增'
  const [pattern,setPattern]=useState<Pattern>(initial)
  const [width,setWidth]=useState<Width>(origin==='c.dma.word'?4:origin==='c.dma.byte'?1:2)
  const [dma,setDma]=useState(true)
  const [i,setI]=useState(0)
  const [playing,play]=useState(false)
  const steps=dmaTrace(width,pattern,dma)
  const s=steps[i]
  const last=!s.remaining
  function seek(n:number){play(false);setI(n)}
  useEffect(()=>{
    if(!playing)return
    if(last){play(false);return}
    const timer=setTimeout(()=>setI(n=>n+1),1800)
    return ()=>clearTimeout(timer)
  },[playing,last,i])
  const title=!i?'准备搬运':s.event==='HT'?'半传输 · HT':s.event==='TC'?'搬运完成 · TC':last?'CPU 复制完成':'第 '+i+' 项写入完成'
  const detail=!i?(dma?'CPU 配置并启动 DMA2，由控制器逐项搬运。':'CPU 循环读取源数据，再逐项写入目标。'):
    '把 '+source[s.read]+' 写入目标格 '+s.write+'。'+(s.event==='HT'?'目标端已收到一半数据。':s.event==='TC'?'四项均已传完。':dma?'DMA 执行本次读写。':'本次由 CPU 读写，不产生 DMA 事件。')
  return <div className="grid scheduler dmaLab"><section>
    <div className="row">
      <div className="segments">{[true,false].map(flag=><button key={String(flag)} aria-pressed={dma===flag}
        onClick={()=>{play(false);setDma(flag)}}>{flag?'DMA':'CPU'}</button>)}</div>
      <select aria-label="传输宽度" value={width} onChange={e=>{play(false);setWidth(Number(e.target.value) as Width)}}>
        <option value={1}>8 位 · 字节</option><option value={2}>16 位 · 半字</option><option value={4}>32 位 · 字</option>
      </select>
    </div>
    <div className="segments">{patterns.map(p=><button key={p} aria-pressed={pattern===p} onClick={()=>{play(false);setPattern(p)}}>{p}</button>)}</div>
    <div className="dispatch">
      <div className="row"><b>已传 {i} / 4 项</b><small>剩余 {s.remaining} 项 · 已传 {s.bytes} B</small></div>
      <div className="dmaProgress">{source.map((_,n)=><i key={n} className={n<i?'done':''}/>)}</div>
      {[source,s.data].map((row,k)=><div key={k}>
        <div className="row"><small>{k?'目标 DST':'源 SRC'}</small><small>{i?'本次':'起始'}偏移 +{k?s.dst:s.src}</small></div>
        <div className="dmaCells">{row.map((v,n)=><div key={n} aria-current={i>0&&n===(k?s.write:s.read)?'step':undefined}>
          <small>[{n}]</small><b>{v??'–'}</b></div>)}</div>
      </div>)}
      <div className="semCode">{s.code}</div>
    </div>
    <div className="irqNote" role="status"><h2>{title}</h2><p>{detail}</p></div>
    <div className="stepControls">
      <button disabled={!i} onClick={()=>seek(i-1)}>上一步</button>
      <button className="go" disabled={last} onClick={()=>seek(i+1)}>下一步</button>
      <button onClick={()=>{if(last)setI(0);play(!playing)}}>{playing?'暂停':last?'重播':'播放'}</button>
      <button onClick={()=>seek(0)}>复位</button>
    </div>
    <p className="bitHelp">切换设置会保留步数，重新推演。偏移相对各自基址，以字节为单位。</p>
    {origin && <button className="principle" onClick={()=>go(practicePath(origin))}>回到对应练习 →</button>}
    <button className="logLink" onClick={()=>go('lab')}>返回实验室</button>
  </section><aside>
    <small>对比实验 · 4 项数据</small><h2>最后写到了哪里？</h2>
    <p className="bitHelp">走到第 4 步，切换固定源和固定目标。传输总量相同，为什么目标区内容不同？</p>
    <div className="listing">{steps.map((f,n)=><div key={n} aria-current={n===i?'step':undefined}>{n}　{f.code} {f.event}</div>)}</div>
    <p className="bitHelp">STM32F407 DMA2 教学模型。两块独立内存，普通模式、等宽、单次传输、PINCOS = 0。每步按一次目标写入结算。简化 FIFO 和总线时序，不模拟寄存器实时读数或中断响应。</p>
    <p className="hint">HT、TC 仅在发生当步标出。步数不代表耗时，不作性能比较。实验不计分。</p>
    <div className="topics"><small>关联练习 · {exercises.length} 题</small>
      {exercises.map((l,j)=><button key={l.id} onClick={()=>go(practicePath(l.id))}><b>{j+1}</b>{l.title}<span>›</span></button>)}</div>
  </aside></div>
}
