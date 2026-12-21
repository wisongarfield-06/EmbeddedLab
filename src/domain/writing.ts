import tasks from '../../content/writing.json'

export const writingTasks=tasks
export const writingPath=(index:number)=>`practice/write/${tasks[index].id}` as const
export const ratings=['再练一次','基本掌握','独立完成']
export type Work={key:string,code:string,hints:number,checks:number,rating:string,offline:boolean}
export const emptyWork=(key:string):Work=>({key,code:'',hints:0,checks:0,rating:'',offline:false})
export function validateWork(raw:unknown):Work[]{
  if(raw===undefined)return []
  const seen=new Set<string>()
  const invalid=()=>Error('手写记录无效或题目版本不匹配。')
  if(!Array.isArray(raw))throw invalid()
  return raw.map(item=>{
    const {key,code,hints,checks,rating,offline}=item??{}
    if(!tasks.some(t=>t.id===key)||seen.has(key)||typeof code!=='string'||code.length>24000||
      !Number.isInteger(hints)||hints<0||hints>3||!Number.isInteger(checks)||checks<0||checks>7||
      typeof offline!=='boolean'||(rating!==''&&(!ratings.includes(rating)||(!code.trim()&&!offline))))throw invalid()
    seen.add(key)
    return {key,code,hints,checks,rating,offline}
  })
}
export function moveSteps(dst:number,src:number,n:number){
  const cells=[...'ABCDE']
  const steps=[{cells:[...cells],read:-1,write:-1}]
  for(let k=0;k<n;k++){
    const offset=dst>src?n-1-k:k
    const read=src+offset, write=dst+offset
    cells[write]=cells[read]
    steps.push({cells:[...cells],read,write})
  }
  return steps
}

export const stringStart=tasks.findIndex(t=>t.id==='write.str.field@1')
export const fields=[
  {label:'中途终止',bytes:['A','B','\\0','D'],cap:4},
  {label:'末格终止',bytes:['A','B','C','\\0'],cap:4},
  {label:'未终止',bytes:['A','B','C','D'],cap:4},
  {label:'空串',bytes:['\\0','B','C','D'],cap:4},
  {label:'零容量',bytes:['A','B','C','D'],cap:0}
]
export function fieldScan(field:typeof fields[number]){
  const {bytes,cap}=field
  const frames=[{read:-1,length:0,message:cap?'从下标 0 开始，先检查容量。':'容量为 0，不读取，返回 0。'}]
  for(let i=0;i<cap;i++){
    const end=bytes[i]==='\\0'
    frames.push({read:i,length:end?i:i+1,message:end?`下标 ${i} 是终止符，返回 ${i}。`:
      i+1===cap?`已读满 ${cap} 字节，未找到终止符，返回 ${cap}。`:`下标 ${i} 是正文，继续扫描。`})
    if(end)break
  }
  return frames
}
