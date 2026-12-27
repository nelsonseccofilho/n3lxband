const cfg = window.N3LX;
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const albums = cfg.albums;
const chapter = i => 'Capítulo '+String(i+1).padStart(2,'0');
const slides = [
  {image:'assets/nelson-1.webp', label:'Nos ensaios', title:'Nelson Secco', style:'portrait'},
  {image:'assets/nelson-2.webp', label:'Nos ensaios', title:'Voz e guitarra', style:'singing'},
  ...albums.map((album,i)=>({...album,label:chapter(i)}))
];
const hero = $('#inicio');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let current=0, requestId=0, startTouch, heroTimer;

function scheduleHero(){
  clearTimeout(heroTimer);
  if(!document.hidden) heroTimer=setTimeout(()=>slide(1),5500);
}

async function slide(delta){
  const id=++requestId;
  current=(current+delta+slides.length)%slides.length;
  const {image,label,title,style=''}=slides[current];
  const next=new Image();
  next.src=image;
  next.className=style;
  next.alt='';
  scheduleHero();
  try { await next.decode(); } catch { return; }
  if(id!==requestId) return;
  const old=hero.querySelector('.scenery:not(.outgoing)');
  const scene=document.createElement('div');
  scene.className='scenery';
  scene.append(next);
  hero.querySelector('.outgoing')?.remove();
  old.before(scene);
  old.classList.add('outgoing');
  old.setAttribute('aria-hidden','true');
  if(motion.matches) old.remove();
  else {
    const fade=old.animate([{opacity:1},{opacity:0}],{duration:850,easing:'ease-in-out',fill:'forwards'});
    fade.onfinish=()=>old.remove();
  }
  $('#chapter').textContent=label;
  $('#album').textContent=title;
}

$('#prev').onclick=()=>slide(-1);
$('#next').onclick=()=>slide(1);
hero.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    slide(e.key==='ArrowLeft'?-1:1);
  }
});
hero.addEventListener('touchstart',e=>{
  startTouch=e.touches.length===1&&!e.target.closest('button,a')?e.touches[0]:null;
},{passive:true});
hero.addEventListener('touchend',e=>{
  if(!startTouch) return;
  const dx=e.changedTouches[0].clientX-startTouch.clientX;
  const dy=e.changedTouches[0].clientY-startTouch.clientY;
  startTouch=null;
  if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.5) slide(dx<0?1:-1);
},{passive:true});
hero.addEventListener('touchcancel',()=>{startTouch=null});
document.addEventListener('visibilitychange',scheduleHero);
scheduleHero();

albums.forEach(({title,image,playlist},i)=>{
  const a=document.createElement('a');
  a.setAttribute('aria-label','Ouvir '+title+' no YouTube em nova aba');
  external(a,'https://www.youtube.com/watch?v='+playlist);
  a.innerHTML='<figure><div class="cover"><img src="'+image+'" alt="" loading="lazy"></div><figcaption><small>'+chapter(i)+'</small>'+title+'</figcaption></figure><span><svg><use href="#yt"/></svg>Ouvir no YouTube</span>';
  $('#discs').append(a);
});

if(!motion.matches && 'IntersectionObserver' in window){
  const reveal=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting) continue;
      const el=entry.target;
      reveal.unobserve(el);
      if(motion.matches || el.matches(':focus-within')) continue;
      el.animate([{opacity:.3,transform:'translateY(14px)'},{opacity:1,transform:'none'}],
        {duration:480,easing:'cubic-bezier(.2,.65,.32,1)'});
    }
  },{threshold:.05});
  all('.section h2, .signature, .cover, .thumbnail').forEach(el=>reveal.observe(el));
}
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
 const shows=$('#shows').getBoundingClientRect();
 const hasButton=all('article .btn').some(b=>{
   const r=b.getBoundingClientRect();
   return r.bottom>0 && r.top<window.innerHeight;
 });
 $('.float').classList.toggle('show',shows.top<0 && shows.bottom>=window.innerHeight && !hasButton);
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
