export const actors=['H','M','L'] as const
type Actor=typeof actors[number]
type State='运行'|'就绪'|'阻塞'|'等锁'
type Frame={
  title:string,detail:string,code:string,cpu:Actor,owner:'L'|'H'|null,
  priority:number,states:Record<Actor,State>
}

export function mutexTrace(inherit:boolean){
  const steps:Frame[]=[]
  let owner:Frame['owner']='L'
  let medium=false
  let high:State='阻塞'
  function record(title:string,detail:string,code:string){
    const priority=inherit && owner==='L' && high==='等锁'?3:1
    const cpu=high==='就绪'?'H':medium && priority<2?'M':'L'
    const states:Frame['states']={H:high,M:medium?'就绪':'阻塞',L:'就绪'}
    states[cpu]='运行'
    steps.push({title,detail,code,cpu,owner,priority,states})
  }
  record('L 锁定串口','日志任务 L 取得串口锁，开始写一条日志。H 和 M 还在等待各自的事件。','L.take(UART)')
  high='就绪'
  record('H 抢占 L','告警到达。H 优先级为 3，先获得 CPU，但串口锁仍在 L 手中。','wake(H)')
  high='等锁'
  record('H 等待串口锁',inherit?'H 取锁失败并阻塞。持锁者 L 暂时继承 H 的优先级，从 1 升到 3。':'H 取锁失败并阻塞。L 继续运行，有效优先级仍为 1。','H.take(UART) → wait')
  medium=true
  record(inherit?'L 继续写日志':'M 抢占持锁者',inherit?'计算任务 M 就绪。L 的有效优先级为 3，高于 M 的 2，能继续完成临界区。':'M 不使用串口，但它抢占了 L。H 只能等 L 释放锁，等待因此延长。','wake(M)')
  function finishMedium(){
    medium=false
    record('M 完成计算','M 等待下一批数据，L 重新获得 CPU。','M.wait(data)')
  }
  if(!inherit)finishMedium()
  owner=null
  high='就绪'
  record('L 释放串口锁',inherit?'L 释放唯一的锁，优先级恢复为 1。H 被唤醒，准备重新取锁。':'L 释放锁，H 被唤醒。此时串口可用，H 还需要成功取锁。','L.give(UART)')
  owner='H'
  record('H 取得串口锁','H 取锁成功，开始发送告警。只有持锁者能访问本例的共享串口。','H.take(UART) → ok')
  owner=null
  high='阻塞'
  record('H 释放串口锁','告警已发送，H 释放锁并等待下一次告警。'+(medium?'轮到 M 计算。':'L 继续执行。'),'H.give(UART); H.wait()')
  if(inherit)finishMedium()
  return steps
}
