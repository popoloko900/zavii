'use strict';
const $ = id => document.getElementById(id);
const main=$('main'), dialog=$('viewer'), screenBox=$('screen');
const platforms=$('platforms');
const files={
 vigil:{windows:'Zavii-Ember-Windows-x64.zip',android:'Zavii-Android.apk'},
 silent:{windows:'Silent-Zavii-0.11-Windows-x64.zip',android:'Silent-Zavii-Android.apk'}
};
const downloadBase='https://github.com/popoloko900/zavii/releases/latest/download/';
let english=false;
try { english=localStorage.getItem('zavii-lang')==='en'; } catch {}
const t=(uk,en)=>english?en:uk;
const gameName=id=>id==='vigil'?t('Завій','Zavii'):t('Silent Завій','Silent Zavii');
const subtitle=id=>id==='vigil'?t('П’ять годин прокляття','Five Hours of the Curse'):t('Ніч, яка не закінчується','The Night That Never Ends');
const description=id=>id==='vigil'?
t('Пам’ятаєш тільки дзвін. Ти розплющуєш очі в темній церкві. З рації тебе кличуть на ім’я. Стеж за сімома камерами й прислухайся до кроків. До світанку ще п’ять годин.',
'All you remember is the bell. You wake up in a dark church. A voice on the radio calls your name. Watch seven cameras and listen for footsteps. Five hours until dawn.'):
t('Максим прокидається в порожній стайні. Друзі зникли, а за ворітьми хтось чекає. З ліхтариком у руці пройди селом, розгадай загадки його мешканців і знайди вихід із Завою.',
'Maxym wakes up in an empty stable. His friends are gone. Someone is waiting beyond the gate. Take your flashlight, unravel the villagers’ secrets and find a way out of Zavii.');
const shots=id=>id==='vigil'?t(['Церковна варта','Вівтар на камері','Склад','Хтось у проході','За склом','Перехоплений сигнал'],['Church watch','Altar feed','The storeroom','In the doorway','Behind the glass','Signal hijacked']):
t(['Стайня','Вулиці Завою','Покинута школа','Під церквою','Лісове озеро','З глибини'],['The stable','Streets of Zavii','Abandoned school','Beneath the church','Forest lake','From the depths']);
const svg=path=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45">'+path+'</svg>';
const arrow=svg('<path d="M2 12h19m-7-7 7 7-7 7"/>');
const play=svg('<path fill="currentColor" stroke="none" d="M6 3l15 9-15 9z"/>');
const save=svg('<path d="M12 2v13m-5-5 5 5 5-5M4 15v6h16v-6"/>');
const closeIcon=svg('<path d="M4 4l16 16M4 20 20 4"/>');
const windowsIcon=svg('<path fill="currentColor" stroke="none" d="M2 4.8 10.3 3.6v7.7H2zm9.6-1.4L22 2v9.3H11.6zM2 12.6h8.3v7.8L2 19.2zm9.6 0H22V22l-10.4-1.4z"/>');
const androidIcon=svg('<path d="m6.2 4.8 2.1 3.6m9.5-3.6-2.1 3.6" stroke-linecap="round"/><path fill="currentColor" stroke="none" fill-rule="evenodd" d="M1 18a11 11 0 0 1 22 0H1zm5.3-4.3a1 1 0 1 0 2 0 1 1 0 1 0-2 0zm9.4 0a1 1 0 1 0 2 0 1 1 0 1 0-2 0z"/>');
const divider='<div class="split" aria-hidden="true"><svg viewBox="0 0 56 112" stroke="#edd8b3" fill="none"><path fill="#0b0c0df5" d="M28 22 50 56 28 90 6 56z"/><path d="M28 0v112M1 56h54M28 30 45 56 28 82 11 56z"/><path fill="#edd8b3" d="M28 36 31 53 40 56 31 59 28 76 25 59 16 56 25 53z"/></svg></div>';
const layers='<div class="art"></div><div class="fog"></div><div class="shade"></div><canvas aria-hidden="true"></canvas>';
const heading=(id,h)=>`<${h} class="title">${gameName(id)}</${h}><div class="sub">${subtitle(id)}</div>`;
const trailer=id=>`<button class="trailer" data-play="${id}" aria-label="${t('Трейлер','Trailer')} · ${gameName(id)}"><i>${play}</i>${t('Трейлер','Trailer')}</button>`;
function world(id){
 return `<article class="world ${id}">${layers}<div class="group">
 <div class="number" aria-hidden="true"><i></i>${id==='vigil'?'I':'II'}<i></i></div>
 ${heading(id,'h2')}<div class="actions"><a class="more" aria-label="${t('Про гру','Explore')} · ${gameName(id)}" href="#${id}">${t('Про гру','Explore')}${arrow}</a>
 ${trailer(id)}</div></div></article>`;
}
const back=()=>`<a class="back" href="#home">${arrow}${t('До вибору гри','Both games')}</a>`;
function showPlatforms(id){
 const vigil=id==='vigil';
 const option=(os,icon,label,info,size)=>`<a class="platform" data-os="${os}" href="${downloadBase+files[id][os]}" download="${files[id][os]}">
   ${icon}<span><strong>${label}</strong><small>${info} · ${size}</small></span>${save}</a>`;
 platforms.className=id;
 $('platform-game').textContent=gameName(id);
 $('platform-title').textContent=t('Обери платформу','Choose a platform');
 $('platform-close').innerHTML=closeIcon;
 $('platform-close').setAttribute('aria-label',t('Закрити','Close'));
 $('platform-list').innerHTML=
   option('windows',windowsIcon,'Windows','x64 · ZIP',vigil?t('1,84 ГБ','1.84 GB'):t('191 МБ','191 MB'))+
   option('android',androidIcon,'Android',vigil?'8.0+ · APK':'7.0+ · APK',vigil?t('1,11 ГБ','1.11 GB'):t('203 МБ','203 MB'));
 platforms.showModal();
 soundState();
}
$('platform-close').onclick=()=>platforms.close();
platforms.onclick=e=>{
 if(e.target!==platforms)return;
 const r=platforms.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)platforms.close();
};
platforms.onclose=()=>soundState();
function details(id){
 const other=id==='vigil'?'silent':'vigil';
 return `<article class="${id}"><section class="stage">${layers}${back()}${heading(id,'h1')}
 <p>${description(id)}</p>
 <div class="actions"><button type="button" class="download" data-download="${id}" aria-haspopup="dialog" aria-controls="platforms">${save}${t('Завантажити','Download')}</button>${trailer(id)}</div>
 <div class="meta">Windows &nbsp;·&nbsp; Android &nbsp;·&nbsp; ${t('Безкоштовно','Free')}<br>${t('Мова гри — українська','Game language — Ukrainian')}</div>
 </section>
 <section class="gallery"><h2 class="look">${t('Кадри з гри','Screenshots')}</h2><div class="stills">${shots(id).map((label,n)=>`<button data-still="${n}"><img loading="lazy" src="media/${id}${n}.webp" alt="${label}"></button>`).join('')}</div></section>
 <details class="install"><summary>${t('Як запустити гру','How to play')}</summary>
 <p><strong>Windows x64</strong> · ${t('Розпакуй ZIP в окрему папку та запусти Zavii.exe.','Extract the ZIP to a folder and run Zavii.exe.')}</p>
 <p><strong>Android ${id==='vigil'?'8.0+ (ARM64, ARMv7)':'7.0+ (ARM64, x86-64)'}</strong> · ${t('Відкрий завантажений APK на телефоні, встанови гру й поверни екран горизонтально. Потрібна підтримка OpenGL ES 3.0.','Open the downloaded APK on your phone, install the game and turn the screen sideways. Requires OpenGL ES 3.0.')}</p>
 <p>${t('У грі та трейлері є раптові звуки, скримери й спалахи.','The game and trailer contain sudden sounds, jump scares and flashes.')} &nbsp; <a href="media/SHA256.txt?v=platforms-1" download>SHA-256</a></p></details>
 <footer class="foot">${back()}<a class="jump" href="#${other}">${gameName(other)}${arrow}</a></footer></article>`;
}
let route='',frame=0,ambient=false;
const sounds=['wind','night'].map(name=>{const a=new Audio();a.preload='none';a.src='media/'+name+'.mp3';a.loop=true;return a});
function soundState(){
 $('audio').setAttribute('aria-pressed',String(ambient));
 $('audio').setAttribute('aria-label',ambient?t('Вимкнути звук','Mute sound'):t('Увімкнути звук','Enable sound'));
 $('audio').querySelector('span').textContent=t('Звук','Sound')+(ambient?t(' увімк.',' on'):t(' вимк.',' off'));
 sounds.forEach((a,n)=>{
  a.volume=(route==='vigil'?1-n:route==='silent'?n:.64)*.82;
  if(ambient&&!document.hidden&&!dialog.open&&!platforms.open) a.play().catch(err=>{if(err.name!=='AbortError'){ambient=false;soundState()}});
  else a.pause();
 });
}
$('audio').onclick=()=>{ambient=!ambient;soundState()};
document.addEventListener('visibilitychange',soundState);
function air(){
 cancelAnimationFrame(frame);
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const canvases=[...main.querySelectorAll('canvas')].map(c=>{
  const warm=!!c.closest('.vigil');
  c.width=820;c.height=960;
  const ctx=c.getContext('2d');
  const pts=Array.from({length:warm?67:94},()=>[Math.random()*820,Math.random()*960,Math.random()*1.6+.42,Math.random()*7]);
  return time=>{
   ctx.clearRect(0,0,820,960);
   ctx.fillStyle=warm?'#ffad57':'#d2e6eb';
   for(const [x,y,r,p] of pts){
    const py=(y+time*(warm?-11:6)*r%960+960)%960;
    ctx.globalAlpha=(warm?.62:.33)*(.56+.44*Math.sin(time*r+p))*Math.sin(Math.PI*py/960);
    ctx.beginPath();ctx.arc(x+Math.sin(time*.46+p)*23,py,r,0,Math.PI*2);ctx.fill();
   }
  }
 });
 let last=0;
 function draw(ms){if(ms-last>37&&!dialog.open&&!platforms.open){canvases.forEach(fn=>fn(ms/1000));last=ms}frame=requestAnimationFrame(draw)}
 frame=requestAnimationFrame(draw);
}
function render(changeLanguage=false){
 const key=location.hash.slice(1);
 route=Object.hasOwn(files,key)?key:'';
 if(dialog.open)dialog.close();
 if(platforms.open)platforms.close();
 document.documentElement.lang=english?'en':'uk';
 $('uk').setAttribute('aria-pressed',String(!english));$('en').setAttribute('aria-pressed',String(english));
 $('brand').textContent=t('Світи Завою','Worlds of Zavii');
 document.title=route?gameName(route)+' — '+subtitle(route):$('brand').textContent;
 document.querySelector('meta[name=description]').content=route?description(route):t('Дві українські горор-гри. Дивись трейлери та завантажуй Завій і Silent Завій для Windows та Android.','Two Ukrainian horror games. Watch trailers and download Zavii and Silent Zavii for Windows and Android.');
 main.innerHTML=route?details(route):'<section class="worlds" aria-label="'+$('brand').textContent+'">'+world('vigil')+divider+world('silent')+'</section>';
 if(!changeLanguage){scrollTo(0,0);main.tabIndex=-1;main.focus({preventScroll:true})}
 soundState();air();
}
for(const id of ['uk','en'])$(id).onclick=()=>{
 english=id==='en';try{localStorage.setItem('zavii-lang',id)}catch{}render(true)
};
let still=-1;
function showStill(n){
 still=(n+6)%6;
 const label=shots(route)[still];
 $('caption').textContent=label;
 screenBox.innerHTML=`<img src="media/${route}${still}.webp" alt="${label}">`;
 $('controls').innerHTML=`<button aria-label="${t('Попередній','Previous')}">${arrow}</button><span>0${still+1} / 06</span><button aria-label="${t('Наступний','Next')}">${arrow}</button>`;
 $('controls').firstElementChild.onclick=()=>showStill(still-1);
 $('controls').lastElementChild.onclick=()=>showStill(still+1);
}
main.onclick=e=>{
 const button=e.target.closest('button');
 if(!button)return;
 if(button.hasAttribute('data-download'))return showPlatforms(button.dataset.download);
 $('close').innerHTML=closeIcon;
 $('close').setAttribute('aria-label',t('Закрити','Close'));
 dialog.showModal();soundState();
 if(button.hasAttribute('data-still'))return showStill(+button.dataset.still);
 const id=button.dataset.play;
 still=-1;
 $('controls').replaceChildren();
 $('caption').textContent=gameName(id)+' · '+t('Трейлер','Trailer');
 screenBox.innerHTML=`<video controls playsinline preload="metadata" poster="media/${id}0.webp" src="media/${id}.mp4"><track kind="subtitles" src="media/${id}.en.vtt" srclang="en" label="English" ${english?'default':''}></video>`;
 const v=screenBox.firstChild;
 if(location.protocol==='file:'){
  const vtt={"vigil": "WEBVTT\n\n00:00:08.800 --> 00:00:11.867\nAFTER THE BELL\n\n00:00:17.900 --> 00:00:20.567\nSURVIVE UNTIL DAWN\n\n00:00:43.400 --> 00:00:48.367\nZAVII  ·  FIVE HOURS OF THE CURSE\n", "silent": "WEBVTT\n\n00:00:04.900 --> 00:00:07.867\nWHERE IS EVERYONE?\n\n00:00:24.100 --> 00:00:27.467\nTHE VILLAGE IS AWAKE\n\n00:00:45.000 --> 00:00:49.967\nSILENT ZAVII  ·  THE NIGHT THAT NEVER ENDS\n"};
  const track=v.querySelector("track");
  const url=URL.createObjectURL(new Blob([vtt[id]],{type:'text/vtt'}));
  track.src=url;
  dialog.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true});
 }
 v.volume=.65;v.play().catch(()=>{});
};
$('close').onclick=()=>dialog.close();
dialog.onclose=()=>{screenBox.replaceChildren();soundState()};
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
dialog.onkeydown=e=>{
 if(still<0)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();showStill(still+(e.key==='ArrowLeft'?-1:1))}
};
let downX;
screenBox.onpointerdown=e=>{downX=e.clientX};
screenBox.onpointerup=e=>{if(still>=0&&Math.abs(e.clientX-downX)>55)showStill(still+(e.clientX<downX?1:-1))};
addEventListener('hashchange',()=>render());
render();
