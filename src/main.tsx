import { Writing } from './features/Writing'
import { writingTasks } from './domain/writing'
import { DmaLab } from './features/DmaLab'
import { DeadlockLab } from './features/DeadlockLab'
import { SemaphoreLab } from './features/SemaphoreLab'
import { MutexLab } from './features/MutexLab'
import { ScheduleLab } from './features/ScheduleLab'
import { IrqLab } from './features/IrqLab'
import { RingLab } from './features/RingLab'
import { StackLab } from './features/StackLab'
import { PointerLab } from './features/PointerLab'
import { questions } from './domain/practice'
import { BackupPage } from './features/BackupPage'
import { useEffect, useState, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { Review } from './features/Review'
import { Practice } from './features/Practice'
import { BitLab } from './features/BitLab'
import { Learn } from './features/Lessons'
import { go, readRoute, type Route } from './navigation'
import { accessTheme, defaultTheme, openPreferences, themes } from './preferences'
import robot from './robot.svg'
import './style.css'

const pages = [
  ['practice','随手练',`客观题 ${questions.length} · 手写 ${writingTasks.length}`,'每天练一点 C','先想一想，再看解析。','M13 2L4 14H11L10 22L20 9H13Z'],
  ['learn/1','学习路线','学习路线 / C 语言','读懂每一步','从位操作到指针与内存。','M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20'],
  ['review','复习','学习记录 / 复习','回顾与重练','把没弄懂的题，再试一次。','M3 12a9 9 0 1 1 3 7M3 5v7h7M12 7v5l4 2'],
  ['stats','统计','学习记录 / 本机','学习足迹','看看哪些知识还值得再练。','M4 20V12M12 20V4M20 20V9'],
  ['lab','实验室','位实验 / 8 BIT','动手拆解每一位','调整原值与掩码，逐位观察。','M9 3H15M10 3V10L4 19Q3 21 6 21H18Q21 21 20 19L14 10V3M8 14H16']
] as const

function ThemePicker() {
  const [theme,setTheme] = useState(defaultTheme)
  const [failed,setFailed] = useState(false)
  const db = useRef<IDBDatabase | null>(null)
  const changed = useRef(false)
  const pending = useRef(defaultTheme)

  useEffect(()=>{
    let closed = false
    openPreferences().then(async connection=>{
      if (closed) return connection.close()
      db.current = connection
      if (changed.current) await accessTheme(connection,pending.current)
      else {
        const saved = await accessTheme(connection)
        if (!closed && !changed.current) setTheme(saved)
      }
    }).catch(()=>setFailed(true))
    return ()=>{closed=true; db.current?.close()}
  },[])
  useEffect(()=>{document.body.dataset.theme=String(theme)},[theme])

  function cycle() {
    const next = theme%themes.length+1
    changed.current = true
    pending.current = next
    setTheme(next)
    if(db.current) accessTheme(db.current,next).catch(()=>setFailed(true))
  }
  return <>
    <button id="theme" onClick={cycle} title="切换背景" aria-live="polite">
      {'①②③④'[theme-1]} {themes[theme-1]} ↻
    </button>
    {failed && <span className="notice" role="status">无法保存背景偏好，本次仍可切换。</span>}
  </>
}

function App() {
  const [route,setRoute] = useState<Route>(readRoute)
  const dma=route.startsWith('dma')
  const deadlock=route.startsWith('deadlock')
  const semaphore=route.startsWith('semaphore')
  const mutex=route.startsWith('mutex')
  const scheduler=route.startsWith('schedule')
  const irq=route.startsWith('irq')
  const ring=route.startsWith('ring')
  const stack=route.startsWith('stack')
  const pointer=route.startsWith('pointer')
  const active = route.startsWith('practice')?0:(dma||deadlock||semaphore||mutex||scheduler||irq||ring||stack||pointer||route.startsWith('lab'))?4:(route==='stats'||route==='backup')?3:route.startsWith('learn/')?1:2
  const [,title,tag,heading,sub] = dma ? ['dma','DMA 实验','STM32F407 / DMA2','数据搬到哪了？','追踪地址、计数与事件。'] : deadlock ? ['deadlock','死锁实验','FreeRTOS / DEADLOCK','为什么都在等？','观察加锁顺序与循环等待。'] : semaphore ? ['semaphore','信号量','FreeRTOS / SEMAPHORE','通知存得下吗？','对比二值和计数信号量。'] : mutex ? ['mutex','互斥锁','FreeRTOS / MUTEX','谁占着串口？','对比优先级反转与继承。'] : scheduler ? ['schedule','任务调度','FreeRTOS / 单核','谁拿到 CPU？','观察阻塞、唤醒与抢占。'] : irq ? ['irq','中断实验','CORTEX-M4 / NVIC','谁先执行？','观察中断抢占与恢复。'] : ring ? ['ring','环形缓冲区','UART / FIFO','环形缓冲区','跟着字节，绕一圈。'] : stack
    ? ['stack','调用栈实验','C 语言 / 交互实验','跟踪函数调用','看参数传入，追踪返回值。']
    : pointer ? ['pointer','指针实验','C 语言 / 交互实验','跟着指针走','观察位置和数值的变化。']
    : pages[active]
  const currentPractice = useRef<Route>('practice')
  useEffect(()=>{
    if(active===0) currentPractice.current=route
  },[route,active])
  useEffect(()=>{
    const onChange=()=>setRoute(readRoute())
    window.addEventListener('hashchange',onChange)
    return ()=>window.removeEventListener('hashchange',onChange)
  },[])
  useEffect(()=>{
    document.title='EmbeddedLab · '+title
    window.scrollTo(0,0)
    document.querySelector('main')?.focus({preventScroll:true})
  },[route])
  return <>
    <header>
      <div className="brand"><strong><i>&gt;_</i> EmbeddedLab</strong><ThemePicker/></div>
      <nav aria-label="主导航">{pages.map(([path,name,,,,icon],i)=>
        <button key={path} aria-pressed={active===i} onClick={()=>go(i===0?currentPractice.current:path)}>
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none"
            strokeLinejoin="round" strokeLinecap="round" strokeWidth="2"><path d={icon}/></svg>{name}
        </button>)}</nav>
    </header>
    <main tabIndex={-1}>
      <div className="intro"><div><span className="stamp">{tag}</span><b>{heading}</b><p>{sub}</p></div>
      <img className="art" src={robot} alt=""/></div>
      {dma ? <DmaLab key={route} origin={route.split('/')[1]}/> : deadlock ? <DeadlockLab key={route} origin={route.split('/')[1]}/> : semaphore ? <SemaphoreLab key={route} origin={route.split('/')[1]}/> : mutex ? <MutexLab key={route} origin={route.split('/')[1]}/> : scheduler ? <ScheduleLab key={route} origin={route.split('/')[1]}/> : irq ? <IrqLab key={route} origin={route.split('/')[1]}/> : ring ? <RingLab key={route} origin={route.split('/')[1]}/> : stack ? <StackLab key={route} origin={route.split('/')[1]}/>
        : pointer ? <PointerLab key={route} origin={route.split('/')[1]}/>
        : route==='backup' ? <BackupPage/>
        : active===2||active===3 ? <Review route={route}/>
        : <div className="grid">
          {route.startsWith("practice/write/") ? <Writing key={route} id={route.split("/")[2]}/> : active===0 ? <Practice route={route}/> : active===1 ? <Learn route={route}/> : <BitLab key={route} origin={route.split('/')[1]}/>}
        </div>}
    </main>
    <footer>点击顶部 ↻ 切换背景 · 作答记录仅存本机</footer>
  </>
}

createRoot(document.getElementById('root')!).render(<App/>)
