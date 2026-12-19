// Offline summary of the fixtures in scripts/check_gcc_build.py.
export const outcomes=['预处理失败','编译失败','链接失败','构建成功'] as const
export const prototype='int read_pin(void);'
export const definitions=['','int read_pin(void) { return 7; }','int read_pin(int n) { return n; }','#error bad_mode']
export const files=[
  {name:'pin.h',source:prototype},
  {name:'main.c',source:'#include "pin.h"\nint main(void) { return read_pin() != 7; }'},
  {name:'pin.c',source:'#include "pin.h"\n#if MODE == 1\n'+definitions[1]+'\n#elif MODE == 2\n'+definitions[2]+'\n#elif MODE == 3\n'+definitions[3]+'\n#endif'}
]
export function buildCase(mode:number){
  const pre=mode!==3
  const compiled=mode===0||mode===1
  const linked=mode===1
  return {
    outcome:!pre?outcomes[0]:!compiled?outcomes[1]:!linked?outcomes[2]:outcomes[3],
    source:pre?[prototype,definitions[mode]].filter(Boolean).join('\n'):'#error bad_mode',
    symbol:!compiled?'未生成':linked?'T read_pin':'无 read_pin',
    result:!compiled?'未执行':linked?'生成 app，返回 0':'undefined reference to read_pin',
    why:[
      '头文件只提供声明。MODE 为 0 时没有函数体，链接器找不到定义。',
      'pin.o 提供定义，满足 main.o 的引用。函数返回 7，main 返回 0。',
      '头文件声明不接收参数，定义却要求一个 int。同一文件中类型冲突。',
      '命中 #error，预处理停止。先检查传给 pin.c 的 MODE。'
    ][mode]
  }
}
