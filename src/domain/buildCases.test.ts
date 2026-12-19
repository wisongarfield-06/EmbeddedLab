import {it,expect} from 'vitest'
import {buildCase,prototype} from './buildCases'

it('keeps the declaration even when the definition is removed',()=>{
  expect(buildCase(0).source).toBe(prototype)
  expect(buildCase(0).outcome).toBe('链接失败')
  expect(buildCase(1).symbol).toBe('T read_pin')
  expect(buildCase(1).outcome).toBe('构建成功')
})
it('distinguishes a conflicting prototype from an explicit preprocessor error',()=>{
  expect(buildCase(2).source).toContain('int n')
  expect(buildCase(2).outcome).toBe('编译失败')
  expect(buildCase(3).outcome).toBe('预处理失败')
  for(const m of [2,3]){
    expect(buildCase(m).result).toBe('未执行')
    expect(buildCase(m).symbol).toBe('未生成')
  }
})
