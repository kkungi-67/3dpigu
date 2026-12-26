(function(){
  'use strict';
  const allowed=['cat','dog','human'];
  let selected='human';
  try{const v=localStorage.getItem('kkung_avatar');if(allowed.includes(v))selected=v}catch(e){}
  window.__kkungAvatar=selected;
  const byName=new Map(),created=[];
  function decorate(c,type){
    if(!c||!c.parts||!c.parts.g)return;
    type=allowed.includes(type)?type:'human';
    if(c.__kkungAvatar===type)return;
    if(c.__kkungDecor){c.parts.g.remove(c.__kkungDecor);c.__kkungDecor=null}
    c.__kkungAvatar=type;
    if(type==='human')return;
    const group=new THREE.Group();c.__kkungDecor=group;c.parts.g.add(group);
    const material=color=>new THREE.MeshLambertMaterial({color});
    const mesh=(geo,color,x,y,z,rx=0,ry=0,rz=0)=>{
      const m=new THREE.Mesh(geo,material(color));m.position.set(x,y,z);m.rotation.set(rx,ry,rz);group.add(m);
    };
    if(type==='cat'){
      for(const x of [-0.27,0.27]){
        mesh(new THREE.ConeGeometry(.18,.46,4),0x59616d,x,1.02,.02,0,0,x<0?-.14:.14);
        mesh(new THREE.ConeGeometry(.085,.27,4),0xf2a1b6,x,1.04,.12,0,0,x<0?-.14:.14);
      }
      mesh(new THREE.SphereGeometry(.11,10,8),0x59616d,0,.17,.44);
      mesh(new THREE.SphereGeometry(.055,8,6),0xffa8bd,0,.2,.53);
      const tail=new THREE.Group();tail.position.set(0,1.08,-.31);group.add(tail);
      for(let i=0;i<5;i++){
        const part=new THREE.Mesh(new THREE.CylinderGeometry(.075-i*.008,.085-i*.008,.23,8),material(0x59616d));
        part.position.set(0,.11+i*.17,-i*.045);part.rotation.x=.35+i*.1;tail.add(part);
      }
    }else{
      for(const x of [-.34,.34]){
        mesh(new THREE.SphereGeometry(.19,10,8),0x936e50,x,.46,.02,0,0,x<0?-.24:.24);
        mesh(new THREE.SphereGeometry(.105,8,6),0xd59a91,x,.46,.13);
      }
      mesh(new THREE.SphereGeometry(.17,10,8),0xc49a78,0,.15,.46);
      mesh(new THREE.SphereGeometry(.065,8,6),0x222222,0,.2,.59);
      const tail=new THREE.Mesh(new THREE.CylinderGeometry(.1,.13,.52,8),material(0x936e50));
      tail.position.set(0,1.27,-.35);tail.rotation.x=Math.PI/2;group.add(tail);
    }
  }
  function typeFor(name){return byName.get(String(name||''))||((String(name||'')===String(window.__kkungNick||''))?selected:'human')}
  function refresh(){for(const item of created)decorate(item.c,item.idx===99?selected:typeFor(item.name))}
  function install(){
    const box=document.getElementById('deviceBox');
    if(box&&!document.getElementById('avatarPicker')){
      const ui=document.createElement('div');ui.id='avatarPicker';
      ui.style.cssText='margin:8px 0 12px;padding:9px;border:1px solid #ffffff30;border-radius:12px';
      ui.innerHTML='<div style="font-weight:700;margin-bottom:7px">아바타 선택</div><div class="row" style="display:flex;gap:6px"><button id="avCat" class="s" type="button">🐱 고양이</button><button id="avDog" class="s" type="button">🐶 강아지</button><button id="avHuman" class="s" type="button">🧍 사람</button></div><div id="avStatus" style="font-size:12px;opacity:.8;margin-top:6px"></div>';
      box.insertBefore(ui,box.firstChild);
      const buttons={cat:ui.querySelector('#avCat'),dog:ui.querySelector('#avDog'),human:ui.querySelector('#avHuman')};
      const labels={cat:'🐱 고양이 선택됨',dog:'🐶 강아지 선택됨',human:'🧍 기본 사람 선택됨'};
      function choose(type){
        selected=type;window.__kkungAvatar=type;
        try{localStorage.setItem('kkung_avatar',type)}catch(e){}
        window.__kkungNick=(document.getElementById('welcomeText')?.textContent||document.getElementById('nick')?.value||'').trim();
        if(window.__kkungNick)byName.set(window.__kkungNick,type);
        for(const key of allowed){buttons[key].classList.toggle('selected',key===type)}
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
      const r=await oldConnect.apply(this,arguments);
      if(!r)return r;
      const oldJoin=r.join;
      if(typeof oldJoin==='function')r.join=async function(id){return wrapRoom(await oldJoin.call(r,id))};
      wrapRoom(r);
      window.__kkungRoomPresence=patch=>r.presence(patch);
      return r;
    };
  }
  const oldStart=window.startOnline;
  if(typeof oldStart==='function'){
    window.startOnline=function(id,m,host,n,t){
      (m||[]).forEach((peer,i)=>{
        const p=(window.__kkungPeerList||[]).find(x=>x.peer===peer);
        const nm=(n||[])[i];if(nm&&p&&allowed.includes(p.presence?.av))byName.set(String(nm),p.presence.av);
      });
      return oldStart.apply(this,arguments);
    };
  }
  const observer=new MutationObserver(install);
  observer.observe(document.documentElement,{childList:true,subtree:true});
  const originalSetInterval=window.setInterval;
  originalSetInterval(()=>{install();refresh()},1200);
  install();
})();