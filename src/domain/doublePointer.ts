export const actions = ['传 p','传 &p','写整数','查空'] as const
export type Action = typeof actions[number]

export function tracePointer(action:Action, after:boolean, outerNull=false) {
  const guard=action==='查空'
  const copy=action==='传 p'
  const move=action==='传 &p'
  const p=guard ? (outerNull?'x':'NULL') : move && after?'y':'x'
  const x=action==='写整数' && after ? 7 : 3
  const param=copy ? (after?'q → y':'q → x') : guard && outerNull?'pp = NULL':'pp → p'
  const line=guard?'pp && *pp && **pp > 0':copy?'q = &y;':move?'*pp = &y;':'**pp = 7;'
  const detail=guard
    ? outerNull?'pp 为空，跳过 *pp 和 **pp。':'pp 指向 p，但 p 为空。读取 *pp 后停止，不读 **pp。'
    : copy?'只改了副本 q，调用者的 p 仍指向 x。'
    : move?'*pp 就是 p。把 y 的地址写进 p，两个整数都没变。'
    :'**pp 找到 x。写入 7 后，p 的指向没变。'
  return {p,x,param,line,detail,guard,copy}
}
