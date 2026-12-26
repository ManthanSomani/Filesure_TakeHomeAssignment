// Loopback-only preview. Test inputs are served from memory and never replace the original.
const http = require('node:http')
const {readFileSync} = require('node:fs')
const types = {
  'index.html':'text/html', 'style.css':'text/css', 'app.js':'text/javascript',
  'story.html':'text/html','landing.css':'text/css','landing.js':'text/javascript',
  'model.js':'text/javascript','filings.json':'application/json'
}
const examples = {
  empty: '{"company":"Example","filings":[]}',
  invalid: '{',
  long: JSON.stringify({company:'X'.repeat(5000),filings:[{}]}),
  many: JSON.stringify({company:'Example',filings:Array(2000).fill({})}),
  changed: readFileSync('filings.json','utf8').replace('8.91','891'),
  unavailable: null
}
const port = 8132
http.createServer((req,res) => {
  const match = /^\/(?:(empty|invalid|long|many|changed|unavailable)\/)?([a-z.]+)?$/.exec(req.url)
  const [,fixture,file=fixture ? 'story.html' : 'index.html'] = match || []
  if (!match || !Object.hasOwn(types,file)) return res.writeHead(404).end()
  if (fixture && file === 'index.html') return res.writeHead(302,{Location:'/'}).end()
  const mock = fixture && file === 'filings.json'
  if (mock && fixture === 'unavailable') return res.writeHead(503).end()
  try {
    const body = mock ? examples[fixture] : readFileSync(file)
    res.writeHead(200,{'Content-Type':types[file]+'; charset=utf-8','Cache-Control':'no-store'}).end(body)
  } catch { res.writeHead(404).end() }
}).listen(port,'127.0.0.1',()=>console.log('Local preview at http://127.0.0.1:'+port+'/'))
