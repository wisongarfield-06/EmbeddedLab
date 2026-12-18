export const patterns=['双端递增','固定源','固定目标'] as const
export type Pattern=typeof patterns[number]
export type Width=1|2|4
export const source=[12,34,56,78]
export function dmaTrace(width:Width,pattern:Pattern,dma:boolean){
  const dest:(number|null)[]=source.map(()=>null)
  return Array.from({length:source.length+1},(_,done)=>{
    const index=Math.max(0,done-1)
    const read=pattern==='固定源'?0:index
    const write=pattern==='固定目标'?0:index
    if(done)dest[write]=source[read]
    const remaining=source.length-done
    const event=!dma||!done?'':remaining===0?'TC':remaining===done?'HT':''
    const offset=(n:number)=>'0x'+(n*width).toString(16).toUpperCase().padStart(2,'0')
    const code=!done?(dma?'DMA2.start(4)':'for i = 0 … 3'):(dma?'DMA':'CPU')+'  dst['+write+'] ← src['+read+']'
    return {done,remaining,read,write,src:offset(read),dst:offset(write),bytes:done*width,
      data:dest.slice(),code,event}
  })
}
