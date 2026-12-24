// Each cue retains its original gameplay trigger and category.
// Times are in decoded seconds. Assets are original Sound recordings.
export const spans={"combat":[[0,0.3305],[0.4305,0.122],[0.6525,1.86],[2.6125,1.86],[4.5725,0.90971],[5.58221,1.86],[7.54221,1.86],[9.50221,1.86],[11.46221,1.86],[13.42221,1.16629],[14.6885,1.21683],[16.00533,0.23763],[16.34296,1.86],[18.30296,0.56],[18.96296,0.20867],[19.27163,0.47467],[19.84629,0.38679],[20.33308,0.96504],[21.39813,1.86],[23.35813,0.16537]],"foley":[[0,1.86],[1.96,1.86],[3.92,0.46408],[4.48408,1.86],[6.44408,1.86],[8.40408,0.27604],[8.78012,1.86],[10.74013,1.86],[12.70012,1.86],[14.66013,1.86],[16.62013,1.43379],[18.15392,1.86],[20.11392,1.86],[22.07392,1.86],[24.03392,1.86],[25.99392,1.73758],[27.8315,1.86],[29.7915,1.20421],[31.09571,1.86],[33.05571,0.07337],[33.22908,1.86],[35.18908,0.01646],[35.30554,1.86],[37.26554,1.86],[39.22554,1.86],[41.18554,1.37646],[42.662,1.38504],[44.14704,1.08475],[45.33179,1.86],[47.29179,1.86]],"interface":[[0,0.36892],[0.46892,0.58342],[1.15233,1.86],[3.11233,1.10067],[4.313,1.47892],[5.89192,1.86],[7.85192,1.86],[9.81192,1.86],[11.77192,1.86],[13.73192,1.86],[15.69192,1.86],[17.65192,1.86],[19.61192,1.86],[21.57192,1.86],[23.53192,1.86],[25.49192,1.86],[27.45192,1.86],[29.41192,1.86],[31.37192,1.83133],[33.30325,1.86],[35.26325,1.86],[37.22325,1.79117],[39.11442,0.72329],[39.93771,1.58092],[41.61863,1.86],[43.57863,1.86]],"boots":[[0,1.63408],[1.73408,1.42342],[3.2575,1.476],[4.8335,1.86],[6.7935,0.30388],[7.19738,1.86],[9.15738,1.86],[11.11737,1.86],[13.07737,1.76513],[14.9425,1.86],[16.9025,1.86],[18.8625,0.81921],[19.78171,1.86],[21.74171,1.86],[23.70171,0.656],[24.45771,1.44329]],"world":[[0,5.78],[5.88,5.78],[11.76,5.78],[17.64,5.78],[23.52,5.78],[29.4,5.78],[35.28,5.78],[41.16,5.78],[47.04,5.78],[52.92,5.78]],"score":[[0,9.78],[9.88,9.78],[19.76,9.78],[29.64,9.78],[39.52,9.78],[49.4,9.78],[59.28,9.78],[69.16,9.78]],"extra":[[0,7.6],[7.7,9.6],[17.4,8.6],[26.1,1.30054],[27.50054,1.22054],[28.82108,0.21158],[29.13267,0.48725],[29.71992,0.13046],[29.95038,0.56996],[30.62033,0.57],[31.29033,0.52671],[31.91704,0.34042]]};
export const names={c:'combat',f:'foley',i:'interface',b:'boots',w:'world',s:'score',e:'extra'};
export const cues={
 "blackout-siren": "i14",
 "z-shutdown": "i14",
 "z-special-wave": "i14",
 "helicopter-speaker-on": "i4",
 "public-join": "i4",
 "z-log": "i4",
 "helicopter-speaker-off": "i1",
 "ui-back": "i1",
 "spectator-switch": "i1",
 "use-cancel": "i1",
 "uplink-active": "i5",
 "world-ping": "i5",
 "z-quest": "i5",
 "z-decoy": "i5",
 "uplink-secured": "i3",
 "queue-found": "i3",
 "round-start": "i3",
 "stamina-ready": "i3",
 "z-contract-complete": "i3",
 "z-transport-landed": "i3",
 "z-wave-clear": "i3",
 "z-revive": "i3",
 "z-quest-complete": "i3",
 "field-medal": "i24",
 "ambient-bell": "i24",
 "top-ten": "i24",
 "z-purchase": "i24",
 "field-order": "i22",
 "z-contract": "i22",
 "z-telegraph": "i22",
 "impact-metal": "b4",
 "harvest-hit": "b4",
 "spike-stick": "b4",
 "impact-glass": "f1",
 "shield-break": "f1",
 "impact-water": "b5",
 "danger-ping": "i6",
 "teammate-down": "i6",
 "z-wave": "i6",
 "revive-complete": "i20",
 "chest-open": "i20",
 "elimination": "i20",
 "z-perk": "i20",
 "z-upgrade": "i20",
 "z-powerup": "i20",
 "z-secret": "i20",
 "pump-action": "c14",
 "reload-in": "c14",
 "cell-seat": "c14",
 "bolt-action": "c15",
 "reload-bolt": "c15",
 "launcher-open": "c13",
 "reload-out": "c13",
 "slide-scrape": "e8",
 "ui-select": "i0",
 "ui-error": "i2",
 "z-denied": "i2",
 "stamina-empty": "i2",
 "shadowstep": "i12",
 "impulse": "i12",
 "launch": "i12",
 "spike-burst": "i12",
 "z-field": "i12",
 "countdown": "i23",
 "storm-tick": "i23",
 "transport-horn": "i13",
 "z-exfil": "i13",
 "transport-exit": "e0",
 "glider-flap": "e0",
 "bullet-flyby": "e0",
 "grappler-return": "e0",
 "glider-deploy": "f10",
 "glider-cut": "f12",
 "supply-cut": "f12",
 "jump": "e6",
 "land": "b1",
 "weapon-swap": "f4",
 "ammo-pickup": "f4",
 "chest-search": "f4",
 "z-resupply": "f4",
 "weapon-empty": "e5",
 "shell-casing": "c11",
 "ricochet": "c11",
 "impact-stone": "b6",
 "impact-wood": "b3",
 "build-place": "b3",
 "z-repair": "b3",
 "shield-hit": "i7",
 "health-hit": "i8",
 "operator-down": "i8",
 "z-down": "i8",
 "z-bleedout": "i8",
 "chest-hum": "w9",
 "z-power": "w9",
 "pickaxe-swing": "i1",
 "z-melee": "i1",
 "z-throw": "i1",
 "door-open": "f17",
 "vehicle-enter": "f17",
 "z-door": "f17",
 "door-close": "f18",
 "vehicle-exit": "f18",
 "vault-unlock": "f13",
 "z-craft": "f13",
 "vault-opening": "i16",
 "supply-land": "i16",
 "helicopter-impact": "i16",
 "z-cache-move": "i16",
 "helicopter-failing": "i25",
 "final-duel": "i25",
 "vehicle-destroyed": "c9",
 "z-blast": "c9",
 "traversal-grab": "e11",
 "grappler-fire": "f23",
 "grappler-latch": "f24",
 "item-drop": "b0",
 "z-drop": "b0",
 "supply-incoming": "w2",
 "z-transport-depart": "w2",
 "storm-reveal": "i18",
 "storm-enter": "i18",
 "storm-closing": "i21",
 "barrel-break": "i21",
 "storm-exit": "e0",
 "step-stone": "b2",
 "step-wood": "b3",
 "step-metal": "b4",
 "step-soil": "e6",
 "victory": "s6",
 "z-extracted": "s6",
 "defeat": "s7",
 "z-defeat": "s7",
 "ambient-bird": "w4",
 "z-arrival": "w8",
 "z-boss": "b10",
 "z-colossus": "b10",
 "z-heavy": "b10",
 "z-boss-voice": "b10",
 "z-husk": "b13",
 "z-armored": "b13",
 "z-hound": "b13",
 "z-runner": "b9",
 "z-leaper": "b9",
 "z-disruptor": "b9",
 "z-mimic": "b9",
 "z-elite": "b11",
 "z-attack": "b11",
 "z-cache": "f22",
 "z-trap": "f22"
};
export const guns={hollyburst:'c2',bastionburst:'e3',breakwaterrepeater:'c4',rimeglass:'e4',hollowfire:'c0',stormspike:'i12',sprinter:'e3',scatter:'c4',needle:'e4',zipper:'c1',thumper:'c8',anchor:'e4',duet:'c2',pip:'c0',peeper:'e3',doubleyolk:'c5',comet:'i7'};
export const beds={'helicopter-speaker':'s0','helicopter-alarm':'i14',island:'w3',wind:'e0',storm:'e1',transport:'w2',rotor:'e2','atv-engine':'w1','atv-boost':'e0','helicopter-blades':'e2','helicopter-turbine':'w0','helicopter-wash':'e0','blacktide-rover':'w1','blacktide-rotor':'e2','blacktide-sea':'w3','blacktide-lattice':'w9',recovery:'w7',uplink:'w9'};
export function sampleFor(id){
 if(id.startsWith('pickup-'))return 'i20';
 if(id==='use-splash')return 'b5';
 if(id.startsWith('use-'))return /mini|flask/.test(id)?'b5':/bandage|medkit/.test(id)?'e7':'i0';
 if(id.startsWith('complete-'))return /impulse|launchpad/.test(id)?'i12':'i3';
 return cues[id];
}
export class Recordings{
 constructor(ctx){this.ctx=ctx;this.data=new Map();this.jobs=new Map()}
 load(name){
  if(!this.ctx?.decodeAudioData||typeof document==='undefined')return;
  if(!this.jobs.has(name))this.jobs.set(name,fetch(new URL('audio/coast/'+name+'.mp3',document.baseURI))
   .then(r=>{if(!r.ok)throw Error(name);return r.arrayBuffer()})
   .then(bytes=>this.ctx.decodeAudioData(bytes)).then(b=>{this.data.set(name,b);return b}).catch(()=>null));
  return this.jobs.get(name);
 }
 get(key){
  if(!key)return;
  const name=names[key[0]],buffer=this.data.get(name);
  if(!buffer){this.load(name);return}
  const [at,duration]=spans[name][+key.slice(1)];
  return {buffer,at,duration};
 }
}
export function trigger(s,key,position,scale=1,category='effects',delay=0,rate=1,limit=.55){
 const clip=s.recordings?.get(key);
 if(!clip||!s.enabled||!s.volume||s.voices.size>=56)return;
 const sp=s.spatial(position),vol=scale*sp.gain*(category==='music'?s.musicVolume:category==='ambience'?s.ambienceVolume:s.effectsVolume);
 if(!(vol>.0002))return;
 const c=s.ctx,source=c.createBufferSource(),gain=c.createGain(),pan=c.createStereoPanner(),at=c.currentTime+delay;
 source.buffer=clip.buffer;source.playbackRate.value=rate;pan.pan.value=sp.pan;
 const length=Math.min(limit,clip.duration/rate);
 gain.gain.setValueAtTime(vol,at);gain.gain.setValueAtTime(vol,at+length*.72);gain.gain.linearRampToValueAtTime(0,at+length);
 source.connect(gain).connect(pan).connect(s.master);s.voices.add(source);
 source.onended=()=>{s.voices.delete(source);source.disconnect();gain.disconnect();pan.disconnect()};
 source.start(at,clip.at);source.stop(at+length);return source;
}
export function playCue(s,id,pos,scale,category,delay=0){
 let key=sampleFor(id);
 if(!key)return;
 const step=id.startsWith('step-'),ui=id.startsWith('ui-'),rare=id.startsWith('pickup-'),music=key[0]==='s';
 if(id==='step-soil')key='e'+[6,9,10,11][(s.stepVariant=(s.stepVariant||0)+1)%4];
 const rate=rare?.85+.09*Number(id.slice(-1)):step||id.startsWith('z-')?.94+Math.random()*.12:1;
 const duration=music?4:ui?.13:step?.31:id==='ambient-bird'?3:category==='ambience'||/vault|storm|vehicle-destroyed|supply|siren|z-boss/.test(id)?1.65:/casing|countdown|weapon-empty|hit|reload|ping|flyby/.test(id)?.24:.59;
 return trigger(s,key,pos,scale*(music?.42:ui?.09:step?.19:category==='ambience'?.2:.24),category,delay,rate,duration);
}
