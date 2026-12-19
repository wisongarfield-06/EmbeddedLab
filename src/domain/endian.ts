export const samples=[
  {value:0x1234,size:2},
  {value:0x12345678,size:4},
  {value:0x80000001,size:4}
] as const
export function encodeBytes(value:number,size:2|4,little:boolean){
  const bytes=Array.from({length:size},(_,i)=>(value>>>(i*8))&255)
  return little?bytes:bytes.reverse()
}
export function decodeBytes(bytes:readonly number[],little:boolean){
  return (little?[...bytes].reverse():bytes).reduce((n,b)=>n*256+b,0)
}
export const hex=(value:number,size:number)=>value.toString(16).toUpperCase().padStart(size*2,'0')
