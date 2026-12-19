export const paths=['扩容成功','扩容失败','首次失败'] as const
export type Path=typeof paths[number]
export type Step=0|1|2|3

export function allocationView(path:Path,step:Step){
  const failed=path==='首次失败'
  const grown=!failed && step>=1 && path==='扩容成功'
  const live=!failed && step<2
  const capacity=live?(grown?6:4):0
  const owner=live?(grown?'p → B':'p → A'):'p = NULL'
  const bytes=live?(grown?[...'UART','?','?']:[...'UART']):[]
  const code=step===0?'p = malloc(4);':step===1?'tmp = realloc(p, 6);':step===2?'free(p); p = NULL;':'/* 已拦截 */'
  const note=failed?'首次分配返回空指针，停止写入和扩容。没有新块需要释放。'
    :step===0?'申请成功，已写入 UART 四字节。先预测扩容后由谁持有数据。'
    :step===1?(grown?'tmp 非空，执行 p = tmp。旧对象 A 失效，B 保留前四字节，? 表示尚未初始化。'
      :'tmp 为 NULL，原块 A 仍由 p 持有。容量保持 4 B，不能写入第 5 个字节。')
    :step===2?'已释放 '+(grown?'B':'A')+' 并清空 p。原来的别名不可再用。'
    :'旧别名指向的对象已失效。再次释放会导致未定义行为，本演示不执行该操作。'
  return {capacity,bytes,owner,code,note,live,failed,
    status:failed?'未分配':step===3?'拦截重复释放':step===2?'已释放':grown?'B · 新块':'A · 原块'}
}
