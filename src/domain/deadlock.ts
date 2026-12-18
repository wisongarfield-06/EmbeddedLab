export const modes=['反向加锁','统一顺序','超时回退'] as const
export type Mode=typeof modes[number]
export const tasks=['A','B'] as const
export const locks=['X','Y'] as const
type Task=typeof tasks[number]
type Lock=typeof locks[number]
type Frame={
  owner:Record<Lock,Task|null>,wait:Record<Task,Lock|null>,
  cycle:boolean,code:string,title:string,detail:string
}

export function lockTrace(mode:Mode){
  const owner:Frame['owner']={X:null,Y:null}
  const wait:Frame['wait']={A:null,B:null}
  const frames:Frame[]=[]
  function record(code:string,title:string,detail:string){
    const cycle=!!(wait.A && wait.B && owner[wait.A]==='B' && owner[wait.B]==='A')
    frames.push({code,title,detail,owner:{...owner},wait:{...wait},cycle})
  }
  function take(t:Task,l:Lock,detail:string){
    const busy=owner[l]!==null
    if(busy)wait[t]=l
    else owner[l]=t
    record(t+'.take('+l+(mode==='超时回退'&&t==='B'&&l==='X'?', limit':'')+')',
      t+(busy?' 等待 ':' 取得 ')+l,detail)
  }
  function give(t:Task,l:Lock,detail:string){
    if(owner[l]!==t || wait[t])throw Error('释放方必须是可运行的持锁任务')
    owner[l]=null
    for(const task of tasks)if(wait[task]===l)wait[task]=null
    record(t+'.give('+l+')',t+' 释放 '+l,detail)
  }
  record('start','两把锁都可用','A 和 B 都需要串口 X 和存储 Y。观察谁持有锁、谁在等待。')
  take('A','X','A 先锁定串口，接下来轮到 B 申请第一把锁。')
  if(mode==='统一顺序'){
    take('B','X','B 也从 X 开始，等待时没有持有 Y。')
    take('A','Y','Y 仍可用。A 取得两把锁，完成访问。')
  }else{
    take('B','Y','B 从存储开始。两人各持一把锁，此时还没有互相等待。')
    take('B','X','B 持有 Y 并等待 X。A 仍可运行，下一步它会尝试获取 Y。')
    take('A','Y',mode==='反向加锁'?'A 等 B 释放 Y，B 等 A 释放 X。双方无限等待，谁也无法继续。':'等待已成环，但 B 设置了有限等待。观察超时后锁是否自动释放。')
    if(mode==='反向加锁')return frames
    wait.B=null
    record('B.take(X) → timeout','B 等待超时','B 未取得 X，仍持有 Y。应用需要放弃本轮操作并清理已占资源。')
    give('B','Y','B 主动释放 Y，A 被唤醒。B 暂缓重试。')
    take('A','Y','A 恢复取锁并成功，完成本轮访问。')
  }
  give('A','Y','A 完成访问，按获取的逆序先释放 Y。')
  give('A','X',mode==='统一顺序'?'B 被唤醒，可以继续申请 X。':'B 等到 A 完成后，按 X、Y 的顺序重试。')
  take('B','X','B 获得 X，下一步申请 Y。')
  take('B','Y','B 已获得两把锁，可以完成访问。')
  give('B','Y','访问结束，先归还 Y。')
  give('B','X','两个任务均完成，全部锁已释放。')
  return frames
}
