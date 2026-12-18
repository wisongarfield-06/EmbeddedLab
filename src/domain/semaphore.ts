export type Limit=1|3
export type Action='give'|'take'
type Frame={
  count:number,received:number,taken:number,rejected:number,
  consumer:'可取'|'等待'|'已唤醒',title:string,detail:string,code:string
}
export const start:Frame={count:0,received:0,taken:0,rejected:0,consumer:'可取',
  title:'等待第一条通知',detail:'信号量初值为 0。先让处理任务尝试获取，再送来事件。',code:'create(initial = 0)'}
export function advance(s:Frame,limit:Limit,action:Action):Frame{
  if(action==='give'){
    const received=s.received+1
    if(s.count===limit)return {...s,received,rejected:s.rejected+1,title:'已满，发送失败',
      detail:'计数已达上限 '+limit+'。本次 Give 失败，已有计数不变。',code:'Give() → fail'}
    const wake=s.consumer==='等待'
    return {...s,received,count:s.count+1,consumer:wake?'已唤醒':s.consumer,
      title:wake?'唤醒处理任务':'通知已记录',detail:wake?'等待任务恢复就绪。等它运行并成功获取，计数才会减少。':'Give 成功，待取计数增加 1。',code:'Give() → ok'}
  }
  if(!s.count)return {...s,consumer:'等待',title:'处理任务阻塞',detail:'没有可取的通知。任务等待下一次成功的 Give，不忙等。',code:'Take() → wait'}
  return {...s,count:s.count-1,taken:s.taken+1,consumer:'可取',title:'取走一次通知',
    detail:s.consumer==='已唤醒'?'任务获得运行机会，之前等待的 Take 成功返回。':'Take 成功，计数减 1。每次只取走一个单位。',code:s.consumer==='已唤醒'?'resume Take() → ok':'Take() → ok'}
}
export const demo:Action[]=['take','give','take','give','give','give','give','take','take']
export function replay(limit:Limit,actions:Action[]){
  const frames=[start]
  for(const action of actions){
    const last=frames[frames.length-1]
    if(action==='take'&&last.consumer==='等待')break
    frames.push(advance(last,limit,action))
  }
  return frames
}
