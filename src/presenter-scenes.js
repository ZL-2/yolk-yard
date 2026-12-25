import {getMap} from './maps.js';
import {buildMesh} from './building-view.js';
import {groundAt} from './terrain.js';
import {canStand} from './physics.js';
import {matchOptions} from './match-options.js';

const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
const block=(id,type,x,y,z,rotation=0,mask=0,material='wood')=>({id,type,x,y,z,rotation,mask,material,health:150,maxHealth:150,created:0,lastDamage:-1});

export function duel(view,mode,home){
 const id=matchOptions({mode:mode==='training'?'royale':mode,session:'offline'}).map;
 const map=getMap(id);
 let spot=home;
 if(id!=='sunnybreak'||mode==='royale'||mode==='training'){
  let best=-Infinity;
  search:for(let r=0;r<Math.min(48,map.size);r+=3)for(let j=0;j<16;j++){
   const x=(id==='sunnybreak'?home.x:0)+Math.round(r*Math.cos(j*Math.PI/8)),z=(id==='sunnybreak'?home.z:0)+Math.round(r*Math.sin(j*Math.PI/8)),y=groundAt(map,x,z);
   let score=0;
   for(const dx of [-5,-3,0,3,5])for(const dz of [-2,0,2,4,6,8,10]){
    const h=groundAt(map,x+dx,z+dz);
    if(Math.abs(h-y)<.5&&canStand(map,{x:x+dx,y:h,z:z+dz}))score++;
   }
   if(score>best){best=score;spot={x,y,z}}
   if(score===35)break search;
  }
 }
 const {x,y,z}=spot;
 const walls=[-1,1].map(s=>{
  const mesh=buildMesh(block('cover'+s,'wall',x+s*2.65,y,z-1,1,16,s<0?'wood':'brick'),view.royaleView.kit);
  view.scene.add(mesh);return mesh;
 });
 let shot=-1;
 return {id,dispose(){for(const m of walls){view.scene.remove(m);view.disposeGroup(m)}},
 draw(state,p,t,center){
  state.options={...state.options,map:id};
  if(id!=='sunnybreak'){state.royale=null;state.players=[p];state.projectiles=[]}
  const q={...p,id:'challenger',name:'Rival',team:2,color:'#ea6348',outfit:null,hat:null,wrap:null};
  state.players.push(q);
  const beat=t*(mode==='boxfight'?1.42:mode==='zonewars'?1.2:1);
  for(const [a,s] of [[p,-1],[q,1]]){
   const u=(beat+(s>0?1.32:0))%4;
   const peek=ease((u-.28)/.8)-ease((u-2.6)/.9);
   const hop=clamp((u-1.32)/.82);
   a.x=x+s*(4.25+.62*Math.sin(beat*2+s));
   a.z=z-.52+2.85*peek;
   a.y=groundAt(map,a.x,a.z)+5.2*hop*(1-hop);
   Object.assign(a,{vx:s*1.24*Math.cos(beat*2+s),vz:u<1.1?4:u>2.6?-4:0,vy:hop>0&&hop<1?6*(1-2*hop):0,grounded:hop===0||hop===1,moving:true,crouching:peek<.3});
  }
  for(const [a,b] of [[p,q],[q,p]]){
   a.yaw=Math.atan2(a.x-b.x,a.z-b.z);a.pitch=Math.atan2(b.y-a.y,Math.hypot(a.x-b.x,a.z-b.z));
  }
  const tick=Math.floor(beat*9);
  if(shot!==tick&&tick%9<5){
   shot=tick;
   const [a,b]=Math.floor(beat)%2?[p,q]:[q,p];
   if(a.z>z+1.25){
    const origin={x:a.x,y:a.y+1.38,z:a.z},end={x:b.x,y:b.y+1.3,z:b.z};
    if(b.z<z+1){const k=(x+Math.sign(b.x-x)*2.65-a.x)/(b.x-a.x);if(a.z+(b.z-a.z)*k<z+1)for(const key of ['x','y','z'])end[key]=origin[key]+(end[key]-origin[key])*k}
    view.event({type:'shot',player:a.id,weapon:a.weapon,origin,shots:[{end}]},null,state);
   }
  }
  const yaw=.12*Math.sin(t*.58),distance=mode==='boxfight'?7.8:8.7;
  view.ownerCamera={x:x+distance*Math.sin(yaw),y:y+3.5+.5*Math.cos(t*.7),z:z+1+distance*Math.cos(yaw),yaw:yaw+(center?0:.31),pitch:-.26};
 }};
}

// One flight per beat. The actor and the pieces use the same four-unit grid.
export function ascent(state,p,base,time,view){
 const u=Math.min(time/1.16,8),n=Math.min(7,Math.floor(u)),f=u-n;
 const builds=[],x=base.x,z=base.z,y=base.y+22;
 builds.push(block('launch','floor',x,y,z+2,0,0,'metal'));
 for(let i=0;i<=n;i++){
  const h=y+4*i,d=z-4*i-2,phase=u-i;
  const add=(at,type,dx,dy,dz,rot=0,mask=0)=>{
   if(phase>=at && !(phase>1 && type==='wall' && dx===0))builds.push(block('run'+i+type+dx+dy,type,x+dx,h+dy,d+dz,rot,mask,i%2?'brick':'wood'));
  };
  add(-1,'floor',0,0,0);
  add(0,'stairs',0,0,0);
  add(.09,'wall',-2,0,0,1,phase>.46?16:0);
  add(.2,'wall',-2,4,0,1,phase>.56?40:0);
  add(.29,'floor',-4,4,0,0,phase>.42?3:0);
  add(.34,'roof',-4,4,0,0,phase>.51?3:0);
  add(.38,'wall',0,4,-2,0,phase>.79?23:phase>.62?16:0);
 }
 state.royale.builds=builds;state.royale.buildVersion=Math.floor(time*60);
 const lane=.62*Math.sin(u*Math.PI),hop=Math.sin(f*Math.PI);
 Object.assign(p,{x:x+lane,y:y+4*u+.22+.37*hop,z:z-4*u,yaw:-.34*Math.cos(u*Math.PI),pitch:.19*Math.sin(f*6.28),moving:u<8,vz:u<8?-3.45:0,vx:1.68*Math.cos(u*Math.PI),vy:3.45,grounded:f<.65,building:u<8,editing:f>.4&&f<.82,buildType:'stairs'});
 const end=ease((time-9.28)/2);
 view.ownerCamera={x:x+4.4+.35*lane+end*3,y:p.y+2.9+end*3,z:p.z+3.45+end*2,yaw:.98+.13*Math.sin(time*1.7),pitch:-.49-end*.14};
 return 7*n+builds.filter(b=>b.id.startsWith("run"+n)).length;
}
