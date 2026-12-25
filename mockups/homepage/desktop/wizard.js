const steps=['Project','Build options','Commands']
document.body.innerHTML = `<main>
<header class="bar">${icon('cube')}Moonwell Project Wizard</header>
<div class="window">
  <aside>
    ${wordmark}
    <p>Warcraft III modding tools</p>
    <ol>${steps.map((s,i)=>`<li><button data-step="${i}"><span>${i+1}</span>${s}</button></li>`).join('')}</ol>
    <nav>${links([0,1,2,13,14])}</nav>
  </aside>
  <form>
    <section>
      <h1>Set up a Moonwell project</h1>
      <p>Choose a starting point to generate PowerShell commands for your map.</p>
      <label for="project">Project name</label>
      <input id="project" type="text" required maxlength="48" pattern="[A-Za-z][A-Za-z0-9_]*" value="MyMap" autocomplete="off" spellcheck="false">
      <small>Start with a letter. Use letters, numbers and underscores only.</small>
      <fieldset><legend>Map source</legend>
        <label><input type="radio" name="source" value="new" checked><span>New map<small>Start with the Champion example and its custom ability.</small></span></label>
        <label><input type="radio" name="source" value="import"><span>Existing map<small>Import a Warcraft III .w3x or .w3m file.</small></span></label>
        <input hidden id="sourceFile" type="text" aria-label="Map file path" placeholder="C:\\Maps\\Example.w3x" pattern="[^&quot;]+\\.[wW]3[mMxX]" title="Enter a .w3x or .w3m path without double quotes.">
      </fieldset>
      <div class="info">${icon('book')}<span>Requires Windows, the .NET 10 SDK and Warcraft III: Reforged. <a href="${resources[3].url}">Setup guide</a></span></div>
    </section>
    <section hidden>
      <h1>Choose build options</h1>
      <p>Adjust the commands to match your local setup.</p>
      <label for="cli">Moonwell CLI</label>
      <select id="cli"><option value="install">Install for the first time</option><option value="skip">Already installed</option><option value="update">Update existing installation</option></select>
      <fieldset><legend>After creating the project</legend>
        <label><input type="radio" name="build" value="run" checked>Build and launch Warcraft III</label>
        <label><input type="radio" name="build" value="build">Build the map archive only</label>
        <label><input type="radio" name="build" value="watch">Rebuild when source files change</label>
      </fieldset>
      <label><input type="checkbox" id="release">Use release mode</label>
      <label><input type="checkbox" id="verbose">Show the full build log</label>
    </section>
    <section hidden>
      <h1>Run in PowerShell</h1>
      <p>Open PowerShell in the folder where you want to create your project. Copy and run the commands below.</p>
      <pre></pre>
      <div class="bar" id="copy"></div>
      <p id="output"></p>
      <a href="${resources[9].url}">CLI and build reference ${icon('external')}</a>
    </section>
    <div class="actions bar">
      <button type="reset">Reset</button><div class="spacer"></div>
      <button type="button" id="back">‹ Back</button>
      <button type="submit" class="primary">Next ›</button>
    </div>
  </form>
</div></main><footer>${disclaimer}</footer>`
const form = $('form')
const sourceFile = $('#sourceFile')
let step = 0
function syncSource() {
  const hidden = form.elements.source.value === 'new'
  sourceFile.hidden = sourceFile.disabled = hidden
  sourceFile.required = !hidden
}
function generate() {
  const name = $('#project').value
  const cli = $('#cli').value
  const source = form.elements.source.value
  const cmd = form.elements.build.value
  const commands = []
  if(cli!=='skip') commands.push(`dotnet tool ${cli} --global Moonwell.Cli`)
  const quotedPath = "'" + sourceFile.value.replaceAll("'","''") + "'"
  commands.push(source==='new' ? 'moonwell new '+name : `moonwell import ${quotedPath} ${name}`)
  commands.push('cd '+name)
  commands.push('moonwell '+cmd+($('#release').checked?' --release':'')+($('#verbose').checked?' --verbose':''))
  $('pre').textContent = commands.join('\n')
  $('#copy').innerHTML = copyButton(commands.join('\n'),'Copy commands')
  $('#output').textContent = cmd==='watch'?'Press Ctrl+C to stop watching files.':'Map output: '+name+'\\build\\'+name+'.w3x'
}
function go(next) {
  if(next>0 && !form.reportValidity()) return
  step = next
  $$('section').forEach((el,i)=>el.hidden=i!==step)
  $$('[data-step]').forEach((el,i)=>el.setAttribute('aria-current',i===step?'step':'false'))
  $('#back').disabled=step===0
  $('.primary').textContent=['Next ›','Show commands ›','Start over'][step]
  if(step===2) generate()
}
form.onsubmit = event=>{
  event.preventDefault()
  if(step===2) form.reset()
  else go(step+1)
}
form.onreset = ()=>queueMicrotask(()=>{syncSource();go(0)})
$$('[name=source]').forEach(el=>el.onchange=syncSource)
$$('[data-step]').forEach((el,i)=>el.onclick=()=>go(i))
$('#back').onclick=()=>go(step-1)
syncSource()
go(0)
