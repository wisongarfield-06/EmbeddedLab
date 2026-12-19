export const orders=[
  ['tag','id','len'],['id','len','tag'],['tag','len','id']
] as const
type Field=typeof orders[number][number]
export const widths={tag:1,id:4,len:2}
export function layout(fields:readonly Field[]){
  const bytes:(Field|'间隙'|'尾补')[]=[]
  for(const name of fields){
    const size=widths[name]
    while(bytes.length%size)bytes.push('间隙')
    for(let i=0;i<size;i++)bytes.push(name)
  }
  const alignment=Math.max(1,...fields.map(name=>widths[name]))
  while(bytes.length%alignment)bytes.push('尾补')
  return bytes
}
