import {Group,BoxGeometry,InstancedMesh,Matrix4,Color,Float32BufferAttribute} from 'three';
import {architectureMaterial,buildingSurface} from './architecture-surfaces.js';
import {buildingStyle} from './royale-art.js';

// Keep the physical shell independent of streamed detail batches. Use the same
// map solids, cutouts, finishes and colors as streamedIslandSteps. A slight
// inset keeps the normal atlas and trim in front on working drivers.
function structureLayer(view,map){
 const root=new Group(),geometry=new BoxGeometry(),byFinish=new Map();
 root.name='Ravel Coast structural shell';
 const palette=view.royaleView.kit.palette;
 for(const b of map.authored||map.boxes){
  if(b.buildId||b.editorObject||['tree','prop','roof-collider','door','parked-aircraft'].includes(b.kind))continue;
  const house=map.buildings[b.building];
  if(house?.editorHidden||!(b.w>0&&b.h>0&&b.d>0))continue;
  const style=house&&buildingStyle(house);
  const color=style?(b.color==='floor'||b.color==='stair'?style.wood:b.color==='rail'||b.color==='lintel'?style.trim:b.color==='foundation'?0x8e988a:style.wall):typeof b.color==='number'?b.color:palette[b.color]||0x9cb7aa;
  const kind=b.surface||buildingSurface(b,house);
  if(!byFinish.has(kind))byFinish.set(kind,[]);
  byFinish.get(kind).push({b,color});
 }
 const matrix=new Matrix4(),tint=new Color();
 for(const [kind,rows] of byFinish){
  const mesh=new InstancedMesh(geometry,architectureMaterial(0xffffff,kind),rows.length);
  const inset=n=>Math.max(n*.96,n-.024);
  rows.forEach(({b,color},i)=>{
   mesh.setMatrixAt(i,matrix.makeScale(inset(b.w),inset(b.h),inset(b.d)).setPosition(b.x,(b.y||0)+b.h/2,b.z));
   mesh.setColorAt(i,tint.set(color));
  });
  mesh.frustumCulled=false;mesh.receiveShadow=true;root.add(mesh);
 }
 view.scene.add(root);
 return ()=>{root.removeFromParent();for(const m of root.children)m.dispose();geometry.dispose()};
}

// Use regular float attributes for the near-field scene on WebGL drivers
// that have trouble with three-component normalized integer vertex streams.
function expandDetail(group){
 if(!group||group.userData.presenterFloats)return;
 group.userData.presenterFloats=true;
 group.traverse(m=>{
  const g=m.geometry;
  if(!g?.userData.compactStatic||g.userData.shared)return;
  for(const key of ['color','normal']){
   const a=g.attributes[key];
   if(!a?.normalized||a.itemSize!==3)continue;
   const out=new Float32Array(3*a.count);
   for(let i=0;i<a.count;i++){out[i*3]=a.getX(i);out[i*3+1]=a.getY(i);out[i*3+2]=a.getZ(i)}
   g.setAttribute(key,new Float32BufferAttribute(out,3));
  }
 });
}
import {RoyaleSimulation} from './royale.js';
import {matchOptions} from './match-options.js';
import {resetBuilding} from './building.js';
import {groundAt} from './terrain.js';
import {canStand} from './physics.js';

const story=[
 ['THE EXPERIMENT','Could AI do it alone?','Is AI advanced enough to code an entire, high quality and immersive video game by itself?','ZACH LASKIN   /   I-SEARCH'],
 ['THE SEARCH','From a prompt to a world','I wanted a game my friends could play together. I set three goals and studied how others used AI.','25 simultaneous players   /   6 modes   /   A polished multiplayer game'],
 ['WORLD DESIGN','Where should we land?','Pick a destination. Follow the camera from above the coast down to my character.',''],
 ['FIELD TEST','Build a route','Place a ramp, climb it and switch to a weapon. Try the sequence or take control.',''],
 ['MULTIPLAYER','One move. Two screens.','The second runner repeats my inputs with a simulated delay. Watch what happens when I turn.',''],
 ['PLAYER FEEDBACK','What makes you come back?','My classmates wanted fresh content. A laggy Frontier Cup showed me why smooth gameplay mattered too.',''],
 ['THE VERDICT','AI needed a teammate.','AI wrote code. I designed the experience, tested it on school Wi-Fi and brought the results back for another try.','What would it take for AI to test an entire lobby on its own?']
];
export function present(onExit,{view,profile}){
 const sim=new RoyaleSimulation(matchOptions({mode:'royale',session:'offline',training:false,bots:0,capacity:2,fill:false,building:true}));
 sim.options={...sim.options,training:true};sim.botLimit=0;
 const player=sim.addPlayer('showcase',profile);
 sim.startRound();
 sim.map=sim.battleMap();
 resetBuilding(sim);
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
 </style><div class="shade"></div><header>RAVELFRONT<nav></nav><button id="full">Full screen</button><button id="exit">Exit</button></header>
 <main><small></small><h1></h1><p></p><article></article><output></output></main><section></section>
 <footer><button id="back">← Back</button><button id="pause">Pause</button><button id="reset">Replay</button><button id="clean">Hide UI · H</button><button class="hot" id="next" style="margin-left:auto">Next →</button></footer>
 <aside><small>PREPARING RAVEL COAST</small>RAVELFRONT</aside>`;
 const $=s=>panel.querySelector(s),canvas=view.renderer.domElement,anchor=document.createComment('game canvas');
 const saved={settings:view.settings,ownerCamera:view.ownerCamera,buildMap:view.buildMap,cinematic:view.cinematic};
 const wasFull=!!document.fullscreenElement,held=new Set(),events=new AbortController();
 let index=0,site=0,t=0,last=0,raf,paused=false,closed=false,seq=0,angle=0,pitch=-.12,drag=null,script='',start=0,slot=1,piece='ramp',pending=false,jump=false,delay=.35,history=[],orbit=true,ready=false,clean=false,zoom=1,acc=0;
 function status(s){if($('output').textContent!==s)$('output').textContent=s}
 function button(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;$('article').append(b)}
 function run(name){script=name;start=t;paused=false;$('#pause').textContent='Pause'}
 function resetActor(){
  held.clear();history=[];script='';slot=1;pending=jump=false;angle=0;pitch=-.12;zoom=1;
  sim.inputs.clear();sim.playerAction(player.id,'emote-cancel');
  if(sim.builds.length){sim.map=sim.battleMap();resetBuilding(sim)}
  Object.assign(player,places[site],{yaw:0,pitch,vy:0,vx:0,vz:0,grounded:true,flight:'ground',building:false,slot,health:100,emote:null,use:null,nextBuild:0,buildBufferedUntil:0});
  view.buildMap=sim.map;view.cameraBoom=null;
 }
 function deploy(i){
  site=i;resetActor();orbit=true;run('fly');
  status(sites[i].name+'   /   Drag to orbit • Scroll to zoom');
 }
 function place(type){orbit=false;script='';piece=type;pending=true;status('Placing '+type+'…')}
 function switchItem(){slot=(slot+1)%3;status(['Pickaxe','Sprinter','Scatter'][slot])}
 function demo(){resetActor();orbit=false;run('route');status('01   /   Place a ramp')}
 function race(d){resetActor();delay=d;orbit=true;run('race');status('Simulated delay   /   '+Math.round(d*1000)+' ms')}
 function celebrate(id){sim.playerAction(player.id,'emote-cancel');sim.playerAction(player.id,'emote-'+id);run('pose');orbit=true}
 function chapter(n){
  if(n>=7)return exit();
  index=Math.max(0,n);t=0;site=index===5?2:0;resetActor();orbit=true;run('portrait');
  const [a,b,c,d]=story[index];
  panel.classList.toggle('field',index>=2&&index<=4);
  $('main small').textContent='0'+(index+1)+'   /   '+a;$('h1').textContent=b;$('p').textContent=c;status(d);
  $('article').replaceChildren();$('section').textContent='';
  [...$('nav').children].forEach((b,i)=>b.classList.toggle('hot',i<=index));
  $('#next').textContent=index===6?'Finish ✓':'Next →';
  $('main').animate([{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],{duration:420});
  if(index===0)celebrate('salute');
  if(index===1)['Capitol Technology University','The CEO Views','XDA'].forEach((label,i)=>button(label,()=>{deploy(i);status(['AI in game development • How does a developer use AI?','NPCs and procedural worlds • What can a game generate?','A Claude Code experiment • Could I do this with multiplayer?'][i])}));
  if(index===2){sites.forEach((s,i)=>button(s.name,()=>deploy(i)));button('Take control',()=>{orbit=false;script='';status('WASD to move • Drag to look • Space to jump')});deploy(0)}
  if(index===3){button('Run sequence',demo);button('Ramp · B',()=>place('ramp'));button('Wall · V',()=>place('wall'));button('Swap · I',switchItem);button('Jump',()=>jump=true);demo()}
  if(index===4){[0,200,500].forEach(ms=>button(ms+' ms',()=>race(ms/1000)));race(.2)}
  if(index===5){button('Coast Shuffle',()=>celebrate('shuffle'));button('Rally Cheer',()=>celebrate('cheer'));button('Field Salute',()=>celebrate('salute'));celebrate('shuffle');status('Class vote   /   New content or smoother matches?')}
  if(index===6)celebrate('cheer');
 }
 function pause(){paused=!paused;$('#pause').textContent=paused?'Resume':'Pause'}
 function toggle(){clean=!clean;for(const node of panel.querySelectorAll('header,footer,main,section,.shade'))node.style.display=clean?'none':''}
 function key(e){
  e.stopImmediatePropagation();if(e.metaKey||e.ctrlKey||e.altKey)return;
  const k=e.key.toLowerCase();
  if(e.type==='keyup'){held.delete(k);return}
  if(k==='tab'||k==='enter')return;
  e.preventDefault();if(e.repeat)return;
  if(k==='escape')return exit();
  if(k==='arrowright')return chapter(index+1);
  if(k==='arrowleft')return chapter(index-1);
  if(k==='h')return toggle();
  if(k==='p')return pause();
  if(k==='r')return chapter(index);
  if(index!==2&&index!==3)return;
  if(['a','s','d','w',' '].includes(k)){orbit=false;script='';held.add(k);if(k===' ')jump=true}
  if(k==='b'||k==='v')place(k==='b'?'ramp':'wall');
  if(k==='i')switchItem();
 }
 function step(){
  const dt=1/60;t+=dt;
  const u=t-start,route=script==='route',raceMode=script==='race';
  let forward=+held.has('w')-held.has('s'),strafe=+held.has('d')-held.has('a');
  if(route){
   if(u>.65&&u<.68&&!sim.builds.length){piece='ramp';pending=true}
   if(u>1.25&&u<2.7){forward=1;if(u<1.28)status('02   /   Move forward')}
   if(u>2.75){slot=2;script='';status('03   /   Scatter equipped • WASD to move • Drag to look • Space to jump')}
  }
  if(raceMode)strafe=Math.cos(u*2.2);
  if(Math.hypot(player.x-places[site].x,player.z-places[site].z)>19||player.y<-.5){resetActor();status('Back at the checkpoint')}
  const before=sim.builds.length;
  sim.setInput(player.id,{seq:++seq,yaw:orbit?0:angle,pitch,forward,strafe,jump,slot,swapSlot:-1,perspective:'third',viewBlend:1,buildMode:pending,buildType:piece,buildMaterial:'wood',buildRotation:0,fire:pending});
  sim.tick(dt);
  if(pending)status(sim.builds.length>before?'Placed '+piece+' • '+sim.builds.length+' built':'Move a step and try another angle');
  jump=pending=false;
 }
 let initialized=false,firstScan=true,removeShell,seenRevision=-1;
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
    removeShell=structureLayer(view,map);
    initialized=true;
   }
   if(ready&&now-last<15.5){raf=requestAnimationFrame(frame);return}
   const dt=Math.min(.067,(now-last)/1000);last=now;
   if(!paused&&ready){acc+=dt;while(acc>=1/60){step();acc-=1/60}}
   const state=sim.snapshot(),p=state.players.find(o=>o.id===player.id),u=t-start;
   p.perspective='third';state.royale.practice=false;
   if(index===4){
    if(!paused||!history.length)history.push({t,p:{...p}});
    while(history.length>1&&history[1].t<=t-delay)history.shift();
    const echo={...(history[0]?.p||p),id:'echo',name:'Remote',z:(history[0]?.p||p).z-2.5};
    echo.y=groundAt(map,echo.x,echo.z);state.players.push(echo);
    $('section').textContent='Near • You     /     Far • Remote';
   }
   if(index===3){const line=sim.builds.length+' built   /   '+['Pickaxe','Sprinter','Scatter'][slot];if($('section').textContent!==line)$('section').textContent=line}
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
   const stream=view.world.userData.details;
   if(stream&&seenRevision!==stream.revision){
    for(const cell of stream.cells)expandDetail(cell.detail);
    seenRevision=stream.revision;
   }
   view.update(state,p,p,paused?0:dt,true,false,profile);
   if(!ready&&!view.mapBuild&&!view.mapCompile){ready=true;$('aside').style.opacity='0'}
   raf=requestAnimationFrame(frame);
  }catch(error){console.error(error);exit();throw error}
 }
 function exit(){
  if(closed)return;closed=true;events.abort();cancelAnimationFrame(raf);
  removeShell?.();anchor.replaceWith(canvas);Object.assign(view,saved);view.cameraBoom=null;view.resize();
  if(!wasFull&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  panel.close();panel.remove();onExit();
 }
 story.forEach(([title],i)=>{const b=document.createElement('button');b.title=title;b.setAttribute('aria-label',title);b.onclick=()=>chapter(i);$('nav').append(b)});
 $('#back').onclick=()=>chapter(index-1);$('#next').onclick=()=>chapter(index+1);
 $('#reset').onclick=()=>chapter(index);$('#exit').onclick=exit;$('#pause').onclick=pause;$('#clean').onclick=toggle;
 $('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>status('Use browser full screen'));
 panel.oncancel=exit;
 const listen=(target,name,fn)=>target.addEventListener(name,fn,{capture:true,signal:events.signal});
 listen(window,'keydown',key);listen(window,'keyup',key);listen(window,'blur',()=>held.clear());
 listen(canvas,'pointerdown',e=>{e.stopImmediatePropagation();drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)});
 listen(canvas,'lostpointercapture',()=>drag=null);
 listen(canvas,'pointermove',e=>{if(drag){angle+=(drag[0]-e.clientX)*.006;pitch=Math.max(-.75,Math.min(.5,pitch+(drag[1]-e.clientY)*.004));drag=[e.clientX,e.clientY]}});
 listen(canvas,'wheel',e=>zoom=Math.max(.7,Math.min(2,zoom+e.deltaY*.001)));
 listen(canvas,'dblclick',toggle);
 canvas.before(anchor);panel.prepend(canvas);document.body.append(panel);panel.showModal();
 view.settings={...saved.settings,perspective:'third',quality:'high',fpsLimit:60};
 view.cinematic=null;view.resize();chapter(0);last=performance.now();raf=requestAnimationFrame(frame);
}
