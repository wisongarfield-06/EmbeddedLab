const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict')
const html = fs.readFileSync('prototype/index.html','utf8')
const node = () => ({focus(){},setAttribute(){},classList:{toggle(){}},querySelector:()=>({})})
const nodes = {m:{children:Array.from({length:8},node)}}
const choices = Array.from({length:3},node)
const document = {
  getElementById:id=>nodes[id]??=node(),
  querySelectorAll:selector=>selector==='.choice'?choices:[]
}
const ctx = vm.createContext({document,window:{scrollTo(){}}})
const run = code => vm.runInContext(code,ctx)
run(html.split('<script>')[1].split('</script>')[0])
assert.match(nodes.app.innerHTML,/提交答案/)
run('grade()')
assert.match(nodes.feedback.textContent,/请先/)
for(let i=0;i<3;i++){
  run(`show('A',${i})`)
  assert.ok(nodes.app.innerHTML.includes('<h1>'+run(`topics[${i}]`)+'</h1>'))
  run(`show('B');selectOption(${i});grade()`)
  assert.equal(nodes.feedback.textContent.startsWith('答对'),i===1)
}
run("show('C')")
const toggle=nodes.app.innerHTML.match(/aria-label="bit 2" onclick="([^"]+)"/)[1]
run(toggle)
assert.match(nodes.out.textContent,/0x12$/)
run(nodes.app.innerHTML.match(/onclick="([^"]+)">复位/)[1])
assert.match(nodes.out.textContent,/0x16$/)
for(let i=0;i<256;i++){
  run('mask='+i+';draw()')
  assert.equal(parseInt(nodes.out.textContent.split(' = ')[1],16),18|i)
  assert.equal(nodes.y.innerHTML.replace(/<[^>]*>/g,''),(18|i).toString(2).padStart(8,'0'))
}
console.log('PASS: lessons, empty and all answers, toggle, reset, 256 masks')
