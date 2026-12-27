(()=>{
  if(window.__kkungChatReady)return;window.__kkungChatReady=true;
  let ws=null,roomName='lobby',nickname='플레이어',retry=null,joined=false;
  const $=id=>document.getElementById(id);
  const panel=document.createElement('div');
  panel.id='kkungChat';
  panel.style.cssText='position:fixed;left:12px;bottom:12px;z-index:30;width:min(310px,calc(100vw - 24px));font:14px system-ui,sans-serif;color:#fff;background:#172033ee;border:1px solid #ffffff35;border-radius:14px;box-shadow:0 5px 22px #0005;overflow:hidden';
  const chatLayout=document.createElement('style');
  chatLayout.textContent='@media(max-width:700px){#kkungChat{left:auto!important;right:10px!important;top:10px!important;bottom:auto!important;width:min(255px,calc(100vw - 20px))!important}#kcMessages{height:88px!important}}';
  document.head.appendChild(chatLayout);
  panel.innerHTML='<div style="display:flex;align-items:center;gap:8px;padding:9px 11px;background:#263653"><b style="flex:1">💬 실시간 채팅</b><button id="kcHide" type="button" style="border:0;border-radius:7px;padding:4px 9px">접기</button></div><div id="kcBody"><div id="kcMessages" role="log" aria-live="polite" style="height:150px;overflow:auto;padding:8px;font-size:13px;line-height:1.5"><div style="opacity:.75">채팅 연결 중...</div></div><form id="kcForm" style="display:flex;gap:5px;padding:7px;border-top:1px solid #ffffff25"><input id="kcInput" maxlength="120" autocomplete="off" placeholder="메시지 입력 (최대 120자)" style="min-width:0;flex:1;border:0;border-radius:8px;padding:9px"><button type="submit" style="border:0;border-radius:8px;padding:0 12px;font-weight:700">전송</button></form><div style="padding:0 9px 8px;font-size:10px;opacity:.7">개인정보·전화번호·학교·비밀번호는 채팅에 쓰지 마!</div></div>';
  document.body.appendChild(panel);
  // 휴대폰에서는 조이스틱을 가리지 않도록 채팅창을 처음엔 접어 둔다.
  if(window.matchMedia('(max-width: 700px)').matches){
    $('kcBody').style.display='none';
    $('kcHide').textContent='열기';
  }
  $('kcHide').onclick=()=>{const b=$('kcBody');const hide=b.style.display!=='none';b.style.display=hide?'none':'block';$('kcHide').textContent=hide?'열기':'접기'};
  // 채팅 입력 중에는 게임의 이동/시점 키 처리기가 키를 받지 않도록 막아 줘.
  const chatInput=()=>$('kcInput');
  window.addEventListener('keydown',e=>{
    if(document.activeElement===chatInput()){
      e.stopImmediatePropagation();
      if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','w','a','s','d','W','A','S','D'].includes(e.key))e.preventDefault();
    }
  },true);
  window.addEventListener('keyup',e=>{
    if(document.activeElement===chatInput())e.stopImmediatePropagation();
  },true);
  chatInput().addEventListener('focus',()=>{
    try{if(typeof keys!=='undefined')for(const k of Object.keys(keys))keys[k]=false}catch{}
    // 입력창에 포커스가 들어오면 게임에 남아 있을 수 있는 이동 키 상태도 초기화한다.
    window.dispatchEvent(new KeyboardEvent('keyup',{key:'w',bubbles:true}));
    window.dispatchEvent(new KeyboardEvent('keyup',{key:'a',bubbles:true}));
    window.dispatchEvent(new KeyboardEvent('keyup',{key:'s',bubbles:true}));
    window.dispatchEvent(new KeyboardEvent('keyup',{key:'d',bubbles:true}));
  });

  // 캐릭터 머리 위에 잠깐 표시되는 3D 말풍선.
  const bubbleChars=new Set();
  function addBubbleTo(c,name){
    if(!c||!c.mesh||!window.THREE||c.__kkungBubble)return;
    try{
      const canvas=document.createElement('canvas');canvas.width=512;canvas.height=160;
      const ctx=canvas.getContext('2d');
      const texture=new THREE.CanvasTexture(canvas);texture.minFilter=THREE.LinearFilter;
      const material=new THREE.SpriteMaterial({map:texture,transparent:true,depthTest:false});
      const sprite=new THREE.Sprite(material);sprite.position.set(0,3.15,0);sprite.scale.set(3.4,1.05,1);sprite.visible=false;
      c.mesh.add(sprite);c.__kkungBubble={canvas,ctx,texture,sprite,timer:null};
      c.__kkungChatName=String(name||'').trim();bubbleChars.add(c);
    }catch{}
  }
  function registerKnown(){
    try{if(typeof lobbyMe!=='undefined'&&lobbyMe)addBubbleTo(lobbyMe,typeof nick!=='undefined'?nick:nickname)}catch{}
    try{if(typeof lobbyAv!=='undefined')for(const [id,c] of Object.entries(lobbyAv))addBubbleTo(c,c.__kkungChatName||'')}catch{}
    try{if(typeof chars!=='undefined'&&Array.isArray(chars))chars.forEach((c,i)=>addBubbleTo(c,typeof matchNames!=='undefined'?matchNames[i]:''))}catch{}
  }
  const previousMakeChar=window.makeChar;
  if(typeof previousMakeChar==='function')window.makeChar=function(...args){
    const c=previousMakeChar.apply(this,args);addBubbleTo(c,args[6]||'');return c;
  };
  function showBubble(name,text){
    registerKnown();
    const target=String(name||'').trim();
    for(const c of bubbleChars){
      if(!c.__kkungBubble)continue;
      if(c.__kkungChatName!==target)continue;
      const b=c.__kkungBubble,{canvas,ctx,sprite,texture}=b;
      ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.fillStyle='rgba(255,255,255,0.97)';ctx.strokeStyle='#263653';ctx.lineWidth=7;
      ctx.beginPath();ctx.roundRect(12,10,488,128,28);ctx.fill();ctx.stroke();
      ctx.fillStyle='#263653';ctx.font='bold 34px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
      let line=String(text||'').slice(0,120);if(line.length>20)line=line.slice(0,19)+'…';
      ctx.fillText(line,256,78,440);texture.needsUpdate=true;sprite.visible=true;
      clearTimeout(b.timer);b.timer=setTimeout(()=>{sprite.visible=false},3500);
    }
  }

  function addMessage(name,text,own=false){
    const list=$('kcMessages'),row=document.createElement('div'),who=document.createElement('b'),msg=document.createElement('span');
    who.textContent=(own?'나':String(name||'플레이어').slice(0,10))+': ';msg.textContent=String(text||'').slice(0,120);
    if(own)who.style.color='#9ed6ff';row.append(who,msg);list.appendChild(row);
    while(list.children.length>60)list.removeChild(list.firstChild);
    list.scrollTop=list.scrollHeight;
  }
  function connect(){
    if(ws&&[0,1].includes(ws.readyState))return;
    const proto=location.protocol==='https:'?'wss://':'ws://';
    ws=new WebSocket(proto+location.host);
    ws.onopen=()=>{ws.send(JSON.stringify({t:'join',room:roomName}));joined=true;};
    ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}
      if(m.t==='snap'&&m.room===roomName){$('kcMessages').replaceChildren();addMessage('안내','채팅에 연결됐어!');}
      if(m.t==='chat'&&m.room===roomName){addMessage(m.name,m.text,m.own===true);showBubble(m.name,m.text);}
    };
    ws.onclose=()=>{joined=false;clearTimeout(retry);retry=setTimeout(connect,2500)};
    ws.onerror=()=>{try{ws.close()}catch{}};
  }
  window.__kkungChatSetRoom=(room,nick)=>{
    roomName=String(room||'lobby').slice(0,60);registerKnown();nickname=String(nick||'플레이어').replace(/[<>\u0000-\u001f]/g,'').slice(0,10)||'플레이어';
    if(ws){try{ws.close()}catch{}ws=null}
    $('kcMessages').replaceChildren();addMessage('안내',roomName==='lobby'?'로비 채팅에 입장했어!':'경기 채팅에 입장했어!');
    connect();
  };
  $('kcForm').addEventListener('submit',e=>{
    e.preventDefault();const input=$('kcInput'),text=input.value.trim();
    if(!text)return;
    if(text.length>120){alert('메시지는 120자 이하로 입력해 줘.');return}
    if(!ws||ws.readyState!==WebSocket.OPEN){addMessage('안내','서버에 다시 연결 중이야.');return}
    ws.send(JSON.stringify({t:'chat',room:roomName,name:nickname,text}));input.value='';
  });
  connect();
})();