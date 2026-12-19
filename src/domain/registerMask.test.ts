import {it,expect} from 'vitest'
import {replaceMode,clearFlags} from './registerMask'
it('changes only bits 4..2 for every byte and accepted field',()=>{
  for(let r=0;r<256;r++)for(let n=0;n<8;n++){
    const v=replaceMode(r,n)!
    expect(v&0xe3).toBe(r&0xe3)
    expect((v>>2)&7).toBe(n)
  }
})
it('rejects an invalid mode before shifting',()=>{
  for(const n of [-1,8,9,1.2,NaN,Infinity])expect(replaceMode(2,n)).toBeNull()
})
it('distinguishes W1C commands from stored values',()=>{
  expect(clearFlags(0x22,2)).toBe(0x20)
  expect(clearFlags(0x25,0x21)).toBe(4)
  expect(clearFlags(0x25,0)).toBe(0x25)
  expect(clearFlags(0x25,255)).toBe(0)
})
