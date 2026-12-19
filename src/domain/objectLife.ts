export const modes=['借地址','复用区','存副本'] as const
export type Mode=typeof modes[number]
export type Phase=0|1|2|3

export function objectTrace(mode:Mode,phase:Phase){
  const local=mode==='借地址'
  const copy=mode==='存副本'
  const changed=phase>=2
  const expired=local && changed
  const source=expired?null:changed?9:3
  const saved=phase===0?'未保存':copy?'saved = 3':expired?'p 已失效':'p → x'
  const result=phase===3?(copy?3:source):null
  const lines=[
    local?'{ int x = 3;':'int x = 3;',
    copy?'saved = x;':'p = &x;',
    local?'}  /* 离开内层块 */':'x = 9;',
    expired?'/* 禁止读取 *p */':copy?'r = saved;':'r = *p;'
  ]
  const notes=[
    local?'x 位于内层块，指针变量 p 声明在外层。':'用 x 表示接收区里的一个整数。第一次采样写入 3。',
    copy?'把整数复制到独立变量，接收区可以继续使用。':'只保存地址，没有复制数值。先预测稍后能否读到 3。',
    local?'x 的生命周期结束。p 变量还在，保存的旧地址已经不能使用。'
      :copy?'接收区更新为 9，副本仍保留第一次采样。':'接收区仍然有效，但第二次采样覆盖了旧值。',
    expired?'不读取失效对象。可以在离开内层块前将数值复制到外层变量。'
      :copy?'副本独立于接收区，第一次采样值仍为 3。':'沿有效指针读到新值 9。需要历史值时，应在复用前复制。'
  ]
  return {source,saved,result,expired,line:lines[phase],note:notes[phase]}
}
