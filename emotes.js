(()=>{
'use strict';
if(window.__kkungEmotesReady)return;window.__kkungEmotesReady=true;
const names=['티배깅 바운스','로봇 댄스','디스코 포인트','좌우 흔들기','팔 휘젓기','승리 점프','슬로우 그루브','문워크 흉내','어깨 들썩','손 흔들기','엉덩이 흔들기','팔 교차','손 머리 위로','좌우 스텝','빙글 턴','쿵짝 댄스','작은 바운스','힙합 그루브','팔 파도','슈퍼스타 포즈','토끼 점프','기계 고장','쿨한 인사','손뼉 댄스','한쪽 기울기','스피드 스텝','축하 세리머니','흔들흔들','피날레 포즈','랜덤 파티'];
const icons=['😏','🤖','🪩','↔️','🙌','🏆','🕺','🌙','💃','👋','🍑','❎','🙆','👟','🌀','🥁','🐇','🎧','🌊','⭐','🐰','⚙️','😎','👏','↗️','⚡','🎉','〰️','✨','🎊'];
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
 baseAnim(c,dt);const id=Number(c.em)||0;if(id<1||id>30||!c.alive)return;
 const p=c.parts,t=(Number(c.emT)||0)*Math.PI*2, a=Math.sin(t*2.2),b=Math.cos(t*2.2),q=Math.sin(t*4.4),r=Math.cos(t*1.1),k=id%10;
 c.spd=0;
 switch(k){
  case 1:p.armL.rotation.set(-1.7+a*.35,0,-.75);p.armR.rotation.set(-1.7-a*.35,0,.75);p.legL.rotation.x=q*.48;p.legR.rotation.x=-q*.48;break;
  case 2:p.armL.rotation.set(-2.7,0,-.25+a*.3);p.armR.rotation.set(-2.7,0,.25-a*.3);p.head.rotation.y=a*.25;break;
  case 3:p.armL.rotation.set(-1.1,0,-1.15);p.armR.rotation.set(-1.1,0,1.15);p.head.rotation.z=a*.2;break;
  case 4:p.armL.rotation.set(-.7+a,0,-.9);p.armR.rotation.set(-.7-a,0,.9);p.legL.rotation.x=q*.35;p.legR.rotation.x=-q*.35;break;
  case 5:p.armL.rotation.set(-2.6,0,-.15);p.armR.rotation.set(-2.6,0,.15);c.parts.g.position.y=.16+Math.abs(a)*.22;break;
  case 6:p.armL.rotation.set(-.4,0,-1.3);p.armR.rotation.set(-.4,0,1.3);p.legL.rotation.x=-.35;p.legR.rotation.x=.35;c.parts.g.rotation.y=c.face+a*.18;break;
  case 7:p.armL.rotation.set(-1.2,0,-.9+a*.25);p.armR.rotation.set(-1.2,0,.9-a*.25);p.legL.rotation.x=-q*.55;p.legR.rotation.x=q*.55;break;
  case 8:p.armL.rotation.set(-1.9+a*.3,0,-.4);p.armR.rotation.set(-1.9-a*.3,0,.4);p.head.rotation.z=a*.22;break;
  case 9:p.armL.rotation.set(-2.5,0,-.8);p.armR.rotation.set(-.4,0,.7);p.head.rotation.z=.12*a;break;
  default:p.armL.rotation.set(-1.3+a*.6,0,-.8);p.armR.rotation.set(-1.3-a*.6,0,.8);p.legL.rotation.x=q*.5;p.legR.rotation.x=-q*.5;c.parts.g.position.y=.08+Math.abs(a)*.12;
 }
 // Each emote gets a slightly different rhythm and torso sway.
 c.parts.g.rotation.z=Math.sin(t*(1+(id%4)*.15))*((id%3)+1)*.045;
 c.parts.head.rotation.y+=Math.sin(t+id)*.12;
};
})();