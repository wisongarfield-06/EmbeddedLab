// Copy the single Vite entry and stylesheet into an offline review file.
import {readFile,writeFile} from 'node:fs/promises'
const read = file => readFile('dist/'+file,'utf8')
let html = await read('index.html')
const entry = html.match(/<script [^>]*src="\.\/(assets\/[\w.-]+\.js)"[^>]*><\/script>/)
const style = html.match(/<link [^>]*href="\.\/(assets\/[\w.-]+\.css)"[^>]*>/)
if(!entry || !style) throw Error('Expected one JS and CSS entry')
const code = await read(entry[1])
const css = await read(style[1])
if (/<\/script/i.test(code) || /<\/style/i.test(css)) throw Error('Unsafe inline delimiter')
html = html.replace(entry[0],()=>'<script type="module">'+code+'</script>')
  .replace(style[0],()=>'<style>'+css+'</style>')
const licenses = await Promise.all(['react','react-dom','scheduler'].map(async name =>
  name + '\n' + await readFile('node_modules/'+name+'/LICENSE','utf8')
))
const notices = licenses.join('\n')
await writeFile('dist/NOTICES.txt',notices)
await writeFile('dist/EmbeddedLab.html',html+'\n<!--\n'+notices+'\n-->')
