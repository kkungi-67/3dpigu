(()=>{
'use strict';
if(window.__kkungEmotesReady)return;window.__kkungEmotesReady=true;
const names=['L을 가져가!'];
const icons=['🪩'];
const style=document.createElement('style');style.textContent='#kkungEmoteButton{position:fixed;right:12px;bottom:14px;z-index:10003;background:#263653;color:#fff;border:2px solid #fff;border-radius:999px;padding:10px 15px;font:700 14px system-ui;box-shadow:0 3px 12px #0005}#kkungEmoteMenu{position:fixed;right:12px;bottom:62px;z-index:10003;width:min(300px,calc(100vw - 24px));max-height:min(62vh,470px);overflow:auto;background:#172033f5;color:#fff;border:1px solid #ffffff45;border-radius:14px;padding:10px;box-shadow:0 6px 24px #0007}#kkungEmoteMenu[hidden]{display:none}#kkungEmoteMenu .keHead{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;font-weight:800}#kkungEmoteMenu .keGrid{display:grid;grid-template-columns:1fr 1fr;gap:6px}#kkungEmoteMenu button{border:0;border-radius:8px;background:#344563;color:#fff;padding:9px 6px;font:600 12px system-ui;text-align:left}#kkungEmoteMenu button:active{background:#526b96}#kkungEmoteMenu .keStop{background:#8b3434}@media(max-width:700px){#kkungEmoteButton{right:10px;top:58px;bottom:auto;padding:9px 12px}#kkungEmoteMenu{right:10px;top:104px;bottom:auto;width:min(270px,calc(100vw - 20px));max-height:52vh}}';document.head.appendChild(style);
const button=document.createElement('button');button.id='kkungEmoteButton';button.type='button';button.textContent='🕺 이모트';
const menu=document.createElement('div');menu.id='kkungEmoteMenu';menu.hidden=true;
menu.innerHTML='<div class="keHead"><span>🕺 춤 선택</span><button type="button" id="keClose" aria-label="닫기">✕</button></div><div class="keGrid" id="keGrid"></div><button type="button" class="keStop" id="keStop" style="width:100%;margin-top:8px;text-align:center">⏹ 춤 멈추기</button>';
document.body.append(button,menu);
const grid=menu.querySelector('#keGrid');
names.forEach((name)=>{const b=document.createElement('button');b.type='button';b.textContent=icons[0]+' '+name;b.addEventListener('click',()=>{play(1);menu.hidden=true;button.textContent='🕺 이모트'});grid.appendChild(b)});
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
 (P,t)=>{
  const a=Math.sin(t*2),b=Math.cos(t*2);
  // 왼쪽 어깨 자체를 몸 중앙과 앞쪽으로 옮긴 뒤 팔꿈치를 접어 손을 허리 아래 앞에 둔다.
  P.armL.position.set(-.55,1.8,.18);
  P.armL.rotation.set(-.65,0,.75);
  P.elL.rotation.set(-.65,0,.0);
  // 오른팔은 어깨에서 위쪽·안쪽으로 들어 이마 앞에 오게 한다.
  P.armR.position.set(.78,2.08,.42);
  P.armR.rotation.set(-.75,0,-1.85);
  P.elR.rotation.set(-.55,0,-.45);
  // 양발을 캐릭터 정면으로 번갈아 찬다.
  P.legL.rotation.set(-.12-Math.max(0,a)*1.25,0,0);
  P.legR.rotation.set(-.12-Math.max(0,-a)*1.25,0,0);
  P.knL.rotation.x=Math.max(0,a)*.25;
  P.knR.rotation.x=Math.max(0,-a)*.25;
  P.head.rotation.set(0,0,0);
  P.g.rotation.z=.025*b;
  P.g.position.y=.04+Math.abs(a)*.045;
 }
];
window.animChar=function(c,dt){
 const id=Number(c.em)||0;
 if(!c.__kkungArmHome&&c.parts&&c.parts.armL&&c.parts.armR)c.__kkungArmHome={left:c.parts.armL.position.clone(),right:c.parts.armR.position.clone()};
 if(id!==1&&c.__kkungDoppelMate){const m=c.__kkungDoppelMate;if(m.mesh.parent)m.mesh.parent.remove(m.mesh);c.__kkungDoppelMate=null;}
 if(id>0&&c.spd>0.22){
  c.em=0;c.emT=0;
  if(typeof player!=='undefined'&&c===player&&typeof nr!=='undefined'&&nr&&nr.presence)
   nr.presence({ek:0,ec:Date.now()}).catch(()=>{});
 }
 baseAnim(c,dt);
 const dance=Number(c.em)||0;
 if(dance!==1&&c.__kkungArmHome&&c.parts&&c.parts.armL&&c.parts.armR){c.parts.armL.position.copy(c.__kkungArmHome.left);c.parts.armR.position.copy(c.__kkungArmHome.right)}
 if(dance!==1||!c.alive)return;
 const P=c.parts,t=(Number(c.emT)||0)*Math.PI*2;
 routines[dance-1](P,t);


};})();
