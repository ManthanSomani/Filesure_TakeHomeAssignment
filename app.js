const $ = sel => document.querySelector(sel)
const buttons = Array.from(document.querySelectorAll('.switch button'))
const lakh = amount => (Math.abs(amount) / 100000).toLocaleString('en-IN', {maximumFractionDigits: 5})
const signed = amount => (amount < 0 ? '−' : '') + lakh(amount)
const fy = year => year + '–' + String(year + 1).slice(2)
const check = year => year === 2023 || year === 2024
const flag = '<i aria-hidden="true" class="warn">!</i>'
const chapters = [
  ['A first year in the red', 'The incorporation filing lists Meera Joshi and Arvind Rao as directors and ₹1 lakh in capital. The annual return shows two shareholders.'],
  ['The first reported profit', 'Revenue rose by ₹78 lakh. A ₹3.1 lakh loss turned into a ₹4.1 lakh profit. The shareholder count stayed at two.'],
  ['Revenue more than doubled', 'Tarangini raised ₹45 lakh through an allotment of 15,000 shares. Two identical sets of accounts count once.'],
  ['Revenue slipped and losses returned', 'Profit fell by ₹40.8 lakh. A ₹120 lakh loan repayment appears before a matching registration. The two may be unrelated.'],
  ['A change of directors', 'Filings on 2 December record Arvind Rao leaving and Farah Khan joining. No accounts are available for this year.'],
  ['Back in profit by 2021–22', 'Revised accounts show a ₹29.8 lakh profit. The missing year makes it impossible to date the turnaround.'],
  ['Revenue passed ₹6 crore', 'Profit rose by ₹24.2 lakh. The annual return lists five shareholders, up from two in the last available return.'],
  ['An unusually low result', 'The accounts say lakhs. Both figures fell by about 98.6%, but a unit error is possible. We kept the filed amounts.'],
  ['The highest figures on record', 'Profit passed ₹1 crore. The previous year’s uncertain unit makes the size of the increase unreliable.']
]

function overview(years) {
  const first = years[0].records.find(r => r.raw.id === 'S1001')
  const last = years.at(-1)
  const date = iso => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', {
    day:'numeric', month:'short', year:'numeric', timeZone:'UTC'
  })
  const rows = pairs => pairs.map(([label, value]) =>
    `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')
  $('#incorporation').innerHTML = rows([
    ['Filed on', date(first.date)],
    ['Initial capital', '₹' + lakh(first.raw.capital_inr) + ' lakh'],
    ['Directors at filing', first.raw.directors.join(', ')]
  ])
  $('#latest').innerHTML = rows([
    ['Filed on', date(last.selected.date)],
    ['Revenue', '₹' + signed(last.revenue) + ' lakh'],
    ['Profit', '₹' + signed(last.profit) + ' lakh']
  ])
}

function graph(years, key, label, color) {
  const amounts = years.map(y => y[key]).filter(v => v !== null)
  const top = Math.max(0, ...amounts)
  const bottom = Math.min(0, ...amounts)
  const range = top - bottom || 1
  const zero = -bottom / range * 100
  const columns = years.map(y => {
    const value = y[key]
    const missing = value === null
    const loss = value < 0
    const warning = y.year === 2023
    const height = Math.abs(value) / range * 100
    const bottomEdge = loss ? zero - height : zero
    const descr = missing ? 'accounts missing' : signed(value) + ' lakh rupees' + (loss ? ', loss' : '')
    return `<a class="column ${warning ? 'uncertain' : ''}" href="#fy${y.year}"
      aria-label="FY ${fy(y.year)}, ${label} ${descr}${warning ? ', unit uncertain' : ''}. See filings">
      ${missing ? '<span class="missing stripe"></span>' :
      `<span class="bar ${loss ? 'loss' : ''}" style="--start:${bottomEdge}%;--length:${height}%">
        <b>${signed(value)}</b></span>`}
      <span class="tick"><span class="narrow">20</span>${fy(y.year).slice(2)}</span>
      <span class="narrow amount ${loss ? 'negative' : ''}">${missing ? 'Missing' : signed(value)}</span></a>`
  }).join('')
  return `<div class="graph ${color}">
    <h3>${label} <small>₹ lakh</small></h3>
    <div class="plot" style="--zero:${zero}%">${columns}</div>
  </div>`
}

function table(years) {
  const change = n => (n > 0 ? '+' : '') + signed(n)
  return `<p>Amounts in ₹ lakh. Change is the difference from the previous financial year. <span class="narrow">Changes appear below each amount. </span>A dash means no comparison is available.</p>
    <table><caption class="sr">Revenue and profit in lakh rupees with annual changes</caption>
    <thead><tr><th scope="col">FY</th><th scope="col">Revenue</th><th class="wide" scope="col">Change<span class="sr"> in revenue</span></th><th scope="col">Profit</th><th class="wide" scope="col">Change<span class="sr"> in profit</span></th></tr></thead>
    <tbody>${years.map(y => `<tr><th scope="row"><a href="#fy${y.year}">${fy(y.year)}</a>${check(y.year) ? ' ' + flag + '<span class="sr">Uncertain comparison</span>' : ''}</th>
      ${!y.selected ? '<td colspan="4">Accounts missing</td>' :
      ['revenue','profit'].map(k => {
        const delta = y.change ? change(y.change[k]) : '—'
        return `<td>${signed(y[k])}<span class="narrow"><span class="sr">Change </span>${delta}</span></td><td class="wide">${delta}</td>`
      }).join('')}
    </tr>`).join('')}</tbody></table>
    <p>${flag} Both changes involving 2023–24 depend on its unverified unit.</p>`
}

function filing(r, selected) {
  const f = r.raw
  const details = {
    'Accounts': `Revenue ${f.revenue}, profit ${f.profit} (${f.unit})`,
    'Annual return': `${f.shareholders} shareholders`,
    'Incorporation': `${f.directors?.join(' and ')} · ₹${f.capital_inr?.toLocaleString('en-IN')} capital`,
    'Share allotment': `${f.shares?.toLocaleString('en-IN')} shares · ₹${f.raised_inr?.toLocaleString('en-IN')} raised`,
    'Loan repaid': `${f.lender} · ₹${f.amount_inr?.toLocaleString('en-IN')}`,
    'Loan registered': `${f.lender} · ₹${f.amount_inr?.toLocaleString('en-IN')}`,
    'Director left': f.name, 'Director joined': f.name
  }
  const note = r.duplicate ? 'Duplicate · counted once' :
    f.form === 'Accounts' && r !== selected ? 'Superseded' :
    f.note === 'Revised' ? 'Revised · used' :
    f.id === 'S1239' ? 'Unit uncertain' : ''
  return `<li><span id="row${r.row}">Row ${r.row} · ${f.id}</span><span>Filed ${f.filed}</span><div><strong>${f.form}</strong> · ${details[f.form]}${note ? ' <em>' + note + '</em>' : ''}</div></li>`
}

function chapter(y,i) {
  const [title, story] = chapters[i]
  const result = y.selected ? `<span>Revenue <strong>₹${lakh(y.revenue)} lakh</strong></span>
    <span>${y.profit < 0 ? 'Loss' : 'Profit'} <strong class="${y.profit < 0 ? 'negative' : ''}">₹${lakh(y.profit)} lakh</strong></span>`
    : '<span>Accounts missing</span>'
  return `<details id="fy${y.year}"><summary>
    <span class="fy">FY ${fy(y.year)}</span>
    <span class="chapter"><strong>${title}</strong>${story}</span>
    <span class="result">${result}</span>
    <span class="sr">Source filings</span>
  </summary><ul>${y.records.map(r => filing(r,y.selected)).join('')}</ul></details>`
}

// Both a specific source row and a whole year can be linked directly.
function followYear() {
  // On direct loads the browser can resolve the fragment before rows exist.
  $('#timeline .linked-row')?.classList.remove('linked-row')
  if (/^#row\d+$/.test(location.hash)) {
    const row = $(location.hash)
    if (!row) return
    const group = row.closest('details')
    group.open = true
    row.closest('li').classList.add('linked-row')
    group.querySelector('summary').focus({preventScroll:true})
    row.scrollIntoView({block:'center'})
    return
  }
  if (!/^#fy\d{4}$/.test(location.hash)) return
  const target = $(location.hash)
  if (target) {
    target.open = true
    target.querySelector('summary').focus({preventScroll: true})
    target.scrollIntoView({block: 'start'})
  }
}

function setupNavigation() {
  const links = Array.from(document.querySelectorAll('nav a'))
  const sections = links.map(link => $(link.hash))
  const header = $('header')
  const nav = $('nav')
  let clearance = 0
  // Use actual heights so a wrapped header and horizontal section links
  // reserve the same space for CSS scrolling and the current-section marker.
  function measureBars() {
    const height = Math.ceil(header.getBoundingClientRect().height)
    const horizontal = getComputedStyle(nav).display === 'flex'
    clearance = height + (horizontal ? Math.ceil(nav.getBoundingClientRect().height) : 0)
    document.documentElement.style.setProperty('--header-height',height+'px')
    document.documentElement.style.setProperty('--sticky-clearance',(clearance+5)+'px')
  }
  const sync = () => {
    const threshold = clearance + 28
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
    // A centred filing can be visible while the preceding section is still
    // at the top of the screen, especially for the incorporation record.
    const linked = $('#timeline .linked-row')?.getBoundingClientRect()
    const readingRow = linked && linked.bottom > threshold && linked.top < window.innerHeight
    const index = readingRow ? sections.indexOf($('#years')) : atEnd ? links.length - 1 :
      Math.max(0, sections.findLastIndex(section => section.getBoundingClientRect().top <= threshold))
    links.forEach((a,i) => {
      if (i === index) a.setAttribute('aria-current','location')
      else a.removeAttribute('aria-current')
    })
  }
  window.addEventListener('scroll', sync, {passive:true})
  if (links.length) {
    measureBars()
    const refresh = () => { measureBars(); sync() }
    window.addEventListener('resize', refresh)
    if (window.ResizeObserver) {
      const observer = new ResizeObserver(refresh)
      observer.observe(header)
      observer.observe(nav)
    }
  }
  window.addEventListener('load', sync)
  window.addEventListener('hashchange', () => { followYear(); sync() })
  document.addEventListener('click', event => {
    const link = event.target.closest('a')
    // Reopening a bookmarked row doesn't fire hashchange. Avoid a second
    // native jump that would put the row behind the mobile navigation.
    if (!link || link.hash !== location.hash || !/^#(?:row\d+|fy\d{4})$/.test(link.hash)) return
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    followYear()
    if (links.length) sync()
  })
  if (location.hash) {
    document.getElementById(location.hash.slice(1))?.scrollIntoView()
    followYear()
  }
  if (links.length) sync()
}

function selectView(active) {
  for (const button of buttons) {
    const selected = button === active
    button.setAttribute('aria-selected', selected)
    button.tabIndex = selected ? 0 : -1
    document.getElementById(button.getAttribute('aria-controls')).hidden = !selected
  }
}

function display({company, years}) {
  $('h1').textContent = company
  document.title = company + ' | FileSure'
  overview(years)
  $('#charts').innerHTML = `<p class="guide">Each chart has its own scale. Select a year to see its filings.</p>` +
    graph(years,'revenue','Revenue','revenue') + graph(years,'profit','Profit','profit')
  $('#figures').innerHTML = table(years)
  $('#timeline').innerHTML = years.map(chapter).join('')
  $('#state').hidden = true
  $('article').hidden = false
  $('nav').hidden = false
  buttons.forEach((button,i) => {
    button.onclick = () => selectView(button)
    button.onkeydown = event => {
      const next = { ArrowRight:(i+1)%buttons.length, ArrowLeft:(i+buttons.length-1)%buttons.length,
        Home:0, End:buttons.length-1 }[event.key]
      if (next === undefined) return
      event.preventDefault()
      selectView(buttons[next])
      buttons[next].focus()
    }
  })
  const entries = Array.from(document.querySelectorAll('details'))
  const toggle = $('#expand')
  toggle.onclick = () => {
    const open = !entries.every(d => d.open)
    entries.forEach(d => d.open = open)
  }
  entries.forEach(d => d.ontoggle = () => {
    const all = entries.every(item => item.open)
    toggle.textContent = all ? 'Hide all filings' : 'Show all filings'
    toggle.setAttribute('aria-expanded', all)
  })
  enableSearch($('#lookup'))
  setupNavigation()
}

async function start() {
  const reviewed = $('#reviewed').textContent
  $('#state').textContent = 'Reading filings…'
  let hasSource = location.protocol === 'file:'
  try {
    let text = reviewed
    if (location.protocol !== 'file:') {
      const response = await fetch('filings.json', {cache:'no-store', signal: AbortSignal.timeout(10000)})
      if (!response.ok) throw Error('Could not load filings.json (HTTP ' + response.status + '). Check that it is next to the page.')
      text = await response.text()
      hasSource = true
    }
    display(readStory(text,reviewed))
  } catch (error) {
    $('.source').hidden = !hasSource
    $('#state').innerHTML = '<h1>Story unavailable</h1><p></p><button>Try again</button>'
    $('#state').setAttribute('role','alert')
    $('#state p').textContent = error instanceof TypeError || error.name === 'TimeoutError'
      ? 'Could not read the filings. Check the connection and that filings.json is available.' : error.message
    $('#state button').onclick = () => location.reload()
  }
}
start()
