const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const html=fs.readFileSync('prototype/index.html','utf8')
const nodes={}, document={getElementById:id=>nodes[id]??={children:Array.from({length:8},()=>({focus(){}}))},querySelectorAll:()=>[]}
const ctx=vm.createContext({document}),run=code=>vm.runInContext(code,ctx)
run(html.split('<script>')[1].split('</script>')[0].replaceAll('document.body.className=mode',''))
function click(id,n){
 const handler=[...nodes[id].innerHTML.matchAll(/onclick="([^"]+)"/g)][n][1]
 run(handler.replaceAll('&quot;','"'))
}
click('app',3)
assert.match(nodes.app.innerHTML,/LESSON　03/)
click('app',0)
for(let n=0;n<3;n++){
 click('app',n)
 assert.equal(nodes.feedback.textContent.startsWith('答对'),n===1)
}
click('app',4)
click('m',5)
assert.match(nodes.out.textContent,/0x12$/)
click('app',0)
assert.match(nodes.out.textContent,/0x16$/)
for(let i=0;i<256;i++){
 run('mask='+i+';draw()')
 assert.equal(parseInt(nodes.out.textContent.split(' = ')[1],16),18|i)
 assert.equal(nodes.y.innerHTML.replace(/<[^>]*>/g,''),(18|i).toString(2).padStart(8,'0'))
}
console.log('PASS: lesson, answer options, toggling, reset, all 256 OR masks')
