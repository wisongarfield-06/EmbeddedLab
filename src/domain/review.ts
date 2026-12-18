import { questions, questionKey, type Attempt, type Question } from './practice'

export type Marks = Record<string,string>
export const starKey = (q:Question) => 'star:'+questionKey(q)
export const masteryKey = (q:Question) => 'mastered:'+questionKey(q)
export const attemptKey = (a:Attempt) => a.questionId+'@'+a.version
export const roundOf = (a:Attempt) => Number(a.id.split(':').at(-1))
export const day = 24*60*60*1000

export function summarize(attempts:Attempt[],marks:Marks) {
  const grouped = new Map<string,Attempt[]>()
  for(const a of attempts) {
    const key=attemptKey(a)
    const entries=grouped.get(key) ?? []
    entries.push(a)
    grouped.set(key,entries)
  }
  return questions.map(q=>{
    const history=(grouped.get(questionKey(q)) ?? []).sort((a,b)=>roundOf(b)-roundOf(a))
    const latest=history.at(0)
    const mistakes=history.filter(a=>!a.correct)
    const lastMiss=mistakes.at(0)
    const mastered=!!lastMiss && marks[masteryKey(q)]===lastMiss.id
    const due=latest && lastMiss && !mastered ? latest.time+(latest.correct?day:0) : null
    return {q,latest,lastMiss,wrong:mistakes.length,mastered,due,starred:!!marks[starKey(q)]}
  })
}
