export type Priority=1|2|3
type State='空闲'|'执行'|'挂起'|'暂停'
export type Frame={a:State,b:State,title:string,detail:string,line:number}
export function irqTrace(p:Priority):Frame[]{
  const preempt=p<2
  const steps:Frame[]=[
    {a:'空闲',b:'空闲',title:'主程序运行',detail:'A 和 B 均已使能，没有挂起请求。',line:0},
    {a:'挂起',b:'空闲',title:'A 发出请求',detail:'先观察请求挂起的瞬间。处理器尚未进入 A。',line:1},
    {a:'执行',b:'空闲',title:'进入 A',detail:'主程序暂停，A 从挂起转为活动，开始处理。',line:2},
    {a:'执行',b:'挂起',title:'B 发出请求',detail:'A 正在执行。比较 B 和 A 的抢占优先级，谁先继续？',line:3},
  ]
  if(preempt)steps.push(
    {a:'暂停',b:'执行',title:'B 抢占 A',detail:'1 < 2，B 优先级更高。A 暂停但仍处于活动状态。',line:4},
    {a:'执行',b:'空闲',title:'恢复 A',detail:'B 处理完毕。A 从中断处继续执行，主程序仍在等待。',line:5})
  else steps.push(
    {a:'执行',b:'挂起',title:'B 等待 A',detail:(p===2?'2 = 2，同级不能抢占。':'3 > 2，B 的优先级较低。')+'B 保持挂起，A 继续。',line:6},
    {a:'空闲',b:'执行',title:'A 结束，进入 B',detail:'B 已具备响应条件。通过尾链直接进入 B，中间无需执行主程序。',line:7})
  steps.push({a:'空闲',b:'空闲',title:'返回主程序',detail:(preempt?'A':'B')+' 完成，已无待处理请求，主程序继续。',line:8})
  return steps
}
export const owner=(s:Frame)=>s.a==='执行'?'A':s.b==='执行'?'B':'主程序'
