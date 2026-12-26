(function(){
  'use strict';
  const allowed=['cat','dog','human'];
  let selected='human';
  try{const v=localStorage.getItem('kkung_avatar');if(allowed.includes(v))selected=v}catch(e){}
  window.__kkungAvatar=selected;
  const byName=new Map(),created=[];
  function decorate(c,type){
    if(!c||!c.parts||!c.parts.g||!c.parts.head)return;
    type=allowed.includes(type)?type:'human';
    if(c.__kkungAvatar===type)return;
    if(c.__kkungDecor){c.parts.g.remove(c.__kkungDecor);c.__kkungDecor=null}
    c.__kkungAvatar=type;
    if(type==='human')return;
    const g=new THREE.Group(),head=c.parts.head;
    c.__kkungDecor=g;c.parts.g.add(g);
    const mat=color=>new THREE.MeshLambertMaterial({color});
    const add=(parent,geo,color,x,y,z,rx=0,ry=0,rz=0)=>{
      const m=new THREE.Mesh(geo,mat(color));m.position.set(x,y,z);m.rotation.set(rx,ry,rz);parent.add(m);return m;
    };
    // Attach ears and face to the head pivot so they follow head animation.
    if(type==='cat'){
      const fur=0x626b78,pink=0xf3a4b8;
      for(const x of [-.25,.25]){
        add(head,new THREE.ConeGeometry(.19,.43,4),fur,x,.88,0,0,0,x<0?-.18:.18);
        add(head,new THREE.ConeGeometry(.105,.27,4),pink,x,.89,.105,0,0,x<0?-.18:.18);
      }
      add(head,new THREE.BoxGeometry(.70,.64,.045),fur,0,.39,.425);
      for(const x of [-.18,.18])add(head,new THREE.SphereGeometry(.045,10,8),0xffffff,x,.49,.46);
      for(const x of [-.18,.18])add(head,new THREE.SphereGeometry(.022,8,6),0x171717,x,.49,.485);
      add(head,new THREE.SphereGeometry(.045,8,6),pink,0,.30,.47);
      for(const x of [-1,1]){
        add(head,new THREE.BoxGeometry(.18,.018,.012),0xe6e6e6,x*.28,.30,.47,0,0,x*.12);
        add(head,new THREE.BoxGeometry(.18,.018,.012),0xe6e6e6,x*.28,.25,.47,0,0,-x*.12);
      }
      const tail=new THREE.Group();tail.position.set(0,1.05,-.29);g.add(tail);
      for(let i=0;i<4;i++)add(tail,new THREE.SphereGeometry(.105-i*.012,10,8),fur,0,.12+i*.15,-i*.045,0,0,0);
    }else{
      const brown=0x986b49,inner=0xd69a91;
      for(const x of [-.39,.39]){
        add(head,new THREE.SphereGeometry(.17,12,10),brown,x,.38,.015,0,0,x<0?-.3:.3).scale.set(.72,1.5,.65);
        add(head,new THREE.SphereGeometry(.085,10,8),inner,x,.39,.12).scale.set(.8,1.3,.5);
      }
      add(head,new THREE.BoxGeometry(.70,.64,.045),0xd9b58e,0,.39,.425);
      for(const x of [-.17,.17])add(head,new THREE.SphereGeometry(.035,10,8),0x171717,x,.51,.46);
      add(head,new THREE.SphereGeometry(.13,12,10),0xe7c9a7,0,.25,.48).scale.set(1.35,.78,.7);
      add(head,new THREE.SphereGeometry(.055,10,8),0x252020,0,.29,.56);
      const tail=add(g,new THREE.SphereGeometry(.19,12,10),brown,0,1.1,-.36);
      tail.scale.set(.7,1.5,.7);tail.rotation.z=-.35;
    }
  }
  function typeFor(name){return byName.get(String(name||''))||((String(name||'')===String(window.__kkungNick||''))?selected:'human')}
  function refresh(){for(const item of created)decorate(item.c,item.idx===99?selected:typeFor(item.name))}
  function install(){
    const box=document.getElementById('deviceBox');
    if(box&&!document.getElementById('avatarPicker')){
      const ui=document.createElement('div');ui.id='avatarPicker';
      ui.style.cssText='margin:8px 0 12px;padding:9px;border:1px solid #ffffff30;border-radius:12px';
      ui.innerHTML='<div style="font-weight:700;margin-bottom:7px">아바타 선택</div><div style="display:flex;gap:6px;flex-wrap:wrap"><button id="avCat" class="s" type="button">🐱 고양이</button><button id="avDog" class="s" type="button">🐶 강아지</button><button id="avHuman" class="s" type="button">🧍 사람</button></div><div id="avStatus" style="font-size:12px;opacity:.8;margin-top:6px"></div>';
      box.insertBefore(ui,box.firstChild);
      const buttons={cat:ui.querySelector('#avCat'),dog:ui.querySelector('#avDog'),human:ui.querySelector('#avHuman')};
      const labels={cat:'🐱 고양이 선택됨',dog:'🐶 강아지 선택됨',human:'🧍 기본 사람 선택됨'};
      function choose(type){
        selected=type;window.__kkungAvatar=type;
        try{localStorage.setItem('kkung_avatar',type)}catch(e){}
        window.__kkungNick=(document.getElementById('welcomeText')?.textContent||document.getElementById('nick')?.value||'').trim();
        if(window.__kkungNick)byName.set(window.__kkungNick,type);
        for(const key of allowed)buttons[key].classList.toggle('selected',key===type);
        ui.querySelector('#avStatus').textContent=labels[type];
        if(window.__kkungRoomPresence)window.__kkungRoomPresence({av:type});
        refresh();
      }
      for(const key of allowed)buttons[key].addEventListener('click',()=>choose(key));
      choose(selected);
    }
  }
  const oldMake=window.makeChar;
  if(typeof oldMake==='function'){
    window.makeChar=function(...args){
      const c=oldMake.apply(this,args);created.push({c,name:args[6],idx:args[1]});
      decorate(c,args[1]===99?selected:typeFor(args[6]));return c;
    };
  }
  function wrapRoom(r){
    if(!r||r.__kkungWrapped)return r;
    r.__kkungWrapped=true;
    const oldOn=r.onPeers;
    if(typeof oldOn==='function')r.onPeers=function(cb){return oldOn.call(r,ch=>{
      window.__kkungPeerList=ch.peers||[];
      for(const p of ch.peers||[]){const pr=p.presence||{};if(pr.nm&&allowed.includes(pr.av))byName.set(String(pr.nm),pr.av)}
      refresh();cb(ch);
    })};
    const oldPresence=r.presence;
    if(typeof oldPresence==='function')r.presence=async patch=>oldPresence.call(r,Object.assign({},patch,{av:selected}));
    return r;
  }
  const oldConnect=window.connectNet;
  if(typeof oldConnect==='function'){
    window.connectNet=async function(){
      const r=await oldConnect.apply(this,arguments);if(!r)return r;
      const oldJoin=r.join;
      if(typeof oldJoin==='function')r.join=async function(id){return wrapRoom(await oldJoin.call(r,id))};
      wrapRoom(r);window.__kkungRoomPresence=patch=>r.presence(patch);return r;
    };
  }
  const oldStart=window.startOnline;
  if(typeof oldStart==='function'){
    window.startOnline=function(id,m,host,n,t){
      (m||[]).forEach((peer,i)=>{const p=(window.__kkungPeerList||[]).find(x=>x.peer===peer);const nm=(n||[])[i];if(nm&&p&&allowed.includes(p.presence?.av))byName.set(String(nm),p.presence.av)});
      return oldStart.apply(this,arguments);
    };
  }
  const observer=new MutationObserver(install);
  observer.observe(document.documentElement,{childList:true,subtree:true});
  window.setInterval(()=>{install();refresh()},1200);install();
})();