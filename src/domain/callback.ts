export const handlers = ['bias','twice','空槽'] as const
export type Handler = typeof handlers[number]
export const phases = ['注册','触发','返回'] as const
export function dispatchTrace(handler:Handler, step:0|1|2) {
  const empty=handler==='空槽'
  const input=6
  const result=empty?input:handler==='bias'?input+2:input*2
  const code=[
    'slot = '+(empty?'0':handler)+';',
    'slot ? slot(6) : 6',
    empty?'return 6;':handler==='bias'?'return 6 + 2;':'return 6 * 2;'
  ]
  const notes=[
    empty?'注册槽为空。触发事件时能否直接调用？':'只保存函数地址，还没有执行计算。先预测返回值。',
    empty?'条件为假，跳过函数调用，选择原始采样值。':'条件为真，slot(6) 调用 '+handler+'(6)。',
    empty?'本例约定空槽返回原值，没有调用函数。':handler==='bias'?'加上偏移量 2，返回 8。':'将采样值乘以 2，返回 12。'
  ]
  return {code:code[step],note:notes[step],input,called:step>0&&!empty,
    output:step===2?result:null}
}
