export const linkCases = [
  {label:'共享',a:'int level = 7;',b:'extern int level;',left:'外部定义 · 7',right:'引用 level',result:'匹配成功 · 返回 7',detail:'b.c 的引用由 a.c 的定义满足，读取同一对象。',valid:true},
  {label:'缺定义',a:'static int level = 7;',b:'extern int level;',left:'内部定义 · 7',right:'引用 level',result:'缺少外部定义',detail:'a.c 的内部定义不能满足 b.c 的外部引用。常见链接器报告未定义引用。',valid:false},
  {label:'重复',a:'int level = 7;',b:'int level = 9;',left:'外部定义 · 7',right:'外部定义 · 9',result:'外部定义重复',detail:'两个翻译单元都提供了同名外部定义。常见链接器报告重复定义，不能推断返回值。',valid:false},
  {label:'独立',a:'static int level = 7;',b:'static int level = 9;',left:'内部定义 · 7',right:'内部定义 · 9',result:'独立对象 · 返回 9',detail:'每个翻译单元各有一份对象。read_level 位于 b.c，只读取本单元的 9。',valid:true},
] as const
