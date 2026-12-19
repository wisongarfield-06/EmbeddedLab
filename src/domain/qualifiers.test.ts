import {expect,it} from 'vitest'
import {declarations,operations,testAccess} from './qualifiers'
import {filterBank,qualifierTopic} from './practice'

it('separates retargeting, writing and reading for each declaration',()=>{
  expect(declarations.map(d=>operations.map(op=>testAccess(d,op).allowed))).toEqual([
    [true,false,true],[false,true,true],[false,false,true],[true,false,true]
  ])
})
it('shows only changes permitted by the declaration',()=>{
  for(const d of declarations){
    expect(testAccess(d,'p = &y')).toMatchObject({p:d.fixed?'x':'y',x:3})
    expect(testAccess(d,'*p = 7')).toMatchObject({p:'x',x:d.readOnly?3:7})
    expect(testAccess(d,'v = *p')).toMatchObject({value:3,x:3,p:'x'})
  }
})
it('keeps the existing qualifiers and the new ten questions separate',()=>{
  expect(filterBank(true,'限定符与存储期')).toHaveLength(3)
  expect(filterBank(true,qualifierTopic,'入门')).toHaveLength(5)
  expect(filterBank(true,qualifierTopic,'进阶')).toHaveLength(5)
  expect(filterBank(true,qualifierTopic).map(q=>q.correctIds.join(''))).toEqual(['B','AC','C','B','A','BC','B','AB','C','B'])
})
