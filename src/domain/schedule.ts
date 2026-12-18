export type Priority=1|2|3
type Task='A'|'B'|'Idle'
type Status='运行'|'阻塞'|'就绪'
export const tasks:Task[]=['A','B','Idle']
export function schedule(p:Priority,slice:boolean){
  const level={A:2,B:p,Idle:0}
  const blocked=new Set<Task>(['B'])
  let cpu:Task='A'
  function frame(title:string,detail:string,tick=false){
    const eligible=tasks.filter(t=>!blocked.has(t))
    const top=Math.max(...eligible.map(t=>level[t]))
    const candidates=eligible.filter(t=>level[t]===top)
    const keep=candidates.includes(cpu)
    cpu=keep && tick && slice && candidates.length>1
      ? candidates.find(t=>t!==cpu)!
      : keep?cpu:candidates[0]
    const state=(t:Task):Status=>t===cpu?'运行':blocked.has(t)?'阻塞':'就绪'
    return {title,detail,cpu,states:{A:state('A'),B:state('B'),Idle:state('Idle')}}
  }
  const result=[frame('日志任务运行','B 等待采样通知，只有 A 和空闲任务可运行。')]
  result.push(frame('等待采样通知','发生一次时钟节拍。B 仍阻塞，A 继续记录日志。',true))
  blocked.delete('B')
  result.push(frame(p>2?'采样任务抢占':'采样任务就绪',p>2?'B 被唤醒，3 大于 2。B 抢占 A，A 回到就绪态。':
    p===2?'B 在两个节拍之间被唤醒，与 A 同级。本例此刻不主动让出 CPU。':'B 被唤醒，但 1 小于 2。A 继续执行，B 就绪等待。'))
  const rotate=p===2 && slice
  result.push(frame(rotate?'同级任务轮转':'时钟节拍到达',rotate?'A 与 B 同级且都可运行。时间片结束，切换到 B。':
    p===2?'关闭时间片轮转后，节拍本身不会让同级的 B 接替 A。':'两项任务优先级不同，节拍不会让低优先级任务轮流运行。',true))
  const first=cpu
  blocked.add(first)
  result.push(frame(first+' 等待数据',first+' 请求的数据尚未到达，进入阻塞。另一项就绪任务接手。'))
  blocked.add(cpu)
  result.push(frame('空闲任务接手','A 和 B 都在阻塞。此时只有优先级 0 的 Idle 能运行。'))
  blocked.delete('A')
  result.push(frame('日志任务恢复','A 等待的数据到达，A 抢占 Idle。B 仍在阻塞。'))
  return result
}
