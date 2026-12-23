const categories = ['All','Tools','Guides','Reference','Commands']
const shortcuts = [0,1,2,13,14,3,9].map(i=>resources[i])
const actions = [
  ['Install Moonwell',install], ['Create a project','moonwell new MyMap'],
  ['Build the map','moonwell build'],['Build and launch','moonwell run']
].map(([title,cmd])=>({title,cmd,group:'Commands',type:'Copy command',description:cmd,ico:'terminal'}))
document.body.innerHTML = `<main>
<header>${wordmark}<p>Warcraft III modding tools</p></header>
<section>
  ${searchbox('Find a tool, guide, or command…')}
  <nav>${categories.map(name=>`<button>${name}</button>`).join('')}</nav>
  <div id="results"></div>
  <footer class="bar"><span><kbd>↑</kbd> <kbd>↓</kbd> Select</span><span><kbd>Tab</kbd> Filter</span><span class="spacer"></span><span id="action"></span></footer>
</section>
<small>${disclaimer}</small></main>`
const input = $('input')
let category = 'All', selected = 0
function select(i) {
  const rows = $$('#results > :is(a,button)')
  selected = (i+rows.length)%rows.length || 0
  rows.forEach((row,n)=>row.classList.toggle('active',n===selected))
  rows[selected]?.scrollIntoView({block:'nearest'})
  $('#action').innerHTML = rows.length ? `${rows[selected].matches('a')?'Open link':'Copy command'} <kbd>Enter ↵</kbd>` : ''
}
function render() {
  const items = [...shortcuts,...resources.filter(r=>!shortcuts.includes(r)),...actions].filter(item=>
    (category==='All' || item.group===category) && match(item,input.value))
  $$('nav button').forEach(button=>button.setAttribute('aria-pressed',button.textContent===category))
  $('#results').innerHTML = items.map((item,n)=>{
    const start = item.cmd ? `<button data-copy="${encodeURIComponent(item.cmd)}">` : `<a href="${item.url}">`
    return `${start}<span class="glyph ${item.ico}">${icon(item.ico)}</span>
      <strong>${item.title}</strong><span class="meta">${item.cmd || item.type}</span>
      ${n<9 ? `<kbd>Alt ${n+1}</kbd>`:''}${item.cmd?'</button>':'</a>'}`
  }).join('') || '<p class="empty">No matches. Press Esc to clear your search.</p>'
  select(0)
}
input.oninput = render
$$('nav button').forEach(btn=>btn.onclick=()=>{
  category=btn.textContent
  render()
  input.focus({preventScroll:true})
})
$('#results').onpointermove = event=>{
  const row=event.target.closest('a,button')
  if(row) select([...$('#results').children].indexOf(row))
}
document.addEventListener('keydown',e=>{
  if(e.ctrlKey || e.metaKey) return
  if(e.altKey && /^[1-9]$/.test(e.key)){
    e.preventDefault()
    $('#results').children[Number(e.key)-1]?.click()
  } else if(e.key==='ArrowDown' || e.key==='ArrowUp'){
    e.preventDefault()
    input.focus({preventScroll:true})
    select(selected+(e.key==='ArrowDown'?1:-1))
  } else if(e.key==='Enter' && e.target.matches('body,input')){
    e.preventDefault()
    $('#results .active')?.click()
  } else if(e.key==='Escape'){
    category='All'
    input.value=''
    render()
  } else if(!e.altKey && e.key.length===1 && e.target!==input && e.key!==' '){
    input.focus({preventScroll:true})
  }
})
render()
if(self===top) input.focus({preventScroll:true})
