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
    example:'(flags & 0x08u) != 0u  // 检查 bit 3', tip:'掩码检测的结果可能是 8。直接与 1 比较会漏判，应判断是否非零。'},
  {"id": "c.bits.clear", "title": "清除单个位", "op": "&~", "input": 182, "mask": 4,
    "rule": "先对掩码取反，再与原值按位与。低八位保留掩码为 0xFB。",
    "example": "0xB6u & ~0x04u", "tip": "这里只显示低八位。~0x04u 会对 unsigned int 的全部值位取反。"},
  {"id": "c.bits.multiSet", "title": "同时启用两路", "op": "|", "input": 32, "mask": 5,
    "rule": "0x05 同时选中 bit 2 与 bit 0。按位或保留原来为 1 的位。",
    "example": "0x20u | 0x05u", "tip": "同一掩码重复置位，第二次不会改变结果。"},
  {"id": "c.bits.idempotent", "title": "重复置位", "op": "|", "input": 147, "mask": 17,
    "rule": "掩码中的两个 1 都已包含在原值里，所以没有新增置位。",
    "example": "0x93u | 0x11u", "tip": "已有的 1 可能引发进位，加法无法保证其他位不变。"},
  {"id": "c.bits.clearField", "title": "清空字段", "op": "&~", "input": 237, "mask": 56,
    "rule": "0x38 选中连续三位。取反后的低八位为 0xC7，0xED 清除该字段后得到 0xC5。",
    "example": "unsigned x = 0xEDu;", "tip": "若 x 的高位也有数据，直接与 0xC7u 会清除高位。"},
  {"id": "c.bits.flip", "title": "同时翻转两位", "op": "^", "input": 170, "mask": 129,
    "rule": "掩码为 1 的两处各自取反，其他六位保持不变。",
    "example": "0xAAu ^ 0x81u", "tip": "用相同掩码再异或一次即可复原。"},
  {"id": "c.bits.diff", "title": "查找变化位", "op": "^", "input": 89, "mask": 81,
    "rule": "两次读数按位异或，结果中的 1 标出发生变化的位置。",
    "example": "0x59u ^ 0x51u", "tip": "要判断由 0 变 1 还是由 1 变 0，还需对照至少一次读数。"},
  {"id": "c.bits.high", "title": "提取高半字节", "op": "&", "input": 172, "mask": 240,
    "rule": "按位与可以筛出字段，但不会把它移动到最低位。",
    "example": "0xACu & 0xF0u", "tip": "对掩码结果再右移 4 位，即 (x & 0xF0u) >> 4。"},
  {"id": "c.bits.any", "title": "任一与全部命中", "op": "&", "input": 18, "mask": 6,
    "rule": "0x12 与 0x06 的交集是 0x02。至少命中一位，但没有全部命中。",
    "example": "unsigned x = 0x12u, m = 0x06u;", "tip": "只有 bit 0 单独命中时，掩码结果才恰好是 1。"},
  {"id": "c.bits.all", "title": "全命中条件", "op": "&", "input": 214, "mask": 66,
    "rule": "原值 0xD6 与掩码 0x42 不同，但按位与得到 0x42，选中的两位均命中。",
    "example": "0xD6u & 0x42u", "tip": "用 (x & m) == m 比较选中部分和掩码。"},
  {"id": "c.bits.zero", "title": "零掩码边界", "op": "&", "input": 165, "mask": 0,
    "rule": "零掩码与任何值按位与都得到 0。此时全命中等式成立，但没有实际选中任何标志位。",
    "example": "unsigned x = 0xA5u, m = 0u;", "tip": "先确认掩码非零，再检查 (x & m) == m。"}
] as const

export const bitLessons = topics.map(topic=>{
  const q=questions.find(item=>item.id===topic.id)
  if(!q) throw Error('缺少关联练习 '+topic.id)
  return {...topic,q,path:`learn/bits/${topic.id}` as const}
})
export type BitLesson = typeof bitLessons[number]
export function combine(x:number,mask:number,op:BitLesson['op']) {
  return op==='&~' ? x & ~mask : op==='|' ? x|mask : op==='&' ? x&mask : x^mask
}
