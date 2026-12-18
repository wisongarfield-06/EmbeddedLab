import {it,expect} from 'vitest'
import {callTrace} from './stack'

for(const n of [1,2,3]){
  it('tracks nested returns for '+n,()=>{
    const {steps,result}=callTrace(false,n)
    expect(steps.map(s=>s.frames.length)).toEqual([1,1,2,2,3,2,2,1,0])
    expect(steps[4].frames.map(f=>f.fn)).toEqual(['inc','calc','main'])
    expect(steps[4].frames[1].locals).toBe('x = '+n)
    expect(steps[5].frames[0].locals).toContain('y = '+(n+1))
    expect(result).toBe((n+1)*2)
    expect(steps.at(-2)?.frames[0].locals).toBe('a = '+n+' · out = '+result)
  })
  it('preserves distinct recursive calls for '+n,()=>{
    const {steps,result,code}=callTrace(true,n)
    expect(Math.max(...steps.map(s=>s.frames.length))).toBe(n+1)
    expect(steps.find(s=>s.frames.length===n+1)?.frames.slice(0,n).map(f=>f.locals))
      .toEqual(Array.from({length:n},(_,i)=>'n = '+(i+1)))
    expect(result).toBe(n*(n+1)/2)
    expect(steps.at(-1)?.frames).toEqual([])
    for(const s of steps) expect(code[s.line]).toBeTruthy()
  })
}
it('rejects unsupported inputs before recursing',()=>{
  for(const n of [0,4,1.5,NaN]) expect(()=>callTrace(true,n)).toThrow()
})
