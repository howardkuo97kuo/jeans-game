/* content.js - bigger question banks, no-repeat fingerprints and new activities.
   Loaded after the main script (block-pals.html), so it can extend GEN, MENUS, ACT_NAME and the word lists.
   Question "keys" that the main game saves (weak spots, progress charts) are never changed for old activities;
   new variants add keys and keep old keys working as "fixed" questions. */
(()=>{
'use strict';
const uniq=a=>[...new Set(a)];
const addWords=(arr,list)=>{const have=new Set(arr.map(x=>Array.isArray(x)?x[0]:x));list.forEach(x=>{const w=Array.isArray(x)?x[0]:x;if(!have.has(w)){have.add(w);arr.push(x)}})};
const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(36)};
const NUM=n=>numWords(n);
const num2=n=>String(n);

/* ======================= word banks ======================= */
addWords(WORDS,[['cow','🐮'],['bee','🐝'],['owl','🦉'],['key','🔑'],['car','🚗'],['cup','🥤'],['gem','💎'],['hat','🎩'],['jet','🛩️'],['net','🥅'],['nut','🥜'],['pie','🥧'],['tap','🚰'],['toe','🦶'],['yam','🍠'],['egg','🥚'],['ice','🧊'],['ear','👂'],['eye','👁️'],['arm','💪'],['kid','🧒'],['bow','🎀'],['tea','🍵'],['sea','🌊'],['zoo','🦁'],['sky','🌤️']]);
addWords(BLENDS,[['swim','🏊'],['ship','🚢'],['skate','⛸️'],['crown','👑'],['truck','🚚'],['snow','❄️'],['star','⭐'],['moon','🌙'],['tree','🌳'],['book','📖'],['fish','🐟'],['duck','🦆'],['bird','🐦'],['cake','🎂'],['sock','🧦'],['shoe','👟'],['glove','🧤'],['kite','🪁'],['fork','🍴'],['wolf','🐺'],['bone','🦴'],['ring','💍'],['coin','🪙'],['rose','🌹'],['leaf','🍃']]);
addWords(HARDW2,[['volcano','🌋'],['kangaroo','🦘'],['hamburger','🍔'],['strawberry','🍓'],['butterfly','🦋'],['snowman','⛄'],['scissors','✂️'],['telephone','☎️'],['airplane','✈️'],['carrot','🥕'],['sandwich','🥪'],['lemon','🍋'],['ladder','🪜'],['jacket','🧥'],['trumpet','🎺'],['balloon','🎈'],['cookie','🍪'],['tomato','🍅'],['peacock','🦚'],['lobster','🦞'],['crocodile','🐊'],['pineapple','🍍']]);
addWords(SIGHT[0],['a','of','an','am','as','at','be','by','if','or','us','up','go','him','her','his','had','has','did','get','got','let','yes','but','its','too','two','new','now','old','our','who','how','why','may','she','off','any','out']);
addWords(SIGHT[1],['saw','say','ran','red','run','sit','set','put','who','was','its','ask','eat','ate','fly','fun','got','had','hot','day','did','end','far','few','let','man','men','own','pay','sun','top','try','use','way','yes']);
addWords(SIGHT_ADV[2],['laugh','though','caught','during','island','pretty','listen','strong','follow','minute','picture','village','famous','history','machine','perhaps','quickly','science','travel']);
addWords(SIGHT_ADV[1],['first','three','today','under','after','again','could','every','round','small','sound','still','story','tiny','those','which','world','write','young']);

{const seenW=new Set();[...SIGHT,...SIGHT_ADV].forEach(row=>{for(let i=row.length-1;i>=0;i--){}});
 [...SIGHT,...SIGHT_ADV].forEach(row=>{const keep=[];row.forEach(w=>{if(!seenW.has(w)){seenW.add(w);keep.push(w)}});row.length=0;keep.forEach(w=>row.push(w))});}
/* ---- sentence bank: "sentence with ___ | answer | wrong1 | wrong2" ---- */
const SENT_MORE=[`
I ___ a big dog.|have|has|am
She ___ a cat.|has|have|are
We ___ in the park.|play|plays|played
The sun is ___.|bright|bring|brick
He ___ to school.|goes|go|gone
It is a ___ day.|sunny|sunk|sun
I see a ___ bird.|blue|blew|bleu
The fish can ___.|swim|swam|swum
Mom and Dad ___ me.|love|loves|loved
I ___ my hands.|wash|wish|watch
The frog can ___.|jump|jam|jug
We ___ a story.|read|red|ready
My toy is ___.|new|now|nap
The cow says ___.|moo|mow|mud
A bee can ___.|fly|fix|fox
I ___ milk.|drink|drank|drunk
The bus is ___.|big|bag|bug
She can ___ a song.|sing|sang|ring
Dad ___ a car.|has|have|had
I am ___ years old.|six|sit|sick
The hen ___ an egg.|laid|lay|lied
We go to ___ at night.|bed|bad|bud
The ball is ___.|round|rod|ground
A cat has four ___.|legs|logs|lags
I ___ the red hat.|like|lick|lake
Look at the ___ moon.|big|beg|bug
My dog ___ a bone.|ate|eat|at
The girl ___ happy.|is|in|it
Birds ___ in the sky.|fly|fry|flay
I can ___ my shoes.|tie|tea|toe
He ___ a hat.|wears|wares|wheels
The pig is in the ___.|mud|mad|mid
Open the ___.|door|dog|dear
She ___ a red dress.|has|had|have
The duck can ___.|swim|slim|swam
We ___ lunch at noon.|eat|ate|ear
I ___ my teddy bear.|hug|hag|hog
The baby ___ a lot.|sleeps|sleeping|sleepy
My mom ___ a cake.|bakes|bike|bags
I ___ up in the morning.|wake|wait|week
The ___ is hot today.|sun|sin|sand
A fox has a long ___.|tail|tall|tell
`,`
My sister ___ to dance.|likes|like|liking
The children ___ in the garden yesterday.|played|play|plays
There are ___ apples on the table.|three|tree|there
He ___ his teeth every night.|brushes|brush|brushing
We ___ going to the zoo tomorrow.|are|is|am
The cake ___ very good.|tasted|taste|tastes
A ___ lives in the ocean.|whale|wheel|wall
She put on her ___ because it was cold.|coat|cost|cot
They ___ a picture of a house.|drew|draw|drawn
The sky is ___ today.|cloudy|clown|cloud
I ___ my friend a letter.|wrote|write|writes
My dad ___ to work by bus.|goes|go|going
The ___ is shining in the sky.|sun|son|sin
We ___ a snowman last winter.|built|build|builds
He is ___ than his friend.|faster|fast|fastest
The ___ barks at strangers.|dog|dig|dug
I have ___ pencils in my bag.|four|for|fur
The leaves ___ red in autumn.|turn|torn|tern
Grandma ___ us a story.|told|tell|tall
Please ___ your hands before dinner.|wash|watch|wish
The farmer ___ the cows every day.|feeds|feed|fed
It was ___ so we stayed inside.|raining|rained|rain
My cat ___ on the sofa.|sleeps|sleep|sleeping
She ___ a beautiful song.|sang|sing|sung
Two plus two ___ four.|equals|equal|equaled
We saw a ___ at the circus.|clown|crown|cloud
The baby bird ___ out of the egg.|hatched|hatch|hatches
I ___ breakfast at eight o'clock.|eat|ate|eaten
The boy ___ his shoes.|tied|tie|ties
They ___ happy to see us.|were|was|where
The ___ flew over the hill.|eagle|eagles|eaten
My brother ___ the tallest in his class.|is|are|am
I ___ a book from the library.|borrowed|borrow|borrows
The ice cream ___ in the sun.|melted|melt|melts
We ___ the bus at the corner.|catch|cat|cash
Please ___ the window, it is cold.|close|clothes|clause
The ___ were singing in the tree.|birds|bird|bids
She ___ her bike very fast.|rides|ride|riding
Our teacher ___ us a new song.|taught|teach|teaches
I ___ a good dream last night.|had|have|has
My shoes are ___ than yours.|bigger|big|biggest
`,`
The explorers ___ the mountain before sunset.|climbed|climb|climbing
She ___ her umbrella because it was pouring.|brought|bring|brings
Neither of the boys ___ the answer.|knew|know|knows
We must ___ the rules at school.|follow|fellow|fallow
It is ___ to wear a helmet when you ride a bike.|important|importing|imported
The ___ of the garden was full of flowers.|middle|medal|muddle
He spoke very ___ so the baby would not wake up.|quietly|quiet|quieter
After lunch, we ___ for a walk in the forest.|went|go|gone
The scientist ___ a new kind of butterfly.|discovered|discover|discovers
My grandmother ___ to tell stories about her village.|used|use|uses
The movie was so ___ that everyone laughed.|funny|fun|funnier
I would like ___ water, please.|some|sum|same
The twins ___ the same shirt today.|are wearing|is wearing|wears
The library is ___ the park and the school.|between|beside|behind
She ran ___ than anyone else in the race.|faster|fast|fastest
Because it was snowing, the school ___ closed.|was|were|is
He has ___ his homework, so he can play now.|finished|finish|finishing
The kitten ___ under the bed to hide.|crawled|crawl|crawls
Please be ___ when you carry the glass.|careful|care|carefully
The ___ builds a nest in the spring.|robin|robe|rob
We could not see the stars ___ of the clouds.|because|before|beside
Mia ___ the winner of the spelling contest.|was|were|been
The weather ___ colder every day in December.|gets|get|getting
I enjoy ___ stories before bed.|reading|read|reads
The ___ crossed the river on a wooden bridge.|travellers|traveller|travelled
Everyone ___ to the party on time.|arrived|arrive|arrives
My uncle is a ___ who fixes cars.|mechanic|magic|machine
The dragon in the story was ___ than the knight.|stronger|strong|strongest
Please ___ the pages carefully.|turn|torn|tern
If it rains, we ___ stay inside.|will|well|wall
I am ___ to see you again.|delighted|delight|delights
The puppy ___ the ball across the yard.|chased|chase|chasing
We ___ a picnic when the sun came out.|had|have|has
Tom is ___ of the dark.|afraid|a fraid|aid
The ___ was filled with colourful balloons.|room|root|rome
They ___ the long journey by train.|enjoyed|enjoy|enjoys
He put the books ___ the shelf.|on|in|an
A person who writes books is an ___.|author|actor|artist
The ocean is much ___ than a lake.|deeper|deep|deepest
She was ___ when she heard the good news.|thrilled|thrill|thrills
`];
SENT_MORE.forEach((blk,lv)=>blk.trim().split('\n').forEach(line=>{const [t,a,...b]=line.split('|');if(t&&a&&b.length>=2&&!SENT[lv].some(x=>x[0]===t))SENT[lv].push([t,a,b.slice(0,2)])}));

/* ---- opposites: easy, medium, hard tiers ---- */
const OPP_EASY=[["hot","cold"],["big","small"],["up","down"],["happy","sad"],["fast","slow"],["day","night"],["open","close"],["in","out"],["wet","dry"],["old","new"],["tall","short"],["hard","soft"],["yes","no"],["good","bad"],["boy","girl"],["mom","dad"],["on","off"],["come","go"],["black","white"],["sit","stand"],["laugh","cry"],["front","back"],["top","bottom"],["win","lose"],["sleep","wake"],["love","hate"]];
const OPP_MED=[["full","empty"],["light","dark"],["early","late"],["loud","quiet"],["clean","dirty"],["near","far"],["strong","weak"],["thick","thin"],["right","wrong"],["push","pull"],["first","last"],["start","stop"],["rich","poor"],["inside","outside"],["smooth","rough"],["sweet","sour"],["same","different"],["alive","dead"],["sunny","rainy"],["asleep","awake"],["empty","full"],["question","answer"],["north","south"],["east","west"],["borrow","lend"],["arrive","leave"],["increase","decrease"],["forget","remember"]];
const OPP_HARD=[["brave","scared"],["easy","difficult"],["buy","sell"],["above","below"],["always","never"],["shout","whisper"],["ancient","modern"],["generous","selfish"],["victory","defeat"],["public","private"],["expensive","cheap"],["polite","rude"],["narrow","wide"],["shallow","deep"],["tight","loose"],["accept","refuse"],["enter","exit"],["include","exclude"],["permit","forbid"],["rapid","gradual"],["gentle","harsh"],["huge","tiny"],["seldom","often"],["bright","dim"],["raise","lower"],["cheerful","gloomy"],["succeed","fail"],["noisy","silent"],["admit","deny"]];
{const seen=new Set(),all=[];[OPP_EASY,OPP_MED,OPP_HARD].forEach(t=>t.forEach(p=>{const k=p.join('|');if(!seen.has(k)&&!seen.has(p[1]+'|'+p[0])){seen.add(k);all.push(p)}}));
 /* keep every pair the game already had so saved weak spots still work */
 OPP.forEach(p=>{const k=p.join('|');if(!seen.has(k)&&!seen.has(p[1]+'|'+p[0])){seen.add(k);all.push(p)}});
 OPP.length=0;all.forEach(p=>OPP.push(p));}
const oppTier=lv=>{const e=OPP_EASY.length,m=e+OPP_MED.length;return lv===0?OPP.filter(p=>OPP_EASY.some(q=>q[0]===p[0])):lv===1?OPP.filter(p=>OPP_EASY.some(q=>q[0]===p[0])||OPP_MED.some(q=>q[0]===p[0])):OPP};
GEN.lopp=function(lv,fixed){
  const pool=oppTier(lv),all=OPP.flat(),W=fixed&&all.includes(fixed)?fixed:pick(pool.flat()),pr=OPP.find(p=>p.includes(W)),ans=pr[0]===W?pr[1]:pr[0];
  const bad=shuffle(uniq(pool.filter(p=>p!==pr).flat().filter(x=>x!==W&&x!==ans&&!pr.includes(x)))).slice(0,[2,3,3][lv]);
  return {key:W,say:['What is the opposite of',W+'?'],stage:`<div class="sent mascot"><b>${esc(W)}</b> ↔ ?</div>`,reveal:`<div class="sent"><b>${esc(W)}</b> ↔ <b>${esc(ans)}</b></div>`,
    choices:shuffle([ans,...bad]).map(x=>({html:esc(x),word:1,ok:x===ans}))};
};
/* ---- more rhymes ---- */
[["can","pan","man","fan","van"],["pen","hen","ten","men","den"],["pig","big","dig","wig"],["hop","top","mop","stop"],["bug","hug","mug","rug"],["house","mouse"],["bed","red","head","bread"],["nose","rose","toes","hose"],["door","floor","more","four"],["clock","sock","rock","block"],["hill","pill","still","will"],["bike","hike","like","spike"],["cow","now","how","bow"],["game","name","same","flame"],["toy","boy","joy"],["cup","pup","up"],["bird","word","heard"],["ball","tall","wall","fall"],["sheep","sleep","jeep","keep"],["goat","note","vote"],["rain","pain","gain","main"],["fly","sky","cry","try"]].forEach(g=>{if(!RHYME.some(r=>r[0]===g[0]))RHYME.push(g)});

/* ---- colours, shapes ---- */
[{n:'brown',c:'#A66A3C'},{n:'black',c:'#2B2F45'},{n:'white',c:'#FFFFFF'},{n:'grey',c:'#9AA3B8'},{n:'teal',c:'#1FB6B6'}].forEach(c=>{if(!SH_COL.some(x=>x.n===c.n))SH_COL.push(c)});
Object.assign(SH_PATH,{
  pentagon:'<path d="M50 8L92 38L76 88H24L8 38Z"/>',
  hexagon:'<path d="M26 12H74L96 50L74 88H26L4 50Z"/>',
  octagon:'<path d="M32 8H68L92 32V68L68 92H32L8 68V32Z"/>',
  moon:'<path d="M66 10A42 42 0 1 0 66 90A34 34 0 1 1 66 10Z"/>'});
['pentagon','hexagon','octagon','moon'].forEach(n=>{if(!SH_SHAPES.some(s=>s.n===n))SH_SHAPES.push({n})});
const SIDES={triangle:3,square:4,rectangle:4,pentagon:5,hexagon:6,octagon:8};

/* ======================= questions: letters ======================= */
const letterChoices=(ans,n,low)=>{const others=shuffle(AZ.filter(x=>x!==ans)).slice(0,n-1);return shuffle([ans,...others]).map(x=>({html:esc(low?x.toLowerCase():x),ok:x===ans}))};
GEN.lfind=function(lv,fixed){
  let mode,L;
  if(fixed){const p=fixed.split(':');if(p.length===2){mode=p[0];L=p[1]}else{mode='n';L=fixed}}
  mode=mode||pick(lv===0?['n','n','s']:lv===1?['n','s','a','b']:['n','s','a','b','w']);
  const n=[3,4,6][lv];
  if(mode==='a'&&(!L||L==='Z'))L=pick(AZ.slice(0,25));
  if(mode==='b'&&(!L||L==='A'))L=pick(AZ.slice(1));
  if(mode==='w'&&(!L||L>='Y'))L=pick(AZ.slice(0,24));
  if(mode==='n'||mode==='s'){
    const Lx=L||pick(AZ),low=lv===1?true:lv===2?Math.random()<.5:false;
    const target={l:Lx,low};
    const opts=shuffle([Object.assign({},target,{ok:true}),...shuffle(AZ.filter(x=>x!==Lx)).slice(0,n-1).map(x=>({l:x,low:lv===1?true:lv===2?Math.random()<.5:false}))]);
    return {key:mode==='n'?Lx:'s:'+Lx,
      say:mode==='n'?['Find the letter',LNAME[Lx.toLowerCase()]]:['Which letter says',{sound:Lx}],
      ptext:mode==='n'?undefined:'Which letter says this sound?',
      stage:`<div class="mascot">${charSVG(Lx,'?')}</div>`,reveal:charSVG(Lx,low?Lx.toLowerCase():Lx,'happy'),pics:Lx,
      choices:opts.map(o=>({html:esc(o.low?o.l.toLowerCase():o.l),ok:!!o.ok}))};
  }
  const i=AZ.indexOf(L),low=lv===1?false:Math.random()<.5;
  let ans,say,ptext;
  if(mode==='a'){ans=AZ[i+1];say=['Which letter comes after',LNAME[L.toLowerCase()]];ptext=`Which letter comes after <b>${L}</b>?`}
  else if(mode==='b'){ans=AZ[i-1];say=['Which letter comes before',LNAME[L.toLowerCase()]];ptext=`Which letter comes before <b>${L}</b>?`}
  else{ans=AZ[i+1];const R2=AZ[i+2];say=['Which letter comes between',LNAME[L.toLowerCase()],'and',LNAME[R2.toLowerCase()]];ptext=`Which letter comes between <b>${L}</b> and <b>${R2}</b>?`}
  const opts=shuffle([ans,...shuffle(AZ.filter(x=>x!==ans&&x!==L)).slice(0,n-1)]);
  return {key:mode+':'+L,say,ptext,stage:`<div class="mascot">${charSVG(ans,'?')}</div>`,reveal:charSVG(ans,low?ans.toLowerCase():ans,'happy'),
    choices:opts.map(x=>({html:esc(low?x.toLowerCase():x),ok:x===ans}))};
};
GEN.lmatch=function(lv,fixed){
  let down=Math.random()<.5,L0=fixed;
  if(fixed&&fixed.length===2&&fixed[0]==='d'){down=true;L0=fixed[1]}else if(fixed)down=false;
  const L=(L0||pick(AZ)).toUpperCase(),l=L.toLowerCase(),CONF={b:'dpq',d:'bpq',p:'bdq',q:'bdp',m:'nw',n:'mhu',u:'nv',h:'nb',v:'uw',w:'vm',i:'jl',j:'il',l:'ij',f:'t',t:'f',g:'qy',y:'g',e:'c',c:'eo',o:'ce',a:'o',s:'z',z:'s',k:'x',x:'k',r:'n'};
  const n=[3,4,4][lv];
  const near=(CONF[l]||'').split('').filter(x=>x!==l);
  const far=shuffle('abcdefghijklmnopqrstuvwxyz'.split('').filter(x=>x!==l&&!near.includes(x)));
  const others=(lv===0?far:[...shuffle(near).slice(0,2),...far]).slice(0,n-1);
  const opts=shuffle([l,...others]);
  return {key:down&&!fixed?'d'+L:down?'d'+L:L,say:down?['Which big letter matches',LNAME[l]+'?']:['Which small letter matches',LNAME[l]+'?'],
    stage:`<div class="mascot">${charSVG(L,down?l:L)}</div>`,reveal:charSVG(L,down?L:l,'happy'),pics:L,
    choices:opts.map(x=>({html:down?x.toUpperCase():x,ok:x===l}))};
};

/* ======================= numbers ======================= */
const NF_MAX=[10,30,100];
function tally(n){let s='';for(let i=0;i<Math.floor(n/5);i++)s+=`<g><path d="M${i*54+2} 4V36M${i*54+14} 4V36M${i*54+26} 4V36M${i*54+38} 4V36M${i*54-2} 30L${i*54+42} 10"/></g>`;
  for(let j=0;j<n%5;j++)s+=`<path d="M${Math.floor(n/5)*54+2+j*12} 4V36"/>`;
  const w=Math.floor(n/5)*54+(n%5)*12+8;
  return `<svg viewBox="0 0 ${Math.max(60,w)} 40" class="tally" style="width:min(70vw,${Math.max(60,w)*3}px);height:auto" fill="none" stroke="#1B2A55" stroke-width="5" stroke-linecap="round" aria-hidden="true">${s}</svg>`}
GEN.nfind=function(lv,fixed){
  let mode,N;
  if(fixed){const p=String(fixed).split(':');if(p.length===2){mode=p[0];N=+p[1]}else{mode='p';N=+fixed}}
  const hi=NF_MAX[lv];
  mode=mode||(lv===0?pick(['p','p','w','t','m','l','b']):pick(['p','w','m','l','b','w']));
  if(lv>0&&mode==='t'&&N>30)mode='w';
  if(N==null||isNaN(N))N=1+rnd(hi);
  if(mode==='m'&&N>=hi)N=hi-1;if(mode==='l'&&N<=1)N=2;if(mode==='b'&&(N<2||N>=hi))N=2+rnd(hi-3);if(mode==='t'&&N>(lv?30:10))N=1+rnd(lv?30:10);
  const n=[3,4,6][lv],spread=lv===0?4:lv===1?8:20;
  const ch=ans=>uniqueNear(ans,n,1,Math.max(hi,ans+2),spread);
  if(mode==='m'||mode==='l'||mode==='b'){
    let ans,say,ptext,stage;
    if(mode==='m'){ans=N+1;say=['What is one more than',numWords(N)+'?'];ptext=`What is one more than <b>${N}</b>?`}
    else if(mode==='l'){ans=N-1;say=['What is one less than',numWords(N)+'?'];ptext=`What is one less than <b>${N}</b>?`}
    else{ans=N;say=['Which number is between',numWords(N-1),'and',numWords(N+1)+'?'];ptext=`Which number is between <b>${N-1}</b> and <b>${N+1}</b>?`}
    stage=`<div class="seq">${mode==='m'?`<span>${N}</span><span class="q">?</span>`:mode==='l'?`<span class="q">?</span><span>${N}</span>`:`<span>${N-1}</span><span class="q">?</span><span>${N+1}</span>`}</div>`;
    const vals=ch(ans).filter(v=>v>=0);
    return {key:mode+':'+N,say,ptext,stage,choices:vals.map(v=>({html:v,ok:v===ans}))};
  }
  const vals=ch(N);
  if(mode==='w')return {key:String(N),fp:'w'+N,say:['Find the number',numWords(N)],stage:`<div class="mascot">${digitQ(N)}</div>`,reveal:digitSVG(N,'happy'),choices:vals.map(v=>({html:v,ok:v===N}))};
  if(mode==='t')return {key:String(N),fp:'t'+N,say:['How many marks? Find the number.'],ptext:'How many marks?',stage:`<div class="mascot">${tally(N)}</div>`,reveal:digitSVG(N,'happy'),choices:vals.map(v=>({html:v,ok:v===N}))};
  return {key:String(N),say:['Find the number',numWords(N)],
    stage:`<div class="mascot">${lv===0?stackSVG(N,{col:N-1}):digitQ(N)}</div>`,reveal:digitSVG(N,'happy'),
    choices:vals.map(v=>({html:v,ok:v===N}))};
};
GEN.ncount=function(lv,fixed){
  const lo=[1,3,6][lv],hi=[10,15,20][lv],N=fixed?+fixed:lo+rnd(hi-lo+1),e=pick(OBJ);
  const vals=uniqueNear(N,lv===0?3:4,1,hi+2,2);
  return {key:String(N),fp:N+':'+e,say:['How many can you count?','Tap each one to count.'],counting:N,
    stage:`<div class="objs" id="objs" style="grid-template-columns:repeat(${Math.min(N,5)},auto)">${Array.from({length:N},(_,i)=>`<button class="obj" data-act="count" data-i="${i}" aria-label="count">${svgArt(e)}</button>`).join('')}</div>`,
    choices:vals.map(v=>({html:v,ok:v===N}))};
};
/* count to 100: the easy level also asks "what comes after / before" */
{const orig=GEN.nseq;
GEN.nseq=function(lv,fixed){
  if(fixed&&fixed[0]==='a'&&fixed[1]===':'){const s=+fixed.split(':')[1];return after(lv,s)}
  if(!fixed&&lv===0&&Math.random()<.6){return Math.random()<.5?after(lv,2+rnd(28)):orig(lv,`b:${3+rnd(27)}:1`)}
  return orig(lv,fixed);
};
function after(lv,s){const ans=s+1,say=['What comes after',numWords(s)+'?'];const vals=uniqueNear(ans,3,1,31,3);
  return {key:'a:'+s+':1',say,ptext:`What comes after <b>${s}</b>?`,stage:`<div class="seq"><span>${s}</span><span class="q">?</span></div>`,choices:vals.map(v=>({html:v,ok:v===ans}))}}}
/* adding and taking away: sometimes the missing number is hidden */
{const oadd=GEN.nadd,osub=GEN.nsub;
GEN.nadd=function(lv,fixed){
  if(fixed&&fixed[0]==='?'){const [a,b]=fixed.slice(1).split('+').map(Number);return missAdd(lv,a,b)}
  if(!fixed&&Math.random()<.4){let a,b;if(lv===0){a=1+rnd(8);b=1+rnd(10-a-0)||1;if(a+b>10)b=10-a}else{const s=11+rnd(10);a=s-10+rnd(21-s);b=s-a}return missAdd(lv,a,b)}
  return oadd(lv,fixed)};
function missAdd(lv,a,b){const c=a+b,vals=uniqueNear(b,lv===0?3:4,0,20,2);
  return {key:`?${a}+${b}`,say:[`${NUMW[a]} plus what makes ${numWords(c)}?`],ptext:`${a} + ? = ${c}`,stage:`<div class="eq"><span>${a}</span><span>+</span><span class="q">?</span><span>=</span><span>${c}</span></div>`,choices:vals.map(v=>({html:v,ok:v===b}))}}
GEN.nsub=function(lv,fixed){
  if(fixed&&fixed[0]==='?'){const [a,b]=fixed.slice(1).split('-').map(Number);return missSub(lv,a,b)}
  if(!fixed&&Math.random()<.4){let a,b;if(lv===0){a=2+rnd(9);b=1+rnd(a-1)}else{a=11+rnd(10);b=1+rnd(Math.min(10,a-1))}return missSub(lv,a,b)}
  return osub(lv,fixed)};
function missSub(lv,a,b){const c=a-b,vals=uniqueNear(b,lv===0?3:4,0,20,2);
  return {key:`?${a}-${b}`,say:[`${numWords(a)} take away what leaves ${numWords(c)}?`],ptext:`${a} − ? = ${c}`,stage:`<div class="eq"><span>${a}</span><span>−</span><span class="q">?</span><span>=</span><span>${c}</span></div>`,choices:vals.map(v=>({html:v,ok:v===b}))}}}

/* ======================= shapes and colours ======================= */
GEN.sshape=function(lv,fixed){
  const cols=SH_COL,shs=SH_SHAPES.filter(s=>s.n!=='moon'),fx=fixed?fixed.split(':'):null;
  let mode=fx?fx[0]:(lv===0?'c':lv===1?pick(['s','s','n']):pick(['m','m','n']));
  if(mode==='c'){const tc=fx?fx[1]:pick(cols).n;
    const others=shuffle(cols.filter(c=>c.n!==tc)).slice(0,lv===0?2:3);
    const sh=pick(shs.slice(0,5)).n;
    return {key:'c:'+tc,say:['Find the colour',tc],stage:`<div class="mascot">${charSVG(tc[0],'?')}</div>`,
      choices:shuffle([tc,...others.map(c=>c.n)]).map(n=>({html:shapeSVG(sh,n),emoji:1,ok:n===tc}))};}
  if(mode==='s'){const ts=fx?fx[1]:pick(shs).n,col=pick(cols.filter(c=>c.n!=='white')).n;
    const others=shuffle(shs.filter(s=>s.n!==ts)).slice(0,3);
    return {key:'s:'+ts,say:['Find the',ts],stage:`<div class="mascot">${charSVG(ts[0],'?')}</div>`,
      choices:shuffle([ts,...others.map(s=>s.n)]).map(n=>({html:shapeSVG(n,col),emoji:1,ok:n===ts}))};}
  if(mode==='n'){const names=Object.keys(SIDES).filter(x=>x!=='rectangle'),t=fx?fx[1]:pick(names),corners=Math.random()<.5,ans=SIDES[t];
    const vals=shuffle(uniq([ans,...shuffle([3,4,5,6,8,2,7].filter(x=>x!==ans)).slice(0,3)]));
    return {key:'n:'+t,fp:'n:'+t+(corners?'c':'s'),say:[`How many ${corners?'corners':'sides'} does the ${t} have?`],stage:`<div class="pic-big mascot">${shapeSVG(t,pick(cols.filter(c=>c.n!=='white')).n)}</div>`,choices:vals.map(v=>({html:v,ok:v===ans}))};}
  const tc=fx?fx[1]:pick(cols).n,ts=fx?fx[2]:pick(shs).n;
  const wrongs=new Set();let g=0;
  while(wrongs.size<3&&g++<60){const c=Math.random()<.5?tc:pick(cols).n,s=c===tc?pick(shs).n:(Math.random()<.5?ts:pick(shs).n);if(!(c===tc&&s===ts))wrongs.add(c+':'+s)}
  return {key:`m:${tc}:${ts}`,say:['Find the',tc,ts],stage:`<div class="mascot">${charSVG(ts[0],'?')}</div>`,
    choices:shuffle([tc+':'+ts,...wrongs]).map(k=>{const [c,s]=k.split(':');return {html:shapeSVG(s,c),emoji:1,ok:c===tc&&s===ts}})};
};

/* ======================= time ======================= */
randTime=function(lv){
  const h=1+rnd(12);
  if(lv===0)return [h,pick([0,0,30,30,15])];
  if(lv===1)return [h,pick([0,30,15,45])];
  return [h,pick([0,15,30,45,5,10,20,25,35,40,50,55])];
};
{const ot=GEN.ttime,om=GEN.tmatch;
GEN.ttime=function(lv,fixed){
  const words=lv<2&&Math.random()<.5;
  if(!words){const q=ot(lv,fixed);return q}
  const [hh,mm]=fixed?fixed.split(':').map(Number):randTime(lv);
  const opts=timeOpts(hh,mm,lv,lv===0?3:4);
  return {key:`${hh}:${mm}`,fp:`${hh}:${mm}w`,say:['What time is it?'],stage:`<div class="clockbig mascot">${clockSVG(hh,mm)}</div>`,
    choices:opts.map(t=>({html:esc(timeWords(t[0],t[1])),word:1,ok:t[0]===hh&&t[1]===mm}))};
};
GEN.tmatch=function(lv,fixed){
  const words=lv<2&&Math.random()<.5;
  if(!words)return om(lv,fixed);
  const [hh,mm]=fixed?fixed.split(':').map(Number):randTime(lv);
  const opts=timeOpts(hh,mm,lv,lv===0?3:4);
  return {key:`${hh}:${mm}`,fp:`${hh}:${mm}w`,say:['Find the clock that shows',timeWords(hh,mm)],stage:`<div class="digital mascot" style="font-size:.7em">${esc(timeWords(hh,mm))}</div>`,
    choices:opts.map(t=>({html:clockSVG(t[0],t[1]),emoji:1,ok:t[0]===hh&&t[1]===mm}))};
}}

/* ======================= animals ======================= */
Object.assign(ANI,{snake:{snd:'hiss',home:'forest'},ant:{home:'garden'},butterfly:{home:'garden'},ladybug:{home:'garden'}});
HOMEN.garden='garden';
const AFACT={dog:{legs:4,baby:'puppy',food:'bone'},cat:{legs:4,baby:'kitten'},rabbit:{legs:4,baby:'bunny',food:'carrot'},mouse:{legs:4,food:'cheese'},pig:{legs:4,baby:'piglet'},goat:{legs:4,baby:'kid',food:'grass'},horse:{legs:4,baby:'foal',food:'grass'},
 duck:{legs:2,baby:'duckling'},frog:{legs:4,baby:'tadpole',food:'flies'},elephant:{legs:4,baby:'calf'},lion:{legs:4,baby:'cub',food:'meat'},monkey:{legs:2,food:'banana'},zebra:{legs:4,food:'grass'},tiger:{legs:4,baby:'cub',food:'meat'},bear:{legs:4,baby:'cub',food:'honey'},owl:{legs:2},
 fish:{legs:0},whale:{legs:0},jellyfish:{legs:0},snake:{legs:0},ant:{legs:6},butterfly:{legs:6},ladybug:{legs:6}};
const BABYN=uniq(Object.values(AFACT).map(x=>x.baby).filter(Boolean)),FOODN=uniq(Object.values(AFACT).map(x=>x.food).filter(Boolean));
const aKeys=()=>Object.keys(ANI);
GEN.anames=function(lv,fixed){
  const a=fixed&&ANI[fixed]?fixed:pick(aKeys()),n=lv===0?3:4,F=AFACT[a]||{};
  const r=fixed?0:Math.random();
  if(!fixed&&r<.45){
    const opts=[['legs',F.legs!=null],['baby',!!F.baby],['food',lv>0&&!!F.food]].filter(x=>x[1]).map(x=>x[0]);
    if(opts.length){const k=pick(opts);
      if(k==='legs'){const vals=shuffle(uniq([F.legs,...shuffle([0,2,4,6,8].filter(x=>x!==F.legs)).slice(0,n-1)]));
        return {key:a,fp:a+'L',say:[`How many legs does the ${a} have?`],stage:`<div class="pic-big mascot">${svgArt(a)}</div>`,choices:vals.map(v=>({html:v,ok:v===F.legs}))}}
      if(k==='baby'){const vals=shuffle(uniq([F.baby,...shuffle(BABYN.filter(x=>x!==F.baby)).slice(0,n-1)]));
        return {key:a,fp:a+'B',say:[`What is a baby ${a} called?`],stage:`<div class="pic-big mascot">${svgArt(a)}</div>`,choices:vals.map(v=>({html:esc(v),word:1,ok:v===F.baby}))}}
      const vals=shuffle(uniq([F.food,...shuffle(FOODN.filter(x=>x!==F.food)).slice(0,n-1)]));
      return {key:a,fp:a+'F',say:[`What does the ${a} like to eat?`],stage:`<div class="pic-big mascot">${svgArt(a)}</div>`,choices:vals.map(v=>({html:esc(v),word:1,ok:v===F.food}))}}
  }
  if(lv<2){const others=shuffle(aKeys().filter(x=>x!==a)).slice(0,n-1);
    return {key:a,say:['Find the',a],stage:`<div class="mascot">${charSVG(a[0],'?')}</div>`,reveal:charSVG(a[0],a[0]),
      choices:shuffle([a,...others]).map(x=>({html:svgArt(x),emoji:1,ok:x===a}))};}
  const others=shuffle(aKeys().filter(x=>x!==a)).slice(0,3);
  return {key:a,say:['What animal is this?'],stage:`<div class="pic-big mascot">${svgArt(a)}</div>`,
    choices:shuffle([a,...others]).map(x=>({html:esc(x),word:1,ok:x===a}))};
};
const SNDX={car:'beep',train:'choo choo',bus:'honk',firetruck:'nee naw',bicycle:'ring ring',drum:'boom',airplane:'zoom'};
GEN.asound=function(lv,fixed){
  const pool=aKeys().filter(x=>ANI[x].snd).concat(Object.keys(SNDX)),sndOf=x=>ANI[x]?ANI[x].snd:SNDX[x];
  const a=fixed&&sndOf(fixed)?fixed:pick(pool),n=lv===0?3:4;
  const mode=fixed?'a':pick(['a','s','w']);
  if(mode==='s'){const sounds=uniq(pool.map(sndOf)),ans=sndOf(a),others=shuffle(sounds.filter(s=>s!==ans)).slice(0,n-1);
    return {key:a,fp:a+'S',say:[`What sound does the ${a} make?`],stage:`<div class="pic-big mascot">${svgArt(a)}</div>`,
      choices:shuffle([ans,...others]).map(x=>({html:esc(x),word:1,ok:x===ans}))}}
  if(mode==='w'){const ans=a,others=shuffle(pool.filter(x=>x!==a&&sndOf(x)!==sndOf(a))).slice(0,n-1);
    return {key:a,fp:a+'W',say:['Which one says',sndOf(a)+'?'],stage:`<div class="digital mascot">${esc(sndOf(a))}!</div>`,reveal:`<div class="pic-big">${svgArt(a)}</div>`,
      choices:shuffle([ans,...others]).map(x=>({html:esc(x),word:1,ok:x===ans}))}}
  const others=shuffle(pool.filter(x=>x!==a&&sndOf(x)!==sndOf(a))).slice(0,n-1);
  return {key:a,say:['Which animal says',sndOf(a)+'?'],stage:`<div class="digital mascot">${lv<2?esc(sndOf(a))+'!':'?'}</div>`,
    reveal:`<div class="pic-big">${svgArt(a)}</div>`,
    choices:shuffle([a,...others]).map(x=>({html:svgArt(x),emoji:1,ok:x===a}))};
};
GEN.ahome=function(lv,fixed){
  const a=fixed&&ANI[fixed]?fixed:pick(aKeys()),home=ANI[a].home;
  const homes=uniq(Object.values(ANI).map(x=>x.home)),n=lv===0?3:4;
  const mode=fixed?'h':pick(['h','r','q','q']);
  if(mode==='r'){const mates=aKeys().filter(x=>ANI[x].home===home&&x!==a),others=shuffle(aKeys().filter(x=>ANI[x].home!==home)).slice(0,n-1);
    const ans=a;
    return {key:a,fp:a+'R',say:[`Which one lives in the ${HOMEN[home]}?`],stage:`<div class="digital mascot" style="font-size:.7em">${esc(HOMEN[home])}</div>`,reveal:`<div class="pic-big">${svgArt(a)}</div>`,
      choices:shuffle([ans,...others]).map(x=>({html:svgArt(x),emoji:1,ok:x===ans}))}}
  if(mode==='q'){const truth=Math.random()<.5,h2=truth?home:pick(homes.filter(x=>x!==home));
    return {key:a,fp:a+'Q'+h2,say:[`Does the ${a} live in the ${HOMEN[h2]}?`],stage:`<div class="pic-big mascot">${svgArt(a)}</div>`,
      choices:[{html:'yes',word:1,ok:truth},{html:'no',word:1,ok:!truth}]}}
  const others=shuffle(homes.filter(x=>x!==home)).slice(0,n-1);
  return {key:a,say:[`Where does the ${a} live?`],stage:`<div class="pic-big mascot">${svgArt(a)}</div>`,
    choices:shuffle([home,...others]).map(x=>({html:esc(HOMEN[x]),word:1,ok:x===home}))};
};

/* ======================= multiplying, sharing, dividing ======================= */
GEN.ntimes=function(lv,fixed){
  let a,b,miss;
  if(fixed){[a,b,miss]=fixed.split('x').map(Number)}
  else{a=pick(lv===0?[2,3,5,10]:lv===1?[2,3,4,5,10]:[2,3,4,5,6,7,8,9,10]);b=1+rnd(lv===0?8:10);miss=lv===0?(Math.random()<.35?1:0):(Math.random()<.4?1:0)}
  const p=a*b,ans=miss?b:p,vals=miss?uniqueNear(b,4,1,12,3):shuffle([p,...shuffle([...new Set([a+b,p+a,Math.max(1,p-a),p+b,p+1,Math.max(1,p-1)])].filter(x=>x!==p)).slice(0,3)]);
  const eq=miss?`<span>${a}</span><span>×</span><span class="q">?</span><span>=</span><span>${p}</span>`:`<span>${a}</span><span>×</span><span>${b}</span><span>=</span><span class="q">?</span>`;
  return {key:`${a}x${b}x${miss}`,say:miss?[`${NUMW[a]} times what makes ${numWords(p)}?`]:[`${NUMW[a]} times ${NUMW[b]}.`,'What does it make?'],
    stage:`<div class="eq">${eq}</div>`,choices:vals.map(v=>({html:v,ok:v===ans}))};
};
GEN.narray=function(lv,fixed){
  let r,c,tot=false;
  if(fixed){const f=fixed[0]==='t'?(tot=true,fixed.slice(2)):fixed;[r,c]=f.split('x').map(Number)}else{r=2+rnd(lv===0?4:lv===1?5:7);c=2+rnd(lv===0?7:lv===1?7:9);tot=Math.random()<.45}
  const e=OBJ[(r+c)%OBJ.length],n=lv===0?3:4;
  const arr=`<div class="array">${Array.from({length:r},()=>`<div class="arow">${Array.from({length:c},()=>svgArt(e)).join('')}</div>`).join('')}</div>`;
  if(tot){const ans=r*c,vals=uniqueNear(ans,n,2,70,Math.max(2,Math.min(r,c)));
    return {key:`t:${r}x${c}`,say:[`There are ${NUMW[r]} rows of ${NUMW[c]}.`,'How many altogether?'],stage:(r*c>30?'':arr)+`<div class="eq"><span>${r}</span><span>×</span><span>${c}</span><span>=</span><span class="q">?</span></div>`,choices:vals.map(v=>({html:v,ok:v===ans}))}}
  const ans=`${r} × ${c}`,set=new Set([ans]);
  [[r,c+1],[r+1,c],[c,r+1],[r,c-1],[r-1,c]].forEach(([x,y])=>{if(x>1&&y>1&&x*y!==r*c&&set.size<n)set.add(`${x} × ${y}`)});
  let g=0;while(set.size<n&&g++<30){const x=2+rnd(5),y=2+rnd(6);if(x*y!==r*c)set.add(`${x} × ${y}`)}
  return {key:`${r}x${c}`,say:['Which times sum matches the rows and columns?'],stage:arr,choices:shuffle([...set]).map(s=>({html:s,word:1,ok:s===ans}))};
};
GEN.nrepeat=function(lv,fixed){
  let g,s,tot=false;
  if(fixed){const f=fixed[0]==='t'?(tot=true,fixed.slice(2)):fixed;[g,s]=f.split('x').map(Number)}else{s=pick(lv===0?[2,3,4,5,6,10]:[2,3,4,5,6,7,8,9,10]);g=2+rnd(lv===0?5:7);tot=Math.random()<.4}
  const rep=(n,x)=>Array(n).fill(x).join(' + '),n=lv===0?3:4;
  const stage=`<div class="groups">${Array.from({length:Math.min(g,8)},(_,i)=>`<div>${stackSVG(Math.min(s,10),{col:i+1,face:false})}</div>`).join('')}</div><div class="eq"><span>${g}</span><span>groups of</span><span>${s}</span></div>`;
  if(tot){const ans=g*s,vals=uniqueNear(ans,n,2,100,Math.max(2,s));
    return {key:`t:${g}x${s}`,say:[`${NUMW[g]} groups of ${NUMW[s]}.`,'How many altogether?'],stage,choices:vals.map(v=>({html:v,ok:v===ans}))}}
  const ans=rep(g,s),set=new Set([ans]);
  [[g+1,s],[g-1,s],[g,s+1],[s,g+1]].forEach(([nn,x])=>{if(nn>=2&&x>=1&&nn*x!==g*s&&set.size<n)set.add(rep(nn,x))});
  let k=0;while(set.size<n&&k++<30){const nn=2+rnd(4),x=2+rnd(5);if(nn*x!==g*s)set.add(rep(nn,x))}
  return {key:`${g}x${s}`,say:[`${g===1?'One group':NUMW[g]+' groups'} of ${NUMW[s]}.`,'Which adding sum matches?'],stage,
    choices:shuffle([...set]).map(t=>({html:t,word:1,ok:t===ans}))};
};
GEN.nshare=function(lv,fixed){
  let k,each,mode='e';
  if(fixed){const f=fixed[0]==='f'?(mode='f',fixed.slice(2)):fixed;[k,each]=f.split('x').map(Number)}
  else{k=pick(lv===0?[2,3,4,5]:lv===1?[2,3,4,5,6]:[2,3,4,5,6,7,8,9,10]);each=1+rnd(lv===0?8:lv===1?8:10);mode=Math.random()<.4?'f':'e'}
  const tot=k*each,e=pick(OBJ);
  const objs=tot<=24?`<div class="array"><div class="arow" style="flex-wrap:wrap;justify-content:center;max-width:90vw">${Array.from({length:tot},()=>svgArt(e)).join('')}</div></div>`:'';
  if(mode==='f'){const vals=uniqueNear(k,lv===0?3:4,2,10,2);
    return {key:`f:${k}x${each}`,say:[`${numWords(tot)} things are shared equally.`,`Each friend gets ${NUMW[each]}.`,'How many friends are there?'],ptext:`${tot} shared. Each friend gets ${each}. How many friends?`,
      stage:`<div class="share">${objs}<div class="eq"><span>${tot}</span><span>÷</span><span class="q">?</span><span>=</span><span>${each}</span></div></div>`,choices:vals.map(v=>({html:v,ok:v===k}))}}
  const vals=uniqueNear(each,lv===0?3:4,1,12,2);
  return {key:`${k}x${each}`,say:[`${numWords(tot)} things are shared equally between ${NUMW[k]} friends.`,'How many does each friend get?'],
    stage:`<div class="share">${objs}<div class="eq"><span>${tot}</span><span>÷</span><span>${k}</span><span>=</span><span class="q">?</span></div></div>`,
    choices:vals.map(v=>({html:v,ok:v===each}))};
};
{const om=GEN.nmult;
GEN.nmult=function(lv,fixed){
  if(fixed)return om(lv,fixed);
  const r=Math.random();
  if(r<.34){const ea=pick(lv===0?[2,3,4,5,10]:lv===1?[2,3,4,5,6,10]:[2,3,4,5,6,7,8,9,10]),eb=1+rnd(lv===0?5:lv===1?8:10);return om(lv,`e:${ea}x${eb}`)}
  if(r<.7){const s2=pick(lv===0?[2,3,4,5,10]:lv===1?[2,3,4,5,6,10]:[2,3,4,5,6,7,8,9,10]),g=1+rnd(Math.max(1,Math.min(lv===0?6:8,Math.floor(30/s2))));return om(lv,`g:${g}x${s2}`)}
  const step=pick(lv===0?[2,3,4,5,10]:lv===1?[2,3,4,5,6,10]:[2,3,4,5,6,7,8,9,10]),k=2+rnd(lv===0?3:4);return om(lv,`s:${step}:${Math.min(k,Math.max(2,Math.floor(40/step)-1))}`);
}}
/* division facts */
GEN.ndiv=function(lv,fixed){
  let mode,d,qv,x;
  if(fixed){const p=fixed.split(':');mode=p[0];d=+p[1];qv=+p[2]}
  else{
    d=pick(lv===0?[2,3,5,10]:lv===1?[2,3,4,5,10]:[2,3,4,5,6,7,8,9,10]);qv=1+rnd(lv===0?6:10);
    mode=pick(lv===0?['p','e','w']:['e','e','w','m']);
  }
  const t=d*qv,n=lv===0?3:4;
  if(mode==='m'){const vals=uniqueNear(d,n,1,12,3);
    return {key:`m:${d}:${qv}`,say:[`${numWords(t)} divided by what makes ${NUMW[qv]}?`],ptext:`${t} ÷ ? = ${qv}`,stage:`<div class="eq"><span>${t}</span><span>÷</span><span class="q">?</span><span>=</span><span>${qv}</span></div>`,choices:vals.map(v=>({html:v,ok:v===d}))}}
  const vals=uniqueNear(qv,n,1,12,3);
  if(mode==='p'){const e=pick(OBJ);
    return {key:`p:${d}:${qv}`,say:[`${numWords(t)} things in ${NUMW[d]} equal groups.`,'How many in each group?'],stage:`<div class="groups">${Array.from({length:d},()=>`<div class="arow" style="flex-wrap:wrap;justify-content:center;max-width:42vw">${Array.from({length:qv},()=>svgArt(e)).join('')}</div>`).join('')}</div><div class="eq"><span>${t}</span><span>÷</span><span>${d}</span><span>=</span><span class="q">?</span></div>`,choices:vals.map(v=>({html:v,ok:v===qv}))}}
  if(mode==='w'){const who=pick(['friends','children','boxes','plates']),what=pick(['apples','stickers','cookies','toys']);
    return {key:`w:${d}:${qv}`,fp:`w:${d}:${qv}:${who}${what}`,say:[`There are ${numWords(t)} ${what}.`,`They are shared equally between ${NUMW[d]} ${who}.`,'How many does each one get?'],stage:`<div class="eq"><span>${t}</span><span>÷</span><span>${d}</span><span>=</span><span class="q">?</span></div>`,choices:vals.map(v=>({html:v,ok:v===qv}))}}
  return {key:`e:${d}:${qv}`,say:[`${numWords(t)} divided by ${NUMW[d]}.`,'What does it make?'],stage:`<div class="eq"><span>${t}</span><span>÷</span><span>${d}</span><span>=</span><span class="q">?</span></div>`,choices:vals.map(v=>({html:v,ok:v===qv}))};
};

window.__content={uniq,hash,addWords,tally,SIDES,AFACT};
})();
