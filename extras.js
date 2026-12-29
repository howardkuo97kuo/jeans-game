/* extras.js - grown-up dashboard, daily time limit, several players, backup/restore, offline status,
   daily quests with chests, richer sound and animation, Chinese + English mode and a bilingual word game.
   Everything it stores lives in NEW fields of the save (lang, limit, limitExt, dq, lastBackup, calm) and in new
   per-day fields (days[day].sec, days[day].sub). Nothing old is renamed, moved or removed.
   Loaded last, so it can wrap the main game's functions (render, recStat, startRound, celebrate ...). */
(()=>{
'use strict';
const XT=window.XT={};
const E=s=>esc(String(s));
const zhOn=()=>S.lang==='zh';
const dayRec=()=>{S.days=S.days||{};const k=dayKey();return S.days[k]||(S.days[k]={q:0,ok:0})};
const hashX=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};

/* ======================= subjects ======================= */
const SUBJ=[['L','Letters','字母與英文','letters'],['Z','Zhuyin','注音符號','zhuyin'],['N','Numbers','數字','numbers'],['M','Multiply','乘法','multiply'],['T','Time','時間','time'],['A','Animals','動物','animals'],['S','Shapes','形狀','shapes']];
const MENU2S={letters:'L',zhuyin:'Z',numbers:'N',multiply:'M',time:'T',animals:'A',shapes:'S'};
const subjOf=id=>MENU2S[menuOfAct(id)]||'O';

/* ======================= play time, per-subject stats, quests: one hook on every answered question ======================= */
const _recStat=recStat;
window.recStat=function(id,key,ok){
  _recStat(id,key,ok);
  try{
    const d=dayRec();d.sub=d.sub||{};const s=subjOf(id),e=d.sub[s]||(d.sub[s]={q:0,ok:0});e.q++;if(ok)e.ok++;
    const q=dq();q.p.q=(q.p.q||0)+1;q.p['s'+s]=(q.p['s'+s]||0)+1;
    q.p.cur=ok?(q.p.cur||0)+1:0;q.p.run=Math.max(q.p.run||0,q.p.cur);
    if(!q.acts.includes(id))q.acts.push(id);
    save();questCheck();
  }catch(err){}
};
let lastAct=Date.now(),dirty=false;
['pointerdown','keydown','touchstart'].forEach(t=>document.addEventListener(t,()=>{lastAct=Date.now()},true));
const todaySec=()=>((S.days||{})[dayKey()]||{}).sec||0;
const limitSec=()=>(S.limit||0)*60+((S.limitExt||{})[dayKey()]||0)*60;
XT.blocked=()=>S.limit>0&&todaySec()>=limitSec();
let warned={};
setInterval(()=>{
  if(document.hidden||Date.now()-lastAct>60000)return;
  if(typeof onBreak!=='undefined'&&onBreak)return;
  if(document.querySelector('.parent'))return;
  const d=dayRec();d.sec=(d.sec||0)+1;dirty=true;
  if(d.sec%20===0){save();dirty=false}
  if(S.limit>0){
    const left=limitSec()-d.sec,k=dayKey()+':'+Math.round(left/60);
    if((left===300||left===60)&&!warned[k]){warned[k]=1;showToast(`⏰ <b>${left===300?'5 minutes':'1 minute'} left today</b>`)}
  }
},1000);
window.addEventListener('pagehide',()=>{if(dirty)try{save()}catch(e){}});

/* the daily limit never cuts a question in half: it stops the NEXT round from starting */
const _startRound=startRound;
window.startRound=function(id,force){if(XT.blocked()){XT.screenLimit();return}_startRound(id,force)};
{const _sm=RW.startMix;RW.startMix=function(a,b){if(XT.blocked()){XT.screenLimit();return}_sm(a,b)}}
XT.screenLimit=function(){
  stopSay();R=null;
  render(`<div class="splash xtlimit"><div class="princess-hero big">${princessSVG('happy',{pose:'wave'})}</div>
   <div class="bubble">That is all for today!</div><div class="bubble sub">今天玩夠囉，明天見！</div>
   <small>See you tomorrow, ${E(nm())}. You can still look at your stickers, gowns and castle.</small>
   <div class="actions">${ibtn('home',ICON.home,'Home')}${ibtn('stickers',ICON.book,'Stickers')}${ibtn('castle','🏰','Castle')}</div>
   <small class="xtgrown">Grown-ups: hold the gear for more time. 家長：長按右下角齒輪可延長時間。</small></div>
   <button class="gear" id="gear" aria-label="Grown-ups: press and hold">${ICON.gear}</button>`);
  sayParts(['That is all for today!',`See you tomorrow, ${nm()}!`]);
};

/* ======================= daily quests and chests ======================= */
const QPOOL=[
  {k:'q',em:'🎯',n:[10,15,20],text:n=>`Answer ${n} questions`,zh:n=>`答對或答完 ${n} 題`,get:p=>p.q||0},
  {k:'r',em:'⭐',n:[1,2,3],text:n=>`Finish ${n} round${n>1?'s':''}`,zh:n=>`完成 ${n} 回合`,get:p=>p.r||0},
  {k:'run',em:'🔥',n:[3,4,5],text:n=>`Get ${n} right in a row`,zh:n=>`連續答對 ${n} 題`,get:p=>p.run||0},
  {k:'perf',em:'💯',n:[1],text:()=>'Get a perfect round',zh:()=>'完成一次全對回合',get:p=>p.perf||0},
  {k:'acts',em:'🎈',n:[2,3],text:n=>`Try ${n} different activities`,zh:n=>`試玩 ${n} 種不同遊戲`,get:(p,q)=>q.acts.length},
  {k:'sL',em:'🔤',n:[6,10],text:n=>`Answer ${n} letter questions`,zh:n=>`字母／英文 ${n} 題`,get:p=>p.sL||0},
  {k:'sN',em:'🔢',n:[6,10],text:n=>`Answer ${n} number questions`,zh:n=>`數字 ${n} 題`,get:p=>p.sN||0}
];
function dq(){
  const q=S.dq,day=dayKey();
  if(q.day!==day){
    const seed=hashX(day+KEY),keys=QPOOL.slice(),ids=[];
    let i=0;while(ids.length<3&&keys.length){const j=(seed+i*7)%keys.length,it=keys.splice(j,1)[0];
      if(ids.some(x=>x.k[0]==='s')&&it.k[0]==='s'){i++;continue}
      ids.push({k:it.k,n:it.n[(seed>>>3)%it.n.length]});i++}
    q.day=day;q.ids=ids;q.p={};q.done=[];q.acts=[];
  }
  return q;
}
const qdef=k=>QPOOL.find(x=>x.k===k);
function questCheck(){
  const q=dq(),got=[];
  q.ids.forEach(it=>{
    if(q.done.includes(it.k))return;
    if(qdef(it.k).get(q.p,q)>=it.n){q.done.push(it.k);RW.giveBricks(1);got.push(it)}
  });
  if(!got.length)return null;
  let chest=false;
  if(q.done.length>=q.ids.length){q.chest=(q.chest||0)+1;chest=true}
  save();
  showToast(chest?'🎁 <b>All quests done! A chest is waiting!</b>':`🎯 <b>Quest done!</b> +1 🧱`);
  sfx.quest&&sfx.quest();
  return {got,chest};
}
{const _ar=RW.afterRound;
 RW.afterRound=function(o){
   const q=dq();q.p.r=(q.p.r||0)+1;if(o.f===o.n)q.p.perf=(q.p.perf||0)+1;
   const before=q.done.length,res=_ar(o),ev=questCheck();
   if(ev){res.html+=`<div class="row"><div class="badge" style="background:var(--teal);color:#fff;box-shadow:0 4px 0 #12807F">🎯 ${ev.chest?'All quests done! Open your chest!':'Quest done! +1 🧱'}</div></div>`;res.say=[...(res.say||[]),ev.chest?'You finished every quest! A chest is waiting!':'You finished a quest!']}
   return res;
 };
 const _fm=RW.finishMix;
 RW.finishMix=function(){
   const m=R,q=dq();if(m){q.p.r=(q.p.r||0)+1;if(m.first===m.total)q.p.perf=(q.p.perf||0)+1}
   _fm();questCheck();
 };
}
XT.screenQuests=function(msg=''){
  stopSay();const q=dq();
  const rows=q.ids.map(it=>{const d=qdef(it.k),cur=Math.min(it.n,d.get(q.p,q)),done=q.done.includes(it.k);
    return `<div class="chrow ${done?'done':''}"><span class="em">${d.em}</span><div class="chm"><div>${E(d.text(it.n))}</div><small class="zhsm">${E(d.zh(it.n))}</small><div class="bar"><i style="width:${cur/it.n*100}%"></i></div></div><b>${done?'✓':cur+'/'+it.n}</b></div>`}).join('');
  const ch=q.chest||0;
  render(`<div class="topbar">${ibtn('home',ICON.home,'Home')}<div class="pips"><div class="bubble">Today's quests · 今日任務</div></div></div>
  <div class="wkhub">${msg?`<div class="badge">${E(msg)}</div>`:''}
   <div class="chlist">${rows}</div>
   ${ch>0?`<button class="chestbtn" data-act="xtchest" aria-label="Open the chest"><span class="chest">🎁</span><b>${ch>1?ch+' chests! ':''}Tap to open!</b></button>`
    :`<div class="chestbtn idle"><span class="chest dim">🎁</span><small>Finish all three quests to win a surprise chest!<br>完成三個任務就能開寶箱。</small></div>`}
   <small class="wkhint">New quests every day. Each quest gives a brick for the castle. 每個任務可得 1 塊城堡磚。</small></div>`);
};
XT.openChest=function(){
  const q=dq();if(!(q.chest>0))return XT.screenQuests();
  q.chest--;q.opened=(q.opened||0)+1;
  const roll=Math.random();let hero='',badge='',say=[];
  if(roll<.12){const r=RW.giveRare&&RW.giveRare();
    if(r){hero=`<div class="hero2">${stickerHTML(r,{shiny:true,big:true})}</div>`;badge=`<div class="badge" style="background:var(--purple);color:#fff;box-shadow:0 4px 0 #6139B0">✨ Rare sticker!</div>`;say=['A rare sticker!']}}
  if(!badge&&roll<.55){const id=bonusSticker();hero=`<div class="hero2">${stickerHTML(id,{shiny:true,big:true})}</div>`;badge=`<div class="badge" style="background:var(--pink);color:#fff;box-shadow:0 4px 0 #C84682">Shiny sticker!</div>`;say=['A shiny sticker!']}
  if(!badge){const n=3+rnd(3);RW.giveBricks(n);badge=`<div class="badge" style="background:#D97B3F;color:#fff;box-shadow:0 4px 0 #A85A27">🧱 +${n} bricks</div>`;say=[`${NUMW[n]} bricks for your castle!`]}
  const more=(q.chest||0)>0;
  save();
  sfx.chest&&sfx.chest();
  render(`<div class="celebrate">
   <div class="chestopen"><span class="chest pop">🎉</span></div>
   <div class="row cast"><div class="princess-hero">${princessSVG('happy',{pose:'cheer'})}</div>${hero}</div>
   <div class="row">${badge}</div>
   <div class="actions">${more?ibtn('xtchest','🎁','Open another'):''}${ibtn('xtq','🎯','Quests')}${ibtn('castle','🏰','Castle')}${ibtn('home',ICON.home,'Home')}</div></div>`);
  XT.shower(['🎉','⭐','✨','💛','🎊'],22);
  sayParts(['A surprise!',...say,`Well done, ${nm()}!`]);
};
{const _he=RW.homeExtra;
 RW.homeExtra=function(){
   const h=_he(),q=dq(),n=q.done.length,t=q.ids.length,ch=q.chest||0;
   const card=`<button class="card ${ch?'xtglow':''}" style="--c:#12A7A0;--cd:#0C7A75" data-act="xtq"><div class="art"><span class="em">${ch?'🎁':'🎯'}</span></div><div class="glyph sm">${ch?'Chest!':n+'/'+t}</div></button>`;
   return h.replace(/<\/div>\s*$/,card+'</div>');
 };
}

/* ======================= sound and animation ======================= */
XT.shower=function(list,n=24){
  if(S.calm||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches))return;
  let L=document.getElementById('xtfx');if(!L){L=document.createElement('div');L.id='xtfx';document.body.appendChild(L)}
  L.textContent='';
  for(let i=0;i<n;i++){
    const s=document.createElement('i');s.textContent=pick(list);
    s.style.cssText=`left:${rnd(100)}%;font-size:${14+rnd(16)}px;animation-duration:${1.8+Math.random()*1.8}s;animation-delay:${Math.random()*.7}s;--sw:${rnd(80)-40}px`;
    L.appendChild(s);setTimeout(()=>s.remove(),4200);
  }
};
Object.assign(sfx,{
  win(){[523,659,784,1047,1319,1568].forEach((f,i)=>tone(f,.34,'triangle',i*.11,.15));[262,392,523].forEach(f=>tone(f,.9,'sine',.55,.08));[2093,2637,3136].forEach((f,i)=>tone(f,.25,'sine',.7+i*.08,.04))},
  ok(){const c=Math.min(6,(typeof R!=='undefined'&&R&&R.combo)||0),k=Math.pow(2,c*2/12);
    tone(660*k,.15,'triangle');tone(880*k,.25,'triangle',.12);tone(1320*k,.14,'sine',.26,.05);tone(1760*k,.2,'sine',.34,.04);if(c>=3)tone(2217*k,.25,'sine',.42,.04)},
  quest(){[784,988,1175,1568].forEach((f,i)=>tone(f,.22,'triangle',i*.09,.12))},
  chest(){tone(180,.18,'square',0,.07);tone(220,.18,'square',.16,.07);[523,659,784,1047,1319,1568,2093].forEach((f,i)=>tone(f,.3,'triangle',.4+i*.09,.13))}
});
{const _ce=celebrate;
 window.celebrate=function(o){_ce(o);
   const h=document.querySelector('.celebrate .princess-hero');if(h)h.classList.add('xtdance');
   XT.shower(o.stars>=3?['⭐','🌟','✨','💖','🎉']:['⭐','✨','💛'],o.stars>=3?20:12);
 };
 const _re=react;
 window.react=function(kind){_re(kind);if(kind==='dance')XT.shower(['⭐','✨','🌟'],14)};
}

/* ======================= Chinese + English mode ======================= */
const UI={
 'Letters':'字母','Numbers':'數字','Multiply':'乘法','Time':'時間','Animals':'動物','Shapes':'形狀','Gowns':'禮服','Practice':'練習','Master':'大師','Chest!':'寶箱！',
 'Jean picks for you':'Jean 幫你選','Read the Clock':'看時鐘','Find the Clock':'找時鐘','Name the Animal':'動物名字','Animal Sounds':'動物叫聲','Where Animals Live':'動物住哪裡',
 'Times Tables':'乘法表','Rows and Columns':'橫列與直行','Add It Up Fast':'快速加','Share Equally':'平均分','Shapes and Colours':'形狀與顏色','What Comes Next?':'接下來是什麼？',
 'Read Words':'認讀單字','Finish the Sentence':'完成句子','Opposites':'反義詞','Rhymes':'押韻','Count to 100':'數到 100','Trace Letters':'描寫字母','Trace Numbers':'描寫數字',
 'Find the Letter':'找字母','Letter Sounds':'字母發音','Build a Word':'拼單字','Find the Number':'找數字','Count Them':'數一數','Add Up':'加法','Take Away':'減法',
 'Times and Groups':'乘法與分組','Big and Small Letters':'大寫小寫','More or Fewer?':'比較多少','Story Time':'故事時間','Word Order':'句子排序','Count the Coins':'數硬幣',
 'What Time Later?':'幾點之後','Fractions':'分數','Division':'除法','Word Match':'單字配對',
 'Home':'回首頁','Back':'返回','Play again':'再玩一次','Hear again':'再聽一次','Stickers':'貼紙','This week':'本週','Castle':'城堡','Weekly Boss':'每週魔王',
 'Brilliant!':'太棒了！','Well done!':'做得好！','Break time!':'休息時間！','New block!':'新積木！','You did it!':'你做到了！','Grown-ups':'家長區',
 'Tap to open!':'點一下開寶箱！'
};
const UI_RULES=[[/^Hi (.+)!$/,'嗨，$1！'],[/^🧱 (\d+) bricks? ready$/,'🧱 $1 塊磚可用'],[/^Play “(.+)” first$/,'先玩「$1」'],[/^Find the letter\b/i,'找出字母'],[/^Which one starts with\b/i,'哪一個開頭是…'],
 [/^How many\b/i,'有幾個？'],[/^What comes (after|before)\b/i,'接下來（前面）是什麼數字？'],[/^Which has more/i,'哪一邊比較多？'],[/^What is the opposite of/i,'相反詞是什麼？'],[/^What time is it/i,'現在幾點？'],
 [/^Which word/i,'哪個單字？'],[/^Find the word/i,'找出這個單字'],[/^Which small letter matches/i,'哪個小寫字母配對？'],[/^Which animal/i,'哪一種動物？'],[/^Which shape/i,'哪一個形狀？']];
const ZH_W={};
const VOCAB=`apple|🍎|蘋果;banana|🍌|香蕉;grapes|🍇|葡萄;orange|🍊|橘子;lemon|🍋|檸檬;strawberry|🍓|草莓;watermelon|🍉|西瓜;pear|🍐|梨子;peach|🍑|桃子;cherry|🍒|櫻桃;
carrot|🥕|紅蘿蔔;corn|🌽|玉米;potato|🥔|馬鈴薯;tomato|🍅|番茄;bread|🍞|麵包;cheese|🧀|起司;egg|🥚|蛋;milk|🥛|牛奶;cake|🎂|蛋糕;pizza|🍕|披薩;cookie|🍪|餅乾;rice|🍚|米飯;
dog|🐶|狗;cat|🐱|貓;cow|🐮|乳牛;sheep|🐑|綿羊;horse|🐴|馬;bird|🐦|小鳥;fish|🐟|魚;frog|🐸|青蛙;duck|🦆|鴨子;pig|🐷|豬;bear|🐻|熊;lion|🦁|獅子;tiger|🐯|老虎;monkey|🐵|猴子;
rabbit|🐰|兔子;mouse|🐭|老鼠;snake|🐍|蛇;turtle|🐢|烏龜;whale|🐳|鯨魚;crab|🦀|螃蟹;spider|🕷️|蜘蛛;bee|🐝|蜜蜂;butterfly|🦋|蝴蝶;elephant|🐘|大象;penguin|🐧|企鵝;owl|🦉|貓頭鷹;
sun|☀️|太陽;moon|🌙|月亮;star|⭐|星星;cloud|☁️|雲;rain|🌧️|雨;snow|❄️|雪;tree|🌳|樹;flower|🌸|花;rainbow|🌈|彩虹;fire|🔥|火;mountain|⛰️|山;
ball|⚽|球;book|📖|書;pen|🖊️|筆;key|🔑|鑰匙;bell|🔔|鈴鐺;clock|⏰|時鐘;phone|📱|手機;chair|🪑|椅子;bed|🛏️|床;door|🚪|門;house|🏠|房子;
car|🚗|汽車;bus|🚌|公車;train|🚆|火車;boat|⛵|船;plane|✈️|飛機;bike|🚲|腳踏車;hat|🎩|帽子;shoe|👟|鞋子;sock|🧦|襪子;shirt|👕|襯衫;umbrella|☂️|雨傘;glasses|👓|眼鏡;
crown|👑|皇冠;gift|🎁|禮物;balloon|🎈|氣球;drum|🥁|鼓;guitar|🎸|吉他;eye|👁️|眼睛;ear|👂|耳朵;nose|👃|鼻子;mouth|👄|嘴巴;hand|✋|手;foot|🦶|腳;baby|👶|寶寶;king|🤴|國王;queen|👸|女王`
 .split(';').map(x=>x.trim().split('|')).filter(x=>x.length===3).map(([w,e,z])=>({w,e,z}));
VOCAB.forEach(v=>{ZH_W[v.w]=v.z});
Object.assign(ZH_W,{red:'紅色',blue:'藍色',yellow:'黃色',green:'綠色',orange:'橘子／橘色',purple:'紫色',pink:'粉紅色',brown:'棕色',black:'黑色',white:'白色',grey:'灰色',teal:'青綠色',
 circle:'圓形',square:'正方形',triangle:'三角形',heart:'愛心',rectangle:'長方形',oval:'橢圓形',diamond:'菱形',pentagon:'五邊形',hexagon:'六邊形',octagon:'八邊形',
 hot:'熱',cold:'冷',big:'大',small:'小',up:'上',down:'下',happy:'開心',sad:'難過',fast:'快',slow:'慢',day:'白天',night:'夜晚',open:'開',close:'關',wet:'濕',dry:'乾',old:'舊／老',new:'新',tall:'高',short:'矮／短',
 elephant:'大象',giraffe:'長頸鹿',zebra:'斑馬',goat:'山羊',whale:'鯨魚',octopus:'章魚',jellyfish:'水母',ant:'螞蟻',ladybug:'瓢蟲',kite:'風箏',ice:'冰',juice:'果汁',jar:'罐子'});
XT.zhSay=function(t){
  try{const u=new SpeechSynthesisUtterance(t);u.lang='zh-TW';const vs=speechSynthesis.getVoices(),v=vs.find(x=>/zh[-_]TW/i.test(x.lang))||vs.find(x=>/^zh/i.test(x.lang));if(v)u.voice=v;u.rate=.8;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}
};
function zhFor(t){
  if(UI[t])return UI[t];
  for(const [re,rep] of UI_RULES)if(re.test(t))return t.replace(re,rep);
  return null;
}
XT.annotate=function(){
  if(!zhOn()||typeof app==='undefined')return;
  app.querySelectorAll('.cname,.card .glyph.sm,.bubble,.badge,.mbubble,.qprompt,.pickt small,button.btn,.topbar .bubble').forEach(el=>{
    if(el.querySelector('.zh')||el.closest('.zh'))return;
    const own=[...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(' ').replace(/\s+/g,' ').trim();
    const t=own||(el.children.length===0?el.textContent.trim():'');
    if(!t)return;const z=zhFor(t);
    if(z)el.insertAdjacentHTML('beforeend',`<span class="zh">${E(z)}</span>`);
  });
  app.querySelectorAll('figcaption,.sent b,.zhword').forEach(el=>{
    if(el.dataset.zhd||el.closest('.zh'))return;el.dataset.zhd=1;
    const z=ZH_W[el.textContent.trim().toLowerCase()];
    if(z)el.insertAdjacentHTML('beforeend',`<span class="zh tap" role="button" data-act="zhsay" data-arg="${E(z)}">${E(z)} 🔈</span>`);
  });
};
{const _render=render;window.render=function(h){_render(h);try{XT.annotate()}catch(e){}}}

/* the picture-and-word game: picture (and Chinese) to the English word; at the top level Chinese or the word to the picture */
const WM=VOCAB.filter(v=>!/ /.test(v.w));
GEN.lzh=function(lv,fixed){
  const it=(fixed&&WM.find(x=>x.w===fixed))||pick(WM),n=[3,3,4][lv];
  const same=WM.filter(x=>x!==it&&(x.w[0]===it.w[0]||Math.abs(x.w.length-it.w.length)<=1));
  const pool=shuffle(lv===0?WM.filter(x=>x!==it):(same.length>=n?same:WM.filter(x=>x!==it))).slice(0,n-1);
  const zhl=zhOn()?`<div class="zhword big">${E(it.z)}</div>`:'';
  if(lv<2){
    return {key:it.w,say:['Find the word',it.w],stage:`<div class="big-emoji mascot">${it.e}</div>${zhl}`,reveal:`<div class="mascot"><div class="big-emoji">${it.e}</div><div class="sent"><b>${E(it.w)}</b></div></div>`,
      choices:shuffle([it,...pool]).map(x=>({html:E(x.w),word:1,ok:x===it}))};
  }
  return {key:it.w,say:['Find the picture for',it.w],stage:`<div class="sent mascot"><b>${E(it.w)}</b></div>${zhl}`,reveal:`<div class="mascot"><div class="big-emoji">${it.e}</div></div>`,
    choices:shuffle([it,...pool]).map(x=>({html:x.e,emoji:1,ok:x===it}))};
};
{const g=GEN.lzh;GEN.lzh=function(lv,fixed){const q=g(lv,fixed);q.fp=hashX('lzh|'+q.key+'|'+lv).toString(36);return q}}
ACT_NAME.lzh='Word Match';
if(!MENUS.letters.items.some(i=>i.id==='lzh'))MENUS.letters.items.push({id:'lzh',c:2,glyph:'🍎 ?',gate:null});

/* ======================= more English sentences ======================= */
{const MORE=[`
I ___ happy today.|am|is|are
You ___ my best friend.|are|is|am
The bird can ___.|fly|flies|flew
He ___ an apple every day.|eats|eat|eating
They ___ in the pool.|swim|swims|swimming
We ___ a big house.|have|has|having
There ___ two cats on the bed.|are|is|am
This is ___ egg.|an|a|many
She ___ red shoes.|wears|wear|wearing
`,`
Yesterday I ___ to the zoo.|went|go|goes
Tomorrow we ___ visit Grandma.|will|did|was
My brother ___ a red bike.|has|have|having
The children are ___ in the park.|playing|plays|played
Please ___ the door.|close|closes|closing
I have ___ pencils.|two|too|to
She is taller ___ me.|than|then|that
We ___ lunch at noon.|eat|eats|eating
The cat is ___ the table.|under|and|but
He ___ his teeth every day.|brushes|brush|brushing
Dad is ___ dinner now.|cooking|cooks|cooked
`,`
If it rains, we ___ stay home.|will|was|being
She has ___ finished her homework.|already|every|very
Neither of them ___ the answer.|knows|know|knowing
We were ___ because the movie was funny.|laughing|laughed|laugh
She speaks ___ than her brother.|louder|loud|loudest
Please be ___ in the library.|quiet|quietly|quite
The ___ of the cake was sweet.|taste|test|toast
I have never ___ a whale.|seen|saw|see
They ___ been friends for years.|have|has|is
He was too tired ___ walk.|to|too|two
`];
 MORE.forEach((blk,lv)=>blk.trim().split('\n').forEach(line=>{const [t,a,...b]=line.split('|');if(t&&a&&b.length>=2&&SENT[lv]&&!SENT[lv].some(x=>x[0]===t))SENT[lv].push([t,a,b.slice(0,2)])}));
}

/* ======================= grown-ups area: dashboard, settings, players, backup ======================= */
const fmtMin=s=>{const m=Math.round(s/60);return m<60?m+' min':Math.floor(m/60)+' h '+String(m%60).padStart(2,'0')+' min'};
const dKey=i=>{const d=new Date();d.setDate(d.getDate()-i);return dayKey(d)};
function timeChart(){
  const days=S.days||{},list=[];
  for(let i=13;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);list.push({m:Math.round(((days[dayKey(d)]||{}).sec||0)/60),w:'SMTWTFS'[d.getDay()],today:i===0})}
  const max=Math.max(20,...list.map(x=>x.m)),lim=S.limit||0;
  const bars=list.map((x,i)=>{const h=x.m/max*58,xx=i*20+3;
    return `<rect x="${xx}" y="${68-h}" width="14" height="${h}" rx="3" fill="#B18CFF"/>`+(x.m?`<text x="${xx+7}" y="${64-h}" text-anchor="middle" font-size="8" fill="#1B2A55">${x.m}</text>`:'')+`<text x="${xx+7}" y="82" text-anchor="middle" font-size="9" font-weight="${x.today?800:500}" fill="${x.today?'#1B2A55':'#5E6E9B'}">${x.w}</text>`}).join('');
  const ly=lim&&lim<=max?68-lim/max*58:null;
  return `<svg viewBox="0 0 280 88" role="img" aria-label="Minutes played per day over the last 14 days" style="width:100%;max-width:560px"><line x1="0" y1="68.5" x2="280" y2="68.5" stroke="#DCEBFF"/>${ly!==null?`<line x1="0" y1="${ly}" x2="280" y2="${ly}" stroke="#F2564B" stroke-dasharray="4 3"/>`:''}${bars}</svg>`;
}
function subjectRows(){
  const days=S.days||{};
  return SUBJ.map(([c,en,zh,menu])=>{
    let asked=0,ok=0;MENUS[menu].items.forEach(it=>{const a=A(it.id);asked+=a.asked;ok+=a.correct});
    let q7=0,ok7=0;for(let i=0;i<7;i++){const s=((days[dKey(i)]||{}).sub||{})[c];if(s){q7+=s.q;ok7+=s.ok}}
    const p=asked?Math.round(100*ok/asked):null,p7=q7?Math.round(100*ok7/q7):null,col=p===null?'#C9D3EA':p>=80?'#4CC152':p>=50?'#FFC928':'#F2564B';
    return `<tr><td><b>${en}</b> <small>${zh}</small></td><td><div class="xbar"><i style="width:${p||0}%;background:${col}"></i></div></td><td>${p===null?'–':p+'%'}</td><td>${p7===null?'–':p7+'%'}<small> (${q7})</small></td><td>${asked}</td></tr>`;
  }).join('');
}
function dashHTML(){
  const pd=progressData(),days=S.days||{},today=todaySec();let wk=0,dd=0;for(let i=0;i<7;i++){const s=(days[dKey(i)]||{}).sec||0;wk+=s;if(s)dd++}
  const hard=pd.hard.slice(0,6).map(h=>`<li><b>${E(prettyKey(h.id,h.k))}</b> <small>${h.ok}/${h.n} · ${E(ACT_NAME[h.id])}</small></li>`).join('');
  const lim=S.limit?`${fmtMin(today)} of ${S.limit+((S.limitExt||{})[dayKey()]||0)} min`:`${fmtMin(today)}`;
  const never=!S.lastBackup,old=S.lastBackup&&(Date.now()-S.lastBackup)/864e5>=14;
  return `<section class="xtdash"><h3>Dashboard · 家長儀表板</h3>
   <div class="stats">
    <div class="stat"><b>${fmtMin(today)}</b><small>Played today · 今天玩了</small></div>
    <div class="stat"><b>${fmtMin(dd?wk/dd:0)}</b><small>Average per day played, last 7 days · 近 7 天平均</small></div>
    <div class="stat"><b>${todayQ()}/${goalN()}</b><small>Today's questions · 今日題數</small></div>
    <div class="stat"><b>${pd.streak}</b><small>Day streak · 連續天數</small></div></div>
   ${S.limit?`<small>Daily limit: ${lim} · 每日上限</small>`:'<small>No daily time limit is set (Settings). 尚未設定每日時間上限。</small>'}
   <h4>Play time, last 14 days (minutes) · 近 14 天遊玩時間（分鐘）</h4>${timeChart()}
   <small>Play time and the subject columns start counting from the day you installed this version. 遊玩時間與各科目統計從安裝此版本後開始累計。</small>
   <h4>By subject · 各科目正確率</h4>
   <div class="tw"><table><tr><th>Subject</th><th></th><th>All time</th><th>Last 7 days</th><th>Questions</th></tr>${subjectRows()}</table></div>
   <small>“Right first time” — answered correctly without a miss or a hint. 「一次答對」＝沒有答錯或提示。</small>
   <h4>Weak spots · 需要加強</h4>
   ${hard?`<ul class="tips">${hard}</ul><div><button class="btn ghost" data-act="practice">Start a practice round for her · 開始弱點練習</button></div>`:'<small>Nothing is below 70% yet. 目前沒有明顯弱項。</small>'}
   ${never||old?`<p class="xtwarn">💾 ${never?'No backup yet.':'The last backup is more than two weeks old.'} Open Settings → Backup. ${never?'尚未備份。':'上次備份已超過兩週。'}請到「設定」→「備份」。</p>`:''}
  </section>`;
}
{const _p=progressHTML;window.progressHTML=function(){return dashHTML()+_p()}}

const AVS=['👸','🧚','🦄','🐱','🐶','🐰','🦋','🌸','⭐','🚀'];
const profName=p=>{if(p.id===PREG.active)return S.name||'Player';try{return (JSON.parse(localStorage.getItem(p.key))||{}).name||'New player'}catch(e){return 'Player'}};
function playersHTML(){
  const rows=PREG.list.map(p=>`<div class="xprow"><span class="xpav">${E(p.av||'👸')}</span><b>${E(profName(p))}</b>${p.id===PREG.active?'<small>▶ playing now · 目前玩家</small>':`<button class="btn ghost" data-act="xtswitch" data-arg="${p.id}">Switch · 切換</button>`}
    ${p.id!==PREG.list[0].id?`<button class="btn danger" data-act="xtdel" data-arg="${p.id}">Delete · 刪除</button>`:'<small>(first player · 第一位)</small>'}</div>`).join('');
  return `<section><h3>Players · 玩家 / 多個存檔</h3><small>Each player has their own progress, stickers and castle. The first player is the existing save and is never touched. 每位玩家有自己的進度、貼紙與城堡；第一位玩家就是原本的存檔，不會被改動。</small>
   ${rows}
   <div class="xprow"><input type="text" id="xtNewName" maxlength="20" placeholder="Name · 名字" autocomplete="off"><select id="xtNewAv">${AVS.map(a=>`<option>${a}</option>`).join('')}</select><button class="btn" data-act="xtadd">Add player · 新增玩家</button></div></section>`;
}
function backupHTML(){
  const lb=S.lastBackup?new Date(S.lastBackup).toLocaleDateString():'never · 從未';
  return `<section><h3>Backup and move to a new device · 備份與換手機</h3>
   <small>Progress is stored in this browser only. Make a backup code or file, keep it somewhere safe, and import it on the new phone or tablet. Last backup: ${lb}. 進度只存在這個瀏覽器；換手機前請先備份，再到新裝置匯入。</small>
   <div class="xprow"><button class="btn" data-act="xtexp">Copy backup code · 複製備份碼</button><button class="btn ghost" data-act="xtfile">Download backup file · 下載備份檔</button></div>
   <textarea id="xtCode" rows="3" placeholder="Paste a backup code here to import · 貼上備份碼以匯入"></textarea>
   <div class="xprow"><button class="btn ghost" data-act="xtchk">Check the code · 檢查備份碼</button><label class="btn ghost xtfilelbl">Choose a backup file · 選擇備份檔<input type="file" id="xtFile" accept=".json,.txt,application/json,text/plain" hidden></label></div>
   <div id="xtMsg" class="xtmsg" aria-live="polite"></div></section>`;
}
function offlineHTML(){
  const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  return `<section><h3>Offline and home screen · 離線與主畫面</h3>
   <small id="xtSW">Checking… · 檢查中…</small>
   <small>${ios?'iPhone/iPad: open this page in Safari, tap Share, then “Add to Home Screen”. iPhone/iPad：用 Safari 開啟，點「分享」→「加入主畫面」。':'Android/Chrome: menu → “Install app” or “Add to Home screen”. Android/Chrome：選單 →「安裝應用程式」或「加到主畫面」。'}
   After the first visit with internet, the game works without internet. 第一次連網開啟後，沒有網路也能玩。</small></section>`;
}
function settingsExtra(){
  const lm=S.limit||0;
  return `<section><h3>Language · 語言</h3>
   <label for="xtLang">Mode <select id="xtLang"><option value="en" ${S.lang!=='zh'?'selected':''}>English only</option><option value="zh" ${S.lang==='zh'?'selected':''}>中文 + English（雙語）</option></select></label>
   <small>In 中文 + English mode, menus, words and picture names also show Chinese, and tapping a Chinese word reads it aloud (uses the device's own Chinese voice). The English voice is unchanged. 雙語模式會在選單、單字與圖片旁顯示中文，點中文可聽發音（使用裝置內建中文語音）。</small></section>
  <section><h3>Daily time limit · 每日時間上限</h3>
   <label for="xtLimit">Limit <select id="xtLimit">${[[0,'Off · 不限制'],[15,'15 minutes · 15 分鐘'],[20,'20 minutes · 20 分鐘'],[30,'30 minutes · 30 分鐘'],[45,'45 minutes · 45 分鐘'],[60,'60 minutes · 60 分鐘']].map(([v,t])=>`<option value="${v}" ${lm===v?'selected':''}>${t}</option>`).join('')}</select></label>
   <small>Today: ${fmtMin(todaySec())} played${lm?', '+(XT.blocked()?'limit reached':fmtMin(Math.max(0,limitSec()-todaySec()))+' left'):''}. A round in progress can always be finished; the next one waits until tomorrow. 進行中的回合可以玩完，下一回合要等明天。</small>
   <div><button class="btn ghost" data-act="xtmore">+10 minutes today · 今天再加 10 分鐘</button></div></section>
  <section><h3>Calm mode · 減少動畫</h3><label for="xtCalm"><input type="checkbox" id="xtCalm" ${S.calm?'checked':''}> Turn off the falling stars and confetti showers · 關閉星星與彩帶雨動畫</label></section>
  ${playersHTML()}${backupHTML()}${offlineHTML()}`;
}
{const _s=settingsHTML;window.settingsHTML=function(){return _s()+settingsExtra()}}

/* --- backup helpers --- */
const SAVE_KEY_RE=/^blockpals\.v1(\.p\d+)?$/;
function collect(){const o={app:'jeans-game',v:1,t:Date.now(),reg:PREG,saves:{}};PREG.list.forEach(p=>{const raw=localStorage.getItem(p.key);if(raw)o.saves[p.key]=raw});return o}
const b64=u8=>{let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)};
const unb64=t=>{const s=atob(t),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u};
async function pipe(u8,Stream){const st=new Blob([u8]).stream().pipeThrough(new Stream('gzip'));return new Uint8Array(await new Response(st).arrayBuffer())}
async function encode(o){
  const u8=new TextEncoder().encode(JSON.stringify(o));
  if(window.CompressionStream)try{return 'JG2:'+b64(await pipe(u8,CompressionStream))}catch(e){}
  return 'JG1:'+b64(u8);
}
async function decode(txt){
  txt=String(txt||'').trim().replace(/\s+/g,'');
  if(txt[0]==='{')return JSON.parse(txt);
  const tag=txt.slice(0,4),body=txt.slice(4);let u8=unb64(body);
  if(tag==='JG2:'){if(!window.DecompressionStream)throw new Error('This browser cannot open compressed codes');u8=await pipe(u8,DecompressionStream)}
  else if(tag!=='JG1:')throw new Error('Not a backup code');
  return JSON.parse(new TextDecoder().decode(u8));
}
function summarize(o){
  if(!o||o.app!=='jeans-game'||!o.saves||typeof o.saves!=='object')throw new Error('This is not a Jean’s Game backup');
  const out=[];for(const k in o.saves){if(!SAVE_KEY_RE.test(k))continue;let s={};try{s=JSON.parse(o.saves[k])||{}}catch(e){throw new Error('The backup is damaged')}
    out.push(`${s.name||'Player'} (⭐ ${s.stars||0}, 🧱 ${s.bricks||0})`)}
  if(!out.length)throw new Error('The backup has no saves');
  return out;
}
const msg=(t,ok)=>{const m=document.getElementById('xtMsg');if(m){m.textContent=t;m.className='xtmsg '+(ok===false?'bad':ok?'good':'')}};
let pending=null,frozen=false;
{const _save=save;window.save=function(){if(!frozen)_save()}}
async function checkCode(txt){
  try{const o=await decode(txt),sm=summarize(o);pending=o;
    const m=document.getElementById('xtMsg');
    if(m){m.className='xtmsg';m.innerHTML=`Found a backup from ${new Date(o.t||0).toLocaleString()} with: <b>${E(sm.join(', '))}</b>.<br>Importing <b>replaces</b> the progress on this device. A safety copy of what is here now is kept first. 匯入會取代這台裝置的進度（會先自動留一份備份）。<div><button class="btn danger" data-act="xtimp">Replace progress on this device · 匯入並取代</button></div>`}
  }catch(e){pending=null;msg('Could not read that: '+e.message+' · 無法讀取這份備份。',false)}
}
function doImport(){
  const o=pending;if(!o)return;
  try{
    save();frozen=true;
    const snap='blockpals.prebackup.'+Date.now();localStorage.setItem(snap,JSON.stringify(collect()));
    Object.keys(localStorage).filter(k=>k.startsWith('blockpals.prebackup.')).sort().slice(0,-3).forEach(k=>localStorage.removeItem(k));
    const keys=Object.keys(o.saves).filter(k=>SAVE_KEY_RE.test(k));
    keys.forEach(k=>localStorage.setItem(k,o.saves[k]));
    const reg=o.reg&&Array.isArray(o.reg.list)?o.reg:null;
    const list=reg?reg.list.filter(p=>p&&SAVE_KEY_RE.test(p.key)&&keys.includes(p.key)):[];
    if(list.length>1&&list[0].key==='blockpals.v1')localStorage.setItem(PROF_KEY,JSON.stringify({active:list.some(p=>p.id===reg.active)?reg.active:list[0].id,list}));
    else localStorage.removeItem(PROF_KEY);
    msg('Done! Reloading… · 完成，重新載入中…',true);
    setTimeout(()=>location.reload(),600);
  }catch(e){frozen=false;msg('Import failed: '+e.message,false)}
}
async function exportCode(download){
  save();const o=collect();S.lastBackup=Date.now();save();
  if(download){
    const blob=new Blob([JSON.stringify(collect())],{type:'application/json'}),a=document.createElement('a');
    a.href=URL.createObjectURL(blob);a.download='jeans-game-backup-'+dayKey()+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);
    msg('Backup file saved. Keep it somewhere safe. · 備份檔已儲存。',true);return;
  }
  const code=await encode(o);
  try{await navigator.clipboard.writeText(code);msg('Backup code copied. Paste it into a note or message to yourself. · 已複製備份碼，可貼到備忘錄或訊息。',true)}
  catch(e){const m=document.getElementById('xtMsg');if(m){m.className='xtmsg';m.innerHTML='Copy this code by hand: 請手動複製：<textarea readonly rows="4" id="xtOut"></textarea>';const t=document.getElementById('xtOut');t.value=code;t.focus();t.select()}}
}

/* --- players --- */
function writeReg(){localStorage.setItem(PROF_KEY,JSON.stringify(PREG))}
function switchTo(id){try{save()}catch(e){}PREG.active=id;writeReg();location.reload()}
const delArm={};
XT.click=function(act,arg,t){
  switch(act){
   case 'xtq':XT.screenQuests();sayParts(['Your quests for today!']);return true;
   case 'xtchest':XT.openChest();return true;
   case 'zhsay':XT.zhSay(arg);t.animate&&t.animate([{transform:'scale(1)'},{transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:300});return true;
   case 'xtmore':{const k=dayKey();S.limitExt=S.limitExt||{};S.limitExt[k]=(S.limitExt[k]||0)+10;save();screenParent('Added 10 minutes for today. 今天已增加 10 分鐘。');return true}
   case 'xtexp':exportCode(false);return true;
   case 'xtfile':exportCode(true);return true;
   case 'xtchk':checkCode((document.getElementById('xtCode')||{}).value);return true;
   case 'xtimp':doImport();return true;
   case 'xtswitch':switchTo(arg);return true;
   case 'xtadd':{
     const name=((document.getElementById('xtNewName')||{}).value||'').trim(),av=(document.getElementById('xtNewAv')||{}).value||'👸';
     let n=2;while(PREG.list.some(p=>p.id==='p'+n))n++;
     const id='p'+n,key='blockpals.v1.'+id;
     localStorage.setItem(key,JSON.stringify({name,ver:SAVE_VER}));
     PREG.list.push({id,key,av});PREG.active=id;save();writeReg();location.reload();return true}
   case 'xtdel':{
     if(delArm[arg]&&Date.now()-delArm[arg]<4000){
       const p=PREG.list.find(x=>x.id===arg);if(!p||p.id===PREG.list[0].id)return true;
       localStorage.removeItem(p.key);PREG.list=PREG.list.filter(x=>x.id!==arg);
       const wasActive=PREG.active===arg;if(wasActive)PREG.active=PREG.list[0].id;
       if(PREG.list.length===1)localStorage.removeItem(PROF_KEY);else writeReg();
       if(wasActive)location.reload();else screenParent('Player deleted. 已刪除玩家。');return true}
     delArm[arg]=Date.now();t.textContent='Tap again to delete · 再按一次刪除';setTimeout(()=>{if(t.isConnected)t.textContent='Delete · 刪除'},4000);return true}
  }
  return false;
};
{const _c=RW.click;RW.click=function(a,b,t){return XT.click(a,b,t)||_c(a,b,t)}}
document.addEventListener('change',e=>{
  const id=e.target.id;
  if(id==='xtLang'){S.lang=e.target.value;save();screenParent()}
  else if(id==='xtLimit'){S.limit=+e.target.value;save();screenParent()}
  else if(id==='xtCalm'){S.calm=e.target.checked;save()}
  else if(id==='xtFile'&&e.target.files[0]){const f=e.target.files[0],r=new FileReader();r.onload=()=>{const ta=document.getElementById('xtCode');if(ta)ta.value=String(r.result).slice(0,5e6);checkCode(r.result)};r.readAsText(f)}
});

/* splash: pick who is playing when there is more than one player */
{const _sp=screenSplash;window.screenSplash=function(){
  _sp();
  if(PREG.list.length<2)return;
  const chips=PREG.list.map(p=>`<button class="xpchip ${p.id===PREG.active?'on':''}" data-act="xtswitch" data-arg="${p.id}" aria-label="Play as ${E(profName(p))}"><span>${E(p.av||'👸')}</span>${E(profName(p))}</button>`).join('');
  const sp=document.querySelector('.splash');if(sp)sp.insertAdjacentHTML('afterbegin',`<div class="xpick">${chips}</div>`);
}}

/* offline status in settings */
{const _sp=screenParent;window.screenParent=function(m){_sp(m);
  const el=document.getElementById('xtSW');if(!el)return;
  if(!('serviceWorker' in navigator)){el.textContent='Offline mode needs the game to be opened from its web address (https). 離線模式需從網址（https）開啟。';return}
  navigator.serviceWorker.getRegistration().then(r=>{el.textContent=r&&r.active?'✅ Offline mode is ready. 離線模式已就緒。':'Offline mode is not set up yet: open the game once with internet. 尚未就緒：請先連網開啟一次。'}).catch(()=>{el.textContent='Offline status unknown. 無法判斷。'});
}}

/* ======================= styles ======================= */
const css=document.createElement('style');
css.textContent=`
.zh{display:block;font:600 .56em var(--f-body);letter-spacing:.02em;opacity:.92;margin-top:2px;text-shadow:none;line-height:1.15}
.pickt small .zh{display:inline;margin-left:.5em;font-size:1em}
.bubble .zh,.badge .zh,.qprompt .zh{display:inline-block;margin-left:.5em;font-size:.6em}
.cname .zh{font-size:.8em}
.zh.tap{display:inline-block;margin-left:.4em;padding:2px 8px;border-radius:10px;background:#fff;color:var(--ink);font-size:.8em;cursor:pointer}
.zhword.big{font:700 clamp(26px,7vmin,54px) var(--f-body);color:var(--ink);text-align:center;margin-top:4px}
.zhsm{display:block;color:var(--muted);font:600 .62em var(--f-body)}
#xtfx{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:60}
#xtfx i{position:absolute;top:-50px;font-style:normal;font-family:var(--f-emoji);animation:xtfall linear forwards}
@keyframes xtfall{0%{transform:translate(0,0) rotate(0);opacity:1}85%{opacity:1}100%{transform:translate(var(--sw),112vh) rotate(300deg);opacity:0}}
.xtdance{animation:xtdance 1.1s ease-in-out 2 !important}
@keyframes xtdance{0%,100%{transform:translateY(0) rotate(0)}25%{transform:translateY(-16px) rotate(-6deg)}50%{transform:translateY(0) rotate(0)}75%{transform:translateY(-16px) rotate(6deg)}}
.xtglow{animation:xtglow 1.4s ease-in-out infinite}
@keyframes xtglow{0%,100%{filter:none}50%{filter:brightness(1.18) drop-shadow(0 0 10px #FFE27A)}}
.chestbtn{display:flex;flex-direction:column;align-items:center;gap:6px;background:#fff;border-radius:26px;padding:14px 26px;box-shadow:0 8px 0 var(--sky2);font:700 clamp(18px,4.4vmin,28px) var(--f-display);color:var(--ink);text-align:center}
.chestbtn .chest{font:clamp(64px,18vmin,140px) var(--f-emoji);line-height:1;animation:xtwob 1.2s ease-in-out infinite}
.chestbtn.idle small{font:600 15px var(--f-body);color:var(--muted)}
.chestbtn.idle{box-shadow:none;background:#ffffffaa}.chestbtn .chest.dim{opacity:.45;animation:none}
.chestopen .chest{font:clamp(70px,20vmin,150px) var(--f-emoji);line-height:1}.chest.pop{display:inline-block;animation:xtpop .8s cubic-bezier(.2,1.6,.4,1)}
@keyframes xtwob{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg) scale(1.06)}}
@keyframes xtpop{0%{transform:scale(.2) rotate(-30deg)}100%{transform:scale(1) rotate(0)}}
.xbar{height:10px;min-width:70px;background:#E6ECF7;border-radius:6px;overflow:hidden}.xbar i{display:block;height:100%;border-radius:6px}
.xtdash h4{margin:14px 0 4px;font:700 17px var(--f-display)}
.xtwarn{background:#FFF3C4;border-radius:12px;padding:8px 12px;margin:10px 0 0}
.xprow{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:8px 0}
.xpav{font:30px var(--f-emoji)}
#xtCode,#xtOut{width:100%;font:13px var(--f-body);border-radius:10px;border:2px solid var(--sky2);padding:8px;margin-top:8px;color:var(--ink);background:#fff;user-select:text;-webkit-user-select:text}
.xtmsg{margin-top:8px;font-weight:700}.xtmsg.good{color:#1E7A28}.xtmsg.bad{color:#B3261E}
.xtfilelbl{cursor:pointer;display:inline-block}
.xpick{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-bottom:6px}
.xpchip{display:flex;align-items:center;gap:8px;padding:8px 16px;border-radius:999px;background:#fff;font:700 clamp(16px,4vmin,24px) var(--f-display);color:var(--ink);box-shadow:0 5px 0 var(--sky2)}
.xpchip span{font:1.4em var(--f-emoji)}.xpchip.on{background:var(--blue);color:#fff;box-shadow:0 5px 0 #2C62C9}
.xtlimit .bubble.sub{font-size:.7em}
.mystuff.extra{grid-template-columns:repeat(auto-fit,minmax(86px,1fr))}
@media (max-width:520px){.mystuff.extra{grid-template-columns:repeat(4,1fr);gap:6px;padding-right:0}.mystuff.extra .card .glyph.sm{font-size:clamp(11px,3.6vw,16px);white-space:nowrap}.mystuff.extra .card .art .em{font-size:clamp(28px,8.5vw,40px)}}
@media (prefers-reduced-motion:reduce){#xtfx{display:none}.xtglow,.chestbtn .chest{animation:none}}
`;
document.head.appendChild(css);
})();
