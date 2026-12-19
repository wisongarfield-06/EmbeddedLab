export const declarations=[
  {label:'目标只读',code:'const unsigned *p',fixed:false,readOnly:true},
  {label:'指针固定',code:'unsigned *const p',fixed:true,readOnly:false},
  {label:'两者限定',code:'const unsigned *const p',fixed:true,readOnly:true},
  {label:'只读状态',code:'const volatile unsigned *p',fixed:false,readOnly:true}
] as const
export const operations=['p = &y','*p = 7','v = *p'] as const
export type Operation=typeof operations[number]

export function testAccess(d:typeof declarations[number],op:Operation){
  const redirect=op==='p = &y'
  const write=op==='*p = 7'
  const allowed=redirect?!d.fixed:write?!d.readOnly:true
  const note=redirect
    ? d.fixed?'星号后的 const 固定了 p，不能改向。':'p 本身可改写。改向后，p 指向 y。'
    : write
      ? d.readOnly?'目标类型带 const，不能通过 *p 赋值。':'固定的是指针，仍可通过 *p 把 x 改为 7。'
      : d.label==='只读状态'?'通过 volatile 限定的左值取样。本例读到 3，实际设备的访问规则需查手册。':'读取不要求目标可写。本次 v 得到 3。'
  return {allowed,note,p:redirect&&allowed?'y':'x',x:write&&allowed?7:3,value:op==='v = *p'?3:null}
}
