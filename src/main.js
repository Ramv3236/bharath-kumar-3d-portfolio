import {initStage} from './stage.js';
const $=s=>document.querySelector(s);
const PLAY='<i><svg viewBox="0 0 24 24"><path d="M5 3l16 9-16 9z"/></svg></i>';

/* To add a video: put its YouTube id, a title and a short note in the right list. */
const sets={
 wide:[
  ['X9UMtTtRQJo','Celestia Villas','Property promo with floor plans'],
  ['E8rUSyHgRoM','Celestia Villas, part two','Property promo'],
  ['M-Qu_bLAZXY','Celestia Villas brochure','The brochure as a video'],
  ['2j4ud2letGs','Green Fields','Property promo'],
  ['HZ0HGtlWrbU','Aranya','Farmhouse community promo'],
  ['PWzLLSf1FXA','Launch video one','Project launch'],
  ['79VjBfBW8Ic','Launch video two','Project launch'],
  ['k0p2VND1534','Portfolio video','Personal showcase'],
  [null,'Behance video','Uploaded to the Behance gallery','https://www-ccv.adobe.io/v1/player/ccv/Bx9hKi6YuH5/embed?api_key=behance1&bgcolor=%23000000']],
 tall:[
  ['TgntkeIyBy0','Aranya customer mela','Event video'],
  ['A-sRg3mGKHs','Aranya invitation','Event invite, August 2025'],
  ['AafpXPaZPS8','Celestia bhoomi pooja','Ceremony video'],
  ['-Ue_QG59Vzw','Short one','Interiors'],
  ['HIhMsHFlM64','Short two','Interiors, piece to camera'],
  ['HEcHkwp0iHY','Short three','Street and car footage'],
  ['lSe7ac3YerE','Devotional channel','Vertical video'],
  ['P2-VGtNdcfc','Kitchen video','On site at an interior fit-out']]};

const dlg=$('#player'),slot=$('#slot');
const show=h=>{slot.innerHTML=h;dlg.showModal()};
dlg.addEventListener('close',()=>slot.innerHTML='');
dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('.close'))dlg.close()});

/* Curved screening wall */
const room=$('#room'),ring=$('#ring');
let kind='wide',els=[],pos=0,goal=0,raf=0,W=0,H=0;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function play(i){const v=sets[kind][i];show(`<iframe class="${kind}" title="${v[1]}" src="${v[3]||`https://www.youtube.com/embed/${v[0]}?autoplay=1&rel=0`}" allow="autoplay;encrypted-media;fullscreen;picture-in-picture" allowfullscreen></iframe>`)}
function build(){
  room.dataset.kind=kind;
  ring.innerHTML='';
  els=sets[kind].map((v,i)=>{
    const b=document.createElement('button');b.className='scr';b.setAttribute('aria-label','Play '+v[1]);
    b.innerHTML=(v[0]?`<img alt="" draggable="false" src="https://i.ytimg.com/vi/${v[0]}/${kind=='wide'?'maxresdefault':'oardefault'}.jpg">`:`<span class="txt">${v[1]}</span>`)+PLAY;
    const im=b.querySelector('img');if(im)im.onerror=()=>{im.onerror=null;im.src=`https://i.ytimg.com/vi/${v[0]}/hqdefault.jpg`};
    b.onclick=()=>{if(moved)return;Math.round(goal)===i?play(i):go(i)};
    b.onfocus=()=>{if(b.matches(':focus-visible'))go(i)};
    ring.append(b);return b});
  size();pos=goal=kind=='wide'?Math.min(1,els.length-1):2;go(goal);
}
function size(){
  const rw=room.clientWidth,rh=room.clientHeight;
  if(kind=='wide'){W=Math.min(rw*.74,rh*.8*16/9,860);H=W*9/16}else{H=Math.min(rh*(rw>800?.8:.96),rw*1.15);W=H*9/16}
  els.forEach(e=>{e.style.width=W+'px';e.style.height=H+'px';e.style.left=-W/2+'px';e.style.top=-H/2+'px'});draw();
}
function draw(){
  const step=kind=='wide'?36:17,R=(W*1.07/2)/Math.tan(step/2*Math.PI/180);
  els.forEach((e,i)=>{const d=i-pos,a=Math.abs(d);
    e.style.visibility=a*step>72?'hidden':'visible';
    e.style.transform=`translateZ(${R}px) rotateY(${-d*step}deg) translateZ(${-R}px)`;
    e.style.setProperty('--dim',Math.min(.72,a*.45));
    e.classList.toggle('on',a<.3)});
}
function tick(){pos+=(goal-pos)*.14;if(Math.abs(goal-pos)<.002){pos=goal;raf=0;draw();return}draw();raf=requestAnimationFrame(tick)}
function run(){if(still){pos=goal;draw()}else if(!raf)raf=requestAnimationFrame(tick)}
function go(i){goal=Math.max(0,Math.min(els.length-1,i));const v=sets[kind][goal];$('#nowT').textContent=v[1];$('#nowD').textContent=v[2];$('#prev').disabled=goal===0;$('#next').disabled=goal===els.length-1;run()}
$('#prev').onclick=()=>go(goal-1);$('#next').onclick=()=>go(goal+1);
document.querySelectorAll('.switch button').forEach(b=>b.onclick=()=>{kind=b.dataset.set;document.querySelectorAll('.switch button').forEach(x=>x.setAttribute('aria-pressed',x===b));build()});
room.addEventListener('keydown',e=>{const k={ArrowLeft:-1,ArrowRight:1}[e.key];if(k){e.preventDefault();go(goal+k);els[goal].focus({preventScroll:true})}});
let sx=null,sp=0,moved=false;
room.addEventListener('pointerdown',e=>{sx=e.clientX;sp=goal;moved=false});
addEventListener('pointermove',e=>{if(sx===null)return;const dx=e.clientX-sx;if(Math.abs(dx)>8)moved=true;if(moved){goal=Math.max(-.3,Math.min(els.length-.7,sp-dx/(W*.8)));run()}});
const up=()=>{if(sx===null)return;sx=null;if(moved){go(Math.round(goal));setTimeout(()=>moved=false,50)}};
addEventListener('pointerup',up);addEventListener('pointercancel',up);
addEventListener('resize',size);build();

/* Printed sheets */
function sheet(host,title,front,back){
  const d=document.createElement('div');d.className='sheet';
  d.innerHTML=`<button class="leaf" aria-label="Enlarge ${title}"><img loading="lazy" alt="${title}" src="img/${front}.jpg">${back?`<img loading="lazy" alt="${title}, back" src="img/${back}.jpg">`:''}</button><div class="cap"><b>${title}</b>${back?'<button>Turn over</button>':''}</div>`;
  const l=d.querySelector('.leaf');let t=0;
  l.onclick=()=>show(`<img alt="${title}" src="img/${t%2?back:front}.jpg">`);
  if(back)d.querySelector('.cap button').onclick=()=>{t++;l.style.setProperty('--turn',t*180+'deg')};
  if(!still&&matchMedia('(hover:hover)').matches){
    d.onpointermove=e=>{const r=d.getBoundingClientRect();l.classList.add('live');l.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*22+'deg');l.style.setProperty('--rx',-((e.clientY-r.top)/r.height-.5)*14+'deg')};
    d.onpointerleave=()=>{l.classList.remove('live');l.style.removeProperty('--ry');l.style.removeProperty('--rx')};
    const c=d.querySelector('.cap button');if(c)c.addEventListener('click',()=>l.classList.remove('live'));
  }
  $(host).append(d);
}
sheet('#brochures','Celestia Villas','celestia-front','celestia-back');
sheet('#brochures','Aranya, 112 acres','aranya-front','aranya-back');
sheet('#brochures','Green Fields, Jogipet','jogipet-front','jogipet-back');
sheet('#invites','Celestia brochure launch','launch');
sheet('#invites','Green Fields launch','greenfields-launch');
sheet('#invites','Bhoomi pooja','bhoomi');
sheet('#invites','Channel partner meet','partner');
sheet('#boards','Aranya digital brochure, 12 pages','aranya-ebrochure');
sheet('#boards','Aranya posts and stories','aranya-social');
sheet('#boards','Villa posts and stories','villa-social');

/* Experience timeline */
const jobs=[
 [12,'1 year','Amrita ENT and BLUME Health','Video editor and videographer',['Filmed doctors explaining health topics and edited the footage into educational videos.','Recorded surgical procedures and handled post-production for the surgical videos.','Filmed and edited patient testimonials about their experiences at the hospitals.']],
 [12,'1 year','Realflick Devotional','Video editor, Hyderabad',['Filmed and edited devotional videos for YouTube and Instagram.','Designed YouTube thumbnails to highlight the subject of each video.','Optimized titles, descriptions and tags to help viewers find videos through search.']],
 [8,'8 months','5th Dimension Technologies','Video editor, Hyderabad',['Edited video footage for internal company projects and client assignments.']],
 [4,'4 months','Saavithri Handlooms','Video editor and graphic designer, Hyderabad',['Filmed handloom products and edited promotional videos for YouTube and Instagram.','Designed product posters and campaign graphics for the brand.','Optimized YouTube and Instagram posts for search.']],
 [6,'6 months','Aalayam Realty','Video editor and graphic designer, Hyderabad',['Shot property footage and edited real estate promotions for YouTube and Instagram.','Created property posters and marketing graphics for real estate campaigns.','Managed search engine optimization for both social channels.']]];
const track=$('#track');
function pick(i,f){[...track.children].forEach((c,k)=>{c.setAttribute('aria-selected',k===i);c.tabIndex=k===i?0:-1});const j=jobs[i];$('#job').innerHTML=`<div><h3>${j[2]}</h3><p>${j[3]}, ${j[1]}</p></div><ul>${j[4].map(x=>`<li>${x}</li>`).join('')}</ul>`;if(f)track.children[i].focus()}
jobs.forEach((j,i)=>{const b=document.createElement('button');b.className='clip';b.setAttribute('role','tab');b.setAttribute('aria-controls','job');b.style.setProperty('--m',j[0]);b.innerHTML=`<span>${j[2]}</span><small>${j[1]}</small>`;b.onclick=()=>pick(i);b.onkeydown=e=>{const k={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key];if(k){e.preventDefault();pick((i+k+jobs.length)%jobs.length,true)}};track.append(b)});
pick(0);

const bar=$('.bar'),solid=()=>bar.classList.toggle('solid',$('#work').getBoundingClientRect().top<70);addEventListener('scroll',solid,{passive:true});solid();

try{initStage($('#stage'),$('.hero'),$('#title'),still)}catch(e){console.warn('3D scene unavailable',e)}
