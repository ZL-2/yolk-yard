import {Recordings,playCue,trigger,beds,guns} from './coast-recordings.js';
import {updateHelicopterAudio} from './helicopter-audio.js';
import {ZombieSamples} from './zombies-samples.js';
import {ZOMBIE_SOUNDS,updateZombiesAudio} from './zombies-audio.js';
import {AdaptiveScore} from './adaptive-score.js';
import {bulletPass} from './sound-spatial.js';
import {wallDistance,candidates,boxTop} from './physics.js';
import {LobbyMusic} from './lobby-music.js';
import {BossVoiceAudio} from './boss-voice-audio.js';
import {FieldSamples,birdLocation} from './field-samples.js';
import {wonRoyale} from './teams.js';
// Cached field/voice samples supplement the procedural firearm and action cues.
import {FIREARM_SOUNDS,synthesizeShot,reloadSequence} from './firearm-audio.js';
import {gun} from './data.js';
import {getMap} from './maps.js';
import {ITEMS} from './royale-data.js';
const note=(f,d=.12,v=.12,w='sine',to=0,at=0)=>({f,d,v,w,to,at});
const noise=(f,d=.15,v=.15,at=0)=>({noise:true,f,d,v,at});
export const SOUND_CUES={...ZOMBIE_SOUNDS,
 'blackout-siren':Array.from({length:4},(_,i)=>note(430,.68,.13,'triangle',860,i*.76)),
 'helicopter-speaker-on':[note(660,.09,.12,'triangle'),note(880,.12,.1,'triangle',0,.1)],
 'helicopter-speaker-off':[note(660,.1,.1,'triangle',330)],
 'uplink-active':[note(392,.18,.05,'triangle'),note(587,.2,.06,'sine',0,.18),note(784,.5,.05,'sine',0,.4),noise(1600,.22,.025,.36)],
 'uplink-secured':[note(523,.18,.055),note(659,.22,.065,'sine',0,.14),note(784,.3,.065,'sine',0,.28),note(1046,.65,.05,'sine',0,.45)],
 'field-medal':[note(880,.09,.055),note(1174,.18,.055,'triangle',0,.08),note(1760,.42,.035,'sine',0,.2)],
 'field-order':[noise(1800,.08,.045),note(440,.13,.045),note(554,.16,.05,'sine',0,.12),note(880,.42,.06,'sine',0,.28)],
 'impact-metal':[noise(5300,.055,.08),note(1740,.14,.045,'sine',950),note(2900,.07,.02,'sine',0,.03)],
 'impact-glass':[noise(6200,.16,.06),note(3600,.08,.025,'sine',1900),noise(4800,.12,.025,.12)],
 'impact-water':[noise(600,.15,.08),noise(2600,.19,.035,.035)],
 'world-ping':[note(740,.08,.08),note(1110,.13,.055,'sine',0,.065)],
 'danger-ping':[note(960,.09,.10,'triangle',580),note(960,.12,.075,'triangle',580,.14)],
 'teammate-down':[note(340,.18,.065,'triangle',170),note(250,.23,.06,'triangle',140,.19)],
 'revive-complete':[note(440,.12,.06),note(660,.18,.07,'sine',0,.12),note(880,.25,.06,'sine',0,.24)],
 'pump-action':[noise(1700,.075,.11),noise(800,.055,.1,.09),note(330,.035,.045,'triangle',100,.12)],
 'bolt-action':[noise(3300,.075,.075),noise(700,.065,.08,.12),note(850,.04,.045,'sine',230,.15)],
 'launcher-open':[noise(430,.18,.10),note(165,.08,.06,'triangle',70,.08)],
 'cell-seat':[noise(900,.065,.07),note(880,.08,.035,'sine',440,.04)],
 'slide-scrape':[noise(580,.28,.065),noise(2200,.17,.025)],
 'ui-select':[note(660,.05,.05),note(990,.07,.04,'sine',0,.035)],
 'ui-back':[note(440,.07,.055,'sine',280)],
 'ui-error':[note(180,.15,.06,'triangle',90)],
 'queue-found':[note(440),note(554,.15,.1,'sine',0,.1),note(660,.23,.1,'sine',0,.2)],
 'public-join':[note(523,.12,.055,'sine'),note(784,.18,.06,'sine',0,.13)],
 'shadowstep':[note(160,.15,.1,'triangle',920),note(880,.18,.075,'sine',120,.03)],
 'countdown':[note(800,.07,.07)],'round-start':[note(330,.15),note(440,.16,.12,'triangle',0,.13),note(660,.4,.12,'sine',0,.25)],
 'transport-horn':[note(196,.55,.1,'sawtooth',220),note(294,.6,.055,'triangle')],
 'transport-exit':[noise(600,.45,.18),note(320,.23,.07,'sine',100)],
 'glider-deploy':[noise(1200,.35,.2),note(180,.16,.1,'triangle',65),noise(3300,.08,.1,.15)],
 'glider-flap':[noise(800,.28,.05)],'glider-cut':[noise(2400,.12,.08),note(280,.08,.08,'triangle',100)],
 jump:[noise(850,.1,.07),note(180,.1,.055,'sine',350)],
 land:[noise(220,.18,.14),note(90,.13,.1,'triangle',40)],
 'stamina-empty':[noise(420,.28,.065),note(150,.09,.04,'sine',80)],
 'stamina-ready':[note(470,.075,.035),note(680,.1,.035,'sine',0,.1)],
 'weapon-swap':[noise(2100,.07,.055),note(390,.045,.035,'triangle',160)],
 'weapon-empty':[noise(3000,.035,.05),note(850,.025,.03,'square',300)],
 'reload-out':[noise(1300,.11,.085),note(230,.055,.05,'triangle',110)],
 'reload-in':[noise(1700,.09,.11),note(380,.04,.06,'square',90)],
 'reload-bolt':[noise(2700,.1,.085),noise(500,.05,.075,.065)],
 'shell-casing':[note(2100,.07,.015,'sine',1200,.05),noise(4500,.025,.025,.05)],
 'bullet-flyby':[noise(4500,.12,.07),note(1700,.08,.035,'sine',300)],
 'impact-stone':[noise(3100,.075,.09),note(350,.05,.04,'triangle',160)],
 'impact-wood':[noise(800,.1,.07),note(210,.08,.04,'triangle',70)],
 ricochet:[note(2200,.18,.055,'sine',650),noise(4200,.04,.04)],
 'shield-hit':[note(950,.13,.085,'sine',350),noise(3000,.08,.055)],
 'shield-break':[note(1700,.27,.09,'sine',190),noise(4700,.3,.1),note(2300,.12,.04,'sine',900,.06)],
 'health-hit':[noise(350,.09,.08),note(170,.07,.08,'triangle',75)],
 'chest-hum':[note(523,.8,.016),note(784,.8,.009)],
 'chest-search':[note(440,.5,.035),note(554,.5,.02),noise(1500,.2,.035)],
 'pickaxe-swing':[noise(1100,.14,.12)],
 'build-place':[noise(650,.1,.18),note(190,.1,.1,'triangle',80)],
 'harvest-hit':[noise(950,.09,.2),note(230,.07,.08,'triangle',100)],
 'door-open':[noise(450,.12,.07),note(160,.09,.025,'triangle',220)],
 'door-close':[noise(240,.12,.1),note(90,.08,.035,'sine',60)],
 'vault-unlock':[note(440,.15,.06),note(660,.18,.06,'sine',0,.18),noise(200,.5,.08,.35)],
 'vault-opening':[noise(100,.18,.12,.1),note(65,.38,.07,'triangle',55,.28),noise(210,1.55,.08,.65),note(48,1.5,.055,'triangle',38,.65),noise(85,.22,.13,2.22)],
 'spike-stick':[noise(2300,.19,.11),note(720,.22,.06,'triangle',180)],
 'spike-burst':[noise(800,.34,.17),note(120,.28,.13,'sawtooth',45)],
 'helicopter-impact':[noise(180,.24,.16),note(78,.3,.12)],
 'helicopter-failing':[note(720,.35,.12,'square',450)],
 'vehicle-enter':[noise(280,.08,.075),note(90,.2,.045,'triangle',140)],
 'vehicle-exit':[noise(500,.09,.04),note(100,.1,.03)],
 'vehicle-destroyed':[noise(70,.6,.21),noise(1300,.22,.075,.07)],
 'traversal-grab':[noise(1800,.08,.065),note(240,.1,.03,'triangle',320)],
 'grappler-fire':[noise(1700,.08,.12),note(240,.18,.09,'triangle',780),noise(3000,.5,.03,.05)],
 'grappler-latch':[noise(400,.12,.1),note(130,.09,.07,'triangle',70)],
 'grappler-return':[note(740,.3,.05,'triangle',180),noise(1400,.25,.035)],
 'chest-open':[noise(750,.25,.14),note(523,.2,.1),note(659,.22,.1,'sine',0,.12),note(784,.3,.1,'sine',0,.24),note(1046,.5,.08,'sine',0,.36)],
 'ammo-pickup':[noise(2800,.08,.055),note(650,.07,.05,'triangle',950)],
 'item-drop':[noise(500,.09,.065),note(200,.08,.035,'sine',90)],
 'use-cancel':[note(260,.08,.035,'sine',160)],
 'impulse':[note(100,.4,.17,'sine',550),noise(850,.38,.12)],
 launch:[noise(320,.3,.16),note(120,.5,.12,'triangle',700)],
 'supply-incoming':[note(740,.18,.06),note(980,.23,.07,'sine',0,.22),noise(550,.7,.03)],
 'supply-cut':[noise(1100,.12,.12),note(220,.16,.07,'triangle',70),noise(420,.45,.035)],
 'supply-land':[noise(200,.35,.18),note(80,.2,.1,'triangle',40)],
 'storm-reveal':[note(330,.25,.07),note(277,.3,.07,'sine',0,.22),note(220,.5,.07,'sine',0,.44)],
 'storm-closing':[note(240,.32,.1,'triangle',160),note(190,.4,.08,'triangle',120,.32),noise(600,.65,.04)],
 'storm-enter':[noise(900,.5,.12),note(220,.45,.06,'sine',90)],
 'storm-exit':[noise(2000,.23,.05),note(440,.17,.05,'sine',800)],
 'storm-tick':[noise(400,.12,.035),note(110,.1,.035,'sine',80)],
 elimination:[note(740,.15,.08),note(1108,.25,.07,'triangle',0,.11)],
 'operator-down':[noise(250,.22,.08),noise(700,.12,.035,.08)],
 'barrel-break':[noise(300,.35,.12),note(620,.18,.08,'sine',250)],
 'step-soil':[noise(380,.085,.042),noise(1900,.055,.015)],
 'step-wood':[noise(650,.07,.042),note(130,.04,.018,'triangle',85)],
 'step-metal':[noise(1350,.065,.035),note(530,.04,.015,'sine',270)],
 'step-stone':[noise(930,.06,.045),noise(2300,.035,.015)],
 'spectator-switch':[noise(2400,.09,.025),note(520,.08,.04,'sine',780)],
 'top-ten':[note(440,.12,.055),note(587,.18,.06,'sine',0,.12),note(880,.25,.05,'sine',0,.24)],
 'final-duel':[note(196,.25,.08,'triangle'),note(294,.3,.07,'triangle',0,.2),note(392,.4,.08,'triangle',0,.4)],
 victory:[note(523,.23,.10,'triangle'),note(659,.23,.10,'triangle',0,.2),note(784,.25,.10,'triangle',0,.4),note(1046,.9,.1,'sine',0,.65),note(659,.9,.05,'sine',0,.65)],
 defeat:[note(392,.25,.06),note(330,.25,.06,'sine',0,.23),note(262,.5,.06,'sine',0,.46)],
 'ambient-bird':[note(1800,.11,.02,'sine',2500),note(2100,.16,.018,'sine',1500,.2)],
 'ambient-bell':[note(740,1.6,.025),note(1110,1.3,.009)],
};
for(let i=0;i<5;i++)SOUND_CUES['pickup-'+i]=[note(460+i*100,.1,.08),note(690+i*130,.16,.06,'sine',0,.07),...(i>1?[note(920+i*100,.25,.05,'sine',0,.16)]:[])];
for(const [i,id]of Object.keys(ITEMS).entries()){
 SOUND_CUES['use-'+id]=id==='bandage'?[noise(2200,.5,.08)]:id==='medkit'?[noise(1800,.22,.07),note(660,.1,.04)]:['mini','flask'].includes(id)?[noise(550,.35,.055),note(320+i*40,.25,.05,'sine',550)]:[noise(1200,.12,.055),note(400+i*30,.1,.05)];
 SOUND_CUES['complete-'+id]=id==='impulse'?SOUND_CUES.impulse:id==='launchpad'?SOUND_CUES.launch:[note(550+i*35,.16,.075),note(830+i*35,.2,.06,'sine',0,.11),noise(2100,.16,.045)];
}
export const SHOT_PALETTE={sprinter:[145,1200,.15],scatter:[78,700,.25],needle:[62,2100,.33],zipper:[210,1900,.10],thumper:[52,500,.45],anchor:[100,1100,.19],duet:[185,1800,.14],pip:[240,1800,.12],peeper:[105,2500,.21],doubleyolk:[95,900,.21],comet:[520,2400,.18]};
export class Sound {
 constructor(){this.score=new AdaptiveScore(this);this.occlusion=new Map();this.lobbyMusic=new LobbyMusic();this.ctx=null;this.volume=.45;this.effectsVolume=.85;this.ambienceVolume=.5;this.musicVolume=.3;this.enabled=true;this.voices=new Set();this.loops=new Map();this.cooldowns=new Map();this.listener=null;this.clock=0;this.lastAlive=0;this.wasStorm=false;this.wasExhausted=false;this.reloadTimers=[];this.bossAudio=new BossVoiceAudio(this);this.fieldSamples=new FieldSamples(this);this.zombieSamples=new ZombieSamples(this);}
 unlock(){
  this.lobbyMusic.unlock();
  if(!this.ctx){const Audio=window.AudioContext||window.webkitAudioContext;if(Audio){this.ctx=new Audio();this.recordings=new Recordings(this.ctx);for(const name of ['interface','combat','extra','foley','boots'])this.recordings.load(name);this.master=this.ctx.createGain();this.compressor=this.ctx.createDynamicsCompressor();this.master.connect(this.compressor).connect(this.ctx.destination);this.scoreBus=this.ctx.createGain();this.scoreBus.gain.value=0;this.scoreBus.connect(this.master);this.master.gain.value=this.volume;const size=this.ctx.sampleRate*2;this.noiseBuffer=this.ctx.createBuffer(1,size,this.ctx.sampleRate);const a=this.noiseBuffer.getChannelData(0);let seed=12345;for(let i=0;i<size;i++){seed=(seed*1664525+1013904223)>>>0;a[i]=seed/2147483648-1;}}}
  this.ctx?.resume().catch(()=>{});
  if(this.recordings&&!this.worldLoad)this.worldLoad=this.recordings.load('world')?.then(b=>{if(!b)this.fieldSamples.load()});
 }
 setVolumes(settings){this.volume=settings.volume??this.volume;this.effectsVolume=settings.effectsVolume??.85;this.ambienceVolume=settings.ambienceVolume??.5;this.musicVolume=settings.musicVolume??.3;this.lobbyMusic.setVolume(this.enabled?this.volume*this.musicVolume:0);if(this.master)this.master.gain.setTargetAtTime(this.enabled?this.volume:0,this.ctx.currentTime,.03);}
 updateLobby(inLobby,dt,hidden=false){this.lobbyMusic.update(inLobby,dt,hidden);}
 spatial(position){
  if(!position||!this.listener)return {gain:1,pan:0};
  const dx=position.x-this.listener.x,dz=position.z-this.listener.z,dy=(position.y||0)-(this.listener.y||0),d=Math.hypot(dx,dy,dz),radius=position.radius||65;
  if(d>=radius)return {gain:0,pan:0};
  return {gain:(1-d/radius)**2/(1+(d/22)**1.1),pan:Math.max(-.95,Math.min(.95,(dx*Math.cos(this.listener.yaw)-dz*Math.sin(this.listener.yaw))/Math.max(1,d)))};
 }
 layer(p,position,category='effects',scale=1){
  if(!this.ctx||!this.enabled||this.volume<=0||this.voices.size>=56)return;
  const c=this.ctx,at=c.currentTime+(p.at||0),sp=this.spatial(position),volume=p.v*scale*sp.gain*(category==='score'?1:category==='music'?this.musicVolume:category==='ambience'?this.ambienceVolume:this.effectsVolume);
  if(volume<.0002)return;
  let source,filter;
  if(p.noise){source=c.createBufferSource();source.buffer=this.noiseBuffer;filter=c.createBiquadFilter();filter.type='bandpass';filter.frequency.value=p.f;filter.Q.value=.7;source.connect(filter);}
  else{source=c.createOscillator();source.type=p.w||'sine';source.frequency.setValueAtTime(p.f,at);if(p.to)source.frequency.exponentialRampToValueAtTime(Math.max(20,p.to),at+p.d);}
  const gain=c.createGain(),pan=c.createStereoPanner();pan.pan.value=sp.pan;
  gain.gain.setValueAtTime(.0001,at);gain.gain.linearRampToValueAtTime(volume,at+Math.min(p.d*.5,p.attack||.004));gain.gain.exponentialRampToValueAtTime(.0001,at+p.d);
  (filter||source).connect(gain).connect(pan).connect(category==='score'?(this.scoreBus||this.master):this.master);this.voices.add(source);
  source.onended=()=>{this.voices.delete(source);source.disconnect();filter?.disconnect();gain.disconnect();pan.disconnect();};
  source.start(at);source.stop(at+p.d+.01);return source;
 }
 cue(id,position=null,scale=1){
  if(!this.recordings?.data.has("boots")&&this.zombieSamples.play(id,position,scale))return;
  const preset=SOUND_CUES[id];if(!preset){if(id.startsWith('z-'))playCue(this,id,position,scale,'effects');return;}
  const category=id==='victory'||id==='defeat'?'music':id.startsWith('ambient')?'ambience':'effects';
  const key=id+(position?Math.round(position.x/5)+':'+Math.round(position.z/5):'');
  if((this.cooldowns.get(key)||0)>this.clock)return;this.cooldowns.set(key,this.clock+.05);
  const radius=id==='blackout-siren'?125:id.startsWith('step-')?26:id.includes('chest')?16:id.includes('impact')||id.includes('hit')||id==='ricochet'?30:(id==='supply-land'||id==='supply-cut')?110:id==='ambient-bell'?95:id.includes('glider')?24:id==='land'||id==='jump'?20:45;
  if(playCue(this,id,position?{...position,radius}:null,scale,category)){
   if(category==='music'||id.startsWith('step-')||id.startsWith('ambient'))return;
   scale*=.28;
  }
  preset.forEach(p=>this.layer(p,position?{...position,radius}:null,category,scale));
 }
 tone(freq,duration=.09,type='sine',volume=.15,end=0){this.layer(note(freq,duration,volume,type,end));}
 shot(id,distance=0,position=null,suppressed=false){
  if(!this.ctx||!this.enabled||this.voices.size>=56||distance>190)return;
  if(distance<7)this.score.activity();
  const spec=FIREARM_SOUNDS[id]||FIREARM_SOUNDS.sprinter,sp=this.spatial(position?{...position,radius:id==='thumper'?190:['needle','anchor','peeper'].includes(id)?170:125}:null),volume=(suppressed?.19:.5)*this.effectsVolume*sp.gain/(position?1:1+distance/15);if(volume<.0002)return;
  this.shotBuffers??=new Map();const variant=(this.shotCounter=(this.shotCounter||0)+1)%3,key=id+':'+variant;
  const clip=this.recordings?.get(suppressed?'c6':guns[id]);
  if(!clip&&!this.shotBuffers.has(key)){const wave=synthesizeShot(id,this.ctx.sampleRate,variant),buffer=this.ctx.createBuffer(1,wave.length,this.ctx.sampleRate);buffer.getChannelData(0).set(wave);this.shotBuffers.set(key,buffer);}
  const source=this.ctx.createBufferSource(),gain=this.ctx.createGain(),pan=this.ctx.createStereoPanner(),filter=this.ctx.createBiquadFilter();source.buffer=clip?.buffer||this.shotBuffers.get(key);
  if(clip)source.playbackRate.value=Math.max(.78,Math.min(1.22,1+(spec.body-110)*.0016))+(variant-1)*.024;
  let blocked=false;
  if(position&&this.listener&&this.worldMap&&distance>6){
   const cell=Math.round(position.x/6)+':'+Math.round(position.z/6),cached=this.occlusion.get(cell);
   blocked=cached?.blocked||false;
   if((!cached||cached.until<this.clock)&&this.clock>=(this.nextOcclusionAt||0)){
    this.nextOcclusionAt=this.clock+.04;const o={x:this.listener.x,y:this.listener.y+1.5,z:this.listener.z},dx=position.x-o.x,dy=(position.y||0)-o.y,dz=position.z-o.z,len=Math.hypot(dx,dy,dz);
    blocked=len>.1&&wallDistance(this.worldMap,o,{x:dx/len,y:dy/len,z:dz/len},len)<len-.5;
    this.occlusion.set(cell,{blocked,until:this.clock+.2});if(this.occlusion.size>64)this.occlusion.clear();
   }
  }
  gain.gain.value=volume*(blocked?.48:1);pan.pan.value=sp.pan;filter.type='lowpass';filter.frequency.value=blocked?1250:Math.max(1800,16000-distance*80);
  source.connect(filter).connect(gain).connect(pan).connect(this.master);this.voices.add(source);source.onended=()=>{this.voices.delete(source);source.disconnect();filter.disconnect();gain.disconnect();pan.disconnect();};if(clip){
   const at=this.ctx.currentTime,duration=Math.min(clip.duration/source.playbackRate.value,spec.duration*1.4);
   gain.gain.setValueAtTime(gain.gain.value,at+duration*.55);gain.gain.linearRampToValueAtTime(0,at+duration);
   source.start(at,clip.at);source.stop(at+duration);
  }else{source.start();source.stop(this.ctx.currentTime+spec.duration+.01);}
  if(distance<12&&!spec.energy&&!spec.rocket)this.cue('shell-casing',position,.4);
  if(id==='doubleyolk'&&distance<30&&!playCue(this,'pump-action',position,.55,'effects',.35))for(const p of SOUND_CUES['pump-action'])this.layer({...p,at:(p.at||0)+.35},position,'effects',.55);
 }
 death(distance=0,position=null){if(distance>38)return;if(!playCue(this,'operator-down',position,1/(1+distance/12),'effects')&&!this.fieldSamples.play('elimination',position,1/(1+distance/12)))this.cue('operator-down',position,1/(1+distance/12));}
 hit(kind='body'){
  this.score.activity();
  playCue(this,kind==='break'?'shield-break':kind==='shield'?'shield-hit':kind==='head'?'impact-metal':'health-hit',null,.52,'effects');
  const tones={body:[950,1400],shield:[620,960],head:[1400,1850],break:[1850,550],knock:[440,880]},[from,to]=tones[kind]||tones.body;
  this.layer(note(from,kind==='break'?.12:.065,.09,'sine',to));
  if(kind==='break'){this.layer(noise(4600,.18,.042));this.layer(note(2400,.17,.025,'sine',700,.03));}
  if(kind==='head')this.layer(note(2400,.1,.025,'sine',0,.035));
  if(kind==='knock')this.layer(note(1108,.10,.06,'triangle',0,.09));
 }
 pop(distance=0,position=null){if(distance>190)return;const source=position?{...position,radius:190}:null,scale=source?1:1/(1+distance/18);trigger(this,'c8',source,.65*scale,'effects',0,.95,1.45);this.layer(noise(160,.38,.25),source,'effects',scale);this.layer(note(70,.4,.17,'triangle',25),source,'effects',scale);this.layer(noise(1400,.6,.065,.07),source,'effects',scale);if(distance<18)this.score.activity();}
 pickup(){this.cue('pickup-1');}eliminate(){this.cue('elimination');}
 reload(duration=1.2,id='sprinter',empty=true){this.cancelReload();this.reloadVoices=[];for(const e of reloadSequence(id,duration,empty)){const sample=playCue(this,e.cue,null,e.scale??1,'effects',e.at);if(sample){this.reloadVoices.push(sample);continue}for(const p of SOUND_CUES[e.cue]||[]){const voice=this.layer({...p,at:e.at+(p.at||0)},null,'effects',e.scale);if(voice)this.reloadVoices.push(voice);}}}
 cancelReload(){for(const source of this.reloadVoices||[])try{source.stop();}catch{}this.reloadVoices=[];}
 loop(id,target,{freq=300,volume=.06,noise:useNoise=true,pan=0,pulse=0,category='ambience',wave='sine'}={}){
  if(!this.ctx)return;
  let loop=this.loops.get(id);
  const bed=target>0&&!loop?.sample?this.recordings?.get(beds[id]):null;
  if(bed&&loop){loop.source.stop();loop.modulator?.stop();loop.gain.disconnect();this.loops.delete(id);loop=null}
  if(!loop&&target>0){const c=this.ctx,source=bed||useNoise?c.createBufferSource():c.createOscillator(),filter=c.createBiquadFilter(),gain=c.createGain();
   if(bed){source.buffer=bed.buffer;source.loop=true;source.loopStart=bed.at;source.loopEnd=bed.at+bed.duration}
   else if(useNoise){source.buffer=this.noiseBuffer;source.loop=true;}else{source.type=wave;source.frequency.value=freq;}
   filter.type='lowpass';filter.frequency.value=freq;gain.gain.value=0;const panner=c.createStereoPanner();source.connect(filter).connect(gain).connect(panner).connect(this.master);let modulator,modulation,amplitude;if(pulse&&!bed){filter.disconnect();amplitude=c.createGain();amplitude.gain.value=.55;modulator=c.createOscillator();modulator.frequency.value=pulse;modulation=c.createGain();modulation.gain.value=.45;modulator.connect(modulation).connect(amplitude.gain);filter.connect(amplitude).connect(gain);modulator.start();}source.start(0,bed?.at||0);loop={source,filter,gain,sample:!!bed,baseFreq:freq,useNoise,panner,modulator,modulation,amplitude};this.loops.set(id,loop);
  }
  if(loop){loop.panner?.pan.setTargetAtTime(pan,this.ctx.currentTime,.1);if(loop.modulator)loop.modulator.frequency.setTargetAtTime(pulse||4,this.ctx.currentTime,.15);loop.filter.frequency.setTargetAtTime(loop.sample?Math.min(16000,4500+freq*5):freq,this.ctx.currentTime,.12);if(loop.sample)loop.source.playbackRate.setTargetAtTime(id==='helicopter-speaker'?1:Math.min(1.45,Math.max(.75,freq/Math.max(1,loop.baseFreq))),this.ctx.currentTime,.15);else if(!loop.useNoise)loop.source.frequency.setTargetAtTime(freq,this.ctx.currentTime,.12);loop.gain.gain.setTargetAtTime(Math.max(0,target)*volume*(loop.sample?1.7:1)*(category==='effects'?this.effectsVolume:this.ambienceVolume),this.ctx.currentTime,.3);if(!target){if(!loop.silentAt)loop.silentAt=this.clock;if(this.clock-loop.silentAt>1.5){loop.source.stop();loop.source.disconnect();loop.filter.disconnect();loop.gain.disconnect();loop.panner?.disconnect();loop.modulator?.stop();loop.modulator?.disconnect();loop.modulation?.disconnect();loop.amplitude?.disconnect();this.loops.delete(id);}}else loop.silentAt=0;}
 }
 stopWorld(){this.score.stop();this.occlusion.clear();this.bossAudio.stop();this.fieldSamples.stop();this.zombieSamples.stop();for(const loop of this.loops.values()){loop.source.stop();loop.source.disconnect();loop.filter.disconnect();loop.gain.disconnect();loop.panner?.disconnect();loop.modulator?.stop();loop.modulator?.disconnect();loop.modulation?.disconnect();loop.amplitude?.disconnect();}this.loops.clear();this.stepClocks?.clear();this.wasStorm=false;this.lastAlive=0;this.lastStormTick=null;this.nextBirdAt=this.clock+8;}
 event(e,me,state){
  if(e.type==='z-cue'){if(e.player&&e.player!==me?.id&&e.x===undefined)return;this.cue('z-'+e.cue,e.x===undefined?null:e,e.cue==='attack'?.55:1);return;}
  if(e.type==='boss-voice'){const listener=me?.spectating?state.players.find(p=>p.id===this.listener?.id)||me:me;return this.bossAudio.event(e,state,listener);}
  if(e.type==='round')this.cue('round-start');
  if(e.type==='uplink-active')this.cue('uplink-active');
  if(e.type==='uplink-secured')this.cue('uplink-secured',null,e.players?.includes(me?.id)?1:.45);
  if((e.type==='field-medal'||e.type==='field-order')&&e.player===me?.id)this.cue(e.type);
  if(e.type==='hit'&&e.target===me?.id)this.score.activity(5);
  if(e.type==='royale-cue'){
   // Personal inventory cues are local, spatial actions are audible to nearby operators.
   if(e.player&&e.player!==me?.id&&e.x===undefined)return;
   if(e.cue==='victory')this.cue(wonRoyale(state,me?.id)?'victory':'defeat');
   else if(e.cue==='weapon-swap'){const actor=state.players.find(p=>p.id===e.player);this.cue(['needle','peeper'].includes(gun(actor||me).id)?'bolt-action':'weapon-swap',e.x===undefined?null:e,.7);}
   else this.cue(e.cue,e.x===undefined?null:e);
  }
  if(e.type==='royale-eliminated'&&e.player===me?.id)this.cue('defeat');
  if(e.type==='impact')this.cue(e.tag?'health-hit':['metal','wood','glass','water'].includes(e.surface)?'impact-'+e.surface:'impact-stone',e,.55);
  if(e.type==='shot'&&e.player!==me?.id&&me){const pass=bulletPass(e,this.listener||me);if(pass){this.cue('bullet-flyby',pass,.8);this.score.activity(4);}}
  if(e.type==='bounce')this.cue('ricochet',e,.4);
 }
 update(state,me,dt,playing){
  this.clock+=dt;this.listener=me;this.score.update(state,me,playing&&!state?.zombies);
  if(!playing||!me||me.downed||!(me.reloadEnd>state?.time))this.cancelReload();
  if(!playing||!state||!me){if(this.loops.size||this.bossAudio.active.size||[...this.fieldSamples.active.values()].some(v=>v.size))this.stopWorld();this.bossAudio.update(state,me,false);return;}
  updateZombiesAudio(this,state,me);
  const royale=state.royale,ground=me.flight==='ground'||!royale;
  const map=getMap(state.options?.map);this.worldMap=this.collisionMap||map;
  this.bossAudio.update(state,me,playing,map);
  this.stepClocks??=new Map();
  for(const p of state.players||[]){
   if(!p.grounded||p.health<=0||p.vehicleId||p.spectating||p.crouching||p.crouched||p.sliding||Math.hypot(p.x-me.x,p.z-me.z)>26)continue;
   const speed=Math.hypot(p.vx||0,p.vz||0);
   if(speed<1.5||this.clock<(this.stepClocks.get(p.id)||0))continue;
   this.stepClocks.set(p.id,this.clock+Math.max(.24,Math.min(.51,1.9/speed)));
   const floor=this.worldMap?.boxes&&candidates(this.worldMap,p).find(b=>Math.abs(b.x-p.x)<b.w/2&&Math.abs(b.z-p.z)<b.d/2&&Math.abs(boxTop(b,p.x,p.z)-p.y)<.16);
   const surface=floor?.material||floor?.surface||p.surface||p.groundMaterial||(floor?'stone':'soil');
   this.cue('step-'+(['wood','metal','stone'].includes(surface)?surface:'soil'),p,p.id===me.id?.48:1);
  }
  if(me.sliding&&this.clock>(this.nextSlideSound||0)){this.nextSlideSound=this.clock+.25;this.cue('slide-scrape',me,.7);}
  if(ground&&me.grounded&&this.wasAirborne&&!royale)this.cue('land',me,.7);this.wasAirborne=!me.grounded;

  const uplink=royale?.operations?.uplink,nearUplink=uplink?.status==='active'?Math.max(0,1-Math.hypot(me.x-uplink.x,me.z-uplink.z)/20):0;
  this.loop('uplink',nearUplink,{freq:uplink?.contested?146:220,volume:.023,noise:false});
  this.loop('recovery',me.use&&['medkit','flask'].includes(me.use.id)?.35:0,{freq:me.use?.id==='flask'?900:1600,volume:.035});
  this.loop('island',royale?.18:0,{freq:900,volume:.055});
  const vehicle=royale?.vehicles?.find(v=>v.id===me.vehicleId&&v.type!=='helicopter');updateHelicopterAudio(this,royale,me);this.loop('atv-engine',vehicle?(.3+Math.min(1,Math.abs(vehicle.speed)/31)*.6):0,{freq:vehicle?65+Math.abs(vehicle.speed)*5:65,volume:.07,noise:false});this.loop('atv-boost',vehicle?.boosting?.65:0,{freq:480,volume:.07});
  this.loop('transport',me.flight==='transport'?1:0,{freq:72,volume:.13,noise:false});
  this.loop('rotor',me.flight==='transport'?(.7+Math.sin(this.clock*20)*.2):0,{freq:220,volume:.08});
  this.loop('wind',me.flight==='dive'?1:me.flight==='glide'?.5:!me.grounded&&me.vy<-4?Math.min(.35,(-me.vy-4)/45):0,{freq:me.flight==='dive'?1700:700,volume:.14});
  const outside=!!royale?.storm?.active&&me.health>0&&Math.hypot(me.x-royale.storm.x,me.z-royale.storm.z)>royale.storm.radius;
  this.loop('storm',outside?1:0,{freq:650,volume:.13});
  const countdown=royale?.storm&&!royale.storm.closing?Math.ceil(royale.storm.seconds):0;
  const countdownKey=royale?.storm?.index+':'+countdown;
  if(countdown>=1&&countdown<=5&&countdownKey!==this.lastStormTick){this.lastStormTick=countdownKey;this.cue('countdown');}
  if(me.flight==='glide'&&this.clock-(this.lastFlap||0)>2.4){this.lastFlap=this.clock;this.cue('glider-flap');}
  if(outside!==this.wasStorm){this.cue(outside?'storm-enter':'storm-exit');this.wasStorm=outside;}
  if(me.exhausted&&!this.wasExhausted)this.cue('stamina-empty');if(!me.exhausted&&this.wasExhausted)this.cue('stamina-ready');this.wasExhausted=!!me.exhausted;
  if(royale){if(this.lastAlive>10&&royale.alive<=10)this.cue('top-ten');if(this.lastAlive>2&&royale.alive===2)this.cue('final-duel');this.lastAlive=royale.alive;}
  if(ground&&royale&&state.phase==='playing'&&this.clock>=(this.nextBirdAt??8)){this.nextBirdAt=this.clock+11+(Math.floor(this.clock)%4);const position=birdLocation(map,me);if(position&&!playCue(this,'ambient-bird',position,1,'ambience')&&!this.fieldSamples.play('birds',position))this.cue('ambient-bird',position);}
  if(ground&&royale&&this.clock-(this.lastBell||0)>28&&Math.hypot(me.x,me.z)<70){this.lastBell=this.clock;this.cue('ambient-bell',{x:0,z:-6});}
  if(ground&&royale&&this.clock-(this.lastChestHum||0)>.85){this.lastChestHum=this.clock;const chest=royale.chests?.find(c=>!c.opened&&(!c.landAt||c.landAt<state.time)&&Math.hypot(c.x-me.x,c.z-me.z)<12);if(chest)this.cue('chest-hum',chest);}
  if(this.cooldowns.size>300)this.cooldowns.clear();
 }
}
