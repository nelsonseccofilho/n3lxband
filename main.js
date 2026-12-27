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
  const show = type==='solo'
    ? ($('#operador').value==='solo' ? 'o show solo com você no controle do VS' : 'o show solo com técnico de VS')
    : type==='banda' ? 'o show com banda completa' : 'um show do N3LX';
  const message='Olá, Nelson! Gostaria de consultar a disponibilidade e o valor da diária para '+show+'.\n\nData e horário: \nCidade e local: \nTipo de evento: \nPúblico estimado: ';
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
  const title=solo?(operator?'Solo com técnico de VS':'Solo com Nelson no controle do VS'):'Banda completa';
  const position=solo
    ? (operator
      ? 'O técnico de VS dispara as bases de estúdio na lateral do palco, com visão direta de Nelson. A produção combina quem fornece esse profissional. A casa mantém o técnico de som.'
      : 'Nelson controla as bases de estúdio sem sair do microfone. O computador e a interface ficam ao alcance da mão, em suporte firme e com espaço para tocar guitarra. A casa fornece o técnico de som.')
    : 'Nelson fica ao centro, de frente para a plateia. O segundo guitarrista fica sempre à direita de Nelson, à esquerda de quem vê o show. O baixista ocupa o lado oposto e o baterista fica ao fundo.';
  const front=solo
    ? 'Voz e guitarra ao vivo, com segunda guitarra, baixo e bateria gravados em estúdio.'
    : 'Voz, duas guitarras, baixo e bateria ao vivo. Do VS, só os efeitos sonoros chegam ao público.';
  const phones=solo
    ? 'Nelson ouve as bases e o clique do metrônomo nos fones.'
    : 'Os quatro músicos ouvem os efeitos do VS e o clique do metrônomo nos fones. Prever um receptor por músico ou complementar com fones da casa.';
  all('button[data-map]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.map===type)));
  $('#stage').innerHTML=`
    <img src="assets/${type}.svg" alt="${title}. Vista da plateia e conexões da interface de áudio com a mesa, o PA e os fones.">
    <div>
      <h3>${title}</h3>
      <p>${position}</p>
      <p class="routing"><strong>Som do público</strong> · ${front}</p>
      <p class="routing"><strong>Retorno M-VAVE WP-12</strong> · ${phones}</p>
      <a class="tech" href="N3LX-${type}.pdf" download="N3LX-${type}.pdf"><svg><use href="#down"/></svg>Baixar mapa e ficha técnica (PDF)</a>
    </div>`;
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
