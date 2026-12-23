const folders = ['All resources','Tools','Guides','Reference','Community']
const symbols = ['grid','cube','book','code','branch']
document.body.innerHTML = `
  <header class="bar">${wordmark}<h1>Warcraft III modding tools</h1><span class="spacer"></span>${links([2,13,14])}</header>
  <div class="bar toolbar">
    <button id="home">${icon('folder')}wc3.dev</button>${icon('right')}<span id="path"></span>
    <div class="spacer"></div>${searchbox('Filter resources')}
    <button id="toggle" aria-pressed="true">${icon('pane')}Details</button>
  </div>
  <main>
    <nav aria-label="Folders"><h2>Browse</h2>${folders.map((name,i)=>`<button data-folder="${i}">${icon(symbols[i])}${name}<small>${i ? resources.filter(r=>r.group===name).length : resources.length}</small></button>`).join('')}
      <h2>Quick access</h2>${links([0,1,3,9])}
    </nav>
    <section>
      <div class="head">${['Name','Type','Location'].map((name,i)=>`<button data-sort="${i}">${name}<span></span></button>`).join('')}</div>
      <div id="rows"></div>
    </section>
    <aside aria-label="Resource details"></aside>
  </main>
  <footer class="status"><span id="count"></span><span>↑ ↓ Select</span><span>Enter to open</span><span class="spacer"></span>${disclaimer}</footer>`

let folder = 0, selected = 0, sort = -1, direction = 1, rows = []
const input = $('input')
const host = r => new URL(r.url).host
function select(id) {
  selected = id
  $$('[data-id]').forEach(btn => btn.setAttribute('aria-pressed', Number(btn.dataset.id) === id))
  const item = resources[id]
  $('aside').innerHTML = item ? `<div class="tile">${icon(item.ico)}</div><h1>${item.title}</h1>
    <p>${item.description}</p>
    <div class="bar"><a class="primary" href="${item.url}">${icon('external')}Open</a>${copyButton(item.url,'Copy link')}</div>
    <dl><dt>Category</dt><dd>${item.group}</dd><dt>Type</dt><dd>${item.type}</dd><dt>Location</dt><dd>${host(item)}</dd></dl>
    <h2>Related</h2>${links([0,1,3,9,13].filter(i=>i!==id).slice(0,3))}` : ''
}
function render() {
  $('#path').textContent = folders[folder]
  $$('[data-folder]').forEach(btn => btn.setAttribute('aria-pressed',Number(btn.dataset.folder)===folder))
  rows = resources.filter(r=>(!folder || r.group===folders[folder]) && match(r,input.value))
  const field = r=>[r.title,r.type,host(r)][sort]
  if(sort>=0) rows.sort((a,b)=>direction*field(a).localeCompare(field(b)))
  $$('[data-sort] span').forEach((el,i)=>el.textContent = i===sort ? (direction===1 ? '↑':'↓') : '')
  $('#rows').innerHTML = rows.map(r=>`<button data-id="${r.id}"><span>${icon(r.ico)}${r.title}</span><span>${r.type}</span><span>${host(r)}</span></button>`).join('') || '<p class="empty">No resources found. Try a different filter.</p>'
  $('#count').textContent = rows.length + (rows.length === 1 ? ' resource' : ' resources')
  select(rows.find(r=>r.id===selected)?.id ?? rows[0]?.id)
}
function browse(i) {
  folder = i
  input.value = ''
  selected = null
  render()
}
$('#home').onclick = ()=>browse(0)
$$('[data-folder]').forEach(b=>b.onclick = ()=>browse(Number(b.dataset.folder)))
$$('[data-sort]').forEach((b,i)=>b.onclick = ()=>{
  direction = i===sort ? -direction : 1
  sort = i
  render()
})
$('#toggle').onclick = () => {
  $('aside').hidden = !$('aside').hidden
  $('#toggle').setAttribute('aria-pressed',!$('aside').hidden)
}
input.oninput = render
$('#rows').onclick = e=>{
  const btn = e.target.closest('button')
  if(!btn) return
  select(Number(btn.dataset.id))
  $('aside').hidden = false
  $('#toggle').setAttribute('aria-pressed','true')
  if (matchMedia('(max-width:740px)').matches) $('aside').scrollIntoView()
}
$('#rows').ondblclick = e=>{ if(e.target.closest('button')) location.href = resources[selected].url }
document.addEventListener('keydown',e=>{
  if(!rows.length) return
  if(e.key==='ArrowDown' || e.key==='ArrowUp'){
    e.preventDefault()
    const pos = rows.findIndex(r=>r.id===selected)
    select(rows[(pos+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length].id)
    const el = $('#rows [aria-pressed=true]')
    if(document.activeElement!==input) el.focus()
    el.scrollIntoView({block:'nearest'})
  }
  if(e.key==='Enter' && e.target.matches('body, input, [data-id]')){
    e.preventDefault()
    location.href=resources[e.target.dataset.id ?? selected].url
  }
})
render()
