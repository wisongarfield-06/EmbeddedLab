export const squareCases = [
  {name:'无括号',body:'x * x',grouped:'(36 / 1) + (2 * 1) + 2',result:40,why:'参数中的加号留在外面，乘除先结合。'},
  {name:'只包参数',body:'(x) * (x)',grouped:'(36 / 3) * 3',result:36,why:'每份参数都得到 3，但乘除同级，从左结合。'},
  {name:'两层括号',body:'((x) * (x))',grouped:'36 / (3 * 3)',result:4,why:'整个乘积都在括号里，除数是 9。'}
] as const

// Only substitute the single parameter in the three fixed SQR examples.
export const squareExpansion=(body:string)=>'36 / '+body.replaceAll('x','1 + 2')
