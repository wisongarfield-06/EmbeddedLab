import {it,expect} from 'vitest'
import {lockTrace,modes} from './deadlock'

it('only detects permanent mutual waiting after both requests',()=>{
  const frames=lockTrace(modes[0])
  expect(frames.map(s=>s.cycle)).toEqual([false,false,false,false,true])
  expect(frames[4]).toMatchObject({owner:{X:'A',Y:'B'},wait:{A:'Y',B:'X'}})
})
it('ordered acquisition can block without a cycle',()=>{
  const frames=lockTrace(modes[1])
  expect(frames[2].wait.B).toBe('X')
  expect(frames.some(s=>s.cycle)).toBe(false)
  expect(frames[3].owner).toEqual({X:'A',Y:'A'})
})
it('timeout alone does not give back the first lock',()=>{
  const f=lockTrace(modes[2])
  expect(f[4].cycle).toBe(true)
  expect(f[5]).toMatchObject({owner:{X:'A',Y:'B'},wait:{A:'Y',B:null},cycle:false})
  expect(f[6]).toMatchObject({owner:{X:'A',Y:null},wait:{A:null,B:null}})
})
for(const m of [modes[1],modes[2]])it(m+' lets both tasks finish and leaves no locks',()=>{
  const f=lockTrace(m)
  for(const t of ['A','B'])expect(f.some(s=>s.owner.X===t&&s.owner.Y===t)).toBe(true)
  expect(f[f.length-1]).toMatchObject({owner:{X:null,Y:null},wait:{A:null,B:null}})
})
