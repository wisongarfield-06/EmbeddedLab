type Step = {
  line:number
  note:string
  cells:number[]
  read?:number
  write?:number
  result?:number
}

export function memoryTrace(id:string):Step[] {
  const steps:Step[]=[]
  let cells:number[]=[]
  function start(...values:number[]){
    cells=values
    steps.push({line:2,note:'初始化数组',cells})
  }
  function step(line:number,note:string,read?:number,write?:number,value?:number){
    if(write!==undefined){
      const next=value??cells[read!]
      note+=' · '+cells[write]+' → '+next
      cells=cells.map((v,i)=>i===write?next:v)
    }
    steps.push({line,note,cells,read,write})
  }
  function finish(line:number,result:number,read?:number){
    steps.push({line,note:'返回 '+result,cells,read,result})
  }
  switch(id){
    case 'c.memread.sum':
    case 'c.memread.stride': {
      const odd=id==='c.memread.stride'
      if(odd) start(4,7,6,3)
      else start(2,5,4)
      const name=odd?'s':'total'
      let sum=0,i=odd?1:0
      step(3,name+' = 0')
      for(;i<cells.length;i+=odd?2:1){
        step(4,'i = '+i+'，进入循环')
        const before=sum
        sum+=cells[i]
        step(5,name+' = '+before+' + '+cells[i]+' = '+sum,i)
      }
      step(4,'i = '+i+'，结束循环')
      finish(7,sum)
      break
    }
    case 'c.memread.offset':
      start(8,3,6,9)
      step(3,'p 指向 a[1]，尚未读取')
      finish(4,cells[3],3)
      break
    case 'c.memread.last':
      start(3,8,5)
      step(3,'end 位于末项之后，尚未读取')
      finish(4,cells[2],2)
      break
    case 'c.memread.forward':
    case 'c.memread.backward': {
      start(2,5,8)
      const order=id==='c.memread.forward'?[0,1]:[1,0]
      order.forEach((i,k)=>step(3+k,'a['+i+'] → a['+(i+1)+']',i,i+1))
      finish(5,cells[2],2)
      break
    }
    case 'c.memread.saved': {
      start(4,9)
      const old=cells[0]
      step(3,'old = '+old,0)
      step(4,'old 仍为 4',1,0)
      step(5,'old → a[1]',undefined,1,old)
      finish(6,cells[1],1)
      break
    }
    case 'c.memread.one':
      start(6)
      step(3,'n = 1')
      step(4,'长度非零，继续')
      finish(5,cells[0],0)
      break
    case 'c.memread.empty':
    case 'c.memread.reject':
      if(id==='c.memread.empty'){
        start(7,8)
        step(3,'n = 0，有效数据为空')
      }else{
        start(3,5,7)
        step(3,'i = n = 3，超出有效下标')
      }
      finish(4,-1)
      break
    default: throw Error('未知内存示例 '+id)
  }
  return steps
}
