import {it,expect} from 'vitest'
import {schedule,tasks} from './schedule'

for(const p of [1,2,3] as const)for(const slice of [true,false]){
  it('checks every scheduling decision for B='+p+' slice='+slice,()=>{
    const steps=schedule(p,slice)
    const bFirst=p===3||(p===2&&slice)
    expect(steps.map(s=>s.cpu)).toEqual(['A','A',p===3?'B':'A',bFirst?'B':'A',bFirst?'A':'B','Idle','A'])
    for(const s of steps){
      expect(tasks.filter(t=>s.states[t]==='运行')).toEqual([s.cpu])
      const priority={A:2,B:p,Idle:0}
      for(const t of tasks)if(s.states[t]==='就绪')expect(priority[t]).toBeLessThanOrEqual(priority[s.cpu])
    }
    expect(steps[1].states.B).toBe('阻塞')
    expect(steps[2].states.B).toBe(p===3?'运行':'就绪')
    expect(steps[5].states).toEqual({A:'阻塞',B:'阻塞',Idle:'运行'})
  })
}
