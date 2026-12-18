export const size=8
export const next=(i:number)=>(i+1)%size
export type Ring={r:number,w:number,slots:(string|null)[]}
export const emptyRing=():Ring=>({r:0,w:0,slots:Array(size).fill(null)})
export const used=({r,w}:Ring)=>(w+size-r)%size
export const unread=(s:Ring)=>Array.from({length:used(s)},(_,i)=>s.slots[(s.r+i)%size])
export type Event={ring:Ring,message:string,line:number}
export function transfer(s:Ring,byte:string|null):Event {
  const {r,w}=s
  if(byte===null && r===w)return {ring:s,message:'队空，拒绝读取。R 和 W 不变。',line:2}
  if(byte!==null && next(w)===r)return {ring:s,message:'队满，拒写 '+byte+'。保留未读数据。',line:0}
  const slots=s.slots.slice()
  if(byte===null){
    slots[r]=null
    return {ring:{r:next(r),w,slots},message:'读出 '+s.slots[r]+'，R '+(r===7?'回绕':'前进')+'到 '+next(r)+'。',line:3}
  }
  slots[w]=byte
  return {ring:{r,w:next(w),slots},message:'写入 '+byte+'，W '+(w===7?'回绕':'前进')+'到 '+next(w)+'。',line:1}
}
