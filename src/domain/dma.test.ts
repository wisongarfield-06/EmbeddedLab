import {it,expect} from 'vitest'
import {dmaTrace,patterns} from './dma'
for(const width of [1,2,4] as const)for(const pattern of patterns){
  it('checks '+width+' byte items with '+pattern,()=>{
    const frames=dmaTrace(width,pattern,true)
    const cpu=dmaTrace(width,pattern,false)
    expect(frames.map(f=>f.event)).toEqual(['','','HT','','TC'])
    expect(cpu.every(f=>!f.event)).toBe(true)
    expect(frames.map(f=>f.remaining)).toEqual([4,3,2,1,0])
    expect(frames[4].data).toEqual(pattern==='固定源'?[12,12,12,12]:
      pattern==='固定目标'?[78,null,null,null]:[12,34,56,78])
    for(const [i,f] of frames.entries()){
      expect(f.bytes).toBe(width*i)
      expect(f.data).toEqual(cpu[i].data)
      expect(Number(f.src)).toBe(pattern==='固定源'?0:Math.max(0,i-1)*width)
      expect(Number(f.dst)).toBe(pattern==='固定目标'?0:Math.max(0,i-1)*width)
    }
    expect(frames[1].data).toEqual([12,null,null,null])
  })
}
