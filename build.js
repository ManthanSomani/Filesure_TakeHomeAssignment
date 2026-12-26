// Keep a double-clickable offline edition. Refuse to bundle unaudited figures.
const fs = require('node:fs')
const {createHash} = require('node:crypto')
const raw = fs.readFileSync('filings.json','utf8')
if (createHash('sha256').update(raw).digest('hex') !== 'ba2e47f2f4185975d3f34483f1397baf8e0a6db06c57d84d1baddd862dadff1c')
  throw Error('Source changed. Reconcile AUDIT.md, copy and tests before updating this fingerprint.')
const template = fs.readFileSync('page.html','utf8')
// Keep both menus in sync. On the profile, navigate within the open page.
const landing = fs.readFileSync('index.html','utf8')
const results = landing.match(/<div id="results"[^>]*>[\s\S]*?<\/div>/)?.[0]
if (!results) throw Error('Missing search results in index.html')
const compiled = template
  .replace('<!-- search results -->', results.replace('href="story.html"', 'href="#overview"').replaceAll('href="story.html#','href="#'))
  .replace('<!-- reviewed -->', () => raw.replaceAll('<','\\u003c'))
fs.writeFileSync('story.html', compiled)
