import {duel,ascent} from './presenter-scenes.js';
import {careerSummary} from './career.js';
import {EggShop} from './egg-shop.js';
import {modeMarkup,EXPERIENCES,socialMarkup} from './lobby-ui.js';
import {leaderboardMarkup} from './leaderboard-ui.js';
import {rebuildMap} from './building.js';
import {RoyaleSimulation} from './royale.js';
import {matchOptions} from './match-options.js';

import {groundAt} from './terrain.js';
import {canStand} from './physics.js';

const story=[
 ['THE EXPERIMENT','Could AI do it alone?','Is AI advanced enough to code an entire, high quality and immersive video game by itself?','ZACH LASKIN   /   I-SEARCH'],
 ['THE SEARCH','From a prompt to a world','I wanted a game my friends could play together. I studied how other developers used AI to build games.','25 simultaneous players   /   6 modes   /   A polished multiplayer game'],
 ['WORLD DESIGN','Where should we land?','Pick a destination. Drag to orbit • Scroll to zoom • Take control to explore on foot.',''],
 ['FIELD TEST','Build a route','Watch the edits, or take over with WASD and build your own route.',''],
 ['MULTIPLAYER','One move. Two screens.','The second runner repeats my inputs with a simulated delay. Watch what happens when I turn.',''],
 ['PLAYER FEEDBACK','What makes you come back?','My classmates wanted fresh content. A laggy Frontier Cup showed me why smooth gameplay mattered too.',''],
 ['THE VERDICT','AI needed a teammate.','AI wrote code. I designed the experience, tested it on school Wi-Fi and brought the results back for another try.','What would it take for AI to test an entire lobby on its own?']
];
const extra=[
 ['THE ORIGINAL PLAN','Could my friends play together?','I wanted 25 people online at once, six modes and a game that felt polished. Those were my targets.','The first test was simpler. Could two computers even join the same match?'],
 ['GAME MODES','Pick a mode','One map rewards survival. Another gives you a new fight seconds after you lose.',''],
 ['ITEM SHOP','What is a win worth?','Players earn Marks through play. They can spend them on outfits or a matching set without changing combat stats.',''],
 ['LOCKER','My loadout','The Locker keeps the items I own. I can change the look of my character, weapons and even the way I land.',''],
 ['FRONTIER LEADERS','What counts as skill?','Kills reward taking fights. Wins reward surviving them. Each mode tracks its own results.','Should one win count more than ten eliminations?'],
 ['SOCIAL','From solo to squad','A Friend Code connects players. A party lets friends enter the same match together.','Sample roster • Real Friend Codes and invitations stay private.'],
 ['THE HARD PART','It worked at home.','School Wi-Fi was a different test. I tried connecting two computers, collected the results and gave them to AI to revise the code.','Getting connected was only the first step. We still had to make movement feel immediate.'],
 ['COMPETE','A real stress test','In a Frontier Cup with about eleven players, the game kept stuttering. A working solo test had missed a multiplayer problem.','A tournament made performance part of fairness.'],
 ['WHAT I LEARNED','What would I do next?','I still want to learn how to reach more players without paid ads and how to tell which updates bring them back.','Next time I would test multiplayer earlier and ask players what frustrated them after each round.']
];
story.push(...extra);
story.push(['CAREER','How am I improving?','The Career page records my own results. I can compare them across modes, even when I’m outside the top 25.','']);
const order=[0,7,1,2,8,3,13,4,9,10,11,16,12,14,5,15,6];
export function present(onExit,{view,profile,menuModel,eggWallet,rankRewards,stats}){
 const sim=new RoyaleSimulation(matchOptions({mode:'royale',session:'offline',training:false,bots:0,capacity:2,fill:false,building:true}));
 sim.botLimit=0;
 const player=sim.addPlayer('showcase',profile);
 // Use the standard offline departure and world initialization, with a temporary second seat.
 sim.addPlayer('guide',{...profile,name:'Guide'});
 sim.startRound();
 const kit=structuredClone({inventory:player.inventory,bank:player.bank,ammo:player.ammo,reserve:player.reserve,materials:player.materials});
 if(!sim.beginBattle('manual'))throw Error('Offline Royale departure failed');
 sim.players.delete('guide');
 sim.finish=()=>{};sim.tickActivity=()=>{};sim.damage=()=>{};
 Object.assign(player,kit);
 sim.startedAt=sim.time-sim.route.duration-6;
 const sceneStats=()=>sim.chests.length+' chests  ·  '+sim.vehicles.length+' vehicles  ·  '+sim.map.districts.length+' districts';
 const map=sim.map,sites=[0,3,2].map(i=>map.districts[i]);
 // Find clear ground near the landmark for the camera, movement and companion lane.
 function landing(site){
  let best,score=-Infinity;
  for(let r=8;r<=70;r+=4)for(let j=0;j<24;j++){
   const x=Math.round(site.x+r*Math.sin(j*Math.PI/12)),z=Math.round(site.z+r*Math.cos(j*Math.PI/12)),y=groundAt(map,x,z);
   if(y<=.7||!canStand(map,{x,y,z}))continue;
   let points=0;
   for(const dx of [-5,-2,0,2,5])for(const dz of [-7,-4,-1,2,5]){
    const h=groundAt(map,x+dx,z+dz);
    if(Math.abs(h-y)<.7&&canStand(map,{x:x+dx,y:h,z:z+dz}))points++;
   }
   if(points-r/100>score){score=points-r/100;best={x,y,z}}
   if(points===25)return best;
  }
  return best||{x:0,y:groundAt(map,0,0),z:0};
 }
 const places=sites.map(landing);
 const panel=document.createElement('dialog');panel.id='rfshow';
 panel.innerHTML=`<style>
 #rfshow{position:fixed;inset:0;margin:0;padding:0;border:0;width:100vw;height:100dvh;max-width:none;max-height:none;overflow:hidden;background:#061423;color:#fff;font:500 clamp(14px,1.32vw,24px)/1.45 system-ui;text-align:left}
 #rfshow *{box-sizing:border-box}
 #rfshow #world{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;display:block!important;opacity:1!important;visibility:visible!important;z-index:0;touch-action:none;cursor:grab}
 #rfshow .shade{position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,#041526ee,transparent 54%),linear-gradient(#051525ab,transparent 22%,transparent 72%,#041321eb)}
 #rfshow.field .shade{background:linear-gradient(#001022ba,transparent 26%,transparent 66%,#001022ee)}
 #rfshow header,#rfshow footer{position:absolute;left:4%;right:4%;display:flex;align-items:center;gap:.45em}
 #rfshow header{top:4%;font-weight:950;letter-spacing:.14em}
 #rfshow footer{bottom:4%}
 #rfshow button{width:auto;height:auto;min-width:0;margin:0;padding:.8em 1em;border:1px solid #ffffff57;border-radius:7px;color:white;background:#081c32df;font:720 .8em system-ui;letter-spacing:0;text-transform:none;box-shadow:none;cursor:pointer;transform:none}
 #rfshow button:hover,#rfshow button:focus-visible,#rfshow .hot{color:#071523;background:#ffd16a}
 #rfshow main{position:absolute;top:48%;left:4%;width:38%;transform:translateY(-50%);max-height:67%;overflow:auto}
 #rfshow small{font:800 .8em monospace;letter-spacing:.16em;color:#ffcf68}
 #rfshow h1{font:950 min(5vw,9vh)/.99 system-ui;letter-spacing:-.055em;margin:.25em 0;text-transform:none;color:white}
 #rfshow p{font:520 1em/1.42 system-ui;color:#eef8ff;margin:.8em 0;text-shadow:0 2px 6px #071427}
 #rfshow article{display:flex;flex-wrap:wrap;gap:.4em}
 #rfshow output{display:block;font:700 .82em/1.42 system-ui;color:#a2f8ed;margin-top:.85em}
 #rfshow.field main{top:auto;bottom:13%;transform:none;width:auto;max-width:92%;background:#041529cc;padding:.85em 1.1em;border-left:3px solid #ffd16a;border-radius:0 10px 10px 0}
 #rfshow.field h1{font-size:1.4em;display:inline;margin-left:.55em;letter-spacing:-.02em}
 #rfshow.field p{font-size:.85em;margin:.35em 0 .55em}
 #rfshow.field output{margin-top:.4em}
 #rfshow nav{display:flex;gap:.3em;margin:auto}
 #rfshow nav button{background:#ffffff65;padding:0;border:0;width:3vw;height:5px;border-radius:3px}
 #rfshow nav button.hot{background:#ffd16a}
 #rfshow aside{position:absolute;inset:0;background:linear-gradient(90deg,#041326f5,#04132670),url('./loading/season-one-172.webp') center/cover;display:grid;align-content:center;padding:6vw;font:950 6vw/1 system-ui;letter-spacing:-.05em;transition:opacity .45s;pointer-events:none}
 #rfshow aside small{font-size:1.2vw;margin-bottom:1rem}
 #rfshow section{position:absolute;right:4%;top:14%;background:#041529d9;border-radius:8px;padding:.55em .9em;font:750 .78em system-ui}
 #rfshow section:empty{display:none}
 #rfshow nav button{width:2.3vw}
 #rfshow .preview{position:absolute;right:3%;top:16%;width:52%;height:67%;overflow:auto;border-radius:16px;background:#071829f5;border:1px solid #7fb7ce70;box-shadow:0 18px 70px #00132b9c;overscroll-behavior:contain}
 #rfshow .preview[hidden]{display:none}
 #rfshow .preview{scrollbar-color:#ffcf68 #112944}
 #rfshow .network{display:flex;align-items:center;gap:1em;width:100%;padding:1em;background:#031729dc;border:1px solid #7bdfff55;border-radius:14px}
 #rfshow .network>div{flex:1;text-align:center;font:750 .75em monospace;letter-spacing:.1em}
 #rfshow .wire{height:2px;background:currentColor;position:relative;margin:12px 0}
 #rfshow .wire i{position:absolute;top:-4px;width:10px;height:10px;border-radius:50%;background:currentColor;box-shadow:0 0 14px}
 #rfshow.field main{bottom:11%;padding:.55em .8em}
 #rfshow.field main p{display:none}
 #rfshow.arena main{width:32%}
 #rfshow.arena h1{font-size:3vw}
 #rfshow.arena p{font-size:.9em}
 </style><div class="shade"></div><header>RAVELFRONT<nav></nav><button id="full">Full screen</button><button id="exit">Exit</button></header>
 <main><small></small><h1></h1><p></p><article></article><output></output></main><section></section><div hidden class="preview"></div>
 <footer><button id="back">← Back</button><button id="pause">Pause</button><button id="reset">Replay</button><button id="clean">Hide UI · H</button><button class="hot" id="next" style="margin-left:auto">Next →</button></footer>
 <aside><small>PREPARING RAVEL COAST</small>RAVELFRONT</aside>`;
 const $=s=>panel.querySelector(s),canvas=view.renderer.domElement,anchor=document.createComment('game canvas');
 const saved={settings:view.settings,ownerCamera:view.ownerCamera,buildMap:view.buildMap,cinematic:view.cinematic};
 const wasFull=!!document.fullscreenElement,held=new Set(),events=new AbortController();
 let cursor=0,index=0,site=0,t=0,last=0,raf,paused=false,closed=false,seq=0,angle=0,pitch=-.12,drag=null,script='',start=0,slot=1,piece='stairs',pending=false,jump=false,delay=.35,history=[],orbit=true,ready=false,clean=false,zoom=1,acc=0;
 function status(s){if($('output').textContent!==s)$('output').textContent=s}
 function button(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;$('article').append(b)}
 function run(name){script=name;start=t;paused=false;$('#pause').textContent='Pause'}
 function resetActor(){
  held.clear();history=[];script='';slot=1;pending=jump=false;angle=0;pitch=-.12;zoom=1;
  sim.inputs.clear();sim.playerAction(player.id,'emote-cancel');
  if(sim.builds.length){sim.builds=[];sim.buildVersion++;rebuildMap(sim)}
  Object.assign(player,places[site],{yaw:0,pitch,vy:0,vx:0,vz:0,grounded:true,flight:'ground',building:false,slot,health:100,emote:null,use:null,nextBuild:0,buildBufferedUntil:0});
  player.materials={wood:999,brick:999,metal:999};
  view.buildMap=sim.map;view.cameraBoom=null;
 }
 function deploy(i){
  site=i;resetActor();orbit=true;run('fly');
  status(sites[i].name+'   /   '+sceneStats());
  if(index===2){
   flight=view.ownerCamera?{...view.ownerCamera}:null;
   tour={yaw:.6,elevation:.53,distance:flight?48:110,targetyaw:.6,targetelevation:.53,targetdistance:48};
  }
 }
 function place(type){if(script==='route')resetActor();tour=null;orbit=false;script='';piece=type;pending=true;status('Placing '+type+'…')}
 function switchItem(){slot=(slot+1)%3;status(['Pickaxe','Sprinter','Scatter'][slot])}
 function demo(){resetActor();orbit=false;run('route');status('Ramp rush  /  Double edit  /  Window  /  Arch')}
 function race(d){resetActor();delay=d;orbit=true;run('race');status('Simulated delay   /   '+Math.round(d*1000)+' ms')}
 function celebrate(id){sim.playerAction(player.id,'emote-cancel');sim.playerAction(player.id,'emote-'+id);run('pose');orbit=true}
 const panelBox=$('.preview'),shadow=panelBox.attachShadow({mode:'open'});
 for(const css of document.querySelectorAll('head link[rel="stylesheet"],head style'))shadow.append(css.cloneNode(true));
 const overrides=document.createElement('style');
 overrides.textContent=`
 :host{font:16px system-ui;color:white}*{box-sizing:border-box}
 .content{padding:16px;min-height:100%;pointer-events:none;overflow-wrap:anywhere}
 .yard-mode-grid{display:grid!important;grid-template-columns:1fr 1fr!important;gap:12px!important}
 .yard-mode-card{height:auto!important;min-height:0!important;opacity:1!important;display:flex!important;flex-direction:column!important;position:relative!important;overflow:hidden!important;padding:0!important}
 .mode-card-art{position:relative!important;display:block!important;width:100%!important;height:15vh!important}
 .mode-card-art img{width:100%;height:100%;object-fit:cover}
 .mode-card-copy{position:relative!important;inset:auto!important;padding:10px!important;display:block!important}
 .mode-card-copy>*{display:block}
 .frontier-leaderboard,.social-grid,.social-person{position:relative!important;inset:auto!important;width:100%!important;height:auto!important;max-height:none!important}
 .social-person{display:flex;gap:10px;align-items:center;justify-content:space-between;background:#173349;padding:12px;margin:6px 0;border-radius:8px}
 .social-person small{display:block;color:#8ae1cd}button{color:white;background:#1c405a;border:0;border-radius:6px;padding:8px}
 #egg-shop{width:940px;height:760px;position:relative;overflow:auto;zoom:var(--fit)}
 #egg-shop *{animation:none!important}
 .content :is(.shop-body,.shop-grid,.shop-catalog,.shop-content,.frontier-board-ranks){max-height:none!important;height:auto!important;overflow:visible!important}
 `;shadow.append(overrides);
 const content=document.createElement('div');content.className='content';content.inert=true;shadow.append(content);
 let fight=null,tour=null,flight=null;
 const links=['https://www.captechu.edu/blog/ai-in-video-game-development','https://theceoviews.com/how-artificial-intelligence-is-changing-computer-games-from-smart-npcs-to-procedural-world-generation/','https://www.xda-developers.com/i-vibe-coded-a-fully-functional-game-with-claude-code-and-it-doesnt-look-vibe-coded-at-all/'];
 function source(label,i){
  panelBox.hidden=false;content.inert=false;content.style.pointerEvents='auto';
  const frame=document.createElement('iframe'),link=document.createElement('a');
  link.href=links[i];link.target='_blank';link.rel='noopener noreferrer';link.textContent=label+'  ↗ Open original';
  link.style.cssText='display:block;color:#ffce62;padding:0 0 12px;font-weight:750';
  frame.title=label;frame.sandbox='allow-scripts allow-same-origin allow-popups';if(i===1)frame.src=links[i];
  frame.style.cssText='width:100%;height:57vh;border:0;background:white;border-radius:10px';
  if(i===1)content.replaceChildren(link,frame);
  else{
   frame.removeAttribute('src');
   const title=i===0?'AI in Video Game Development':'Building a game with Claude Code';
   const idea=i===0?'A developer can use AI to generate parts of a landscape or decide how a computer-controlled opponent reacts. Those are two different jobs.':'The author used Claude Code to build a playable game. That made me wonder what would happen when two people tried to play at once.';
   const test=i===0?'Would a rival know when to take cover? Would the map give it somewhere to hide?':'If I jump on one laptop, how long does it take for the jump to appear on the other?';
   frame.srcdoc='<style>body{background:#102b43;color:#effaff;padding:6%;font:clamp(15px,2.8vw,24px)/1.45 system-ui}small{color:#ffc961;letter-spacing:.12em}h2{line-height:1.08}p{border-left:3px solid #7ee8dd;padding-left:1em}</style><small>SOURCE SUMMARY &nbsp; / &nbsp; '+label+'</small><h2>'+title+'</h2>'+idea+'<p>'+test+'</p>';
   content.replaceChildren(link,frame);
  }
  status(['How can AI help developers create a world?','What makes a computer-controlled character feel alive?','Could I take a single-player coding experiment online?'][i]);
 }
 function network(){
  const screen='<svg width="64" height="52" viewBox="0 0 64 52" fill="none" stroke="currentColor" stroke-width="3"><rect x="3" y="3" width="58" height="36" rx="5"/><path d="M32 39v9M18 49h28M20 15l7 6-7 6m11 0h12"/></svg>';
  $('article').innerHTML='<div class="network">'+screen+'<div><b></b><div class="wire"><i></i><i></i></div></div>'+screen+'</div>';
 }
 function transmit(u){
  const school=index===13,phase=u%(school?13:6);
  const fail=school&&phase>=3&&phase<6,ok=phase>=(school?9:3);
  const net=$('.network');net.style.color=fail?'#ff977b':ok?'#83f6cc':'#ffce62';
  net.querySelector('b').textContent=ok?'MATCH CONNECTED':fail?'REQUEST TIMED OUT':phase>=6?'RETRYING':'CONNECTING';
  net.querySelectorAll('i').forEach((dot,i)=>dot.style.left=100*(fail?.46:i?1-phase%1:phase%1)+'%');
  if(school){
   const stage=Math.floor(phase/3);
   $('section').textContent=['01   /   School Wi-Fi','02   /   Connection lost','03   /   Test the revised code','04   /   Same match','04   /   Same match'][stage];
   status(['Two laptops send a request to join.','I took the failed test back to AI.','After a code change, I tried the same test again.','Both players can join. How quickly can they see each other move?'][Math.min(stage,3)]);
  }
 }
 function choose(mode){
  fight?.dispose();fight=duel(view,mode.mode,mode.mode==='training'?places[2]:places[0]);
  panel.classList.add('arena');panelBox.hidden=true;
  $('h1').textContent=mode.name;$('p').textContent=mode.description;
  status(mode.detail+'  •  Simulation');
  $('article').replaceChildren();button('Change mode',()=>chapter(cursor));
  for(const m of EXPERIENCES)if(m!==mode)button(m.name,()=>choose(m));
  run('duel');
 }
 function orbitFrame(dt,p){
  const a=tour,k=1-Math.exp(-dt*8);
  for(const key of ['yaw','elevation','distance'])a[key]+=(a['target'+key]-a[key])*k;
  const r=a.distance*Math.cos(a.elevation),s=sites[site],h=groundAt(map,s.x,s.z)+3;
  const end={x:s.x+r*Math.sin(a.yaw),y:h+a.distance*Math.sin(a.elevation),z:s.z+r*Math.cos(a.yaw),yaw:a.yaw,pitch:-a.elevation};
  const f=Math.min(1,(t-start)/2.4),v=f*f*(3-2*f);
  if(flight&&f<1){
   for(const key of Object.keys(end)){
    const d=end[key]-flight[key];
    end[key]=flight[key]+v*(key==='yaw'?Math.atan2(Math.sin(d),Math.cos(d)):d);
   }
   end.y+=Math.sin(v*Math.PI)*22;
  }
  view.ownerCamera=end;
 }

 function feature(){
  panelBox.hidden=(index<8||index>12)&&index!==16;
  content.inert=index!==8;content.style.pointerEvents=index===8?'auto':'none';
  content.replaceChildren();panelBox.scrollTop=0;
  if(panelBox.hidden)return;
  const model=menuModel();
  if(index===8){
   content.innerHTML=modeMarkup(model.party?.selection,false,1);
   content.querySelector('p')?.remove();
   EXPERIENCES.forEach((mode,i)=>{

    const card=content.querySelectorAll('.yard-mode-card')[i];
    card.disabled=false;card.style.pointerEvents='auto';card.onclick=()=>choose(mode);
   });
   status('Select a card to watch a simulated match. Zombies is preview only.');
  }
  if(index===9||index===10){
   const shop=new EggShop({view,wallet:eggWallet,getProfile:()=>profile,setProfile:()=>{},rankRewards});
   shop.embedded=true;shop.tab=index===9?'shop':'locker';
   const show=category=>{
    content.innerHTML='<div id="egg-shop"></div>';
    shop.root=content.firstChild;shop.root.style.setProperty('--fit',Math.max(.4,(panelBox.clientWidth-34)/940));
    shop.category=category;shop.page=0;shop.render();panelBox.scrollTop=0;
   };
   show('all');button(index===9?'Discover':'My collection',()=>show('all'));
   button('Outfits',()=>show('outfit'));if(index===9)button('Bundles',()=>show('bundles'));
   status(index===9?'Preview only • Purchases disabled':eggWallet.value.owned.length+' owned items • Preview only');
  }
  if(index===11){
   const board=tab=>{content.innerHTML='<div class="frontier-leaderboard">'+leaderboardMarkup({...model,leaderboardTab:tab,expanded:true})+'</div>'};
   board(model.leaderboardTab);
   button('Wins',()=>board('wins'));button('Kills',()=>board('kills'));
   if(!model.leaderboards)status('Live standings unavailable • Wins and eliminations are tracked separately.');
  }
  if(index===16){
   const show=mode=>{
    const c=careerSummary(stats,eggWallet.value,mode);
    content.innerHTML='<div style="padding:5%"><small style="color:#ffce62;letter-spacing:3px">CAREER / '+mode.toUpperCase()+'</small><h2>Personal record</h2></div>';
    for(const [key,value] of Object.entries(c).filter(([k,v])=>typeof v==='number'&&Number.isFinite(v)&&!/time|date|since|last|at$|timestamp/i.test(k)).slice(0,7)){
     const row=document.createElement('div');row.className='social-person';row.textContent=key.replace(/([A-Z])/g,' $1').toUpperCase();const score=document.createElement('strong');score.textContent=value.toLocaleString('en-US',{maximumFractionDigits:2});row.append(score);content.append(row)
    }
   };
   show('all');button('All modes',()=>show('all'));button('Royale',()=>show('royale'));button('Free For All',()=>show('ffa'));
  }
  if(index===12){
   const roster=[{id:'demo1',name:'Harbor',presence:'online',inviteable:true},{id:'demo2',name:'Sky',presence:'offline'}];
   const show=joined=>{content.innerHTML=socialMarkup({leader:'me',privacy:'closed',state:'idle',members:[{id:'me',profile:{name:'Presenter'}},...(joined?[{id:'demo1',profile:{name:'Harbor'}}]:[])]},'me',{friends:roster,online:[],total:0,requests:[],invitations:[],blocked:[],self:{code:'DEMO'}},'friends')};
   show(false);button('Simulate joining',()=>show(true));button('Reset party',()=>show(false));
  }
 }
 function chapter(n){
  if(n>=order.length)return exit();
  fight?.dispose();fight=tour=flight=null;panel.classList.remove('arena');
  cursor=Math.max(0,n);index=order[cursor];t=0;site=index===5?2:index>=8&&index<=12||index===16?0:index===3||index===4||index===0?0:cursor%3;resetActor();orbit=true;run('portrait');
  const [a,b,c,d]=story[index];
  panel.classList.toggle('field',index>=2&&index<=4);
  $('main small').textContent=String(cursor+1).padStart(2,'0')+'   /   '+a;$('h1').textContent=b;$('p').textContent=c;status(d);
  $('article').replaceChildren();$('section').textContent='';
  [...$('nav').children].forEach((b,i)=>b.classList.toggle('hot',i<=cursor));
  $('#next').textContent=index===6?'Finish ✓':'Next →';
  $('main').animate([{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],{duration:420});
  $('p').style.display='';feature();
  if(index===7||index===13){network();fight=duel(view,'royale',places[index===7?0:site]);run('duel');transmit(0)}
  if(index===14||index===15){deploy(site);status(d)}
  if(index===0)celebrate('salute');
  if(index===1)['Capitol Technology University','The CEO Views','XDA'].forEach((label,i)=>button(label,()=>source(label,i)));
  if(index===2){$("p").style.display="block";status(sceneStats());sites.forEach((s,i)=>button(s.name,()=>deploy(i)));button('Zoom in',()=>tour&&(tour.targetdistance=Math.max(6,tour.targetdistance*.65)));button('Zoom out',()=>tour&&(tour.targetdistance=Math.min(160,tour.targetdistance*1.5)));button('Take control',()=>{tour=null;orbit=false;script='';status('WASD to move • Drag to look • Space to jump')});deploy(0)}
  if(index===3){button('Run sequence',demo);button('Ramp · B',()=>place('stairs'));button('Wall · V',()=>place('wall'));button('Floor · F',()=>place('floor'));button('Roof · C',()=>place('roof'));button('Swap · I',switchItem);button('Jump',()=>jump=true);demo()}
  if(index===4){[0,200,500].forEach(ms=>button(ms+' ms',()=>race(ms/1000)));race(0)}
  if(index===5){button('Coast Shuffle',()=>celebrate('shuffle'));button('Rally Cheer',()=>celebrate('cheer'));button('Field Salute',()=>celebrate('salute'));celebrate('shuffle');status('Class vote   /   New content or smoother matches?')}
  if(index===6)celebrate('cheer');
 }
 function pause(){paused=!paused;$('#pause').textContent=paused?'Resume':'Pause'}
 function toggle(){clean=!clean;for(const node of panel.querySelectorAll('header,footer,main,section,.shade,.preview'))node.style.display=clean?'none':''}
 function key(e){
  e.stopImmediatePropagation();if(e.metaKey||e.ctrlKey||e.altKey)return;
  const k=e.key.toLowerCase();
  if(e.type==='keyup'){held.delete(k);return}
  if(k==='tab'||k==='enter')return;
  e.preventDefault();if(e.repeat)return;
  if(k==='escape')return exit();
  if(k==='arrowright')return chapter(cursor+1);
  if(k==='arrowleft')return chapter(cursor-1);
  if(k==='h')return toggle();
  if(k==='p')return pause();
  if(k==='r')return chapter(cursor);
  if(index!==2&&index!==3)return;
  if(['a','s','d','w',' '].includes(k)){tour=null;orbit=false;script='';held.add(k);if(k===' ')jump=true}
  if(k==='b'||k==='v')place(k==='b'?'stairs':'wall');
  if(k==='f'||k==='c')place(k==='f'?'floor':'roof');
  if(k==='i')switchItem();
 }
 function step(){
  const dt=1/60;t+=dt;
  const u=t-start,route=script==='route',raceMode=script==='race';
  let forward=+held.has('w')-held.has('s'),strafe=+held.has('d')-held.has('a');
  if(route){if(u>11.8)demo();return}




  if(raceMode)strafe=Math.cos(u*2.2);
  if((index!==2&&Math.hypot(player.x-places[site].x,player.z-places[site].z)>19)||player.y<-.5){resetActor();status('Back at the checkpoint')}
  const before=sim.builds.length;
  sim.setInput(player.id,{seq:++seq,yaw:orbit?0:angle,pitch,forward,strafe,jump,slot,swapSlot:-1,perspective:'third',viewBlend:1,buildMode:pending,buildType:piece,buildMaterial:'wood',buildRotation:0,fire:pending});
  sim.startedAt=sim.time-sim.route.duration-6;sim.tick(dt);
  if(pending)status(sim.builds.length>before?'Placed '+piece+' • '+sim.builds.length+' built':'Move a step and try another angle');
  jump=pending=false;
 }
 let initialized=false,firstScan=true;
 function frame(now){
  if(closed)return;
  try{
   if(!initialized){
    view.loadMap(map.id);
    if(view.mapBuild){
     if(!view.mapBuild.done)view.advanceMapBuild(view.mapBuild,13);
     view.finishMapBuild();
     if(view.mapBuild){raf=requestAnimationFrame(frame);return}
    }
    const details=view.world.userData.details;
    if(details){
     if(firstScan){details.scanAt=undefined;firstScan=false}
     const point=places[site],until=performance.now()+12;
     do{
      details.update(point,{quality:'high',time:view.clock});
     }while(performance.now()<until&&details.queue?.some(c=>!c.detail&&details.distance(c,point)<48));
     if(details.queue?.some(c=>!c.detail&&details.distance(c,point)<48)){raf=requestAnimationFrame(frame);return}
    }

    initialized=true;
   }
   if(ready&&now-last<15.5){raf=requestAnimationFrame(frame);return}
   const dt=Math.min(.067,(now-last)/1000);last=now;
   if(!paused&&ready){acc+=dt;while(acc>=1/60){step();acc-=1/60}}
   const state=sim.snapshot(),p=state.players.find(o=>o.id===player.id),u=t-start;
   p.perspective='third';
   if(index===4){
    if(!paused||!history.length)history.push({t,p:{...p}});
    while(history.length>1&&history[1].t<=t-delay)history.shift();
    const echo={...(history[0]?.p||p),id:'echo',name:'Remote',z:(history[0]?.p||p).z-2.5};
    echo.y=groundAt(map,echo.x,echo.z);state.players.push(echo);
    $('section').textContent='Near • You     /     Far • Remote';
   }
   if(index===3&&script!=='route'){const line=sim.builds.length+' built   /   '+['Pickaxe','Sprinter','Scatter'][slot];if($('section').textContent!==line)$('section').textContent=line}
   view.ownerCamera=null;
   if(orbit){
    const fly=script==='fly',raceMode=index===4;
    const a=fly?Math.max(0,1-u/7):0,f=a*a*(3-2*a);
    const yaw=angle+(raceMode?0:Math.PI+.38+Math.sin(t*.32)*.39+f*1.6);
    const radius=(raceMode?9:4.1+f*79)*zoom;
    const x=p.x*(1-f)+sites[site].x*f,z=p.z*(1-f)+sites[site].z*f;
    const height=raceMode?5:1.55+f*49;
    view.ownerCamera={x:x+Math.sin(yaw)*radius,y:p.y+height,z:z+Math.cos(yaw)*radius,yaw:yaw+(panel.classList.contains('field')||clean?0:.27),pitch:-Math.atan2(height-1.12,radius)+pitch+.12};
   }
   if(tour)orbitFrame(dt,p);
   if(fight){
    if(index===7||index===13)transmit(u);
    const trial=index===13&&u%13<9;
    fight.draw(state,p,trial?Math.min(2.95,u%13):u,clean);
    if(index===13){
     const cam=view.ownerCamera;
     cam.y+=3;cam.pitch-=.28;
    }
    if(trial){
     const remote=state.players.find(a=>a.id==='challenger');
     if(u%13>=3)state.players.splice(state.players.indexOf(remote),1);
    }
   }
   if(script==='route'){
    const count=ascent(state,p,places[site],u,view);
    $('section').textContent=count+' built   /   '+(u>=9.28?'High ground':p.editing?'Edit confirmed':'Ramp rush');
   }
   view.update(state,p,p,paused?0:dt,true,false,profile);
   if(!ready&&!view.mapBuild&&!view.mapCompile){ready=true;$('aside').style.opacity='0'}
   raf=requestAnimationFrame(frame);
  }catch(error){console.error(error);exit();throw error}
 }
 function exit(){
  if(closed)return;closed=true;events.abort();cancelAnimationFrame(raf);fight?.dispose();
  anchor.replaceWith(canvas);Object.assign(view,saved);view.cameraBoom=null;view.resize();
  if(!wasFull&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  panel.close();panel.remove();onExit();
 }
 order.forEach((id,i)=>{const title=story[id][0];const b=document.createElement('button');b.title=title;b.setAttribute('aria-label',title);b.onclick=()=>chapter(i);$('nav').append(b)});
 $('#back').onclick=()=>chapter(cursor-1);$('#next').onclick=()=>chapter(cursor+1);
 $('#reset').onclick=()=>chapter(cursor);$('#exit').onclick=exit;$('#pause').onclick=pause;$('#clean').onclick=toggle;
 $('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>status('Use browser full screen'));
 panel.oncancel=exit;
 const listen=(target,name,fn)=>target.addEventListener(name,fn,{capture:true,signal:events.signal});
 listen(window,'keydown',key);listen(window,'keyup',key);listen(window,'blur',()=>held.clear());
 listen(canvas,'pointerdown',e=>{e.stopImmediatePropagation();drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)});
 listen(canvas,'lostpointercapture',()=>drag=null);
 listen(canvas,'pointermove',e=>{if(drag&&tour){tour.targetyaw+=(drag[0]-e.clientX)*.007;tour.targetelevation=Math.max(.1,Math.min(1.48,tour.targetelevation+(e.clientY-drag[1])*.006));drag=[e.clientX,e.clientY]}else if(drag){angle+=(drag[0]-e.clientX)*.006;pitch=Math.max(-.75,Math.min(.5,pitch+(drag[1]-e.clientY)*.004));drag=[e.clientX,e.clientY]}});
 listen(canvas,'wheel',e=>{e.preventDefault();if(tour)tour.targetdistance=Math.max(6,Math.min(160,tour.targetdistance*Math.exp(e.deltaY*.0016)));else zoom=Math.max(.7,Math.min(2,zoom+e.deltaY*.001))});
 listen(canvas,'dblclick',toggle);
 canvas.before(anchor);panel.prepend(canvas);document.body.append(panel);panel.showModal();
 view.settings={...saved.settings,perspective:'third',fpsLimit:60};
 view.cinematic=null;view.resize();chapter(0);last=performance.now();raf=requestAnimationFrame(frame);
}
