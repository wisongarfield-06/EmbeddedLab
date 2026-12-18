import {it,expect} from 'vitest'
import {emptyRing,transfer,used,unread} from './ring'

it('checks read and write at all 64 index pairs against a FIFO',()=>{
  for(let r=0;r<8;r++)for(let count=0;count<8;count++){
    const s=emptyRing()
    s.r=r
    s.w=(r+count)%8
    const data=[...'ABCDEFG'].slice(0,count)
    data.forEach((c,i)=>s.slots[(r+i)%8]=c)
    const read=transfer(s,null).ring
    const write=transfer(s,'Z').ring
    expect(used(s)).toBe(count)
    expect(unread(read)).toEqual(data.slice(1))
    expect(unread(write)).toEqual(count===7?data:[...data,'Z'])
    expect(read.w).toBe(s.w)
    expect(write.r).toBe(s.r)
    if(count===0)expect(read).toBe(s)
    if(count===7)expect(write).toBe(s)
    expect(unread(s)).toEqual(data)
  }
})
it('rejects excess bytes without overwriting the first seven',()=>{
  const s=[...'ABCDEFGHI'].reduce((s,c)=>transfer(s,c).ring,emptyRing())
  expect(unread(s)).toEqual([...'ABCDEFG'])
})
