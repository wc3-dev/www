const releases = [
  ['3.0.1','Oct 19, 2026','World Editor natives and new maps',[
    ['World Editor','Natives introduced in 3.0 now have <code>Blz</code> prefixes. The unprefixed versions are slated for removal in a future patch.',
      'New triggers include <code>BlzResetUnitTalents</code>, <code>BlzUnitHeal</code> and <code>BlzRemoveEffect</code>.',
      'Map authors can choose whether buffs with zero duration interrupt channeled abilities.'],
    ['Maps','Silverpine Sprint and Forgotten Hollow are available as standalone scenarios in the Forsaken Kingdom maps folder.'],
    ['Fixes','Inventory buttons now display custom hotkeys.','Custom models with vertices but no faces no longer crash the game.']
  ],'24342'],
  ['3.0.0','Sep 12, 2026','Forsaken Kingdom and selection limits',[
    ['Gameplay','The maximum selection size increased from 12 to 24 units.','New stats include ability power, critical damage and mana efficiency.'],
    ['Campaign','Forsaken Kingdom introduces a new campaign, soundtrack and interface theme.'],
    ['Interface','The floating text limit increased to 10,000.']
  ],'24268'],
  ['2.0.4.23727','Apr 21, 2026','Cliff and texture fixes',[
    ['World Editor','The cliff replacement dialog and transparent cliffs received fixes. Different editor versions now launch more reliably.'],
    ['Fixes','Loading textures could sometimes crash the game. This update addresses the crash and a fog of war issue.']
  ]],
  ['2.0.4','Jan 26, 2026','Lua performance and matchmaking',[
    ['World Editor','Map authors can add more cliff types.'],['Performance','The Lua garbage collector received optimizations.'],
    ['Matchmaking','Arranged and random teams can queue for 3v3 and 4v4 matches.']
  ]],
  ['2.0.3.23175','Oct 7, 2025','Minimap and graphics fixes',[
    ['Fixes','Adjusted minimap rendering on macOS and GPU selection on AMD systems.','Fixed a crash on exit and a hang when finding a match.']
  ]],
  ['2.0.3.23101','Sep 15, 2025','Tileset limit raised to 64',[
    ['World Editor','The editor now supports 64 tilesets, up from 16. The updated terrain format is incompatible with older game versions.','A new option preserves the height of copied objects.'],
    ['Camera','Camera lock stops tracking a unit when it leaves the player’s vision.']
  ]],
  ['2.0.3.22988','Jul 22, 2025','Camera tracking and hotkey fixes',[
    ['Fixes','Camera tracking locks panning until the player presses Ctrl+C again.','The idle worker icon shows the correct hotkey. Holding a key no longer causes performance loss.']
  ]],
  ['2.0.3','Jul 17, 2025','Custom game lobbies and triggers',[
    ['Custom games','Lobby listings expire after 15 minutes without a player joining or leaving.'],
    ['Gameplay','The interface now counts down construction and training times. The patch also addresses triggers missing from new saves.']
  ],'22968'],
  ['2.0.2','Apr 16, 2025','Classic menus and performance',[
    ['Interface','Players can choose classic menu backgrounds in the options menu.'],
    ['Performance','The update addresses periodic stuttering on production servers.']
  ],'22692']
].map(([version,date,title,sections,build])=>({version,date,title,sections,build,url:notes+'/'+version+'/'}))
const saved = new Set()
document.body.innerHTML = `
<header class="bar">${wordmark}<span>Warcraft III modding tools</span><nav>${links([0,1,2,13,14])}</nav></header>
<main>
  <aside>
    <div class="filters">
      <h1>Patch notes</h1>
      ${searchbox('Search highlights or version')}
      <div class="bar"><button id="recent" aria-pressed="true">Recent</button><button id="bookmarks" aria-pressed="false">${icon('star')}Saved</button></div>
    </div>
    <div id="versions"></div>
    <a class="archive" href="${notes}">Browse full archive ${icon('external')}</a>
  </aside>
  <section>
    <div class="bar toolbar">
      <button id="prev" title="Newer patch">${icon('right')}Newer</button>
      <button id="next" title="Older patch">Older${icon('right')}</button>
      <span class="spacer"></span><span id="actions" class="row"></span>
    </div>
    <article></article>
  </section>
</main>
<footer class="status"><span id="count"></span><span>↑ ↓ Navigate</span><span class="spacer"></span>${disclaimer}</footer>`
const query = $('input')
let savedOnly=false, current=releases[0], visible=[]
function show(item) {
  current=item
  const i=visible.indexOf(item)
  $('#prev').disabled=i<=0
  $('#next').disabled=i<0 || i===visible.length-1
  $$('#versions button').forEach((el,n)=>el.setAttribute('aria-pressed',n===i))
  $('#actions').innerHTML=item ? `<button id="save" aria-pressed="${saved.has(item)}">${icon('star')}${saved.has(item)?'Saved':'Save'}</button>${copyButton(item.url,'Copy link')}`:''
  if(item) $('#save').onclick=()=>{
    if(saved.has(item)) saved.delete(item)
    else saved.add(item)
    filter()
  }
  $('article').innerHTML = item ? `<p class="meta">Warcraft III: Reforged <span>·</span> ${item.date} ${item.build?' <span>·</span> Build '+item.build:''}</p>
    <h1>Patch ${item.version}</h1>
    <p class="intro">${item.title}</p>
    ${item.sections.map(([title,...points])=>`<h2>${title}</h2><ul>${points.map(point=>`<li>${point}</li>`).join('')}</ul>`).join('')}
    <a href="${item.url}">Read full patch notes ${icon('external')}</a>` : '<p class="empty">Select a release to read its highlights.</p>'
  $('#count').textContent = i<0?'No releases':`${i+1} of ${visible.length} releases`
}
function filter() {
  visible = releases.filter(r=>(!savedOnly || saved.has(r)) && [r.version,r.date,r.title,r.build,...r.sections.flat()].join(' ').toLowerCase().includes(query.value.toLowerCase().trim()))
  $('#recent').setAttribute('aria-pressed',!savedOnly)
  $('#bookmarks').setAttribute('aria-pressed',savedOnly)
  $('#versions').innerHTML = visible.map(r=>`<button><strong>${saved.has(r)?icon('star'):''}${r.version}</strong><time>${r.date}</time><span>${r.title}</span></button>`).join('') || `<p class="empty">${query.value?'No matching patches.':'Save a release to find it here during this visit.'}</p>`
  $$('#versions button').forEach((btn,i)=>btn.onclick=()=>{
    show(visible[i])
    if(matchMedia('(max-width:680px)').matches) $('section').scrollIntoView()
  })
  show(visible.includes(current)?current:visible[0])
}
function move(delta) {
  const item=visible[visible.indexOf(current)+delta]
  if(!item) return
  show(item)
  $('#versions [aria-pressed=true]').scrollIntoView({block:'nearest'})
}
$('#recent').onclick=()=>{savedOnly=false; filter()}
$('#bookmarks').onclick=()=>{savedOnly=true; filter()}
$('#prev').onclick=()=>move(-1)
$('#next').onclick=()=>move(1)
query.oninput=filter
document.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown' || e.key==='ArrowUp'){
    e.preventDefault()
    move(e.key==='ArrowDown'?1:-1)
    if(e.target.closest('#versions')) $('#versions [aria-pressed=true]')?.focus()
  }
})
filter()
