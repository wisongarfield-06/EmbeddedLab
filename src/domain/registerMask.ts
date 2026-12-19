// Abstract eight-bit register. No concurrent events or mixed-semantics fields.
export function replaceMode(old:number,mode:number){
  if(!Number.isInteger(mode)||mode<0||mode>7)return null
  return (old & ~0x1c) | (mode<<2)
}
export function clearFlags(pending:number,write:number){
  return pending & ~write
}
