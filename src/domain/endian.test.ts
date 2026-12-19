import {expect,it} from 'vitest'
import {encodeBytes,decodeBytes,hex} from './endian'

it('places the least significant byte at the low address only for little endian',()=>{
  const bytes=encodeBytes(0x12345678,4,true)
  expect(bytes).toEqual([0x78,0x56,0x34,0x12])
  expect(decodeBytes(bytes,false)).toBe(0x78563412)
  expect(decodeBytes(bytes,true)).toBe(0x12345678)
  expect(bytes[0]).toBe(0x78)
})
it('preserves the unsigned high bit and leading zeros',()=>{
  expect(hex(1,4)).toBe('00000001')
  expect(encodeBytes(0x80000001,4,false)).toEqual([128,0,0,1])
  for(const little of [true,false])for(const value of [0,0x80000000,0x80000001,0xffffffff]){
    expect(decodeBytes(encodeBytes(value,4,little),little)).toBe(value)
  }
})
it('round trips every 16-bit value in both orders',()=>{
  for(let n=0;n<=65535;n++)for(const little of [true,false]){
    const bytes=encodeBytes(n,2,little)
    if(decodeBytes(bytes,little)!==n)throw Error(String(n))
  }
})
