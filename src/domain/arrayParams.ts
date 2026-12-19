import { values } from './pointer'

export function arrayView(matrix:boolean, pointerBytes:4|8, index:number) {
  const columns=matrix?3:1
  const data=matrix?[...values,15,18]:values
  const count=data.length/columns
  if(!Number.isInteger(index)||index<0||index>count) throw Error('起点超出数组')
  const stride=columns*4
  return {
    data, count, stride, pointerBytes, arrayBytes:data.length*4,
    offset:index*stride, remaining:count-index, unit:matrix?'行':'项',
    arrayType:matrix?'int v[2][3]':'int v[4]',
    param:matrix?'int a[][3]':'int a[4]',
    adjusted:matrix?'int (*a)[3]':'int *a',
    selected:data.slice(index*columns,(index+1)*columns)
  }
}
