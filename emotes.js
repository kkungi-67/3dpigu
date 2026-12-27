(()=>{
'use strict';
if(window.__kkungEmotesReady)return;window.__kkungEmotesReady=true;
const names=['크리스 크로스 (랫댄스)','야채','고개 도리도리','NEON & BEYOND (도플갱어)','팔 휘젓기','승리 점프','슬로우 그루브','문워크 흉내','어깨 들썩','손 흔들기','엉덩이 흔들기','팔 교차','손 머리 위로','좌우 스텝','빙글 턴','쿵짝 댄스','작은 바운스','힙합 그루브','팔 파도','슈퍼스타 포즈','토끼 점프','기계 고장','쿨한 인사','손뼉 댄스','한쪽 기울기','스피드 스텝','축하 세리머니','흔들흔들','피날레 포즈','랜덤 파티'];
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
// 30가지 춤을 박자별 동작으로 재구성한다.
const baseAnim=window.animChar;
function dancePose(P, vals, t){
 const [lx,rx,lz,rz,ll,rr,lean,head,elL,elR,kL,kR,bounce]=vals;
 const a=Math.sin(t),b=Math.cos(t),q=Math.sin(2*t),r=Math.cos(2*t);
 P.armL.rotation.set(lx+a*.16,0,lz+q*.12);
 P.armR.rotation.set(rx-b*.16,0,rz-r*.12);
 P.legL.rotation.set(ll+q*.24,0,0);
 P.legR.rotation.set(rr-q*.24,0,0);
 P.elL.rotation.x=elL+Math.max(0,a)*.24;
 P.elR.rotation.x=elR+Math.max(0,-a)*.24;
 P.knL.rotation.x=kL+Math.max(0,-q)*.3;
 P.knR.rotation.x=kR+Math.max(0,q)*.3;
 P.head.rotation.set(.06*b,head+a*.08,lean*.45);
 P.g.rotation.z=lean+a*.055;
 P.g.position.y=.035+Math.abs(Math.sin(t*2))*bounce;
}
const routines=[
 // 1 L을 가져가: 한 손은 머리 위 L, 다른 손은 허리, 무릎 바운스
 (P,t)=>{const a=Math.sin(t*2),b=Math.cos(t*2);P.lprop.visible=true;dancePose(P,[-2.75,-.35,-.18,1.22,-.25,.18,.22,.1,-.35,-.2,.3,.05,.07],t);P.armL.rotation.z=-.25+a*.08;P.armR.rotation.z=1.18;P.legL.rotation.x=-.25+Math.max(0,a)*.35;P.legR.rotation.x=.12-Math.max(0,-a)*.35;P.head.rotation.z=.13*b;},
 // 2 야채: 양팔을 번갈아 위아래로 크게
 (P,t)=>{const a=Math.sin(t*2.5);P.armL.rotation.set(a>0?-2.8:-.2,0,a>0?-.9:-.15);P.armR.rotation.set(a>0?-.2:-2.8,0,a>0?.15:1.0);P.elL.rotation.x=-.45;P.elR.rotation.x=-.45;P.legL.rotation.x=.16*a;P.legR.rotation.x=-.16*a;P.g.rotation.z=.08*a;P.g.position.y=.04+Math.abs(a)*.04;P.head.rotation.z=-.1*a;},
// 3 셀카: 팔은 고정하고 고개만 도리도리
(P,t)=>{P.armL.rotation.set(0,0,0);P.armR.rotation.set(0,0,0);P.head.rotation.x=0;P.head.rotation.y=0.45*Math.sin(t*2);P.head.rotation.z=0;},
 // 4: 한 손은 사타구니 앞을 확실히 가리고, 다른 손은 이마에 붙인 채 양발을 앞쪽으로 번갈아 찬다.
 (P,t)=>{
  const a=Math.sin(t*2),b=Math.cos(t*2);
  // 왼팔을 몸 중앙으로 모아 아래쪽(사타구니 앞)을 가린다.
  P.armL.rotation.set(-1.45,0,1.18);
  P.elL.rotation.set(-.9,0,.45);
  // 오른팔은 위로 들어 올려 손이 이마 앞에 오게 한다.
  P.armR.rotation.set(-2.45,0,-.9);
  P.elR.rotation.set(-1.05,0,-.35);
  // 발끝이 캐릭터 앞(+Z)을 향하도록 무릎을 번갈아 펴며 찬다.
  P.legL.rotation.set(-.12-Math.max(0,a)*1.35,0,0);
  P.legR.rotation.set(-.12-Math.max(0,-a)*1.35,0,0);
  P.knL.rotation.x=Math.max(0,a)*.25;
  P.knR.rotation.x=Math.max(0,-a)*.25;
  P.head.rotation.set(0,0,0);
  P.g.rotation.z=.025*b;
  P.g.position.y=.04+Math.abs(a)*.045;
 },
 (P,t)=>dancePose(P,[-.25,-2.7,-1.45,.2,.5,-.45,-.2,-.2,-.2,-.5,-.1,.35,.08],t*1.7),
 (P,t)=>dancePose(P,[-2.6,-2.4,-.35,.35,-.7,.35,.05,.25,-.5,-.5,.45,-.1,.13],t*1.1),
 (P,t)=>dancePose(P,[-1.0,-2.8,-1.2,.15,.3,-.65,.35,-.35,-.25,-.45,.1,.4,.05],t*.8),
 (P,t)=>dancePose(P,[-2.8,-.2,-.1,1.45,-.25,.55,-.32,.3,-.15,-.5,.35,-.1,.09],t*1.9),
 (P,t)=>dancePose(P,[-.7,-2.7,-1.4,.1,-.6,.1,.2,.5,-.5,-.1,.4,.1,.12],t*1.35),
 (P,t)=>dancePose(P,[-1.8,-1.8,-1.5,1.5,.05,-.05,.42,.1,-.2,-.2,.2,.2,.04],t*2.1),
 (P,t)=>dancePose(P,[-2.9,-.5,-.2,1.2,-.5,.35,-.1,-.4,-.5,-.1,.4,-.2,.1],t*1.55),
 (P,t)=>dancePose(P,[-.2,-.2,-1.55,1.55,-.2,-.2,.1,.35,-.35,-.35,.2,.2,.06],t*.95),
 (P,t)=>dancePose(P,[-2.1,-.8,-.8,1.1,-.8,.5,.18,-.2,-.1,-.45,.6,-.2,.12],t*1.8),
 (P,t)=>dancePose(P,[-.5,-2.9,-1.3,.1,.4,-.7,-.28,.4,-.2,-.4,-.1,.5,.08],t*1.3),
 (P,t)=>dancePose(P,[-2.7,-2.7,-1.1,1.1,.1,.1,.05,0,-.6,-.6,.1,.1,.14],t*2.3),
 (P,t)=>dancePose(P,[-1.1,-1.1,-1.5,1.5,-.95,.95,.12,.2,-.2,-.2,.45,.45,.16],t*1.4),
 (P,t)=>dancePose(P,[-2.8,-.3,-.15,1.35,-.3,.6,-.4,-.3,-.3,-.5,.2,-.25,.07],t*1.65),
 (P,t)=>dancePose(P,[-.3,-2.8,-1.4,.15,.6,-.3,.38,.3,-.5,-.2,-.2,.45,.09],t*1.15),
 (P,t)=>dancePose(P,[-2.2,-2.2,-1.4,1.4,-.5,.5,-.15,.55,-.4,-.4,.3,.3,.11],t*1.95),
 (P,t)=>dancePose(P,[-1.6,-.4,-1.5,.8,.8,-.5,.25,-.15,-.2,-.45,-.4,.2,.1],t*.75),
 (P,t)=>dancePose(P,[-.4,-2.5,-.2,1.45,-.6,.7,-.3,.15,-.5,-.15,.45,-.2,.08],t*2.05),
 (P,t)=>dancePose(P,[-2.5,-2.5,-1.5,1.5,-.2,.2,.4,-.25,-.2,-.2,.15,.15,.13],t*1.45),
 (P,t)=>dancePose(P,[-.8,-2.8,-1.3,.1,-.7,.45,.12,.35,-.5,-.2,.4,-.2,.06],t*1.75),
 (P,t)=>dancePose(P,[-2.8,-.8,-.2,1.3,.55,-.65,-.2,-.45,-.2,-.5,-.2,.4,.1],t*1.05),
 (P,t)=>dancePose(P,[-1.3,-2.7,-.5,1.35,-.35,.35,.32,.2,-.45,-.45,.25,.25,.12],t*2.2),
 (P,t)=>dancePose(P,[-2.7,-.25,-1.3,.15,.9,-.4,-.12,.4,-.15,-.5,-.5,.15,.07],t*1.6),
 (P,t)=>dancePose(P,[-.2,-2.7,-1.5,.2,-.4,.8,.2,-.3,-.5,-.1,.2,-.5,.1],t*.9),
 (P,t)=>dancePose(P,[-2.4,-1.1,-.9,1.4,-.7,.25,-.35,.15,-.4,-.25,.5,-.1,.08],t*1.85),
 (P,t)=>dancePose(P,[-1.0,-2.4,-1.4,.4,.45,-.75,.4,-.2,-.2,-.5,-.15,.45,.12],t*1.25),
 (P,t)=>dancePose(P,[-2.8,-2.8,-1.45,1.45,-.6,.6,.08,.1,-.5,-.5,.3,.3,.15],t*2.4)
];
window.animChar=function(c,dt){
 const id=Number(c.em)||0;
 if(id>0&&c.spd>0.22){
  c.em=0;c.emT=0;
  if(typeof player!=='undefined'&&c===player&&typeof nr!=='undefined'&&nr&&nr.presence)
   nr.presence({ek:0,ec:Date.now()}).catch(()=>{});
 }
 baseAnim(c,dt);
 const dance=Number(c.em)||0;if(dance<1||dance>30||!c.alive)return;
 const P=c.parts,t=(Number(c.emT)||0)*Math.PI*2;
 routines[dance-1](P,t);
 // 4번은 원본 캐릭터의 아바타를 복제한 분신이 옆에서 다른 리듬으로 춤춘다.
 if(dance===4&&!c.__kkungDoppelMate){
  const mesh=c.mesh.clone(true),src=[],dst=[];
  c.mesh.traverse(o=>src.push(o));mesh.traverse(o=>dst.push(o));
  const map=new Map(src.map((o,i)=>[o,dst[i]])),parts={};
  for(const key of Object.keys(c.parts))parts[key]=map.get(c.parts[key]);
  mesh.position.copy(c.pos);c.mesh.parent.add(mesh);
  c.__kkungDoppelMate={mesh,pos:mesh.position,parts,face:c.face,alive:true,spd:0,ph:0,em:4,emT:c.emT,idx:c.idx+1000};
 }
 if(dance===4&&c.__kkungDoppelMate){
  const m=c.__kkungDoppelMate,side=1.35;
  m.pos.set(c.pos.x+Math.cos(c.face)*side,c.pos.y,c.pos.z-Math.sin(c.face)*side);
  m.face=c.face;m.spd=0;m.em=4;m.emT=c.emT+.13;
  baseAnim(m,dt);routines[3](m.parts,t+1.15);
 }else if(dance!==4&&c.__kkungDoppelMate){
  const m=c.__kkungDoppelMate;if(m.mesh.parent)m.mesh.parent.remove(m.mesh);c.__kkungDoppelMate=null;
 }
};})();
