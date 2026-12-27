// 꿍의 피구 오리지널 게임 효과음
(()=>{
  let ctx=null, lastThrow=0;
  function audio(){
    if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;ctx=new AC()}
    if(ctx.state==="suspended")ctx.resume().catch(()=>{});
    return ctx;
  }
  function muted(){const b=document.getElementById("snd");return b&&b.textContent.includes("🔇")}
  function osc(freq,end,duration,type,volume){
    const a=audio();if(!a||muted())return;
    const t=a.currentTime,o=a.createOscillator(),g=a.createGain();
    o.type=type;o.frequency.setValueAtTime(freq,t);
    o.frequency.exponentialRampToValueAtTime(Math.max(30,end),t+duration);
    g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
    o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+duration+.02);
  }
  function hiss(duration,volume,frequency){
    const a=audio();if(!a||muted())return;
    const n=Math.floor(a.sampleRate*duration),buf=a.createBuffer(1,n,a.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
    const src=a.createBufferSource(),filter=a.createBiquadFilter(),gain=a.createGain();
    src.buffer=buf;filter.type="bandpass";filter.frequency.value=frequency;gain.gain.value=volume;
    src.connect(filter);filter.connect(gain);gain.connect(a.destination);src.start();
  }
  function playThrow(){if(Date.now()-lastThrow<120)return;lastThrow=Date.now();osc(430,145,.09,"sawtooth",.16);hiss(.1,.12,1250);setTimeout(()=>osc(190,80,.08,"triangle",.12),40)}
  function playHit(){osc(145,58,.13,"triangle",.23);hiss(.1,.17,480);setTimeout(()=>osc(92,45,.1,"sine",.13),45)}
  const originalDispatch=WebSocket.prototype.dispatchEvent;
  WebSocket.prototype.dispatchEvent=function(ev){
    if(ev&&ev.type==="message"){
      try{const m=JSON.parse(ev.data);if(m.t==="sfx"&&m.kind==="throw")playThrow()}catch(_){}
    }
    return originalDispatch.call(this,ev);
  };
  function patchHit(){
    if(typeof window.setOut==="function"&&!window.setOut.__kkungSfx){
      const original=window.setOut;
      const wrapped=function(c){const was=!!(c&&c.alive);const result=original.apply(this,arguments);if(was)playHit();return result};
      wrapped.__kkungSfx=true;window.setOut=wrapped;
    }
    if(typeof window.throwBall==="function"&&!window.throwBall.__kkungSfx){
      const original=window.throwBall;
      const wrapped=function(){playThrow();return original.apply(this,arguments)};
      wrapped.__kkungSfx=true;window.throwBall=wrapped;
    }
  }
  setInterval(patchHit,100);
  ["pointerdown","keydown","touchstart"].forEach(e=>addEventListener(e,()=>{const a=audio();if(a&&a.state==="suspended")a.resume().catch(()=>{})},{passive:true}));
})();