/* zhuyin.js - ㄅㄆㄇ Zhuyin (Bopomofo) games: Find Zhuyin, Zhuyin Picture Match, Tones, and Tracing.
   Uses pre-generated Taiwanese Mandarin clips (zh_*) from clips.json with zh-TW SpeechSynthesis fallback. */
(()=>{
'use strict';
const ZY=[
 ['ㄅ','波','pink'],['ㄆ','坡','blue'],['ㄇ','摸','green'],['ㄈ','佛','orange'],
 ['ㄉ','得','purple'],['ㄊ','特','teal'],['ㄋ','呢','yellow'],['ㄌ','勒','coral'],
 ['ㄍ','哥','green'],['ㄎ','科','blue'],['ㄏ','喝','pink'],
 ['ㄐ','基','purple'],['ㄑ','欺','orange'],['ㄒ','希','teal'],
 ['ㄓ','知','coral'],['ㄔ','吃','yellow'],['ㄕ','詩','blue'],['ㄖ','日','green'],
 ['ㄗ','資','pink'],['ㄘ','雌','purple'],['ㄙ','思','teal'],
 ['ㄧ','衣','blue'],['ㄨ','屋','orange'],['ㄩ','迂','purple'],
 ['ㄚ','啊','pink'],['ㄛ','喔','yellow'],['ㄜ','鵝','green'],['ㄝ','耶','teal'],
 ['ㄞ','哀','coral'],['ㄟ','誒','blue'],['ㄠ','熬','orange'],['ㄡ','歐','purple'],
 ['ㄢ','安','green'],['ㄣ','恩','pink'],['ㄤ','昂','yellow'],['ㄥ','鞥','teal'],['ㄦ','兒','coral']
].map(([ch,say,col],i)=>({ch,say,col,i}));

const ZY_PIC=[
 ['ㄅ','🍪','餅乾','ㄅㄧㄥˇ ㄍㄢ'],['ㄆ','🍎','蘋果','ㄆㄧㄥˊ ㄍㄨㄛˇ'],['ㄇ','🐱','貓咪','ㄇㄠ ㄇㄧ'],['ㄈ','✈️','飛機','ㄈㄟ ㄐㄧ'],
 ['ㄉ','🥚','雞蛋','ㄐㄧ ㄉㄢˋ'.slice(0)?'ㄉㄢˋ':'ㄉㄢˋ'],['ㄊ','🐰','兔子','ㄊㄨˋ ㄗ˙'],['ㄋ','🥛','牛奶','ㄋㄧㄡˊ ㄋㄞˇ'],['ㄌ','🍐','梨子','ㄌㄧˊ ㄗ˙'],
 ['ㄍ','🐶','狗狗','ㄍㄡˇ ㄍㄡˇ'],['ㄎ','🦖','恐龍','ㄎㄨㄥˇ ㄌㄨㄥˊ'],['ㄏ','🦋','蝴蝶','ㄏㄨˊ ㄉㄧㄝˊ'],
 ['ㄐ','🐔','小雞','ㄐㄧ'],['ㄑ','🐧','企鵝','ㄑㄧˋ ㄜˊ'],['ㄒ','🍉','西瓜','ㄒㄧ ㄍㄨㄚ'],
 ['ㄓ','🐷','小豬','ㄓㄨ'],['ㄔ','🐛','蟲蟲','ㄔㄨㄥˊ'],['ㄕ','🦁','獅子','ㄕ ㄗ˙'],['ㄖ','☀️','太陽','ㄖˋ'],
 ['ㄗ','👄','嘴巴','ㄗㄨㄟˇ ㄅㄚ'],['ㄘ','🍓','草莓','ㄘㄠˇ ㄇㄟˊ'],['ㄙ','☂️','雨傘','ㄙㄢˇ'],
 ['ㄧ','🦆','鴨子','ㄧㄚ ㄗ˙'],['ㄨ','🐢','烏龜','ㄨ ㄍㄨㄟ'],['ㄩ','🐟','小魚','ㄩˊ']
];
// fix ㄉ word to 蛋糕 (cake) so initial sound is unambiguously ㄉ!
ZY_PIC[4]=['ㄉ','🎂','蛋糕','ㄉㄢˋ ㄍㄠ'];

const ZY_TONES=[
 {base:'ㄇㄚ',items:[['媽',1,'ˉ','→'],['麻',2,'ˊ','↗'],['馬',3,'ˇ','↘↗'],['罵',4,'ˋ','↘']]},
 {base:'ㄇㄠ',items:[['貓',1,'ˉ','→'],['毛',2,'ˊ','↗'],['卯',3,'ˇ','↘↗'],['帽',4,'ˋ','↘']]},
 {base:'ㄏㄨㄚ',items:[['花',1,'ˉ','→'],['滑',2,'ˊ','↗'],['畫',4,'ˋ','↘']]},
 {base:'ㄕㄨ',items:[['書',1,'ˉ','→'],['叔',2,'ˊ','↗'],['鼠',3,'ˇ','↘↗'],['樹',4,'ˋ','↘']]},
 {base:'ㄈㄟ',items:[['飛',1,'ˉ','→'],['肥',2,'ˊ','↗'],['匪',3,'ˇ','↘↗'],['肺',4,'ˋ','↘']]}
];
const TONE_NAME={1:'一聲',2:'二聲',3:'三聲',4:'四聲'};

/* Stroke paths (0..100) for tracing Zhuyin symbols */
const ZSG={
 'ㄅ':[[[26,24],[74,24],[70,52],[28,52]],[[48,14],[44,56],[34,86]],[[48,52],[76,52],[68,86],[52,82]]],
 'ㄆ':[[[34,20],[34,54]],[[64,20],[64,54]],[[22,54],[78,54]],[[50,24],[48,66],[30,86]]],
 'ㄇ':[[[26,28],[26,84]],[[26,28],[74,28],[74,84],[60,76]]],
 'ㄈ':[[[24,26],[76,26]],[[26,26],[26,80],[78,80]]],
 'ㄉ':[[[36,16],[34,50],[22,82]],[[26,38],[74,38],[68,84],[50,80]]],
 'ㄊ':[[[24,28],[74,28]],[[48,14],[48,80],[76,80]]],
 'ㄋ':[[[26,26],[72,26],[54,48],[74,48],[66,86],[48,80]],[[46,26],[34,84]]],
 'ㄌ':[[[32,34],[74,34],[66,86],[48,80]],[[50,14],[44,58],[24,86]]],
 'ㄍ':[[[54,18],[28,50],[56,82]],[[70,18],[44,50],[72,82]]],
 'ㄎ':[[[26,24],[74,24]],[[48,24],[40,48],[72,48],[64,86],[46,80]]],
 'ㄏ':[[[24,26],[76,26]],[[48,26],[42,58],[24,86]]],
 'ㄐ':[[[30,22],[30,66],[74,56]],[[66,18],[66,88]]],
 'ㄑ':[[[62,18],[32,50],[68,84]]],
 'ㄒ':[[[22,26],[78,26]],[[50,26],[50,86]]],
 'ㄓ':[[[50,14],[50,36]],[[24,36],[76,36]],[[32,54],[68,54],[68,82],[32,82],[32,54]]],
 'ㄔ':[[[48,18],[26,44]],[[54,32],[24,62]],[[46,48],[46,86]]],
 'ㄕ':[[[28,22],[72,22],[72,44],[28,44]],[[28,22],[28,62],[20,86]]],
 'ㄖ':[[[30,20],[70,20],[70,82],[30,82],[30,20]],[[30,50],[70,50]]],
 'ㄗ':[[[28,24],[72,24],[48,54]],[[22,54],[78,54]],[[50,54],[50,86]]],
 'ㄘ':[[[24,30],[76,30]],[[48,14],[44,52],[74,52],[66,86],[48,80]]],
 'ㄙ':[[[52,18],[26,56],[72,56]],[[62,44],[78,76]]],
 'ㄧ':[[[18,50],[82,50]]],
 'ㄨ':[[[28,26],[72,78]],[[72,26],[28,78]]],
 'ㄩ':[[[26,26],[26,76],[74,76],[74,26]]],
 'ㄚ':[[[26,26],[44,48]],[[74,26],[54,50],[46,84]]],
 'ㄛ':[[[26,28],[70,28]],[[48,28],[48,52],[72,52],[66,86],[48,80]]],
 'ㄜ':[[[24,26],[74,26],[54,50]],[[46,44],[46,80],[76,80]]],
 'ㄝ':[[[22,42],[78,36],[68,62]],[[44,20],[44,78],[78,78]]],
 'ㄞ':[[[24,26],[76,26]],[[48,26],[36,56],[20,84]],[[56,48],[74,84]]],
 'ㄟ':[[[22,36],[46,24],[76,66]]],
 'ㄠ':[[[48,18],[28,46],[58,46]],[[66,28],[28,78],[72,76]],[[64,62],[78,84]]],
 'ㄡ':[[[26,28],[68,28],[30,84]],[[36,46],[74,84]]],
 'ㄢ':[[[24,26],[76,26]],[[46,26],[38,54],[72,54],[64,86],[48,80]]],
 'ㄣ':[[[28,24],[28,82],[76,58]],[[50,18],[50,70]]],
 'ㄤ':[[[22,30],[78,30]],[[50,14],[46,56],[22,84]],[[52,52],[76,84]]],
 'ㄥ':[[[46,20],[26,64],[74,64],[64,46]]],
 'ㄦ':[[[34,22],[34,58],[22,84]],[[62,22],[62,78],[78,78]]]
};
const ZSG_KEYS=Object.keys(ZSG);

/* Play zh_* clip from clips.json if available, else zh-TW SpeechSynthesis */
async function playZhClip(key,fallbackText){
  if(typeof playClip==='function'&&CLIPS&&CLIPS['zh_'+key]){
    const ok=await playClip('zh_'+key);
    if(ok)return;
  }
  await new Promise(res=>{
    try{
      const u=new SpeechSynthesisUtterance(fallbackText);
      u.lang='zh-TW';
      const vs=speechSynthesis.getVoices();
      const v=vs.find(x=>/zh[-_]TW/i.test(x.lang))||vs.find(x=>/^zh/i.test(x.lang));
      if(v)u.voice=v;
      u.rate=.82;
      let done=false;
      const fin=()=>{if(!done){done=true;res()}};
      u.onend=fin;u.onerror=fin;
      setTimeout(fin,2500);
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    }catch(e){res()}
  });
}

{const _sp=sayParts;
 window.sayParts=async function(parts){
   if(!Array.isArray(parts)||!parts.some(p=>p&&typeof p==='object'&&p.zh))return _sp(parts);
   stopSay();const my=sayTok;duck(true);await wait(40);
   for(const p of parts){
     if(my!==sayTok)return;
     if(typeof p==='number'){await wait(p);continue}
     if(p&&p.zh){await playZhClip(p.zh,p.text||p.zh);continue}
     if(p&&p.sound){const l=p.sound.toLowerCase();if(p.word&&await playClip('ph_'+l))continue;await playClip('snd_'+l,STOP_CUT[l]);continue}
     await speak(p,my);
   }
   if(my===sayTok)duck(false);
 };
}

const zBlock=(it,mood='')=>blkBuild(it.ch,it.col,{pose:it.i%2?'waveL':'waveR',mood});
const hashZ=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(36)};

GEN.zfind=function(lv,fixed){
  const pool=lv===0?ZY.slice(0,14):ZY;
  const it=(fixed&&ZY.find(x=>x.ch===fixed))||pick(pool);
  const n=[3,4,6][lv];
  const others=shuffle(pool.filter(x=>x!==it)).slice(0,n-1);
  const choices=shuffle([it,...others]).map(x=>({html:x.ch,ok:x===it}));
  return {
    key:it.ch,
    fp:hashZ('zfind|'+it.ch+'|'+lv),
    prompt:'找出注音符號',
    say:[{zh:'sym_'+it.ch,text:it.say}],
    stage:`<div class="mascot">${blkBuild('?',it.col,{pose:'think'})}</div>`,
    reveal:zBlock(it,'happy'),
    choices
  };
};

GEN.zpic=function(lv,fixed){
  const pool=lv===0?ZY_PIC.slice(0,12):ZY_PIC;
  const row=(fixed&&ZY_PIC.find(x=>x[0]===fixed))||pick(pool);
  const [ch,em,word]=row;
  const it=ZY.find(x=>x.ch===ch)||ZY[0];
  const n=[3,4,4][lv];
  const others=shuffle(ZY.filter(x=>x.ch!==ch).slice(0,21)).slice(0,n-1);
  const choices=shuffle([it,...others]).map(x=>({html:x.ch,ok:x.ch===ch}));
  return {
    key:ch,
    fp:hashZ('zpic|'+ch+'|'+lv),
    prompt:`「${word}」的開頭注音是什麼？`,
    say:[{zh:'word_'+ch,text:word},350,{zh:'sym_'+ch,text:it.say}],
    stage:`<div class="big-emoji mascot">${em}</div><div class="bubble">${word}</div>`,
    reveal:zBlock(it,'happy'),
    choices
  };
};

GEN.ztone=function(lv,fixed){
  const grp=pick(ZY_TONES);
  const item=(fixed&&grp.items.find(x=>x[0]===fixed))||pick(grp.items);
  const [word,tone,mark,arrow]=item;
  const choices=grp.items.map(([w,t,mk,ar])=>({
    html:`<span style="display:flex;flex-direction:column;align-items:center;line-height:1"><span>${mk}</span><small style="font-size:.34em;opacity:.85">${ar} ${TONE_NAME[t]}</small></span>`,
    ok:t===tone
  }));
  return {
    key:`${grp.base}:${tone}`,
    fp:hashZ('ztone|'+word+'|'+lv),
    prompt:`聽一聽，「${word}」是第幾聲？`,
    say:[{zh:'tone_'+word,text:word}],
    stage:`<div class="mascot"><div class="bubble" style="font-size:clamp(42px,11vmin,88px);padding:14px 28px">${word}</div></div>`,
    reveal:`<div class="bubble" style="font-size:clamp(34px,9vmin,64px)">${word} · ${mark} ${TONE_NAME[tone]}</div>`,
    choices
  };
};

GEN.ztrace=function(lv,fixed){
  const pool=lv===0?ZSG_KEYS.slice(0,11):ZSG_KEYS;
  const ch=fixed&&ZSG[fixed]?fixed:pick(pool);
  const it=ZY.find(x=>x.ch===ch)||ZY[0];
  return {
    key:ch,
    fp:hashZ('ztrace|'+ch+'|'+lv),
    kind:'trace',
    lv,
    strokes:ZSG[ch],
    prompt:`描寫注音 ${ch}`,
    say:[{zh:'sym_'+ch,text:it.say}],
    stage:'<canvas id="tcv" class="tcv"></canvas>',
    choices:[]
  };
};

Object.assign(ACT_NAME,{
  zfind:'找注音',
  zpic:'注音配圖',
  ztone:'聲調練習',
  ztrace:'描寫注音'
});
})();
