import {it,expect} from 'vitest'
import {combine} from './bitLessons'

it('checks every byte pair against single-bit truth tables',()=>{
  const tables={'|':'0111','&':'0001','^':'0110','&~':'0010'} as const
  for(const op of Object.keys(tables) as (keyof typeof tables)[]){
    for(let x=0;x<256;x++) for(let m=0;m<256;m++){
      let expected=0
      for(let i=0;i<8;i++){
        const key=2*((x>>i)&1)+((m>>i)&1)
        expected+=Number(tables[op][key])<<i
      }
      const result=combine(x,m,op)
      if(result!==expected)expect(result,`${x} ${op} ${m}`).toBe(expected)
    }
  }
})
