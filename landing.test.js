const test = require('node:test')
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const vm = require('node:vm')
const script = readFileSync('landing.js','utf8')
const css = readFileSync('landing.css','utf8')
const html = readFileSync('index.html','utf8')
const story = readFileSync('story.html','utf8')

// Exercise the actual event handlers. The preference and animation clock are
// test inputs, so these tests never change a user's display settings.
function simulate({reduced=false,touch=false,hash=''}={}) {
  const area = new EventTarget(), media = new EventTarget()
  const window = new EventTarget(), document = new EventTarget()
  const classes = new Set()
  const spot = {style:{},classList:{add:name=>classes.add(name),remove:name=>classes.delete(name)}}
  const form = new EventTarget(), input = new EventTarget(), results = new EventTarget()
  const feedback = {}, opened = []
  form.elements = {mode:{value:'company'}}
  input.value = ''
  input.setAttribute = (key,value)=>input[key]=value
  input.removeAttribute = key=>delete input[key]
  input.focus = ()=>input.dispatchEvent(new Event('focus'))
  results.children = Array.from(html.matchAll(/role="option"[^>]+id="([^"]+)" href="([^"]+)"><strong>([^<]+)/g),
    ([,id,url,name])=>({id,querySelector:()=>({textContent:name}),setAttribute(){},click:()=>opened.push(url)}))
  form.querySelector = key=>({'#query':input,'#results':results,'#feedback':feedback})[key]
  const shortcuts = new EventTarget()
  document.querySelector = selector => ({'.spot':spot,'.landing-main':area,'#lookup':form,
    '.shortcuts':shortcuts,'#help':new EventTarget()})[selector]
  window.matchMedia = query => {
    assert.match(query,/\(hover: hover\) and \(pointer: fine\) and \(prefers-reduced-motion: no-preference\)/)
    media.matches = !reduced && !touch
    return media
  }
  const frames = new Map(), redirects = []
  let id = 0
  const context = {
    window,document,matchMedia:window.matchMedia,
    location:{hash,search:'',replace:url=>redirects.push(url)},
    requestAnimationFrame:cb=>{frames.set(++id,cb);return id},
    cancelAnimationFrame:key=>frames.delete(key)
  }
  vm.runInNewContext(script,context)
  return {
    spot,frames,redirects,media,window,area,normaliseName:context.normaliseName,
    form,input,results,feedback,opened,shortcuts,
    on:()=>classes.has('lit'),
    move:(clientX,clientY,pointerType='mouse')=>area.dispatchEvent(
      Object.assign(new Event('pointermove'),{clientX,clientY,pointerType})),
    paint:()=>{for (const [key,cb] of frames){frames.delete(key);cb()}}
  }
}

test('the landing header opens the sample and keeps the section links on the profile',()=>{
  assert.match(html,/id="read" href="story.html"/)
  assert.match(story,/class="brand" href="index.html"/)
  const header = html.split('</header>')[0]
  assert.match(header,/class="sample" href="story.html"/)
  assert.doesNotMatch(header,/story\.html#|filings\.json/)
  for (const id of ['overview','financials','years','notes']) {
    assert.ok(story.includes('href="#'+id+'"'))
    assert.ok(story.includes('id="'+id+'"'))
  }
  assert.doesNotMatch(html,/This sample covers one fictional company|aria-describedby="coverage"/)
  assert.match(story,/<span class="fiction">Fictional data<\/span>/)
  assert.doesNotMatch(html,/class="scope"/)
  assert.ok(html.includes(JSON.parse(readFileSync('filings.json')).company))
})

test('header shortcuts switch the visible suggestions and clear the previous search',()=>{
  const {shortcuts,input,results}=simulate()
  for(const [mode,count] of [['director',3],['company',1]]) {
    input.value='unmatched'
    shortcuts.dataset={mode}
    shortcuts.dispatchEvent(new Event('click'))
    assert.equal(input.value,'')
    assert.equal(results.children.filter(x=>!x.hidden).length,count)
    assert.equal(input['aria-expanded'],'true')
  }
})

test('profile search keeps every match on the same page',()=>{
  const options = markup=>Array.from(markup.matchAll(/role="option"[^>]+href="([^"]+)"><strong>([^<]+)/g),
    ([,url,name])=>[name,url])
  assert.deepEqual(options(story),options(html).map(([name,url])=>[name,url.split('story.html')[1] || '#overview']))
  assert.match(story,/<select name="mode" aria-label="Search for">/)
  assert.match(story,/<script defer src="landing.js"/)
})

test('old fragments redirect once and the local skip link stays on the landing page',()=>{
  for(const hash of ['#fy2021','#row18','#unit','#overview','#notes','#financials','#years','#loan','#gap','#top'])
    assert.deepEqual(simulate({hash}).redirects,['story.html'+hash])
  for(const hash of ['','#query','#read','#unknown']) assert.deepEqual(simulate({hash}).redirects,[])
})

test('the search menu and Try shortcuts point to the named company and original director rows',()=>{
  const {company,filings} = JSON.parse(readFileSync('filings.json'))
  const destinations = new Map([[company,'story.html']])
  filings.forEach((row,index)=>{
    if (row.directors) for (const name of row.directors) destinations.set(name,'story.html#row'+(index+1))
    if (row.name) destinations.set(row.name,'story.html#row'+(index+1))
  })
  const options = Array.from(html.matchAll(/<a role="option"[^>]+href="([^"]+)"><strong>([^<]+)<\/strong><small>([^<]+)</g))
  assert.equal(options.length,destinations.size)
  for (const [,url,name,caption] of options) {
    assert.equal(url,destinations.get(name))
    if (name !== company) assert.ok(caption.includes(filings[Number(url.split('#row')[1])-1].id))
    destinations.delete(name)
  }
  const examples = html.split('class="examples">')[1].split('</div>')[0]
  const links = Array.from(examples.matchAll(/href="([^"]+)">([^<]+)</g))
  assert.equal(links.length,3)
  for (const [,url,label] of links) assert.ok(options.some(([,href,name])=>href===url && name.startsWith(label)))
})

test('company name matching handles abbreviations, spacing and capitalisation',()=>{
  const {normaliseName} = simulate()
  const {company} = JSON.parse(readFileSync('filings.json'))
  assert.equal(normaliseName('  TARANGINI   Packaging Pvt. Ltd. '),normaliseName(company))
  assert.equal(normaliseName('Farah  KHAN'),'farah khan')
})

test('only submit a unique name match, never a blank, invalid or ambiguous query',()=>{
  const {form,input,results,feedback,opened} = simulate()
  function submit(value) {
    input.value = value
    input.dispatchEvent(new Event('input'))
    form.dispatchEvent(new Event('submit'))
  }
  submit('   ')
  assert.equal(results.hidden,false)
  for (const text of ['123','...','missing','<b>Tarangini</b>','x'.repeat(5000)]) {
    submit(text)
    assert.equal(results.hidden,true)
    assert.ok(feedback.textContent)
  }
  assert.match(feedback.textContent,/100 characters/)
  form.elements.mode.value = 'director'
  submit('a')
  assert.equal(results.children.filter(x=>!x.hidden).length,3)
  assert.deepEqual(opened,[])
  submit('rao')
  form.elements.mode.value = 'company'
  submit('paCKaGing')
  assert.deepEqual(opened,['story.html#row11','story.html'])
})

test('reduced-motion and coarse pointers keep a static grid',()=>{
  assert.match(css,/\.spot\s*\{\s*display:none/)
  assert.match(css,/@media \(hover:hover\) and \(pointer:fine\) and \(prefers-reduced-motion:no-preference\)/)
  for (const input of [{reduced:true},{touch:true}]) {
    const ui=simulate(input)
    ui.move(80,45)
    assert.equal(ui.frames.size,0)
    assert.equal(ui.on(),false)
  }
})

test('pointer bursts coalesce, use the last coordinate and stop when idle',()=>{
  const ui=simulate()
  for (let x=0;x<100;x++) ui.move(x,205)
  assert.equal(ui.frames.size,1)
  ui.paint()
  assert.equal(ui.spot.style.transform,'translate3d(99px,205px,0)')
  assert.equal(ui.spot.style.backgroundPosition,'-19px -5px')
  assert.equal(ui.on(),true)
  assert.equal(ui.frames.size,0)
  ui.move(2,9)
  ui.area.dispatchEvent(new Event('pointerleave'))
  assert.equal(ui.frames.size,0)
  assert.equal(ui.on(),false)
})

test('changing motion preference, hybrid touch and focus loss clear the highlight',()=>{
  const ui=simulate()
  const light=()=>{ui.move(11,22);ui.paint();assert.equal(ui.on(),true)}
  light()
  ui.move(33,44,'touch')
  assert.equal(ui.on(),false)
  light()
  ui.window.dispatchEvent(new Event('blur'))
  assert.equal(ui.on(),false)
  light()
  ui.move(55,66)
  ui.media.matches=false
  ui.media.dispatchEvent(new Event('change'))
  ui.move(77,88)
  assert.equal(ui.frames.size,0)
  assert.equal(ui.on(),false)
  ui.media.matches=true
  ui.media.dispatchEvent(new Event('change'))
  light()
})
