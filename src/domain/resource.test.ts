import {expect,it} from 'vitest'
import cases from '../../content/resource-cases.json'
import {questions,resourceTopic} from './practice'

const items=questions.filter(q=>q.group===resourceTopic)
it('keeps resource diagnostics and fixes aligned to the defective statement',()=>{
  expect(items.map(q=>q.id)).toEqual(Object.keys(cases))
  const lines=['if (stop) return -2;', 'if (!q) return -2;', 'if (stop) p = NULL;',
    'if (stop) { free(q); return -3; }','free(p);','free(q);','free(view);',
    'return *p;','int v = *q;','*p = 0;']
  items.forEach((q,i)=>{
    const c=cases[q.id as keyof typeof cases]
    expect(q.expression.split('\n')[c.line-1].trim()).toBe(lines[i])
    expect(q.options.find(o=>o.id===q.correctIds[0])?.value).toContain('第 '+c.line+' 行')
    expect(q.explanation).toContain(c.trigger)
  })
})
it('has a balanced trace for every success, interruption and failed allocation',()=>{
  for(const c of Object.values(cases)){
    expect(c.tests.map(t=>t.fail)).toContain(1)
    for(const t of c.tests){
      const live=new Set<string>()
      for(const event of t.events){
        if(event==='P'||event==='Q'){
          expect(live.has(event)).toBe(false)
          live.add(event)
        }else if(event==='X'||event==='Y'){
          expect(t.fail).toBe(event==='X'?1:2)
        }else expect(live.delete(event.toUpperCase())).toBe(true)
      }
      expect(live.size).toBe(0)
    }
  }
})
