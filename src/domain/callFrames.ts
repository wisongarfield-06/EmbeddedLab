// Logical snapshots for the ten fixed examples. A return row shows the transfer
// before the caller consumes the result. No native stack addresses are assumed.
type Row=[line:number,action:string,run:string,callee?:string,nested?:string]
const paths:Record<string,Row[]>={
  nested:[
    [9,'初始化外层 x','x=3'],
    [10,'传入 x 的值','x=3','twice: x=3'],
    [5,'再把 3 传给 inc','x=3','twice: x=3','inc: x=3'],
    [2,'inc 返回 4 → 第 5 行','x=3','twice: x=3','inc: 返回 4'],
    [5,'twice 接收 4','x=3','twice: x=3, y=4'],
    [6,'twice 返回 8 → 第 10 行','x=3','twice: 返回 8'],
    [10,'run 接收 8，外层 x 不变','x=3, y=8'],
    [11,'3 + 8','返回 11']
  ],
  names:[
    [6,'初始化调用者','x=3'],
    [7,'复制 3 给同名形参','x=3','bump: x=3'],
    [2,'只更新形参','x=3','bump: x=6'],
    [3,'返回 6 → 第 7 行','x=3','bump: 返回 6'],
    [7,'用返回值初始化 y','x=3, y=6'],
    [8,'3 × 10 + 6','返回 36']
  ],
  swap:[
    [7,'初始化调用者','a=2, b=7'],
    [8,'分别复制两个数值','a=2, b=7','swap: a=2, b=7'],
    [2,'临时量保存旧值','a=2, b=7','swap: a=2, b=7, t=2'],
    [3,'形参 a 接收 b','a=2, b=7','swap: a=7, b=7, t=2'],
    [4,'形参 b 接收 t','a=2, b=7','swap: a=7, b=2, t=2'],
    [8,'swap 结束，外层未写回','a=2, b=7'],
    [9,'2 × 10 + 7','返回 27']
  ],
  record:[
    [7,'初始化结构体','b.n=4'],
    [8,'复制结构体','b.n=4','add: b.n=4'],
    [3,'修改副本成员','b.n=4','add: b.n=5'],
    [4,'返回 5 → 第 8 行','b.n=4','add: 返回 5'],
    [8,'外层 v 接收 5','b.n=4, v=5'],
    [9,'4 × 10 + 5','返回 45']
  ],
  chain:[
    [8,'初始化调用者','x=3'],
    [9,'先求 scale 的实参','x=3','plus: n=3'],
    [2,'返回 5 → 第 9 行','x=3','plus: 返回 5'],
    [9,'以 5 调用 scale','x=3','scale: n=5'],
    [5,'返回 10 → 第 9 行','x=3','scale: 返回 10'],
    [9,'直接交还结果','返回 10']
  ],
  guard:[
    [7,'初始化负数','x=-2'],
    [8,'传入 -2','x=-2','check: n=-2'],
    [2,'-2 < 0 为真','x=-2','check: n=-2'],
    [3,'提前返回 0 → 第 8 行','x=-2','check: 返回 0'],
    [8,'run 继续，接收 0','x=-2, y=0'],
    [9,'0 + 6','返回 6']
  ],
  repeat:[
    [7,'第一次调用','等待 a','step: n=2'],
    [2,'初始化 t','等待 a','step: n=2, t=1'],
    [3,'t 加 2','等待 a','step: n=2, t=3'],
    [4,'返回 3 → 第 7 行','等待 a','step: 返回 3'],
    [7,'保存第一次结果','a=3'],
    [8,'第二次调用','a=3','step: n=4'],
    [2,'重新初始化 t','a=3','step: n=4, t=1'],
    [3,'t 加 4','a=3','step: n=4, t=5'],
    [4,'返回 5 → 第 8 行','a=3','step: 返回 5'],
    [8,'保存第二次结果','a=3, b=5'],
    [9,'3 + 5','返回 8']
  ],
  take:[
    [7,'初始化调用者','x=3'],
    [8,'传入 x 的地址','x=3','take: p→x'],
    [2,'保存写入前的副本','x=3','take: p→x, old=3'],
    [3,'通过 p 写回外层 x','x=7','take: p→x, old=3'],
    [4,'返回旧值 3 → 第 8 行','x=7','take: 返回 3'],
    [8,'接收旧值，x 已更新','x=7, y=3'],
    [9,'3 × 10 + 7','返回 37']
  ],
  alias:[
    [6,'初始化调用者','x=3'],
    [7,'传入两份相同地址','x=3','edit: a→x, b→x'],
    [2,'通过 a 加 2','x=5','edit: a→x, b→x'],
    [3,'通过 b 读到 5，再乘 2','x=10','edit: a→x, b→x'],
    [7,'edit 结束，写入保留','x=10'],
    [8,'取更新后的 x','返回 10']
  ],
  redirect:[
    [6,'初始化两个整数','x=2, y=4'],
    [7,'r 指向 x','x=2, y=4, r→x'],
    [8,'传入两份地址','x=2, y=4, r→x','put: p→x, q→y'],
    [2,'p 改指向 y，r 不变','x=2, y=4, r→x','put: p→y, q→y'],
    [3,'通过 p 把 y 改成 9','x=2, y=9, r→x','put: p→y, q→y'],
    [8,'返回外层，r 仍指向 x','x=2, y=9, r→x'],
    [9,'2 × 10 + 9','返回 29']
  ]
}
export function callFrames(id:string){
  const path=paths[id.slice('c.callread.'.length)]
  if(!path)throw Error('缺少调用轨迹 '+id)
  return path.map(([line,action,caller,...rest])=>({
    line,action,frames:['run: '+caller,...rest.filter((v):v is string=>!!v)]
  }))
}
