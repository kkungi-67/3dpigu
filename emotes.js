(()=>{
'use strict';
if(window.__kkungEmotesReady)return;window.__kkungEmotesReady=true;
const names=['크리스 크로스 (랫댄스)','야채','셀카','NEON & BEYOND (도플갱어)','팔 휘젓기','승리 점프','슬로우 그루브','문워크 흉내','어깨 들썩','손 흔들기','엉덩이 흔들기','팔 교차','손 머리 위로','좌우 스텝','빙글 턴','쿵짝 댄스','작은 바운스','힙합 그루브','팔 파도','슈퍼스타 포즈','토끼 점프','기계 고장','쿨한 인사','손뼉 댄스','한쪽 기울기','스피드 스텝','축하 세리머니','흔들흔들','피날레 포즈','랜덤 파티'];
const icons=['🕺','🥕','🤳','🪩','🙌','🏆','🕺','🌙','💃','👋','🍑','❎','🙆','👟','🌀','🥁','🐇','🎧','🌊','⭐','🐰','⚙️','😎','👏','↗️','⚡','🎉','〰️','✨','🎊'];
const style=document.createElement('style');style.textContent='#kkungEmoteButton{position:fixed;right:12px;bottom:14px;z-index:10003;background:#263653;color:#fff;border:2px solid #fff;border-radius:999px;padding:10px 15px;font:700 14px system-ui;box-shadow:0 3px 12px #0005}#kkungEmoteMenu{position:fixed;right:12px;bottom:62px;z-index:10003;width:min(300px,calc(100vw - 24px));max-height:min(62vh,470px);overflow:auto;background:#172033f5;color:#fff;border:1px solid #ffffff45;border-radius:14px;padding:10px;box-shadow:0 6px 24px #0007}#kkungEmoteMenu[hidden]{display:none}#kkungEmoteMenu .keHead{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;font-weight:800}#kkungEmoteMenu .keGrid{display:grid;grid-template-columns:1fr 1fr;gap:6px}#kkungEmoteMenu button{border:0;border-radius:8px;background:#344563;color:#fff;padding:9px 6px;font:600 12px system-ui;text-align:left}#kkungEmoteMenu button:active{background:#526b96}#kkungEmoteMenu .keStop{background:#8b3434}@media(max-width:700px){#kkungEmoteButton{right:10px;top:58px;bottom:auto;padding:9px 12px}#kkungEmoteMenu{right:10px;top:104px;bottom:auto;width:min(270px,calc(100vw - 20px));max-height:52vh}}';document.head.appendChild(style);
const button=document.createElement('button');button.id='kkungEmoteButton';button.type='button';button.textContent='🕺 이모트';
const menu=document.createElement('div');menu.id='kkungEmoteMenu';menu.hidden=true;
menu.innerHTML='<div class="keHead"><span>🕺 춤 선택 (30개)</span><button type="button" id="keClose" aria-label="닫기">✕</button></div><div class="keGrid" id="keGrid"></div><button type="button" class="keStop" id="keStop" style="width:100%;margin-top:8px;text-align:center">⏹ 춤 멈추기</button>';
document.body.append(button,menu);
const grid=menu.querySelector('#keGrid');
names.forEach((name,i)=>{const b=document.createElement('button');b.type='button';b.textContent=icons[i]+' '+(i+1)+'. '+name;b.addEventListener('click',()=>{play(i+1);menu.hidden=true;button.textContent='🕺 이모트'});grid.appendChild(b)});
function play(id){
 if(typeof window.setEmote!=='function')return;
 const n=id|0;
 if(typeof mode!=='undefined'&&mode==='lobby'&&typeof lobbyMe!=='undefined'&&lobbyMe){setEmote(lobbyMe,n);if(typeof lobbyP==='function')lobbyP({em:n,ek:n,ec:Date.now()});}
 else if(typeof mode!=='undefined'&&mode==='game'&&typeof player!=='undefined'&&player){setEmote(player,n);if(typeof nr!=='undefined'&&nr&&nr.presence)nr.presence({ek:n,ec:Date.now()}).catch(()=>{});}
}
button.addEventListener('click',()=>{menu.hidden=!menu.hidden;button.textContent=menu.hidden?'🕺 이모트':'✖ 닫기'});
menu.querySelector('#keClose').addEventListener('click',()=>{menu.hidden=true;button.textContent='🕺 이모트'});
menu.querySelector('#keStop').addEventListener('click',()=>{play(0);menu.hidden=true;button.textContent='🕺 이모트'});
// Replace the base animation with 30 lightweight, original procedural dance loops.
const baseAnim=window.animChar;
if(typeof baseAnim==='function')window.animChar=function(c,dt){
 const id=Number(c.em)||0;
 // Moving cancels the emote; only the local player sends the stop event.
 if(id>0&&c.spd>0.22){
   c.em=0;c.emT=0;
   if(typeof player!=='undefined'&&c===player&&typeof nr!=='undefined'&&nr&&nr.presence)
     nr.presence({ek:0,ec:Date.now()}).catch(()=>{});
 }
 baseAnim(c,dt);
 const dance=Number(c.em)||0;if(dance<1||dance>30||!c.alive)return;
 const p=c.parts,t=(Number(c.emT)||0)*Math.PI*2;
 const a=Math.sin(t),b=Math.cos(t),q=Math.sin(2*t),r=Math.cos(2*t),u=Math.sin(3*t);
 const arms=(lx,rx,lz=0,rz=0)=>{p.armL.rotation.set(lx,0,lz);p.armR.rotation.set(rx,0,rz)};
 const legs=(lx,rx,lz=0,rz=0)=>{p.legL.rotation.set(lx,0,lz);p.legR.rotation.set(rx,0,rz)};
 switch(dance){
 case 1: {const cross=Math.sin(t*2.4);arms(-1.25+cross*.3,-1.25-cross*.3,cross>.0?-1.25:.55,cross>.0?.55:1.25);legs(q*.22,-q*.22);p.head.rotation.z=.12*cross;break;}
 case 2: {const up=Math.sin(t*2)>0;arms(-.25,-.25,up?-1.45:.25,up?-.25:1.45);legs(.08,-.08);p.head.rotation.y=.08*a;break;}
 case 3: arms(-2.65,-.55,-.45,1.25);legs(-.12,.12);p.head.rotation.y=.22;p.head.rotation.z=.08*a;break;
 case 4: {const beat=Math.sin(t*2.2),hit=Math.sin(t*4.4);arms(-1.25+beat*.25,-.35-hit*.35,-.9+hit*.35,1.15-hit*.25);legs(-.28+beat*.25,.28-beat*.25);p.head.rotation.z=.16*Math.sin(t*1.1);break;}
 case 5: arms(-.1,-.1,-1.5,1.5);legs(q*.3,-q*.3);p.head.rotation.y=.25*a;break;
 case 6: arms(-2.9,-.2,-.1,1.25);legs(-.65,.2);p.head.rotation.z=-.2;break;
 case 7: arms(-1.2,-2.8,-1.25,.15);legs(.35,-.35);p.head.rotation.y=-.4;break;
 case 8: arms(-2.2,-2.2,-1.4,1.4);legs(-.7,.1);p.head.rotation.x=.2;break;
 case 9: arms(-.8,-2.5,-1.4,.3);legs(q*.65,-q*.2);p.head.rotation.z=.25*a;break;
 case 10: arms(-2.8,-.4,-.2,1.3);legs(.2,-.65);p.head.rotation.y=.5*a;break;
 case 11: arms(-1.4,-1.4,-1.5,1.5);legs(-.1,.1);p.head.rotation.z=.35*q;break;
 case 12: arms(-2.5,-.4,-1.2,.2);legs(-.3,.55);p.head.rotation.x=-.25;break;
 case 13: arms(-.15,-.15,-1.55,1.55);legs(-.4,-.4);p.head.rotation.y=.35*b;break;
 case 14: arms(-2.2,-.8,-.7,1.2);legs(-.75,.5);p.head.rotation.z=-.28*a;break;
 case 15: arms(-.6,-2.7,-1.1,.2);legs(.5,-.5);p.head.rotation.y=.55;break;
 case 16: arms(-2.9,-2.9,-.9,.9);legs(-.2,.2);p.head.rotation.x=.35*a;break;
 case 17: arms(-1.0,-1.0,-1.5,1.5);legs(q*.8,-q*.8);p.head.rotation.z=.18*r;break;
 case 18: arms(-2.6,-.2,-.4,1.5);legs(-.6,.65);p.head.rotation.y=-.5*a;break;
 case 19: arms(-.2,-2.6,-1.5,.4);legs(.65,-.6);p.head.rotation.y=.5*a;break;
 case 20: arms(-1.8,-.3,-1.4,.6);legs(-.2,.7);p.head.rotation.z=.4;break;
 case 21: arms(-2.4,-2.4,-1.5,1.5);legs(-.9,.4);p.head.rotation.x=-.3;break;
 case 22: arms(-.4,-2.8,-.2,1.4);legs(q*.35,-q*.35);p.head.rotation.z=.35*q;break;
 case 23: arms(-2.8,-.8,-1.3,.1);legs(-.45,.45);p.head.rotation.y=-.6;break;
 case 24: arms(-1.2,-2.7,-.4,1.4);legs(.2,-.7);p.head.rotation.x=.35;break;
 case 25: arms(-2.0,-2.0,-1.5,1.5);legs(-.1,.8);p.head.rotation.z=-.45;break;
 case 26: arms(-.1,-2.4,-1.4,.2);legs(-.8,.15);p.head.rotation.y=.7*a;break;
 case 27: arms(-2.7,-.1,-.3,1.5);legs(.15,-.8);p.head.rotation.z=.3;break;
 case 28: arms(-1.5,-.5,-1.5,1.5);legs(q*.55,-q*.55);p.head.rotation.x=.2*b;break;
 case 29: arms(-2.9,-1.6,-.8,.8);legs(-.45,.45);p.head.rotation.y=.4*q;break;
 case 30: arms(-2.5,-2.5,-1.5,1.5);legs(-.7,.7);p.head.rotation.z=.25*u;break;
 }
 // NEON & BEYOND: a matching doppelganger dances beside the player.
  if(dance===4&&!c.__kkungDoppel){
    if(!c.__kkungDoppelMate){
      // Clone the actual rendered character, including its selected animal avatar.
      const mesh=c.mesh.clone(true),srcNodes=[],cloneNodes=[];
      c.mesh.traverse(o=>srcNodes.push(o));mesh.traverse(o=>cloneNodes.push(o));
      const nodeMap=new Map(srcNodes.map((o,i)=>[o,cloneNodes[i]])),parts={};
      for(const key of Object.keys(c.parts))parts[key]=nodeMap.get(c.parts[key]);
      mesh.position.copy(c.pos);c.mesh.parent.add(mesh);
      if(c.nameSpr&&nodeMap.get(c.nameSpr))nodeMap.get(c.nameSpr).visible=false;
      c.__kkungDoppelMate={mesh,pos:mesh.position,parts,face:c.face,faceT:c.face,alive:true,spd:0,ph:0,em:4,emT:c.emT,idx:c.idx+1000,sv:0};
    }
    const mate=c.__kkungDoppelMate;
    if(mate){
      const side=1.35,dx=Math.cos(c.face)*side,dz=-Math.sin(c.face)*side;
      mate.pos.set(c.pos.x+dx,c.pos.y,c.pos.z+dz);
      mate.face=c.face;mate.faceT=c.face;mate.spd=0;mate.em=4;mate.emT=c.emT;
      baseAnim(mate,dt);
      const mp=mate.parts,mt=t+Math.PI*.35,ma=Math.sin(mt*2.2),mh=Math.sin(mt*4.4);
      mp.armL.rotation.set(-.35-ma*.35,0,-1.2+mh*.3);
      mp.armR.rotation.set(-1.35+ma*.25,0,.9-mh*.3);
      mp.legL.rotation.set(.25-ma*.25,0,0);
      mp.legR.rotation.set(-.25+ma*.25,0,0);
      mp.head.rotation.z=-.16*Math.sin(mt*1.1);
      mp.g.rotation.z=-Math.sin(mt*1.7)*.08;
    }
  }else if(dance!==4&&c.__kkungDoppelMate){
    const mate=c.__kkungDoppelMate;
    if(mate.mesh&&mate.mesh.parent)mate.mesh.parent.remove(mate.mesh);
    c.__kkungDoppelMate=null;
  }
  p.g.rotation.z=Math.sin(t*(1+(dance%5)*.13))*((dance%4)+1)*.045;
 p.g.rotation.y=c.face+Math.sin(t+ dance)*.12;
};})();