const cfg = window.N3LX;
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const albums = ['Entre Ruínas e Horizontes','Dez Invernos','Contra o Vazio','No Deserto','A Casa Que Ainda Sou'];
const src = i => 'assets/0'+(i+1)+'.webp';
const chapter = i => 'Capítulo 0'+(i+1);
const photo = i => 'assets/nelson-'+i+'.webp';
const slides=[
  [photo(1),'Nos ensaios','Nelson Secco','Nelson Secco tocando guitarra branca no ensaio'],
  [photo(2),'Nos ensaios','Voz e guitarra','Nelson cantando e tocando guitarra no ensaio'],
  ...albums.map((name,i)=>[src(i),chapter(i),name,'Capa de '+name])
];
const hero=$('#inicio'), heroControls=$('#inicio .carousel'), playHero=$('#playHero');
const reduceHero=matchMedia('(prefers-reduced-motion: reduce)');
let current=0, heroPlaying=!reduceHero.matches, heroVisible=false, heroHover=false, heroTimer, startTouch;
function scheduleHero(){
 clearInterval(heroTimer);
 if(heroPlaying && heroVisible && !document.hidden && !heroHover)heroTimer=setInterval(()=>slide(1),5500);
}
function setHero(on){
 heroPlaying=on;
 playHero.title=(on?'Pausar':'Iniciar')+' carrossel de abertura';
 playHero.setAttribute('aria-label',playHero.title);
 playHero.innerHTML=on?'<svg><path stroke-width="3.5" d="M8 5v14M16 5v14"/></svg>':'<svg><path fill="currentColor" d="M7 4v16l13-8Z"/></svg>';
 $('#chapter').parentElement.setAttribute('aria-live',on?'off':'polite');
 scheduleHero();
}
function manualHero(dir){setHero(false);slide(dir)}

function slide(delta){
  current=(current+delta+slides.length)%slides.length;
  const [path,overline,title,alt]=slides[current];
  if(!reduceHero.matches){
    hero.querySelector('.outgoing')?.remove();
    const previous=$('#art').parentElement.cloneNode(true);
    previous.firstElementChild.removeAttribute('id');
    previous.setAttribute('aria-hidden','true');
    previous.classList.add('outgoing');
    $('#art').parentElement.after(previous);
    previous.animate([{opacity:1},{opacity:0}],{duration:650,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>previous.remove();
  }
  $('#art').className=current===0?'portrait':current===1?'singing':current===3?'winter':'';
  $('#art').alt=alt;
  $('#art').src=path;
  $('#chapter').textContent=overline;
  $('#album').textContent=title;
}
$('#prev').onclick=()=>manualHero(-1);
$('#next').onclick=()=>manualHero(1);
playHero.onclick=()=>{heroHover=false;setHero(!heroPlaying)};
heroControls.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){heroHover=true;scheduleHero()}});
heroControls.addEventListener('pointerleave',()=>{heroHover=false;scheduleHero()});
hero.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible')) setHero(false)});
hero.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();manualHero(e.key==='ArrowLeft'?-1:1)}
});
hero.addEventListener('touchstart',e=>{
 startTouch=e.touches.length===1&&!e.target.closest('button,a')?e.touches[0]:null;
 if(startTouch)clearInterval(heroTimer);
},{passive:true});
hero.addEventListener('touchend',e=>{
 const end=e.changedTouches[0];
 if(startTouch){
 const dx=end.clientX-startTouch.clientX,dy=end.clientY-startTouch.clientY;
 if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.5)manualHero(dx<0?1:-1);
 }
 startTouch=null;scheduleHero();
},{passive:true});
hero.addEventListener('touchcancel',()=>{startTouch=null;scheduleHero()});
document.addEventListener('visibilitychange',scheduleHero);
reduceHero.addEventListener('change',()=>setHero(false));
new IntersectionObserver(([e])=>{heroVisible=e.intersectionRatio>=.25;scheduleHero()},{threshold:[0,.25]}).observe(hero);
setHero(heroPlaying);
const rail=$('#discs'), records=$('.records'), toggle=$('#playDiscs');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
albums.forEach((name,i)=>{
 const a=document.createElement('a');
 a.setAttribute('aria-label','Ouvir '+name+' no YouTube em nova aba');
 external(a,'https://www.youtube.com/watch?v='+cfg.playlists[i]);
 a.innerHTML='<figure><img src="'+src(i)+'" alt="" fetchpriority="low"><figcaption><small>'+chapter(i)+'</small>'+name+'</figcaption></figure><span><svg><use href="#yt"/></svg>Ouvir no YouTube</span>';
 rail.append(a);
});
let timer, playing=!motion.matches, visible=false, hovering=false;
function geometry(){
 const step=rail.children[1].offsetLeft-rail.firstElementChild.offsetLeft;
 const count=Math.round(rail.clientWidth/step);
 return {step,count,pos:Math.round(rail.scrollLeft/step),last:albums.length-count};
}
function updateRange(){
 const {count,pos}=geometry();
 $('#range').textContent=(count===1?pos+1:(pos+1)+'–'+(pos+count))+' / '+albums.length;
}
function moveDisc(dir){
 const {step,pos,last}=geometry();
 const target=(pos+dir+last+1)%(last+1);
 rail.scrollTo({left:step*target,behavior:motion.matches?'instant':'smooth'});
}
function schedule(){
 clearInterval(timer);
 if(playing && visible && !document.hidden && !hovering) timer=setInterval(()=>moveDisc(1),5500);
}
function rotate(on){
 playing=on;
 toggle.title=on?'Pausar carrossel':'Iniciar carrossel';
 toggle.setAttribute('aria-label',toggle.title);
 toggle.innerHTML=on?'<svg><path stroke-width="3.5" d="M8 5v14M16 5v14"/></svg>':'<svg><path fill="currentColor" d="M7 4v16l13-8Z"/></svg>';
 schedule();
}
toggle.onclick=()=>rotate(!playing);
$('#prevDisc').onclick=()=>{rotate(false);moveDisc(-1)};
$('#nextDisc').onclick=()=>{rotate(false);moveDisc(1)};
records.addEventListener('focusin',e=>{if(e.target!==toggle||toggle.matches(':focus-visible'))rotate(false)});
rail.addEventListener('pointerdown',()=>rotate(false));
rail.addEventListener('wheel',e=>{if(e.deltaX)rotate(false)},{passive:true});
rail.addEventListener('mouseenter',()=>{hovering=true;schedule()});
rail.addEventListener('mouseleave',()=>{hovering=false;schedule()});
rail.addEventListener('scroll',updateRange,{passive:true});
rail.addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();rotate(false);
 const i=[...rail.children].indexOf(e.target)+(e.key==='ArrowRight'?1:-1);
 const dest=rail.children[(i+albums.length)%albums.length];
 dest.focus({preventScroll:true});
 dest.scrollIntoView({inline:'nearest',block:'nearest',behavior:motion.matches?'instant':'smooth'});
});
new ResizeObserver(updateRange).observe(rail);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()},{threshold:.35}).observe(rail);
document.addEventListener('visibilitychange',schedule);
motion.addEventListener('change',()=>rotate(false));
rotate(playing);updateRange();
function nav(open) {
  $('#menu').classList.toggle('open',open);
  $('#toggle').setAttribute('aria-expanded',String(open));
}
$('#toggle').onclick=()=>nav(!$('#menu').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#toggle')) nav(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape' && $('#menu').classList.contains('open')){nav(false);$('#toggle').focus()}});
function external(a,url) {
  if(!url || !url.startsWith('https://')) return;
  a.hidden=false;a.href=url;a.target='_blank';a.rel='noopener noreferrer';
}
all('[data-link]').forEach(a=>external(a,cfg[a.dataset.link]));
$('#soloPrice').textContent=cfg.solo;
$('#bandaPrice').textContent=cfg.banda;
const number=cfg.whatsapp.replace(/\D/g,'');
const hasPhone=/^55\d{10,11}$/.test(number);
function setContact(a){
  const type=a.dataset.show;
  const show=type==='solo'?($('#operador').value==='solo'?'o show solo com o próprio Nelson no controle das bases':'o show solo com técnico de VS'):type==='banda'?'o show com banda completa':'um show do N3LX';
  const message='Olá, Nelson! Vi o site do N3LX e gostaria de consultar a data e o valor da diária para '+show+'.\n\nData e horário: \nCidade e local: \nTipo de evento: \nPúblico estimado: \nTensão no palco (110 V, 127 V ou 220 V, se já souber): ';
  if(hasPhone) external(a,'https://wa.me/'+number+'?text='+encodeURIComponent(message));
  else {
    a.querySelector('use').setAttribute('href','#ig');
    if(!type) a.querySelector('span').textContent='Contato pelo Instagram';
    external(a,cfg.instagram);
  }
}
all('.contact').forEach(setContact);
if(!hasPhone) $('#contato .actions .tech').hidden=true;
function floating(){
 const music=$('#musica').getBoundingClientRect();
 const stageArea=$('#tecnica').getBoundingClientRect();
 const y=$('#contato').getBoundingClientRect().top;
 $('.float').classList.toggle('show',$('.intro').getBoundingClientRect().bottom<0 && y>window.innerHeight && (stageArea.top>window.innerHeight-110 || stageArea.bottom<0) && (music.top>window.innerHeight-110 || music.bottom<0) && !all('article .btn').some(b=>{const r=b.getBoundingClientRect();return r.bottom>0 && r.top<window.innerHeight}));
}
window.addEventListener('scroll',floating,{passive:true});
window.addEventListener('resize',floating);floating();
function stage(type){
  const solo=type!=='banda';
  const operator=type==='solo-tecnico';
  if(solo){
    $('#operador').value=type;
    $('article a[data-map^="solo"]').dataset.map=type;
    setContact($('[data-show=solo]'));
  }
  const title=solo?(operator?'Solo com técnico de VS':'Solo com operação do Nelson'):'Banda completa';
  const text=solo?(operator?'Um técnico de VS opera as bases na lateral do palco, com visão direta de Nelson. A produção confirma quem fornece esse profissional, separado do técnico de som da casa.':'Nelson dispara e pausa as bases sem sair do microfone. O computador fica em suporte firme ao alcance da mão, sem interferir nos movimentos da guitarra. A casa mantém o técnico de som.'):'Nelson ao centro, de frente para o público. A guitarra auxiliar fica sempre à direita de Nelson (à esquerda no desenho). Baixo do outro lado e bateria ao fundo.';
  all('button[data-map]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.map===type)));
  $('#stage').innerHTML='<img src="assets/'+type+'.svg" alt="Mapa visto da plateia. VS para o PA e o AUX. Clique só para o AUX dos fones. '+text+'"><div><h3>'+title+'</h3><p>'+text+'</p><p id="early-stage"><strong>M-VAVE WP-12</strong> · '+(solo?'Nelson recebe VS e clique juntos nos fones. O clique fica fora do PA.':'Os quatro músicos precisam ouvir VS e clique juntos nos fones. A mesa envia ambos pelo AUX. Se faltar algum receptor, a casa complementa o retorno por fones com os dois sinais.')+'</p><a class="tech" href="N3LX-'+type+'.pdf" download="N3LX-'+type+'.pdf"><svg><use href="#down"/></svg>Baixar mapa e ficha técnica (PDF)</a></div>';
}
all('[data-map]').forEach(b=>b.addEventListener('click',()=>stage(b.dataset.map)));
$('#operador').onchange=e=>stage(e.target.value);
stage('solo');


const radioCover=new Image();
radioCover.referrerPolicy='no-referrer';
radioCover.onload=()=>{
  if(radioCover.naturalWidth<300)return;
  const target=$('.thumbnail img');
  target.referrerPolicy='no-referrer';
  target.src=radioCover.src;
  target.classList.add('from-youtube');
};
const loadRadio=()=>{radioCover.src='https://i.ytimg.com/vi/9Zu-r66o6EY/hqdefault.jpg'};
if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.isIntersecting)){observer.disconnect();loadRadio()}
  },{rootMargin:'350px'});
  observer.observe($('.thumbnail'));
}else loadRadio();
