const $ = selector => document.querySelector(selector)
const $$ = selector => [...document.querySelectorAll(selector)]
const paths = {
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  folder: 'M2 5h8l2 3h10v12H2z M2 10h20',
  search: 'M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 0 1 15 0Zm-2 5.5 5.5 5.5',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  external: 'M14 4h6v6m0-6L10 14 M10 5H4v15h15v-6',
  copy: 'M8 8h13v13H8z M15 5V2H3v13h2',
  moon: 'M20.9 13A9 9 0 0 1 11 3a9 9 0 1 0 9.9 10Z M18 2v6m-3-3h6',
  editor: 'M3 18l1 3 5-1L21 8l-5-5L4 15z M13 6l5 5M3 11V3h8M14 21h7v-7',
  book: 'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
  history: 'M3 4v6h6M3 10a9 9 0 1 1 2 8 M12 7v6l4 2',
  code: 'M7 6l-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
  file: 'M5 2h10l4 4v16H5z M14 2v5h5 M9 12h6m-6 4h6',
  cube: 'M12 2l9 5v10l-9 5-9-5V7z M3 7l9 5 9-5M12 12v10',
  terminal: 'M2 4h20v16H2zM6 9l3 3-3 3m6 0h5',
  star: 'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
  check: 'M3 12l6 6L21 5',
  down: 'M6 9l6 6 6-6',
  right: 'M9 6l6 6-6 6',
  close: 'M5 5l14 14M5 19 19 5',
  pane: 'M2 4h20v16H2z M15 4v16',
  layers: 'M12 2l10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5',
  list: 'M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2',
  settings: 'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 0-5 0 2.5 2.5 0 0 0 5 0Zm7 10a2.5 2.5 0 1 0-5 0 2.5 2.5 0 0 0 5 0Z',
  bug: 'M6 8h12v7a6 6 0 0 1-12 0zM9 8V5l-2-3m8 6V5l2-3M2 9l4 3m12 0 4-3M2 19l4-3m12 0 4 3M12 12v9',
  branch: 'M6 8v9M6 14q12 0 12-6M9 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm12 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM9 20a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
}
function icon(name) {
  if (name === 'github') return '<svg class="ico gh" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .7a11.6 11.6 0 0 0-3.66 22.6c.58.1.79-.25.79-.56v-2.16c-3.23.71-3.91-1.37-3.91-1.37-.52-1.35-1.29-1.7-1.29-1.7-1.05-.73.08-.71.08-.71 1.17.08 1.78 1.2 1.78 1.2 1.03 1.78 2.71 1.27 3.38.98.11-.75.4-1.27.74-1.56-2.58-.3-5.29-1.29-5.29-5.74 0-1.27.45-2.31 1.2-3.12-.12-.29-.52-1.47.12-3.08 0 0 .99-.32 3.2 1.19a11 11 0 0 1 5.82 0c2.22-1.51 3.2-1.19 3.2-1.19.64 1.61.24 2.79.12 3.08.75.81 1.2 1.85 1.2 3.12 0 4.46-2.72 5.44-5.31 5.73.42.36.79 1.06.79 2.15v3.18c0 .31.21.67.8.56A11.6 11.6 0 0 0 12 .7Z"/></svg>'
  return `<svg aria-hidden="true" class="ico ${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
}

const wordmark = `<span class="logo"><img src="../art/grid.svg" alt=""><span>WC3.DEV</span><svg width="0" height="0" aria-hidden="true">
    <filter id="carved" x="-20%" y="-40%" width="140%" height="190%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.03 0.9" numOctaves="2" seed="3" />
      <feColorMatrix type="saturate" values="0" />
      <feComponentTransfer>
        <feFuncR type="linear" slope="0.5" intercept="0.62" />
        <feFuncG type="linear" slope="0.5" intercept="0.62" />
        <feFuncB type="linear" slope="0.5" intercept="0.62" />
      </feComponentTransfer>
      <feBlend in="SourceGraphic" mode="multiply" />
      <feComposite in2="SourceAlpha" operator="in" result="textured" />

      <feOffset in="SourceAlpha" dx="1.2" dy="1.2" />
      <feComposite in="SourceAlpha" operator="out" />
      <feGaussianBlur stdDeviation="0.5" />
      <feComposite in2="SourceAlpha" operator="in" result="lightEdge" />
      <feFlood flood-color="#fff" flood-opacity="0.68" />
      <feComposite in2="lightEdge" operator="in" result="light" />
      <feOffset in="SourceAlpha" dx="-1.2" dy="-1.2" />
      <feComposite in="SourceAlpha" operator="out" result="shadowEdge" />
      <feFlood flood-color="#9b0e0e" flood-opacity="0.83" />
      <feComposite in2="shadowEdge" operator="in" result="shade" />

      <feMorphology in="SourceAlpha" operator="dilate" radius="1.5" result="outline" />
      <feOffset dx="2" dy="3" />
      <feGaussianBlur stdDeviation="2.5" />
      <feComponentTransfer result="drop"><feFuncA type="linear" slope="0.85" /></feComponentTransfer>

      <feMerge>
        <feMergeNode in="drop" />
        <feMergeNode in="outline" />
        <feMergeNode in="textured" />
        <feMergeNode in="shade" />
        <feMergeNode in="light" />
      </feMerge>
    </filter>
  </svg></span>`
const docs = 'https://docs.wc3.dev'
const notes = 'https://notes.wc3.dev'
const github = 'https://github.com/wc3-dev'
const guide = docs + '/moonwell/'
const install = 'dotnet tool install --global Moonwell.Cli'
const disclaimer = 'Not affiliated with Blizzard Entertainment'
const resources = [
  ['Moonwell','moon',github+'/moonwell','Tools','C# framework','Define objects and gameplay in C#, compile your code to Lua, and package a playable Warcraft III map.'],
  ['Moonwell Editor','editor',github+'/moonwell-editor','Tools','Visual editor','Edit your map’s objects and triggers in a desktop editor.'],
  ['Documentation','book',docs,'Guides','Docs home','Browse the project guides and reference material.'],
  ['Getting Started','file',guide+'getting-started/','Guides','Setup guide','Install the command line tools and run the Champion example map.'],
  ['Project & World Editor','folder',guide+'project-and-editor/','Guides','Guide','Manage project folders, custom assets, terrain and unit placement.'],
  ['Objects','cube',guide+'objects/','Guides','Guide','Declare units, heroes, abilities and items in C#.'],
  ['Actors & Components','layers',guide+'components-and-reactions/','Guides','Guide','Attach components and react to events in your map.'],
  ['Abilities, Buffs & Timers','file',guide+'abilities-buffs-and-timers/','Guides','Guide','Implement spell effects and schedule gameplay events.'],
  ['Multiplayer','branch',guide+'multiplayer/','Guides','Guide','Keep gameplay synchronized across players.'],
  ['CLI & Build','terminal',guide+'reference/cli-and-build/','Reference','CLI reference','Look up project commands, build options and exit codes.'],
  ['Runtime API','code',guide+'reference/runtime-api/','Reference','API reference','Browse runtime types and gameplay APIs.'],
  ['Objects & Natives API','code',guide+'reference/objects-and-natives/','Reference','API reference','Find object types and Warcraft III native functions.'],
  ['Diagnostics & Errors','bug',guide+'reference/diagnostics/','Reference','Troubleshooting','Find compiler errors and build diagnostics.'],
  ['Patch Notes','history',notes,'Community','Release archive','Read Warcraft III patch notes by version.'],
  ['GitHub','github',github,'Community','Source code','Browse all wc3-dev projects and report issues.'],
].map(([title,ico,url,group,type,description],id)=>({title,ico,url,group,type,description,id}))

function links(ids, showIcons = true) {
  return ids.map(i => {
    const item = resources[i]
    return `<a href="${item.url}">${showIcons ? icon(item.ico) : ''}${item.title}</a>`
  }).join('')
}
function match(item, query) {
  const values = [item.title,item.type,item.group,item.description].join(' ').toLowerCase()
  return query.toLowerCase().trim().split(/\s+/).every(word => values.includes(word))
}
function searchbox(placeholder) {
  return `<label class="find">${icon('search')}<input type="search" aria-label="${placeholder}" placeholder="${placeholder}" autocomplete="off" spellcheck="false"><kbd>/</kbd></label>`
}
function copyButton(value, label='Copy') {
  return `<button type="button" data-copy="${encodeURIComponent(value)}">${icon('copy')}${label}</button>`
}
document.addEventListener('click', async event => {
  const btn = event.target.closest('[data-copy]')
  if (!btn || btn.disabled) return
  const label = btn.innerHTML
  const value = decodeURIComponent(btn.dataset.copy)
  btn.disabled = true
  try {
    await navigator.clipboard.writeText(value)
    btn.innerHTML = icon('check') + 'Copied'
  } catch {
    window.prompt('Copy the selected text',value)
  }
  setTimeout(() => {btn.innerHTML = label; btn.disabled = false}, 1350)
})
document.addEventListener('keydown', event => {
  const input = $('.find input')
  if (!input || event.ctrlKey || event.metaKey || event.altKey) return
  if (event.key === '/' && document.activeElement !== input) {
    event.preventDefault()
    input.focus()
    input.select()
  }
  if (event.key === 'Escape' && document.activeElement === input) {
    input.value = ''
    input.dispatchEvent(new Event('input'))
    input.blur()
  }
})
