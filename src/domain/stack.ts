export type Frame={fn:string,locals:string}
export type Step={frames:Frame[],line:number,note:string,action:string}
export function callTrace(recursive:boolean,n:number){
  if(!Number.isInteger(n)||n<1||n>3) throw Error('输入应为 1 到 3')
  const code=recursive?[
    'int sum(int n) {','  if (n == 1) return 1;','  int rest = sum(n-1);','  return n + rest;','}'
  ]:[
    'int inc(int v) { return v + 1; }','int calc(int x) {','  int y = inc(x);','  return y * 2;','}'
  ]
  const entry=recursive?'sum':'calc'
  code.push('int main(void) {','  int a = '+n+';','  int out = '+entry+'(a);','  return 0;','}')
  const frames:Frame[]=[{fn:'main',locals:'a = '+n}]
  const steps:Step[]=[]
  function record(line:number,action:string,note:string){
    steps.push({line,action,note,frames:frames.map(f=>({...f})).reverse()})
  }
  record(6,'初始化','main 已完成 a 的初始化。高亮行对应本步操作。')
  record(7,'发起调用','将 a 的值传给 '+entry+'，main 等待返回值。')
  function sum(i:number):number{
    const frame={fn:'sum',locals:'n = '+i}
    frames.push(frame)
    record(1,'进入函数',i===1?'到达终止条件，本层将返回 1。':'本层有独立的 n。条件不成立，继续向下调用。')
    if(i===1){
      frames.pop()
      return 1
    }
    record(2,'递归调用','本层保留 n = '+i+'，等待 sum('+(i-1)+')。')
    const partial=sum(i-1)
    frame.locals+=' · rest = '+partial
    record(2,'接收返回值','内层已退出，当前层的 rest 得到 '+partial+'。')
    record(3,'准备返回',i+' + '+partial+' = '+(i+partial)+'，将结果交给调用者。')
    frames.pop()
    return i+partial
  }
  function calc(x:number){
    const frame={fn:'calc',locals:'x = '+x}
    frames.push(frame)
    record(1,'进入函数','形参 x 接收 a 的值。它们是两个独立对象。')
    record(2,'嵌套调用','calc 暂停在这里，等待 inc 的返回值。')
    frames.push({fn:'inc',locals:'v = '+x})
    const y=x+1
    record(0,'准备返回','inc 计算 '+x+' + 1 = '+y+'。下方两层仍保留各自的变量。')
    frames.pop()
    frame.locals+=' · y = '+y
    record(2,'接收返回值','inc 已退出，v 的生命周期结束。y 保存返回的 '+y+'。')
    record(3,'准备返回','calc 计算 '+y+' × 2 = '+y*2+'，准备返回 main。')
    frames.pop()
    return y*2
  }
  const result=recursive?sum(n):calc(n)
  frames[0].locals+=' · out = '+result
  record(7,'接收返回值','main 收到 '+result+'，原来的 a 仍为 '+n+'。')
  frames.pop()
  record(8,'执行结束','main 返回 0，所有调用均已结束。out 的最终值为 '+result+'。')
  return {code,steps,result}
}
