// Preserve old /#financials, /index.html#fy2021 and source bookmarks.
// Replace the history entry so Back never bounces through a redirect.
function forwardBookmark() {
  const storyAnchor = /^#(?:top|content|overview|financials|years|notes|gap|unit|loan|fy\d{4}|row\d+|charts|figures|chart-tab|table-tab|timeline|expand|overview-title|performance|story|explain|incorporation|latest)$/
  if (storyAnchor.test(location.hash)) {
    location.replace('story.html' + location.search + location.hash)
    return true
  }
  return false
}

function enableSpotlight() {
  const area = document.querySelector('.landing-main')
  const spot = document.querySelector('.spot')
  const motion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
  let frame = null
  let x = 0, y = 0

  function show() {
    frame = null
    // The radius is six tiles. Counter-scroll the tile at the exact same
    // pixel offset so the pluses stay still when the circular mask moves.
    spot.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'
    spot.style.backgroundPosition = -(x % 40) + 'px ' + -(y % 40) + 'px'
    spot.classList.add('lit')
  }

  function hide() {
    if (frame !== null) cancelAnimationFrame(frame)
    frame = null
    spot.classList.remove('lit')
  }

  function move(event) {
    if (event.pointerType !== 'mouse') return hide()
    x = Math.round(event.clientX)
    y = Math.round(event.clientY)
    if (frame === null) frame = requestAnimationFrame(show)
  }

  function configure() {
    hide()
    if (motion.matches) area.addEventListener('pointermove', move, {passive:true})
    else area.removeEventListener('pointermove', move)
  }

  configure()
  motion.addEventListener('change', configure)
  area.addEventListener('pointerleave', hide)
  area.addEventListener('pointercancel', hide)
  area.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') hide() })
  window.addEventListener('blur', hide)
  window.addEventListener('pagehide', hide)
  document.addEventListener('visibilitychange', hide)
}

function normaliseName(value) {
  return value.toLowerCase().replace(/\./g,'').replace(/\bpvt\b/g,'private')
    .replace(/\bltd\b/g,'limited').replace(/\s+/g,' ').trim()
}

// The four local destinations are also checked against filings.json in tests.
function enableSearch(form) {
  const input = form.querySelector('#query')
  const results = form.querySelector('#results')
  const feedback = form.querySelector('#feedback')
  const options = Array.from(results.children)
  let matches = []
  let active = -1

  function select(index) {
    active = index
    for (const option of options) {
      option.setAttribute('aria-selected', String(option === matches[index]))
    }
    if (index < 0) input.removeAttribute('aria-activedescendant')
    else {
      input.setAttribute('aria-activedescendant', matches[index].id)
      matches[index].scrollIntoView({block:'nearest'})
    }
  }

  function close() {
    select(-1)
    results.hidden = true
    input.setAttribute('aria-expanded','false')
    feedback.textContent = ''
  }

  function show() {
    const company = form.elements.mode.value === 'company'
    const tooLong = input.value.length > 100
    const term = tooLong ? '' : normaliseName(input.value)
    const invalid = !tooLong && !!input.value.trim() && !/[a-z]/.test(term)
    matches = options.filter(option => {
      const name = option.querySelector('strong').textContent
      return !tooLong && !invalid && (option.id === 'company') === company &&
        normaliseName(name).includes(term)
    })
    select(-1)
    for (const option of options) option.hidden = !matches.includes(option)
    results.hidden = !matches.length
    input.setAttribute('aria-expanded',String(!results.hidden))
    feedback.className = matches.length ? 'sr' : ''
    if (tooLong) feedback.textContent = 'Use 100 characters or fewer.'
    else if (invalid) feedback.textContent = 'Enter a name using letters, or clear the field to see all names.'
    else if (!matches.length) feedback.textContent = 'No matching ' + form.elements.mode.value +
      ' in this sample. Try a shorter name or clear the field to see all names.'
    else feedback.textContent = matches.length + (matches.length === 1 ? ' match.' : ' matches.') +
      ' Use the arrow keys and Enter to open a result.'
  }

  function setMode() {
    const label = form.elements.mode.value === 'company' ? 'Company name' : 'Director name'
    input.placeholder = label
    input.setAttribute('aria-label',label)
  }

  function changeMode() {
    setMode()
    input.value = ''
    show()
  }
  form.addEventListener('change',event => {
    if (event.target.name === 'mode') changeMode()
  })
  input.addEventListener('focus',show)
  input.addEventListener('click',show)
  input.addEventListener('input',show)
  form.addEventListener('keydown',event => {
    if (event.isComposing) return
    if (event.key === 'Escape') {
      event.preventDefault()
      close()
    }
    if (event.target !== input || !['ArrowDown','ArrowUp'].includes(event.key)) return
    event.preventDefault()
    if (results.hidden) show()
    if (!matches.length) return
    const next = event.key === 'ArrowDown' ? active + 1 : active < 0 ? -1 : active - 1
    select((next + matches.length) % matches.length)
  })
  form.addEventListener('submit',event => {
    event.preventDefault()
    if (active >= 0) return matches[active].click()
    input.focus()
    show()
    if (input.value.trim() && matches.length === 1) matches[0].click()
  })
  // Keep keyboard focus on the combobox while clicking a suggestion.
  results.addEventListener('mousedown',event => event.preventDefault())
  results.addEventListener('click',event => {
    if (!event.target.closest('a') || event.ctrlKey || event.metaKey || event.shiftKey) return
    close()
    input.value = ''
  })
  // Let a click on a Try link finish before collapsing the in-flow list.
  document.addEventListener('click',event => {
    if (!form.contains(event.target) && !event.target.closest('.shortcuts')) close()
  })
  document.addEventListener('focusin',event => {
    if (!form.contains(event.target) && event.target.matches(':focus-visible')) close()
  })
  window.addEventListener('pageshow',setMode)
  window.addEventListener('pagehide',close)
  setMode()
  form.hidden = false
  return mode => {
    form.elements.mode.value = mode
    changeMode()
    input.focus()
  }
}

// Only the home page needs legacy redirects, help, and the pointer effect.
// The profile enables its search from app.js once the filings pass review.
if (document.querySelector('.landing-main')) {
  window.addEventListener('hashchange', forwardBookmark)
  if (!forwardBookmark()) {
    const form = document.querySelector('#lookup')
    const openMode = enableSearch(form)
    const shortcuts = document.querySelector('.shortcuts')
    shortcuts.addEventListener('click',event => {
      const mode = event.target.dataset.mode
      if (!mode) return
      openMode(mode)
    })
    shortcuts.hidden = false
    const help = document.querySelector('#help')
    help.addEventListener('click',()=>document.querySelector('#guide').showModal())
    help.hidden = false
    if (window.matchMedia) enableSpotlight()
  }
}
