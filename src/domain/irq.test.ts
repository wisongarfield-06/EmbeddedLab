import {expect,it} from 'vitest'
import {irqTrace,owner} from './irq'
for(const p of [1,2,3] as const){
  it('checks interrupt order and pending state for B='+p,()=>{
    const seq=irqTrace(p)
    expect(seq.map(owner)).toEqual(['主程序','主程序','A','A',...(p===1?['B','A']:['A','B']),'主程序'])
    expect(seq[1].a).toBe('挂起')
    expect(seq[3].b).toBe('挂起')
    expect(seq[4]).toMatchObject(p===1?{a:'暂停',b:'执行',line:4}:{a:'执行',b:'挂起',line:6})
    expect(seq[5]).toMatchObject(p===1?{a:'执行',b:'空闲'}:{a:'空闲',b:'执行'})
    expect(seq[6]).toMatchObject({a:'空闲',b:'空闲'})
  })
}
