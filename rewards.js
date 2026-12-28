/* rewards.js - castle building, weekly challenges and trophies, login streak, rare stickers, accessories,
   Master challenges, the weekly Boss and weak-spot practice. Everything it stores lives in NEW fields of the save
   (bricks, cplaced, castles, login, wk, trophies, accs, acc, master, boss). Nothing old is touched. */
(()=>{
'use strict';
const RW=window.RW={};
const uniq=a=>[...new Set(a)];
const TRACE=/trace/;
const hashS=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
const monday=d=>{const x=new Date(d);x.setHours(12,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return dayKey(x)};
const weekId=()=>monday(new Date());

/* ---------- week record ---------- */
function wk(){
  const id=weekId();
  if(!S.wk||S.wk.id!==id)S.wk={id,rounds:0,perfects:0,q:0,acts:[],days:[],master:0,boss:0,done:[]};
  return S.wk;
}
const masterEver=()=>Object.keys(MENUS).some(k=>RW.masterOpen(k));
const CH={
  rounds:{icon:'⭐',n:[8,10,12],text:n=>`Finish ${n} rounds`,get:w=>w.rounds},
  perfects:{icon:'💯',n:[2,3,4],text:n=>`Get ${n} perfect rounds`,get:w=>w.perfects},
  q:{icon:'🎯',n:[80,100,130],text:n=>`Answer ${n} questions`,get:w=>w.q},
  acts:{icon:'🎈',n:[4,5,6],text:n=>`Try ${n} different activities`,get:w=>w.acts.length},
  days:{icon:'📅',n:[3,4,4],text:n=>`Play on ${n} different days`,get:w=>w.days.length},
  master:{icon:'👑',n:[1,1,2],text:n=>n===1?'Finish a Master challenge':`Finish ${n} Master challenges`,get:w=>w.master}
};
function plan(){
  const w=wk(),keys=Object.keys(CH).filter(k=>k!=='master'||masterEver()),seed=hashS(w.id),out=[];
  for(let i=0;i<3;i++){const k=keys[(seed+i*2)%keys.length];if(!out.some(o=>o.k===k))out.push({k,n:CH[k].n[(seed>>3)%3]});else{const alt=keys.find(x=>!out.some(o=>o.k===x));out.push({k:alt,n:CH[alt].n[(seed>>3)%3]})}}
  return out;
}
RW.plan=plan;

/* ---------- gifts ---------- */
const rareIds=()=>{const o=[];SP.forEach((pg,p)=>{if(pg.rare)for(let i=0;i<8;i++)o.push(p+':'+i)});return o};
function giveRare(){
  const un=rareIds().filter(id=>!S.stickers[id]);if(!un.length)return null;
  const id=pick(un);S.stickers[id]={n:1,shiny:true};S.newStickers=S.newStickers||[];S.newStickers.push(id);return id;
}
const giveBricks=n=>{S.bricks=(S.bricks||0)+n};
function giveAcc(id){S.accs=S.accs||[];if(S.accs.includes(id))return false;S.accs.push(id);if(!S.acc)S.acc=id;return true}
const accName=id=>(ACCS.find(a=>a.id===id)||{}).n||id;

/* checks every weekly challenge; returns a list of things she just won */
function check(){
  const w=wk(),ev=[];
  plan().forEach(p=>{
    if(w.done.includes(p.k))return;
    if(CH[p.k].get(w)>=p.n){w.done.push(p.k);giveBricks(2);ev.push({em:CH[p.k].icon,text:`Challenge done: ${CH[p.k].text(p.n)}`,say:'You finished a weekly challenge!',bricks:2})}
  });
  if(w.boss>0&&!w.done.includes('boss')){w.done.push('boss');giveBricks(2);ev.push({em:'🐲',text:'Boss challenge done!',say:'You beat the boss this week!',bricks:2})}
  if(w.done.length>=4&&!S.trophies.includes(w.id)){
    S.trophies.push(w.id);giveBricks(3);const r=giveRare();const gotAcc=giveAcc('wings')?'wings':null;
    ev.push({em:'🏆',text:'Weekly trophy!'+(r?' And a rare sticker!':'')+(gotAcc?' And fairy wings!':''),say:'You won the weekly trophy!',bricks:3,rare:r});
  }
  return ev;
}
const evHTML=ev=>ev.map(e=>`<div class="row"><div class="badge" style="background:var(--purple);color:#fff;box-shadow:0 4px 0 #6139B0">${e.em} ${esc(e.text)}</div></div>`).join('');

/* ---------- after a normal round ---------- */
RW.afterRound=function(o){
  const w=wk();w.rounds++;if(o.f===o.n)w.perfects++;w.q+=o.n;if(!w.acts.includes(o.id))w.acts.push(o.id);
  const d=dayKey();if(!w.days.includes(d))w.days.push(d);
  giveBricks(1);
  const ev=check(),left=S.bricks-S.cplaced;
  return {html:`<div class="row"><div class="badge" style="background:#D97B3F;color:#fff;box-shadow:0 4px 0 #A85A27">🧱 +1 brick</div></div>${evHTML(ev)}`,say:['You earned a brick for your castle!',...ev.map(e=>e.say)],ev};
};

/* ---------- login streak ---------- */
const MILES={2:{b:2},3:{b:3},5:{acc:'necklace'},7:{b:3,rare:1},10:{b:5},14:{rare:1,acc:'flowers'},21:{b:8},30:{rare:1,b:5}};
RW.login=function(){
  const L=S.login,today=dayKey(),y=dayKey(new Date(Date.now()-864e5));
  if(L.last===today)return null;
  L.cur=L.last===y?L.cur+1:1;L.last=today;L.best=Math.max(L.best||0,L.cur);
  let toast=`🔥 ${L.cur} day${L.cur>1?'s':''} in a row!`,say=null;
  let m=MILES[L.cur];if(!m&&L.cur>30&&L.cur%7===0)m={b:5};
  if(m&&!L.got.includes(L.cur)){
    L.got.push(L.cur);const bits=[];
    if(m.b){giveBricks(m.b);bits.push(`${m.b} bricks`)}
    if(m.rare){const r=giveRare();if(r)bits.push('a rare sticker')}
    if(m.acc&&giveAcc(m.acc))bits.push(accName(m.acc));
    toast=`🔥 ${L.cur} days in a row! Gift: ${bits.join(', ')||'a surprise'}`;say=[`${NUMW[Math.min(L.cur,30)]||L.cur} days in a row!`,'Here is a gift for you!'];
  }
  save();
  return {toast,say};
};
const nextMile=()=>{const c=S.login.cur;return Object.keys(MILES).map(Number).find(m=>m>c)||(Math.floor(c/7)+1)*7};

/* ---------- the castle ---------- */
const PIECES=[];
{
  const BC=['#F2B8A0','#EBA98F','#F6C6B0','#E89F86'],ST='#7A4A2A';
  const br=(x,y,w,h,i)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${BC[i%4]}" stroke="${ST}" stroke-width="1.5"/>`;
  let n=0;
  for(let r=0;r<6;r++){const y=250-r*20;
    if(r%2===0)for(let c=0;c<4;c++)PIECES.push(br(120+c*40,y,40,20,n++));
    else{PIECES.push(br(120,y,20,20,n++));for(let c=0;c<3;c++)PIECES.push(br(140+c*40,y,40,20,n++));PIECES.push(br(260,y,20,20,n++))}}
  for(const x0 of [70,280])for(let r=0;r<8;r++){const y=250-r*20;for(let c=0;c<2;c++)PIECES.push(br(x0+c*25,y,25,20,n++))}
  PIECES.push(`<path d="M182 270V246Q200 222 218 246V270Z" fill="#7A4A2A" stroke="#4E2D17" stroke-width="2"/><circle cx="212" cy="256" r="2.5" fill="#FFC928"/>`);
  for(let i=0;i<5;i++)PIECES.push(`<rect x="${120+i*34+(i?0:0)}" y="132" width="26" height="18" rx="2" fill="${BC[i%4]}" stroke="${ST}" stroke-width="1.5"/>`);
  [[150,190],[250,190]].forEach(([x,y])=>PIECES.push(`<rect x="${x-9}" y="${y-14}" width="18" height="28" rx="9" fill="#9EDBFF" stroke="#2D5E8C" stroke-width="2"/>`));
  [[95,170],[305,170]].forEach(([x,y])=>PIECES.push(`<rect x="${x-8}" y="${y-12}" width="16" height="24" rx="8" fill="#9EDBFF" stroke="#2D5E8C" stroke-width="2"/>`));
  [70,280].forEach(x=>{PIECES.push(`<path d="M${x-8} 110H${x+58}L${x+50} 88H${x}Z" fill="#E94F8B" stroke="#9B2A5A" stroke-width="2" stroke-linejoin="round"/>`);PIECES.push(`<path d="M${x} 88H${x+50}L${x+25} 40Z" fill="#FF6FB1" stroke="#9B2A5A" stroke-width="2" stroke-linejoin="round"/>`)});
  [[95,40],[305,40],[200,132]].forEach(([x,y])=>PIECES.push(`<path d="M${x} ${y}V${y-26}" stroke="#7A4A2A" stroke-width="3"/><path d="M${x} ${y-26}L${x+18} ${y-20}L${x} ${y-14}Z" fill="#FFC928" stroke="#B88A00" stroke-width="1.5"/>`));
  [0,1,2].forEach(i=>PIECES.push(`<rect x="${192-i*4+ (i%2?2:0)}" y="${270+i*8}" width="${16+i*8}" height="8" rx="3" fill="#E5D3A8" stroke="#B8A06A" stroke-width="1.5"/>`));
  [[40,280,'#FF9EC4'],[330,282,'#FFD84D'],[90,288,'#B18CFF'],[300,290,'#FF9EC4'],[150,290,'#FFD84D'],[250,288,'#B18CFF']].forEach(([x,y,c])=>PIECES.push(`<path d="M${x} ${y}V${y-12}" stroke="#2E8F34" stroke-width="2.5"/><circle cx="${x}" cy="${y-14}" r="6" fill="${c}" stroke="#7A4A2A" stroke-width="1.2"/><circle cx="${x}" cy="${y-14}" r="2.2" fill="#fff"/>`));
  [[20,250],[375,250]].forEach(([x,y])=>PIECES.push(`<rect x="${x-3}" y="${y-6}" width="6" height="30" fill="#7A4A2A"/><circle cx="${x}" cy="${y-14}" r="18" fill="#4CC152" stroke="#2E8F34" stroke-width="2"/>`));
  PIECES.push(`<ellipse cx="200" cy="296" rx="22" ry="6" fill="#B8E3FF" stroke="#4A8BC4" stroke-width="2"/>`);
  PIECES.push(`<path d="M200 296V282M192 282Q200 270 208 282" fill="none" stroke="#4A8BC4" stroke-width="2.5"/>`);
  PIECES.push(`<path d="M14 150A130 130 0 0 1 386 150" fill="none" stroke="#F2564B" stroke-width="5" opacity=".7"/><path d="M22 150A122 122 0 0 1 378 150" fill="none" stroke="#FFC928" stroke-width="5" opacity=".7"/><path d="M30 150A114 114 0 0 1 370 150" fill="none" stroke="#4CC152" stroke-width="5" opacity=".7"/><path d="M38 150A106 106 0 0 1 362 150" fill="none" stroke="#3D8BFF" stroke-width="5" opacity=".7"/>`);
}
RW.PIECES=PIECES;
RW.giveRare=()=>giveRare();RW.giveBricks=n=>giveBricks(n);RW.giveAcc=id=>giveAcc(id);
const castleSVG=(n,last)=>`<svg viewBox="0 0 400 310" class="castle" role="img" aria-label="Your castle, ${n} of ${PIECES.length} pieces built"><rect width="400" height="310" rx="18" fill="#CFEBFF"/><path d="M0 262Q200 244 400 262V310H0Z" fill="#8FD58A"/><path d="M0 276Q200 262 400 276V310H0Z" fill="#6BC46A"/>${PIECES.slice(0,n).map((p,i)=>`<g class="${i===last?'cpop':''}">${p}</g>`).join('')}</svg>`;
RW.screenCastle=function(last=-1,msg=''){
  stopSay();const total=PIECES.length,left=Math.max(0,(S.bricks||0)-(S.cplaced||0)),done=S.cplaced>=total;
  render(`<div class="topbar">${ibtn('home',ICON.home,'Home')}<div class="pips"><div class="bubble">🏰 ${S.cplaced}/${total}</div></div>${ibtn('week','🏆','This week')}</div>
  <div class="castlewrap">${castleSVG(S.cplaced,last)}
  <div class="cinfo">${msg?`<div class="badge">${esc(msg)}</div>`:''}
  ${done?`<div class="badge" style="background:var(--green);color:#fff;box-shadow:0 4px 0 #2E8F34">Your castle is finished! 🎉</div><button class="btn big" data-act="newcastle">Build a new castle</button>`
   :left>0?`<div class="bubble">🧱 ${left} brick${left>1?'s':''} ready</div><div class="row"><button class="btn big" data-act="cplace">Place a brick</button>${left>2?'<button class="btn" data-act="cplaceall">Place all</button>':''}</div>`
   :`<div class="bubble">🧱 Finish a round to earn a brick!</div>`}
  ${S.castles?`<small>Castles finished: ${S.castles} 🏰</small>`:''}</div></div>`);
};
function placeBricks(k){
  const total=PIECES.length;let n=0;
  while(n<k&&S.cplaced<total&&S.bricks>S.cplaced){S.cplaced++;n++}
  save();sfx.pop();
  if(S.cplaced>=total){sfx.win();RW.screenCastle(S.cplaced-1,'Castle finished!');sayParts(['Wow! Your castle is finished!','You are a castle builder!']);if(!S._cdone)S._cdone=1}
  else{RW.screenCastle(S.cplaced-1);if(n)sayParts([pick(['Look at that!','Lovely!','Hooray!','Beautiful!'])])}
}

/* ---------- weekly screen ---------- */
RW.screenWeek=function(){
  stopSay();const w=wk(),p=plan();
  const row=(em,text,cur,n,done)=>`<div class="chrow ${done?'done':''}"><span class="em">${em}</span><div class="chm"><div>${esc(text)}</div><div class="bar"><i style="width:${Math.min(100,cur/n*100)}%"></i></div></div><b>${done?'✓':Math.min(cur,n)+'/'+n}</b></div>`;
  const rows=p.map(x=>row(CH[x.k].icon,CH[x.k].text(x.n),CH[x.k].get(w),x.n,w.done.includes(x.k))).join('');
  const rare=rareIds().filter(id=>S.stickers[id]).length;
  render(`<div class="topbar">${ibtn('home',ICON.home,'Home')}<div class="pips"><div class="bubble">This week</div></div>${ibtn('castle','🏰','Castle')}</div>
  <div class="wkhub">
   <div class="chlist">${rows}${row('🐲','Beat the weekly Boss',w.boss,1,w.done.includes('boss'))}</div>
   <button class="btn big" data-act="boss">🐲 Weekly Boss</button>
   <div class="wkfoot"><div class="stat2"><b>🏆 ${S.trophies.length}</b><small>trophies</small></div><div class="stat2"><b>🔥 ${S.login.cur}</b><small>days in a row · next gift at ${nextMile()}</small></div><div class="stat2"><b>✨ ${rare}/${rareIds().length}</b><small>rare stickers found</small></div></div>
   <small class="wkhint">Finish all four to win the weekly trophy. Rare stickers hide in trophies, the Boss and long streaks!</small></div>`);
};

/* ---------- accessories in the wardrobe ---------- */
RW.wardrobeExtra=function(){
  const sw=ACCS.map(a=>{const own=(S.accs||[]).includes(a.id);return `<button class="accbtn ${S.acc===a.id?'on':''} ${own?'':'lock'}" data-act="${own?'acc':'accno'}" data-arg="${a.id}" aria-label="${a.n}${own?'':', locked'}"><span>${own?a.em:'🔒'}</span><small>${own?a.n:'win it!'}</small></button>`}).join('');
  return `<div class="accs"><button class="accbtn ${S.acc?'':'on'}" data-act="acc" data-arg="">✖<small>none</small></button>${sw}</div>`;
};

/* ---------- home extras ---------- */
const weakAll=()=>{const out=[];Object.keys(ACT_NAME).filter(id=>!TRACE.test(id)).forEach(id=>{if(!openId(id))return;weakKeys(id).slice(0,4).forEach(k=>out.push({id,key:k,level:Math.min(2,A(id).level)}))});return out};
const openId=id=>{const m=menuOfAct(id);return !!m&&isOpen(MENUS[m].items.find(i=>i.id===id))};
RW.homeExtra=function(){
  const left=Math.max(0,(S.bricks||0)-(S.cplaced||0)),w=wk(),pl=plan(),done=w.done.length,weak=weakAll().length>=3;
  return `<div class="mystuff extra">
   <button class="card" style="--c:#D97B3F;--cd:#A85A27" data-act="castle"><div class="art"><span class="em">🏰</span></div><div class="glyph sm">${left?'🧱 '+left:S.cplaced+'/'+PIECES.length}</div></button>
   <button class="card" style="--c:${pal(4)[0]};--cd:${pal(4)[1]}" data-act="week"><div class="art"><span class="em">🏆</span></div><div class="glyph sm">${done}/4 · 🔥${S.login.cur}</div></button>
   ${weak?`<button class="card" style="--c:${pal(1)[0]};--cd:${pal(1)[1]}" data-act="practice"><div class="art"><span class="em">💪</span></div><div class="glyph sm">Practice</div></button>`:''}
  </div>`;
};

/* ---------- mixed rounds: Practice, Master, Boss ---------- */
RW.masterOpen=function(menu){
  if(S.unlockAll)return true;
  const its=MENUS[menu].items.filter(i=>!TRACE.test(i.id)&&i.id!=='lread'&&true);
  const ok=its.filter(i=>{const a=A(i.id);return a.level>=2&&a.passed>0}).length;
  return ok>=Math.min(3,its.length);
};
RW.masterCard=function(menu){
  const open=RW.masterOpen(menu),m=(S.master||{})[menu]||{rounds:0,best:0};
  return `<button class="card master ${open?'':'locked'}" style="--c:#8E5BE8;--cd:#6139B0" data-act="${open?'master':'masterlock'}" data-arg="${menu}">${open?'':ICON.lock}<div class="glyph">👑</div><div class="cname">Master</div><div class="lvl">${[0,1,2].map(i=>`<i class="${m.best>i?'f':''}"></i>`).join('')}</div></button>`;
};
const actsOfMenu=menu=>MENUS[menu].items.filter(i=>isOpen(i)&&!TRACE.test(i.id)).map(i=>i.id);
const allOpenActs=()=>{const o=[];Object.keys(MENUS).forEach(k=>o.push(...actsOfMenu(k)));return uniq(o)};
RW.startMix=function(kind,arg){
  let items=[];const mk=(id,level,key)=>({id,level,key:key||null});
  if(kind==='practice'){items=shuffle(weakAll()).slice(0,8)}
  else if(kind==='master'){const acts=shuffle(actsOfMenu(arg));for(let i=0;i<10;i++)items.push(mk(acts[i%acts.length],2))}
  else{const acts=shuffle(allOpenActs());for(let i=0;i<10;i++){const id=acts[i%acts.length];items.push(mk(id,Math.max(1,Math.min(2,A(id).level))))}}
  if(!items.length)return;
  R={mix:true,kind,arg,back:kind==='master'?'menu':'home',id:items[0].id,level:items[0].level,i:0,total:items.length,items,marks:Array(items.length).fill(null),first:0,missed:[],cleared:[],miss:0,lock:false,paletteShift:rnd(8),buddy:pickBuddy(),run:0,slip:0,ups:0,maxCombo:0,speedy:0,timed:kind==='master',tsec:kind==='master'?9:0};
  if(kind==='master')menuOf=arg;
  renderQ();
};
const BOSSES=['🐲','🦖','👾','🐙','🧌'];
const bossOf=()=>BOSSES[hashS(weekId())%BOSSES.length];
RW.screenBoss=function(){
  stopSay();const w=wk(),beat=w.boss>0;
  render(`<div class="topbar">${ibtn('home',ICON.home,'Home')}<div class="pips"><div class="bubble">Weekly Boss</div></div></div>
  <div class="splash"><div class="bossface ${beat?'beat':''}">${bossOf()}</div>
  <div class="bubble">${beat?'You beat the boss this week! Play again for fun.':'Answer all the questions to beat the boss!'}</div>
  <button class="bigplay" data-act="bossgo" aria-label="Play">${ICON.play}</button></div>`);
  sayParts([beat?'You beat the boss this week!':'The weekly boss is here!','Mixed questions from everything. You can do it!']);
};
RW.finishMix=function(){
  const m=R,f=m.first,n=m.total,kind=m.kind;
  (m.mixres||[]).forEach(r=>{const a=A(r.id);a.asked++;if(r.first)a.correct++;a.last=Date.now();
    a.weak=a.weak||[];if(r.first)a.weak=a.weak.filter(k=>k!==r.key);else if(!a.weak.includes(r.key))a.weak.push(r.key);a.weak=a.weak.slice(-12)});
  const stars=f>=Math.ceil(n*.85)?3:f>=Math.ceil(n*.6)?2:1,before=S.stars||0;S.stars=before+stars;
  const newDress=DRESSES.findIndex(d=>d.need>before&&d.need<=S.stars);
  const w=wk();w.q+=n;const d=dayKey();if(!w.days.includes(d))w.days.push(d);
  (m.mixres||[]).forEach(r=>{if(!w.acts.includes(r.id))w.acts.push(r.id)});
  let badges='',say=[],bricks=1,rare=null;
  if(kind==='master'){
    const rec=S.master[m.arg]||(S.master[m.arg]={rounds:0,best:0});rec.rounds++;rec.best=Math.max(rec.best,stars);w.master++;
    bricks=1+stars;if(stars===3&&Math.random()<.5)rare=giveRare();
  }else if(kind==='boss'){
    const win=f>=Math.ceil(n*.5);
    if(win){const first=w.boss===0;w.boss++;S.boss.wins=(S.boss.wins||0)+1;S.boss.last=w.id;
      if(first){bricks=3;rare=giveRare();if(giveAcc('flowers'))badges+=`<div class="row"><div class="badge" style="background:var(--pink);color:#fff;box-shadow:0 4px 0 #C84682">🌸 Flower garland!</div></div>`}else bricks=1;
      badges+=`<div class="row"><div class="badge" style="background:var(--green);color:#fff;box-shadow:0 4px 0 #2E8F34">${bossOf()} Boss beaten!</div></div>`;say.push('You beat the boss!')}
    else{badges+=`<div class="row"><div class="badge">${bossOf()} Almost! Try again.</div></div>`;say.push('Almost! The boss is tired. Try again!');bricks=1}
  }else{bricks=1;badges+=`<div class="row"><div class="badge" style="background:var(--teal);color:#fff;box-shadow:0 4px 0 #12807F">💪 Practice star!</div></div>`}
  giveBricks(bricks);
  if(rare){badges+=`<div class="row"><div class="hero2">${stickerHTML(rare,{shiny:true,big:true})}</div><div class="badge" style="background:var(--purple);color:#fff;box-shadow:0 4px 0 #6139B0">✨ Rare sticker!</div></div>`;say.push('A rare sticker!')}
  const ev=check();badges+=evHTML(ev);ev.forEach(e=>say.push(e.say));
  if(newDress>0)say.push('Jean has a new gown to wear!');
  S.bestCombo=Math.max(S.bestCombo||0,m.maxCombo||0);
  save();R=null;sfx.win();
  const again=kind==='master'?ibtn('master',ICON.playDark,'Play again',m.arg):ibtn(kind==='boss'?'bossgo':'practice',ICON.playDark,'Play again');
  render(`<div class="celebrate"><div class="confetti">${confettiHTML()}</div>
   <div class="stars">${[0,1,2].map(i=>ICON.star(i<stars)).join('')}</div>
   <div class="row cast"><div class="princess-hero">${princessSVG('happy',{pose:'cheer'})}</div></div>
   <div class="row"><div class="badge" style="background:#D97B3F;color:#fff;box-shadow:0 4px 0 #A85A27">🧱 +${bricks} brick${bricks>1?'s':''}</div></div>${badges}
   <div class="actions">${again}${newDress>0?ibtn('wardrobe',princessSVG('happy',{head:true}),'Wardrobe'):''}${ibtn('castle','🏰','Castle')}${kind==='master'?ibtn('menu-back',ICON.back,'Back'):''}${ibtn('home',ICON.home,'Home')}</div></div>`);
  sayParts([f>=Math.ceil(n*.85)?'Brilliant!':'Well done!','You earned bricks for your castle!',...say]);
};

/* ---------- clicks ---------- */
RW.click=function(act,arg,t){
  switch(act){
   case 'castle':RW.screenCastle();sayParts(['Your castle!']);return true;
   case 'cplace':placeBricks(1);return true;
   case 'cplaceall':placeBricks(999);return true;
   case 'newcastle':S.castles=(S.castles||0)+1;S.cplaced=0;save();RW.screenCastle();sayParts(['Let us build a new castle!']);return true;
   case 'week':RW.screenWeek();sayParts(['This week!']);return true;
   case 'boss':RW.screenBoss();return true;
   case 'bossgo':RW.startMix('boss');return true;
   case 'practice':RW.startMix('practice');return true;
   case 'master':RW.startMix('master',arg);return true;
   case 'masterlock':{t.style.animation='shake .4s';setTimeout(()=>t.style.animation='',420);if(!t.querySelector('.lockhint')){t.insertAdjacentHTML('beforeend','<div class="lockhint">Reach the top level in a few activities</div>');setTimeout(()=>{const h=t.querySelector('.lockhint');if(h)h.remove()},3000)}sayParts(['Get to the top level first!']);return true}
   case 'acc':S.acc=arg;save();sfx.win();screenWardrobe();sayParts([arg?pick(['How lovely!','I love it!']):'Back to plain!']);return true;
   case 'accno':t.style.animation='shake .4s';setTimeout(()=>t.style.animation='',420);sayParts(['Win it in the weekly challenges!']);return true;
  }
  return false;
};
/* the finished-castle counter */
window.addEventListener('pagehide',()=>{try{save()}catch(e){}});
})();
