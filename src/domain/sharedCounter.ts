export const arrivals=['读之前','读写之间','写之后'] as const
export type Arrival=typeof arrivals[number]

// A single interrupt, one core and a pending request retained until unmasked.
export function simulateCounter(at:Arrival,guard:boolean){
  let count=4
  const steps:{actor:string,detail:string,count:number}[]=[]
  function record(actor:string,detail:string){steps.push({actor,detail,count})}
  function service(){
    count++
    record('中断','计数加 1')
  }
  if(at==='读之前')service()
  const snapshot=count
  record('主循环','读取 '+snapshot+'，存入临时量')
  if(at==='读写之间'){
    if(guard)record('挂起','等主循环写回后响应')
    else service()
  }
  count=snapshot+1
  record('主循环','写回 '+snapshot+' + 1')
  if(at==='写之后'||(at==='读写之间'&&guard))service()
  return {steps,count}
}
