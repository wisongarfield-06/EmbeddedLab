import {it,expect} from 'vitest'
import {demo,replay,start,advance,type Action} from './semaphore'

for(const limit of [1,3] as const){
  it('distinguishes wakeup from take and handles saturation at '+limit,()=>{
    const frames=replay(limit,demo)
    expect(frames).toHaveLength(10)
    expect(frames[1].consumer).toBe('等待')
    expect(frames[2]).toMatchObject({consumer:'已唤醒',count:1,taken:0})
    expect(frames[3]).toMatchObject({count:0,taken:1})
    expect(frames[7]).toMatchObject({count:limit,received:5,rejected:4-limit})
    expect(frames[9].consumer).toBe(limit===1?'等待':'可取')
  })
  it('conserves notifications across eight actions at '+limit,()=>{
    for(let mask=0;mask<256;mask++){
      let f=start
      for(let i=0;i<8;i++){
        const action:Action=(mask>>i)&1?'give':'take'
        if(action==='take'&&f.consumer==='等待')continue
        f=advance(f,limit,action)
        expect(f.received).toBe(f.taken+f.count+f.rejected)
        expect(f.count).toBeGreaterThanOrEqual(0)
        expect(f.count).toBeLessThanOrEqual(limit)
      }
    }
  })
}
