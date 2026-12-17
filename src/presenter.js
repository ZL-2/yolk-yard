import * as T from 'three';
import {ROYALE_MAP as map} from './royale-map.js';
import {groundAt} from './terrain.js';

const chapters=[
['01   /   THE EXPERIMENT','Could AI do it alone?','Is AI advanced enough to code an entire, high quality and immersive video game by itself?', '0:00–0:35 • Introduce yourself. I already knew how to use AI tools. I wanted to push them further by creating a game I could actually play with friends. My goals were six modes, polished graphics and 25 simultaneous players. These were targets.'],
['02   /   RESEARCH','From an idea to a test','I read about AI in games, studied another creator’s coding experiment and started testing my own ideas.', '0:35–1:15 • Explain how you found the articles. Capitol Technology University and The CEO Views covered AI in games. XDA described building a game with Claude Code. Share one specific takeaway from your reading. I brainstormed with ChatGPT and compared other online games. Reading alone couldn’t tell me if my version would work at school.'],
['03   /   RAVEL COAST','Choose a landing spot','A live 3D model built from the terrain and structures of Frontier Royale.', '1:15–2:00 • Ask for a show of hands for the town or docks. Select one, drag to orbit and scroll to zoom. Explain the winter update and how you judged the graphics. This is a simplified map rendering.'],
['04   /   FIELD TEST','Build a way up','Move the gold marker, place a ramp and switch tools. This practice model runs locally.', '2:00–3:00 • Use WASD to move. Press B to build, I to cycle inventory and R to reset. Ask the class where to place the next piece. Explain how movement, inventory and placement must work together, and how you tested building in tight spaces.'],
['05   /   MULTIPLAYER','Why is one player behind?','Both markers follow the same path. Add a delay to see what a second computer might receive.', '3:00–4:00 • Toggle the simulated delay. Gold is local, cyan is remote. These are illustrative timings. I tried connecting computers on school Wi-Fi, collected test results, gave them to AI and tried its changes. Explain one failed attempt. Getting connected and keeping play smooth were separate problems.'],
['06   /   COMMUNITY','What would you fix first?','Players wanted new things to do. Every new feature also had to run smoothly with friends.', '4:00–4:45 • Ask the class to choose. Discuss Think Tank feedback on new features versus polishing gameplay. Explain the Frontier Cup, lag during a real tournament and one change you made after feedback. How could I keep players coming back?'],
['07   /   THE VERDICT','AI needed a teammate.','AI could write the code. I still had to design the game, test it with friends and decide what worked.', '4:45–5:30 • Give your answer in your own words. Compare the results with the original goals using only confirmed numbers. What did you still hope to learn? Could AI test a full lobby on its own? Explain how this changes your next project or interest in programming.']
];
export function present(onExit){
 const wasFull=!!document.fullscreenElement;
 const panel=document.createElement('dialog');
 panel.id='rfshow';
 panel.innerHTML=`<style>
 #rfshow{margin:0;padding:0;border:0;width:100vw;height:100dvh;max-width:none;max-height:none;overflow:hidden;background:#091625;color:#f5fbff;font:500 clamp(14px,1.4vw,24px)/1.4 system-ui;text-align:left}
 #rfshow *{box-sizing:border-box}
 #rfshow canvas,#rfshow .veil{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
 #rfshow .veil{pointer-events:none;background:linear-gradient(90deg,#061321fa,#071528db 26%,transparent 69%),linear-gradient(0deg,#061423eb,transparent 24%,transparent 80%,#071323b0)}
 #rfshow header,#rfshow footer{position:absolute;left:5%;right:5%;display:flex;align-items:center;gap:.6em}
 #rfshow header{top:4%;letter-spacing:.16em;font-weight:900}
 #rfshow footer{bottom:5%}
 #rfshow button{width:auto;height:auto;margin:0;min-width:0;padding:.74em 1em;color:white;background:#102438ed;border:1px solid #ffffff50;border-radius:6px;font:700 .78em system-ui;cursor:pointer;box-shadow:none;transform:none;text-transform:none;letter-spacing:0}
 #rfshow button:hover,#rfshow button:focus-visible,#rfshow .hot{background:#ffce62;color:#0b1925}
 #rfshow main{position:absolute;left:5%;top:48%;transform:translateY(-50%);width:39%;max-height:67%;overflow:auto}
 #rfshow h1{font:950 clamp(32px,5.3vw,112px)/.98 system-ui;letter-spacing:-.06em;margin:.28em 0;color:white;text-transform:none}
 #rfshow small{font:800 .73em monospace;color:#ffce62;letter-spacing:.14em}
 #rfshow p{font:500 1em/1.45 system-ui;color:#deecf6;margin:1em 0}
 #rfshow article{display:flex;flex-wrap:wrap;gap:.4em}
 #rfshow output{display:block;font:bold .78em monospace;color:#84f5ee;margin-top:1em}
 #rfshow i{height:4px;background:#ffce62;position:absolute;bottom:0;left:0;transition:width .4s}
 #rfshow time{margin-left:auto;font:700 .9em monospace}
 </style><div class="veil"></div><header>RAVELFRONT <time></time><button id="notes">Notes ↗</button><button id="full">Full screen</button><button id="exit">Exit</button></header><main><small></small><h1></h1><p></p><article></article><output></output></main><footer><button id="back">← Back</button><button id="pause">Pause</button><button id="reset">Replay</button><button class="hot" id="next" style="margin-left:auto">Next →</button></footer><i></i>`;
 const $=s=>panel.querySelector(s);
 const renderer=new T.WebGLRenderer({antialias:true}), canvas=renderer.domElement;
 panel.prepend(canvas);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.3,1100);
 scene.background=new T.Color(0xa6d5eb);
 scene.fog=new T.FogExp2(0xb4dbec,.004);
 const sun=new T.DirectionalLight(0xffdfab,2.25);
 sun.position.set(-80,90,45);
 scene.add(sun,new T.HemisphereLight(0xfffaff,0x5474ae,1.65));
 const land=new T.PlaneGeometry(512,512,160,160).rotateX(-Math.PI/2),v=land.attributes.position;
 for(let j=0;j<v.count;j++)v.setY(j,groundAt(map,v.getX(j),v.getZ(j)));
 land.computeVertexNormals();
 scene.add(new T.Mesh(land,new T.MeshStandardMaterial({color:0xbdd6e0,flatShading:true})));
 const cube=new T.BoxGeometry(),mat=new T.MeshLambertMaterial();
 function batch(geometry,list){
  const mesh=new T.InstancedMesh(geometry,mat,list.length),m=new T.Matrix4();
  list.forEach(([x,y,z,w,h,d,c],j)=>{mesh.setMatrixAt(j,m.makeScale(w,h,d).setPosition(x,y,z));mesh.setColorAt(j,new T.Color(c))});
  scene.add(mesh);
 }
 batch(cube,[[0,.06,0,1400,.8,1400,0x287995],...map.boxes.filter(b=>b.kind!=='tree').map(b=>[b.x,(b.y||0)+b.h/2,b.z,b.w,b.h,b.d,b.kind==='roof'?0x305371:b.color==='crate'?0xcb814a:0x849bab])]);
 batch(new T.ConeGeometry(.5,1,7),map.trees.map(t=>[t.x,(t.y||0)+t.h*.54,t.z,t.h*.56,t.h,t.h*.56,0x286066]));
 const lab=new T.Group();scene.add(lab);lab.position.y=150;
 function block(w,h,d,color){
  const o=new T.Mesh(cube,new T.MeshStandardMaterial({color}));o.scale.set(w,h,d);lab.add(o);return o;
 }
 block(23,.5,17,0x132a42).position.y=-.27;
 lab.add(new T.GridHelper(22,22,0x699cbc,0x426483));
 const gold=block(.85,1.7,.85,0xffac12),blue=block(.88,1.6,.88,0x00ffff);
 const builds=Array.from({length:9},()=>block(2,.18,2.8,0xffbb57));
 let index=0,elapsed=0,total=0,last=performance.now(),paused=false,notes,raf,angle=0,zoom=1,place=0,delay=0,item=0,count=0,drag,closed=false;
 const sites=[0,3,2].map(k=>map.districts[k]);
 const clock=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
 function sync(){
  if(notes&&!notes.closed)notes.document.body.innerText=chapters[index][0]+'\n\n'+chapters[index][3]+'\n\nNext • '+(chapters[index+1]?.[1]||'Finish');
 }
 function action(label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;$('article').append(b)}
 function status(s){$('output').textContent=s}
 function inventory(){status(['Ramp','Wall','Floor'][item]+'   /   '+(9-count)+' pieces left')}
 function build(){
  if(count===9)return;
  const b=builds[count++];b.visible=true;b.rotation.x=item===0?Math.PI/4:0;
  b.scale.set(2,item===1?2:.18,item===0?2.8:item===1?.2:2);
  b.position.set(gold.position.x,item===2?.1:1,gold.position.z-1.5);inventory();
 }
 function cycle(){item=(item+1)%3;inventory()}
 function chapter(n){
  if(n===7)return exit();
  index=Math.max(0,n);elapsed=angle=place=count=item=delay=0;zoom=1;
  const [a,b,c]=chapters[index];
  $('small').textContent=a;$('h1').textContent=b;$('p').textContent=c;
  $('article').replaceChildren();status('');$('i').style.width=(index+1)*100/7+'%';
  $('#next').textContent=index===6?'Finish ✓':'Next →';
  $('main').animate([{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}],{duration:320});
  canvas.style.visibility=index===0||index===6?'hidden':'visible';
  panel.style.background="center / cover url('./loading/season-one-172.webp') #091625";
  lab.visible=index===3||index===4;blue.visible=index===4;gold.position.set(0,.85,2);
  builds.forEach(o=>o.visible=false);
  if(index===0)status('ZACH LASKIN   /   I-SEARCH');
  if(index===1)['Capitol Technology University','The CEO Views','XDA'].forEach((name,j)=>action(name,()=>status(['AI and the future of game development','NPCs and procedural worlds','Building a game with Claude Code'][j])));
  if(index===2)sites.forEach((s,j)=>action(s.name,()=>{place=j;zoom=.75;status(s.name+' • Drag to orbit')}));
  if(index===3){action('Build · B',build);action('Switch · I',cycle);action('Move · WASD',()=>move('w'));inventory()}
  if(index===4){for(const d of [0,200,500])action(d+' ms',()=>{delay=d;status('Simulated delay • '+d+' ms')});status('Gold • local     Cyan • remote')}
  if(index===5){action('Smoother matches',()=>status('Frontier Cup • reducing multiplayer lag'));action('New features',()=>status('Winter update • new items and scenery'))}
  sync();
 }
 function move(k){
  const p=gold.position;
  p.x=T.MathUtils.clamp(p.x+(k==='d')-(k==='a'),-8,8);
  p.z=T.MathUtils.clamp(p.z+(k==='s')-(k==='w'),-5,6);
 }
 function pause(){paused=!paused;$('#pause').textContent=paused?'Resume':'Pause'}
 function exit(){
  if(closed)return;closed=true;cancelAnimationFrame(raf);
  window.removeEventListener('keydown',key,true);window.removeEventListener('resize',resize);
  if(notes&&!notes.closed)notes.close();
  scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose()});
  if(!wasFull&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});renderer.dispose();renderer.forceContextLoss();panel.close();panel.remove();onExit();
 }
 function key(e){
  e.stopImmediatePropagation();if(e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key.toLowerCase();if(k==='tab'||k==='enter')return;
  e.preventDefault();if(e.repeat&&!['a','s','d','w'].includes(k))return;
  if(k==='escape')exit();else if(k==='arrowright')chapter(index+1);else if(k==='arrowleft')chapter(index-1);
  else if(k===' ')pause();else if(k==='r')chapter(index);
  else if(index===3){if(k==='b')build();else if(k==='i')cycle();else move(k)}
 }
 function resize(){
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(2300000/(innerWidth*innerHeight))));
  renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;
  camera.setViewOffset(innerWidth,innerHeight,-innerWidth*.18,0,innerWidth,innerHeight);
 }
 function draw(now){
  const dt=Math.min(.1,(now-last)/1000);last=now;
  if(!paused){elapsed+=dt;total+=dt}
  const stamp=clock(total);if($('time').textContent!==stamp)$('time').textContent=stamp;
  const site=sites[index===2?place:[0,2,0,0,0,1,0][index]];
  const t=angle+(lab.visible ? .38:elapsed*.055+.6),r=zoom*(lab.visible?22:[95,65,58,0,0,78,137][index]);
  const x=lab.visible?0:site.x,z=lab.visible?0:site.z,y=lab.visible?150:groundAt(map,x,z)+3;
  camera.position.set(x+r*Math.sin(t),y+r*(lab.visible ? .65:.48),z+r*Math.cos(t));camera.lookAt(x,y,z);
  if(index===4){gold.position.set(7*Math.sin(elapsed*1.6),.85,0);blue.position.set(7*Math.sin((elapsed-delay/1000)*1.6),.85,-2)}
  if(index!==0&&index!==6)renderer.render(scene,camera);raf=requestAnimationFrame(draw);
 }
 canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)};
 canvas.onlostpointercapture=()=>drag=null;
 canvas.onpointermove=e=>{if(drag!=null){angle+=(drag-e.clientX)*.008;drag=e.clientX}};
 canvas.onwheel=e=>zoom=T.MathUtils.clamp(zoom+e.deltaY*.001,.5,2);
 $('#notes').onclick=()=>{
  if(!notes||notes.closed)notes=window.open('','_blank','popup,width=470,height=420');
  if(!notes)return status('Allow popups to open notes');
  notes.document.body.style.cssText='background:#091625;color:white;font:22px/1.45 system-ui;padding:24px';sync();
 };
 $('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>status('Use browser full screen'));
 $('#back').onclick=()=>chapter(index-1);$('#next').onclick=()=>chapter(index+1);
 $('#pause').onclick=pause;$('#reset').onclick=()=>chapter(index);$('#exit').onclick=exit;
 panel.oncancel=exit;document.body.append(panel);panel.showModal();
 window.addEventListener('keydown',key,true);window.addEventListener('resize',resize);
 resize();chapter(0);draw(performance.now());
}
