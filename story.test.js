const test = require('node:test')
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {createHash} = require('node:crypto')
const {asRupees, isoDate, fiscalStart, prepare, readStory} = require('./model')
const raw = readFileSync('filings.json','utf8')
const {filings} = JSON.parse(raw)
const reviewed = readFileSync('story.html','utf8').split('id="reviewed">')[1].split('</script>')[0]
const {years} = readStory(raw, reviewed)

test('originals unchanged and offline snapshot matches', () => {
  const hash = file => createHash('sha256').update(readFileSync(file)).digest('hex')
  assert.equal(hash('filings.json'),'ba2e47f2f4185975d3f34483f1397baf8e0a6db06c57d84d1baddd862dadff1c')
  assert.equal(hash('Project-Brief.pdf'),'c7653f276e8d2698c1e1621ab97895e4a8d7f34db38fd88611fa710e446383f9')
  assert.deepEqual(JSON.parse(reviewed), JSON.parse(raw))
  const template = readFileSync('page.html','utf8')
  const normalize = text => text.replace(/\r\n/g, '\n')
  const built = readFileSync('story.html','utf8')
  const menu = built.match(/<div id="results"[\s\S]*?<\/div>/)[0]
  const homeMenu = readFileSync('index.html','utf8').match(/<div id="results"[\s\S]*?<\/div>/)[0]
  assert.equal(normalize(menu.replace('href="#overview"', 'href="story.html"').replaceAll('href="#row','href="story.html#row')),normalize(homeMenu))
  assert.equal(normalize(built.replace(menu,'<!-- search results -->')),normalize(template.replace('<!-- reviewed -->',()=>raw)), 'Run node build.js after changing page.html')
})

test('every row is reachable, including duplicate and superseded accounts', () => {
  assert.deepEqual(years.map(y => y.records.map(r => r.row)), [[1,2,3],[4,5],[6,7,8],[15,9,10],[11,12],[13,14],[16,17],[18],[19]])
  assert.equal(new Set(filings.map(r => r.id)).size,18)
  assert.deepEqual(years.flatMap(y=>y.records.filter(r=>r.duplicate).map(r=>r.row)),[8])
  assert.equal(years[5].selected.raw.id,'S1171')
})

test('all FY values match independently reconciled rupees, even in reverse source order', () => {
  const expected = [[1840000,-310000],[9640000,410000],[21470000,1820000],[19830000,-2260000],
    [null,null],[41290000,2980000],[63800000,5400000],[891000,77000],[112460000,10230000]]
  for (const series of [years,prepare(filings.slice().reverse())])
    assert.deepEqual(series.map(y=>[y.revenue,y.profit]),expected)
})

test('consecutive differences, including both loss crossings and two skipped comparisons', () => {
  assert.deepEqual(years.map(y=>y.change && Object.values(y.change)), [
    null,[7800000,720000],[11830000,1410000],[-1640000,-4080000],null,null,
    [22510000,2420000],[-62909000,-5323000],[111569000,10153000]])
})

test('unit conversion preserves zero, losses and fractional lakhs, rejects invalid amounts', () => {
  assert.equal(asRupees(0,'rupees'),0)
  assert.equal(asRupees(-3.1,'lakhs'),-310000)
  assert.equal(asRupees(.54,'crores'),5400000)
  assert.equal(asRupees(.77,'lakhs'),77000)
  for (const n of [NaN,null,Infinity,'23',1.2,1e20]) assert.throws(()=>asRupees(n,'rupees'))
  assert.throws(()=>asRupees(8.91,'millions'))
})

test('dates and Apr–Mar grouping stay independent of local time', () => {
  assert.equal(isoDate('29/10/2019'),'2019-10-29')
  assert.equal(isoDate('29/02/2020'),'2020-02-29')
  for (const d of ['2019-02-29','2022-13-02','31/04/2024','']) assert.throws(()=>isoDate(d))
  assert.equal(fiscalStart(null,'2021-03-31'),2020)
  assert.equal(fiscalStart(null,'2021-04-01'),2021)
  assert.equal(fiscalStart('2019-20','2021-01-12'),2019)
  assert.throws(()=>fiscalStart('2019-21','2020-03-15'))
})

test('conflicts cannot masquerade as duplicates or revisions', () => {
  assert.throws(()=>prepare([...filings,{...filings[6],profit:42}]),/conflicting/)
  assert.throws(()=>prepare([filings[12],{...filings[13],note:''}]),/review/)
})

test('empty, malformed, very long and changed files get specific messages', () => {
  for (const [input,reason] of [['  ',/empty/],['{',/valid JSON/],['null',/filings array/],
    ['{"filings":[]}',/no filings/],['x'.repeat(250001),/250,000/],
    [JSON.stringify({company:'a'.repeat(5000),filings}),/160 characters/],
    [JSON.stringify({company:'x',filings:Array(501).fill(null)}),/501 rows/],
    [raw.replace('8.91','891'),/differs/],[raw.replace('"crores"','"unknown"'),/unit/],
    [raw.replace('S1001','<img>'),/differs/]])
    assert.throws(()=>readStory(input,reviewed),reason)
})

test('offline startup renders charts, table and timeline from embedded data without fetch', async () => {
  // Stub just the DOM calls needed at startup. Layout and keyboard checks run in a browser.
  const vm = require('node:vm')
  const elements = new Map([['#reviewed',{textContent:reviewed}]])
  const get = selector => {
    if (!elements.has(selector)) elements.set(selector,{})
    return elements.get(selector)
  }
  const context = vm.createContext({
    document:{querySelector:get, querySelectorAll:()=>[], addEventListener:()=>{}},
    enableSearch:form=>{ form.hidden=false },
    window:{addEventListener:()=>{}}, location:{protocol:'file:',hash:''}
  })
  for (const file of ['model.js','app.js'])
    await vm.runInContext(readFileSync(file,'utf8'),context)
  assert.equal(get('article').hidden,false)
  assert.equal(get('#lookup').hidden,false)
  assert.equal(get('h1').textContent,'Tarangini Packaging Private Limited')
  assert.match(get('#incorporation').innerHTML,/11 Jul 2016/)
  assert.match(get('#incorporation').innerHTML,/Meera Joshi, Arvind Rao/)
  assert.match(get('#latest').innerHTML,/30 Oct 2025/)
  assert.match(get('#latest').innerHTML,/₹1,124\.6 lakh/)
  assert.match(get('#latest').innerHTML,/₹102\.3 lakh/)
  assert.equal(get('#charts').innerHTML.match(/class="column /g).length,18)
  assert.equal(get('#timeline').innerHTML.match(/<li>/g).length,19)
  assert.match(get('#figures').innerHTML,/−629\.09/)
  assert.match(get('#figures').innerHTML,/\+1,115\.69/)
})

test('sticky offsets and current section adapt to a wrapped header and horizontal navigation',()=>{
  const vm = require('node:vm')
  let headerHeight=65, horizontal=false, financialTop=129, refresh
  const properties = {}
  const elements = {
    header:{getBoundingClientRect:()=>({height:headerHeight})},
    nav:{getBoundingClientRect:()=>({height:horizontal?45:228})},
    '#overview':{getBoundingClientRect:()=>({top:-350})},
    '#financials':{getBoundingClientRect:()=>({top:financialTop})}
  }
  const links = ['#overview','#financials'].map(hash=>({
    hash,setAttribute(key,value){ this[key]=value },removeAttribute(key){ delete this[key] }
  }))
  const context = vm.createContext({
    document:{
      querySelector:key=>elements[key],querySelectorAll:key=>key==='nav a'?links:[],
      documentElement:{scrollHeight:3500,style:{setProperty:(key,value)=>properties[key]=value}},
      addEventListener(){}
    },
    window:{scrollY:400,innerHeight:780,addEventListener(key,fn){if(key==='resize') refresh=fn}},
    getComputedStyle:()=>({display:horizontal?'flex':'block'}),location:{hash:''}
  })
  const source = readFileSync('app.js','utf8').replace(/\nstart\(\)\s*$/, '\nsetupNavigation()')
  vm.runInContext(source,context)
  assert.equal(properties['--sticky-clearance'],'70px')
  assert.equal(links[0]['aria-current'],'location')
  horizontal=true
  refresh()
  assert.equal(properties['--sticky-clearance'],'115px')
  assert.equal(links[1]['aria-current'],'location')
  headerHeight=118
  financialTop=182
  refresh()
  assert.equal(properties['--header-height'],'118px')
  assert.equal(properties['--sticky-clearance'],'168px')
  assert.equal(links[1]['aria-current'],'location')
})

test('selecting the same source again reopens and centres it without a second browser jump',()=>{
  const vm = require('node:vm')
  let onClick,focused=false,centred=false,prevented=false
  const details = {open:false,querySelector:()=>({focus(){focused=true}})}
  const row = {closest:key=>key==='li'?{classList:{add(){}}}:details,scrollIntoView:options=>{centred=options.block==='center'}}
  const context = vm.createContext({
    document:{
      querySelector:key=>key==='#row11'?row:null, querySelectorAll:()=>[],
      addEventListener:(type,handler)=>{if(type==='click') onClick=handler}
    },
    window:{addEventListener(){}},location:{hash:''}
  })
  const source = readFileSync('app.js','utf8').replace(/\nstart\(\)\s*$/, '\nsetupNavigation()')
  vm.runInContext(source,context)
  context.location.hash='#row11'
  const event={target:{closest:()=>({hash:'#row11'})},preventDefault(){prevented=true}}
  onClick({...event,ctrlKey:true})
  assert.equal(prevented,false)
  onClick(event)
  assert.ok(prevented && focused && centred && details.open)
})

test('each source link points to the numbered row containing that filing ID', () => {
  const html = readFileSync('page.html','utf8')
  const refs = [...html.matchAll(/href="#row(\d+)"[^>]*>(S\d+)/g)]
  assert.equal(refs.length,8)
  for (const [,row,id] of refs) assert.equal(filings[row-1].id,id)
  assert.match(html,/href="filings.json" download="filings.json"/)
})

test('missing company, missing amount and absent records cannot show stale data', () => {
  for (const [data,reason] of [
    [{filings},/name is missing/],
    [{company:'Example'},/filings array/],
    [{company:'Example',filings:[{...filings[1],profit:undefined}]},/amount/]
  ]) assert.throws(()=>readStory(JSON.stringify(data),reviewed),reason)
})
