/* activities.js - new activities: Story Time (reading), Word Order, Coins, Time Later, Fractions.
   Every generator accepts a "fixed" key so weak spots can be asked again, and returns the same shape as the old ones. */
(()=>{
'use strict';
const uniq=a=>[...new Set(a)];

/* ======================= Story Time: short passages with questions ======================= */
/* "P: passage" lines start a story; each "Q: question | answer | wrong | wrong" line asks about it */
const STORIES=[`
P: Sam has a red ball. He kicks it in the park.
Q: What does Sam have?|a red ball|a blue hat|a big dog
Q: Where does Sam kick it?|in the park|in the house|in the pool
Q: What colour is the ball?|red|blue|green
P: Mia has a cat. The cat is black and white.
Q: What does Mia have?|a cat|a dog|a bird
Q: What colour is the cat?|black and white|brown|orange
Q: Who has a cat?|Mia|Sam|Tom
P: The sun is up. The birds sing in the tree.
Q: Who sings?|the birds|the cats|the fish
Q: Where are the birds?|in the tree|in the pond|in the box
Q: What is up?|the sun|the moon|the bus
P: Tom has a big red bus. He drives it to school.
Q: What does Tom drive?|a bus|a boat|a plane
Q: Where does Tom drive it?|to school|to the zoo|to the shop
Q: What colour is the bus?|red|green|yellow
P: A little frog sits on a log. It can jump into the pond.
Q: Where does the frog sit?|on a log|on a bed|on a chair
Q: What can the frog do?|jump|fly|sing
Q: Where can it jump?|into the pond|into the car|into the bag
P: Anna likes to paint. She paints a blue sky.
Q: What does Anna like to do?|paint|swim|sleep
Q: What does she paint?|a blue sky|a red car|a green frog
Q: What colour is the sky?|blue|pink|black
P: Ben has two dogs. One is big and one is small.
Q: How many dogs does Ben have?|two|three|one
Q: What is the first dog like?|big|small|red
Q: Who has the dogs?|Ben|Anna|Mom
P: It is night. The moon is out and the stars shine.
Q: What time is it?|night|morning|lunch
Q: What shines?|the stars|the sun|the lamp
Q: What is out?|the moon|the sun|the bus
P: Dad bakes a cake. It is for my birthday.
Q: Who bakes the cake?|Dad|Mom|Sam
Q: What is the cake for?|my birthday|the dog|the school
Q: What does Dad bake?|a cake|a pie|a bun
P: A duck swims in the pond. Her ducklings swim too.
Q: Who swims in the pond?|a duck|a cat|a pig
Q: What swims too?|her ducklings|her puppies|her kittens
Q: Where do they swim?|in the pond|in the sea|in the bath
P: Lily has a new hat. It is pink with a big bow.
Q: What is new?|Lily's hat|Lily's shoe|Lily's bag
Q: What colour is the hat?|pink|green|red
Q: What is on the hat?|a big bow|a big star|a big fish
P: The rain falls. Jo puts on her coat and boots.
Q: What falls?|the rain|the snow|the leaves
Q: What does Jo put on?|her coat and boots|her hat and gloves|her shirt and shorts
Q: Who puts on a coat?|Jo|Dad|Ben
P: A bee flies to a flower. It likes the sweet smell.
Q: What flies to the flower?|a bee|a bird|a bug
Q: What does the bee like?|the sweet smell|the loud noise|the cold wind
Q: Where does the bee fly?|to a flower|to a tree|to a house
P: Max has a green kite. The wind lifts it up high.
Q: What does Max have?|a green kite|a red ball|a blue boat
Q: What lifts the kite?|the wind|the rain|the sun
Q: How high does it go?|up high|down low|nowhere
P: Grandma has a garden. She grows red tomatoes.
Q: Who has a garden?|Grandma|Dad|Mia
Q: What does she grow?|red tomatoes|green beans|yellow corn
Q: What colour are the tomatoes?|red|blue|white
P: We went to the zoo. We saw a tall giraffe.
Q: Where did we go?|to the zoo|to the shop|to the beach
Q: What did we see?|a tall giraffe|a small mouse|a big whale
Q: Which animal was tall?|the giraffe|the pig|the frog
P: The pup digs a hole. He hides his bone in it.
Q: Who digs a hole?|the pup|the cat|the hen
Q: What does he hide?|his bone|his ball|his hat
Q: Where does he hide it?|in the hole|in the tree|in the car
P: Kate and Jim play in the sand. They build a big castle.
Q: Where do they play?|in the sand|in the snow|in the bath
Q: What do they build?|a big castle|a big boat|a big truck
Q: Who plays in the sand?|Kate and Jim|Mom and Dad|Sam and Ben
P: The hen sits on her eggs. Soon the chicks come out.
Q: What does the hen sit on?|her eggs|her nest of stones|a chair
Q: What comes out?|the chicks|the ducks|the frogs
Q: When do they come out?|soon|never|last year
P: Ella has a lunch box. Inside are an apple and a sandwich.
Q: What does Ella have?|a lunch box|a toy box|a hat box
Q: What is inside?|an apple and a sandwich|a ball and a book|a shoe and a sock
Q: Whose lunch box is it?|Ella's|Max's|Dad's
P: Leo draws a house. It has a red door and two windows.
Q: What does Leo draw?|a house|a boat|a tree
Q: What colour is the door?|red|blue|black
Q: How many windows does it have?|two|four|six
`,`
P: Mia and her dad went to the beach on Saturday. They built a sandcastle and found three shells. Then they ate ice cream.
Q: When did they go to the beach?|on Saturday|on Monday|on Friday
Q: What did they build?|a sandcastle|a snowman|a tent
Q: How many shells did they find?|three|five|two
Q: What did they eat?|ice cream|pizza|soup
P: Our class has a pet rabbit named Snow. Snow is white and has long ears. Every day, a child feeds him a carrot.
Q: What is the rabbit's name?|Snow|Fluff|Carrot
Q: What colour is the rabbit?|white|brown|black
Q: What does the rabbit eat?|a carrot|a fish|a cake
Q: Who feeds the rabbit?|a child|the teacher only|the dog
P: Ravi woke up early. He put on his boots and went outside. There was snow everywhere, so he made a snowman.
Q: Who woke up early?|Ravi|Dad|Tom
Q: What did he put on?|his boots|his shorts|his sandals
Q: What was everywhere?|snow|leaves|water
Q: What did he make?|a snowman|a sandcastle|a kite
P: The farmer got up before the sun. He fed the cows and collected eggs from the hens. Then he had a big breakfast.
Q: When did the farmer get up?|before the sun|after lunch|at night
Q: What did he feed?|the cows|the fish|the birds
Q: What did he collect?|eggs|apples|milk
Q: What did he have at the end?|a big breakfast|a small snack|nothing
P: Lucy lost her red mitten on the way to school. She looked in her bag but it was not there. At last, she found it under the bench.
Q: What did Lucy lose?|her red mitten|her blue hat|her green scarf
Q: Where did she look first?|in her bag|under the bed|in the car
Q: Where did she find it?|under the bench|in the tree|on the roof
Q: Where was Lucy going?|to school|to the park|to the shop
P: A little seed fell on the ground. The rain came and the sun shone. Soon a tiny green plant poked out of the soil.
Q: What fell on the ground?|a little seed|a big stone|a red ball
Q: What came with the sun?|the rain|the snow|the wind only
Q: What poked out of the soil?|a tiny green plant|a small blue fish|a big brown bear
Q: What colour was the plant?|green|red|purple
P: Omar plays the drum in the school band. On Friday the band played a song for the whole school. Everyone clapped.
Q: What does Omar play?|the drum|the flute|the piano
Q: When did the band play?|on Friday|on Monday|on Sunday
Q: Who clapped?|everyone|nobody|only the teacher
Q: Where is the band?|at school|at the zoo|at the beach
P: The kitten was afraid of the rain. It hid under the sofa and would not come out. Then Grandma gave it a warm bowl of milk, and it came to say thank you.
Q: What was the kitten afraid of?|the rain|the dog|the dark
Q: Where did it hide?|under the sofa|in a box|behind the door
Q: Who gave it milk?|Grandma|Dad|Mia
Q: Why did it come out?|for warm milk|for a toy|for a bath
P: Today is Zoe's birthday. She is seven years old. Her friends came to her party and gave her a book, a puzzle and a scarf.
Q: Whose birthday is it?|Zoe's|Mia's|Kai's
Q: How old is Zoe?|seven|six|eight
Q: Who came to the party?|her friends|her teachers|her cousins
Q: How many presents did she get?|three|two|five
P: The bus stopped at the corner. Four children got on, and two got off. The driver smiled and said good morning.
Q: Where did the bus stop?|at the corner|at the school|at the zoo
Q: How many children got on?|four|two|six
Q: Who smiled?|the driver|a child|the teacher
Q: What did the driver say?|good morning|good night|goodbye
P: On Sunday, Dad took Ben fishing at the lake. Ben caught a small fish, but he let it go. Dad said that was very kind.
Q: Who went fishing?|Dad and Ben|Mom and Ben|Dad and Zoe
Q: Where did they go?|to the lake|to the sea|to the pool
Q: What did Ben do with the fish?|let it go|ate it|sold it
Q: What did Dad say?|that was very kind|that was too small|that was funny
P: There are four seasons. In spring flowers grow. In summer it is hot, in autumn the leaves fall, and in winter it snows.
Q: How many seasons are there?|four|three|five
Q: What happens in spring?|flowers grow|it snows|leaves fall
Q: When does it snow?|in winter|in summer|in spring
Q: When do the leaves fall?|in autumn|in winter|in summer
P: Nina's puppy likes to chase his tail. He spins round and round until he gets dizzy and falls down. Nina laughs and gives him a hug.
Q: What does the puppy chase?|his tail|a ball|a cat
Q: What happens when he is dizzy?|he falls down|he goes to bed|he barks
Q: What does Nina do?|laughs and hugs him|runs away|calls Dad
Q: Whose puppy is it?|Nina's|Tom's|Ana's
P: Hugo packed his bag for school. He put in a book, two pencils and a sandwich. At the door, Mom reminded him to take his coat.
Q: Who packed the bag?|Hugo|Mom|Dad
Q: How many pencils did he pack?|two|three|one
Q: What did he put in for lunch?|a sandwich|a pizza|a salad
Q: What did Mom remind him to take?|his coat|his hat|his kite
`,`
P: Every summer, Kiko's family visits the farm of her grandfather. Kiko wakes up with the rooster and helps to collect eggs from the henhouse. Afterwards she feeds the goats and rides on the old tractor. At night she watches the stars from the porch.
Q: Who does Kiko visit?|her grandfather|her cousin|her teacher
Q: What wakes Kiko up?|the rooster|the alarm clock|the rain
Q: What does Kiko collect?|eggs|apples|milk
Q: What does she do after feeding the goats?|rides the tractor|goes swimming|bakes bread
Q: Where does she watch the stars?|from the porch|from the barn|from the car
P: The library in our town is a quiet and cosy place. There are shelves full of books about animals, space and magic. On Wednesdays the librarian reads a story to the little children. Last week she read about a dragon who was afraid of fire.
Q: What kind of place is the library?|quiet and cosy|loud and busy|cold and dark
Q: When does the librarian read a story?|on Wednesdays|on Saturdays|every night
Q: Who listens to the story?|the little children|the teachers|the farmers
Q: What was last week's story about?|a dragon afraid of fire|a boat in a storm|a talking cat
Q: Which topic is NOT on the shelves?|cooking|animals|space
P: Tariq wanted to build a treehouse. First he drew a plan on paper. Then he and his uncle collected wood and nails. It took them three weekends to finish. Now Tariq reads books up in the branches.
Q: What did Tariq want to build?|a treehouse|a boat|a robot
Q: What did he do first?|drew a plan|collected wood|painted the walls
Q: Who helped Tariq?|his uncle|his sister|his teacher
Q: How long did it take?|three weekends|three days|three years
Q: What does Tariq do in the treehouse now?|reads books|plays drums|cooks dinner
P: When the storm began, the wind blew so hard that the washing flew off the line. The dog hid under the table and the cat ran upstairs. Mom lit a candle because the lights went out. Soon the rain stopped and a rainbow appeared over the hill.
Q: What blew the washing off the line?|the wind|the dog|the children
Q: Where did the dog hide?|under the table|in the garden|behind the sofa
Q: Why did Mom light a candle?|the lights went out|it was a birthday|she was cooking
Q: What appeared after the rain stopped?|a rainbow|a bird|a plane
Q: Where was the rainbow?|over the hill|over the sea|over the school
P: Priya and her brother Sam made lemonade to sell. They squeezed ten lemons, added sugar and water, and set up a small table at the gate. By noon they had sold twelve cups and earned enough money to buy a new football.
Q: What did Priya and Sam sell?|lemonade|cookies|toys
Q: How many lemons did they squeeze?|ten|twelve|two
Q: Where was their table?|at the gate|in the park|at school
Q: How many cups did they sell by noon?|twelve|ten|twenty
Q: What did they buy with the money?|a new football|a new bike|a new book
P: Penguins live in the cold lands near the South Pole. They cannot fly, but they are excellent swimmers. A penguin father keeps the egg warm on his feet for many weeks. When the chick hatches, both parents bring it fish to eat.
Q: Where do penguins live?|near the South Pole|in the desert|in the jungle
Q: What can penguins NOT do?|fly|swim|walk
Q: Who keeps the egg warm?|the father|the mother|the chick
Q: Where does he keep the egg?|on his feet|in a nest of straw|under a rock
Q: What do the parents bring the chick?|fish|berries|seeds
P: Mr Lopez is a baker. He gets up at four o'clock every morning to make bread before the shop opens. He mixes the dough, shapes the loaves and puts them in a hot oven. By seven o'clock the whole street smells of fresh bread.
Q: What is Mr Lopez's job?|baker|doctor|farmer
Q: When does he get up?|at four o'clock|at seven o'clock|at noon
Q: What does he do with the dough?|shapes the loaves|feeds the ducks|paints it
Q: What does he put the loaves in?|a hot oven|a cold box|a bag
Q: What does the street smell of at seven?|fresh bread|flowers|rain
P: On the first day at her new school, Hana felt nervous. The teacher smiled and asked a girl named Ruby to show her around. Ruby introduced Hana to the class and shared her crayons at art time. By lunch, Hana had made her first friend.
Q: How did Hana feel at first?|nervous|angry|sleepy
Q: Who showed Hana around?|Ruby|the teacher|the principal
Q: What did Ruby share?|her crayons|her lunch|her bike
Q: When did the girls do art?|at art time|at the end of the day|before school
Q: What did Hana make by lunch?|her first friend|a clay pot|a paper plane
P: Bees live together in a hive. The queen bee lays all the eggs, while worker bees collect nectar from flowers and turn it into honey. When a worker finds a good flower patch, she does a little dance to tell the others where it is.
Q: Where do bees live?|in a hive|in a burrow|in a cave
Q: Who lays all the eggs?|the queen bee|the worker bees|the baby bees
Q: What do workers collect?|nectar|seeds|leaves
Q: What do they turn it into?|honey|sugar|milk
Q: How does a worker bee tell the others where the flowers are?|she dances|she sings|she buzzes loudly
P: Jamal saved his pocket money for six weeks. Each Saturday he put two coins into a jar. At last the jar was full and he took it to the shop. He bought a kite with a long red tail, and he flew it on the hill that afternoon.
Q: How long did Jamal save?|six weeks|two weeks|a year
Q: When did he put coins in the jar?|each Saturday|every day|each Monday
Q: What did he buy?|a kite|a bike|a drum
Q: What was special about the kite?|a long red tail|a loud horn|a bright light
Q: Where did he fly it?|on the hill|at the beach|in the kitchen
P: The old lighthouse stands on a rocky cliff above the sea. Every night its great lamp turns round and round to warn the ships about the rocks. The keeper climbs ninety steps to light it. In foggy weather, he also rings a loud bell.
Q: Where does the lighthouse stand?|on a rocky cliff|in a busy town|on a hill of sand
Q: What does the lamp warn the ships about?|the rocks|the whales|the storms
Q: How many steps does the keeper climb?|ninety|nineteen|nine
Q: What does he ring in foggy weather?|a loud bell|a tiny bell|a drum
Q: Who is the lighthouse for?|the ships|the planes|the cars
`];
const STORY=STORIES.map(blk=>{const out=[];let cur=null;blk.trim().split('\n').forEach(line=>{
  if(line.startsWith('P:')){cur={t:line.slice(2).trim(),q:[]};out.push(cur)}
  else if(line.startsWith('Q:')&&cur){const [q,a,...w]=line.slice(2).split('|').map(x=>x.trim());if(q&&a&&w.length>=2)cur.q.push([q,a,w.slice(0,2)])}});return out});
GEN.lread=function(lv,fixed){
  const L=STORY[lv];let pi,qi;
  if(fixed&&/^\d+\.\d+$/.test(fixed)){[pi,qi]=fixed.split('.').map(Number);pi%=L.length;qi%=L[pi].q.length}
  else{pi=rnd(L.length);qi=rnd(L[pi].q.length)}
  const P=L[pi],[q,ans,bad]=P.q[qi];
  return {key:`${pi}.${qi}`,say:[P.t,q],ptext:esc(q),
    stage:`<div class="story">${esc(P.t)}</div>`,
    choices:shuffle([ans,...bad]).map(x=>({html:esc(x),word:1,ok:x===ans}))};
};

/* ======================= Word Order: tap the words to build a sentence ======================= */
const SUBJ_ANIMAL=[['cat',['sleeps','runs','jumps','purrs','eats fish']],['dog',['barks','runs','jumps','digs','plays ball']],['bird',['flies','sings','sits in a tree']],['fish',['swims','hides','eats']],['frog',['jumps','sits on a log','swims']],['duck',['swims','quacks','walks']],['pig',['rolls in mud','eats','sleeps']],['horse',['runs','eats grass','jumps']],['cow',['eats grass','gives milk','walks']],['rabbit',['hops','eats a carrot','runs']],['lion',['roars','sleeps','runs']],['monkey',['climbs','eats a banana','jumps']],['bee',['buzzes','flies','makes honey']],['mouse',['runs','hides','eats cheese']],['owl',['flies','hoots','sits in a tree']]];
const ADJ=['big','little','happy','red','fast','brown','funny','soft'];
const PEOPLE=[['Mom',['cooks','reads','sings','smiles','drives']],['Dad',['cooks','reads','works','smiles','drives']],['Tom',['plays','runs','reads','jumps']],['Mia',['plays','sings','reads','paints']],['The boy',['plays','runs','reads','jumps']],['The girl',['plays','sings','reads','paints']],['The baby',['sleeps','smiles','laughs','cries']],['The teacher',['reads','sings','smiles','talks']]];
const PLACE=['in the park','at home','at school','in the garden','at the zoo','on the farm','at the beach','in the kitchen','in the pool'];
const TIME2=['today','every day','on Monday','after lunch','in the morning','at night','after school','on Saturday'];
const OBJ1=['a red ball','a big cake','a good book','a new hat','a funny song','a little house','a blue boat','a happy face'];
const VERB_OBJ=['likes','sees','has','wants','finds','loves'];
const cap=s=>s[0].toUpperCase()+s.slice(1);
function makeSentence(lv){
  const r=Math.random();
  if(lv===0){
    if(r<.4){const [a,vs]=pick(SUBJ_ANIMAL),v=pick(vs);return `The ${a} ${v}.`}
    if(r<.7)return `I ${pick(['see','like','have','want'])} ${pick(['a cat','a dog','a ball','a hat','a bus','a cake','a frog','a bed','a pig','a book'])}.`;
    if(r<.85)return `We can ${pick(['run','jump','play','sing','read','swim','hop','dance'])}.`;
    return `${pick(['Mom','Dad','Tom','Mia','Ben','Zoe'])} ${pick(['runs','jumps','sings','reads','plays','smiles'])}.`;
  }
  if(lv===1){
    if(r<.35){const [a,vs]=pick(SUBJ_ANIMAL),v=pick(vs);return `The ${pick(ADJ)} ${a} ${v}.`}
    if(r<.6){const [p,vs]=pick(PEOPLE);return `${p} ${pick(vs)} ${pick(PLACE)}.`}
    if(r<.8)return `${pick(['Mom','Dad','Tom','Mia','Ben','Zoe'])} ${pick(VERB_OBJ)} ${pick(OBJ1)}.`;
    return `We ${pick(['play','run','sing','read','swim','jump'])} ${pick(PLACE)}.`;
  }
  if(r<.35){const [a,vs]=pick(SUBJ_ANIMAL),v=pick(vs);return `The ${pick(ADJ)} ${a} ${v} ${pick(TIME2)}.`}
  if(r<.6){const [p,vs]=pick(PEOPLE);return `${p} ${pick(vs)} ${pick(PLACE)} ${pick(TIME2)}.`}
  if(r<.8)return `${pick(['Mom','Dad','Tom','Mia','Ben','Zoe'])} ${pick(VERB_OBJ)} ${pick(OBJ1)} ${pick(PLACE)}.`;
  return `${cap(pick(['after school','in the morning','on Saturday','after lunch']))} we ${pick(['play','run','sing','read','swim'])} ${pick(PLACE)}.`;
}
GEN.lorder=function(lv,fixed){
  const text=fixed&&/\s/.test(fixed)?fixed:makeSentence(lv);
  const words=text.split(' ');
  return {key:text,kind:'order',words,say:['Put the words in order.',text],ptext:'Put the words in order',
    stage:'',
    tiles:shuffle(words.map((w,i)=>({w,i})))};
};

/* ======================= Coins ======================= */
const COIN={p:{v:1,r:20,f:'#C9824B',s:'#8A5226',n:'penny'},n:{v:5,r:23,f:'#C5CCD9',s:'#7C879E',n:'nickel'},d:{v:10,r:18,f:'#D9DEE8',s:'#7C879E',n:'dime'},q:{v:25,r:27,f:'#CDD3E0',s:'#7C879E',n:'quarter'}};
const coinSVG=k=>{const c=COIN[k];return `<svg viewBox="0 0 60 60" class="coin" aria-hidden="true"><circle cx="30" cy="30" r="${c.r}" fill="${c.f}" stroke="${c.s}" stroke-width="3"/><circle cx="30" cy="30" r="${c.r-4}" fill="none" stroke="${c.s}" stroke-width="1.5" opacity=".6"/><text x="30" y="36" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="${c.v>=10?16:18}" fill="#1B2A55">${c.v}¢</text></svg>`};
const coinRow=cs=>`<div class="coinrow">${cs.map(coinSVG).join('')}</div>`;
const valOf=cs=>cs.reduce((a,k)=>a+COIN[k].v,0);
function randCoins(lv){
  const types=lv===0?['p','n','d']:['p','n','d','q'],max=lv===0?30:lv===1?60:100,out=[];
  const n=2+rnd(lv===0?4:6);
  for(let i=0;i<n;i++){const k=pick(types);if(valOf(out)+COIN[k].v<=max)out.push(k)}
  if(out.length<2)out.push('p','d');
  const order={q:0,d:1,n:2,p:3};return out.sort((a,b)=>order[a]-order[b]);
}
GEN.tmoney=function(lv,fixed){
  let mode='s',cs,target;
  if(fixed){const p=fixed.split(':');mode=p[0];if(mode==='s')cs=p[1].split('');else target=+p[1]}
  else{mode=pick(lv===0?['s','s','w']:['s','w','m']);}
  if(mode==='s'){cs=cs||randCoins(lv);const t=valOf(cs),vals=uniqueNear(t,lv===0?3:4,1,Math.max(t+6,20),lv===0?4:6);
    return {key:'s:'+cs.join(''),say:['How much money is this?'],ptext:'How much money?',stage:`<div class="mascot">${coinRow(cs)}</div>`,
      choices:vals.map(v=>({html:v+'¢',word:1,ok:v===t}))};}
  if(mode==='w'){
    const opts=lv===0?[10,15,20,25,30,35,40]:lv===1?[15,20,25,30,35,40,45,50]:[30,35,40,45,50,55,60,65,70,75,80,90,100];
    target=target||pick(opts);
    const good=[],tries=[];
    const mk=()=>{let c=randCoins(lv),g=0;while(valOf(c)!==target&&g++<80)c=randCoins(lv);return c};
    let ans=mk();if(valOf(ans)!==target){ans=target%5===0&&lv>0?[...Array(Math.floor(target/10)).fill('d'),...(target%10?['n']:[])]:[...Array(Math.floor(target/10)).fill('d'),...Array(target%10).fill('p')]}
    const wrongs=[];let g=0;while(wrongs.length<(lv===0?2:3)&&g++<200){const c=randCoins(lv),v=valOf(c);if(v!==target&&!wrongs.some(w=>valOf(w)===v)&&Math.abs(v-target)<=Math.max(10,target/3))wrongs.push(c)}
    const sets=shuffle([ans,...wrongs]);
    return {key:'w:'+target,fp:'w:'+target+':'+ans.join(''),say:[`Which coins make ${numWords(target)} cents?`],ptext:`Which coins make <b>${target}¢</b>?`,stage:`<div class="digital mascot">${target}¢</div>`,
      choices:sets.map(c=>({html:`<div class="coinrow sm">${c.map(coinSVG).join('')}</div>`,grp:1,ok:c===ans}))};}
  let a,b,more=Math.random()<.5;
  if(fixed&&mode==='m'){const [x,y]=fixed.slice(2).split('v');a=x.split('');b=y.split('')}
  else{a=randCoins(lv);b=randCoins(lv);let g=0;while((valOf(b)===valOf(a)||Math.abs(valOf(a)-valOf(b))<5)&&g++<80)b=randCoins(lv)}
  const best=more?(valOf(a)>valOf(b)?a:b):(valOf(a)<valOf(b)?a:b);
  return {key:'m:'+a.join('')+'v'+b.join(''),say:[`Which has ${more?'more':'less'} money?`],ptext:`Which has ${more?'more':'less'} money?`,stage:'',
    choices:[a,b].map(c=>({html:`<div class="coinrow sm">${c.map(coinSVG).join('')}</div>`,grp:1,ok:c===best}))};
};

/* ======================= Time later ======================= */
const hh12=h=>((h-1)%12+12)%12+1;
const addMin=(h,m,d)=>{const t=(((h%12)*60+m+d)%720+720)%720,hr=Math.floor(t/60);return [hr===0?12:hr,t%60]};
GEN.tafter=function(lv,fixed){
  let h,m,d,ago=false;
  if(fixed){const mm=/^(\d+):(\d+)([+-])(\d+)$/.exec(fixed);h=+mm[1];m=+mm[2];ago=mm[3]==='-';d=+mm[4]}
  else{
    h=1+rnd(12);ago=Math.random()<.4;
    if(lv===0){m=0;d=pick([60,120,180,240])}
    else if(lv===1){m=pick([0,30]);d=pick([30,60,60,120,180])}
    else{m=pick([0,15,30,45]);d=pick([15,30,45,60,90,120])}
  }
  const [rh,rm]=addMin(h,m,ago?-d:d),dtxt=d%60===0?`${NUMW[d/60]} hour${d===60?'':'s'}`:d===90?'one hour and thirty minutes':`${numWords(d)} minutes`;
  const used=new Set(),key=x=>x[0]+':'+x[1],opts=[[rh,rm]];used.add(key([rh,rm]));
  const cand=[[hh12(rh+1),rm],[hh12(rh-1),rm],[rh,rm===0?30:0],[hh12(rh+2),rm],[rh,(rm+15)%60],[hh12(h),m]];
  shuffle(cand).forEach(c=>{if(opts.length<(lv===0?3:4)&&!used.has(key(c))){used.add(key(c));opts.push(c)}});
  return {key:`${h}:${m}${ago?'-':'+'}${d}`,say:[`It is ${timeWords(h,m)}.`,ago?`What time was it ${dtxt} ago?`:`What time will it be in ${dtxt}?`],ptext:`It is <b>${timeStr(h,m)}</b>. ${ago?'What time was it '+esc(dtxt)+' ago?':'What time in '+esc(dtxt)+'?'}`,
    stage:`<div class="clockbig mascot">${clockSVG(h,m)}</div>`,
    choices:shuffle(opts).map(t=>({html:timeStr(t[0],t[1]),word:1,ok:t[0]===rh&&t[1]===rm}))};
};

/* ======================= Fractions ======================= */
const FNAME={2:['half','halves'],3:['third','thirds'],4:['quarter','quarters'],5:['fifth','fifths'],6:['sixth','sixths'],8:['eighth','eighths'],10:['tenth','tenths']};
const fracWords=(n,d)=>{const f=FNAME[d];return `${NUMW[n]} ${n===1?f[0]:f[1]}`};
const fracHTML=(n,d)=>`<span class="fr"><b>${n}</b><i></i><b>${d}</b></span>`;
function pieSVG(n,d,shape,sm){
  const col='#FF6FB1',off='#FFFFFF',st='#1B2A55';
  if(shape==='bar'){const w=100/d;return `<svg viewBox="0 0 104 44" class="art fig" aria-hidden="true">${Array.from({length:d},(_,i)=>`<rect x="${2+i*w}" y="2" width="${w}" height="40" fill="${i<n?col:off}" stroke="${st}" stroke-width="2.5"/>`).join('')}</svg>`}
  const cx=50,cy=50,r=44;let s='';
  for(let i=0;i<d;i++){const a0=-Math.PI/2+i*2*Math.PI/d,a1=-Math.PI/2+(i+1)*2*Math.PI/d;
    const x0=cx+r*Math.cos(a0),y0=cy+r*Math.sin(a0),x1=cx+r*Math.cos(a1),y1=cy+r*Math.sin(a1);
    s+=d===1?'':`<path d="M${cx} ${cy}L${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${2*Math.PI/d>Math.PI?1:0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}Z" fill="${i<n?col:off}" stroke="${st}" stroke-width="2.5" stroke-linejoin="round"/>`}
  return `<svg viewBox="0 0 100 100" class="art fig" aria-hidden="true">${s}</svg>`;
}
const FD=[[2,3,4,5],[2,3,4,5,6,8],[2,3,4,5,6,8,10]];
GEN.nfrac=function(lv,fixed){
  let mode,n,d,shape,x;
  if(fixed){const p=fixed.split(':');mode=p[0];if(mode==='o'){d=+p[1];x=+p[2]}else if(mode==='c'){n=+p[1];d=+p[2]}else{n=+p[1];d=+p[2];shape=p[3]}}
  else{mode=pick(lv===0?['f','p','o','f']:lv===1?['f','p','o','f','c']:['f','p','o','c','c']);
    d=pick(FD[lv]);n=1+rnd(d-1);shape=pick(['pie','bar']);
    if(mode==='o'){d=pick(lv===0?[2,2,4]:[2,3,4,5]);x=d*(1+rnd(lv===0?5:6))}
  }
  const ds=FD[lv],nch=lv===0?3:4;
  if(mode==='f'){
    const ch=new Set([n+'/'+d]);let g=0;while(ch.size<nch&&g++<60){const dd=pick(ds),nn=1+rnd(dd-1);if(nn/dd!==n/d)ch.add(nn+'/'+dd)}
    return {key:`f:${n}:${d}:${shape}`,say:['What fraction is coloured in?'],ptext:'What fraction is coloured in?',stage:`<div class="fig-big mascot">${pieSVG(n,d,shape)}</div>`,
      choices:shuffle([...ch]).map(s=>{const [a,b]=s.split('/').map(Number);return {html:fracHTML(a,b),word:1,ok:a===n&&b===d}})};}
  if(mode==='p'){
    const ch=[[n,d,pieSVG(n,d,shape)]],seen=new Set([n+'/'+d]);let g=0;
    while(ch.length<nch&&g++<80){const dd=pick(ds),nn=1+rnd(dd-1);if(!seen.has(nn+'/'+dd)&&nn/dd!==n/d){seen.add(nn+'/'+dd);ch.push([nn,dd,pieSVG(nn,dd,shape)])}}
    return {key:`p:${n}:${d}:${shape}`,say:[`Which picture shows ${fracWords(n,d)}?`],ptext:`Which picture shows ${fracHTML(n,d)}?`,stage:`<div class="digital mascot">${fracHTML(n,d)}</div>`,
      choices:shuffle(ch).map(c=>({html:c[2],emoji:1,ok:c[0]===n&&c[1]===d}))};}
  if(mode==='o'){
    const ans=x/d,vals=uniqueNear(ans,nch,1,40,3),nm=d===2?'half':d===4?'quarter':d===3?'third':'fifth';
    return {key:`o:${d}:${x}`,say:[`What is one ${nm} of ${numWords(x)}?`],ptext:`One ${nm} of <b>${x}</b>`,stage:`<div class="eq"><span>${fracHTML(1,d)}</span><span>of</span><span>${x}</span><span>=</span><span class="q">?</span></div>`,
      choices:vals.map(v=>({html:v,ok:v===ans}))};}
  /* compare: which is bigger */
  const pairs=[];for(const a of ds)for(const b of ds)if(a<b)pairs.push([a,b]);
  let A,B;if(fixed){A=n;B=d}else{const p=pick(pairs);A=p[0];B=p[1]}
  const sel=1/A>1/B?A:B;
  return {key:`c:${A}:${B}`,fp:`c:${A}:${B}`,say:['Which is bigger?',`One ${(FNAME[A]||[A])[0]}, or one ${(FNAME[B]||[B])[0]}?`],ptext:`Which is bigger, ${fracHTML(1,A)} or ${fracHTML(1,B)}?`,
    stage:`<div class="fig-big mascot" style="display:flex;gap:16px;justify-content:center">${pieSVG(1,A,'bar')}${pieSVG(1,B,'bar')}</div>`,
    choices:shuffle([A,B]).map(q=>({html:fracHTML(1,q),word:1,ok:q===sel}))};
};

/* ======================= menu entries ======================= */
Object.assign(ACT_NAME,{lread:'Story Time',lorder:'Word Order',tmoney:'Count the Coins',tafter:'What Time Later?',nfrac:'Fractions',ndiv:'Division'});
const addItems=(menu,items)=>items.forEach(it=>{if(!MENUS[menu].items.some(x=>x.id===it.id))MENUS[menu].items.push(it)});
addItems('letters',[{id:'lread',c:4,glyph:'📖',gate:null},{id:'lorder',c:1,glyph:'the cat sat',gate:null}]);
addItems('numbers',[{id:'nfrac',c:2,glyph:'½',gate:null}]);
addItems('multiply',[{id:'ndiv',c:4,glyph:'12 ÷ 3',gate:null}]);
addItems('time',[{id:'tafter',c:0,glyph:'🕒 +2h',gate:null},{id:'tmoney',c:3,glyph:'25¢',gate:null}]);
MENU_LINE.letters="Let's visit the letter garden!";

/* ======================= fingerprints for the no-repeat draw ======================= */
const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(36)};
Object.keys(GEN).forEach(id=>{
  const g=GEN[id];if(g.__fp)return;
  const w=function(lv,fixed){
    const q=g(lv,fixed);
    if(q&&q.key!=null){
      const say=(q.say||[]).map(x=>typeof x==='string'?x:'~'+x.sound).join(' ');
      const ok=q.word?q.word:(q.words?q.words.join(' '):(q.choices||[]).filter(c=>c.ok).map(c=>c.html).join('~'));
      q.fp=hash(String(q.fp!=null?q.fp:'')+'|'+q.key+'|'+(q.kind==='trace'?'':say)+'|'+ok);
    }
    return q;
  };
  w.__fp=true;GEN[id]=w;
});
})();
