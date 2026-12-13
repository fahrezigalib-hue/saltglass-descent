'use strict';
/* Saltglass Descent — an original roguelike deckbuilder.
   You are the last cartographer of a drowned archipelago. Chart nine
   salt-glass isles, build a deck of sails and storm, and silence the
   Bellkeeper who rings ships onto the reef. Death ends the run. */
const $ = s => document.querySelector(s);
const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
function hashSeed(str){let h=2166136261;for(const c of String(str)){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0}
function mulberry(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* ---------------- card pool ----------------
   Fields: dmg hits block draw energy brine(venom) weak vuln str heal aoe exhaust self */
const CARDS={
 strike:{name:'Harpoon Cast',cost:1,type:'attack',icon:'⚓',dmg:7,text:'Deal 7 damage.',up:{dmg:10},upText:'Deal 10 damage.'},
 guard:{name:'Hull Brace',cost:1,type:'skill',icon:'⛵',block:8,text:'Gain 8 Block.',up:{block:12},upText:'Gain 12 Block.'},
 gust:{name:'Crosswind',cost:0,type:'skill',icon:'≋',draw:2,text:'Draw 2 cards.',up:{draw:3},upText:'Draw 3 cards.'},
 brine:{name:'Brine Flask',cost:1,type:'attack',icon:'🧪',dmg:3,brine:4,text:'Deal 3 damage. Apply 4 Brine.',up:{dmg:5,brine:6},upText:'Deal 5. Apply 6 Brine.'},
 cleave:{name:'Reefbreaker',cost:2,type:'attack',icon:'🪨',dmg:9,aoe:1,text:'Deal 9 damage to ALL enemies.',up:{dmg:13},upText:'Deal 13 to ALL.'},
 net:{name:'Kelp Net',cost:1,type:'skill',icon:'🕸',weak:2,vuln:1,text:'Apply 2 Weak and 1 Exposed.',up:{weak:3,vuln:2},upText:'3 Weak, 2 Exposed.'},
 surge:{name:'Storm Surge',cost:2,type:'attack',icon:'🌊',dmg:6,hits:2,text:'Deal 6 damage twice.',up:{dmg:8},upText:'Deal 8 twice.'},
 chart:{name:'Chart the Deep',cost:1,type:'skill',icon:'🗺',draw:2,block:5,text:'Draw 2. Gain 5 Block.',up:{draw:3,block:7},upText:'Draw 3. Gain 7 Block.'},
 lantern:{name:'Storm Lantern',cost:1,type:'power',icon:'🏮',str:2,text:'Gain 2 Strength.',up:{str:3},upText:'Gain 3 Strength.'},
 anchor:{name:'Drop Anchor',cost:2,type:'skill',icon:'⚓',block:16,text:'Gain 16 Block.',up:{block:22},upText:'Gain 22 Block.'},
 squall:{name:'Squall Knives',cost:1,type:'attack',icon:'🗡',dmg:4,hits:3,text:'Deal 4 damage 3 times.',up:{dmg:5},upText:'Deal 5, 3 times.'},
 riptide:{name:'Riptide',cost:1,type:'attack',icon:'🌀',dmg:9,draw:1,text:'Deal 9 damage. Draw 1.',up:{dmg:12,draw:2},upText:'Deal 12. Draw 2.'},
 saltveil:{name:'Salt Veil',cost:1,type:'skill',icon:'✦',block:7,weak:1,aoe:1,text:'Gain 7 Block. ALL enemies 1 Weak.',up:{block:10,weak:2},upText:'10 Block. ALL 2 Weak.'},
 bell:{name:'Cracked Bell',cost:2,type:'attack',icon:'🔔',dmg:12,vuln:2,text:'Deal 12. Apply 2 Exposed.',up:{dmg:16,vuln:3},upText:'Deal 16. 3 Exposed.'},
 tidepool:{name:'Tidepool Tonic',cost:1,type:'skill',icon:'🍵',heal:6,exhaust:1,text:'Heal 6 HP. Exhaust.',up:{heal:10},upText:'Heal 10. Exhaust.'},
 gale:{name:'Second Gale',cost:0,type:'skill',icon:'💨',energy:2,exhaust:1,text:'Gain 2 Energy. Exhaust.',up:{energy:3},upText:'Gain 3 Energy. Exhaust.'},
 maelstrom:{name:'Maelstrom',cost:3,type:'attack',icon:'🌪',dmg:11,aoe:1,brine:3,text:'ALL enemies: 11 damage, 3 Brine.',up:{dmg:15,brine:4},upText:'ALL: 15 damage, 4 Brine.'},
 keel:{name:'Iron Keel',cost:1,type:'power',icon:'🛡',block:6,str:1,text:'Gain 6 Block and 1 Strength.',up:{block:9,str:2},upText:'9 Block, 2 Strength.'},
 lure:{name:'Angler Lure',cost:1,type:'attack',icon:'🎣',dmg:5,vuln:2,text:'Deal 5. Apply 2 Exposed.',up:{dmg:8,vuln:3},upText:'Deal 8. 3 Exposed.'},
 fog:{name:'Fogbank',cost:2,type:'skill',icon:'🌫',block:12,draw:2,text:'Gain 12 Block. Draw 2.',up:{block:16,draw:3},upText:'16 Block. Draw 3.'},
 harpoon2:{name:'Twin Harpoons',cost:2,type:'attack',icon:'🎯',dmg:8,hits:2,self:2,text:'Deal 8 twice. Lose 2 HP.',up:{dmg:11},upText:'Deal 11 twice. Lose 2 HP.'},
 blessing:{name:'Tide Blessing',cost:2,type:'power',icon:'🌙',heal:4,str:2,exhaust:1,text:'Heal 4. Gain 2 Strength. Exhaust.',up:{heal:7,str:3},upText:'Heal 7. 3 Strength. Exhaust.'},
 shatter:{name:'Shatterglass',cost:1,type:'attack',icon:'💎',dmg:6,brine:2,draw:1,text:'Deal 6. 2 Brine. Draw 1.',up:{dmg:9,brine:3},upText:'Deal 9. 3 Brine. Draw 1.'},
 bulwark:{name:'Glass Bulwark',cost:3,type:'skill',icon:'🧊',block:24,text:'Gain 24 Block.',up:{block:32},upText:'Gain 32 Block.'},
};
const POOL=Object.keys(CARDS).filter(id=>!['strike','guard'].includes(id));
const RELICS={
 compass:{name:'Brass Compass',icon:'🧭',text:'Draw 1 extra card on turn 1.'},
 heart:{name:'Salt Heart',icon:'🤍',text:'+12 Max HP, heal 12.'},
 lanternR:{name:'Everlit Lantern',icon:'🏮',text:'+1 Energy on turn 1.'},
 knife:{name:'Coral Knife',icon:'🪸',text:'Your first attack each combat deals +4.'},
 boots:{name:'Tide Boots',icon:'🥾',text:'Keep half your Block each turn.'},
 bellR:{name:'Mute Bell',icon:'🔕',text:'Enemies start with 1 Weak.'},
 purse:{name:'Wreck Purse',icon:'👛',text:'Gain 25% more gold.'},
 chartR:{name:'Living Chart',icon:'🗺',text:'Heal 4 HP after each combat.'},
};
const POTIONS={
 tonic:{name:'Tonic',icon:'🧴',text:'Heal 14 HP.'},
 spark:{name:'Spark Draught',icon:'⚡',text:'Gain 2 Energy.'},
 aegis:{name:'Aegis Salts',icon:'🧂',text:'Gain 14 Block.'},
 venom:{name:'Venom Vial',icon:'☠',text:'Apply 6 Brine to ALL.'},
};
const FOES={
 crab:{name:'Lantern Crab',art:'crab',hp:[30,38],moves:[['atk',8],['def',8],['atk',11]]},
 eel:{name:'Glass Eel',art:'eel',hp:[26,34],moves:[['atk',6],['atk',6],['buff',2]]},
 moth:{name:'Sail Moth',art:'moth',hp:[24,30],moves:[['debuff',1],['atk',9],['atk',7]]},
 urchin:{name:'Bell Urchin',art:'urchin',hp:[36,44],moves:[['def',12],['atk',10],['venom',3]]},
 heron:{name:'Drowned Heron',art:'heron',hp:[32,40],moves:[['atk',12],['debuff',1],['atk',8]]},
 keeper:{name:'Wick Keeper',art:'keeper',hp:[44,52],moves:[['buff',2],['atk',11],['def',10],['atk',14]]},
 levi:{name:'Reef Leviathan',art:'levi',hp:[58,66],moves:[['atk',14],['def',14],['atk',9],['venom',4]]},
 boss:{name:'The Bellkeeper',art:'boss',hp:[118,118],moves:[['atk',13],['debuff',1],['atk',9],['buff',2],['atk',18],['def',16]]},
};

/* ---------------- state ---------------- */
const params=new URLSearchParams(location.search);
const SHOT=params.get('shot');
let uid=1;
let S=null;
function newRun(seed){
  const rng=mulberry(hashSeed(seed));
  S={seed:String(seed),rng,screen:'map',hp:74,maxhp:74,gold:90,floor:0,
     deck:[...Array(5)].map(()=>mk('strike')).concat([...Array(4)].map(()=>mk('guard')),[mk('gust'),mk('brine')]),
     relics:[],potions:['tonic'],pos:{r:-1,i:0},map:genMap(rng),log:[],muted:false,
     combat:null,reward:null,shop:null,event:null,selected:null,over:null,started:Date.now()};
  log('The tide pulls your chart-boat toward the first isle.');
  return S;
}
function mk(id,up){return{uid:uid++,id,up:!!up}}
function pick(a){return a[Math.floor(S.rng()*a.length)]}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(S.rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function log(t){S.log.push(t);if(S.log.length>6)S.log.shift()}
function genMap(rng){
  const counts=[2,3,3,4,3,4,3,2,1],rows=[];
  const bag=['combat','combat','combat','event','shop','rest','elite','combat','event'];
  counts.forEach((n,r)=>{
    const row=[];
    for(let i=0;i<n;i++){
      let type='combat';
      if(r===8)type='boss';
      else if(r===7)type=i===0?'rest':'shop';
      else if(r===3)type=['shop','event','combat','rest'][i%4];
      else if(r>0)type=bag[Math.floor(rng()*bag.length)];
      if(r===6&&i===0)type='elite';
      row.push({type,r,i,x:n===1?50:(12+76*(i/(n-1))),y:92-r*10.5,edges:[]});
    }
    rows.push(row);
  });
  for(let r=0;r<8;r++)for(const node of rows[r]){
    const next=rows[r+1];
    const sorted=[...next].sort((a,b)=>Math.abs(a.x-node.x)-Math.abs(b.x-node.x));
    node.edges=[sorted[0].i];
    if(sorted[1]&&rng()<0.55)node.edges.push(sorted[1].i);
  }
  return rows;
}
function availNodes(){
  if(S.pos.r<0)return S.map[0];
  const cur=S.map[S.pos.r][S.pos.i];
  return cur.edges.map(i=>S.map[S.pos.r+1][i]);
}

/* ---------------- sound (synthesized, after gesture) ---------------- */
let AC=null;
function beep(f,d=0.12,type='sine',g=0.06){
  if(SHOT||S?.muted)return;
  try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();
    const o=AC.createOscillator(),gn=AC.createGain();
    o.type=type;o.frequency.value=f;gn.gain.setValueAtTime(g,AC.currentTime);
    gn.gain.exponentialRampToValueAtTime(0.0001,AC.currentTime+d);
    o.connect(gn).connect(AC.destination);o.start();o.stop(AC.currentTime+d);
  }catch(e){}
}
const sfx={play:()=>beep(520,.09,'triangle'),hit:()=>beep(140,.16,'sawtooth',.07),
  block:()=>beep(300,.12,'square',.04),coin:()=>{beep(880,.08);setTimeout(()=>beep(1320,.12),70)},
  hurt:()=>beep(95,.22,'sawtooth',.08),win:()=>[523,659,784].forEach((f,i)=>setTimeout(()=>beep(f,.22,'triangle'),i*130))};

/* ---------------- enemy art (inline SVG) ---------------- */
function foeArt(kind,big){
  const c={crab:'#e86a4e',eel:'#57c7b4',moth:'#c9a7e8',urchin:'#8b6fd8',heron:'#9fd0e8',keeper:'#f2b84b',levi:'#3f9db8',boss:'#d6456a'}[kind]||'#ccc';
  const eye='<circle cx="88" cy="62" r="6" fill="#10222b"/><circle cx="112" cy="62" r="6" fill="#10222b"/>';
  let body='';
  if(kind==='crab')body=`<ellipse cx="100" cy="92" rx="52" ry="36" fill="${c}"/><circle cx="38" cy="66" r="22" fill="${c}"/><circle cx="162" cy="66" r="22" fill="${c}"/><path d="M55 122 L30 148 M80 128 L66 152 M145 122 L170 148 M120 128 L134 152" stroke="${c}" stroke-width="9" stroke-linecap="round"/>${eye}<path d="M82 84 Q100 96 118 84" stroke="#10222b" stroke-width="5" fill="none"/>`;
  else if(kind==='eel')body=`<path d="M20 118 Q60 58 100 104 T182 66" stroke="${c}" stroke-width="30" fill="none" stroke-linecap="round"/><path d="M20 118 Q60 58 100 104 T182 66" stroke="#dff6ec" stroke-width="7" fill="none" stroke-linecap="round" opacity=".7"/><circle cx="176" cy="62" r="7" fill="#10222b"/><path d="M186 74 L198 66 L188 84Z" fill="#f4e3bb"/>`;
  else if(kind==='moth')body=`<ellipse cx="52" cy="72" rx="46" ry="28" fill="${c}" transform="rotate(-24 52 72)"/><ellipse cx="148" cy="72" rx="46" ry="28" fill="${c}" transform="rotate(24 148 72)"/><ellipse cx="100" cy="96" rx="17" ry="42" fill="#5b4470"/>${eye}<path d="M92 52 Q76 24 58 20 M108 52 Q124 24 142 20" stroke="#5b4470" stroke-width="5" fill="none"/>`;
  else if(kind==='urchin')body=`<g stroke="${c}" stroke-width="7" stroke-linecap="round">${Array.from({length:12},(_,i)=>{const a=i/12*Math.PI*2;return`<line x1="${100+Math.cos(a)*30}" y1="${92+Math.sin(a)*30}" x2="${100+Math.cos(a)*66}" y2="${92+Math.sin(a)*66}"/>`}).join('')}</g><circle cx="100" cy="92" r="38" fill="#4a3570"/>${eye.replaceAll('62','86')}`;
  else if(kind==='heron')body=`<ellipse cx="96" cy="104" rx="46" ry="30" fill="${c}"/><path d="M126 92 Q150 52 138 30" stroke="${c}" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M138 30 L178 42 L140 48Z" fill="#f2b84b"/><circle cx="140" cy="34" r="5" fill="#10222b"/><path d="M84 130 L80 156 M112 130 L118 156" stroke="#f2b84b" stroke-width="6"/>`;
  else if(kind==='levi')body=`<path d="M14 128 Q54 62 104 96 Q150 126 186 72" stroke="${c}" stroke-width="38" fill="none" stroke-linecap="round"/><path d="M60 78 L76 42 L94 74 M118 92 L140 56 L152 94" fill="#bfe8dd"/><circle cx="180" cy="66" r="7" fill="#10222b"/><path d="M188 82 L200 74 L192 94Z" fill="#fff"/>`;
  else body=`<path d="M100 14 Q146 44 150 108 L162 132 L38 132 L50 108 Q54 44 100 14Z" fill="${c}"/><rect x="88" y="4" width="24" height="18" rx="6" fill="#8a6428"/><circle cx="100" cy="142" r="15" fill="#f2b84b"/>${eye}<path d="M76 92 Q100 106 124 92" stroke="#10222b" stroke-width="6" fill="none"/><path d="M58 60 Q100 40 142 60" stroke="#f4e3bb" stroke-width="6" fill="none" opacity=".8"/>`;
  return `<svg viewBox="0 0 200 165" width="${big?230:190}" aria-hidden="true">${body}</svg>`;
}

/* ---------------- combat ---------------- */
function startCombat(kind){
  const floor=S.floor;
  let kinds=[];
  if(kind==='boss')kinds=['boss'];
  else if(kind==='elite')kinds=[pick(['keeper','levi'])];
  else{const pool=floor<2?['crab','eel','moth']:floor<5?['crab','eel','moth','urchin','heron']:['urchin','heron','keeper','eel'];
    kinds=[pick(pool)];if(S.rng()<0.55)kinds.push(pick(pool));}
  const enemies=kinds.map((k,i)=>{
    const f=FOES[k],hp=Math.round(f.hp[0]+S.rng()*(f.hp[1]-f.hp[0])+floor*2.2);
    return{key:k,name:f.name,art:f.art,hp,maxhp:hp,block:0,str:0,weak:S.relics.includes('bellR')?1:0,
      vuln:0,brine:0,moveIdx:Math.floor(S.rng()*f.moves.length),uid:uid++};
  });
  S.combat={kind,enemies,draw:shuffle(S.deck.map(c=>({...c}))),hand:[],discard:[],exhaust:[],
    energy:3,block:0,str:0,weak:0,vuln:0,brine:0,turn:0,firstAtk:true,busy:false};
  S.screen='combat';S.selected=null;
  beginTurn(true);
  log(kind==='boss'?'The Bellkeeper tolls once. The reef listens.':enemies.map(e=>e.name).join(' and ')+' rise from the foam!');
}
function intentOf(e){
  const [kind,val]=FOES[e.key].moves[e.moveIdx%FOES[e.key].moves.length];
  if(kind==='atk'){let d=val+e.str;if(e.weak>0)d=Math.floor(d*0.75);return{kind,val:d,label:`⚔ Attacks ${d}`}}
  if(kind==='def')return{kind,val,label:`🛡 Guards ${val}`};
  if(kind==='buff')return{kind,val,label:`✦ Gathers +${val} Str`};
  if(kind==='debuff')return{kind,val,label:'🌫 Weakens you'};
  return{kind,val,label:`☠ Brine ${val}`};
}
function drawCards(n){
  const C=S.combat;
  for(let i=0;i<n;i++){
    if(!C.draw.length){C.draw=shuffle(C.discard);C.discard=[]}
    if(!C.draw.length||C.hand.length>=10)return;
    C.hand.push(C.draw.pop());
  }
}
function beginTurn(first){
  const C=S.combat;C.turn++;
  C.energy=3+((first&&S.relics.includes('lanternR'))?1:0);
  if(!first&&S.relics.includes('boots'))C.block=Math.floor(C.block/2);else if(!first)C.block=0;
  drawCards(5+((first&&S.relics.includes('compass'))?1:0));
}
function cardDef(c){const d=CARDS[c.id];return c.up?{...d,...d.up,text:d.upText}:d}
function needsTarget(d){return (d.dmg||d.brine||d.weak||d.vuln)&&!d.aoe}
function tryPlay(c){
  const C=S.combat;if(!C||C.busy)return;
  const d=cardDef(c);
  if(d.cost>C.energy){log('Not enough Energy for '+d.name+'.');render();return}
  const alive=C.enemies.filter(e=>e.hp>0);
  if(needsTarget(d)&&alive.length>1){S.selected=S.selected===c.uid?null:c.uid;beep(660,.07,'triangle');render();return}
  playCard(c,alive[0]);
}
function damageEnemy(e,raw,src){
  const C=S.combat;let d=raw;
  if(src==='card'){d+=C.str;if(C.weak>0)d=Math.floor(d*0.75);
    if(C.firstAtk&&S.relics.includes('knife')){d+=4;C.firstAtk=false}}
  if(e.vuln>0)d=Math.floor(d*1.5);
  const blocked=Math.min(e.block,d);e.block-=blocked;d-=blocked;
  e.hp-=d;floater(e.uid,d>0?'-'+d:'Blocked',d>0?'hurt':'block');sfx.hit();
  const el=document.querySelector(`[data-foe="${e.uid}"]`);if(el)el.classList.add('hit');
  if(e.hp<=0)log(e.name+' shatters into salt foam.');
}
function hurtPlayer(raw){
  const C=S.combat;let d=raw;
  if(C.vuln>0)d=Math.floor(d*1.5);
  const blocked=Math.min(C.block,d);C.block-=blocked;d-=blocked;
  S.hp-=d;floater('hero',d>0?'-'+d:'Blocked',d>0?'hurt':'block');
  if(d>0)sfx.hurt();else sfx.block();
}
function playCard(c,target){
  const C=S.combat,d=cardDef(c);
  C.energy-=d.cost;C.hand=C.hand.filter(x=>x.uid!==c.uid);S.selected=null;sfx.play();
  const targets=d.aoe?C.enemies.filter(e=>e.hp>0):(target?[target]:[]);
  if(d.self)S.hp-=d.self;
  if(d.block){C.block+=d.block;floater('hero','+'+d.block+' 🛡','block');sfx.block()}
  if(d.str){C.str+=d.str;log('Strength +'+d.str+'.')}
  if(d.heal){S.hp=Math.min(S.maxhp,S.hp+d.heal);floater('hero','+'+d.heal+' HP','heal')}
  if(d.energy)C.energy+=d.energy;
  for(const e of targets){
    if(d.brine)e.brine+=d.brine;
    if(d.weak)e.weak+=d.weak;
    if(d.vuln)e.vuln+=d.vuln;
    if(d.dmg)for(let h=0;h<(d.hits||1);h++)if(e.hp>0)damageEnemy(e,d.dmg,'card');
  }
  if(d.draw)drawCards(d.draw);
  (d.exhaust||d.type==='power'?C.exhaust:C.discard).push(c);
  log('Played '+d.name+'.');
  afterAction();
}
function afterAction(){
  const C=S.combat;
  if(S.hp<=0)return gameOver(false);
  if(C.enemies.every(e=>e.hp<=0))return winCombat();
  render();
}
function endTurn(){
  const C=S.combat;if(!C||C.busy)return;C.busy=true;S.selected=null;
  C.discard.push(...C.hand);C.hand=[];render();
  setTimeout(()=>{
    for(const e of C.enemies){
      if(e.hp<=0)continue;
      if(e.brine>0){e.hp-=e.brine;floater(e.uid,'☠ -'+e.brine,'hurt');e.brine=Math.max(0,e.brine-1);
        if(e.hp<=0){log(e.name+' dissolves in brine.');continue}}
      const it=intentOf(e);e.moveIdx++;
      if(it.kind==='atk')hurtPlayer(it.val);
      else if(it.kind==='def')e.block+=it.val;
      else if(it.kind==='buff')e.str+=it.val;
      else if(it.kind==='debuff'){C.weak+=1;C.vuln+=1;log(e.name+' fogs your aim: Weak + Exposed.')}
      else if(it.kind==='venom'){C.brine+=it.val;log(e.name+' coats you in brine.')}
      if(e.weak>0)e.weak--;if(e.vuln>0)e.vuln--;
      if(S.hp<=0){C.busy=false;return gameOver(false)}
    }
    if(C.enemies.every(e=>e.hp<=0)){C.busy=false;return winCombat()}
    if(C.brine>0){S.hp-=C.brine;floater('hero','☠ -'+C.brine,'hurt');C.brine=Math.max(0,C.brine-1);
      if(S.hp<=0){C.busy=false;return gameOver(false)}}
    if(C.weak>0)C.weak--;if(C.vuln>0)C.vuln--;
    C.busy=false;beginTurn(false);render();
  },SHOT?0:650);
}
function winCombat(){
  const kind=S.combat.kind;S.combat=null;S.selected=null;sfx.win();
  if(S.relics.includes('chartR'))S.hp=Math.min(S.maxhp,S.hp+4);
  if(kind==='boss')return gameOver(true);
  let gold=Math.round((kind==='elite'?55:22)+S.rng()*22);
  if(S.relics.includes('purse'))gold=Math.round(gold*1.25);
  S.gold+=gold;sfx.coin();
  const choices=shuffle([...POOL]).slice(0,3);
  let relic=null;
  if(kind==='elite'){const left=Object.keys(RELICS).filter(r=>!S.relics.includes(r));
    if(left.length){relic=pick(left);gainRelic(relic)}}
  const potion=S.rng()<0.35&&S.potions.length<3?pick(Object.keys(POTIONS)):null;
  if(potion)S.potions.push(potion);
  S.reward={gold,choices,relic,potion,kind};
  S.screen='reward';log('Victory. +'+gold+' gold salvaged.');render();
}
function gainRelic(id){
  S.relics.push(id);
  if(id==='heart'){S.maxhp+=12;S.hp+=12}
}
function gameOver(won){
  S.over={won,floor:S.floor,deck:S.deck.length,gold:S.gold};
  S.screen='over';S.combat=null;render();
}

/* ---------------- nodes ---------------- */
function enterNode(node){
  S.pos={r:node.r,i:node.i};S.floor=node.r+1;
  if(node.type==='combat'||node.type==='elite'||node.type==='boss')startCombat(node.type);
  else if(node.type==='shop'){
    S.shop={cards:shuffle([...POOL]).slice(0,4).map(id=>({id,price:45+Math.floor(S.rng()*45),sold:false})),
      potion:{id:pick(Object.keys(POTIONS)),price:40,sold:false},removePrice:75,removed:false};
    S.screen='shop';log('A wreck-market bobs between the isles.');
  }else if(node.type==='rest'){S.screen='rest';log('A quiet lighthouse, its lamp still warm.')}
  else{S.event=pick(EVENTS);S.screen='event';log(S.event.title)}
  render();
}
const EVENTS=[
 {title:'The Singing Wreck',icon:'🚢',text:'A hull hums with trapped storm-light. Something glints below the waterline.',
  opts:[['Dive for the glint','Lose 7 HP, gain a relic or 70 gold'],['Listen to the hull','Gain a random card'],['Sail on','Heal 6 HP']]},
 {title:'Tidepool Shrine',icon:'🐚',text:'Shells arranged in a spiral. The water inside is perfectly still, and perfectly clear.',
  opts:[['Drink deep','Heal 16 HP'],['Offer 40 gold','Upgrade a random card'],['Take the shells','Gain 55 gold']]},
 {title:'The Cartographer\'s Ghost',icon:'👻',text:'"My charts were almost finished," she sighs. "Finish them, and the sea owes you."',
  opts:[['Take her charts','Gain 2 cards'],['Ask for her blessing','+6 Max HP'],['Trade stories','Draw strength: +1 relic chance, heal 8']]},
];
function resolveEvent(idx){
  const t=S.event.title;
  if(t.includes('Wreck')){
    if(idx===0){S.hp-=7;const left=Object.keys(RELICS).filter(r=>!S.relics.includes(r));
      if(left.length&&S.rng()<0.7){const r=pick(left);gainRelic(r);log('You surface clutching '+RELICS[r].name+'.')}else{S.gold+=70;log('+70 gold from the wreck.')}}
    else if(idx===1){const id=pick(POOL);S.deck.push(mk(id));log('The hull teaches you '+CARDS[id].name+'.')}
    else{S.hp=Math.min(S.maxhp,S.hp+6);log('You sail on, mended a little.')}
  }else if(t.includes('Shrine')){
    if(idx===0){S.hp=Math.min(S.maxhp,S.hp+16);log('The still water knits your wounds.')}
    else if(idx===1){if(S.gold>=40){S.gold-=40;const c=pick(S.deck.filter(c=>!c.up));if(c){c.up=true;log(CARDS[c.id].name+' upgraded.')}}else log('Not enough gold; the shrine waits.')}
    else{S.gold+=55;log('The shells fetch a fine price.')}
  }else{
    if(idx===0){for(let i=0;i<2;i++){const id=pick(POOL);S.deck.push(mk(id))}log('Two charts join your deck.')}
    else if(idx===1){S.maxhp+=6;S.hp+=6;log('Her blessing steadies your heart.')}
    else{S.hp=Math.min(S.maxhp,S.hp+8);const left=Object.keys(RELICS).filter(r=>!S.relics.includes(r));
      if(left.length&&S.rng()<0.6){const r=pick(left);gainRelic(r);log('She leaves you '+RELICS[r].name+'.')}else log('A good story, warmly told.')}
  }
  S.event=null;
  if(S.hp<=0)return gameOver(false);
  S.screen='map';render();
}

/* ---------------- rendering ---------------- */
function cardHTML(c,opts={}){
  const d=cardDef(c);
  return `<div class="card ${d.type} ${opts.cls||''}" ${opts.attrs||''} role="button" aria-label="${d.name}: ${d.text}">
    <div class="cost">${d.cost}</div>
    <div class="cname">${d.name}${c.up?' <span class="up">+</span>':''}</div>
    <div class="ctype">${d.type}</div>
    <div class="art">${d.icon}</div>
    <div class="ctext">${d.text}</div>
    ${opts.key?`<div class="key">${opts.key}</div>`:''}
  </div>`;
}
function badges(o,isHero){
  let h='';
  if(o.block>0)h+=`<span class="badge block">🛡 ${o.block} Block</span>`;
  if(o.str>0)h+=`<span class="badge good">💪 ${o.str} Str</span>`;
  if(o.brine>0)h+=`<span class="badge bad">☠ ${o.brine} Brine</span>`;
  if(o.weak>0)h+=`<span class="badge bad">🌫 ${o.weak} Weak</span>`;
  if(o.vuln>0)h+=`<span class="badge bad">◎ ${o.vuln} Exposed</span>`;
  return `<div class="badges">${h||'<span class="badge">—</span>'}</div>`;
}
function topbar(){
  if(!S||S.screen==='title'){$('#topbar').innerHTML=`<div class="logo">SALTGLASS DESCENT<small>A ROGUELIKE DECKBUILDER</small></div><div class="spacer"></div><button class="tbtn" data-act="help">? Help (H)</button>`;return}
  $('#topbar').innerHTML=`
   <div class="logo">SALTGLASS<small>DESCENT</small></div>
   <span class="pill">❤ <b>${Math.max(0,S.hp)}/${S.maxhp}</b></span>
   <span class="pill">🪙 <b>${S.gold}</b> gold</span>
   <span class="pill">🗺 Isle <b>${Math.min(9,S.floor)}/9</b></span>
   <span class="pill">🂠 Deck <b>${S.deck.length}</b></span>
   ${S.relics.map(r=>`<span class="pill" title="${RELICS[r].name}: ${RELICS[r].text}">${RELICS[r].icon}</span>`).join('')}
   <div class="spacer"></div>
   <span class="pill">Seed ${S.seed}</span>
   <button class="tbtn" data-act="deck">Deck (D)</button>
   <button class="tbtn" data-act="help">Help (H)</button>
   <button class="tbtn" data-act="mute">${S.muted?'🔇':'🔊'}</button>`;
}
function floater(key,text,cls){
  if(SHOT)return;
  const anchor=document.querySelector(`[data-foe="${key}"],[data-hero]`);
  const box=$('#floaters');const el=document.createElement('div');
  el.className='floater '+(cls||'');el.textContent=text;
  let x=innerWidth/2,y=innerHeight/3;
  if(anchor){const r=anchor.getBoundingClientRect();x=r.left+r.width/2-30;y=r.top+30}
  el.style.left=(x+Math.random()*40-20)+'px';el.style.top=y+'px';
  box.appendChild(el);setTimeout(()=>el.remove(),1100);
}
const NODE_META={combat:['⚔','Combat'],elite:['☠','Elite'],shop:['🪙','Shop'],rest:['🏮','Rest'],event:['🐚','Event'],boss:['🔔','BOSS']};
function render(){
  topbar();
  const el=$('#screen');
  $('#status').textContent=S.log[S.log.length-1]||'';
  if(S.screen==='title')el.innerHTML=titleHTML();
  else if(S.screen==='map')el.innerHTML=mapHTML();
  else if(S.screen==='combat')el.innerHTML=combatHTML();
  else if(S.screen==='reward')el.innerHTML=rewardHTML();
  else if(S.screen==='shop')el.innerHTML=shopHTML();
  else if(S.screen==='rest')el.innerHTML=restHTML();
  else if(S.screen==='event')el.innerHTML=eventHTML();
  else if(S.screen==='over')el.innerHTML=overHTML();
  bind();
}
function titleHTML(){
  const demo=[mk('maelstrom'),mk('chart',true),mk('bell')];
  return `<div class="title-wrap">
    <h1>SALTGLASS DESCENT</h1>
    <div class="sub">Chart nine drowned isles with a deck of sails, salt and storm.
    Every run is a new map, a new deck — and death is permanent.
    Silence <b>The Bellkeeper</b> before his bell rings you onto the reef.</div>
    <div class="title-cards">${demo.map(c=>cardHTML(c,{cls:'small'})).join('')}</div>
    <button class="btn" data-act="start">⛵ Set Sail — New Run</button>
    <div class="seedrow"><label>Seed <input id="seed" value="${S?S.seed:''}" placeholder="random"></label>
    <span>Keyboard + mouse · fully offline</span></div>
  </div>`;
}
function mapHTML(){
  const avail=new Set(availNodes().map(n=>n.r+':'+n.i));
  let lines='';
  for(let r=0;r<8;r++)for(const n of S.map[r])for(const ei of n.edges){
    const t=S.map[r+1][ei];
    const hot=S.pos.r===r&&S.pos.i===n.i;
    lines+=`<line x1="${n.x}%" y1="${n.y}%" x2="${t.x}%" y2="${t.y}%" stroke="${hot?'#ffb35c':'rgba(191,232,221,.4)'}" stroke-width="${hot?4:2}" stroke-dasharray="7 6"/>`;
  }
  const nodes=S.map.flat().map(n=>{
    const done=n.r===S.pos.r&&n.i===S.pos.i;
    const isAvail=avail.has(n.r+':'+n.i);
    const[icon,label]=NODE_META[n.type];
    return `<button class="node ${n.type} ${done?'done':''} ${isAvail?'avail':''}" style="left:${n.x}%;top:${n.y}%"
      ${isAvail?`data-node="${n.r}:${n.i}"`:''} title="${label}">${done?'✓':icon}<small>${label}</small></button>`;
  }).join('');
  return `<div class="map-wrap">
    <div class="map-board"><svg preserveAspectRatio="none">${lines}</svg>${nodes}</div>
    <aside class="side">
      <div class="panel"><h2>Chart your course</h2>
      <p>${S.pos.r<0?'Choose a landing isle to begin the descent.':'The tide offers the glowing routes. Choose the next isle.'}</p>
      <p>❤ ${S.hp}/${S.maxhp} · 🪙 ${S.gold} · 🂠 ${S.deck.length} cards</p>
      ${S.relics.length?'<p>Relics: '+S.relics.map(r=>RELICS[r].icon+' '+RELICS[r].name).join('<br>')+'</p>':'<p>No relics yet. Elites ☠ guard them.</p>'}
      ${S.potions.length?'<p>Potions: '+S.potions.map(p=>POTIONS[p].icon+' '+POTIONS[p].name).join(', ')+'</p>':''}
      </div>
      <div class="panel legend"><h2>Legend</h2>
      ${Object.values(NODE_META).map(([i,l])=>`<div>${i} ${l}</div>`).join('')}
      <p>Win combats → draft 1 of 3 cards. Rest to heal or upgrade. The bell 🔔 waits at the top.</p></div>
      <div class="panel">${S.log.slice(-3).map(l=>'<div>· '+l+'</div>').join('')}</div>
    </aside></div>`;
}
function combatHTML(){
  const C=S.combat;
  const selCard=C.hand.find(c=>c.uid===S.selected);
  const foes=C.enemies.filter(e=>e.hp>0).map(e=>{
    const it=intentOf(e);
    return `<div class="enemy ${selCard?'targetable':''}" data-foe="${e.uid}" title="${e.name}">
      <div><span class="intent ${it.kind==='atk'?'':'calm'}">${it.label}</span></div>
      <div class="figure">${foeArt(e.art,e.key==='boss'||e.key==='levi')}</div>
      <div class="ename">${e.name}</div>
      <div class="hpbar"><i style="width:${clamp(e.hp/e.maxhp*100,0,100)}%"></i><span>❤ ${e.hp}/${e.maxhp}</span></div>
      ${badges(e)}</div>`;
  }).join('');
  const hand=C.hand.map((c,i)=>{
    const d=cardDef(c),playable=d.cost<=C.energy&&!C.busy;
    return cardHTML(c,{key:i+1,cls:(playable?'playable':'unplayable')+(S.selected===c.uid?' selected':''),
      attrs:`data-card="${c.uid}"`});
  }).join('');
  return `<div class="log">${S.log.map(l=>`<div>· ${l}</div>`).join('')}</div>
  <div class="combat">
    <div class="arena">
      <div class="hero" data-hero>
        <div class="figure">⛵</div>
        <div class="hname">The Cartographer</div>
        <div class="hpbar"><i style="width:${clamp(S.hp/S.maxhp*100,0,100)}%"></i><span>❤ ${Math.max(0,S.hp)}/${S.maxhp}</span></div>
        ${badges(C,true)}
      </div>
      <div class="enemies">${foes}</div>
    </div>
    ${selCard?`<div style="text-align:center;font-size:18px;color:#ffd9a0">Choose a target for <b>${cardDef(selCard).name}</b> — click an enemy (Esc cancels)</div>`:''}
    <div class="handbar">
      <div class="energy"><b>${C.energy}/3</b><small>ENERGY</small></div>
      <div class="piles">
        <button data-act="drawpile">🂠 Draw ${C.draw.length}</button>
        <button data-act="discardpile">♻ Discard ${C.discard.length} · Exhaust ${C.exhaust.length}</button>
        ${S.potions.map((p,i)=>`<button data-potion="${i}" title="${POTIONS[p].text}">${POTIONS[p].icon} ${POTIONS[p].name}</button>`).join('')}
      </div>
      <div class="hand">${hand||'<div style="color:#bfe8dd;font-size:18px;padding-bottom:80px">Hand empty — end your turn.</div>'}</div>
      <div class="endturn">
        <div style="color:#bfe8dd">Turn ${C.turn}</div>
        <button class="btn" data-act="end" ${C.busy?'disabled':''}>End Turn ⏎</button>
        <div style="font-size:13px;color:#8fb8ad">Keys 1–9 play · E ends</div>
      </div>
    </div>
  </div>`;
}
function rewardHTML(){
  const R=S.reward;
  return `<div class="center">
    <h1>${R.kind==='elite'?'☠ Elite Silenced!':'⚔ Victory!'}</h1>
    <div class="lede">Salvaged <b style="color:#f2b84b">🪙 ${R.gold} gold</b>
    ${R.relic?` · Relic: ${RELICS[R.relic].icon} <b>${RELICS[R.relic].name}</b> (${RELICS[R.relic].text})`:''}
    ${R.potion?` · Potion: ${POTIONS[R.potion].icon} ${POTIONS[R.potion].name}`:''}
    <br>Draft one card into your deck — or skip to stay lean.</div>
    <div class="choices">${R.choices.map(id=>`<div data-reward="${id}" style="cursor:pointer">${cardHTML(mk(id),{cls:'playable'})}</div>`).join('')}</div>
    <button class="btn ghost" data-act="skip-reward">Skip card → back to map</button>
  </div>`;
}
function shopHTML(){
  const Sh=S.shop;
  return `<div class="center">
    <h1>🪙 Wreck-Market</h1>
    <div class="lede">A one-eyed gull runs this stall. Prices are final. You have <b style="color:#f2b84b">🪙 ${S.gold}</b>.</div>
    <div class="shop-grid">
      ${Sh.cards.map((it,i)=>`<div class="shop-item ${it.sold?'sold':''}">
        <div ${!it.sold?`data-buy="${i}" style="cursor:pointer"`:''}>${cardHTML(mk(it.id),{cls:'small playable'})}</div>
        <div class="price">${it.sold?'SOLD':'🪙 '+it.price}</div></div>`).join('')}
      <div class="shop-item ${Sh.potion.sold?'sold':''}">
        <button class="choice" data-buy-potion ${Sh.potion.sold?'disabled':''} style="width:170px">
        <span class="big">${POTIONS[Sh.potion.id].icon}</span><h3>${POTIONS[Sh.potion.id].name}</h3>${POTIONS[Sh.potion.id].text}</button>
        <div class="price">${Sh.potion.sold?'SOLD':'🪙 '+Sh.potion.price}</div></div>
    </div>
    <div style="display:flex;gap:14px">
      <button class="btn ghost" data-act="remove-card" ${Sh.removed||S.gold<Sh.removePrice?'disabled':''}>✂ Remove a card — 🪙 ${Sh.removePrice}</button>
      <button class="btn" data-act="leave-shop">Sail on →</button>
    </div>
  </div>`;
}
function restHTML(){
  return `<div class="center">
    <h1>🏮 Lighthouse Rest</h1>
    <div class="lede">The lamp is warm, the kettle is on, and for once nothing is trying to ring you onto a reef.
    ❤ ${S.hp}/${S.maxhp}</div>
    <div class="choices">
      <button class="choice" data-act="rest-heal"><span class="big">🛏</span><h3>Rest</h3>Heal ${Math.round(S.maxhp*0.3)} HP (30% of max).</button>
      <button class="choice" data-act="rest-upgrade"><span class="big">🔨</span><h3>Sharpen</h3>Upgrade one card in your deck, permanently.</button>
    </div>
  </div>`;
}
function eventHTML(){
  const E=S.event;
  return `<div class="center">
    <h1>${E.icon} ${E.title}</h1>
    <div class="lede">${E.text}</div>
    <div class="choices">${E.opts.map((o,i)=>`<button class="choice" data-event="${i}">
      <span class="big">${['Ⅰ','Ⅱ','Ⅲ'][i]}</span><h3>${o[0]}</h3>${o[1]}</button>`).join('')}</div>
  </div>`;
}
function overHTML(){
  const O=S.over;
  return `<div class="center">
    <h1>${O.won?'🔕 The Bell Falls Silent':'🌊 The Sea Keeps Your Chart'}</h1>
    <div class="lede">${O.won
      ?'The Bellkeeper cracks like thin ice. Dawn finds a safe channel through the reef — charted by you, in saltglass ink.'
      :'Your chart-boat breaks on the reef at isle '+O.floor+'. The tide takes the deck, the gold, the name. That is the bargain of the descent.'}
    <br><br>Isles charted: <b>${O.floor}/9</b> · Final deck: <b>${O.deck} cards</b> · Gold: <b>🪙 ${O.gold}</b> · Seed: <b>${S.seed}</b></div>
    <div style="display:flex;gap:14px">
      <button class="btn" data-act="start">⛵ New Run (new seed)</button>
      <button class="btn ghost" data-act="retry">↻ Retry seed ${S.seed}</button>
    </div>
  </div>`;
}

/* ---------------- modal ---------------- */
function showModal(html){const m=$('#modal');m.innerHTML=`<div class="sheet">${html}<p><button class="btn ghost" data-act="close-modal">Close (Esc)</button></p></div>`;m.hidden=false;bindModal()}
function hideModal(){$('#modal').hidden=true}
function helpHTML(){
  return `<h2>How to play Saltglass Descent</h2>
  <p>You are charting <b>9 isles</b> to reach <b>The Bellkeeper 🔔</b>. Pick a glowing route on the map.
  Death ends the run — deck, gold and relics are lost. A new seed is a new archipelago.</p>
  <ul>
   <li><b>Combat:</b> each turn you have <b>3 Energy</b> and draw 5 cards. Click a card (or press <b>1–9</b>); targeted cards then ask you to click an enemy. <b>E / Space / Enter</b> ends the turn.</li>
   <li><b>Intents</b> above enemies show exactly what they will do next. Block 🛡 absorbs damage and fades each turn.</li>
   <li><b>Brine ☠</b> deals damage at the start of the victim's turn, then fades by 1. <b>Weak 🌫</b> = −25% attack damage. <b>Exposed ◎</b> = +50% damage taken. <b>Strength 💪</b> adds to every hit.</li>
   <li><b>Draft:</b> after each fight choose 1 of 3 cards (or skip — a lean deck is a strong deck).</li>
   <li><b>Isles:</b> ⚔ combat · ☠ elite (relic!) · 🪙 shop (buy / remove cards) · 🏮 rest (heal or upgrade) · 🐚 event · 🔔 boss.</li>
   <li><b>Potions</b> sit beside your draw pile in combat — click to drink. <b>D</b> views your deck, <b>H</b> this help, <b>Esc</b> closes.</li>
  </ul>`;
}
function deckHTML(title,cards,act){
  return `<h2>${title} (${cards.length})</h2><div class="deckgrid">
   ${cards.map(c=>`<div ${act?`data-${act}="${c.uid}" style="cursor:pointer"`:''}>${cardHTML(c,{cls:'small '+(act?'playable':'')})}</div>`).join('')||'<p>Empty.</p>'}
   </div>`;
}
function bindModal(){
  document.querySelectorAll('#modal [data-act="close-modal"]').forEach(b=>b.onclick=hideModal);
  document.querySelectorAll('#modal [data-upgrade]').forEach(el=>el.onclick=()=>{
    const c=S.deck.find(x=>x.uid==el.dataset.upgrade);
    if(c&&!c.up){c.up=true;log(CARDS[c.id].name+' upgraded.')}hideModal();S.screen='map';render();
  });
  document.querySelectorAll('#modal [data-remove]').forEach(el=>el.onclick=()=>{
    if(S.gold<S.shop.removePrice)return;
    S.gold-=S.shop.removePrice;S.shop.removed=true;
    const c=S.deck.find(x=>x.uid==el.dataset.remove);
    S.deck=S.deck.filter(x=>x.uid!=el.dataset.remove);
    if(c)log('Removed '+CARDS[c.id].name+' from your deck.');
    hideModal();render();
  });
}

/* ---------------- input ---------------- */
function bind(){
  document.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>act(b.dataset.act));
  document.querySelectorAll('[data-node]').forEach(b=>b.onclick=()=>{
    const[r,i]=b.dataset.node.split(':').map(Number);enterNode(S.map[r][i]);
  });
  document.querySelectorAll('[data-card]').forEach(el=>el.onclick=()=>{
    const c=S.combat.hand.find(x=>x.uid==el.dataset.card);if(c)tryPlay(c);
  });
  document.querySelectorAll('[data-foe]').forEach(el=>el.onclick=()=>{
    if(!S.selected)return;
    const c=S.combat.hand.find(x=>x.uid===S.selected);
    const e=S.combat.enemies.find(x=>x.uid==el.dataset.foe);
    if(c&&e&&e.hp>0)playCard(c,e);
  });
  document.querySelectorAll('[data-reward]').forEach(el=>el.onclick=()=>{
    S.deck.push(mk(el.dataset.reward));log(CARDS[el.dataset.reward].name+' joins your deck.');
    S.reward=null;S.screen='map';sfx.coin();render();
  });
  document.querySelectorAll('[data-buy]').forEach(el=>el.onclick=()=>{
    const it=S.shop.cards[+el.dataset.buy];
    if(it.sold||S.gold<it.price){log('The gull shakes its head. Not enough gold.');render();return}
    S.gold-=it.price;it.sold=true;S.deck.push(mk(it.id));sfx.coin();
    log('Bought '+CARDS[it.id].name+'.');render();
  });
  const bp=document.querySelector('[data-buy-potion]');
  if(bp)bp.onclick=()=>{
    const p=S.shop.potion;
    if(p.sold||S.gold<p.price||S.potions.length>=3){log('Cannot buy that potion now.');render();return}
    S.gold-=p.price;p.sold=true;S.potions.push(p.id);sfx.coin();render();
  };
  document.querySelectorAll('[data-event]').forEach(b=>b.onclick=()=>resolveEvent(+b.dataset.event));
  document.querySelectorAll('[data-potion]').forEach(b=>b.onclick=()=>{
    const i=+b.dataset.potion,id=S.potions[i],C=S.combat;if(!C||C.busy)return;
    S.potions.splice(i,1);
    if(id==='tonic')S.hp=Math.min(S.maxhp,S.hp+14);
    if(id==='spark')C.energy+=2;
    if(id==='aegis')C.block+=14;
    if(id==='venom')C.enemies.forEach(e=>{if(e.hp>0)e.brine+=6});
    log('Drank '+POTIONS[id].name+'.');sfx.play();render();
  });
}
function act(a){
  if(a==='help')showModal(helpHTML());
  else if(a==='close-modal')hideModal();
  else if(a==='mute'){S.muted=!S.muted;render()}
  else if(a==='deck')showModal(deckHTML('Your deck',[...S.deck].sort((x,y)=>CARDS[x.id].name.localeCompare(CARDS[y.id].name))));
  else if(a==='drawpile')showModal(deckHTML('Draw pile (shuffled)',S.combat.draw));
  else if(a==='discardpile')showModal(deckHTML('Discard + Exhaust',[...S.combat.discard,...S.combat.exhaust]));
  else if(a==='end')endTurn();
  else if(a==='start'){
    const input=$('#seed');
    const seed=input&&input.value.trim()?input.value.trim():String(Math.floor(Math.random()*900000)+100000);
    newRun(seed);S.screen='map';beep(440,.15,'triangle');render();
  }
  else if(a==='retry'){newRun(S.seed);S.screen='map';render()}
  else if(a==='skip-reward'){S.reward=null;S.screen='map';render()}
  else if(a==='leave-shop'){S.shop=null;S.screen='map';render()}
  else if(a==='remove-card')showModal(deckHTML('Remove a card — 🪙 '+S.shop.removePrice,S.deck,'remove'));
  else if(a==='rest-heal'){S.hp=Math.min(S.maxhp,S.hp+Math.round(S.maxhp*0.3));log('You rest. The lamp keeps watch.');S.screen='map';render()}
  else if(a==='rest-upgrade'){
    const up=S.deck.filter(c=>!c.up);
    if(!up.length){log('Every card is already upgraded.');S.screen='map';render()}
    else showModal(deckHTML('Choose a card to upgrade',up,'upgrade'));
  }
}
document.addEventListener('keydown',e=>{
  if(!S)return;
  if(e.key==='Escape'){hideModal();S.selected=null;if(S.screen==='combat')render();return}
  if(e.key==='h'||e.key==='H')return showModal(helpHTML());
  if(e.key==='d'||e.key==='D')return act('deck');
  if(S.screen==='title'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();return act('start')}
  if(S.screen!=='combat')return;
  if(e.key>='1'&&e.key<='9'){
    const c=S.combat.hand[+e.key-1];if(c)tryPlay(c);
  }else if(e.key==='e'||e.key==='E'||e.key===' '||e.key==='Enter'){e.preventDefault();endTurn()}
});

/* ---------------- screenshot setups (deterministic) ---------------- */
function richDeck(){
  S.deck=[mk('strike',true),mk('strike'),mk('guard',true),mk('guard'),mk('gust'),mk('brine',true),
    mk('cleave'),mk('net'),mk('surge'),mk('chart'),mk('lantern'),mk('riptide',true),mk('saltveil'),
    mk('bell'),mk('squall'),mk('fog'),mk('shatter')];
  S.relics=['compass','knife','boots'];S.potions=['tonic','venom'];
  S.hp=57;S.maxhp=74;S.gold=168;
}
function shotSetup(name){
  newRun(params.get('seed')||'saltglass-7');
  richDeck();
  if(name==='map'){
    S.pos={r:3,i:1};S.floor=4;
    S.map[3][1].edges=[0,1,2].slice(0,S.map[4].length);
    log('Elite silenced — Coral Knife claimed.');log('Chart your course to the Bellkeeper.');
  }else if(name==='reward'){
    S.floor=4;S.pos={r:3,i:1};
    S.reward={gold:38,choices:['maelstrom','keel','harpoon2'],relic:null,potion:'spark',kind:'combat'};
    S.screen='reward';
  }else if(name==='boss'){
    S.floor=9;S.pos={r:8,i:0};startCombat('boss');
    const C=S.combat,e=C.enemies[0];
    e.hp=84;e.block=16;e.str=2;e.brine=3;e.vuln=2;e.moveIdx=4;
    C.hand=[mk('bell',true),mk('guard',true),mk('surge'),mk('gust'),mk('lantern'),mk('brine')];
    C.energy=3;C.block=12;C.str=2;C.turn=4;
    S.log=['The Bellkeeper tolls once. The reef listens.','Played Storm Lantern.','Brine eats at the great bell.'];
  }else{ /* combat (cover) */
    S.floor=5;S.pos={r:4,i:1};startCombat('combat');
    const C=S.combat;
    C.enemies=[
      {key:'crab',name:'Lantern Crab',art:'crab',hp:24,maxhp:38,block:8,str:0,weak:0,vuln:2,brine:4,moveIdx:2,uid:uid++},
      {key:'heron',name:'Drowned Heron',art:'heron',hp:31,maxhp:40,block:0,str:1,weak:1,vuln:0,brine:0,moveIdx:0,uid:uid++}];
    C.hand=[mk('cleave'),mk('chart',true),mk('squall'),mk('saltveil'),mk('riptide',true),mk('guard')];
    C.energy=3;C.block=9;C.str=1;C.turn=3;
    S.log=['Lantern Crab and Drowned Heron rise from the foam!','Played Brine Flask.','The heron gathers itself to strike.'];
  }
  render();
}

/* ---------------- boot ---------------- */
if(SHOT)shotSetup(SHOT);
else{
  newRun(params.get('seed')||String(Math.floor(Math.random()*900000)+100000));
  S.screen='title';render();
}
