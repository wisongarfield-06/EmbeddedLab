export const values=[3,6,9,12]
export const modes=['移动指针','修改元素','尾后边界'] as const
export function trace(mode:number,start:number){
  if(!Number.isInteger(start)||start<0||start>=values.length||!modes[mode]) throw Error('无效实验输入')
  let p=start
  const a=[...values]
  let x:number|null=null
  function frame(code:string,note:string){
    return {code,note,p,x,a:[...a],value:p===a.length?null:a[p]}
  }
  const steps=[frame('int *p = a + '+p+';', 'p 指向下标 '+p+'，当前值为 '+a[p]+'。')]
  if(mode===2){
    p=a.length
    steps.push(frame('p = a + 4;', '尾后位置能作为终点，不能读取 *p。'))
    x=p-start
    steps.push(frame('int x = p - (a + '+start+');','从起点走到尾后共 '+x+' 个元素。相减不读取元素。'))
    p--
    steps.push(frame('p--;','回退一格，重新指向最后一个元素。'))
    x=a[p]
    steps.push(frame('x = *p;','现在可以安全读取最后一格，得到 '+x+'。'))
  }else{
    x=a[p]
    if(mode===0){
      p++
      steps.push(frame('int x = *p++;','按 *(p++) 理解。x 取到原位置的 '+x+'，语句结束后 p 已向右一步。'))
    }else{
      a[p]++
      steps.push(frame('int x = (*p)++;','x 得到自增前的 '+x+'。当前元素加 1，指针位置不变。'))
    }
    if(p<a.length) x=a[p]
    steps.push(frame('if (p != a + 4) x = *p;',p===a.length?'已到尾后，跳过读取。x 保留原值。':'仍在数组内，读取当前元素 '+a[p]+' 并更新 x。'))
  }
  return steps
}
