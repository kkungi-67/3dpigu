(function(){
  'use strict';
  const allowed=['cat','dog','human'];
  let selected='cat';
  try{const v=localStorage.getItem('kkung_avatar');if(allowed.includes(v))selected=v}catch(e){}
  window.__kkungAvatar=selected;
  const byName=new Map(),created=[];
  function decorate(c,type){
    if(!c||!c.parts||!c.parts.g||!c.parts.head)return;
    type=allowed.includes(type)?type:'human';
    if(c.__kkungAvatar===type)return;
    if(c.__kkungDecor){c.parts.g.remove(c.__kkungDecor);c.__kkungDecor=null}
    if(c.__kkungOriginalMaterials){
      for(const [mesh,material,visible] of c.__kkungOriginalMaterials){mesh.material=material;mesh.visible=visible===undefined?true:visible;}
    }
    c.__kkungAvatar=type;
    if(type==='human')return;
    const fur=type==='cat'?0x68717d:0x9b704e;
    // Coat the original body, arms and legs while keeping their shapes and animation.
    c.__kkungOriginalMaterials=[];
    c.parts.g.traverse(obj=>{
      if(obj.isMesh && obj.material){
        c.__kkungOriginalMaterials.push([obj,obj.material,obj.visible]);
        if(type==='cat'){obj.visible=false;}else{obj.material=obj.material.clone();obj.material.color.setHex(fur);}
      }
    });
    const g=new THREE.Group(),head=c.parts.head;
    c.__kkungDecor=g;c.parts.g.add(g);
    const mat=color=>new THREE.MeshLambertMaterial({color});
    const add=(parent,geo,color,x,y,z,rx=0,ry=0,rz=0)=>{
      const m=new THREE.Mesh(geo,mat(color));m.position.set(x,y,z);m.rotation.set(rx,ry,rz);parent.add(m);return m;
    };
    // Rounded cat silhouette: hide the old block parts and build soft shapes on the same animated joints.
    if(type==='cat'){
      const body=add(g,new THREE.SphereGeometry(.57,20,16),0x9aa4b1,0,1.43,0);
      body.scale.set(.92,1.28,.72);
      const belly=add(g,new THREE.SphereGeometry(.38,16,12),0xe5e8ec,0,1.40,.29);
      belly.scale.set(.95,1.15,.35);
      const pink=0xf0a0b6;
      const limb=(parent,y,furColor,scale)=>{const m=add(parent,new THREE.SphereGeometry(.22,14,12),furColor,0,y,0);m.scale.set(scale[0],scale[1],scale[2]);return m};
      limb(c.parts.armL,-.28,0x8793a2,[1,1.65,1]);limb(c.parts.armR,-.28,0x8793a2,[1,1.65,1]);
      limb(c.parts.elL,-.24,0x9aa4b1,[.95,1.5,.95]);limb(c.parts.elR,-.24,0x9aa4b1,[.95,1.5,.95]);
      limb(c.parts.legL,-.28,0x8793a2,[1.12,1.55,1.05]);limb(c.parts.legR,-.28,0x8793a2,[1.12,1.55,1.05]);
      limb(c.parts.knL,-.25,0x9aa4b1,[1.05,1.25,1.05]);limb(c.parts.knR,-.25,0x9aa4b1,[1.05,1.25,1.05]);
      const pawL=add(c.parts.knL,new THREE.SphereGeometry(.19,12,10),0xe5e8ec,0,-.48,.09);pawL.scale.set(1.2,.55,1.35);
      const pawR=add(c.parts.knR,new THREE.SphereGeometry(.19,12,10),0xe5e8ec,0,-.48,.09);pawR.scale.set(1.2,.55,1.35);
      const headBall=add(head,new THREE.SphereGeometry(.48,20,16),0xaab3bf,0,.38,.04);headBall.scale.set(1.08,.98,.88);
      for(const x of [-.25,.25]){
        add(head,new THREE.ConeGeometry(.19,.43,4),0x8793a2,x,.83,0,0,0,x<0?-.18:.18);
        add(head,new THREE.ConeGeometry(.105,.27,4),pink,x,.84,.105,0,0,x<0?-.18:.18);
      }
      for(const x of [-.17,.17]){
        add(head,new THREE.SphereGeometry(.085,14,12),0xfff4dc,x,.47,.405);
        add(head,new THREE.SphereGeometry(.044,12,10),0x273342,x,.47,.45);
        add(head,new THREE.SphereGeometry(.018,8,8),0xffffff,x-.012,.49,.48);
      }
      const muzzle=add(head,new THREE.SphereGeometry(.19,14,12),0xe9edf1,0,.25,.39);muzzle.scale.set(1.35,.72,.7);
      add(head,new THREE.SphereGeometry(.055,10,8),pink,0,.31,.52);
      add(head,new THREE.BoxGeometry(.018,.12,.012),0x505966,0,.20,.52);
      for(const x of [-1,1]){
        add(head,new THREE.BoxGeometry(.22,.012,.01),0xe8e8e8,x*.34,.30,.46,0,0,x*.08);
        add(head,new THREE.BoxGeometry(.22,.012,.01),0xe8e8e8,x*.34,.24,.46,0,0,-x*.08);
      }
      const tail=new THREE.Group();tail.position.set(0,1.02,-.34);g.add(tail);
      for(let i=0;i<6;i++){const seg=add(tail,new THREE.SphereGeometry(.13-i*.012,12,10),0x8793a2,0,.10+i*.12,-i*.045);seg.scale.set(1,1.2,1);}
    }else{
      // Soft chest patch gives the dog silhouette a coat-like appearance.
      add(g,new THREE.SphereGeometry(.38,16,12),0xd9b991,0,1.48,.265).scale.set(1.05,1.25,.42);
    }
    if(type==='cat'){

      for(const x of [-.25,.25]){
        add(head,new THREE.ConeGeometry(.19,.43,4),fur,x,.88,0,0,0,x<0?-.18:.18);
        add(head,new THREE.ConeGeometry(.105,.27,4),pink,x,.89,.105,0,0,x<0?-.18:.18);
      }
      add(head,new THREE.SphereGeometry(.36,16,12),fur,0,.39,.24).scale.set(1.02,.93,.55);
      for(const x of [-.17,.17]){
        add(head,new THREE.SphereGeometry(.075,12,10),0xf5f1d8,x,.49,.43);
        add(head,new THREE.SphereGeometry(.035,10,8),0x17202a,x,.49,.49);
      }
      add(head,new THREE.SphereGeometry(.055,10,8),pink,0,.30,.49);
      add(head,new THREE.BoxGeometry(.16,.018,.012),0x30343b,-.25,.29,.48,0,0,-.12);
      add(head,new THREE.BoxGeometry(.16,.018,.012),0x30343b,.25,.29,.48,0,0,.12);
      for(const x of [-1,1]){
        add(head,new THREE.BoxGeometry(.22,.012,.01),0xe8e8e8,x*.30,.31,.47,0,0,x*.10);
        add(head,new THREE.BoxGeometry(.22,.012,.01),0xe8e8e8,x*.30,.25,.47,0,0,-x*.10);
      }
      const tail=new THREE.Group();tail.position.set(0,1.02,-.30);g.add(tail);
      for(let i=0;i<5;i++)add(tail,new THREE.SphereGeometry(.105-i*.009,10,8),fur,0,.10+i*.14,-i*.04);
    }else{
      const inner=0xd69a91;
      for(const x of [-.39,.39]){
        add(head,new THREE.SphereGeometry(.18,12,10),fur,x,.39,.015,0,0,x<0?-.35:.35).scale.set(.72,1.5,.65);
        add(head,new THREE.SphereGeometry(.09,10,8),inner,x,.40,.12).scale.set(.8,1.3,.5);
      }
      add(head,new THREE.SphereGeometry(.36,16,12),fur,0,.39,.24).scale.set(1.02,.93,.55);
      for(const x of [-.17,.17])add(head,new THREE.SphereGeometry(.045,10,8),0x171717,x,.51,.46);
      add(head,new THREE.SphereGeometry(.18,14,10),0xe6c99e,0,.25,.48).scale.set(1.35,.82,.72);
      add(head,new THREE.SphereGeometry(.065,10,8),0x242020,0,.31,.59);
      const tail=add(g,new THREE.SphereGeometry(.19,12,10),fur,0,1.08,-.36);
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