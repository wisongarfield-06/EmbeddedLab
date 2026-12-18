import { questions } from './practice'

const topics = [
  {id:'c.bit.set.001', title:'用掩码置位', op:'|', input:0x12, mask:4,
    rule:'按位或 OR 遇到 1 就置位。掩码为 0 的位置保留原值。',
    example:'x |= 1u << 2;  // 将 bit 2 置 1', tip:'重复置位不会翻转。试着选一个原本就是 1 的位。'},
  {id:'c.mask', title:'取出低四位', op:'&', input:0xAB, mask:15,
    rule:'按位与 AND 只保留掩码覆盖的位。低四位都是 1 的掩码是 0x0F。',
    example:'low = x & 0x0Fu;  // 只读低四位', tip:'换成 0xF0 会保留高四位。要把它们移到低四位，还需要右移 4 位。'},
  {id:'c.toggle', title:'翻转指定位', op:'^', input:5, mask:1,
    rule:'按位异或 XOR 在掩码为 1 处翻转，在掩码为 0 处保持原值。',
    example:'x ^= 1u;  // 翻转 bit 0', tip:'同一位翻转两次就会复原。如果只想把它置 1，请用按位或。'},
  {id:'c.flags', title:'判断标志位', op:'&', input:10, mask:8,
    rule:'把目标位单独取出。结果非零，表示该位为 1。最低位从 bit 0 开始编号。',
    example:'(flags & 0x08u) != 0u  // 检查 bit 3', tip:'掩码检测的结果可能是 8。直接与 1 比较会漏判，应判断是否非零。'}
] as const

export const bitLessons = topics.map(topic=>{
  const q=questions.find(item=>item.id===topic.id)
  if(!q) throw Error('缺少关联练习 '+topic.id)
  return {...topic,q,path:`learn/bits/${topic.id}` as const}
})
export type BitLesson = typeof bitLessons[number]
export function combine(x:number,mask:number,op:BitLesson['op']) {
  return op==='|' ? x|mask : op==='&' ? x&mask : x^mask
}
