import {useState} from 'react'
import {buildCase,files,outcomes,prototype} from '../domain/buildCases'

export function BuildLab(){
  const [mode,setMode]=useState(0)
  const [file,setFile]=useState(2)
  const [guess,setGuess]=useState<string|null>(null)
  const b=buildCase(mode)
  return <div className="walk buildLab">
    <div className="traceTitle"><b>多文件构建实验</b><small>离线推演 · 不计分</small></div>
    <p>先编译 main.c，再单独给 pin.c 设置 MODE，最后链接两个目标文件。</p>
    <div className="segments" role="group" aria-label="宏配置">
      {[0,1,2,3].map(n=><button key={n} aria-pressed={mode===n}
        onClick={()=>{setMode(n);setGuess(null)}}>{n}</button>)}
    </div>
    <div className="sourcePanel">
      <div role="group" aria-label="查看文件">{files.map((f,i)=><button key={f.name} aria-pressed={file===i}
        onClick={()=>setFile(i)}>{f.name}</button>)}</div>
      <pre>{files[file].source}</pre>
      <samp>gcc -DMODE={mode} -c pin.c</samp>
    </div>
    {guess===null?<><p>预测这次构建的结果</p>
      <div className="buildPicks">{outcomes.map(o=><button key={o} onClick={()=>setGuess(o)}>{o}</button>)}</div></>:
      <div role="status">
        <p><b>{guess===b.outcome?'预测正确':'再看流程'} · {b.outcome}</b></p>
        <div className="buildTrace">
          <b>1　预处理后 · 关键行</b>
          <pre>main.c{'\n'}{prototype}{'\n'}return read_pin() != 7;{'\n\n'}pin.c{'\n'}{b.source}</pre>
          <b>2　目标文件 · nm</b>
          <pre>main.o　U read_pin{'\n'}pin.o　 {b.symbol}</pre>
          <small>U 待解析引用 · T 全局代码符号</small>
          <b>3　链接与运行</b><pre>{b.result}</pre>
        </div>
        <p>{b.why}</p><button className="buildRetry" onClick={()=>setGuess(null)}>重新预测</button>
      </div>}
  </div>
}
