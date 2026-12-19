// Each frame records state AFTER one highlighted operation, including for updates.
export type Frame={line:number,i:number,sum:number,note:string,output?:number}
export function flowTrace(id:string){
  const frames:Frame[]=[]
  let i=0,sum=0
  function step(line:number,note:string,output?:number){
    frames.push({line,i,sum,note,output})
  }
  function start(index:number,value=0){
    i=index;sum=value;step(1,'初始化 i 和 sum')
  }
  function check(line:number,test:string,ok:boolean){
    step(line,test+(ok?' 为真':' 为假'))
    return ok
  }
  function finish(line:number,value=sum){
    step(line,'函数结束，返回 '+value,value)
    return frames
  }
  switch(id){
    case 'c.flow.sum':
      start(1)
      while(check(2,i+' ≤ 3',i<=3)){
        sum+=i;step(3,'累加 '+i)
        i++;step(4,'i 自增')
      }
      return finish(6)
    case 'c.flow.ladder':
      start(8)
      check(2,'8 > 8',false)
      check(4,'8 ≥ 5',true)
      sum=2;step(5,'命中第二项，跳过 else')
      return finish(8)
    case 'c.flow.twice':
      start(2)
      check(2,'2 == 2',true)
      i++;step(3,'i 自增')
      check(4,'3 == 3',true)
      sum=5;step(5,'第二个 if 命中，sum 赋为 5')
      return finish(6)
    case 'c.flow.switch':
      start(1)
      step(2,'选择值为 1')
      sum+=2;step(4,'从 case 1 开始，累加 2')
      sum+=5;step(7,'继续执行 case 2 中的累加')
      step(8,'break 跳出 switch')
      return finish(12)
    case 'c.flow.zero':
      start(0,9)
      check(2,'0 > 0',false)
      return finish(6)
    case 'c.flow.once':
      start(0,1)
      sum+=2;step(3,'先执行一次累加')
      i++;step(4,'i 自增')
      check(5,'1 < 1',false)
      return finish(6)
    case 'c.flow.stride':
      start(0)
      while(check(2,i+' < 5',i<5)){
        sum+=i;step(3,'累加 '+i)
        i+=2;step(2,'执行更新式 i += 2')
      }
      return finish(4)
    case 'c.flow.skip':
    case 'c.flow.stop':{
      const skip=id==='c.flow.skip'
      const limit=skip?3:4
      const target=skip?2:3
      start(1)
      while(check(2,i+' ≤ '+limit,i<=limit)){
        if(check(3,i+' == '+target,i===target)){
          step(4,skip?'continue 跳到更新式':'break 直接退出循环')
          if(!skip)break
        }else{
          sum+=i;step(5,'累加 '+i)
        }
        i++;step(2,'执行更新式 i++')
      }
      return finish(7)
    }
    case 'c.flow.early':
      start(0)
      while(check(2,i+' < 3',i<3)){
        if(check(3,i+' == 1',i===1))return finish(4,-1)
        sum+=2;step(5,'累加 2')
        i++;step(6,'i 自增')
      }
      return finish(8)
    default:throw Error('缺少执行轨迹 '+id)
  }
}
