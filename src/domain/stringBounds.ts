export const capacities=[4,5,6] as const
export type Capacity=typeof capacities[number]
export type Operation='接收'|'补零'|'扫描'

export function inspectBuffer(cap:Capacity,terminated:boolean,op:Operation){
  const input='UART'
  const n=input.length
  const cells=Array.from({length:cap},(_,i)=>input[i]??'#')
  const hasZero=cap>n && (terminated||op==='补零')
  if(hasZero) cells[n]='\\0'
  const blocked=op==='补零' && cap===n || op==='扫描' && !hasZero
  const length=op==='扫描' && hasZero ? n : null
  const remaining=cap-n-Number(hasZero)
  const note=op==='接收'?'已接收 4 B。# 表示旧字节，不是终止符。'
    :op==='补零'?blocked?'下标 4 已在数组外，停止写入。保留完整文本至少需要 5 B。'
      :'在下标 4 写入终止符。现在可以扫描字符串。'
    :blocked?'容量内没有零。下一次读取将越界，停止扫描，不调用 strlen。'
      :'在下标 4 遇到零，字符串长度为 4，不含终止符。'
  return {cells,hasZero,length,remaining,n,note,blocked}
}
