import {useRef,useState} from 'react'
import {useMarks} from '../marks'
import {fingerprint,maxBytes,plan,validate,type Backup} from '../domain/backup'
import {readBackup} from '../backupStore'
import {go} from '../navigation'

type Preview={file:Backup,expected:string,changes:ReturnType<typeof plan>}
export function BackupPage(){
  const {marks,mode}=useMarks()
  const input=useRef<HTMLInputElement>(null)
  const [preview,show]=useState<Preview>()
  const [busy,setBusy]=useState(false)
  const [message,tell]=useState('')
  const disabled=busy||mode!=='ready'
  async function run(action:()=>Promise<void>){
    if(disabled) return
    setBusy(true);tell('')
    try { await action() }
    catch(e){show(undefined);tell(e instanceof SyntaxError?'无法解析 JSON，请选择完整的备份文件。':e instanceof Error?e.message:'无法读取本机数据。')}
    finally {setBusy(false)}
  }
  function download(){
    show(undefined)
    return run(async()=>{
      const file=await readBackup(marks)
      const blob=new Blob([JSON.stringify(file)],{type:'application/json'})
      if(blob.size>maxBytes) throw Error('备份超过当前 10 MB 限制。')
      const a=document.createElement('a')
      a.href=URL.createObjectURL(blob)
      a.download='EmbeddedLab-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json'
      document.body.append(a);a.click();a.remove()
      setTimeout(()=>URL.revokeObjectURL(a.href),60000)
      tell('已发起下载，请在下载目录确认 JSON 文件已保存。')
    })
  }
  function inspect(source:File){
    show(undefined)
    return run(async()=>{
      if(source.size>maxBytes) throw Error('文件超过 10 MB，请选择较小的备份。')
      const file=validate(JSON.parse(await source.text()))
      const local=await readBackup(marks)
      show({file,expected:fingerprint(local),changes:plan(local,file)})
    })
  }
  const changes=preview?.changes
  const markCount=Object.keys(changes?.marks??{}).length
  return <div className="grid backup">
    <section>
      <div className="row"><h1>备份与恢复</h1><button className="logLink" onClick={()=>go('stats')}>返回统计</button></div>
      <p>将本机的作答、手写代码与自评、草稿、收藏和掌握标记保存到文件。错题与统计会根据记录自动恢复。</p>
      <div className="transfer">
        <button disabled={disabled} onClick={download}><b aria-hidden="true">↓</b>导出备份</button>
        <button disabled={disabled} onClick={()=>input.current?.click()}><b aria-hidden="true">↑</b>导入备份</button>
        <input hidden type="file" ref={input} accept=".json,application/json" aria-label="选择备份文件"
          onChange={e=>{const file=e.target.files?.[0];e.target.value='';if(file) inspect(file)}}/>
      </div>
      <div role="status">{mode==='memory'?'本机存储不可用，备份与恢复已暂停。':busy?'处理中…':message}</div>
      {preview && changes && <div className="preview">
        <small>恢复预览 · 尚未写入</small>
        <h2>{new Date(preview.file.createdAt).toLocaleString('zh-CN')}</h2>
        <dl>{[['新增作答',changes.additions.length],['重复作答',changes.duplicates],['新增草稿',changes.drafts],
          ['恢复标记',markCount],['跳过冲突题',changes.conflicts.length]].map(([label,count])=>
          <div key={label}><dt>{label}</dt><dd>{count}</dd></div>)}</dl>
        {!!preview.file.writing?.length && <p>新增手写记录 {changes.writing.length} 条，保留本机已有版本。</p>}
        {changes.conflicts.length>0 && <p>以下题目存在不同作答或草稿，将整题跳过。<br/>{changes.conflicts.join('、')}</p>}
        {changes.rounds.size||markCount||changes.writing.length?<><p>仅补充记录，确认后自动刷新。请先关闭其他练习页。</p>
          <button className="go" disabled={disabled} onClick={()=>run(async()=>{
            await readBackup(marks,preview.file,preview.expected)
            location.replace('#/stats')
            location.reload()
          })}>确认恢复</button></>:<p>没有可新增的记录，本机数据未更改。</p>}
        <button disabled={busy} onClick={()=>show(undefined)}>取消</button>
      </div>}
    </section>
    <aside><small>离线迁移 · JSON</small><h2>换版本前先备份</h2>
      <p>① 在能看到旧记录的页面导出备份。</p>
      <p>② 打开新版本，选择导入备份，核对预览后确认。</p>
      <p>③ 到统计和复习页核对记录，再决定是否保留旧文件。</p>
      <p className="hint"><b>只在本机处理</b>文件含明文作答记录，请妥善保管。仅支持当前题库版本，最大 10 MB。</p>
    </aside>
  </div>
}
