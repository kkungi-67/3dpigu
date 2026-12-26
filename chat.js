(()=>{
  if(window.__kkungChatReady)return;window.__kkungChatReady=true;
  let ws=null,roomName='lobby',nickname='플레이어',retry=null,joined=false;
  const $=id=>document.getElementById(id);
  const panel=document.createElement('div');
  panel.id='kkungChat';
  panel.style.cssText='position:fixed;left:12px;bottom:12px;z-index:30;width:min(310px,calc(100vw - 24px));font:14px system-ui,sans-serif;color:#fff;background:#172033ee;border:1px solid #ffffff35;border-radius:14px;box-shadow:0 5px 22px #0005;overflow:hidden';
  panel.innerHTML='<div style="display:flex;align-items:center;gap:8px;padding:9px 11px;background:#263653"><b style="flex:1">💬 실시간 채팅</b><button id="kcHide" type="button" style="border:0;border-radius:7px;padding:4px 9px">접기</button></div><div id="kcBody"><div id="kcMessages" role="log" aria-live="polite" style="height:150px;overflow:auto;padding:8px;font-size:13px;line-height:1.5"><div style="opacity:.75">채팅 연결 중...</div></div><form id="kcForm" style="display:flex;gap:5px;padding:7px;border-top:1px solid #ffffff25"><input id="kcInput" maxlength="120" autocomplete="off" placeholder="메시지 입력 (최대 120자)" style="min-width:0;flex:1;border:0;border-radius:8px;padding:9px"><button type="submit" style="border:0;border-radius:8px;padding:0 12px;font-weight:700">전송</button></form><div style="padding:0 9px 8px;font-size:10px;opacity:.7">개인정보·전화번호·학교·비밀번호는 채팅에 쓰지 마!</div></div>';
  document.body.appendChild(panel);
  $('kcHide').onclick=()=>{const b=$('kcBody');const hide=b.style.display!=='none';b.style.display=hide?'none':'block';$('kcHide').textContent=hide?'열기':'접기'};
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
      if(m.t==='chat'&&m.room===roomName)addMessage(m.name,m.text,m.own===true);
    };
    ws.onclose=()=>{joined=false;clearTimeout(retry);retry=setTimeout(connect,2500)};
    ws.onerror=()=>{try{ws.close()}catch{}};
  }
  window.__kkungChatSetRoom=(room,nick)=>{
    roomName=String(room||'lobby').slice(0,60);nickname=String(nick||'플레이어').replace(/[<>\u0000-\u001f]/g,'').slice(0,10)||'플레이어';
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