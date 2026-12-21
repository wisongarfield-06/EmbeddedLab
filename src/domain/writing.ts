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
