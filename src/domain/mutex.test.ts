import {expect,it} from 'vitest'
import {actors,mutexTrace} from './mutex'

for(const inherit of [true,false]){
  it('checks ownership, scheduling and restoration, inheritance='+inherit,()=>{
    const seq=mutexTrace(inherit)
    expect(seq.map(s=>s.cpu).join('')).toBe(inherit?'LHLLHHML':'LHLMLHHL')
    expect(seq.map(s=>s.owner??'-').join('')).toBe(inherit?'LLLL-H--':'LLLLL-H-')
    expect(seq[2].states.H).toBe('等锁')
    expect(seq[3].states.M).toBe(inherit?'就绪':'运行')
    for(const s of seq){
      expect(actors.filter(t=>s.states[t]==='运行')).toEqual([s.cpu])
      if(s.states.H==='等锁')expect(s.owner).toBe('L')
      expect(s.priority).toBe(inherit&&s.states.H==='等锁'?3:1)
    }
  })
}
it('only the comparison lets M run while H waits',()=>{
  const interferes=(pi:boolean)=>mutexTrace(pi).some(s=>s.cpu==='M'&&s.states.H==='等锁')
  expect(interferes(true)).toBe(false)
  expect(interferes(false)).toBe(true)
})
