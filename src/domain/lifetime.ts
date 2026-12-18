// A snapshot describes the C objects, not physical stack addresses.
export function tickTrace(keepB:boolean){
  const labels=['启动','初始化','自增','返回','初始化','自增','返回']
  return labels.map((label,index)=>{
    const call=Math.ceil(index/3)
    const entered=index%3===1
    const outside=index%3===0
    const a=outside ? null : entered ? 0 : 1
    const b=keepB ? Math.floor((index+1)/3) : a
    const returned=outside && call>0 ? 1+(keepB?call:1) : null
    return {label,call,a,b,returned}
  })
}
