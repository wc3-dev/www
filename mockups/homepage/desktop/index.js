$('#brand').innerHTML = wordmark
const observer = new ResizeObserver(entries=>{
  for(const entry of entries){
    entry.target.firstElementChild.style.transform='scale('+entry.contentRect.width/1440+')'
  }
})
$$('.screen').forEach(el=>observer.observe(el))
function view(){
  const link=$$('main a').find(a=>a.hash===location.hash)
  const src=link?.querySelector('iframe').getAttribute('src')
  $('main').hidden=!!link
  document.body.classList.toggle('viewing',!!link)
  $('#live').hidden=$('nav').hidden=$('#open').hidden=!link
  if(!link) {
    $('#live').removeAttribute('src')
    return
  }
  $('#live').src=src
  $('#open').href=src
  $$('nav a').forEach(a=>a.setAttribute('aria-current',a.hash===location.hash?'page':'false'))
  window.scrollTo(0,0)
}
window.addEventListener('hashchange',view)
view()
