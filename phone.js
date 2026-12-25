/* Retro Arcade phone helper: sound that starts and stays on, and a clean re-measure after the phone is turned.
   Load it before a game's own script. */
(()=>{if(window.__raPhone)return;window.__raPhone=1;
  const N=window.AudioContext||window.webkitAudioContext,all=[],nav=navigator;
  if(N){const F=function(o){const c=o?new N(o):new N();all.push(c);return c};F.prototype=N.prototype;window.AudioContext=window.webkitAudioContext=F}
  /* iPhones treat page sound like a ringtone, so the silent switch mutes it. Ask to be treated like music or video */
  const ios=/iP(hone|ad|od)/.test(nav.userAgent)||(nav.platform==='MacIntel'&&nav.maxTouchPoints>1);let el=null;
  try{if(nav.audioSession)nav.audioSession.type='playback'}catch(e){}
  /* older iPhones: a silent looping clip does the same job */
  function quiet(){if(!ios||nav.audioSession)return;if(!el){const n=4000,b=new Uint8Array(44+n),d=new DataView(b.buffer),w=(o,s)=>{for(let i=0;i<4;i++)b[o+i]=s.charCodeAt(i)};
      w(0,'RIFF');d.setUint32(4,36+n,true);w(8,'WAVE');w(12,'fmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,8000,true);d.setUint32(28,8000,true);d.setUint16(32,1,true);d.setUint16(34,8,true);w(36,'data');d.setUint32(40,n,true);b.fill(128,44);
      el=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));el.loop=true;el.setAttribute('playsinline','')}
    if(el.paused){const p=el.play();if(p)p.catch(()=>{})}}
  /* phones only unlock sound when a finger lifts, and calls or the lock screen can switch it off again */
  const wake=()=>{if(document.hidden)return;if(all.length)quiet();for(const c of all)if(c.state!=='running'&&c.state!=='closed'){const p=c.resume();if(p)p.catch(()=>{})}};
  for(const t of['touchend','pointerup','click','keydown'])addEventListener(t,wake,{capture:true,passive:true});
  const hide=()=>{if(el)el.pause();for(const c of all)if(c.state==='running')c.suspend().catch(()=>{})};
  document.addEventListener('visibilitychange',()=>document.hidden?hide():wake());addEventListener('pagehide',hide);addEventListener('pageshow',wake);
  /* the first size a phone reports after turning is often the old one: measure again once it has settled */
  let q=[];const turn=()=>{q.forEach(clearTimeout);q=[80,250,500,900].map(ms=>setTimeout(()=>dispatchEvent(new Event('resize')),ms))};
  addEventListener('orientationchange',turn);try{screen.orientation.addEventListener('change',turn)}catch(e){}
  const s=document.createElement('style');s.textContent='html{-webkit-text-size-adjust:100%;text-size-adjust:100%}';(document.head||document.documentElement).appendChild(s);
})();
