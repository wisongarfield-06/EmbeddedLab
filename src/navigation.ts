import {writingTasks,writingPath} from './domain/writing'
import { allLessons } from './domain/cLessons'
import { questions } from './domain/practice'

export const practicePath = (id:string) => id===questions[0].id ? 'practice' as const : `practice/${id}` as const
export const pointerPath=(id:string)=>`pointer/${id}` as const
export const dmaPath=(id:string)=>`dma/${id}` as const
export const deadlockPath=(id:string)=>`deadlock/${id}` as const
export const semaphorePath=(id:string)=>`semaphore/${id}` as const
export const mutexPath=(id:string)=>`mutex/${id}` as const
export const schedulePath=(id:string)=>`schedule/${id}` as const
export const irqPath=(id:string)=>`irq/${id}` as const
export const ringPath=(id:string)=>`ring/${id}` as const
export const stackPath=(id:string)=>`stack/${id}` as const
export const bitPath=(id:string)=>`lab/${id}` as const
export const routes = [...writingTasks.map((_,i)=>writingPath(i)),...questions.filter(q=>q.group==='位运算').map(q=>bitPath(q.id)),'dma',...questions.filter(q=>q.group==='DMA').map(q=>dmaPath(q.id)),'deadlock',...questions.filter(q=>q.group==='死锁').map(q=>deadlockPath(q.id)),'semaphore',...questions.filter(q=>q.group==='信号量').map(q=>semaphorePath(q.id)),'mutex',...questions.filter(q=>q.group==='互斥锁').map(q=>mutexPath(q.id)),'schedule',...questions.filter(q=>q.group==='任务调度').map(q=>schedulePath(q.id)),'irq',...questions.filter(q=>q.group==='中断与抢占').map(q=>irqPath(q.id)),'ring',...questions.filter(q=>q.group==='环形缓冲区').map(q=>ringPath(q.id)),'stack',...questions.filter(q=>q.group==='栈与函数调用').map(q=>stackPath(q.id)),'pointer',...questions.filter(q=>q.group==='指针与数组').map(q=>pointerPath(q.id)),...allLessons.map(item=>item.path), ...questions.map(item=>practicePath(item.id)), 'learn/1', 'learn/2', 'learn/3', 'lab', 'backup', 'stats', 'review', 'history', 'favorites', 'mastered'] as const
export type Route = typeof routes[number]

export function parseRoute(hash: string): Route {
  return routes.find(route => hash === '#/' + route) ?? 'practice'
}

export function readRoute(): Route {
  const route = parseRoute(location.hash)
  if (location.hash !== '#/' + route) location.replace('#/' + route)
  return route
}

export function go(route: Route) {
  location.hash = '/' + route
}
