const examples = [
  ['Guard.cs','Custom unit',5,'Create a unit based on the Footman. The Guard inherits its stats and gains 100 life.',`using Moonwell;
using Moonwell.Objects;

[ObjectId("h001")]
public sealed class Guard : Human.Units.Footman
{
    public Guard()
    {
        Name = "Guard";
        MaxLife += 100;
    }
}`],
  ['Map.cs','Map settings',3,'Set the map name, description and recommended player count in the starter project.',`using Moonwell;

namespace MyMap
{
    public sealed class Settings : Map
    {
        public Settings()
        {
            Name = "MyMap";
            Description = "A map made with Moonwell.";
            RecommendedPlayers = "1";
            Components.Add(new Start());
        }
    }
}`],
  ['Selection.cs','Local feedback',8,'Use this snippet inside an event handler with a unit in scope. Only its owner sees the message.',`Local.For(unit.Owner, () =>
{
    unit.Owner.Print("Selected: " + unit.Name);
});`]
]
const commands = [
  ['Install CLI', install], ['Create map','moonwell new MyMap'], ['Open folder','cd MyMap'], ['Build and run','moonwell run']
]
document.body.innerHTML = `
<header class="bar">${wordmark}<h1>Moonwell <span>/</span> Code examples</h1><span class="spacer"></span>${links([2,13,14])}</header>
<main>
  <nav>
    ${searchbox('Filter files and links')}
    <details open><summary>Examples</summary>${examples.map(([file],i)=>`<button data-file="${i}"><b>C#</b>${file}</button>`).join('')}</details>
    <details open><summary>Projects</summary>${links([0,1])}</details>
    <details open><summary>Guides</summary>${links([3,4,5,6,7,8])}</details>
    <details open><summary>Reference</summary>${links([9,10,11,12])}</details>
  </nav>
  <section>
    <div class="tabs">${examples.map(([file],i)=>`<button data-file="${i}"><b>C#</b>${file}</button>`).join('')}</div>
    <article></article>
    <div class="dock">
      <div class="bar"><h3>Quick start</h3><span>PowerShell</span><span class="spacer"></span>${copyButton(commands.map(c=>c[1]).join('\n'),'Copy all')}</div>
      ${commands.map(([label,cmd])=>`<div class="cmd"><span>${label}</span><code>${cmd}</code>${copyButton(cmd)}</div>`).join('')}
    </div>
  </section>
</main>
<footer class="status">${icon('code')} C# <span id="lines"></span><span>Windows · .NET 10 SDK · Warcraft III Reforged</span><span class="spacer"></span>${disclaimer}</footer>`

function highlight(text) {
  return text.replace(/"[^"]*"|\b(using|namespace|public|sealed|class|new)\b|\b(Guard|Human|Footman|Map|Settings|Start|ObjectId|Local)\b|\b(\d+)\b/g,(word,keyword,type,num)=>
    `<span class="${keyword?'keyword':type?'type':num?'number':'string'}">${word}</span>`)
}
function openFile(index) {
  const [file,title,id,summary,code] = examples[index]
  $$('[data-file]').forEach(btn=>btn.setAttribute('aria-pressed', Number(btn.dataset.file)===index))
  $('article').innerHTML = `<div class="bar"><h2>${title}</h2><a href="${resources[id].url}">${resources[id].title} ${icon('external')}</a><span class="spacer"></span>${copyButton(code,'Copy code')}</div>
    <p>${summary}</p>
    <pre>${code.split('\n').map((line,i)=>`<span class="line"><i>${i+1}</i>${highlight(line)}</span>`).join('')}</pre>`
  $('#lines').textContent = file + ' · ' + code.split('\n').length + ' lines'
}
$$('[data-file]').forEach(btn=>btn.onclick=()=>openFile(Number(btn.dataset.file)))
$('input').oninput = e=>{
  const query = e.target.value.toLowerCase()
  $$('details').forEach(section=>{
    section.querySelectorAll('button,a').forEach(el=>el.hidden=!el.textContent.toLowerCase().includes(query))
    section.hidden=!section.querySelector(':is(button,a):not([hidden])')
    if(query) section.open=true
  })
}
$('input').onkeydown = e=>{if(e.key==='Enter') $('details:not([hidden]) :is(button,a):not([hidden])')?.click()}
openFile(0)
