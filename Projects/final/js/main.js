(()=>{
const $=id=>document.getElementById(id), root=document.documentElement;
const W=[["海賊","かいぞく","kaizoku","pirate"],["仲間","なかま","nakama","crewmate"],["船","ふね","fune","ship"],["宝","たから","takara","treasure"],["夢","ゆめ","yume","dream"],["海","うみ","umi","sea"],["肉","にく","niku","meat"],["王","おう","ou","king"],["自由","じゆう","jiyuu","freedom"],["島","しま","shima","island"],["冒険","ぼうけん","bouken","adventure"],["木","き","ki","tree"]];
const LINES=[["おれは海賊王になる！","I'll be the {w7} of the {w0}s!"],["仲間がいる！","I have {w1}s!"],["あの船で海へ行こう！","Let's go to {w5} on that {w2}!"],["宝は島にある！","The {w3} is on the {w9}!"],["肉をくれ！","Give me {w6}!"],["夢は冒険だ！","My {w4} is {w10}!"],["木の上で、自由に生きる！","We live in {w8}, up in the {w11}!"]];
const TV_SCENES=[["luffy.gif","Luffy tipping his straw hat"],["nami-sanji.gif","Luffy, Nami, and Sanji together"],["zoro.gif","Zoro with his swords"],["usopp.gif","Usopp and Nami reacting"],["chopper.gif","Chopper laughing"]];
const TIERS=[["Platform",3,1],["Walls",5,1],["Rope Bridge",8,2],["Roof",10,2],["Crow's Nest",14,3],["Big Deal Flag",20,3]];
const ARCS=[["EP 1: The Wallpaper Arc","wallpaper.jpg","Wallpaper arc"],["EP 2: Tournament of Snacks","snacks.jpg","Tournament of snacks"],["EP 3: My Sword Is Sad","sadsword.jpg","A collection of swords"],["EP 4: The Power of Friendship","friendship.jpg","Friends celebrating together"],["EP 5: Final Form: Breakfast","breakfast.jpg","A breakfast feast"]];
const EPS=1155, EPSEC=1440, SPEED=0.25, MAX_CHECKS=6;
const fresh=()=>({cash:0,wood:0,crew:1,lead:0,heat:0,chk:0,eps:0,prison:0,jail:0,night:1,box:W.map(()=>1),tier:0,joined:{}});
let S=fresh();
try{const r=localStorage.getItem('bdt1');if(r)S=Object.assign(fresh(),JSON.parse(r))}catch(e){}
let playing=false,woodAcc=0,subAcc=0,line=0,cur=0,lock=false,won=false,buildCheat=false,cheatStep=0,cheatTimer;
const dorm={on:false,hype:0,step:0,time:10,taps:[]};

function log(t,c){const ul=$('log'),li=document.createElement('li');li.textContent=t;if(c)li.className=c;ul.prepend(li);while(ul.children.length>3)ul.lastChild.remove()}
const mastered=()=>S.box.filter(b=>b>=5).length;
const fluency=()=>Math.round(S.box.reduce((a,b)=>a+b-1,0)/(W.length*4)*100);
function join(k,msg){if(S.joined[k])return;S.joined[k]=1;S.crew++;log(msg,'good');drawCrew()}
function drawCrew(){const c=$('crew');c.innerHTML='';for(let i=0;i<S.crew;i++){const s=document.createElement('span');s.className='crew-member';s.style.animationDelay=(i*.2)+'s';c.appendChild(s)}}

/* cereal */
const sl=$('leadSlider');
function cerealUI(){const L=+sl.value;$('leadPct').textContent=L+'%';$('leadMargin').textContent='$'+(1+.03*L).toFixed(2);$('leadSays').textContent=L<20?'"fully safe"':L<60?'"within tolerance"':'"totally fine, trust us"'}
sl.oninput=cerealUI;
$('runLine').onclick=()=>{const L=+sl.value;S.cash+=10*(1+.03*L);S.lead+=L*.12;
  if(S.lead>=100){S.cash*=.4;S.lead=30;log('RECALL. Boxes pulled from 40 states. Cash down 60%.','bad')}else log('Sold 10 boxes at $'+(1+.03*L).toFixed(2)+' margin.')};
function leadWarn(){const l=S.lead;$('leadWarn').textContent=l<25?'':l<50?'The belt smells faintly sweet.':l<75?'The room is turning yellow-green. Your hands feel slow.':'You can taste metal. A recall letter is being typed.'}

/* checks */
$('printChk').onclick=()=>{if(S.chk>=MAX_CHECKS){log('You can only print 6 checks at once. Cash some first.');return}
  S.chk++;S.heat+=1;const d=document.createElement('img');d.className='chk';d.src='media/blankcheck.png';d.alt='Printed blank check';$('tray').appendChild(d)};
$('cashChk').onclick=()=>{const n=S.chk;if(!n){log('Nothing to cash. Print some first.');return}
  S.cash+=40*n;S.heat+=9*n;S.chk=0;$('tray').innerHTML='';log('Cashed '+n+' blank check'+(n>1?'s':'')+' for $'+40*n+'.','good');if(S.heat>=100)raid()};
function pressNote(){const h=S.heat;$('pressNote').textContent=h<30?'The bank is friendly. The bank is also a federal institution.':h<60?'A teller made a phone call.':h<85?'A plain sedan has been parked outside for hours.':'You hear helicopters.'}
function raid(){S.prison=30;S.jail++;S.cash=Math.floor(S.cash*.25);S.chk=0;S.heat=25;$('tray').innerHTML='';
  if(dorm.on)endDorm(false,true);playing=false;$('playBtn').textContent='Play at 0.25x';
  $('raid').classList.add('on');setTimeout(()=>$('raid').classList.remove('on'),1800);
  log('Federal prison. 30 seconds. Cash seized down to a quarter. Study or watch to pass the time.','bad')}

/* dorm */
function startNight(){if(lock||dorm.on||S.night>5)return;dorm.on=true;dorm.hype=0;dorm.step=0;dorm.taps=[];dorm.time=Math.max(6,11-S.night);
  const arc=ARCS[S.night-1];$('animeTitle').textContent=arc[0];$('animeImage').src='media/'+arc[1];$('animeImage').alt=arc[2];
  $('dormScreen').dataset.hide=0;root.style.setProperty('--dark',1);$('tapBtn').textContent='TAP!'}
function tap(){if(!dorm.on)return;dorm.hype=Math.min(100,dorm.hype+5);dorm.taps.push(performance.now())}
function endDorm(ok,quiet){dorm.on=false;root.style.setProperty('--dark',0);$('tapBtn').textContent='Start the night';$('tapRate').textContent='';
  if(quiet)return;
  if(ok){const completedNight=S.night;S.wood+=3;log('Night '+completedNight+' survived. Inspiration gained: +3 planks.','good');
    if(S.night===2)join('mate','Your roommate found the chem notes and asked about the treehouse. They are in.');
    if(completedNight===5){
      join('hall','The kid down the hall heard the cheering. He is in too.');
      S.night=6;$('animeTitle').textContent='All five nights survived. Back to the treehouse!';
      $('tapBtn').textContent='Play again';$('ground').scrollIntoView({behavior:'smooth',block:'start'});
      log('All five nights survived. Sent back to the treehouse.','good');
    }else S.night++}
  else{$('dormScreen').dataset.hide=1;setTimeout(()=>{$('dormScreen').dataset.hide=0},2200);S.wood=Math.max(0,S.wood-1);log('Roommate walked in. You were "studying organic chemistry". -1 plank.','bad')}}
$('tapBtn').onclick=()=>{if(dorm.on){tap();return}if(S.night>5)S.night=1;startNight()};
addEventListener('keydown',e=>{
  if(e.code==='Space'&&dorm.on&&document.activeElement!==$('tapBtn')){e.preventDefault();tap()}
  if(!e.ctrlKey)return;
  if(e.code==='Semicolon'){e.preventDefault();if(e.repeat)return;S.cash+=1000;buildCheat=true;buildUI();
    log('Cheat activated: +$1,000. Treehouse builds no longer require planks, crew, or mastered words.','good');return}
  const key=e.key.toLowerCase();
  if(key==='y'){e.preventDefault();cheatStep=1;clearTimeout(cheatTimer);cheatTimer=setTimeout(()=>cheatStep=0,1500);return}
  if(key==='c'&&cheatStep){e.preventDefault();clearTimeout(cheatTimer);cheatStep=0;
    if(won)return;S.tier=TIERS.length;drawHouse();win()}
});

/* language */
function pick(){const w=S.box.map((b,i)=>i===cur?0:(6-b)*(6-b));let t=w.reduce((a,b)=>a+b,0),r=Math.random()*t,i=0;for(;i<w.length-1;i++){r-=w[i];if(r<=0)break}cur=i}
function card(){pick();const w=W[cur];$('cJp').textContent=w[0];$('cKana').textContent=w[1];$('cRo').textContent=w[2];
  const others=W.map((x,i)=>i).filter(i=>i!==cur).sort(()=>Math.random()-.5).slice(0,3),opts=[cur,...others].sort(()=>Math.random()-.5),o=$('opts');o.innerHTML='';
  opts.forEach(i=>{const b=document.createElement('button');b.className='btn';b.textContent=W[i][3];b.onclick=()=>answer(b,i);o.appendChild(b)});updateMastered();subs()}
function answer(b,i){const all=[...$('opts').children];all.forEach(x=>x.disabled=true);
  if(i===cur){b.classList.add('good');S.box[cur]=Math.min(5,S.box[cur]+1);S.cash+=3;if(S.prison>0)S.prison=Math.max(0,S.prison-3);
    if(mastered()>=6)join('lang','A pirate fan heard you speak Japanese and signed up for the crew.')}
  else{b.classList.add('bad');all.find(x=>x.textContent===W[cur][3]).classList.add('good');S.box[cur]=1}
  setTimeout(card,650)}
function updateMastered(){$('mastered').textContent=mastered()+' / '+W.length}
function subs(){const L=LINES[line%LINES.length],scene=TV_SCENES[line%TV_SCENES.length],image=$('tvScene');
  const src='media/'+scene[0];if(image.getAttribute('src')!==src)image.setAttribute('src',src);image.alt=scene[1];$('subJ').textContent=L[0];
  $('subE').innerHTML=L[1].replace(/\{w(\d+)\}/g,(m,i)=>S.box[i]>=3?'<b class="mastered-word">'+W[i][3]+'</b>':W[i][3])}
$('subs').onclick=()=>{line++;subAcc=0;subs()};

/* tv */
$('playBtn').onclick=()=>{playing=!playing;$('playBtn').textContent=playing?'Pause':'Play at 0.25x'};
function tvUI(){$('epV').textContent=S.eps.toFixed(4)+' / '+EPS+' episodes';
  const sec=(EPS-S.eps)*EPSEC/SPEED,d=Math.floor(sec/86400),h=Math.floor(sec%86400/3600),m=Math.floor(sec%3600/60);
  $('epLeft').textContent=d+'d '+h+'h '+m+'m';$('epBar').style.width=Math.max(S.eps>0?.5:0,S.eps/EPS*100)+'%';$('sEps').textContent=S.eps.toFixed(3)}

/* treehouse */
$('buyPlank').onclick=()=>{if(S.cash>=50){S.cash-=50;S.wood+=5}else log('Lumber costs $50 for 5 planks.')};
$('buildBtn').onclick=()=>{if(S.tier>=6||(lock&&!buildCheat))return;const t=TIERS[S.tier];
  if(!buildCheat){if(S.wood<t[1])return log('Need '+t[1]+' planks for the '+t[0]+'.');
    if(S.crew<t[2])return log('The '+t[0]+' needs a crew of '+t[2]+'.');
    if(S.tier===5&&mastered()<4)return log('Name the house in Japanese first: master 4 words.');
    S.wood-=t[1]}
  S.tier++;drawHouse();log('Built: '+t[0]+'.','good');if(S.tier===6)win()};
function buildUI(){if(S.tier>=6){$('buildName').textContent='Complete';$('buildCost').textContent='';return}const t=TIERS[S.tier];
  if(buildCheat){$('buildName').textContent='Next: '+t[0];$('buildCost').textContent='Cheat active · no requirements';return}
  $('buildName').textContent='Next: '+t[0];$('buildCost').textContent=t[1]+' planks · crew '+t[2]+(S.tier===5?' · 4 words':'')}
function drawHouse(){const n=S.tier,s=[];
  s.push('<circle cx="80" cy="110" r="46" fill="#1f3a22"/><circle cx="160" cy="76" r="58" fill="#254a29"/><circle cx="250" cy="112" r="44" fill="#1f3a22"/>');
  s.push('<rect x="138" y="130" width="44" height="80" fill="#4b3524"/><rect x="0" y="200" width="320" height="10" fill="#2d4a2a"/>');
  const g=(i,x)=>n>i?x:'';
  s.push(g(0,'<rect x="76" y="130" width="168" height="10" fill="#d29a5c" stroke="#8a5a2c"/>'));
  s.push(g(1,'<rect x="92" y="90" width="136" height="40" fill="#8a5a2c"/><rect x="110" y="102" width="22" height="18" fill="#0b130f"/><rect x="190" y="102" width="22" height="18" fill="#0b130f"/>'));
  s.push(g(2,'<path d="M244 134 L306 148" stroke="#d29a5c" stroke-width="6"/><rect x="302" y="120" width="10" height="82" fill="#4b3524"/>'));
  s.push(g(3,'<polygon points="82,90 160,48 238,90" fill="#a34a2a"/>'));
  s.push(g(4,'<rect x="151" y="26" width="18" height="22" fill="#d29a5c" stroke="#8a5a2c"/>'));
  s.push(g(5,'<line x1="160" y1="2" x2="160" y2="26" stroke="#ecf3e6"/><polygon points="160,2 194,10 160,18" fill="#ff5d4a"/><text x="168" y="14" font-size="8" fill="#fff" font-family="sans-serif">家</text>'));
  if(n<6){const gx=[[76,130,168,10],[92,90,136,40],[244,132,62,16],[82,48,156,42],[151,26,18,22],[156,2,38,24]][n];s.push('<rect x="'+gx[0]+'" y="'+gx[1]+'" width="'+gx[2]+'" height="'+gx[3]+'" fill="none" stroke="#d29a5c" stroke-dasharray="4 4" opacity=".6"/>')}
  $('house').innerHTML=s.join('');buildUI()}

/* win + fx */
function win(){won=true;$('winTxt').textContent='Crew of '+S.crew+'. $'+Math.floor(S.cash)+' in the bank. '+S.jail+' trip'+(S.jail===1?'':'s')+' to federal prison. '+mastered()+' Japanese words mastered. '+S.eps.toFixed(4)+' of '+EPS+' episodes watched at 0.25x. The cereal is still on shelves.';
  $('win').classList.add('on');$('ground').scrollIntoView({behavior:'smooth',block:'start'});confetti()}
$('again').onclick=()=>{S=fresh();try{localStorage.removeItem('bdt1')}catch(e){}won=false;playing=false;dorm.on=false;lock=false;buildCheat=false;
  root.style.setProperty('--dark',0);root.style.setProperty('--fog',0);$('playBtn').textContent='Play at 0.25x';$('tapBtn').textContent='Start the night';$('dormScreen').dataset.hide=0;
  sl.value=0;cerealUI();$('tray').innerHTML='';$('win').classList.remove('on');drawHouse();drawCrew();card();
  $('scene').scrollIntoView({behavior:'smooth',block:'start'})};
function confetti(){const c=$('fx'),x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;const cols=['#86c46b','#d29a5c','#9fd8ff','#ff9ab0','#c6e23a'];
  const p=Array.from({length:140},()=>({x:Math.random()*c.width,y:-20-Math.random()*c.height*.5,v:2+Math.random()*4,s:4+Math.random()*6,c:cols[Math.random()*5|0],r:Math.random()*6}));let f=0;
  (function a(){x.clearRect(0,0,c.width,c.height);p.forEach(q=>{q.y+=q.v;q.r+=.1;x.fillStyle=q.c;x.fillRect(q.x+Math.sin(q.r)*10,q.y,q.s,q.s*.6)});if(++f<260)requestAnimationFrame(a);else x.clearRect(0,0,c.width,c.height)})()}

/* prison banner */
const cb=document.createElement('div');cb.className='card prison-banner';
cb.innerHTML='<div class="cell"><div class="bars"></div><div><b>Federal Correctional Treehouse Annex</b><br><span class="mono" id="cellT"></span><br><span class="small">Each right answer in the Language Loft takes 3 seconds off.</span></div></div>';
$('scene').prepend(cb);

/* main loop */
const lockIds=['rCereal','rPress','rDorm'];
function tick(){const dt=.1;
  S.heat=Math.max(0,S.heat-.5*dt);S.lead=Math.max(0,S.lead-.25*dt);
  if(S.prison>0){S.prison-=dt;if(S.prison<=0){S.prison=0;join('cell','Released. Your cellmate wants to live in the woods too.');log('Released from federal prison.','good')}}
  lock=S.prison>0;lockIds.forEach(i=>$(i).classList.toggle('locked',lock));$('ground').classList.toggle('locked',lock);
  $('buildBtn').disabled=(lock&&!buildCheat)||S.tier>=6;$('buyPlank').disabled=lock;$('tapBtn').disabled=lock;
  if(S.night>5)$('tapBtn').textContent='Play again';
  cb.style.display=lock?'block':'none';if(lock)$('cellT').textContent=Math.ceil(S.prison)+'s remaining';
  if(playing){S.eps+=dt*SPEED/EPSEC;woodAcc+=dt;subAcc+=dt;
    if(woodAcc>=20){woodAcc=0;S.wood++;log('Fell asleep on the couch. Woke up with a plank. +1 plank.')}
    if(subAcc>=6){subAcc=0;line++;subs()}}
  if(dorm.on){dorm.step+=dt/dorm.time*100;const now=performance.now();dorm.taps=dorm.taps.filter(t=>now-t<1000);
    $('tapRate').textContent=dorm.taps.length+' taps/s';
    if(dorm.hype>=100)endDorm(true);else if(dorm.step>=100)endDorm(false)}
  const st=dorm.on?dorm.step:0,hy=dorm.on?dorm.hype:0;
  $('hypeBar').style.width=hy+'%';$('stepBar').style.width=st+'%';
  $('stepV').textContent=!dorm.on?'quiet':st<40?'distant':st<70?'in the hallway':st<90?'at the door':'KEY IN LOCK';
  $('nightN').textContent=S.night>5?'complete':S.night+' / 5';$('chkN').textContent=S.chk;
  root.style.setProperty('--fog',Math.min(1,S.lead/100));
  $('sCash').textContent='$'+Math.floor(S.cash);$('sWood').textContent=Math.floor(S.wood);$('sCrew').textContent=S.crew;$('sFlu').textContent=fluency()+'%';
  $('mSus').style.width=Math.min(100,S.heat)+'%';$('mLead').style.width=Math.min(100,S.lead)+'%';
  $('buyPlank').textContent='Buy 5 planks ($50)';
  leadWarn();pressNote();tvUI();buildUI()}
if(S.night>5){
  $('animeTitle').textContent='All five nights survived. Back to the treehouse!';
  $('animeImage').src='media/breakfast.jpg';$('animeImage').alt='A breakfast feast';
  $('tapBtn').textContent='Play again';
}
setInterval(tick,100);
setInterval(()=>{try{localStorage.setItem('b  dt1',JSON.stringify(S))}catch(e){}},5000);
cerealUI();drawHouse();drawCrew();card();subs();
log('Welcome. Start anywhere.');
})();
