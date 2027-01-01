/* Trip games: made for this app. Most work offline; the 🌐 map games need internet.
   Opened from Settings → Play games. Best scores are saved on this phone. If you add your name,
   your best scores (and Jingle Words results) are shared with the family through the trip database. */
(function(){
"use strict";
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
// GR = the games' random numbers. In an online race everyone gets the same seed, so the same level. Effects use their own (fr).
let GR=Math.random;
function seedRandom(seed){let s=seed>>>0;GR=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rnd=(a,b)=>a+GR()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),pick=a=>a[Math.floor(GR()*a.length)],lerp=(a,b,t)=>a+(b-a)*t;
const fr=(a,b)=>a+Math.random()*(b-a),fpick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(GR()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const cname=c=>String(c&&c.name||"").split(/\s*[+(&\/,]/)[0].trim();
let P={};   // colours
function palette(){const dark=getComputedStyle(document.documentElement).colorScheme.includes("dark");
  P=dark?{dark,bg:"#15120f",panel:"#241f1a",line:"#3a332b",ink:"#f3ece1",muted:"#a69b8a",gold:"#e2b866",red:"#e2574c",green:"#4fb07c",blue:"#5ea7e6",ice:"#26445e",ice2:"#3d6a8f",snow:"#e4ecf2",snow2:"#b9c9d6",sky1:"#08121f",sky2:"#1b2d45",far:"#1d3048",mid:"#16263a",pine:"#1f5c40",pine2:"#2b7351"}
           :{dark,bg:"#f7f2ea",panel:"#ece4d6",line:"#ddd2bf",ink:"#2a2521",muted:"#857a6b",gold:"#c99a3e",red:"#c8443a",green:"#2f8a58",blue:"#3b82c4",ice:"#cfe4f3",ice2:"#8dbbe0",snow:"#ffffff",snow2:"#dbe6ee",sky1:"#a9cdea",sky2:"#eef4f7",far:"#c3d6e6",mid:"#9fbcd2",pine:"#1f6b45",pine2:"#2e8556"}}
// emoji sprites, drawn once and reused
const EMO={};let DPR=1;
function emo(ctx,ch,x,y,size,flip,rot){const k=ch+"|"+Math.round(size);let c=EMO[k];
  if(!c){c=document.createElement("canvas");const s=Math.ceil(size*1.35*DPR);c.width=c.height=s;const g=c.getContext("2d");g.textAlign="center";g.textBaseline="middle";
    g.font=`${Math.round(size*DPR)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;g.fillText(ch,s/2,s/2+size*DPR*.06);EMO[k]=c}
  const w=c.width/DPR;ctx.save();ctx.translate(x,y);if(rot)ctx.rotate(rot);if(flip)ctx.scale(-1,1);ctx.drawImage(c,-w/2,-w/2,w,w);ctx.restore()}
function rr(ctx,x,y,w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
const FONT=`-apple-system,system-ui,"Segoe UI",Roboto,sans-serif`;
function txt(ctx,s,x,y,size,color,weight,align){ctx.fillStyle=color||P.ink;ctx.font=`${weight||600} ${size}px ${FONT}`;ctx.textAlign=align||"center";ctx.textBaseline="middle";ctx.fillText(s,x,y)}
function txtO(ctx,s,x,y,size,fill,stroke,weight,align){ctx.font=`${weight||900} ${size}px ${FONT}`;ctx.textAlign=align||"center";ctx.textBaseline="middle";ctx.lineJoin="round";ctx.lineWidth=Math.max(2.5,size*.13);ctx.strokeStyle=stroke||"rgba(0,0,0,.35)";ctx.strokeText(s,x,y);ctx.fillStyle=fill||"#fff";ctx.fillText(s,x,y)}
function sky(c,w,h,a,b){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,a||P.sky1);g.addColorStop(1,b||P.sky2);c.fillStyle=g;c.fillRect(0,0,w,h)}

// ---------------- sound (made in code, no files) ----------------
let AC=null,SND=LS.get("gm_snd",1);
function audio(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume()}catch(e){AC=null}return AC}
function tone(f,dur,type,vol,to,delay){const a=SND&&audio();if(!a)return;const t=a.currentTime+(delay||0),o=a.createOscillator(),g=a.createGain();o.type=type||"sine";o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol||.12,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+dur+.03)}
function noise(dur,vol,freq,type){const a=SND&&audio();if(!a)return;const n=Math.floor(a.sampleRate*dur),b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);
  const s=a.createBufferSource();s.buffer=b;const f=a.createBiquadFilter();f.type=type||"lowpass";f.frequency.value=freq||900;const g=a.createGain();g.gain.value=vol||.25;s.connect(f);f.connect(g);g.connect(a.destination);s.start()}
function bell(f,dur,vol){const a=SND&&audio();if(!a)return;const t=a.currentTime,g=a.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol||.3,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+(dur||.8));g.connect(a.destination);
  [[1,"sine",1],[2.76,"sine",.35],[5.4,"triangle",.12]].forEach(([m,type,v])=>{const o=a.createOscillator(),og=a.createGain();o.type=type;o.frequency.value=f*m;og.gain.value=v;o.connect(og);og.connect(g);o.start(t);o.stop(t+(dur||.8)+.05)})}
const SFX={jump:()=>tone(330,.17,"square",.045,660),point:()=>{tone(988,.08,"square",.04);tone(1480,.16,"square",.04,0,.08)},hit:()=>{noise(.3,.35,600);tone(150,.28,"sawtooth",.06,55)},
  pop:()=>tone(560,.09,"sine",.16,1000),coin:()=>{tone(988,.07,"square",.04);tone(1319,.2,"square",.04,0,.07)},flap:()=>noise(.09,.1,1400,"bandpass"),
  win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.3,"triangle",.1,0,i*.1)),bad:()=>tone(220,.28,"square",.05,110),tick:()=>tone(1400,.025,"square",.025),
  swish:()=>noise(.14,.12,2600,"bandpass"),slice:()=>{noise(.1,.18,3800,"highpass");tone(700,.09,"sine",.05,1500)},ding:()=>bell(1568,.7,.14),thud:()=>{noise(.12,.3,300);tone(110,.12,"sine",.12,60)},
  boom:()=>{noise(.7,.5,420);tone(90,.6,"sawtooth",.08,35)},gate:()=>tone(1046,.12,"triangle",.08,1568),whoosh:()=>noise(.35,.12,900,"bandpass")};
const sfx=k=>{try{SFX[k]&&SFX[k]()}catch(e){}};

// ---------------- effects: particles, floating text, screen shake ----------------
let FX=[],shakeT=0,shakeM=0;
const FXC=()=>[P.gold,P.red,P.green,"#fff",P.blue];
function burst(x,y,o){o=o||{};const n=o.n||14,cols=o.c||FXC();for(let i=0;i<n;i++){const a=o.a!=null?o.a+fr(-(o.spread||.6),o.spread||.6):fr(0,Math.PI*2),v=fr(o.v0||70,o.v1||240);
  FX.push({k:o.k||"dot",x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(o.up==null?60:o.up),g:o.g==null?520:o.g,r:fr(o.r0||2,o.r1||4.5),c:fpick(cols),t:0,life:fr(.5,1)*(o.life||.9),rot:fr(0,6),vr:fr(-9,9)})}}
function floatTxt(x,y,s,col,size){FX.push({k:"txt",x,y,s,c:col||P.gold,t:0,life:.9,size:size||18,vy:-55})}
function shake(m,t){shakeM=Math.max(shakeM,m);shakeT=Math.max(shakeT,t||.28)}
function drawFX(c,dt){if(!FX.length)return;for(const f of FX){f.t+=dt;if(f.k==="txt"){f.y+=f.vy*dt;f.vy*=.96}else{f.vy+=f.g*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.985;f.rot+=f.vr*dt}}
  FX=FX.filter(f=>f.t<f.life);for(const f of FX){const a=1-f.t/f.life;c.globalAlpha=Math.min(1,a*1.6);
    if(f.k==="txt"){txtO(c,f.s,f.x,f.y,f.size,f.c,"rgba(0,0,0,.4)",900)}
    else if(f.k==="conf"){c.save();c.translate(f.x,f.y);c.rotate(f.rot);c.fillStyle=f.c;c.fillRect(-f.r,-f.r*.45,f.r*2,f.r*.9);c.restore()}
    else if(f.k==="star"){c.save();c.translate(f.x,f.y);c.rotate(f.rot);c.fillStyle=f.c;c.beginPath();for(let i=0;i<8;i++){const rr2=i%2?f.r*.4:f.r*1.3,an=i*Math.PI/4;c.lineTo(Math.cos(an)*rr2,Math.sin(an)*rr2)}c.closePath();c.fill();c.restore()}
    else{c.fillStyle=f.c;c.beginPath();c.arc(f.x,f.y,f.r*(f.k==="snow"?1:.6+a*.4),0,7);c.fill()}}c.globalAlpha=1}
function confetti(){for(let i=0;i<3;i++)burst(W*(.2+i*.3),H*.35,{n:26,k:"conf",v0:120,v1:380,up:160,r0:3,r1:6,life:1.6,g:420})}

// ---------------- family scores (shared through the trip database, only with a name set) ----------------
const famOK=()=>{try{return typeof FB==="string"&&typeof FAM==="string"&&!!FAM}catch(e){return false}};
const myName=()=>String(LS.get("gm_name","")||"").trim().slice(0,14);
const myId=()=>{let p=LS.get("gm_pid","");if(!p){p=Math.random().toString(36).slice(2,12);LS.set("gm_pid",p)}return p};
// scores, Jingle Words and streaks are kept per NAME, so a borrowed phone never mixes people up
const pkey=n=>String(n||"").trim().toLowerCase().replace(/[.$#\[\]\/\s]+/g,"_").slice(0,20);
const meK=()=>{const n=myName();return n?"@"+pkey(n):""};
const better=(g,a,b)=>!!a&&(!b||(g.low?a<b:a>b));
function names(){const a=LS.get("gm_names",[]);return Array.isArray(a)?a.filter(x=>typeof x==="string"&&x.trim()):[]}
function addName(n){if(!n)return;const k=n.toLowerCase();LS.set("gm_names",[n].concat(names().filter(x=>x.toLowerCase()!==k)).slice(0,6))}
function setName(v){v=String(v||"").replace(/[^\p{L}\p{N} .'-]/gu,"").trim().slice(0,14);if(v===myName())return false;LS.set("gm_name",v);addName(v);return true}
// once: scores saved before v79 belonged to whoever's name was on the phone then
function migrate(){if(LS.get("gm_v79",0))return;LS.set("gm_v79",1);const n=myName();if(!n)return;const sx=meK();
  const mv=k=>{try{const v=localStorage.getItem(k);if(v!=null){if(localStorage.getItem(k+sx)==null)localStorage.setItem(k+sx,v);localStorage.removeItem(k)}}catch(e){}};
  GAMES.forEach(g=>mv("gm_"+g.id));mv("jw_day");mv("jw_stats");addName(n)}
// gWhy = why the last family download failed ("" if it worked)
let gWhy="";
function famGet(path){if(!famOK())return Promise.resolve(null);return netGet(`${FB}/families/${FAM}/games/${path}.json`).then(j=>{gWhy="";return j}).catch(async e=>{gWhy=whyTxt(await whyOf(e),"The family’s shared storage")[0];return null})}
function famPut(path,v){if(!famOK()||!(v&&v.n||myName()))return;fetch(`${FB}/families/${FAM}/games/${path}.json`,{method:"PUT",body:JSON.stringify(v)}).catch(()=>{})}
let FAMB={},famAt=0;
function famLoad(){if(Date.now()-famAt<15000)return;famAt=Date.now();famGet("best").then(j=>{if(j&&typeof j==="object"){FAMB=j;syncUp();paintCrowns()}})}
// the best score the family database has for one name
function famBestFor(g,n){const k=String(n||"").trim().toLowerCase();let r=0;if(!k)return 0;Object.values(FAMB[g.id]||{}).forEach(v=>{if(v&&String(v.n||"").trim().toLowerCase()===k&&typeof v.s==="number"&&isFinite(v.s)&&better(g,v.s,r))r=v.s});return r}
// scores made offline get shared later, each under the name that made it
function syncUp(){if(navigator.onLine===false)return;names().forEach(n=>GAMES.forEach(g=>{if(g.noShare)return;const l=LS.get("gm_"+g.id+"@"+pkey(n),0);if(better(g,l,famBestFor(g,n)))shareBest(g,l,n)}))}
// everyone's best score for a game, best first. Same name on two phones counts as one person.
function famRanks(g){const m=FAMB[g.id]||{},me=myId(),by={};
  const add=(n,v)=>{if(!n||typeof v!=="number"||!isFinite(v))return;const nm=String(n).trim().slice(0,14),k=nm.toLowerCase();if(!k)return;const o=by[k];if(!o||(g.low?v<o.s:v>o.s))by[k]={n:nm,s:v}};
  Object.values(m).forEach(v=>{if(v)add(v.n,v.s)});const n=myName(),l=n?LS.get("gm_"+g.id+meK(),0):0;if(l)add(n,l);
  return Object.values(by).sort((a,b2)=>g.low?a.s-b2.s:b2.s-a.s)}
function leader(g){return famRanks(g)[0]||null}
// saved under the name (not the phone). Only replaces the family copy if this score is better.
function shareBest(g,score,n){n=n||myName();if(!n||g.noShare||!famOK())return;const k=pkey(n),m=FAMB[g.id]=FAMB[g.id]||{};if(!m[k]||better(g,score,m[k].s))m[k]={n,s:score};if(navigator.onLine===false)return;
  const url=`${FB}/families/${FAM}/games/best/${g.id}/${encodeURIComponent(k)}.json`;
  fetch(url).then(r=>r.ok?r.json():Promise.reject()).then(v=>{if(v&&typeof v.s==="number"&&!better(g,score,v.s))return;return fetch(url,{method:"PUT",body:JSON.stringify({n,s:score,at:Date.now()})})}).catch(()=>{})}
function paintCrowns(){if(!dlg||cur)return;dlg.querySelectorAll(".gm-tile").forEach(t=>{const g=GAMES.find(x=>x.id===t.dataset.g),el=t.querySelector(".gm-crown");if(!g||!el)return;const L=leader(g);
  el.textContent=L?`👑 ${L.n} · ${g.fmt?g.fmt(L.s):L.s}`:"";el.hidden=!L})}

// ---------------- the engine ----------------
let dlg,stage,cv,ctx,ov,ctrls,domEl,hudEl,hudScore,hudBest,hudTitle,cur=null,raf=0,last=0,down=null,W=0,H=0,repeatT=0;
const E={state:"ready",score:0,won:false,
  get W(){return W},get H(){return H},get dom(){return domEl},get cv(){return cv},
  setScore(n){E.score=n;hudScore.textContent=cur.fmt?cur.fmt(n):n;if(E.mp)mpScore()},mp:null,live(d){liveSend(d)},mpSend(o){if(MP&&E.mp){const u={};for(const k in o)u[`mv/r${E.mp.r}/${k}`]=o[k];return fbDo("/"+MP.code,"PATCH",u)}},
  add(n){E.setScore(E.score+n)},
  over(title,sub){if(E.state!=="play")return;E.state="over";const g=cur,b=best(g),vs=!!(E.mp&&g.mpTurn);let nb=false;
    const lk="gm_"+g.id+meK(),who=myName();if(!vs&&(g.low?E.won&&(!b||E.score<b):E.score>b)){nb=true}if(!vs&&(g.low?E.won&&better(g,E.score,LS.get(lk,0)):E.score>LS.get(lk,0)))LS.set(lk,E.score);
    if(nb)shareBest(g,E.score);paintBest();
    if(E.won||nb&&b){sfx("win");if(!g.dom)confetti()}else{sfx(g.overSound||"bad");if(navigator.vibrate)try{navigator.vibrate(60)}catch(e){}}
    if(E.mp&&MP){mpOver(title,sub);return}
    const hs=E.hideScore,L=leader(g),fam=!hs&&L&&!(nb&&L.n.toLowerCase()===myName().toLowerCase())?`<p class="gm-fam">👑 Family best: <b>${esc(L.n)}</b> · ${g.fmt?g.fmt(L.s):L.s}</p>`:"";
    setTimeout(()=>{if(cur!==g||E.state!=="over")return;showOv(title||(E.won?"You did it!":"Game over"),`${sub?sub+"<br>":""}${hs?"":`${g.scoreName||"Score"}: <b>${g.fmt?g.fmt(E.score):E.score}</b>`}${nb?(who&&!g.noShare?` · new best for <b>${esc(who)}</b>! 🎉`:" · new best! 🎉"):""}`,"Play again",fam,E.won||nb&&b?"🏆":g.icon)},g.overDelay==null?450:g.overDelay)},
  win(title,sub){E.won=true;E.over(title,sub)},
  burst,floatTxt,shake,sfx,confetti};
// this player's best: their own on this phone, or their best from the family database if higher
const best=g=>{const l=LS.get("gm_"+g.id+meK(),0),n=myName();if(!n||g.noShare)return l;const f=famBestFor(g,n);return better(g,f,l)?f:l};
function paintBest(){const b=best(cur);hudBest.textContent=b?(cur.fmt?cur.fmt(b):b):"–"}
function showOv(t,sub,btn,extra,icon){ov.innerHTML=`<div class="gm-card">${icon?`<div class="gm-cic">${icon}</div>`:""}<h3>${t}</h3>${sub?`<p>${sub}</p>`:""}${extra||""}<button type="button" class="gm-go">${btn}</button>${E.state==="over"?`<button type="button" class="gm-back2">Other games</button>`:""}</div>`;ov.hidden=false;
  ov.querySelector(".gm-go").onclick=e=>{e.stopPropagation();audio();begin()};const b2=ov.querySelector(".gm-back2");if(b2)b2.onclick=e=>{e.stopPropagation();list()}}
function howTo(){if(!cur)return;sfx("tick");if(E.mp&&E.state==="play"){const d=stage.querySelector(".mp-howpop");if(d){d.remove();return}const el=document.createElement("div");el.className="mp-howpop";el.innerHTML=`<b>${cur.name}</b><p>${cur.how}</p><small>Tap to close</small>`;el.onclick=()=>el.remove();stage.appendChild(el);return}if(E.state==="play")E.state="paused";showOv(cur.name,cur.how,E.state==="paused"?"Carry on":E.state==="over"?"Play again":"Start",null,cur.icon)}
function begin(){if(E.state==="paused"){ov.hidden=true;E.state="play";last=0;return}ov.hidden=true;FX=[];shakeT=0;if(E.state==="over"){cur.init(E)}E.won=false;E.setScore(cur.startScore||0);E.state="play";cur.start&&cur.start()}
// Games marked land:true fill the whole screen in landscape. If the phone stays upright (rotation lock),
// the game is drawn turned sideways (ROT) so you just turn the phone. E.safe = space to keep clear of the notch etc.
let ROT=0;
function fullFit(){const on=!!(cur&&cur.land&&dlg.querySelector(".gm-play")&&!dlg.querySelector(".gm-play").hidden);dlg.classList.toggle("gm-full",on);
  const vw=window.innerWidth,vh=window.innerHeight;ROT=on&&vh>vw*1.05?1:0;dlg.classList.toggle("gm-rot",!!ROT);const st=stage.style;
  if(!on){st.cssText="";E.safe={l:0,r:0,t:0,b:0};return}
  const pr=document.createElement("div");pr.style.cssText="position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)";document.body.appendChild(pr);
  const cs=getComputedStyle(pr),T=parseFloat(cs.paddingTop)||0,Rr=parseFloat(cs.paddingRight)||0,B=parseFloat(cs.paddingBottom)||0,Lf=parseFloat(cs.paddingLeft)||0;pr.remove();
  if(ROT){st.cssText=`position:fixed;left:${vw}px;top:0;width:${vh}px;height:${vw}px;max-width:none;margin:0;transform-origin:0 0;transform:rotate(90deg)`;E.safe={l:T,r:B,t:Rr,b:Lf}}
  else{st.cssText=`position:fixed;left:0;top:0;width:${vw}px;height:${vh}px;max-width:none;margin:0`;E.safe={l:Lf,r:Rr,t:T,b:B}}
  const fb=stage.querySelector(".gm-fbar");if(fb){fb.style.left=(E.safe.l+8)+"px";fb.style.top=(E.safe.t+8)+"px"}}
function size(){fullFit();const r=stage.getBoundingClientRect();W=Math.max(200,Math.floor(ROT?r.height:r.width));H=Math.max(200,Math.floor(ROT?r.width:r.height));DPR=Math.min(3,window.devicePixelRatio||1);
  cv.width=W*DPR;cv.height=H*DPR;cv.style.width=W+"px";cv.style.height=H+"px";ctx.setTransform(DPR,0,0,DPR,0,0)}
function loop(t){raf=requestAnimationFrame(loop);if(!cur)return;const dt=Math.min(.05,(t-(last||t))/1000);last=t;if(E.mp)ghostTick();
  if(E.state==="play"&&cur.update)cur.update(dt);if(!cur||cur.dom)return;ctx.setTransform(DPR,0,0,DPR,0,0);ctx.clearRect(0,0,W,H);
  ctx.save();if(shakeT>0){shakeT-=dt;const k=shakeM*Math.min(1,shakeT/.2);ctx.translate(fr(-k,k),fr(-k,k));if(shakeT<=0)shakeM=0}
  cur.draw(ctx,dt);if(E.mp){ghostDraw(ctx)}drawFX(ctx,dt);ctx.restore()}
const pt=e=>{const r=cv.getBoundingClientRect();return ROT?{x:e.clientY-r.top,y:r.right-e.clientX}:{x:e.clientX-r.left,y:e.clientY-r.top}};
const KEYS={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down",a:"left",d:"right",w:"up",s:"down"," ":"action",Enter:"action"};
function wireInput(){
  cv.addEventListener("pointerdown",e=>{e.preventDefault();audio();const p=pt(e);down={x:p.x,y:p.y,t:performance.now(),moved:false};try{cv.setPointerCapture(e.pointerId)}catch(_){}
    if(E.state!=="play")return;cur.press&&cur.press(p.x,p.y);cur.drag&&cur.drag(p.x,p.y,true);
    if(cur.hold){down.timer=setTimeout(()=>{if(down&&!down.moved){down.held=true;cur.hold(p.x,p.y)}},380)}});
  cv.addEventListener("pointermove",e=>{if(!down)return;const p=pt(e);if(Math.hypot(p.x-down.x,p.y-down.y)>12)down.moved=true;if(E.state==="play"&&cur.drag)cur.drag(p.x,p.y,false,p.x-down.x,p.y-down.y)});
  const up=e=>{if(!down)return;clearTimeout(down.timer);const p=pt(e),dx=p.x-down.x,dy=p.y-down.y,d=down;down=null;if(E.state!=="play"||d.held)return;
    if(cur.release&&cur.release(p.x,p.y,dx,dy))return;
    if(Math.hypot(dx,dy)>24&&cur.swipe)cur.swipe(Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up"));
    else if(!d.moved&&cur.tap)cur.tap(p.x,p.y)};
  cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",e=>{if(down)clearTimeout(down.timer);down=null;if(cur&&cur.release&&E.state==="play")cur.release(-1,-1,0,0)});
  document.addEventListener("keydown",e=>{if(!dlg.open||!cur||e.repeat&&cur.noRepeat)return;if(e.target&&e.target.tagName==="INPUT")return;
    if(cur.keyRaw&&E.state==="play"&&!e.metaKey&&!e.ctrlKey&&cur.keyRaw(e.key)){e.preventDefault();return}const k=KEYS[e.key];
    if(!k)return;e.preventDefault();if(E.state!=="play"){if(k==="action"||!ov.hidden)begin();return}
    if(cur.key)cur.key(k);else if(k==="action"&&cur.press)cur.press(W/2,H/2);else if(cur.swipe&&k!=="action")cur.swipe(k)});
  document.addEventListener("keyup",e=>{if(!dlg.open||!cur||E.state!=="play"||!cur.keyUp)return;const k=KEYS[e.key];if(k)cur.keyUp(k)})}
const CATS=[["action","🏃 Action"],["puzzle","🧩 Puzzles"],["brain","🧠 Brain & trip"],["duo","👫 Play together"],["online","🌐 Map games · need internet"]];
let inBoard=false;
function list(){migrate();stop();cur=null;fullFit();mpLeave();E.mp=null;cur=null;inBoard=false;FX=[];dlg.querySelector(".gm-play").hidden=true;const L=dlg.querySelector(".gm-list");L.hidden=false;dlg.querySelector(".gm-title").textContent="Games";
  const off=navigator.onLine===false,nm=myName();
  const sm=g=>{const b=best(g);return g.online&&off?"Needs internet":g.tileSub?g.tileSub():b?"Best "+(g.fmt?g.fmt(b):b):g.tag};
  const tile=g=>`<button type="button" class="gm-tile${g.feat?" gm-feat":""}${g.online&&off?" gm-off":""}" data-g="${g.id}" style="--c1:${g.col[0]};--c2:${g.col[1]}"><span class="gm-ic">${g.icon}</span><span class="gm-tx"><b>${g.name}</b><small>${sm(g)}</small><em class="gm-crown" hidden></em></span></button>`;
  const noteTx=n=>n?`Playing as <b>${esc(n)}</b>. New scores save as ${esc(n)}. Borrowing this phone? Change the name first.`:"Add your first name to share best scores with the family.";
  const whoTx=()=>{const n=myName().toLowerCase(),o=names().filter(x=>x.toLowerCase()!==n);return o.length?`<span>Switch to</span>${o.map(x=>`<button type="button" data-n="${esc(x)}">${esc(x)}</button>`).join("")}`:""};
  L.innerHTML=`<div class="gm-me"><label><span>👤</span><input class="gm-name" maxlength="14" autocomplete="off" autocapitalize="words" enterkeyhint="done" placeholder="Your first name" value="${esc(nm)}"></label><button type="button" class="gm-snd" aria-label="Sound">${SND?"🔊":"🔇"}</button></div>
    <div class="gm-who">${whoTx()}</div><p class="gm-note">${noteTx(nm)}</p>
    <div class="gm-btns2"><button type="button" class="gm-lbbtn">🏆 Family leaderboard</button><button type="button" class="gm-mpbtn">🌐 Play online</button></div>
    ${CATS.map(([c,t])=>{const gs=GAMES.filter(g=>g.cat===c);return gs.length?`<h4 class="gm-cat">${t}</h4><div class="gm-grid">${gs.map(tile).join("")}</div>`:""}).join("")}`;
  L.querySelectorAll(".gm-tile").forEach(b=>b.onclick=()=>play(b.dataset.g));L.querySelector(".gm-lbbtn").onclick=board;L.querySelector(".gm-mpbtn").onclick=hub;L.scrollTop=0;
  // new name = new player: their own scores show, nobody else's move over
  const refresh=()=>{const n=myName();inp.value=n;L.querySelector(".gm-note").innerHTML=noteTx(n);const w=L.querySelector(".gm-who");w.innerHTML=whoTx();bindWho();
    L.querySelectorAll(".gm-tile").forEach(t=>{const g=GAMES.find(x=>x.id===t.dataset.g),e=t.querySelector("small");if(g&&e)e.textContent=sm(g)});paintCrowns()};
  const bindWho=()=>L.querySelectorAll(".gm-who button").forEach(b=>b.onclick=()=>{if(setName(b.dataset.n)){sfx("coin");refresh()}});
  const inp=L.querySelector(".gm-name"),save=()=>{if(setName(inp.value))refresh();else inp.value=myName()};bindWho();
  inp.addEventListener("change",save);inp.addEventListener("blur",save);inp.addEventListener("keydown",e=>{if(e.key==="Enter")inp.blur()});
  L.querySelector(".gm-snd").onclick=e=>{SND=SND?0:1;LS.set("gm_snd",SND);e.currentTarget.textContent=SND?"🔊":"🔇";if(SND){audio();sfx("coin")}};
  paintCrowns();famLoad()}
// one Jingle Words row per person (best result if the same name played on two phones)
function jwUniq(vs){const by={};vs.filter(v=>v&&v.n).forEach(v=>{const o={n:String(v.n).trim().slice(0,14),g:+v.g||0,r:String(v.r||"").replace(/[^cpa]/g,"")},k=o.n.toLowerCase(),p=by[k];if(!p||(o.g||9)<(p.g||9))by[k]=o});return Object.values(by).sort((a,b)=>(a.g||9)-(b.g||9))}
function board(){stop();cur=null;inBoard=true;dlg.querySelector(".gm-play").hidden=true;const L=dlg.querySelector(".gm-list");L.hidden=false;L.scrollTop=0;dlg.querySelector(".gm-title").textContent="Family leaderboard";
  const med=["🥇","🥈","🥉"],sq={c:"#2f8f5b",p:"#d4a72c",a:"#7c8796"};let jw=null,note="Loading the latest scores…";
  const render=()=>{if(!inBoard)return;const games=GAMES.filter(g=>!g.noShare),tot={};
    const cards=games.map(g=>{const r=famRanks(g);r.slice(0,3).forEach((p,i)=>{const k=p.n.toLowerCase(),t=tot[k]=tot[k]||{n:p.n,m:[0,0,0],pts:0};t.m[i]++;t.pts+=3-i});
      return `<div class="lb-g"><div class="lb-gh"><span class="gm-ic" style="--c1:${g.col[0]};--c2:${g.col[1]}">${g.icon}</span><b>${g.name}</b></div>${r.length?r.slice(0,3).map((p,i)=>`<div class="lb-r"><i>${med[i]}</i><span>${esc(p.n)}</span><b>${g.fmt?g.fmt(p.s):p.s}</b></div>`).join(""):`<p class="lb-none">No scores yet</p>`}</div>`}).join("");
    const T=Object.values(tot).sort((a,b)=>b.pts-a.pts||b.m[0]-a.m[0]||a.n.localeCompare(b.n));
    const jwRows=jwUniq(Object.values(jw||{}));
    L.innerHTML=`<div class="lb"><p class="gm-note">${myName()?"":"Add your first name on the games page to join in. "}${note}</p>
      <h4 class="gm-cat">🏆 Overall</h4><div class="lb-card">${T.length?T.map((p,i)=>`<div class="lb-o${i===0?" top":""}"><i>${i<3?med[i]:i+1}</i><span>${esc(p.n)}</span><em>🥇${p.m[0]} 🥈${p.m[1]} 🥉${p.m[2]}</em><b>${p.pts}</b></div>`).join(""):`<p class="lb-none">No scores yet.</p>`}
        <p class="lb-how">Points: 1st place in a game = 3, 2nd = 2, 3rd = 1.</p></div>
      <h4 class="gm-cat">🎄 Jingle Words today</h4><div class="lb-card">${jwRows.length?jwRows.map(r=>`<div class="lb-r lb-jw"><span>${esc(r.n)}</span><u class="lb-mini">${(r.r.match(/.{1,5}/g)||[]).map(row=>`<i>${row.split("").map(x=>`<s style="background:${sq[x]}"></s>`).join("")}</i>`).join("")}</u><b>${r.g?r.g+"/6":"X/6"}</b></div>`).join(""):`<p class="lb-none">Nobody has finished today’s word yet.</p>`}</div>
      <h4 class="gm-cat">🎮 Every game</h4><div class="lb-grid">${cards}</div></div>`};
  render();
  Promise.all([famGet("best"),famGet(`jw/${dayKey()}`)]).then(([b,j])=>{if(b&&typeof b==="object"){FAMB=b;famAt=Date.now()}jw=j;
    note=gWhy?`These may not be the newest scores. ${gWhy}`:"Up to date.";if(b)syncUp();render()})}
function play(id,opts){migrate();inBoard=false;inHub=false;E.hideScore=false;if(!(opts&&opts.mp)){E.mp=null;const st=stage.parentNode.querySelector(".mp-strip");if(st)st.hidden=true}const g=GAMES.find(x=>x.id===id);if(!g)return;stop();ov.hidden=true;E.state="ready";palette();FX=[];shakeT=0;dlg.querySelector(".gm-list").hidden=true;const pl=dlg.querySelector(".gm-play");pl.hidden=false;
  dlg.querySelector(".gm-title").textContent=g.name;hudTitle.textContent=(E.mp&&g.mpScoreName)||g.scoreName||"Score";cur=g;
  domEl.hidden=!g.dom;cv.hidden=!!g.dom;hudEl.hidden=g.hud===false;domEl.innerHTML="";domEl.className="gm-dom"+(g.dom?" gm-"+g.id:"");
  ctrls.innerHTML=(g.controls||[]).map(([l,k,rep,hold])=>`<button type="button" data-k="${k}"${rep?' data-r="1"':""}${hold?' data-h="1"':""}>${l}</button>`).join("");ctrls.hidden=!g.controls||!!(E.mp&&g.mpTurn&&!g.mpCtrls);ctrls.className="gm-ctrls"+(g.bigCtrls?" big":"");
  const paintC=()=>ctrls.querySelectorAll("button").forEach(x=>x.classList.toggle("on",!!(cur&&cur.isOn&&cur.isOn(x.dataset.k))));
  ctrls.querySelectorAll("button").forEach(b=>{const k=b.dataset.k,go=()=>{if(E.state!=="play"&&!g.ctrlAlways){if(!g.ctrlStarts)return;begin()}cur.key&&cur.key(k);paintC()};
    b.addEventListener("pointerdown",e=>{e.preventDefault();audio();go();if(b.dataset.h)b.classList.add("on");if(b.dataset.r){clearInterval(repeatT);repeatT=setTimeout(()=>{repeatT=setInterval(go,70)},180)}});
    const end=()=>{clearTimeout(repeatT);clearInterval(repeatT);if(b.dataset.h){b.classList.remove("on");if(cur&&cur.keyUp&&E.state==="play")cur.keyUp(k)}};b.addEventListener("pointerup",end);b.addEventListener("pointerleave",end);b.addEventListener("pointercancel",end)});
  requestAnimationFrame(()=>{size();E.state="ready";E.won=false;g.init(E);paintC();E.setScore(g.startScore||0);paintBest();
    if(E.mp)mpCountdown();else if(g.introOnce&&LS.get("gm_seen_"+g.id,0))begin();else{if(g.introOnce)LS.set("gm_seen_"+g.id,1);showOv(g.name,g.intro||g.how,"Start",(g.online&&navigator.onLine===false?`<p class="gm-fam">⚠️ You look offline. This game needs internet for its map.</p>`:"")+(myName()&&!g.noShare?`<p class="gm-fam gm-pl">👤 Playing as <b>${esc(myName())}</b></p>`:"")+(g.introExtra?g.introExtra():""),g.icon);if(g.introWire)g.introWire(ov)}
    last=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)})}
function stop(){cancelAnimationFrame(raf);raf=0;if(cur&&cur.stop)try{cur.stop()}catch(e){}if(E.state==="play"){E.state="ready"}}
function build(){
  dlg=document.createElement("dialog");dlg.id="games";dlg.innerHTML=`
  <div class="gm-top"><button type="button" class="gm-back" aria-label="Back">‹</button><h2 class="gm-title">Games</h2><button type="button" class="gm-x" aria-label="Close">✕</button></div>
  <div class="gm-list"></div>
  <div class="gm-play" hidden><div class="gm-hud"><span><small class="gm-hudt">Score</small><b class="gm-score">0</b></span><span><small>Best</small><b class="gm-best">–</b></span><button type="button" class="gm-howbtn" aria-label="How to play">?</button></div>
    <div class="gm-stage"><canvas></canvas><div class="gm-dom" hidden></div><div class="gm-fbar"><button type="button" class="gm-fback" aria-label="Back">‹</button><button type="button" class="gm-fhow" aria-label="How to play">?</button></div><div class="gm-ov" hidden></div></div><div class="gm-ctrls" hidden></div></div>`;
  document.body.appendChild(dlg);stage=dlg.querySelector(".gm-stage");cv=stage.querySelector("canvas");ctx=cv.getContext("2d");ov=stage.querySelector(".gm-ov");ctrls=dlg.querySelector(".gm-ctrls");
  domEl=stage.querySelector(".gm-dom");hudEl=dlg.querySelector(".gm-hud");hudScore=dlg.querySelector(".gm-score");hudBest=dlg.querySelector(".gm-best");hudTitle=dlg.querySelector(".gm-hudt");
  dlg.querySelector(".gm-back").onclick=()=>{if(cur||inBoard||inHub||MP)list();else close()};dlg.querySelector(".gm-howbtn").onclick=howTo;
  dlg.querySelector(".gm-fback").onclick=()=>list();dlg.querySelector(".gm-fhow").onclick=howTo;dlg.querySelector(".gm-x").onclick=close;
  dlg.addEventListener("cancel",e=>{e.preventDefault();if(cur||inBoard||inHub||MP)list();else close()});
  addEventListener("resize",()=>{if(!cur||!dlg.open)return;size();if(cur.dom){cur.layout&&cur.layout()}else if(E.state!=="play"){cur.init(E)}else if(cur.resize)cur.resize()});
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&cur&&!cur.dom&&E.state==="play"&&!cur.noPause&&!E.mp){E.state="paused";showOv("Paused","","Carry on",null,"⏸️")}});
  addEventListener("online",()=>{if(dlg.open&&!cur&&!MP&&!inBoard)inHub?hub():list()});addEventListener("offline",()=>{if(dlg.open&&!cur&&!MP&&!inBoard)inHub?hub():list()});
  wireInput()}
function close(){stop();mpLeave();E.mp=null;cur=null;FX=[];if(dlg.open)dlg.close()}

// ---------------- play online with the family (needs internet) ----------------
// Rooms live in the trip database at families/<family>/games/rooms/<code>. Everyone in the family sees the open rooms.
// Race games: everyone plays the same level (same random seed) at the same time and sees the others' scores live.
// Turn games (Four in a Row, Snowball Battle): moves are sent through the room.
const fbBase=()=>window.__FBTEST||(typeof FB==="string"?FB:"");
const roomURL=p=>`${fbBase()}/families/${FAM}/games/rooms${p||""}.json`;
let MP=null,RS=null,inHub=false;
function fbDo(path,method,body){return fetch(roomURL(path),{method,body:body===undefined?undefined:JSON.stringify(body)}).then(r=>r.ok?r.json().catch(()=>true):null).catch(()=>null)}
function fbApply(obj,m,type){const base=String(m.path||"/").split("/").filter(Boolean);
  if(type==="patch"){if(!m.data||typeof m.data!=="object")return obj;for(const k in m.data)obj=fbApply(obj,{path:"/"+base.concat(k.split("/").filter(Boolean)).join("/"),data:m.data[k]},"put");return obj}
  if(!base.length)return m.data;obj=obj&&typeof obj==="object"?obj:{};let o=obj;for(let i=0;i<base.length-1;i++){if(!o[base[i]]||typeof o[base[i]]!=="object")o[base[i]]={};o=o[base[i]]}
  const k=base[base.length-1];if(m.data===null)delete o[k];else o[k]=m.data;return obj}
function fbStream(path,cb){if(typeof EventSource==="undefined")return null;let es;try{es=new EventSource(roomURL(path))}catch(e){return null}let data=null,got=false;
  const on=e=>{try{const m=JSON.parse(e.data);if(!m||!("path" in m))return;data=fbApply(data,m,e.type);got=true;cb(data)}catch(x){}};es.addEventListener("put",on);es.addEventListener("patch",on);es.onerror=()=>{if(!got)cb(undefined)};return es}
const canRace=g=>!g.duo&&!g.mpTurn,turnGames=()=>{const t=GAMES.filter(g=>g.mpTurn),live=["hockey","snake","pop"];return live.map(id=>t.find(g=>g.id===id)).filter(Boolean).concat(t.filter(g=>!live.includes(g.id)))};
const fresh=v=>v&&Date.now()-(+v.t||0)<30000;
function mpName(id,room){const v=room&&room.p&&room.p[id];return v&&v.n?String(v.n).slice(0,14):"Someone"}
function mpPlayers(room){return Object.entries((room&&room.p)||{}).filter(([id,v])=>v&&v.n).sort((a,b)=>(+a[1].j||0)-(+b[1].j||0))}
// ---- the "Play online" page ----
function hub(){stop();mpLeave();cur=null;inBoard=false;inHub=true;dlg.querySelector(".gm-play").hidden=true;const L=dlg.querySelector(".gm-list");L.hidden=false;L.scrollTop=0;dlg.querySelector(".gm-title").textContent="Play online";
  const nm=myName(),off=navigator.onLine===false||!famOK();
  const tile=g=>`<button type="button" class="gm-tile" data-g="${g.id}" style="--c1:${g.col[0]};--c2:${g.col[1]}"><span class="gm-ic">${g.icon}</span><span class="gm-tx"><b>${g.name}</b><small>${g.mpTurn?g.mpTag||"2 players, take turns":g.ghost?"Race side by side, live":g.tag}</small></span></button>`;
  L.innerHTML=`<div class="mp"><p class="gm-note">Play with the family at the same time, on your own phones. Everyone needs internet.</p>
    ${!nm?`<div class="mp-warn">👤 Type your first name first, so the others know who you are:<label class="mp-name"><input class="gm-name" maxlength="14" autocomplete="off" autocapitalize="words" enterkeyhint="done" placeholder="Your first name"></label></div>`:""}
    ${off?`<div class="mp-warn">📶 You’re offline. Connect to the internet to play online.</div>`:""}
    <h4 class="gm-cat">🟢 Join a game</h4><div class="lb-card mp-open"><p class="lb-none">Looking for games…</p></div>
    <h4 class="gm-cat">⚔️ Play against each other, live</h4><div class="gm-grid">${turnGames().map(tile).join("")}</div>
    <h4 class="gm-cat">🏁 Race: same level, scores live</h4><div class="gm-grid">${GAMES.filter(canRace).map(tile).join("")}</div></div>`;
  const inp=L.querySelector(".gm-name");if(inp){const save=()=>{if(inp.value.trim()&&setName(inp.value))hub()};inp.addEventListener("change",save);inp.addEventListener("keydown",e=>{if(e.key==="Enter")inp.blur()})}
  L.querySelectorAll(".gm-tile").forEach(b=>b.onclick=()=>{const g=GAMES.find(x=>x.id===b.dataset.g);if(!myName()){const i=L.querySelector(".gm-name");if(i)i.focus();return}mpCreate(g)});
  const box=L.querySelector(".mp-open");if(off){box.innerHTML=`<p class="lb-none">No internet.</p>`;return}
  let cleaned=false;RS=fbStream("",rooms=>{if(!inHub||!box.isConnected)return;if(rooms===undefined){whyOf(netErr({lost:1})).then(w=>{if(box.isConnected&&!box.querySelector(".gm-tile"))box.innerHTML=`<p class="lb-none">Couldn’t load the family’s games. ${whyLong(w,"The family’s shared storage")}</p>`});return}
    const now=Date.now(),list=Object.entries(rooms||{}).filter(([c,r])=>r&&typeof r==="object"&&GAMES.some(g=>g.id===r.g));
    if(!cleaned){cleaned=true;list.forEach(([c,r])=>{if(now-(+r.made||0)>864e5){fbDo("/"+c,"DELETE");fetch(`${fbBase()}/families/${FAM}/games/live/${c}.json`,{method:"DELETE"}).catch(()=>{})}})}
    const open=list.filter(([c,r])=>now-(+r.made||0)<6*36e5&&mpPlayers(r).some(([id,v])=>fresh(v))).sort((a,b)=>(+b[1].made||0)-(+a[1].made||0));
    box.innerHTML=open.length?open.map(([c,r])=>{const g=GAMES.find(x=>x.id===r.g),ps=mpPlayers(r).filter(([id,v])=>fresh(v)),me=r.p&&r.p[myId()],full=g.mpTurn&&ps.length>=(g.mpMax||2)&&!me;
      return `<div class="mp-room"><span class="gm-ic" style="--c1:${g.col[0]};--c2:${g.col[1]}">${g.icon}</span><span class="mp-rt"><b>${g.name}</b><small>${ps.map(([id,v])=>esc(v.n)).join(", ")}${r.st==="go"?" · playing now":" · waiting"}</small></span>
        <button type="button" class="mp-join" data-c="${c}"${full?" disabled":""}>${me?"Back in":full?"Full":"Join"}</button></div>`}).join(""):`<p class="lb-none">No games open right now. Start one below and tell the others to tap <b>Play online</b>!</p>`;
    box.querySelectorAll(".mp-join").forEach(b=>b.onclick=()=>{if(!myName()){const i=L.querySelector(".gm-name");if(i)i.focus();return}mpJoin(b.dataset.c)})})}
function mpCreate(g){const code=String(1000+Math.floor(Math.random()*9000)),now=Date.now();
  fbDo("/"+code,"PUT",{g:g.id,host:myId(),made:now,st:"lobby",r:0,seed:Math.floor(Math.random()*1e9),p:{[myId()]:{n:myName(),t:now,j:now}}}).then(ok=>{if(ok===null){mpErr();return}lobby(code)})}
function mpJoin(code){const now=Date.now();fbDo(`/${code}/p/${myId()}`,"PATCH",{n:myName(),t:now,j:now}).then(ok=>{if(ok===null){mpErr();return}lobby(code)})}
function mpErr(){const L=dlg.querySelector(".gm-list"),b=L.querySelector(".mp-open");if(b)whyOf(netErr({lost:1})).then(w=>{b.innerHTML=`<p class="lb-none">⚠️ Couldn’t connect. ${whyLong(w,"The family’s shared storage")}</p>`})}
// ---- waiting room ----
function lobby(code){if(RS){RS.close();RS=null}inHub=false;MP={code,room:null,live:false,round:0,hb:0,es:null};const me=myId();GH={};liveStart(code);
  MP.hb=setInterval(()=>{if(MP)fbDo(`/${MP.code}/p/${me}`,"PATCH",{t:Date.now()})},8000);
  MP.es=fbStream("/"+code,room=>{if(!MP||MP.code!==code)return;if(room===undefined)return;MP.room=room;
    if(room===null){mpLeave();hub();return}
    livePeers();
    const go=room.go;if(room.st==="go"&&go&&(+go.r||0)>MP.round&&room.p&&room.p[me]){MP.round=+go.r;const ago=Date.now()-((+go.at||0)-3500);MP.goAt=performance.now()+(ago>15000?300:3500);mpStart(room);return}
    if(!MP.live)paintLobby();else{paintStrip();if(cur&&cur.onRoom)cur.onRoom(mpView(room));if(MP.waiting)paintResults()}});
  paintLobby()}
function paintLobby(){if(!MP||MP.live)return;const L=dlg.querySelector(".gm-list"),room=MP.room,howOpen=!!(L.querySelector(".mp-how")||{}).open;dlg.querySelector(".gm-play").hidden=true;L.hidden=false;
  if(!room){L.innerHTML=`<div class="mp"><p class="lb-none">Connecting…</p></div>`;return}
  const g=GAMES.find(x=>x.id===room.g);if(!g)return;dlg.querySelector(".gm-title").textContent=g.name;
  const ps=mpPlayers(room).filter(([id,v])=>fresh(v)||id===myId());
  L.innerHTML=`<div class="mp"><div class="mp-head"><span class="gm-ic" style="--c1:${g.col[0]};--c2:${g.col[1]}">${g.icon}</span><span><b>${g.name}</b><small>Room ${MP.code} · ${ps.length} player${ps.length===1?"":"s"}</small></span></div>
    <div class="lb-card">${ps.map(([id,v],i)=>`<div class="lb-r"><i>${g.seatIc&&i<g.seatIc.length?g.seatIc[i]:"👤"}</i><span>${esc(v.n)}${id===myId()?" (me)":""}</span><b>${id===room.host?"started it":"ready"}</b></div>`).join("")}</div>
    <p class="gm-note">${g.mpTurn?(g.mpMax>2?`This game is for 2 to ${g.mpMax} players${ps.length>g.mpMax?` (the first ${g.mpMax} play, the others watch)`:""}. `:"This game is for 2 players. "):"Everyone plays the same level at the same time. You see each other’s scores live. "}The others can join from <b>Games → Play online</b>.</p>
    ${g.mpTurn&&ps.length<2?`<p class="mp-wait">Waiting for someone to join…</p>`:""}
    <button type="button" class="gm-go mp-start"${g.mpTurn&&ps.length<2?" disabled":""}>▶ Start${ps.length<2&&!g.mpTurn?" (just me for now)":""}</button>
    <button type="button" class="gm-back2 mp-leave">Leave</button><details class="mp-how"${howOpen?" open":""}><summary>How to play ${g.name}</summary><p>${g.how}</p></details></div>`;
  L.querySelector(".mp-start").onclick=()=>mpGo();L.querySelector(".mp-leave").onclick=()=>{mpLeave();hub()}}
function mpGo(){if(!MP||!MP.room)return;const room=MP.room,now=Date.now(),ps=mpPlayers(room).filter(([id,v])=>fresh(v)||id===myId()).map(([id])=>id),go0=room.go||{},upd={st:"go",mv:null};
  const g=GAMES.find(x=>x.id===room.g)||{},n=g.mpMax||2,prev=go0.seats||[],base=ps.slice(0,n),rr=(+go0.r||0)+1;
  // 2 players swap who goes first each game; with more players the first turn moves round the table
  const seats=n===2?(prev.length===2&&ps.includes(prev[0])&&ps.includes(prev[1])?[prev[1],prev[0]]:base):base.map((_,i)=>base[(i+rr)%base.length]);upd.go={r:(+go0.r||0)+1,seed:Math.floor(Math.random()*1e9),at:now+3500,seats};
  ps.forEach(id=>{upd[`p/${id}/sc`]=0;upd[`p/${id}/out`]=0;upd[`p/${id}/won`]=0});fbDo("/"+MP.code,"PATCH",upd).then(ok=>{if(ok===null)whyOf(netErr({lost:1})).then(w=>alert("Couldn’t start. "+whyLong(w,"The family’s shared storage")))})}
function mpLeave(){if(RS){RS.close();RS=null}inHub=false;if(!MP)return;const m=MP;MP=null;E.mp=null;clearInterval(m.hb);if(m.es)m.es.close();GR=Math.random;const st=stage&&stage.parentNode.querySelector(".mp-strip");if(st)st.hidden=true;const gd=stage&&stage.querySelector(".mp-ghosts");if(gd)gd.hidden=true;
  const others=mpPlayers(m.room).filter(([id,v])=>id!==myId()&&fresh(v));liveStop(!others.length);GH={};if(!others.length)fbDo("/"+m.code,"DELETE");else fbDo(`/${m.code}/p/${myId()}`,"DELETE")}
// ---- playing ----
// a game's moves for this round live at mv/r<round>; games see them as room.m
function mpView(room){const r=E.mp?E.mp.r:0,v=(room.mv&&room.mv["r"+r])||{};return Object.assign({},room,{m:""},v)}
function mpStart(room){const g=GAMES.find(x=>x.id===room.g);if(!g)return;GH={};MP.live=true;MP.waiting=false;MP.g=g;MP.lastPush=0;
  const go=room.go||{},seats=go.seats||[];seedRandom((+go.seed||1)+(+go.r||0)*7919);E.mp={room,r:+go.r||0,code:MP.code,me:myId(),seats,seat:seats.indexOf(myId()),name:id=>mpName(id,MP&&MP.room)};
  paintStrip();play(g.id,{mp:true})}
function mpCountdown(){if(!MP)return;const room=MP.room,at=MP.goAt||performance.now()+3000,tick=()=>{if(!MP||!MP.live||E.state!=="ready")return;const ms=at-performance.now(),left=Math.ceil(ms/1000);
    if(ms<=8){begin();sfx("ding");paintStrip();return}showOv(left>3?"Get ready!":String(left),`${MP.g.name} · ${mpPlayers(room).length} players`,"Waiting…",null,MP.g.icon);const b=ov.querySelector(".gm-go");if(b)b.disabled=true;if(left<=3)sfx("tick");
    setTimeout(tick,Math.max(5,ms%1000||1000))};tick()}
function mpScore(){if(!MP||!MP.live||MP.g.mpTurn)return;const now=Date.now();paintStrip();if(now-MP.lastPush<700)return;MP.lastPush=now;fbDo(`/${MP.code}/p/${myId()}`,"PATCH",{sc:E.score,t:now})}
function mpRank(room,g){const now=Date.now(),me=myId();const ps=mpPlayers(room).map(([id,v])=>({id,n:String(v.n).slice(0,14),sc:id===me&&E.state==="play"?E.score:(+v.sc||0),out:!!v.out||(id===me&&E.state==="over"),won:!!v.won||(id===me&&E.won),gone:!v.out&&now-(+v.t||0)>30000&&id!==me}));
  ps.sort((a,b)=>{if(g.low){if(a.won!==b.won)return a.won?-1:1;return a.won?a.sc-b.sc:b.sc-a.sc}return b.sc-a.sc});return ps}
function paintStrip(){let el=stage.parentNode.querySelector(".mp-strip");if(!MP||!MP.live||!MP.g||MP.g.mpTurn){if(el)el.hidden=true;return}
  if(!el){el=document.createElement("div");el.className="mp-strip";stage.parentNode.insertBefore(el,stage)}el.hidden=false;const g=MP.g,med=["🥇","🥈","🥉"];
  el.innerHTML=mpRank(MP.room,g).map((p,i)=>`<span class="${p.id===myId()?"me":""}${p.out||p.gone?" out":""}">${med[i]||""}${esc(p.n)} <b>${g.fmt?g.fmt(p.sc):p.sc}</b>${p.out?(p.won&&g.low?" 🏁":" 💤"):p.gone?" 📵":""}</span>`).join("")}
function mpOver(title,sub){const g=cur;MP.waiting=true;fbDo(`/${MP.code}/p/${myId()}`,"PATCH",{sc:E.score,out:1,won:E.won?1:0,t:Date.now()});MP.myTitle=title;MP.mySub=sub;
  setTimeout(()=>{if(MP&&MP.waiting&&cur===g)paintResults()},g.overDelay==null?450:g.overDelay)}
function paintResults(){if(!MP||!MP.waiting||!MP.room)return;const g=MP.g,room=MP.room;
  if(g.mpTurn){showOv(MP.myTitle||"Game over",MP.mySub||"","🔁 Play again",`<button type="button" class="gm-back2 mp-leave2">Leave</button>`,/^You win/.test(MP.myTitle||"")?"🏆":/tie|draw/i.test(MP.myTitle||"")?"🤝":g.icon);wireRes();return}
  const ps=mpRank(room,g),done=ps.every(p=>p.out||p.gone),med=["🥇","🥈","🥉"],fmt=v=>g.fmt?g.fmt(v):v;
  const rows=ps.map((p,i)=>`<div class="lb-r${p.id===myId()?" me":""}"><i>${done?(med[i]||i+1):p.out?"✔️":"⏳"}</i><span>${esc(p.n)}</span><b>${p.gone?"left":g.low&&!p.won&&p.out?"didn’t finish":fmt(p.sc)}</b></div>`).join("");
  const top=ps[0],none=g.low&&!ps.some(p=>p.won),tie=done&&ps.length>1&&!none&&ps[1].sc===top.sc&&(!g.low||ps[1].won===top.won),iWon=done&&!tie&&!none&&top&&top.id===myId()&&ps.length>1;
  showOv(done?(ps.length<2?"Finished!":none?"Nobody finished 🤷":tie?"It’s a tie! 🤝":iWon?"You won! 🏆":`${esc(top.n)} wins!`):"Waiting for the others…",`${MP.mySub?MP.mySub+"<br>":""}You got <b>${fmt(E.score)}</b>`,done?"🔁 Play again":"Waiting…",
    `<div class="lb-card mp-res">${rows}</div><button type="button" class="gm-back2 mp-leave2">Leave</button>`,done?(iWon?"🏆":g.icon):"⏳");
  if(iWon&&!MP.cheered){MP.cheered=true;sfx("win");if(!g.dom)confetti()}
  const b=ov.querySelector(".gm-go");if(!done&&b)b.disabled=true;wireRes()}
function wireRes(){const b=ov.querySelector(".gm-go");if(b)b.onclick=e=>{e.stopPropagation();if(b.disabled)return;MP.cheered=false;mpGo()};const l=ov.querySelector(".mp-leave2");if(l)l.onclick=e=>{e.stopPropagation();mpLeave();hub()};
  const b2=ov.querySelector(".gm-back2:not(.mp-leave2)");if(b2)b2.remove()}
// ---------------- live link between phones ----------------
// Live games send small messages many times a second. Phones try to connect directly (WebRTC: very fast on the same Wi-Fi).
// The family database is always there as a backup, so it still works on hotel Wi-Fi or mobile data, just a bit slower.
// Data lives at families/<family>/games/live/<room code>: r/<player> = latest message, s/<from>~<to> = connection set-up.
const LV={on:false,code:"",peers:{},es:null,data:null,seen:{},rtt:{},seq:0,pend:null,busy:false,putMs:0,pingT:0};
const liveURL=p=>`${fbBase()}/families/${FAM}/games/live/${LV.code}${p||""}.json`;
function liveStart(code){if(LV.on&&LV.code===code)return;liveStop(false);Object.assign(LV,{on:true,code,peers:{},data:null,seen:{},rtt:{},seq:Date.now(),pend:null,busy:0,lastPut:0,pT:0});
  if(typeof EventSource!=="undefined")try{LV.es=new EventSource(liveURL(""));const on=e=>{try{const m=JSON.parse(e.data);if(m&&"path" in m)liveIn(m,e.type)}catch(x){}};LV.es.addEventListener("put",on);LV.es.addEventListener("patch",on)}catch(e){LV.es=null}
  clearInterval(LV.pingT);LV.pingT=setInterval(()=>{for(const id in LV.peers)if(LV.peers[id].open)liveRaw(id,{pi:performance.now()});livePeers()},2000)}
function liveStop(all){clearInterval(LV.pingT);if(LV.es)LV.es.close();LV.es=null;for(const id in LV.peers)try{LV.peers[id].pc.close()}catch(e){}LV.peers={};
  if(LV.on&&LV.code)fetch(liveURL(all?"":`/r/${myId()}`),{method:"DELETE"}).catch(()=>{});LV.on=false}
// a message from the database stream
function liveIn(m,type){LV.data=fbApply(LV.data,m,type);const d=LV.data||{},me=myId();
  const r=d.r||{};for(const id in r)if(id!==me&&r[id]&&typeof r[id]==="object")liveGot(id,r[id],"fb");
  const sg=d.s||{};for(const k in sg){const [from,to]=k.split("~"),v=sg[k];if(to!==me||!v||typeof v!=="object")continue;
    if(v.o&&from<me)liveAnswer(from,v.o,v.k);
    else if(v.a&&me<from){const P=LV.peers[from];if(P&&P.k===v.k&&!P.got){P.got=1;P.pc.setRemoteDescription({type:"answer",sdp:v.a}).catch(()=>{P.state="failed"})}}}}
function liveGot(from,m,via){if(!m)return;
  if(m.pi!=null){liveRaw(from,{po:m.pi});return}
  if(m.po!=null){const r=performance.now()-m.po;LV.rtt[from]=LV.rtt[from]?LV.rtt[from]*.7+r*.3:r;return}
  if(!(+m.q>(LV.seen[from]||0)))return;LV.seen[from]=+m.q;
  const age=via==="dc"?(LV.rtt[from]||40)/2:((LV.putMs||160)+(+m.u||160))/2;
  if(!E.mp||!m.d)return;const d=m.d;
  if(d.gh!==undefined)GH[from]={st:d.gh,n:mpName(from,MP&&MP.room),at:performance.now()};
  if(cur&&cur.onLive)try{cur.onLive(from,d,age,via)}catch(e){}}
// send to everyone in the room: straight to each phone that's connected, and through the database for anyone who isn't
function liveSend(d){if(!LV.on||!MP)return;const m={q:++LV.seq,d},me=myId();let need=false;
  mpPlayers(MP.room).forEach(([id,v])=>{if(id===me||!fresh(v))return;const P=LV.peers[id];if(P&&P.open&&P.dc&&P.dc.readyState==="open"){try{P.dc.send(JSON.stringify(m))}catch(e){need=true}}else need=true});
  if(need||window.__NORTC){LV.pend=m;relayPush()}}
function liveRaw(id,m){const P=LV.peers[id];if(P&&P.open&&P.dc&&P.dc.readyState==="open")try{P.dc.send(JSON.stringify(m))}catch(e){}}
// up to 3 database writes on the way at once, at most one every 40 ms; if more messages come meanwhile, only the newest is sent
function relayPush(){if(!LV.pend||!LV.on||LV.busy>=3)return;const now=performance.now(),wait=40-(now-(LV.lastPut||0));if(wait>0){if(!LV.pT)LV.pT=setTimeout(()=>{LV.pT=0;relayPush()},wait);return}
  const m=LV.pend;LV.pend=null;LV.busy=(LV.busy||0)+1;LV.lastPut=now;m.u=Math.round(LV.putMs||160);const code=LV.code;
  fetch(liveURL(`/r/${myId()}`),{method:"PUT",body:JSON.stringify(m)}).then(r=>{const d=performance.now()-now;if(r.ok)LV.putMs=LV.putMs?LV.putMs*.75+d*.25:d}).catch(()=>{}).finally(()=>{if(LV.code!==code)return;LV.busy--;if(LV.pend)relayPush()})}
// how each other player is connected: "direct", "internet" or ""
function liveVia(id){const P=LV.peers[id];return P&&P.open?"direct":"internet"}
// --- direct connections (WebRTC). The player with the smaller id makes the offer. ---
function livePeers(){if(!LV.on||!MP||!MP.room||window.__NORTC||typeof RTCPeerConnection==="undefined")return;const me=myId(),now=Date.now();
  mpPlayers(MP.room).forEach(([id,v])=>{if(id===me||!fresh(v)||!(me<id))return;const P=LV.peers[id];
    if(P&&(P.open||(P.state!=="failed"&&now-P.t0<12000)))return;if(P&&P.tries>=3)return;const tries=P?(P.tries||0)+1:1;if(P)try{P.pc.close()}catch(e){}liveOffer(id,tries)})}
function rtcNew(id){const pc=new RTCPeerConnection({iceServers:[{urls:"stun:stun.l.google.com:19302"}]}),P={pc,dc:null,open:false,t0:Date.now()};LV.peers[id]=P;
  pc.onconnectionstatechange=()=>{const s=pc.connectionState;if(s==="failed"||s==="closed"||s==="disconnected"){P.open=false;if(s!=="disconnected")P.state="failed"}};return P}
function dcWire(id,P,dc){P.dc=dc;dc.onopen=()=>{P.open=true;liveRaw(id,{pi:performance.now()})};dc.onclose=()=>{P.open=false};dc.onmessage=e=>{try{liveGot(id,JSON.parse(e.data),"dc")}catch(x){}}}
const iceDone=pc=>new Promise(res=>{if(pc.iceGatheringState==="complete")return res();const t=setTimeout(res,2500);pc.addEventListener("icegatheringstatechange",()=>{if(pc.iceGatheringState==="complete"){clearTimeout(t);res()}})});
async function liveOffer(id,tries){const P=rtcNew(id),k=String(Date.now());P.k=k;P.tries=tries;
  try{dcWire(id,P,P.pc.createDataChannel("g",{ordered:false,maxRetransmits:0}));await P.pc.setLocalDescription(await P.pc.createOffer());await iceDone(P.pc);if(LV.peers[id]!==P)return;
    await fetch(liveURL(`/s/${myId()}~${id}`),{method:"PUT",body:JSON.stringify({o:P.pc.localDescription.sdp,k})})}catch(e){P.state="failed"}}
async function liveAnswer(id,o,k){let P=LV.peers[id];if(P&&P.k===k)return;if(P)try{P.pc.close()}catch(e){}if(window.__NORTC||typeof RTCPeerConnection==="undefined")return;P=rtcNew(id);P.k=k;P.pc.ondatachannel=e=>dcWire(id,P,e.channel);
  try{await P.pc.setRemoteDescription({type:"offer",sdp:o});await P.pc.setLocalDescription(await P.pc.createAnswer());await iceDone(P.pc);if(LV.peers[id]!==P)return;
    await fetch(liveURL(`/s/${myId()}~${id}`),{method:"PUT",body:JSON.stringify({a:P.pc.localDescription.sdp,k})})}catch(e){P.state="failed"}}
// ---- ghosts: in race games you see the other players live as see-through ghosts ----
let GH={},ghT=0;
function ghostTick(){if(!E.mp||!MP||!cur)return;if(cur.dom)ghostDom();if(!cur.ghost||(E.state!=="play"&&E.state!=="over"))return;const now=performance.now();if(now-ghT<(E.state==="play"?(cur.ghostMs||90):400))return;ghT=now;
  let st=null;try{st=cur.ghost()}catch(e){}if(!st)return;if(E.state!=="play")st.dead=1;liveSend({gh:st})}
const ghostList=()=>{const now=performance.now(),me=myId();return Object.entries(GH).filter(([id,g])=>id!==me&&g.st&&now-g.at<5000).map(([id,g])=>g)};
function ghostDraw(c){if(!E.mp||!cur||!cur.drawGhost||cur.dom)return;ghostList().forEach((g,k)=>{c.save();c.globalAlpha=g.st.dead?.3:.5;try{cur.drawGhost(c,g.st,g.n,k)}catch(e){}c.restore()})}
// a small card for games where the others can't be drawn in your own picture. pos: {x,y,dir:"down"|"up"|"right"}
function ghostCard(c,k,name,w,h,inner,pos,dead){const pad=6,th=15,cw=w+pad*2,ch=h+th+pad+3;pos=pos||{};const dir=pos.dir||"down";
  let x=pos.x==null?W-cw-6:pos.x,y=pos.y==null?6:pos.y;if(dir==="down")y+=k*(ch+6);else if(dir==="up")y-=k*(ch+6)+ch;else if(dir==="right")x+=k*(cw+6);else if(dir==="left")x-=k*(cw+6)+cw;
  x=clamp(x,2,W-cw-2);c.save();c.globalAlpha=dead?.6:.94;c.fillStyle="rgba(20,30,45,.8)";rr(c,x,y,cw,ch,8);c.fill();
  c.font="800 11px system-ui,sans-serif";c.fillStyle="#fff";c.textAlign="left";c.textBaseline="middle";let t=String(name||"").slice(0,10)+(dead?" 🏁":"");while(t.length>2&&c.measureText(t).width>cw-pad*2)t=t.slice(0,-1);c.fillText(t,x+pad,y+pad+th/2-2);
  try{inner(c,x+pad,y+pad+th,w,h)}catch(e){}c.restore();return {x,y,w:cw,h:ch}}
function ghostDom(){const now=performance.now();if(now-(ghostDom.t||0)<250)return;ghostDom.t=now;let el=stage.querySelector(".mp-ghosts");
  if(!E.mp||!cur||!cur.dom||!cur.ghostHTML){if(el)el.hidden=true;return}if(!el){el=document.createElement("div");el.className="mp-ghosts";stage.appendChild(el)}
  const items=ghostList().map(g=>{let h="";try{h=cur.ghostHTML(g.st)}catch(e){}return `<div class="mp-gh${g.st.dead?" dead":""}"><b>${esc(g.n)}${g.st.dead?" 🏁":""}</b>${h}</div>`});
  el.className="mp-ghosts gh-"+cur.id;el.style.top=(cur.ghostTop||6)+"px";el.innerHTML=items.join("");el.hidden=!items.length}
// small helpers for ghost pictures
const r3=v=>Math.round(v*1000)/1000;
function ghostTag(c,x,y,name,arrow){const t=(arrow||"")+String(name||"").slice(0,10);c.save();c.globalAlpha=Math.max(c.globalAlpha,.85);c.font="800 12px system-ui,sans-serif";const w=c.measureText(t).width+12;
  x=clamp(x,w/2+2,W-w/2-2);y=clamp(y,10,H-10);c.fillStyle="rgba(20,30,45,.7)";rr(c,x-w/2,y-9,w,18,9);c.fill();c.fillStyle="#fff";c.textAlign="center";c.textBaseline="middle";c.fillText(t,x,y+.5);c.restore()}
if(window.__FBTEST)window.__LV={LV,liveVia,GH:()=>GH};

// ---------------- drawn sprites (no emoji): reindeer, pine trees, Santa's sleigh ----------------
// deer: (x,y) = left foot point on the ground, k = pixels per unit. Faces right. Size about 52 × 61 units.
function deer(c,x,y,k,pose,ph,o){o=o||{};c.save();c.translate(x,y);c.scale(k,k);if(o.flip){c.translate(52,0);c.scale(-1,1)}
  const B=o.body||(P.dark?"#9a6436":"#8b5a2b"),Bd=P.dark?"#7c4f2a":"#6f4521",LG="#4f3219",LGf="#3b2512",A="#ead0a2";
  const leg=(hx,hy,a1,a2,len,col)=>{const kx=hx+Math.sin(a1)*len*.55,ky=hy+Math.cos(a1)*len*.55,fx=kx+Math.sin(a2)*len*.5,fy=ky+Math.cos(a2)*len*.5;
    c.strokeStyle=col;c.lineWidth=3.4;c.lineCap="round";c.lineJoin="round";c.beginPath();c.moveTo(hx,hy);c.lineTo(kx,ky);c.lineTo(fx,fy);c.stroke();c.fillStyle="#24170c";c.beginPath();c.arc(fx,fy,1.9,0,7);c.fill()};
  const duck=pose==="duck",air=pose==="jump"||pose==="fly",dead=pose==="dead";
  // legs: [hipX, phase offset, far?]
  const legs=duck?[[10,0,1],[13,Math.PI,0],[33,Math.PI*.5,1],[36,Math.PI*1.5,0]]:[[10,0,1],[13,.6,0],[28,Math.PI,1],[31,Math.PI+.6,0]];
  const hy=duck?-11:-19,len=duck?12:19.5;
  const legA=(off,front)=>{if(dead)return front?[.5,.2]:[-.5,-.2];if(air)return front?[1.05,-.35]:[-1.05,-.25];if(pose==="stand")return [front?.05:-.05,0];
    const p=ph+off,a=Math.sin(p)*(duck?.75:.62);return [a,a+Math.max(0,-Math.cos(p))*(front?-.9:.9)]};
  const drawLegs=far=>legs.forEach(([lx,off,f])=>{if(!!f!==far)return;const front=lx>20,[a1,a2]=legA(off,front);leg(lx,hy,a1,a2,len,far?LGf:LG)});
  drawLegs(true);
  if(duck){
    c.fillStyle="#fff";c.beginPath();c.ellipse(6,-17,3,2.2,-.3,0,7);c.fill();
    c.fillStyle=B;c.beginPath();c.ellipse(24,-15,18,7.2,0,0,7);c.fill();
    c.fillStyle=P.dark?"#d7b590":"#dcc09c";c.beginPath();c.ellipse(25,-10.5,12,3,0,0,7);c.fill();
    c.fillStyle=B;c.beginPath();c.moveTo(35,-21);c.lineTo(47,-22);c.lineTo(48,-13);c.lineTo(37,-10);c.closePath();c.fill();
    scarf(c,38,-19,ph,true);head(c,50,-17,.05,dead,o.glow,B,Bd,A,true)}
  else{
    c.fillStyle="#fff";c.beginPath();c.ellipse(6,-29,3.2,2.3,-.5,0,7);c.fill();
    c.fillStyle=B;c.beginPath();c.ellipse(20.5,-25,15.5,8.6,0,0,7);c.fill();
    c.fillStyle=P.dark?"#d7b590":"#dcc09c";c.beginPath();c.ellipse(22,-19.8,10,3.3,0,0,7);c.fill();
    c.fillStyle=B;c.beginPath();c.moveTo(30,-31);c.lineTo(36.5,-44);c.lineTo(43,-41);c.lineTo(35.5,-21);c.closePath();c.fill();
    scarf(c,35,-33,ph,false);head(c,41,-45,.35,dead,o.glow,B,Bd,A,false)}
  drawLegs(false);c.restore()}
function head(c,x,y,rot,dead,glow,B,Bd,A,flat){c.save();c.translate(x,y);c.rotate(rot);
  c.strokeStyle=A;c.lineWidth=2.1;c.lineCap="round";c.beginPath();
  if(flat){c.moveTo(-3,-4);c.lineTo(-12,-10);c.moveTo(-8,-7);c.lineTo(-8,-12);c.moveTo(-1,-4);c.lineTo(-9,-12.5);c.moveTo(-6,-9);c.lineTo(-4,-13.5)}
  else{c.moveTo(-2,-4);c.lineTo(-6,-15);c.moveTo(-4.5,-11);c.lineTo(-9.5,-13);c.moveTo(-5.5,-14);c.lineTo(-3.5,-18);c.moveTo(1,-4);c.lineTo(3.5,-14.5);c.moveTo(2.6,-10);c.lineTo(7,-12)}c.stroke();
  c.fillStyle=Bd;c.beginPath();c.ellipse(-4.5,-3.5,3.4,1.5,-.5,0,7);c.fill();
  c.fillStyle=B;c.beginPath();c.ellipse(0,0,6.6,4.9,0,0,7);c.fill();c.beginPath();c.ellipse(5.2,1.7,4.4,3.2,.1,0,7);c.fill();
  if(glow){c.save();c.shadowColor="#ff4a3d";c.shadowBlur=14}c.fillStyle="#e3342b";c.beginPath();c.arc(9,1.6,2.4,0,7);c.fill();if(glow)c.restore();
  c.fillStyle="rgba(255,255,255,.75)";c.beginPath();c.arc(8.3,.9,.7,0,7);c.fill();
  if(dead){c.strokeStyle="#1d140c";c.lineWidth=1.1;c.beginPath();c.moveTo(-.6,-2.6);c.lineTo(1.6,-.4);c.moveTo(1.6,-2.6);c.lineTo(-.6,-.4);c.stroke()}
  else{c.fillStyle="#1d140c";c.beginPath();c.arc(.6,-1.4,1.1,0,7);c.fill();c.fillStyle="#fff";c.beginPath();c.arc(.95,-1.75,.35,0,7);c.fill()}
  c.restore()}
function scarf(c,x,y,ph,flat){c.save();c.translate(x,y);if(flat)c.rotate(-1.2);c.fillStyle="#c8302c";c.beginPath();c.moveTo(-3.5,-1.5);c.lineTo(5,-5);c.lineTo(6,-1.6);c.lineTo(-2.5,2);c.closePath();c.fill();
  const w=Math.sin(ph*1.3)*1.6;c.beginPath();c.moveTo(-2,0);c.quadraticCurveTo(-7,-2+w,-12,-1+w*1.5);c.lineTo(-11.5,2.6+w*1.5);c.quadraticCurveTo(-6,2+w,-1.5,2.4);c.closePath();c.fill();
  c.fillStyle="#fff";c.fillRect(-9.5,-1.2+w*1.4,1.3,3.2);c.restore()}
// pine tree in pixels: cx = centre, by = bottom, w/h = size. deco: 0 plain, 1 baubles, 2 lights + star
function pine(c,cx,by,w,h,deco,seed){const tr=h*.13,tw=w*.2;c.fillStyle=P.dark?"#5b3b22":"#6d4527";c.fillRect(cx-tw/2,by-tr,tw,tr);
  const tiers=h>w*1.9?4:3,top=by-h,lay=(h-tr)/tiers;
  for(let i=0;i<tiers;i++){const ty=top+i*lay*.92,bw=w*(.45+.55*(i+1)/tiers),bb=ty+lay*1.35;
    c.fillStyle=i%2?P.pine2:P.pine;c.beginPath();c.moveTo(cx,ty);c.lineTo(cx+bw/2,bb);c.quadraticCurveTo(cx,bb-lay*.22,cx-bw/2,bb);c.closePath();c.fill();
    c.fillStyle=P.snow;c.beginPath();c.moveTo(cx,ty);c.lineTo(cx+bw*.2,ty+lay*.5);c.quadraticCurveTo(cx+bw*.08,ty+lay*.38,cx,ty+lay*.55);c.quadraticCurveTo(cx-bw*.1,ty+lay*.4,cx-bw*.22,ty+lay*.52);c.closePath();c.fill();
    c.beginPath();c.ellipse(cx+bw*.33,bb-lay*.12,bw*.12,lay*.08,.5,0,7);c.ellipse(cx-bw*.36,bb-lay*.1,bw*.1,lay*.07,-.5,0,7);c.fill()}
  if(deco){const cols=["#e2574c","#f0c24b","#5ea7e6","#f2f2f2","#b06ad9"];let s=seed||1;const r=()=>{s=(s*9301+49297)%233280;return s/233280};
    for(let i=0;i<(deco===2?9:6);i++){const t=.25+r()*.7,yy=top+t*(h-tr)*.95,half=w*.42*t,xx=cx+(r()*2-1)*half*.8;
      c.fillStyle=cols[Math.floor(r()*cols.length)];if(deco===2){c.save();c.shadowColor=c.fillStyle;c.shadowBlur=6}c.beginPath();c.arc(xx,yy,Math.max(1.4,w*.045),0,7);c.fill();if(deco===2)c.restore()}
    if(deco===2){c.fillStyle="#f6c945";c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr2=i%2?w*.05:w*.12;c.lineTo(cx+Math.cos(a)*rr2,top+Math.sin(a)*rr2)}c.closePath();c.fill()}}}
// Santa's sleigh with one flying reindeer, facing LEFT (towards you). (x,y) = bottom-left in px, k = px per unit. About 70 × 30 units.
function sleigh(c,x,y,k,ph){c.save();c.translate(x,y);c.scale(k,k);
  deer(c,-2,-6,.5,"fly",ph,{flip:true,glow:P.dark});
  c.strokeStyle="#e9c46a";c.lineWidth=1;c.beginPath();c.moveTo(21,-19);c.quadraticCurveTo(30,-14,38,-17);c.stroke();
  // sack + Santa
  c.fillStyle="#7a5230";c.beginPath();c.ellipse(60,-21,7,8,.2,0,7);c.fill();c.fillStyle="#e2574c";c.fillRect(56,-31,5,5);c.fillStyle="#5ea7e6";c.fillRect(61,-30,4,4);
  c.fillStyle="#d0312d";c.beginPath();c.moveTo(42,-15);c.quadraticCurveTo(43,-29,49,-29);c.quadraticCurveTo(55,-29,55,-15);c.closePath();c.fill();
  c.fillStyle="#fff";c.fillRect(42.5,-19,12.5,2.4);
  c.fillStyle="#f2c6a0";c.beginPath();c.arc(47.5,-31.5,3.6,0,7);c.fill();
  c.fillStyle="#fff";c.beginPath();c.moveTo(44,-31);c.quadraticCurveTo(46,-23,49,-24);c.quadraticCurveTo(51,-27,51,-31);c.quadraticCurveTo(47.5,-29,44,-31);c.fill();
  c.fillStyle="#d0312d";c.beginPath();c.moveTo(44,-33.5);c.quadraticCurveTo(48,-41,54,-36);c.lineTo(51.5,-33.5);c.closePath();c.fill();c.fillStyle="#fff";c.fillRect(43.5,-34.6,8.4,1.9);c.beginPath();c.arc(54.5,-36,1.6,0,7);c.fill();
  c.fillStyle="#1d140c";c.beginPath();c.arc(46.2,-32.2,.6,0,7);c.fill();
  c.strokeStyle="#d0312d";c.lineWidth=2.4;c.lineCap="round";c.beginPath();c.moveTo(44,-22);c.lineTo(39,-19);c.stroke();
  // sleigh body
  c.fillStyle="#b8262a";c.beginPath();c.moveTo(36,-17);c.lineTo(68,-17);c.quadraticCurveTo(71,-17,70,-12);c.quadraticCurveTo(68,-5,61,-5);c.lineTo(42,-5);c.quadraticCurveTo(35,-5,34,-11);c.quadraticCurveTo(33,-17,36,-17);c.fill();
  c.strokeStyle="#f0c24b";c.lineWidth=1.3;c.stroke();c.beginPath();c.moveTo(38,-11);c.lineTo(66,-11);c.stroke();
  c.strokeStyle="#f0c24b";c.lineWidth=1.6;c.beginPath();c.moveTo(42,-5);c.lineTo(42,-1);c.moveTo(62,-5);c.lineTo(62,-1);c.moveTo(70,-1);c.lineTo(36,-1);c.quadraticCurveTo(31,-1,31,-5);c.quadraticCurveTo(31,-8,33.5,-8);c.stroke();
  c.restore()}

// ---------------- 1. Reindeer Run (like the dinosaur game) ----------------
const RUN={id:"run",name:"Reindeer Run",icon:"🦌",cat:"action",col:["#8b5a2b","#d39b5a"],tag:"Jump the trees, duck the sleighs",scoreName:"Score",noRepeat:true,
  how:"Tap or press <b>⬆ Jump</b> to jump the trees. Hold for a bigger jump.<br>Hold <b>⬇ Duck</b> to go under low-flying sleighs. It gets faster and faster!",
  controls:[["⬇ Duck","down",0,1],["⬆ Jump","up",0,1]],bigCtrls:true,ctrlStarts:true,overDelay:650,
  init(){const s=this;s.k=Math.min(W/370,H/330);s.vw=W/s.k;s.gy=Math.round(H*.58);s.x0=46;s.p={y:0,vy:0,air:false,held:false,buf:0,duck:false,ph:0,dead:false};
    s.S=360;s.dist=0;s.obs=[];s.gap=260;s.last=[];s.t=0;s.night=0;s.nightT=0;s.nextNight=700;s.blink=0;s.mile=100;
    s.stars=Array.from({length:60},()=>({x:GR(),y:GR()*.55,r:rnd(.5,1.5),p:rnd(0,6)}));
    s.flakes=Array.from({length:50},()=>({x:rnd(0,W),y:rnd(0,H),r:rnd(.8,2.6),v:rnd(14,38),w:rnd(0,6)}));
    s.marks=Array.from({length:26},()=>({x:rnd(0,s.vw),y:rnd(3,18),w:rnd(2,9),t:ri(0,2)}));
    s.peaks=Array.from({length:14},(_,i)=>({x:i*60+rnd(-10,10),h:rnd(40,95)}));s.hill=Array.from({length:10},(_,i)=>({x:i*90+rnd(-15,15),h:rnd(18,34),tr:ri(0,3)}));
    s.bush=Array.from({length:7},(_,i)=>({x:i*110+rnd(0,60),s:rnd(.7,1.3)}));s.off={far:0,mid:0,fg:0}},
  start(){this.jump();this.p.held=false},
  // online race: the others run beside you as see-through reindeer
  ghost(){const s=this,p=s.p;return {y:Math.round(p.y*10)/10,po:p.dead?"dead":p.air?"jump":p.duck?"duck":"run",ph:Math.round(p.ph*100)/100,d:Math.round(s.dist)}},
  drawGhost(c,g,n){const s=this,k=s.k,x=(s.x0+(g.d-s.dist))*k,y=s.gy-g.y*k;if(x>-60*k&&x<W+10){deer(c,x,y,k,g.po,g.ph,{});ghostTag(c,x+26*k,y-(g.po==="duck"?40:62)*k,n)}else ghostTag(c,x<0?10:W-10,s.gy-70*k,n,x<0?"◀ ":"▶ ")},
  jump(){const p=this.p;p.held=true;if(p.dead)return;if(!p.air){p.vy=-(560+this.S*.12);p.air=true;p.duck=false;p.peak=false;sfx("jump")}else p.buf=.1},
  key(k){if(k==="up"||k==="action")this.jump();if(k==="down")this.duckOn()},
  keyUp(k){if(k==="up"||k==="action")this.p.held=false;if(k==="down")this.p.duck=false},
  duckOn(){const p=this.p;p.duck=true;if(p.air)p.vy=Math.max(p.vy,420)},
  press(x,y){this.jump()},release(){this.p.held=false;return true},
  boxes(){const s=this,p=s.p,x=s.x0,y=-p.y;
    if(p.duck&&!p.air)return [[x+4,y-22,50,21]];return [[x+7,y-33,28,15],[x+32,y-50,16,21],[x+9,y-18,26,17]]},
  obBoxes(o){if(o.t==="sleigh"){const b=-o.h;return [[o.x+2,b-22,22,16],[o.x+34,b-30,34,28]]}
    const r=[];let x=o.x;for(const t of o.trees){const w=t.w,h=t.h,top=-h;r.push([x+w*.38,top+h*.06,w*.24,h*.28],[x+w*.2,top+h*.32,w*.6,h*.3],[x+w*.06,top+h*.6,w*.88,h*.28],[x+w*.38,-h*.13,w*.24,h*.13]);x+=w-2}return r},
  spawn(){const s=this,S=s.S,score=E.score;let o;
    const canSleigh=score>=220&&s.last.slice(-2).filter(t=>t==="sleigh").length<2;
    if(canSleigh&&GR()<.27){const hs=[6,34,66];o={t:"sleigh",x:s.vw+20,w:72,h:pick(hs),bob:rnd(0,6),dv:rnd(-40,40)};s.gap=o.w*S/60+95}
    else{const big=GR()<.45,max=big?(S>620?3:S>500?2:1):(S>440?3:2),n=ri(1,max),trees=[];
      for(let i=0;i<n;i++){const b=i===0?big:GR()<.5?big:!big&&S>500;trees.push({w:b?rnd(27,31):rnd(19,22),h:b?rnd(49,54):rnd(34,40),deco:GR()<.22?(GR()<.4?2:1):0,seed:ri(1,9999)})}
      const w=trees.reduce((a,t)=>a+t.w-2,0);o={t:"tree",x:s.vw+20,w,trees};s.gap=w*S/60+72}
    s.obs.push(o);s.last.push(o.t);s.gap=rnd(s.gap,s.gap*1.5)+s.S*.1},
  update(dt){const s=this,p=s.p;s.t+=dt;if(p.dead)return;
    s.S=Math.min(800,s.S+dt*4);const mv=s.S*dt;s.dist+=mv;const sc=Math.floor(s.dist/40);if(sc!==E.score)E.setScore(sc);
    if(sc>=s.mile){s.mile+=100;sfx("point");E.floatTxt(W-50,s.gy*.25,String(sc-sc%100),P.gold,20)}
    if(sc>=s.nextNight){s.nextNight+=700;s.nightT=11}if(s.nightT>0)s.nightT-=dt;s.night+=((s.nightT>0?1:0)-s.night)*Math.min(1,dt*1.2);
    // reindeer
    if(p.air){let g=2600;if(p.vy<0&&p.held&&p.y<55)g=1560;if(p.duck)g=5200;
      if(p.vy<0&&!p.held&&p.y>=40&&p.vy<-250)p.vy=-250;p.vy+=g*dt;p.y-=p.vy*dt;if(p.y<=0){p.y=0;p.vy=0;p.air=false;if(p.buf>0&&p.held){p.buf=0;s.jump()}}}
    if(p.buf>0)p.buf-=dt;p.ph+=dt*s.S/(p.duck?14:17);
    // obstacles
    s.gap-=mv;if(s.gap<=0)s.spawn();
    for(const o of s.obs){o.x-=mv+(o.t==="sleigh"?o.dv*dt:0);if(o.t==="sleigh")o.bob+=dt*4}
    s.obs=s.obs.filter(o=>o.x>-o.w-40);
    const mb=s.boxes(),hit=(a,b)=>a[0]+2<b[0]+b[2]&&a[0]+a[2]-2>b[0]&&a[1]+2<b[1]+b[3]&&a[1]+a[3]-2>b[1];
    for(const o of s.obs){if(o.x>s.x0+60||o.x+o.w<s.x0-4)continue;const ob=s.obBoxes(o).map(b=>o.t==="sleigh"?[b[0],b[1]+Math.sin(o.bob)*1.6,b[2],b[3]]:b);
      if(mb.some(a=>ob.some(b=>hit(a,b)))){p.dead=true;sfx("hit");E.shake(7,.35);E.burst((s.x0+40)*s.k,s.gy-p.y*s.k-30*s.k,{n:16,c:["#fff",P.snow2,"#d9b382"],up:120});E.over(o.t==="sleigh"?"Bumped into a sleigh!":"Crashed into a tree!");return}}
    // scenery
    s.off.far+=mv*.08;s.off.mid+=mv*.25;s.off.fg+=mv*1.35;
    for(const m of s.marks){m.x-=mv;if(m.x<-10){m.x+=s.vw+20;m.y=rnd(3,18);m.w=rnd(2,9);m.t=ri(0,2)}}
    for(const f of s.flakes){f.y+=f.v*dt;f.x-=mv*s.k*.12+Math.sin(s.t+f.w)*6*dt;if(f.y>H)f.y=-4;if(f.x<0)f.x+=W}},
  draw(c){const s=this,k=s.k,gy=s.gy,p=s.p,n=P.dark?1:s.night;
    // sky
    const g=c.createLinearGradient(0,0,0,gy);g.addColorStop(0,n>.01?mix(P.sky1,"#061020",n):P.sky1);g.addColorStop(1,n>.01?mix(P.sky2,"#1b2f4d",n):P.sky2);c.fillStyle=g;c.fillRect(0,0,W,gy+2);
    if(n>.02){c.globalAlpha=n;for(const st of s.stars){c.fillStyle="#fff";c.globalAlpha=n*(.5+.5*Math.sin(s.t*2+st.p));c.beginPath();c.arc(st.x*W,st.y*gy,st.r,0,7);c.fill()}c.globalAlpha=1;
      aurora(c,W,gy,s.t,Math.max(s.night,P.dark?.55:0))}
    {const mx=W*.8,my=gy*.22,R=16*k;c.save();c.fillStyle=n>.3?"#f4efd8":"#fff7da";c.shadowColor=c.fillStyle;c.shadowBlur=20;c.beginPath();c.arc(mx,my,R,0,7);
      if(n>.3){c.save();c.clip();c.beginPath();c.arc(mx,my,R,0,7);c.arc(mx+7*k,my-4*k,13*k,0,7,true);c.fill("evenodd");c.restore()}else c.fill();c.restore()}
    // far mountains
    const fw=60*14;
    for(let rep=-1;rep<2;rep++){const base=-(s.off.far%fw)+rep*fw;c.fillStyle=P.far;c.beginPath();c.moveTo(base*k,gy);
      s.peaks.forEach((pk,i)=>{const x=(base+pk.x)*k;c.lineTo(x-30*k,gy-pk.h*.3*k);c.lineTo(x,gy-pk.h*k*1.05);c.lineTo(x+30*k,gy-pk.h*.3*k)});c.lineTo((base+fw)*k,gy);c.closePath();c.fill();
      c.fillStyle=P.dark?"#c7d6e4":"#fff";s.peaks.forEach(pk=>{const x=(base+pk.x)*k,t=gy-pk.h*k*1.05,d=pk.h*k*.22;c.beginPath();c.moveTo(x,t);c.lineTo(x+d*.55,t+d);c.lineTo(x+d*.15,t+d*.8);c.lineTo(x-d*.2,t+d*1.05);c.lineTo(x-d*.55,t+d);c.closePath();c.fill()})}
    // mid hills with little trees
    const mw=90*10;for(let rep=-1;rep<2;rep++){const base=-(s.off.mid%mw)+rep*mw;c.fillStyle=P.mid;c.beginPath();c.moveTo(base*k,gy+1);
      s.hill.forEach(h=>{const x=(base+h.x)*k;c.quadraticCurveTo(x-25*k,gy-h.h*k*1.6,x+20*k,gy-h.h*k*.4)});c.lineTo((base+mw)*k,gy+1);c.closePath();c.fill();
      s.hill.forEach(h=>{for(let j=0;j<h.tr;j++){const x=(base+h.x+j*9)*k;c.fillStyle=P.dark?"#0f2233":"#6e93ad";c.beginPath();c.moveTo(x,gy-h.h*k*.75-16*k);c.lineTo(x+5*k,gy-h.h*k*.75);c.lineTo(x-5*k,gy-h.h*k*.75);c.fill()}})}
    // ground
    const gg=c.createLinearGradient(0,gy,0,H);gg.addColorStop(0,P.snow);gg.addColorStop(1,P.dark?"#9fb2c2":"#e3edf4");c.fillStyle=gg;c.fillRect(0,gy,W,H-gy);
    c.fillStyle=P.dark?"#7d93a6":"#c5d4df";c.fillRect(0,gy,W,1.5);
    for(const m of s.marks){const x=m.x*k,y=gy+m.y*k;c.fillStyle=P.dark?"#90a6b8":"#cfdce6";if(m.t===0){c.fillRect(x,y,m.w*k,1.3*k)}else if(m.t===1){c.beginPath();c.arc(x,y,1.1*k,0,7);c.fill()}else{c.fillRect(x,gy-1*k,m.w*k*.6,1*k)}}
    // obstacles
    for(const o of s.obs){if(o.t==="sleigh"){sleigh(c,o.x*k,gy-(o.h+Math.sin(o.bob)*1.6)*k,k,s.t*14)}
      else{let x=o.x;for(const t of o.trees){pine(c,(x+t.w/2)*k,gy+1,t.w*k*1.05,t.h*k,t.deco,t.seed);x+=t.w-2}}}
    // reindeer + shadow
    c.fillStyle="rgba(40,60,80,.18)";const sh=clamp(1-p.y/120,.35,1);c.beginPath();c.ellipse((s.x0+24)*k,gy+2*k,22*k*sh,3*k*sh,0,0,7);c.fill();
    const pose=p.dead?"dead":E.state!=="play"&&!p.dead?"stand":p.air?"jump":p.duck?"duck":"run";
    deer(c,s.x0*k,gy-p.y*k,k,pose,p.ph,{glow:n>.4});
    // foreground snowy bushes
    const bw=110*7;for(let rep=-1;rep<2;rep++){const base=-(s.off.fg%bw)+rep*bw;s.bush.forEach(b=>{const x=(base+b.x)*k,y=H-4;c.fillStyle=P.dark?"#c9d6e1":"#f4f8fb";c.beginPath();c.ellipse(x,y,26*k*b.s,13*k*b.s,0,Math.PI,0);c.ellipse(x+18*k*b.s,y,18*k*b.s,9*k*b.s,0,Math.PI,0);c.fill()})}
    c.fillStyle="rgba(255,255,255,.88)";for(const f of s.flakes){c.beginPath();c.arc(f.x,f.y,f.r,0,7);c.fill()}
    if(E.state==="play"&&s.t<3.5){c.globalAlpha=clamp(3.5-s.t,0,1);txtO(c,"Tap to jump · hold ⬇ to duck",W/2,gy+(H-gy)*.45,14,"#fff","rgba(30,50,70,.45)",700);c.globalAlpha=1}}};
function mix(a,b,t){const h=x=>[parseInt(x.slice(1,3),16),parseInt(x.slice(3,5),16),parseInt(x.slice(5,7),16)],A=h(a),B=h(b);return `rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(",")})`}
function aurora(c,w,h,t,a){if(a<=.02)return;c.save();c.globalCompositeOperation="lighter";
  [["rgba(80,255,170,","rgba(80,255,170,0)",0],["rgba(140,110,255,","rgba(140,110,255,0)",1.7]].forEach(([c1,c0,o],i)=>{const y0=h*(.16+i*.09);
    for(let j=0;j<3;j++){c.beginPath();for(let x=0;x<=w;x+=12){const y=y0+Math.sin(x/w*5+t*.35+o+j*.4)*h*.06+Math.sin(x/w*11+t*.6+j)*h*.02;x?c.lineTo(x,y):c.moveTo(x,y)}
      const g=c.createLinearGradient(0,y0-h*.1,0,y0+h*.12);g.addColorStop(0,c0);g.addColorStop(.5,c1+(.16*a)+")");g.addColorStop(1,c0);c.strokeStyle=g;c.lineWidth=h*.16-j*h*.04;c.stroke()}});
  c.restore()}

// ---------------- Snowbird (flappy) ----------------
function robin(c,x,y,r,flapT,rot,hat){c.save();c.translate(x,y);c.rotate(rot||0);
  c.fillStyle=P.dark?"#7b6a5c":"#6c5a4b";c.beginPath();c.moveTo(-r*.9,-r*.1);c.lineTo(-r*1.55,-r*.45);c.lineTo(-r*1.5,r*.2);c.closePath();c.fill();
  c.fillStyle=P.dark?"#8e7b6b":"#7d6a58";c.beginPath();c.ellipse(0,0,r,r*.88,0,0,7);c.fill();
  c.fillStyle="#e2603c";c.beginPath();c.ellipse(r*.28,r*.22,r*.62,r*.58,0,0,7);c.fill();
  c.fillStyle="#f4eee6";c.beginPath();c.ellipse(r*.1,r*.62,r*.5,r*.22,0,0,7);c.fill();
  const wa=Math.sin(Math.min(1,flapT*6)*Math.PI)*-.9+.25;c.save();c.translate(-r*.15,-r*.05);c.rotate(wa);c.fillStyle=P.dark?"#5f5046":"#56473a";c.beginPath();c.ellipse(-r*.35,0,r*.62,r*.32,-.2,0,7);c.fill();c.restore();
  c.fillStyle="#f0a83a";c.beginPath();c.moveTo(r*.85,-r*.18);c.lineTo(r*1.35,-r*.05);c.lineTo(r*.85,r*.1);c.closePath();c.fill();
  c.fillStyle="#fff";c.beginPath();c.arc(r*.48,-r*.32,r*.2,0,7);c.fill();c.fillStyle="#1d140c";c.beginPath();c.arc(r*.53,-r*.32,r*.11,0,7);c.fill();
  if(hat){c.fillStyle="#d0312d";c.beginPath();c.moveTo(-r*.45,-r*.72);c.quadraticCurveTo(-r*.2,-r*1.65,-r*1.05,-r*1.35);c.quadraticCurveTo(r*.1,-r*1.35,r*.45,-r*.78);c.closePath();c.fill();
    c.fillStyle="#fff";rr(c,-r*.55,-r*.86,r*1.05,r*.24,r*.12);c.fill();c.beginPath();c.arc(-r*1.08,-r*1.33,r*.17,0,7);c.fill()}
  c.restore()}
const FLY={id:"fly",name:"Snowbird",icon:"🐦",cat:"action",col:["#d9653f","#f2a65a"],tag:"Tap to fly",how:"Tap to flap. Fly through the gaps between the candy canes.",
  init(){const s=this;s.r=clamp(H*.03,13,21);s.b={x:W*.3,y:H*.42,vy:0,ft:1};s.g=H*2.3;s.flap=-H*.72;s.pipes=[];s.next=.6;s.gapH=clamp(H*.3,150,250);s.pw=clamp(W*.15,50,76);s.speed=clamp(W*.45,150,260);s.ground=H*.9;s.t=0;s.dead=false;
    s.clouds=Array.from({length:5},()=>({x:rnd(0,W),y:rnd(H*.05,H*.45),w:rnd(50,110)}));s.town=Array.from({length:14},(_,i)=>({x:i*46+rnd(-6,6),w:rnd(28,40),h:rnd(30,70),roof:ri(0,2),win:GR()}));s.tx=0;s.hx=0},
  start(){this.b.vy=this.flap;this.b.ft=0;sfx("flap")},
  press(){if(this.dead)return;this.b.vy=this.flap;this.b.ft=0;sfx("flap")},key(k){if(k==="up"||k==="action")this.press()},
  update(dt){const s=this,b=s.b;s.t+=dt;b.ft+=dt;b.vy+=s.g*dt;b.y+=b.vy*dt;if(b.y<s.r){b.y=s.r;b.vy=0}
    s.next-=dt;if(s.next<=0){const gap=Math.max(s.gapH*.72,s.gapH-E.score*3),cy=rnd(gap/2+40,s.ground-gap/2-30);s.pipes.push({x:W+s.pw,cy,gap,passed:false});s.next=clamp(1.55-E.score*.01,1.15,1.55)}
    for(const p of s.pipes){p.x-=s.speed*dt;if(!p.passed&&p.x+s.pw/2<b.x){p.passed=true;E.add(1);sfx("point");E.burst(b.x,b.y,{n:6,k:"star",c:[P.gold,"#fff"],v0:40,v1:120,r0:2,r1:3.5,life:.6})}}s.pipes=s.pipes.filter(p=>p.x>-s.pw);
    for(const c of s.clouds){c.x-=s.speed*dt*.2;if(c.x<-c.w)c.x=W+c.w}s.tx+=s.speed*dt*.45;s.hx+=s.speed*dt;
    const die=t=>{s.dead=true;sfx("hit");E.shake(6);E.burst(b.x,b.y,{n:14,c:["#7d6a58","#e2603c","#f4eee6"],k:"conf",r0:2,r1:4});E.over(t)};
    if(b.y+s.r*.8>=s.ground){die("Down in the snow!");return}
    const rr2=s.r*.78;for(const p of s.pipes){if(Math.abs(p.x-b.x)<s.pw/2+rr2&&(b.y-rr2<p.cy-p.gap/2||b.y+rr2>p.cy+p.gap/2)){die("Bonk! Hit a candy cane");return}}},
  ghost(){const b=this.b;return {y:Math.round(b.y/H*1e3)/1e3,v:Math.round(b.vy),f:Math.round(b.ft*100)/100}},
  drawGhost(c,g,n){const s=this,y=g.y*H;robin(c,s.b.x,y,s.r*1.05,g.f,clamp(g.v/900,-.5,.9),true);ghostTag(c,s.b.x,y-s.r*2.1,n)},
  pole(c,x,y,w,h,top){c.save();rr(c,x-w/2,y,w,h,w*.18);c.clip();c.fillStyle="#fff";c.fillRect(x-w/2,y,w,h);c.fillStyle="#d83a32";
    for(let i=-h;i<h*2;i+=w*.55){c.beginPath();c.moveTo(x-w/2,y+i);c.lineTo(x+w/2,y+i-w*.5);c.lineTo(x+w/2,y+i-w*.25);c.lineTo(x-w/2,y+i+w*.25);c.closePath();c.fill()}
    const sh=c.createLinearGradient(x-w/2,0,x+w/2,0);sh.addColorStop(0,"rgba(0,0,0,.12)");sh.addColorStop(.35,"rgba(255,255,255,.25)");sh.addColorStop(1,"rgba(0,0,0,.2)");c.fillStyle=sh;c.fillRect(x-w/2,y,w,h);c.restore();
    const cy=top?y+h-8:y;c.fillStyle=P.snow;rr(c,x-w/2-6,cy-5,w+12,13,7);c.fill();c.fillStyle="#2f8a58";c.beginPath();c.ellipse(x-6,top?cy-6:cy+14,6,4,.5,0,7);c.ellipse(x+6,top?cy-6:cy+14,6,4,-.5,0,7);c.fill();c.fillStyle="#d83a32";c.beginPath();c.arc(x,top?cy-5:cy+14,3,0,7);c.fill()},
  draw(c){const s=this,b=s.b;sky(c,W,H);
    c.fillStyle=P.dark?"rgba(255,255,255,.07)":"rgba(255,255,255,.85)";for(const cl of s.clouds){c.beginPath();c.ellipse(cl.x,cl.y,cl.w/2,cl.w/5,0,0,7);c.ellipse(cl.x+cl.w*.2,cl.y-cl.w*.08,cl.w/4,cl.w/6,0,0,7);c.fill()}
    const tw=46*14,gy=s.ground;for(let rep=-1;rep<2;rep++){const base=-(s.tx%tw)+rep*tw;s.town.forEach(h=>{const x=base+h.x,top=gy-h.h;c.fillStyle=P.dark?"#1c2b3d":"#a9c2d6";c.fillRect(x,top,h.w,h.h);
      c.beginPath();if(h.roof===2){c.moveTo(x+h.w/2-4,top);c.lineTo(x+h.w/2,top-34);c.lineTo(x+h.w/2+4,top)}else{c.moveTo(x-3,top);c.lineTo(x+h.w/2,top-h.w*.45);c.lineTo(x+h.w+3,top)}c.fill();
      c.fillStyle=P.dark?"#ffd27a":"#eef5fa";for(let wy=top+8;wy<gy-10;wy+=14)for(let wx=x+6;wx<x+h.w-8;wx+=12)if((wx*7+wy*3+h.win*100)%5<3)c.fillRect(wx,wy,5,6);
      c.fillStyle=P.snow;c.beginPath();if(h.roof!==2){c.moveTo(x-3,top);c.lineTo(x+h.w/2,top-h.w*.45);c.lineTo(x+h.w+3,top);c.lineTo(x+h.w,top+3);c.lineTo(x+h.w/2,top-h.w*.38);c.lineTo(x,top+3);c.fill()}})}
    for(const p of s.pipes){s.pole(c,p.x,-10,s.pw,p.cy-p.gap/2+10,true);s.pole(c,p.x,p.cy+p.gap/2,s.pw,s.ground-(p.cy+p.gap/2),false)}
    c.fillStyle=P.snow;c.fillRect(0,s.ground,W,H-s.ground);c.fillStyle=P.dark?"#9fb3c4":"#d9e3ea";c.fillRect(0,s.ground,W,2);
    c.fillStyle=P.dark?"#c4d2de":"#edf3f7";for(let x=-(s.hx%24);x<W;x+=24){c.beginPath();c.arc(x,s.ground+10,3,0,7);c.fill()}
    const y=E.state==="ready"?H*.42+Math.sin(performance.now()/300)*8:b.y;robin(c,b.x,y,s.r*1.05,E.state==="ready"?(performance.now()/400)%1:b.ft,E.state==="ready"?0:clamp(b.vy/900,-.5,.9),true);
    if(E.state==="play")txtO(c,String(E.score),W/2,H*.12,Math.round(H*.075),"#fff","rgba(40,40,60,.45)",900)}};

// ---------------- Cookie Maze ----------------
const MAZE=["###############","#o.....#.....o#","#.##.#.#.#.##.#","#....#...#....#","##.#.##.##.#.##","#..#.......#..#","#.##.##_##.##.#","#....#GGG#....#","####.#####.####","#......P......#","#.###.###.###.#","#...#.....#...#","###.#.###.#.###","#.....#.#.....#","#o###.#.#.###o#","#.............#","###############"];
const CHASE={id:"maze",name:"Cookie Maze",icon:"🍪",cat:"action",col:["#a8662e","#e0a35b"],tag:"Eat, don’t get caught",how:"Swipe or use the arrows to move Santa.<br>Eat all the crumbs. Snowmen chase you. Eat a 🍪 and you can catch them!",
  controls:[["◀","left"],["▲","up"],["▼","down"],["▶","right"]],ctrlStarts:false,
  init(){const s=this;s.level=1;s.lives=3;s.reset(true)},
  reset(full){const s=this;if(full){s.g=MAZE.map(r=>r.split(""));s.left=0;s.g.forEach(r=>r.forEach(ch=>{if(ch==="."||ch==="o")s.left++}))}
    const R=MAZE.length,C=MAZE[0].length;s.R=R;s.C=C;s.cs=Math.floor(Math.min(W/C,(H-30)/R));s.ox=Math.floor((W-s.cs*C)/2);s.oy=30+Math.floor((H-30-s.cs*R)/2);
    let pc=null;const gs=[];MAZE.forEach((r,y)=>r.split("").forEach((ch,x)=>{if(ch==="P")pc=[x,y];if(ch==="G")gs.push([x,y])}));
    s.p={x:pc[0],y:pc[1],d:[0,0],want:[0,0],prog:0,speed:5.2+s.level*.25};
    s.gh=gs.concat([[7,7]]).slice(0,4).map((q,i)=>({x:q[0],y:q[1],d:[0,-1],prog:0,home:q,wait:i*2.2,mode:i===3?"rand":i===2?"ahead":"chase",dead:0}));
    s.fright=0;s.flash=0;s.t=0;s.chomp=0},
  open(x,y){if(y<0||y>=this.R||x<0||x>=this.C)return false;return MAZE[y][x]!=="#"},
  wall(x,y){return y>=0&&y<this.R&&x>=0&&x<this.C&&MAZE[y][x]==="#"},
  swipe(d){this.p.want=DIRS[d]},key(k){if(DIRS[k])this.p.want=DIRS[k]},
  step(e,isP,dt,spd){const s=this;let mv=spd*dt;
    while(mv>0){if(e.prog===0){if(isP)s.turn(e);else if(!s.open(e.x+e.d[0],e.y+e.d[1]))s.ai(e)}if(e.d[0]===0&&e.d[1]===0)return;
      if(isP&&e.want[0]===-e.d[0]&&e.want[1]===-e.d[1]&&(e.want[0]||e.want[1])){e.x+=e.d[0];e.y+=e.d[1];e.d=e.want;e.prog=1-e.prog}
      const need=1-e.prog;if(mv<need){e.prog+=mv;mv=0}else{mv-=need;e.prog=0;e.x+=e.d[0];e.y+=e.d[1];if(isP){s.eat(e.x,e.y);s.turn(e)}else s.ai(e)}}},
  turn(p){const s=this;if((p.want[0]||p.want[1])&&s.open(p.x+p.want[0],p.y+p.want[1]))p.d=p.want;else if(!s.open(p.x+p.d[0],p.y+p.d[1]))p.d=[0,0]},
  ai(g){const s=this,p=s.p,opts=[[0,-1],[-1,0],[0,1],[1,0]].filter(d=>s.open(g.x+d[0],g.y+d[1])&&!(d[0]===-g.d[0]&&d[1]===-g.d[1]));
    const o=opts.length?opts:[[-g.d[0],-g.d[1]]];let tx=p.x,ty=p.y;if(g.mode==="ahead"){tx+=p.d[0]*4;ty+=p.d[1]*4}
    if(MAZE[g.y][g.x]==="G"||MAZE[g.y][g.x]==="_"){tx=7;ty=5}
    if(g.mode==="rand"&&GR()<.4||(s.fright>0&&!g.dead)&&GR()<.25){g.d=pick(o);return}
    const sc=d=>{const dx=g.x+d[0]-tx,dy=g.y+d[1]-ty;return dx*dx+dy*dy};o.sort((a,b)=>s.fright>0&&!g.dead?sc(b)-sc(a):sc(a)-sc(b));g.d=o[0]},
  eat(x,y){const s=this,ch=s.g[y][x];if(ch==="."){s.g[y][x]=" ";s.left--;E.add(10);if((s.chomp=(s.chomp+1)%2)===0)sfx("tick")}else if(ch==="o"){s.g[y][x]=" ";s.left--;E.add(50);sfx("coin");s.fright=Math.max(3,7-s.level*.6);s.combo=0}
    if(s.left<=0){s.level++;E.add(500);sfx("win");E.confetti();s.reset(true);s.msg="Level "+s.level;s.msgT=1.6}},
  pos(e){return [e.x+e.d[0]*e.prog,e.y+e.d[1]*e.prog]},
  update(dt){const s=this,p=s.p;s.t+=dt;if(s.msgT>0)s.msgT-=dt;if(s.hitT>0){s.hitT-=dt;return}
    if(s.fright>0)s.fright-=dt;
    s.step(p,true,dt,p.speed);
    for(const g of s.gh){if(g.wait>0){g.wait-=dt;continue}const sp=g.dead?9:s.fright>0?2.6:4.1+s.level*.3;s.step(g,false,dt,sp);
      const [px,py]=s.pos(p),[gx,gy]=s.pos(g);if(Math.hypot(px-gx,py-gy)<.62){const X=s.ox+gx*s.cs+s.cs/2,Y=s.oy+gy*s.cs+s.cs/2;
        if(s.fright>0){s.combo=(s.combo||0)+1;E.add(200*s.combo);sfx("point");E.floatTxt(X,Y,"+"+200*s.combo,P.gold,16);E.burst(X,Y,{n:12,c:["#fff",P.snow2]});g.x=g.home[0];g.y=g.home[1];g.prog=0;g.d=[0,-1];g.wait=2.5}
        else{s.lives--;sfx("hit");E.shake(6);if(s.lives<=0){E.over("Caught by a snowman!");return}s.hitT=1;s.reset(false);s.msg="Ouch! "+s.lives+" left";s.msgT=1.4;return}}}},
  ghost(){const s=this,[x,y]=s.pos(s.p);return {x:r3(x),y:r3(y),l:s.level,f:s.p.d[0]<0?1:0}},
  drawGhost(c,g,n,k){const s=this,cs=s.cs;if(g.l!==s.level){ghostCard(c,k,n,70,14,(c,x,y)=>ghTxt(c,`Level ${g.l}`,x,y+7),s.oy+s.R*cs+44<H?{x:6,y:s.oy+s.R*cs+4,dir:"right"}:{x:W-90,y:22},g.dead);return}
    const X=s.ox+g.x*cs+cs/2,Y=s.oy+g.y*cs+cs/2;emo(c,"🎅",X,Y,cs*.95,!!g.f);ghostTag(c,X,Y-cs*.85,n)},
  draw(c){const s=this,cs=s.cs;c.fillStyle=P.bg;c.fillRect(0,0,W,H);
    const cx=x=>s.ox+x*cs+cs/2,cy=y=>s.oy+y*cs+cs/2;
    for(const [lw,col] of [[cs*.62,P.ice2],[cs*.28,P.dark?"#5f8fb5":"#cfe6f7"]]){c.strokeStyle=col;c.fillStyle=col;c.lineWidth=lw;c.lineCap="round";c.beginPath();
      for(let y=0;y<s.R;y++)for(let x=0;x<s.C;x++){if(!s.wall(x,y))continue;let solo=true;if(s.wall(x+1,y)){c.moveTo(cx(x),cy(y));c.lineTo(cx(x+1),cy(y));solo=false}if(s.wall(x,y+1)){c.moveTo(cx(x),cy(y));c.lineTo(cx(x),cy(y+1));solo=false}if(solo&&!s.wall(x-1,y)&&!s.wall(x,y-1)){c.moveTo(cx(x)+.1,cy(y));c.lineTo(cx(x),cy(y))}}c.stroke()}
    for(let y=0;y<s.R;y++)for(let x=0;x<s.C;x++){const v=s.g[y][x];if(v==="."){c.fillStyle=P.gold;c.beginPath();c.arc(cx(x),cy(y),Math.max(2,cs*.1),0,7);c.fill()}else if(v==="o"){const k=1+Math.sin(s.t*6)*.08;emo(c,"🍪",cx(x),cy(y),cs*.72*k)}}
    for(const g of s.gh){const [gx,gy]=s.pos(g);c.save();if(s.fright>0){c.globalAlpha=s.fright<1.5&&Math.floor(s.t*8)%2?.9:.45}emo(c,"⛄",cx(gx),cy(gy),cs*.9);c.restore()}
    const [px,py]=s.pos(s.p),bob=Math.abs(Math.sin(s.t*12))*cs*.06*((s.p.d[0]||s.p.d[1])?1:0);emo(c,"🎅",cx(px),cy(py)-bob,cs*.95,s.p.d[0]<0);
    txt(c,"🎅".repeat(Math.max(0,s.lives)),8,15,14,P.ink,600,"left");txt(c,"Level "+s.level,W-8,15,13,P.muted,600,"right");
    if(s.msgT>0)txtO(c,s.msg,W/2,s.oy+cs*8.5,Math.round(cs*.9),P.gold,"rgba(0,0,0,.4)",900)}};

// ---------------- Luggage Train (snake) ----------------
const SNAKE={id:"snake",name:"Luggage Train",icon:"🚂",cat:"action",col:["#2f6f9e","#5fb0d9"],tag:"Grow the train",how:"Swipe or use the arrows to steer the train.<br>Pick up the luggage. Don’t hit the walls or your own carriages!<br><b>🌐 Online train battle (2–4 players):</b> everyone drives a train on the same board, live. Crash into a wall or any train and you’re out. Last train running wins!",
  controls:[["◀","left"],["▲","up"],["▼","down"],["▶","right"]],mpTurn:true,mpMax:4,mpCtrls:true,mpTag:"2–4 players, live train battle",mpScoreName:"Luggage",seatIc:["🔴","🟢","🟡","🔵"],
  init(){const s=this;s.on=false;if(E.mp){s.netInit();return}s.C=13;s.cs=Math.floor(W/s.C);s.R=Math.floor(H/s.cs);s.ox=Math.floor((W-s.cs*s.C)/2);s.oy=Math.floor((H-s.cs*s.R)/2);
    const y=Math.floor(s.R/2);s.body=[[4,y],[3,y],[2,y]];s.prev=s.body.map(b=>b.slice());s.d=[1,0];s.q=[];s.t=0;s.int=.17;s.food=s.place();s.alive=true;s.pulse=0;s.smoke=[]},
  place(){const s=this;let f;do{f=[ri(0,s.C-1),ri(0,s.R-1)]}while(s.body.some(b=>b[0]===f[0]&&b[1]===f[1]));f.e=pick(["🧳","🎁","🧳","🎒","🎿"]);return f},
  dir(d){const s=this;if(s.on){s.netDir(d);return}const v=DIRS[d],lastd=s.q.length?s.q[s.q.length-1]:s.d;if(!v||(v[0]===-lastd[0]&&v[1]===-lastd[1])||(v[0]===lastd[0]&&v[1]===lastd[1]))return;if(s.q.length<3)s.q.push(v)},
  swipe(d){this.dir(d)},key(k){this.dir(k)},
  update(dt){const s=this;if(s.on){s.netUpdate(dt);return}s.t+=dt;s.pulse+=dt;for(const p of s.smoke){p.t+=dt;p.y-=dt*18;p.r+=dt*6}s.smoke=s.smoke.filter(p=>p.t<1);if(s.t<s.int)return;s.t=0;if(s.q.length)s.d=s.q.shift();
    const h=[s.body[0][0]+s.d[0],s.body[0][1]+s.d[1]];
    if(h[0]<0||h[1]<0||h[0]>=s.C||h[1]>=s.R){sfx("hit");E.shake(6);E.over("Off the rails!");return}
    if(s.body.slice(0,-1).some(b=>b[0]===h[0]&&b[1]===h[1])){sfx("hit");E.shake(6);E.over("Crashed into a carriage!");return}
    const old=s.body.map(b=>b.slice());s.body.unshift(h);
    if(h[0]===s.food[0]&&h[1]===s.food[1]){E.add(1);sfx("coin");const X=s.ox+h[0]*s.cs+s.cs/2,Y=s.oy+h[1]*s.cs+s.cs/2;E.burst(X,Y,{n:10,k:"star",r0:2,r1:3.5,v0:40,v1:140});s.food=s.place();s.int=Math.max(.075,s.int-.006);s.prev=old.concat([old[old.length-1].slice()])}else{s.body.pop();s.prev=old}
    if(GR()<.6){const b=s.body[0];s.smoke.push({x:s.ox+b[0]*s.cs+s.cs/2,y:s.oy+b[1]*s.cs+s.cs*.2,r:s.cs*.14,t:0})}},
  draw(c){const s=this;if(s.on){s.netDraw(c);return}const cs=s.cs,k=E.state==="play"?clamp(s.t/s.int,0,1):1;c.fillStyle=P.bg;c.fillRect(0,0,W,H);
    for(let y=0;y<s.R;y++)for(let x=0;x<s.C;x++)if((x+y)%2){c.fillStyle=P.panel;c.fillRect(s.ox+x*cs,s.oy+y*cs,cs,cs)}
    c.strokeStyle=P.line;c.lineWidth=2;c.strokeRect(s.ox,s.oy,s.C*cs,s.R*cs);
    emo(c,s.food.e,s.ox+s.food[0]*cs+cs/2,s.oy+s.food[1]*cs+cs/2,cs*.85*(1+Math.sin(s.pulse*5)*.06));
    const at=i=>{const b=s.body[i],p=s.prev[i]||b;return [s.ox+(p[0]+(b[0]-p[0])*k)*cs+cs/2,s.oy+(p[1]+(b[1]-p[1])*k)*cs+cs/2]};
    c.strokeStyle=P.dark?"#6b5b4a":"#8c7a66";c.lineWidth=3;c.beginPath();for(let i=0;i<s.body.length;i++){const [x,y]=at(i);i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
    const cols=["#c8443a","#2f8a58","#c99a3e","#3b82c4"];
    for(let i=s.body.length-1;i>=1;i--){const [x,y]=at(i),w=cs*.84;c.fillStyle="#2a2521";[-.28,.28].forEach(o=>{c.beginPath();c.arc(x+o*cs,y+w*.42,cs*.1,0,7);c.fill()});
      c.fillStyle=cols[i%4];rr(c,x-w/2,y-w/2,w,w*.86,cs*.16);c.fill();c.fillStyle="rgba(255,255,255,.85)";rr(c,x-w*.32,y-w*.3,w*.26,w*.24,2);c.fill();rr(c,x+w*.06,y-w*.3,w*.26,w*.24,2);c.fill();
      c.fillStyle="rgba(0,0,0,.18)";c.fillRect(x-w/2,y+w*.2,w,w*.08)}
    const [hx,hy]=at(0);c.fillStyle="rgba(200,200,210,.5)";for(const p of s.smoke){c.globalAlpha=(1-p.t)*.6;c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill()}c.globalAlpha=1;
    emo(c,"🚂",hx,hy,cs*1.08,s.d[0]>0,s.d[1]?(s.d[1]>0?-Math.PI/2:Math.PI/2)*(s.d[0]>0?-1:1):0)}};

// Luggage Train battle (online, live). The first player's phone runs the board and sends it every step;
// the others send their turns. Everyone sees the same board.
Object.assign(SNAKE,{TC:["#c8443a","#2f8a58","#c99a3e","#3b82c4"],
  netInit(){const s=this,mp=E.mp;s.on=true;s.seats=mp.seats.slice();s.me=s.seats.indexOf(mp.me);s.host=s.me===0;s.C=13;s.R=19;s.top=34;
    s.cs=Math.floor(Math.min(W/s.C,(H-s.top-4)/s.R));s.ox=Math.floor((W-s.cs*s.C)/2);s.oy=s.top+Math.floor((H-s.top-s.cs*s.R)/2);
    const mid=Math.floor(s.R/2),st=[[3,2,1,0],[s.C-4,s.R-3,-1,0],[3,mid+2,1,0],[s.C-4,mid-2,-1,0]];
    s.tr=s.seats.map((id,i)=>{const [x,y,dx,dy]=st[i];return {b:[[x,y],[x-dx,y],[x-2*dx,y]],d:[dx,dy],al:1,sc:0,q:[],li:0}});
    s.prevB=s.tr.map(t=>t.b.map(c=>c.slice()));s.food=[];s.tick=0;s.int=.2;s.t=0;s.time=0;s.rt=performance.now();s.lastIn=performance.now();s.myQ=[];s.myI=0;s.qT=0;s.pulse=0;s.win=null;s.finT=0;
    if(s.host)s.food=[s.netPlace(),s.netPlace()]},
  netPlace(){const s=this;let f,n=0;do{f=[Math.floor(Math.random()*s.C),Math.floor(Math.random()*s.R)];n++}while(n<200&&(s.tr.some(t=>t.al&&t.b.some(b=>b[0]===f[0]&&b[1]===f[1]))||s.food.some(o=>o&&o[0]===f[0]&&o[1]===f[1])));f.push(Math.floor(Math.random()*5));return f},
  netDir(d){const s=this;if(s.me<0||!DIRS[d]||E.state!=="play")return;if(s.host){const t=s.tr[0];if(t.q.length<3)t.q.push(d)}else{s.myQ.push([++s.myI,d]);s.myQ=s.myQ.slice(-4);s.qT=0;s.netInput()}},
  netInput(){const s=this;E.live({k:3,iq:s.myQ})},
  onLive(from,d){const s=this;if(!s.on||!d)return;
    if(d.k===3&&s.host){const i=s.seats.indexOf(from),t=s.tr[i];if(!t||!Array.isArray(d.iq))return;d.iq.forEach(([id,dir])=>{if(id>t.li&&DIRS[dir]){t.li=id;if(t.q.length<3)t.q.push(dir)}});return}
    if(d.k===2&&!s.host&&from===s.seats[0]&&d.n>s.tick){s.lastIn=performance.now();s.prevB=s.tr.map(t=>t.b.map(c=>c.slice()));
      d.tr.forEach((a,i)=>{const t=s.tr[i];if(!t)return;const wasAl=t.al,sc0=t.sc;t.al=a[0];t.sc=a[1];t.d=[a[2],a[3]];const b=[];for(let j=4;j+1<a.length;j+=2)b.push([a[j],a[j+1]]);if(b.length)t.b=b;
        if(wasAl&&!t.al)s.boom(t,i);else if(t.sc>sc0)s.yum(t,i)});
      s.food=d.f||[];s.tick=d.n;s.int=d.iv||s.int;s.time=d.tm||s.time;s.rt=performance.now();if(d.e!=null)s.netEnd(d.e)}},
  boom(t,i){const s=this,h=t.b[0];sfx(i===s.me?"hit":"bad");if(i===s.me)E.shake(6);E.burst(s.ox+h[0]*s.cs+s.cs/2,s.oy+h[1]*s.cs+s.cs/2,{n:16,c:[s.TC[i],"#fff","#7d6a58"],k:"conf",r0:2,r1:4})},
  yum(t,i){const s=this,h=t.b[0];if(i===s.me){sfx("coin");E.setScore(t.sc)}E.burst(s.ox+h[0]*s.cs+s.cs/2,s.oy+h[1]*s.cs+s.cs/2,{n:8,k:"star",r0:2,r1:3.5,v0:40,v1:120})},
  netUpdate(dt){const s=this,now=performance.now();s.pulse+=dt;
    if(s.host){s.t+=dt;s.time+=dt;if(s.t>=s.int){s.t-=s.int;s.netTick()}return}
    if(s.me>=0&&s.myQ.length){s.qT-=dt;if(s.qT<=0){s.qT=.25;s.netInput()}}
    if(now-s.lastIn>12000&&E.state==="play")E.over("The game stopped",`${esc(E.mp.name(s.seats[0]))} left`)},
  netTick(){const s=this,T=s.tr;s.prevB=T.map(t=>t.b.map(c=>c.slice()));
    T.forEach(t=>{if(!t.al)return;while(t.q.length){const v=DIRS[t.q.shift()];if(v&&!(v[0]===-t.d[0]&&v[1]===-t.d[1])&&!(v[0]===t.d[0]&&v[1]===t.d[1])){t.d=v;break}}});
    const heads=T.map(t=>t.al?[t.b[0][0]+t.d[0],t.b[0][1]+t.d[1]]:null),eat=heads.map(h=>h?s.food.findIndex(f=>f[0]===h[0]&&f[1]===h[1]):-1),occ=new Set();
    T.forEach((t,i)=>{if(!t.al)return;const n=eat[i]>=0?t.b.length:t.b.length-1;for(let j=0;j<n;j++)occ.add(t.b[j][0]+","+t.b[j][1])});
    const die=heads.map((h,i)=>!!h&&(h[0]<0||h[1]<0||h[0]>=s.C||h[1]>=s.R||occ.has(h[0]+","+h[1])||heads.some((o,j)=>j!==i&&o&&o[0]===h[0]&&o[1]===h[1])));
    T.forEach((t,i)=>{if(!t.al)return;if(die[i]){t.al=0;s.boom(t,i);return}t.b.unshift(heads[i]);if(eat[i]>=0){t.sc++;s.yum(t,i)}else t.b.pop()});
    eat.forEach((e,i)=>{if(e>=0&&!die[i])s.food[e]=null});s.food=s.food.filter(Boolean);while(s.food.length<2)s.food.push(s.netPlace());
    s.tick++;s.rt=performance.now();s.int=Math.max(.13,.2-s.time*.0006);
    const al=T.map((t,i)=>t.al?i:-1).filter(i=>i>=0);let e=null;
    if(al.length===1&&T.length>1)e=al[0];
    else if(!al.length||s.time>150){const pool=al.length?al:T.map((t,i)=>die[i]?i:-1).filter(i=>i>=0),mx=Math.max(...pool.map(i=>T[i].sc)),top=pool.filter(i=>T[i].sc===mx);e=top.length===1?top[0]:-1}
    s.netSend(e);if(e!=null){let k=0;const again=()=>{s.netSend(e);if(++k<6)s.finT=setTimeout(again,300)};s.finT=setTimeout(again,300);s.netEnd(e)}},
  netSend(e){const s=this,d={k:2,n:s.tick,iv:Math.round(s.int*1e3)/1e3,tm:Math.round(s.time),tr:s.tr.map(t=>[t.al,t.sc,t.d[0],t.d[1]].concat(...t.b)),f:s.food};if(e!=null)d.e=e;E.live(d)},
  netEnd(e){const s=this;if(E.state!=="play")return;s.win=e;const nm=i=>i===s.me?"You":E.mp.name(s.seats[i]),sub=s.tr.map((t,i)=>`${esc(nm(i))} ${t.sc}`).join(" · ");E.won=e===s.me;
    setTimeout(()=>{if(E.state==="play")E.over(e<0?"It’s a tie! 🤝":e===s.me?"You win! 🎉":`${esc(nm(e))} wins!`,`Luggage: ${sub}`)},700)},
  stop(){clearTimeout(this.finT)},
  netDraw(c){const s=this,cs=s.cs,k=clamp((performance.now()-s.rt)/(s.int*1000),0,1);c.fillStyle=P.bg;c.fillRect(0,0,W,H);
    for(let y=0;y<s.R;y++)for(let x=0;x<s.C;x++)if((x+y)%2){c.fillStyle=P.panel;c.fillRect(s.ox+x*cs,s.oy+y*cs,cs,cs)}
    c.strokeStyle=P.line;c.lineWidth=2;c.strokeRect(s.ox,s.oy,s.C*cs,s.R*cs);
    const em=["🧳","🎁","🎒","🎿","🧳"];s.food.forEach(f=>emo(c,em[f[2]]||"🧳",s.ox+f[0]*cs+cs/2,s.oy+f[1]*cs+cs/2,cs*.85*(1+Math.sin(s.pulse*5)*.06)));
    // players across the top
    const n=s.tr.length,w=(W-8)/n;s.tr.forEach((t,i)=>{const x=4+i*w,me=i===s.me;c.fillStyle=me?(P.dark?"#33291f":"#fff"):P.panel;rr(c,x+2,4,w-4,s.top-8,8);c.fill();c.fillStyle=s.TC[i];rr(c,x+7,10,10,s.top-20,3);c.fill();
      txt(c,`${(me?"You":E.mp.name(s.seats[i])).slice(0,7)} ${t.al?t.sc:"💥"}`,x+w/2+6,s.top/2,12,t.al?P.ink:P.muted,800)});
    s.tr.forEach((t,i)=>{if(!t.al)return;const pv=s.prevB[i]||t.b,at=j=>{const b=t.b[j],p=pv[j]||pv[pv.length-1]||b;return [s.ox+(p[0]+(b[0]-p[0])*k)*cs+cs/2,s.oy+(p[1]+(b[1]-p[1])*k)*cs+cs/2]};
      c.strokeStyle=P.dark?"#6b5b4a":"#8c7a66";c.lineWidth=3;c.beginPath();for(let j=0;j<t.b.length;j++){const [x,y]=at(j);j?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
      for(let j=t.b.length-1;j>=1;j--){const [x,y]=at(j),w2=cs*.84;c.fillStyle="#2a2521";[-.28,.28].forEach(o=>{c.beginPath();c.arc(x+o*cs,y+w2*.42,cs*.1,0,7);c.fill()});
        c.fillStyle=s.TC[i];rr(c,x-w2/2,y-w2/2,w2,w2*.86,cs*.16);c.fill();c.fillStyle="rgba(255,255,255,.85)";rr(c,x-w2*.32,y-w2*.3,w2*.26,w2*.24,2);c.fill();rr(c,x+w2*.06,y-w2*.3,w2*.26,w2*.24,2);c.fill()}
      const [hx,hy]=at(0);c.fillStyle=s.TC[i];c.beginPath();c.arc(hx,hy,cs*.62,0,7);c.fill();emo(c,"🚂",hx,hy,cs*1.02,t.d[0]>0,t.d[1]?(t.d[1]>0?-Math.PI/2:Math.PI/2)*(t.d[0]>0?-1:1):0);
      if(i!==s.me)ghostTag(c,hx,hy-cs*.95,E.mp.name(s.seats[i]))});
    if(E.state==="play"&&s.tick<8&&s.me>=0){const t=s.tr[s.me],h=t.b[0];txtO(c,"👇 You",s.ox+h[0]*cs+cs/2,s.oy+h[1]*cs-cs*.9,13,"#fff","rgba(0,0,0,.55)",900)}
    if(!s.host&&performance.now()-s.lastIn>3000&&E.state==="play")txtO(c,`Waiting for ${E.mp.name(s.seats[0])}…`,W/2,H/2,16,"#fff","rgba(0,0,0,.55)",800)}});

// ---------------- Gift 2048 ----------------
const TWO={id:"2048",name:"Gift 2048",icon:"🎁",cat:"puzzle",col:["#b8262a","#e7675b"],tag:"Merge the presents",how:"Swipe to slide the presents. Two the same join into one bigger present.<br>Can you make 2048?",
  init(){const s=this;s.n=4;s.b=Array.from({length:4},()=>[0,0,0,0]);s.pop={};s.add();s.add();s.won=false;const m=Math.min(W,H)-24;s.size=m;s.ox=(W-m)/2;s.oy=(H-m)/2},
  add(){const s=this,e=[];s.b.forEach((r,y)=>r.forEach((v,x)=>{if(!v)e.push([x,y])}));if(!e.length)return;const [x,y]=pick(e);s.b[y][x]=GR()<.9?2:4;s.pop[x+","+y]=performance.now()},
  slide(row){const a=row.filter(v=>v),out=[];let gain=0;for(let i=0;i<a.length;i++){if(a[i]===a[i+1]){out.push(a[i]*2);gain+=a[i]*2;i++}else out.push(a[i])}while(out.length<4)out.push(0);return [out,gain]},
  move(d){const s=this,B=s.b;let moved=false,gain=0;const get=(i,j)=>d==="left"?[j,i]:d==="right"?[3-j,i]:d==="up"?[i,j]:[i,3-j];
    for(let i=0;i<4;i++){const line=[0,1,2,3].map(j=>{const [x,y]=get(i,j);return B[y][x]});const [nl,g]=s.slide(line);gain+=g;
      nl.forEach((v,j)=>{const [x,y]=get(i,j);if(B[y][x]!==v){moved=true;if(v>line[j]&&line.filter(z=>z).length)s.pop[x+","+y]=performance.now()}B[y][x]=v})}
    if(!moved)return;E.add(gain);sfx(gain>=64?"coin":gain?"pop":"swish");s.add();
    if(!s.won&&B.some(r=>r.some(v=>v>=2048))){s.won=true;s.msgT=2;E.confetti();sfx("win")}
    if(!s.canMove())E.over("No more moves")},
  canMove(){const B=this.b;for(let y=0;y<4;y++)for(let x=0;x<4;x++){if(!B[y][x])return true;if(x<3&&B[y][x]===B[y][x+1])return true;if(y<3&&B[y][x]===B[y+1][x])return true}return false},
  swipe(d){this.move(d)},key(k){if(DIRS[k])this.move(k)},
  update(dt){if(this.msgT>0)this.msgT-=dt},
  color(v){const L=[null,["#f3e3d0","#e5cfb4"],["#e9d3b0","#d9bb8f"],["#e2574c","#f0c24b"],["#2f8a58","#f6e7c1"],["#3b82c4","#f0c24b"],["#b06ad9","#fff2c2"],["#d4a72c","#c8302c"],["#c8302c","#fff"],["#1f6b45","#e2574c"],["#5c3f9e","#f0c24b"],["#e6b422","#c8302c"]];return L[Math.log2(v)]||["#2a2521","#f0c24b"]},
  ghost(){const s=this;return {b:s.b.flat().map(v=>v?Math.round(Math.log2(v)):0),m:Math.max(...s.b.flat())}},
  drawGhost(c,g,n,k){const s=this,sz=13,below=s.oy+s.size+8;ghostCard(c,k,n,4*sz+3*2,4*sz+3*2,(c,x,y)=>{(g.b||[]).forEach((e,i)=>{c.fillStyle=e?s.color(2**e)[0]:"rgba(255,255,255,.15)";rr(c,x+(i%4)*(sz+2),y+Math.floor(i/4)*(sz+2),sz,sz,3);c.fill()})},below+92<H?{x:6,y:below,dir:"right"}:{},g.dead)},
  draw(c){const s=this,m=s.size,g=m*.03,cell=(m-g*5)/4,now=performance.now();c.fillStyle=P.bg;c.fillRect(0,0,W,H);
    c.fillStyle=P.dark?"#3a332b":"#c9b89f";rr(c,s.ox,s.oy,m,m,14);c.fill();
    for(let y=0;y<4;y++)for(let x=0;x<4;x++){const X=s.ox+g+x*(cell+g),Y=s.oy+g+y*(cell+g),v=s.b[y][x];
      c.fillStyle=P.dark?"#4a4238":"#ddd0bd";rr(c,X,Y,cell,cell,10);c.fill();if(!v)continue;
      const t=s.pop[x+","+y]?clamp((now-s.pop[x+","+y])/170,0,1):1,k=t<1?.6+.4*t+Math.sin(t*Math.PI)*.12:1,[bg,rb]=s.color(v),big=v>=8;
      c.save();c.translate(X+cell/2,Y+cell/2);c.scale(k,k);const h=cell/2;
      c.fillStyle=bg;rr(c,-h,-h,cell,cell,10);c.fill();c.fillStyle="rgba(0,0,0,.12)";c.fillRect(-h,h-cell*.1,cell,cell*.1);
      if(big){c.fillStyle=rb;c.fillRect(-cell*.07,-h,cell*.14,cell);c.fillRect(-h,-cell*.07,cell,cell*.14);
        c.beginPath();c.ellipse(-cell*.12,-h+2,cell*.13,cell*.08,-.5,0,7);c.ellipse(cell*.12,-h+2,cell*.13,cell*.08,.5,0,7);c.fill()}
      const fs=Math.round(cell*(v<100?.4:v<1000?.33:.26));c.font=`900 ${fs}px ${FONT}`;const tw=c.measureText(String(v)).width;
      if(big){c.fillStyle="rgba(255,255,255,.92)";rr(c,-tw/2-cell*.08,-fs*.62,tw+cell*.16,fs*1.24,fs*.4);c.fill()}
      txt(c,String(v),0,1,fs,big?"#3a2a1c":"#7a6450",900);c.restore()}
    if(s.msgT>0)txtO(c,"2048! Keep going",W/2,s.oy-18,19,P.gold,"rgba(0,0,0,.35)",900)}};

// ---------------- Present Drop ----------------
const SH={I:[[0,0],[1,0],[2,0],[3,0]],O:[[0,0],[1,0],[0,1],[1,1]],T:[[0,0],[1,0],[2,0],[1,1]],S:[[1,0],[2,0],[0,1],[1,1]],Z:[[0,0],[1,0],[1,1],[2,1]],J:[[0,0],[0,1],[1,1],[2,1]],L:[[2,0],[0,1],[1,1],[2,1]]};
const DROP={id:"blocks",name:"Present Drop",icon:"🎀",cat:"puzzle",col:["#7a4bb8","#c48de6"],tag:"Clear the lines",how:"◀ ▶ move · ⟳ turn · ▼ down · ⤓ drop.<br>Or swipe left/right, tap to turn, swipe down to drop.<br>Fill a whole row to clear it.",
  controls:[["◀","left",1],["⟳","rotate"],["▶","right",1],["▼","down",1],["⤓","drop"]],
  init(){const s=this;s.C=10;s.R=20;s.cs=Math.floor(Math.min((W-90)/s.C,(H-16)/s.R));s.ox=Math.floor((W-s.cs*s.C-80)/2);s.oy=Math.floor((H-s.cs*s.R)/2);
    s.b=Array.from({length:s.R},()=>Array(s.C).fill(0));s.bag=[];s.next=s.draw1();s.spawn();s.t=0;s.lines=0;s.level=1;s.lock=0;s.flash=null},
  tint:{I:"#3bb3c3",O:"#e6b83a",T:"#9b6bd1",S:"#4caf50",Z:"#e0534a",J:"#3b78d1",L:"#ea8a3a"},
  draw1(){if(!this.bag.length)this.bag=shuffle(Object.keys(SH));return this.bag.pop()},
  spawn(){const s=this,k=s.next;s.next=s.draw1();s.p={k,cells:SH[k].map(c=>[...c]),x:3,y:0};if(s.hit(s.p.cells,s.p.x,s.p.y))E.over("The presents reached the top")},
  hit(cells,x,y){const s=this;return cells.some(([cx,cy])=>{const X=cx+x,Y=cy+y;return X<0||X>=s.C||Y>=s.R||(Y>=0&&s.b[Y][X])})},
  rot(){const s=this,p=s.p;if(p.k==="O")return;const my=Math.max(...p.cells.map(c=>c[1]));
    const n=p.cells.map(([x,y])=>[my-y,x]);for(const k of[0,-1,1,-2,2]){if(!s.hit(n,p.x+k,p.y)){p.cells=n;p.x+=k;s.lock=0;sfx("tick");return}}},
  moveP(dx,dy){const s=this,p=s.p;if(!s.hit(p.cells,p.x+dx,p.y+dy)){p.x+=dx;p.y+=dy;if(dx)s.lock=0;return true}return false},
  place(){const s=this,p=s.p;p.cells.forEach(([cx,cy])=>{if(cy+p.y>=0)s.b[cy+p.y][cx+p.x]=p.k});
    const full=[];s.b.forEach((r,y)=>{if(r.every(v=>v))full.push(y)});
    if(full.length){full.forEach(y=>E.burst(s.ox+s.C*s.cs/2,s.oy+y*s.cs+s.cs/2,{n:16,k:"conf",v0:80,v1:260,up:40}));full.forEach(y=>{s.b.splice(y,1);s.b.unshift(Array(s.C).fill(0))});s.lines+=full.length;E.add([0,100,300,500,800][full.length]*s.level);s.level=1+Math.floor(s.lines/10);s.flash={n:full.length,t:.6};sfx(full.length>1?"win":"coin");if(full.length>2)E.shake(4)}
    else sfx("thud");s.spawn()},
  key(k){const s=this;if(k==="left")s.moveP(-1,0);else if(k==="right")s.moveP(1,0);else if(k==="down"){if(s.moveP(0,1))E.add(1)}else if(k==="rotate"||k==="up")s.rot();else if(k==="drop"||k==="action"){let n=0;while(s.moveP(0,1))n++;E.add(n*2);s.place()}},
  swipe(d){this.key(d==="down"?"drop":d==="up"?"rotate":d)},tap(){this.rot()},
  update(dt){const s=this;if(s.flash){s.flash.t-=dt;if(s.flash.t<=0)s.flash=null}s.t+=dt;const iv=Math.max(.08,.8-(s.level-1)*.07);
    if(s.t>=iv){s.t=0;if(!s.moveP(0,1)){s.lock+=iv;if(s.lock>=.4||iv<.3){s.lock=0;s.place()}}}},
  cell(c,x,y,k,a){const s=this,cs=s.cs;c.globalAlpha=a||1;c.fillStyle=s.tint[k];rr(c,x,y,cs-2,cs-2,Math.max(2,cs*.18));c.fill();
    if(!a){c.fillStyle="rgba(255,255,255,.6)";c.fillRect(x+cs/2-2.5,y,4,cs-2);c.fillRect(x,y+cs/2-2.5,cs-2,4);c.fillStyle="rgba(0,0,0,.12)";c.fillRect(x,y+cs-5,cs-2,3)}c.globalAlpha=1},
  ghostMs:250,ghost(){const s=this;return {r:s.b.map(row=>row.reduce((a,v,i)=>a|(v?1<<i:0),0)),l:s.lines}},
  drawGhost(c,g,n,k){const s=this,q=3,rx=s.ox+s.C*s.cs+8;ghostCard(c,k,n,s.C*q,s.R*q+12,(c,x,y)=>{c.fillStyle="rgba(255,255,255,.12)";c.fillRect(x,y,s.C*q,s.R*q);c.fillStyle="#c48de6";(g.r||[]).forEach((m,yy)=>{for(let xx=0;xx<s.C;xx++)if(m&1<<xx)c.fillRect(x+xx*q,y+yy*q,q-.5,q-.5)});ghTxt(c,`${g.l||0} lines`,x,y+s.R*q+7,10)},{x:rx,y:s.oy+172,dir:"down"},g.dead)},
  draw(c){const s=this,cs=s.cs;c.fillStyle=P.bg;c.fillRect(0,0,W,H);c.fillStyle=P.panel;rr(c,s.ox-4,s.oy-4,s.C*cs+6,s.R*cs+6,8);c.fill();
    for(let y=0;y<s.R;y++)for(let x=0;x<s.C;x++)if(s.b[y][x])s.cell(c,s.ox+x*cs,s.oy+y*cs,s.b[y][x]);
    if(s.p&&E.state!=="over"){let gy=s.p.y;while(!s.hit(s.p.cells,s.p.x,gy+1))gy++;s.p.cells.forEach(([cx,cy])=>{if(cy+gy>=0)s.cell(c,s.ox+(cx+s.p.x)*cs,s.oy+(cy+gy)*cs,s.p.k,.22)});
      s.p.cells.forEach(([cx,cy])=>{if(cy+s.p.y>=0)s.cell(c,s.ox+(cx+s.p.x)*cs,s.oy+(cy+s.p.y)*cs,s.p.k)})}
    const rx=s.ox+s.C*cs+14;txt(c,"Next",rx+32,s.oy+10,12,P.muted,600);const nc=SH[s.next],sc=Math.min(16,cs*.8);
    nc.forEach(([x,y])=>{c.fillStyle=s.tint[s.next];rr(c,rx+10+x*sc,s.oy+26+y*sc,sc-2,sc-2,3);c.fill()});
    txt(c,"Level",rx+32,s.oy+90,12,P.muted,600);txt(c,String(s.level),rx+32,s.oy+110,20,P.ink,800);txt(c,"Lines",rx+32,s.oy+142,12,P.muted,600);txt(c,String(s.lines),rx+32,s.oy+162,20,P.ink,800);
    if(s.flash)txtO(c,["","Nice!","Double!","Triple!","Super clear!"][s.flash.n],s.ox+s.C*cs/2,s.oy+s.R*cs*.4,24,P.gold,"rgba(0,0,0,.4)",900)}};

// ---------------- Snow Sweeper ----------------
const SWEEP={id:"sweep",name:"Snow Sweeper",icon:"⛄",cat:"puzzle",col:["#5a7ea6","#a9c7e4"],tag:"Find the snowmen",how:"Tap a square to clear it. The number says how many snowmen are next to it.<br>Hold a square (or switch to 🚩) to flag a snowman. Clear all the safe squares!",
  low:true,scoreName:"Time",fmt:v=>{v=Math.round(v);return Math.floor(v/60)+":"+String(v%60).padStart(2,"0")},
  controls:[["⛏ Dig","dig"],["🚩 Flag","flag"]],ctrlStarts:false,
  init(){const s=this;s.C=9;s.R=clamp(Math.floor(H/(W/9)),9,12);s.cs=Math.floor(Math.min(W/s.C,H/s.R));s.ox=Math.floor((W-s.cs*s.C)/2);s.oy=Math.floor((H-s.cs*s.R)/2);s.mines=Math.round(s.C*s.R*.15);
    s.g=Array.from({length:s.R},()=>Array.from({length:s.C},()=>({m:0,n:0,o:0,f:0,ot:0})));s.first=true;s.time=0;s.mode="dig";s.boom=null},
  isOn(k){return this.mode===k},
  key(k){if(k==="dig"||k==="flag")this.mode=k},
  at(x,y){const s=this,X=Math.floor((x-s.ox)/s.cs),Y=Math.floor((y-s.oy)/s.cs);return X>=0&&Y>=0&&X<s.C&&Y<s.R?[X,Y]:null},
  nb(x,y,f){for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<this.C&&Y<this.R)f(X,Y)}},
  lay(sx,sy){const s=this,cells=[];for(let y=0;y<s.R;y++)for(let x=0;x<s.C;x++)if(Math.abs(x-sx)>1||Math.abs(y-sy)>1)cells.push([x,y]);
    shuffle(cells).slice(0,s.mines).forEach(([x,y])=>s.g[y][x].m=1);for(let y=0;y<s.R;y++)for(let x=0;x<s.C;x++){let n=0;s.nb(x,y,(X,Y)=>n+=s.g[Y][X].m);s.g[y][x].n=n}},
  open(x,y){const s=this,q=[[x,y]],now=performance.now();let n=0;while(q.length){const [a,b]=q.pop(),c=s.g[b][a];if(c.o||c.f)continue;c.o=1;c.ot=now+Math.hypot(a-x,b-y)*25;n++;if(!c.n&&!c.m)s.nb(a,b,(X,Y)=>{if(!s.g[Y][X].o)q.push([X,Y])})}return n},
  flag(x,y){const c=this.g[y][x];if(!c.o){c.f=c.f?0:1;sfx("tick");if(navigator.vibrate)try{navigator.vibrate(15)}catch(e){}}},
  dig(x,y){const s=this,c=s.g[y][x];if(c.f)return;
    if(c.o&&c.n){let f=0;s.nb(x,y,(X,Y)=>f+=s.g[Y][X].f);if(f===c.n)s.nb(x,y,(X,Y)=>{if(!s.g[Y][X].o&&!s.g[Y][X].f)s.dig(X,Y)});return}
    if(s.first){s.first=false;s.lay(x,y)}if(c.m){c.o=1;s.boom=[x,y];s.g.forEach(r=>r.forEach(k=>{if(k.m)k.o=1}));sfx("boom");E.shake(8,.4);E.burst(s.ox+x*s.cs+s.cs/2,s.oy+y*s.cs+s.cs/2,{n:22,c:["#fff",P.snow2,"#ff9a6b"]});E.over("A snowman! ⛄");return}
    const n=s.open(x,y);sfx(n>5?"swish":"pop");if(s.g.every(r=>r.every(k=>k.o||k.m))){s.g.forEach(r=>r.forEach(k=>{if(k.m)k.f=1}));E.win("All clear! 🎉")}},
  tap(x,y){const a=this.at(x,y);if(!a)return;if(this.mode==="flag")this.flag(...a);else this.dig(...a)},
  hold(x,y){const a=this.at(x,y);if(a)this.flag(...a)},
  update(dt){if(!this.first){this.time+=dt;E.setScore(this.time)}},
  ghostMs:250,ghost(){const s=this;let o=0,t=0;const r=s.g.map(row=>row.reduce((a,c,i)=>{if(!c.m){t++;if(c.o)o++}return a|(c.o?1<<i:0)},0));return {r,p:t?Math.round(o/t*100):0,b:s.boom?1:0}},
  drawGhost(c,g,n,k){const s=this,q=4,below=s.oy+s.R*s.cs+6,lbl=g.b?"💥 boom":`${g.p}% clear`;
    if(below+s.R*q+40<H)ghostCard(c,k,n,Math.max(s.C*q,56),s.R*q+12,(c,x,y)=>{c.fillStyle="rgba(255,255,255,.25)";c.fillRect(x,y,s.C*q,s.R*q);c.fillStyle=g.b?"#e2574c":"#9fd3ff";(g.r||[]).forEach((m,yy)=>{for(let xx=0;xx<s.C;xx++)if(m&1<<xx)c.fillRect(x+xx*q,y+yy*q,q-.5,q-.5)});ghTxt(c,lbl,x,y+s.R*q+7,10)},{x:6,y:below,dir:"right"},g.dead);
    else ghostCard(c,k,n,64,10,(c,x,y)=>{ghBar(c,x,y+1,64,g.p/100,g.b?"#e2574c":"#9fd3ff")},s.oy>40?{x:6,y:4,dir:"right"}:{x:6,y:H-34,dir:"right"},g.dead)},

  draw(c){const s=this,cs=s.cs,now=performance.now(),NC=["","#3b78d1","#2f8a58","#c8443a","#6b46c1","#8b3a2a","#2a8a8a","#333","#777"];c.fillStyle=P.bg;c.fillRect(0,0,W,H);
    for(let y=0;y<s.R;y++)for(let x=0;x<s.C;x++){const k=s.g[y][x],X=s.ox+x*cs,Y=s.oy+y*cs,shown=k.o&&now>=k.ot;
      if(shown){c.fillStyle=k.m?(s.boom&&s.boom[0]===x&&s.boom[1]===y?P.red:P.panel):P.panel;rr(c,X+1,Y+1,cs-2,cs-2,4);c.fill();
        if(k.m)emo(c,"⛄",X+cs/2,Y+cs/2,cs*.7);else if(k.n)txt(c,String(k.n),X+cs/2,Y+cs/2+1,Math.round(cs*.5),P.dark&&k.n<3?"#9cc7f0":NC[k.n],800)}
      else{c.fillStyle=P.dark?"#3d6a8f":"#bcd8ee";rr(c,X+1,Y+1,cs-2,cs-2,5);c.fill();c.fillStyle="rgba(255,255,255,.5)";rr(c,X+3,Y+3,cs-6,cs*.28,3);c.fill();if(k.f)emo(c,"🚩",X+cs/2,Y+cs/2,cs*.6)}}
    const fl=s.g.flat().filter(k=>k.f).length;txt(c,`⛄ ${s.mines-fl} left`,W/2,Math.max(10,s.oy-12),13,P.muted,600)}};

// ---------------- Trip Pairs ----------------
const MEM={id:"memory",name:"Trip Pairs",icon:"🃏",cat:"brain",col:["#2f8a58","#7cc79a"],tag:"Find the pairs",how:"Tap two cards to turn them over. Find all the matching pairs in as few turns as you can.<br><b>🌐 Online (2–4 players):</b> take turns on your own phones. Find a pair and you go again. Most pairs wins!",
  low:true,scoreName:"Turns",mpScoreName:"Pairs",mpTurn:true,mpMax:4,mpTag:"2–4 players, take turns",
  init(){const s=this,set=["🗼","🥨","🍺","🏰","🎄","🎅","🦌","❄️","🎁","🍪"];s.cols=4;s.rows=5;const cards=shuffle(set.concat(set)).map(e=>({e,up:0,done:0,flip:0,pulse:0}));s.cards=cards;s.open=[];s.lock=0;
    s.on=!!E.mp;const top=s.on?54:0;
    const gap=8,cw=Math.floor((W-gap*(s.cols+1))/s.cols),ch=Math.floor((H-top-gap*(s.rows+1))/s.rows);s.cw=Math.min(cw,ch*.8);s.ch=Math.min(ch,s.cw*1.3);s.gap=gap;
    s.ox=(W-(s.cw*s.cols+gap*(s.cols-1)))/2;s.oy=top+(H-top-(s.ch*s.rows+gap*(s.rows-1)))/2;
    if(s.on){const mp=E.mp;s.seats=mp.seats.slice();s.turn=0;s.pairs=s.seats.map(()=>0);s.done=0;s.q=[];s.qT=0;s.next=null;s.skipAt=0}},
  // ---- online: moves are card numbers, sent through the room; "s" skips someone who left ----
  onRoom(room){const s=this;if(!s.on)return;const m=String(room.m||""),all=m?m.split(","):[];if(all.length>s.done+s.q.length)s.q.push(...all.slice(s.done+s.q.length))},
  myTurn(){const s=this;return s.on&&s.seats[s.turn]===E.mp.me},
  who(i){const s=this,id=s.seats[i];return id===E.mp.me?"You":E.mp.name(id)},
  pick(i,mine){const s=this,k=s.cards[i];if(!k||k.up||k.done)return false;k.up=1;s.open.push(k);sfx("tick");
    if(s.open.length===2){const [a,b]=s.open;if(a.e===b.e){a.done=b.done=1;a.pulse=b.pulse=1;s.open=[];s.pairs[s.turn]++;if(s.myTurn())E.setScore(s.pairs[s.turn]);sfx(s.myTurn()?"coin":"ding");const cx=s.ox+(i%s.cols)*(s.cw+s.gap),cy=s.oy+Math.floor(i/s.cols)*(s.ch+s.gap);E.burst(cx+s.cw/2,cy+s.ch/2,{n:10,k:"star",v0:40,v1:150,r0:2,r1:3.5});
        if(s.cards.every(c=>c.done))setTimeout(()=>s.end(),600)}else{s.lock=1.1;s.next=(s.turn+1)%s.seats.length}}return true},
  end(){const s=this;if(E.state!=="play")return;const mx=Math.max(...s.pairs),top=s.pairs.map((v,i)=>v===mx?i:-1).filter(i=>i>=0),meI=s.seats.indexOf(E.mp.me),sub=s.seats.map((id,i)=>`${esc(s.who(i))} ${s.pairs[i]}`).join(" · ");
    E.won=top.length===1&&top[0]===meI;E.over(top.length>1?"It’s a tie! 🤝":E.won?"You win! 🎉":`${esc(s.who(top[0]))} wins!`,`Pairs: ${sub}`)},
  netUpdate(dt){const s=this;if(s.lock>0)return;if(s.next!=null){s.open.forEach(k=>k.up=0);s.open=[];s.turn=s.next;s.next=null}
    if(s.q.length){s.qT-=dt;if(s.qT>0)return;const mv=s.q.shift();s.done++;if(mv==="s"){s.open.forEach(k=>k.up=0);s.open=[];s.turn=(s.turn+1)%s.seats.length}else s.pick(+mv,false);s.qT=.45;return}
    // whoever is next after a player who has left can skip them
    const room=MP&&MP.room,id=s.seats[s.turn],gone=room&&(!room.p||!room.p[id]||!fresh(room.p[id]));
    if(gone&&s.seats[(s.turn+1)%s.seats.length]===E.mp.me&&performance.now()-s.skipAt>4000&&!s.open.length){s.skipAt=performance.now();s.send("s")}},
  send(mv){const s=this,m=(MP&&MP.room&&mpView(MP.room).m)||"",all=m?m.split(","):[];all.length=s.done;E.mpSend({m:all.concat([mv]).join(",")})},
  tap(x,y){const s=this;if(s.on){if(!s.myTurn()||s.lock>0||s.q.length||s.next!=null||E.state!=="play")return}else if(s.lock>0)return;for(let i=0;i<s.cards.length;i++){const cx=s.ox+(i%s.cols)*(s.cw+s.gap),cy=s.oy+Math.floor(i/s.cols)*(s.ch+s.gap),k=s.cards[i];
      if(x>=cx&&x<=cx+s.cw&&y>=cy&&y<=cy+s.ch){if(k.up||k.done)return;if(s.on){s.send(String(i));s.done++;s.pick(i,true);return}k.up=1;s.open.push(k);sfx("tick");
        if(s.open.length===2){E.add(1);const [a,b]=s.open;if(a.e===b.e){a.done=b.done=1;a.pulse=b.pulse=1;s.open=[];sfx("coin");E.burst(cx+s.cw/2,cy+s.ch/2,{n:10,k:"star",v0:40,v1:150,r0:2,r1:3.5});if(s.cards.every(c=>c.done))setTimeout(()=>E.win("All pairs found! 🎉"),450)}else s.lock=.85}return}}},
  update(dt){const s=this;if(s.on){if(s.lock>0)s.lock-=dt;s.netUpdate(dt)}else if(s.lock>0){s.lock-=dt;if(s.lock<=0){s.open.forEach(k=>k.up=0);s.open=[]}}for(const k of s.cards){const t=k.up||k.done?1:0;k.flip+=(t-k.flip)*Math.min(1,dt*14);if(k.pulse>0)k.pulse-=dt*2}},
  draw(c){const s=this;c.fillStyle=P.bg;c.fillRect(0,0,W,H);
    if(s.on){const n=s.seats.length,w=(W-16)/n;s.seats.forEach((id,i)=>{const x=8+i*w,on=i===s.turn&&E.state==="play";c.fillStyle=on?(P.dark?"#2f4a37":"#e3f1e6"):P.panel;rr(c,x+2,6,w-4,40,10);c.fill();if(on){c.strokeStyle=P.green;c.lineWidth=2;rr(c,x+3,7,w-6,38,9);c.stroke()}
      txt(c,(on?"👉 ":"")+s.who(i).slice(0,9),x+w/2,19,12,P.ink,on?900:700);txt(c,`${s.pairs[i]} pair${s.pairs[i]===1?"":"s"}`,x+w/2,35,11,P.muted||"#888",700)})}
    s.cards.forEach((k,i)=>{const x=s.ox+(i%s.cols)*(s.cw+s.gap),y=s.oy+Math.floor(i/s.cols)*(s.ch+s.gap),f=k.flip,sx=Math.abs(Math.cos(f*Math.PI)),pz=1+Math.max(0,k.pulse)*.08;
      c.save();c.translate(x+s.cw/2,y+s.ch/2);c.scale(Math.max(.02,sx)*pz,pz);const w=s.cw,h=s.ch;
      if(f<.5){const g=c.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,"#d0312d");g.addColorStop(1,"#9e1f1f");c.fillStyle=g;rr(c,-w/2,-h/2,w,h,10);c.fill();
        c.strokeStyle="rgba(240,194,75,.9)";c.lineWidth=1.5;rr(c,-w/2+5,-h/2+5,w-10,h-10,7);c.stroke();
        c.strokeStyle="rgba(255,255,255,.85)";c.lineWidth=1.6;c.lineCap="round";const r=Math.min(w,h)*.22;c.beginPath();for(let a=0;a<6;a++){const an=a*Math.PI/3,ex=Math.cos(an)*r,ey=Math.sin(an)*r;c.moveTo(0,0);c.lineTo(ex,ey);c.moveTo(ex*.6+Math.cos(an+.6)*r*.25,ey*.6+Math.sin(an+.6)*r*.25);c.lineTo(ex*.6,ey*.6);c.lineTo(ex*.6+Math.cos(an-.6)*r*.25,ey*.6+Math.sin(an-.6)*r*.25)}c.stroke()}
      else{c.fillStyle=k.done?(P.dark?"#2f4a37":"#e3f1e6"):(P.dark?"#2c2620":"#fffaf2");rr(c,-w/2,-h/2,w,h,10);c.fill();c.strokeStyle=k.done?P.green:P.line;c.lineWidth=2;rr(c,-w/2+1,-h/2+1,w-2,h-2,9);c.stroke();emo(c,k.e,0,0,Math.min(w,h)*.55)}c.restore()})}};

// ---------------- Gingerbread Tower ----------------
const STACK={id:"stack",name:"Gingerbread Tower",icon:"🏠",cat:"puzzle",col:["#a8662e","#e8b27a"],tag:"Build it high",how:"Tap to drop the moving gingerbread. Only the part on top of the tower stays.<br>Drop it perfectly to keep it wide!",scoreName:"Height",
  init(){const s=this;s.bh=clamp(H*.05,18,30);s.base={x:W*.2,w:W*.6};s.tower=[{x:W*.2,w:W*.6,hue:ri(0,360)}];s.cam=0;s.camT=0;s.bits=[];s.perfect=0;s.newBlock();s.msg="";s.msgT=0;s.flakes=Array.from({length:30},()=>({x:rnd(0,W),y:rnd(0,H),r:rnd(1,2.5),v:rnd(10,30)}))},
  newBlock(){const s=this,t=s.tower[s.tower.length-1],dir=s.tower.length%2?1:-1;s.mov={x:dir>0?-t.w:W,w:t.w,dir,speed:clamp(W*.55,170,320)*(1+s.tower.length*.025),hue:(t.hue+14)%360}},
  press(){const s=this,m=s.mov,t=s.tower[s.tower.length-1],l=Math.max(m.x,t.x),r=Math.min(m.x+m.w,t.x+t.w),ov=r-l,base=H-40,Yp=base-(s.tower.length+1-s.cam)*s.bh;
    if(ov<=0){s.bits.push({x:m.x,w:m.w,y:s.tower.length,vy:0,hue:m.hue});sfx("bad");E.shake(5);E.over("It fell off! 🏗️");return}
    if(Math.abs(m.x-t.x)<5){s.perfect++;let w=t.w;if(s.perfect>=3)w=Math.min(W*.75,w+8);s.tower.push({x:t.x-(w-t.w)/2,w,hue:m.hue});s.msg=s.perfect>1?"Perfect ×"+s.perfect:"Perfect!";s.msgT=.9;sfx("ding");E.burst(t.x+t.w/2,Yp+s.bh/2,{n:14,k:"star",c:[P.gold,"#fff"],v0:60,v1:200,r0:2,r1:4});if(navigator.vibrate)try{navigator.vibrate(20)}catch(e){}}
    else{s.perfect=0;s.tower.push({x:l,w:ov,hue:m.hue});if(m.x<l)s.bits.push({x:m.x,w:l-m.x,y:s.tower.length-1,vy:0,hue:m.hue});if(m.x+m.w>r)s.bits.push({x:r,w:m.x+m.w-r,y:s.tower.length-1,vy:0,hue:m.hue});sfx("thud")}
    E.add(1);s.newBlock()},
  update(dt){const s=this,m=s.mov;m.x+=m.dir*m.speed*dt;if(m.x+m.w>W+m.w*.2&&m.dir>0)m.dir=-1;if(m.x<-m.w*.2&&m.dir<0)m.dir=1;
    s.camT=Math.max(0,s.tower.length-Math.floor(H*.5/s.bh));s.cam+=(s.camT-s.cam)*Math.min(1,dt*6);
    for(const b of s.bits){b.vy+=dt*25;b.y-=b.vy*dt}s.bits=s.bits.filter(b=>b.y>s.cam-20);if(s.msgT>0)s.msgT-=dt;
    for(const f of s.flakes){f.y+=f.v*dt;if(f.y>H)f.y=-4}},
  ghost(){const s=this,t=s.tower[s.tower.length-1];return {h:s.tower.length,x:r3(t.x/W),w:r3(t.w/W)}},
  drawGhost(c,g,n,k){const s=this,bh=s.bh,base=H-40,Y=base-(g.h-s.cam)*bh,x=g.x*W,w=g.w*W;
    if(Y<-bh){ghostTag(c,W-50,14+k*22,`${n} ${g.h-1}`,"▲ ");return}if(Y>H){ghostTag(c,W-50,H-14-k*22,`${n} ${g.h-1}`,"▼ ");return}
    c.save();c.setLineDash([5,4]);c.strokeStyle="#fff";c.lineWidth=2;c.globalAlpha=Math.max(c.globalAlpha,.7);c.strokeRect(x,Y,w,bh);c.fillStyle="rgba(255,255,255,.25)";c.fillRect(x,Y,w,bh);c.restore();ghostTag(c,x+w/2,Y-10,`${n} ${g.h-1}`)},
  draw(c){const s=this,bh=s.bh,base=H-40,Y=i=>base-(i+1-s.cam)*bh;sky(c,W,H);
    c.fillStyle="rgba(255,255,255,.75)";for(const f of s.flakes){c.beginPath();c.arc(f.x,f.y,f.r,0,7);c.fill()}
    const blk=(x,w,i,h)=>{const L=(P.dark?36:46)+(h%3)*4;c.fillStyle=`hsl(${24+(h%12)},52%,${L}%)`;rr(c,x,Y(i),w,bh-1,3);c.fill();c.fillStyle=`hsl(24,50%,${L-10}%)`;c.fillRect(x+2,Y(i)+bh-6,w-4,4);
      c.strokeStyle="rgba(255,255,255,.9)";c.lineWidth=2;c.beginPath();for(let k=x+4;k<x+w-4;k+=8){c.moveTo(k,Y(i)+4);c.quadraticCurveTo(k+2,Y(i)+8,k+4,Y(i)+4)}c.stroke();
      if(w>18&&i%2===0){c.fillStyle=i%4===0?P.red:P.green;c.beginPath();c.arc(x+w/2,Y(i)+bh*.55,Math.min(3.5,bh*.15),0,7);c.fill()}};
    c.fillStyle=P.snow;c.fillRect(0,base-(0-s.cam)*bh,W,H);
    s.tower.forEach((t,i)=>blk(t.x,t.w,i,t.hue));for(const b of s.bits)blk(b.x,b.w,b.y,b.hue);
    if(E.state!=="over")blk(s.mov.x,s.mov.w,s.tower.length,s.mov.hue);
    if(s.msgT>0)txtO(c,s.msg,W/2,Y(s.tower.length+2),21,P.gold,"rgba(0,0,0,.4)",900)}};
// ---------------- Ice Breaker (power-ups, combos, shaped levels) ----------------
// level maps, 9 wide:  i ice · I thick ice · B very thick ice · g frozen present (drops a power-up) · x firecracker (blows up its neighbours) · # stone (can't break)
const IB_LV=[["Snowfall",["iiiiiiiii","igiiiiigi","iiiIIIiii","iiiiiiiii","IiiigiiiI"]],
  ["Christmas Tree",["....g....","...iIi...","..iigii..",".iIiiiIi.","..ixixi..",".iiIgIii.","iiiiiiiii","....#...."]],
  ["Snowman",["...III...","..IgiiI..","...III...","..iiiii..",".iixixii.",".iiiiiii.","..iiigi.."]],
  ["Christmas Star",["....g....","...iii...","IiiIxIiiI",".iiiiiii.","..iigii..",".iix.xii.","ii.....ii"]],
  ["Present Pile",["#ggg#ggg#","IIIIIIIII","iixiiixii","BiiBgBiiB","iiiiiiiii"]],
  ["Candy Cane",["..IIIII..",".II...iI.",".I....gi.","......iI.",".....xI..","....II...","...Ii....","..gI.....","..II....."]],
  ["Northern Lights",["i.i.i.i.i",".I.I.I.I.","g.x.g.x.g",".B.B.B.B.","i.i.i.i.i","#i#i#i#i#"]]];
const IB_PW={multi:["❄️","Three snowballs!"],fire:["🔥","Fireball!"],wide:["↔️","Big sled!"],laser:["🍬","Candy cane shooters!"],slow:["⏳","Slow motion"],magnet:["🧲","Sticky sled"],life:["❤️","Extra life!"],coal:["⚫","Coal! Small sled"]};
const BRICK={id:"bricks",name:"Ice Breaker",icon:"🧊",cat:"action",col:["#3b82c4","#8fd0f0"],tag:"Smash the ice, catch power-ups",
  how:"Slide your finger to move Santa’s sled. Tap to launch the snowball.<br>Smash the ice! Frozen presents 🎁 drop power-ups: 🔥 fireball, ❄️ three balls, 🍬 candy cane shooters and more. Firecrackers 🧨 blow up everything next to them. Don’t catch the coal ⚫!",
  init(){const s=this;s.level=0;s.lives=3;s.t=0;s.flakes=Array.from({length:30},()=>({x:rnd(0,W),y:rnd(0,H),r:rnd(.7,2),v:rnd(8,22)}));s.setup()},
  setup(){const s=this,L=IB_LV[s.level%IB_LV.length],loop=Math.floor(s.level/IB_LV.length);s.lvName=L[0];s.banner=2.2;
    s.basePW=clamp(W*.24,72,118);s.pw=s.basePW;s.ph=12;s.px=W/2;s.py=H-44;s.r=clamp(W*.02,6.5,9.5);s.speed=clamp(H*.58,290,470)*(1+s.level*.06);
    s.balls=[];s.newBall();s.drops=[];s.shots=[];s.fx2=[];s.pw2={};s.combo=0;s.laserT=0;s.aimT=0;
    const cols=9,gw=W-14,bw=gw/cols,bh=clamp(H*.034,15,24),top=58;s.bw=bw;s.bh=bh;s.bricks=[];
    L[1].forEach((row,r)=>row.split("").forEach((ch,k)=>{if(ch===".")return;const hp=ch==="I"?2:ch==="B"?3:ch==="#"?99:1;s.bricks.push({x:7+k*bw+1.5,y:top+r*(bh+4),w:bw-3,h:bh,t:ch,hp:hp+(ch!=="#"&&loop?loop:0),max:hp+(ch!=="#"&&loop?loop:0),hit:0,seed:ri(0,999)})}))},
  newBall(){const s=this;s.balls.push({x:s.px,y:s.py-s.r-1,vx:0,vy:0,stuck:true,trail:[]})},
  drag(x){this.px=clamp(x,this.pw/2,W-this.pw/2)},
  tap(){this.launch()},
  launch(){const s=this;let any=false;s.balls.forEach(b=>{if(!b.stuck)return;any=true;b.stuck=false;const a=Math.sin(s.aimT*2.2)*.55;b.vx=Math.sin(a)*s.speed;b.vy=-Math.cos(a)*s.speed});if(any)sfx("swish")},
  key(k){const s=this;if(k==="left")s.px=clamp(s.px-W*.06,s.pw/2,W-s.pw/2);else if(k==="right")s.px=clamp(s.px+W*.06,s.pw/2,W-s.pw/2);else s.launch()},
  on(k){return (this.pw2[k]||0)>0},
  power(k){const s=this,info=IB_PW[k];if(s.t-(s.lastFT||-9)>1)s.ftN=0;s.lastFT=s.t;E.floatTxt(W/2,H*.55+(s.ftN++)*26,info[0]+" "+info[1],k==="coal"?P.red:P.gold,18);
    if(k==="coal"){sfx("bad");s.pw2.coal=8;s.pw2.wide=0;return}sfx("coin");
    if(k==="life"){s.lives=Math.min(5,s.lives+1);return}
    if(k==="multi"){const add=[];s.balls.filter(b=>!b.stuck).slice(0,3).forEach(b=>{const sp=Math.hypot(b.vx,b.vy)||s.speed;[-.45,.45].forEach(da=>{const a=Math.atan2(b.vx,-b.vy)+da;add.push({x:b.x,y:b.y,vx:Math.sin(a)*sp,vy:-Math.abs(Math.cos(a)*sp),stuck:false,trail:[]})})});
      if(!add.length)s.launch();s.balls.push(...add);return}
    if(k==="wide")s.pw2.coal=0;s.pw2[k]=k==="laser"?8:k==="fire"?8:k==="slow"?7:k==="magnet"?12:12},
  hitBrick(k,ball,fromShot){const s=this;if(k.t==="#"){sfx("thud");k.hit=.15;return false}
    k.hp--;k.hit=.15;if(k.hp>0){sfx("tick");E.add(2);return false}
    s.combo++;const pts=Math.round(10*(1+Math.min(s.combo,20)*.25));E.add(pts);tone(420+Math.min(s.combo,16)*55,.08,"triangle",.07);
    const cx=k.x+k.w/2,cy=k.y+k.h/2;E.burst(cx,cy,{n:10,k:"conf",c:k.t==="g"?["#e2574c","#f0c24b","#fff"]:["#dff3ff","#9fd3f0","#fff"],v0:60,v1:180,r0:2,r1:4,up:20});
    if(s.combo>=4&&s.combo%2===0)E.floatTxt(clamp(cx,55,W-55),cy,`Combo ×${s.combo}`,P.gold,15);
    if(k.t==="g"||(k.t!=="x"&&GR()<.06)){const ks=["multi","fire","wide","laser","slow","magnet","multi","fire","laser"];let p=pick(ks);if(GR()<.08)p="life";if(k.t!=="g"&&GR()<.35)p="coal";s.drops.push({x:cx,y:cy,k:p,vy:90})}
    if(k.t==="x"){sfx("boom");E.shake(7,.35);E.burst(cx,cy,{n:26,c:["#ff8a3d","#ffd27a","#e2574c","#fff"],v0:120,v1:320,r0:2,r1:5});s.fx2.push({x:cx,y:cy,t:0});
      s.bricks.forEach(o=>{if(o!==k&&o.hp>0&&o.t!=="#"&&Math.abs(o.x+o.w/2-cx)<s.bw*1.6&&Math.abs(o.y+o.h/2-cy)<(s.bh+4)*1.6){o.hp=1;s.hitBrick(o,null,true)}})}
    return true},
  update(dt){const s=this;s.t+=dt;s.aimT+=dt;if(s.banner>0)s.banner-=dt;for(const k in s.pw2)if(s.pw2[k]>0)s.pw2[k]-=dt;
    const tw=s.on("wide")?s.basePW*1.5:s.on("coal")?s.basePW*.62:s.basePW;s.pw+=(tw-s.pw)*Math.min(1,dt*8);s.px=clamp(s.px,s.pw/2,W-s.pw/2);
    for(const k of s.bricks)if(k.hit>0)k.hit-=dt;for(const f of s.flakes){f.y+=f.v*dt;if(f.y>H)f.y=-4}
    const slow=s.on("slow")?.6:1,ramp=1+Math.min(.35,s.t*.004);
    // candy cane shooters
    if(s.on("laser")){s.laserT-=dt;if(s.laserT<=0){s.laserT=.32;s.shots.push({x:s.px-s.pw/2+6,y:s.py-6},{x:s.px+s.pw/2-6,y:s.py-6});tone(980,.05,"square",.03)}}
    for(const sh of s.shots){sh.y-=dt*560;for(const k of s.bricks){if(k.hp>0&&sh.x>k.x&&sh.x<k.x+k.w&&sh.y<k.y+k.h&&sh.y>k.y){s.hitBrick(k,null,true);sh.dead=1;break}}}s.shots=s.shots.filter(x=>!x.dead&&x.y>30);
    // balls
    for(const b of s.balls){if(b.stuck){b.x=s.px+(b.off||0);b.y=s.py-s.r-1;continue}
      b.trail.push([b.x,b.y]);if(b.trail.length>9)b.trail.shift();
      const sp=Math.hypot(b.vx,b.vy),want=s.speed*ramp*slow;if(sp>0){b.vx*=want/sp;b.vy*=want/sp}
      const steps=Math.ceil(want*dt/(s.r*.7));for(let i=0;i<steps;i++){b.x+=b.vx*dt/steps;b.y+=b.vy*dt/steps;
        if(b.x<s.r){b.x=s.r;b.vx=Math.abs(b.vx)}if(b.x>W-s.r){b.x=W-s.r;b.vx=-Math.abs(b.vx)}if(b.y<s.r+30){b.y=s.r+30;b.vy=Math.abs(b.vy)}
        if(b.vy>0&&b.y+s.r>=s.py&&b.y<s.py+s.ph&&Math.abs(b.x-s.px)<s.pw/2+s.r){const off=(b.x-s.px)/(s.pw/2),a=clamp(off,-1,1)*1.05;b.vx=Math.sin(a)*want;b.vy=-Math.abs(Math.cos(a)*want);b.y=s.py-s.r;s.combo=0;sfx("thud");
          if(s.on("magnet")){b.stuck=true;b.off=b.x-s.px}}
        for(const k of s.bricks){if(k.hp<=0)continue;if(b.x+s.r>k.x&&b.x-s.r<k.x+k.w&&b.y+s.r>k.y&&b.y-s.r<k.y+k.h){
          const broke=s.hitBrick(k,b),fire=s.on("fire")&&k.t!=="#";if(fire&&(broke||k.hp>0)){if(k.hp>0){k.hp=1;s.hitBrick(k,b)}continue}
          const ox=Math.min(b.x+s.r-k.x,k.x+k.w-(b.x-s.r)),oy=Math.min(b.y+s.r-k.y,k.y+k.h-(b.y-s.r));if(ox<oy){b.vx=-b.vx;b.x+=b.vx>0?ox:-ox}else{b.vy=-b.vy;b.y+=b.vy>0?oy:-oy}
          if(Math.abs(b.vy)<want*.25){b.vy=(b.vy<0?-1:1)*want*.3}break}}}
      if(b.y>H+s.r)b.dead=1}
    s.balls=s.balls.filter(b=>!b.dead);
    if(!s.balls.length){s.lives--;s.combo=0;sfx("bad");E.shake(5);s.pw2={};if(s.lives<=0){E.over("Out of snowballs!",`You reached level ${s.level+1}: ${s.lvName}`);return}s.newBall()}
    // power-ups falling
    for(const d of s.drops){d.vy+=dt*60;d.y+=d.vy*dt;if(d.y>s.py-10&&d.y<s.py+s.ph+10&&Math.abs(d.x-s.px)<s.pw/2+12){d.dead=1;s.power(d.k)}if(d.y>H+20)d.dead=1}s.drops=s.drops.filter(d=>!d.dead);
    for(const f of s.fx2)f.t+=dt;s.fx2=s.fx2.filter(f=>f.t<.4);
    if(s.bricks.every(k=>k.hp<=0||k.t==="#")){E.add(150+s.lives*50);sfx("win");E.confetti();s.level++;s.setup()}},
  brickDraw(c,k){const dark=P.dark,x=k.x,y=k.y,w=k.w,h=k.h,sh=k.hit>0?2:0;c.save();if(sh)c.translate(rnd(-1,1),rnd(-1,1));
    if(k.t==="#"){c.fillStyle=dark?"#5b6470":"#8d97a3";rr(c,x,y,w,h,4);c.fill();c.fillStyle="rgba(255,255,255,.18)";c.fillRect(x+3,y+3,w*.4,3);c.fillStyle="rgba(0,0,0,.15)";c.beginPath();c.arc(x+w*.7,y+h*.6,h*.18,0,7);c.fill();c.fillStyle=P.snow;rr(c,x+1,y-2,w-2,5,2);c.fill()}
    else if(k.t==="g"){c.fillStyle="#d0312d";rr(c,x,y,w,h,4);c.fill();c.fillStyle="#f0c24b";c.fillRect(x+w/2-3,y,6,h);c.fillRect(x,y+h/2-2.5,w,5);c.fillStyle="rgba(200,235,255,.35)";rr(c,x,y,w,h,4);c.fill();c.strokeStyle="rgba(255,255,255,.7)";c.lineWidth=1.2;rr(c,x+.5,y+.5,w-1,h-1,4);c.stroke()}
    else if(k.t==="x"){c.fillStyle="#b8262a";rr(c,x+w*.12,y+1,w*.76,h-2,5);c.fill();c.fillStyle="#f6e7c1";c.fillRect(x+w*.12,y+h*.35,w*.76,h*.3);c.strokeStyle="#5b4636";c.lineWidth=1.5;c.beginPath();c.moveTo(x+w/2,y+1);c.quadraticCurveTo(x+w/2+4,y-5,x+w/2+7,y-4);c.stroke();
      c.fillStyle=Math.sin(this.t*20+k.seed)>0?"#ffd27a":"#ff8a3d";c.beginPath();c.arc(x+w/2+7,y-4,2.5,0,7);c.fill()}
    else{const lv=k.max>=3?2:k.max>=2?1:0,cols=dark?[["#7cc4e0","#3f7ea8"],["#5b9cc4","#2c5f86"],["#4b7fb0","#22456b"]]:[["#d6f0fc","#8ccbea"],["#a9dcef","#5faad8"],["#86c0e6","#3f80b8"]],g=c.createLinearGradient(x,y,x,y+h);
      g.addColorStop(0,cols[lv][0]);g.addColorStop(1,cols[lv][1]);c.fillStyle=g;rr(c,x,y,w,h,5);c.fill();c.fillStyle="rgba(255,255,255,.55)";c.fillRect(x+4,y+3,w-8,2.5);
      c.fillStyle="rgba(255,255,255,.22)";c.beginPath();c.moveTo(x+w*.55,y+h);c.lineTo(x+w*.72,y+h*.25);c.lineTo(x+w*.8,y+h);c.fill();
      const dmg=k.max-k.hp;if(dmg>0){c.strokeStyle=dark?"rgba(255,255,255,.8)":"rgba(40,80,120,.75)";c.lineWidth=1.2;c.beginPath();c.moveTo(x+w*.25,y+2);c.lineTo(x+w*.38,y+h*.55);c.lineTo(x+w*.3,y+h-2);c.moveTo(x+w*.38,y+h*.55);c.lineTo(x+w*.58,y+h*.45);
        if(dmg>1){c.moveTo(x+w*.7,y+2);c.lineTo(x+w*.62,y+h*.5);c.lineTo(x+w*.78,y+h-2)}c.stroke()}}
    c.restore()},
  ghost(){const s=this;return {x:r3(s.px/W),w:r3(s.pw/W),b:s.balls.slice(0,3).map(b=>[r3(b.x/W),r3(b.y/H)]),l:s.level}},
  drawGhost(c,g,n){const s=this,x=g.x*W,w=g.w*W;c.fillStyle="#cfe9ff";rr(c,x-w/2,s.py,w,12,6);c.fill();(g.b||[]).forEach(([bx,by])=>{c.beginPath();c.arc(bx*W,by*H,s.r||7,0,7);c.fill()});ghostTag(c,x,s.py+26,g.l!==s.level?`${n} · level ${g.l+1}`:n)},
  draw(c){const s=this,dark=P.dark;const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,dark?"#06101e":"#14304f");g.addColorStop(1,dark?"#132a45":"#3b6a95");c.fillStyle=g;c.fillRect(0,0,W,H);
    aurora(c,W,H*.6,s.t,.55);c.fillStyle="rgba(255,255,255,.75)";for(const f of s.flakes){c.beginPath();c.arc(f.x,f.y,f.r,0,7);c.fill()}
    c.fillStyle="rgba(220,240,255,.12)";c.fillRect(0,s.py+s.ph+6,W,H);
    for(const k of s.bricks)if(k.hp>0)s.brickDraw(c,k);
    for(const f of s.fx2){c.fillStyle=`rgba(255,200,120,${.5*(1-f.t/.4)})`;c.beginPath();c.arc(f.x,f.y,s.bw*1.6*(f.t/.4+.3),0,7);c.fill()}
    // drops
    for(const d of s.drops){c.save();c.fillStyle=d.k==="coal"?"rgba(40,40,40,.85)":"rgba(255,255,255,.9)";c.shadowColor=d.k==="coal"?"#000":P.gold;c.shadowBlur=12;rr(c,d.x-15,d.y-11,30,22,11);c.fill();c.restore();emo(c,IB_PW[d.k][0],d.x,d.y,15)}
    // shots
    for(const sh of s.shots){c.fillStyle="#fff";c.fillRect(sh.x-2,sh.y-9,4,12);c.fillStyle="#e2574c";c.fillRect(sh.x-2,sh.y-7,4,3);c.fillRect(sh.x-2,sh.y-1,4,3)}
    // sled
    const px=s.px,py=s.py,pw=s.pw;c.fillStyle="#8b5a2b";rr(c,px-pw/2,py,pw,s.ph,6);c.fill();c.fillStyle="#d0312d";rr(c,px-pw/2+4,py+3,pw-8,4,2);c.fill();
    if(s.on("magnet")){c.fillStyle="rgba(160,120,255,.5)";rr(c,px-pw/2,py-3,pw,4,2);c.fill()}
    c.strokeStyle=P.gold;c.lineWidth=2.5;c.beginPath();c.moveTo(px-pw/2-4,py+s.ph+4);c.lineTo(px+pw/2,py+s.ph+4);c.quadraticCurveTo(px+pw/2+9,py+s.ph+4,px+pw/2+8,py+s.ph-6);c.stroke();
    if(s.on("laser"))[-1,1].forEach(d=>{const x=px+d*(pw/2-6);c.strokeStyle="#fff";c.lineWidth=4;c.beginPath();c.moveTo(x,py+2);c.lineTo(x,py-12);c.arc(x+d*4,py-12,4,Math.PI,d>0?0:Math.PI*2,d<0);c.stroke();c.strokeStyle="#e2574c";c.lineWidth=4;c.setLineDash([3,3]);c.beginPath();c.moveTo(x,py+2);c.lineTo(x,py-12);c.stroke();c.setLineDash([])});
    // aim line while the snowball waits
    const st=s.balls.find(b=>b.stuck);if(st&&E.state==="play"){const a=Math.sin(s.aimT*2.2)*.55;c.strokeStyle="rgba(255,255,255,.55)";c.setLineDash([3,6]);c.lineWidth=2;c.beginPath();c.moveTo(st.x,st.y);c.lineTo(st.x+Math.sin(a)*90,st.y-Math.cos(a)*90);c.stroke();c.setLineDash([])}
    // snowballs
    const fire=s.on("fire");for(const b of s.balls){b.trail.forEach(([x,y],i)=>{const k=i/b.trail.length;c.fillStyle=fire?`rgba(255,${120+k*100},60,${k*.5})`:`rgba(220,235,250,${k*.35})`;c.beginPath();c.arc(x,y,s.r*k*(fire?1.2:1),0,7);c.fill()});
      c.save();c.shadowColor=fire?"#ff7a2e":"rgba(255,255,255,.7)";c.shadowBlur=fire?16:8;c.fillStyle=fire?"#ffd27a":"#fff";c.beginPath();c.arc(b.x,b.y,s.r,0,7);c.fill();c.restore();
      if(!fire){c.fillStyle="#d9e6f0";c.beginPath();c.arc(b.x+s.r*.3,b.y+s.r*.25,s.r*.45,0,7);c.fill()}}
    // top bar: lives, level, active power-ups
    txt(c,"❤️".repeat(Math.max(0,s.lives)),10,16,13,"#fff",700,"left");txt(c,`Level ${s.level+1}`,W-10,16,13,"rgba(255,255,255,.8)",700,"right");
    let ix=W/2-40;for(const k of ["fire","multi","wide","laser","slow","magnet","coal"])if(s.on(k)){emo(c,IB_PW[k][0],ix,16,14);c.fillStyle="rgba(255,255,255,.7)";c.fillRect(ix-8,26,16*Math.min(1,s.pw2[k]/8),2);ix+=24}
    if(s.combo>=3)txtO(c,`×${s.combo}`,W-26,40,14,P.gold,"rgba(0,0,0,.4)",900);
    if(s.banner>0){c.globalAlpha=Math.min(1,s.banner*2);txtO(c,`Level ${s.level+1}`,W/2,H*.5,15,"#fff","rgba(0,0,0,.45)",800);txtO(c,s.lvName,W/2,H*.5+26,22,P.gold,"rgba(0,0,0,.45)",900);c.globalAlpha=1}
    else if(E.state==="play"&&st)txt(c,"Tap to launch",W/2,s.py-60,14,"rgba(255,255,255,.85)",700)}};
// word lists for Jingle Words (all offline). Answers are only Christmas or trip words; New Year words only on 31 Dec and 1 Jan
const JW_ALLOWED="aaliiaanisaaronaarusaasesabacaabackabacsabadaabaffabaftabamaabandabaseabashabaskabateabaveabaysabazeabbasabbedabberabbesabbeyabbieabbotabbysabdalabdatabeamabearabedsabeleabelsaberrabetsabeysabhalabhorabibsabideabidiabiedabierabiesabiloabimeabirsabitsabkarabledablenablerablesabletablowablysabmhoabnerabnetabodeabodyabohmaboilabomaaboonabordaborsabortaboutaboveaboxsabramabrasabrayabretabrimabrinabrusabsesabsisabsitabujaabunaaburaabuseabutaabutsabuzzabwababyedabyerabyesabymeabysmabyssacanaacapuacaraacariacateaccasaccoyaccraacedyacerbacersacharachedachenacherachesachorachysacidsacierackeeackerackeyacledacleraclesaclysacmedacmeracmesacmicacnedacneracnesacockacoinacoldacomaaconeacornacorsacrabacredacreracresacridacroaacronacruxacrylactasacthsactinactonactoractusacuanacuteacylsadactadadsadageadaisadamsadapaadaptadarsadatiadatsadaweadawnadawsadaysaddasaddaxaddedadderaddieaddleaddusaddysadeadadeemadeepadelaadenoadensadepsadeptadetsadfixadibsadieladieuadinsadionadiosaditsadjagadlaiadlayadletadmanadminadmisadmitadmixadnexadobeadoboadooradoptadoreadornadownadoxaadoxyadozeadpaoadradadripadropadrueadrysadultaduncadureaduskadustadviladytaadzedadzeradzesaedesaegisaegleaeonsaequiaericaerieaerosaerysaesesaesiraeviaafaceafaraafarsafearafersaffasaffixaffysafifiafireaflataflowafoamafoflafootaforeafoulafretafricafritafteragadeagagsagainagalsagamaagamiagamyagaosagapeagarsagaspagastagateagatyagausagaveagazeagazsagedsageedageerageesagenaagendagensagentagersaggeraggieaggriaggroaggryagguraghanaghasagibsagielagileagingagiosagismagistagitaaglasagletagleyaglowagnelagnesagnusagogeagogsagohoagoneagonsagonyagoodagoraagrahagralagrasagredagreeagreragresagriaagrinagromagsamaguasaguedagueraguesagueyagushagustaheadaheapahemsahetsaheysahighahindahintahirsahmedahmetaholdahomsahongahoysahsanahullahumsahuntahuraahushahwalaidedaideraidesaielsaigreailedailerailesailieailltaimakaimeeaimerainoiainosaintsainusaioliaionsairanairasairedairerairesairolairtsairysaisleaitchaiwanaixesaizleajajaajariajarsajavaajharajogsajourajugaakalaakaliakalsakansakasaakebiakeedakeerakeesakekiakeneakeysakhasakiasakimsakinsakkadakkasakneeaknowakovsakpekakrasakuleakundalackaladaalainalakialalaalamoalandalanialansalarmalarsalaryalatealawialbanalbasalbedalbeealberalbesalbinalbisalbumalbusalbynalcaealcasalcesalcoralcosaldayalderaldimaldolaldusaleakaleasaleckalecsaleedaleeraleesalefsaleftalemsalensalephalertaleutalewsalexsalfasalfetalfuralgaealgalalgasalgicalgidalginalgolalgoralgumalgysaliasalibialicealickalidaalidsalienalifealifsalignalikealimaalinealinsalishalisoalispalistalitealitsalivealixsalkesalkydalkylalkysallahallanallayalledallenallerallesalleyallieallisallodallooallotallowalloyallylallysalmahalmanalmasalmedalmehalmeralmesalmonalmryalmudalmugalnusalodsalodyaloedaloeraloesaloftalogyaloidaloinaloisalomaalonealongaloofalopsalosaalosealoudalowealowsalpaxalpenalphaalpiaalpidalsesalsosaltaralteralthoaltinaltosaltunalucoalulaalumsalurealursalutaalvahalvanalvaralvinalvusalwayalyasamaasamadiamagaamahsamainamalaamangamaniamapaamaraamarsamassamateamatiamazeambanambarambasambayamberambisambitambleambonambosambryamebaameedameenameeramelsameluamendameneamensamentamessamexsamharamiasamiceamicsamideamidoamidsamigoamilsamineaminiaminoaminsamirsamishamissamitaamitsamityamlasamlisammanammasammerammisammosammusamniaamnicamokeamoksamoleamongamorsamortamouramoveamoysamperamphiampleamplyampulampyxamrasamselamuckamulaamuseamuzeamvisamyloamylsamyssamzelanaboanaksanalsanamaanamsananaanansanasaanatsanaxsanaysanbasancedancerancesanchaancleanconancysandasandedanderandesandisandreandysanearaneleanendanentanetsanewsangelangerangieangioangkaangleangloangorangosangryangstangusanibaaniceanighanileanilsanimaanimeanimianionaniseanitaanitoanjananjouankeeankerankhsankleankouankusannalannamannasannatannedannerannesannetannexannieannoyannulannwnanoasanodeanoilanoleanolianomyanonaanonsanornanousansaransasanselanseransusantalantarantasantedanterantesanticantisantonantraantreantumantusanuraanuryanvilanzacaoifeaortaaoteaaotesaotusaoulsapaceapaidapairapamaaparaaparsapartapeakapersapertaperuaperyapexsaphidaphisaphraapianapiasapiinapiisapinaapingapiolapiosapishapismapiumapneaapodaapodeapodsapoopaportapoutappayappelappetappleapplyappuiaprilapronapsedapserapsesapsisapsusaptalaptlyaquasaquosarabaarabsarabyaracaaracearadoaradsarainarakearaksaramuararaararsaratiarauaarawaarawnarbasarborarcasarchearchiarchsarchyarcosardeaardebardorardriardusareadarealareanarearareasarecaaredsareedareekareelarefyarenaarendarengarentarerearestaretearetsarewsargalargasargelargidargilargolargonargosargotargueargusarhararhatarianariasaridsarielariesarilsarioiarionariotarisearistariteariusarjunarkabarlesarmedarmerarmetarmilarmorarmysarnasarnebarnedarneearnerarnesarnisarnotarnutaroararockaroidaromaaroonaropharosearowsarpenarraharrasarrauarrayarretarrhaarriearrisarrowarrysarsedarserarsesarsisarslearsonarsylartalartarartelarthaartieartlyartowartsyartysaruacaruisarukearuloarumsarupaaruruarusaarvalarvelarxesaryanaryasarylsarzanarzunasaksasaleasanaasaphasarhascanascapasciiascisasconascotascryascusasdicaseasasemsashasashenasherashesashetashirashurashysasianasideaskaraskeraskewaskipaskosaskrsaslopaslugasoakasokaasoksasopsasorsaspenasperaspicassaiassamassayassedasserassesassetassisassotassurastasastayastelasterastirastonastorastroastunasturasuraasuriaswayaswimasylaatakeatapsatarsataviataxyatebaatefsateloatensatharatiksatiltatimyationatipsatkasatlasatledatleeatleratlesatmanatmasatmidatmosatnahatokeatoleatollatomsatomyatoneatonyatopsatopyatouratriaatripatrysattalattarattasattedatterattesatticattidattleattryatuleatuneatwinatwosatypyaubedauberaubesaubinaucanaucasauchtaudadaudenaudioauditauetoaugedaugenaugeraugesaugetaughsaughtaugurauhesaulaeaulasauldsaulicaulnsauloiaulosaulusaumilaunedauneraunesauntsauntyauraeauralauraraurasauricaurinauriraurumaurylausesaususautedautemauterautesautosauxinavahiavailavaleavalsavantavarsavastavelsavenaavensaveraaversavertaveryavianavickavidsaviedavieraviesavileavineaviseavisoavoidavokeavowsawabiawaftawagsawaitawakeawaldawaltawaneawansawardawareawarnawashawatsawaveawaysawberaweedaweekaweelaweeraweesawestawetoawfulawfusawhetawhirawideawingawinkawinsawiwiawklyawnedawnerawnysawokeawolsaworkawrysaxalsaxedsaxelsaxialaxileaxilsaxineaxiomaxionaxiteaxledaxleraxlesaxmanaxoidaxonsayahsayeinayelpayensayinsayledayleraylesayletaylluaymedaymeraymesayondayontayousayrieayrysazhasazideazidoazineazochazofyazoicazoleazonsazoteazothazoxsazoxyaztecazureazurnazuryazymeazymsbaalsbaarsbabaibabasbabbybabedbabelbaberbabesbabisbaboobabuababulbabusbabysbacaobaccabacedbacerbacesbachebachsbacisbacksbaconbadanbadedbaderbadesbadgebadlybadonbaffsbaffybaftabaftsbagasbagdibagelbaggybagosbagrebaguebahaibahambahanbaharbahaybahesbahoebahoobahosbahtsbahurbahutbaicsbailsbainsbaiocbairnbaithbaitsbaizebajanbajaubajrabajribakalbakasbakedbakenbakerbakesbakiebaklibakusbalaibalakbalanbalaobalasbaldsbaldybaledbaleibalerbalesbalisbalksbalkyballiballsballybalmsbalmybaloobalorbalowbalsabaltibaltsbalusbalutbalzabanakbanalbanasbanatbanbabancabancobancsbandabandebandibandobandsbandybanedbanerbanesbanffbangabangebangsbanigbanisbanjobanksbankybannsbantsbantubantybanyabaradbarasbarbebarbsbardebardobardsbardybaredbarerbaresbarffbargebarghbariabaricbaridbariebarisbaritbarksbarkybarmsbarmybarnsbarnybaroibaronbarrabarrybarsebarthbartsbarusbaryebasalbasanbasedbaserbasesbashsbasicbasilbasinbasisbasksbasonbasosbassabassobastabastebastobastsbatadbatakbatanbatchbateabatedbatelbaterbatesbathebathsbatikbatisbatonbattabattsbattybatwabatzsbaubobauchbaudsbauksbaulkbaulsbaumebaunobaunsbaurebautabavinbawdsbawdybawlsbawnsbawrabayadbayalbayasbayedbayokbayoubayzebazarbazedbazerbazesbazoobeachbeadsbeadybeaksbeakybealabeallbealsbeamsbeamybeanobeansbeantbeanybeardbearmbearnbearsbeastbeatabeathbeatsbeausbeautbeauxbebarbebatbebaybebedbebogbebopbecapbecksbeckybecrybecutbedadbedaybededbedelbedenbederbedesbedewbedimbedinbedipbedogbedotbedubbedurbedyebeechbeefsbeefybeeksbeeldbeemsbeensbeersbeerybeestbeetebeethbeetsbeetybeevebefanbefitbefogbefopbegadbegarbegasbegatbegaybegembegetbeginbegobbegodbegosbegotbegumbegunbegutbehapbehenbehnsbeicebeidsbeigebeildbeingbeirabeisabejanbejasbejelbejigbekahbekkobelahbelambelarbelasbelaybelchbeldsbeleebelgabeliebelisbelksbellabellebellsbellybelowbeltsbelvebelysbemadbemanbemarbemasbematbembabemixbemolbemudbenabbenasbenchbendabendsbendybenedbenerbenesbenetbengsbenimbeninbenisbenjsbenjybennebennibennsbennybenosbenshbentsbentybenusbenzobeodebepatbepawbepenbepunberatberayberbebercyberedbererberesberetberghbergsbergyberisbermebermsbernebernsberobberoeberriberryberthbertsberylberyxbesanbesasbeseebesesbesetbesinbesitbesombesotbespybesrabessibessybestsbetagbetasbetedbetelbeterbetesbethsbetisbetonbetsobetsybettabettybevelbeverbevuebevysbewetbewigbewitbezelbezzibezzobgirlbhagabhalubhangbharabharsbhatsbhavabhilibhilsbhimabhoysbhutsbiabobibbebibbsbibiobibisbiblebicedbicerbicesbichobichybicksbidarbiddybidedbiderbidesbidetbidribieldbiensbiersbiferbiffsbifidbigambigasbiggsbighabightbiglybigotbihaibihambijasbijoubikedbikerbikesbikhsbikolbilbobilbybilchbiledbilerbilesbilgebilgybilicbilinbiliobilksbillabillsbillybilosbilshbimlibinalbindsbinedbinerbinesbingebingobingsbingybinhsbinisbinksbinnabinnybinosbintsbiodsbiomebionsbiosebiotabipedbipodbirchbirdsbirdybirisbirksbirlebirlsbirmabirnsbirnybironbirosbirrsbirsebirsybirthbirtsbisedbiserbisesbishsbisiebisksbisonbistibitchbitedbiterbitesbitisbitosbittsbittybiunebiwasbixasbixinbizedbizenbizerbizesbizetbizzsblabsblackbladebladsbladyblaedblaerblaesblaffblahsblainblairblakeblameblancblandblankblansblareblartblaseblashblastblateblatsblawsblaysblazeblazybleakblearbleasbleatblebsbleckbledsbleedbleepbleerbleesbleksblendblenkblentbleosblessblestbletsblewsblibeblickblimpblimyblindbliniblinkblinsblinyblipsblirtblissbliteblitzbliveblizzbloatblobsblockblocsblokeblondbloodbloombloopblorebloteblotsbloutblownblowsblowyblubsbluedbluerbluesbluetblueybluffblunkbluntblupsblurbblursblurtblushblypeboardboarsboastboatsbobacbobasbobbybobosbocalboccaboccebocedbocerbocesbochebocksbocoybodedbodenboderbodesbodgebodhibodlebodosbodysboersboeufboffoboffsboganbogasbogeyboggybogieboglebogosboguebogumbogusbogysboheabohorbohosboiarboidsboiisboikoboilsboilyboistbojosbokedbokerbokesbokombolagbolarbolasboldoboldsbolduboledbolerbolesboleybolisbolksbollsbollybolnsbolosbolsaboltiboltsboltybolusbolyebomasbombobombsbonboboncebondsbonedbonerbonesboneybongobongsbonisbonksbonnebonnybonusbonysbonzeboobsboobyboodhboodsboodyboofsbooksbookyboolsboolyboomsboomybooneboonkboonsboorsboortbooseboostboosyboothbootsbootyboozeboozyborakboralboranborasboraxbordsboredboreeborelborerboresborghborgsborhsboricborisbornebornsboronborosborshbortsbortybortzborweborylbosasboschboscsbosedboserbosesboshsbosksboskybosnsbosombosonbossybosunbotasbotchbotedboterbotesbothsbothybottsbouchboudsbougeboughbouksbouleboulsboultboundbounsbourdbourgbouribournboursbousebousyboutoboutsbouwsbovidbowedbowelbowerbowetbowgebowiebowksbowlabowlsbowlybownebowseboxedboxenboxerboxesboxtyboxysboyarboyauboyceboydsboyerboylaboynebozalbozasbozosbozzebrabsbracabracebrachbrackbractbradsbraedbraerbraesbragebragibragsbrahmbraidbrailbrainbraitbrakebrakybramabramebramsbrandbrankbransbrantbrashbrassbrastbratsbravabravebravobrawlbrawnbrawsbraxybraysbrazabrazebreadbreakbreambrebabreckbredebredibredsbreedbreekbreerbreesbreisbremebrensbrentbrerebrestbrethbretsbrettbrevabrevebrewsbreysbrianbriarbribebrickbridebridsbriedbriefbrierbriesbrigsbrikebrillbrimsbrinebringbrinkbrinsbrinybriskbrissbritebrithbritsbrittbrizabrizebrizzbroadbrobsbrochbrockbrodsbrogsbroidbroilbrokebrollbromabromebroncbrondbronkbronxbroodbrookbroolbroombroonbroosbrosebrosybrothbrotsbrownbrowsbrucebrughbruhsbruinbruitbrukebrulebrumebrunobrunsbruntbrushbruskbrutabrutebrutsbruzzbryanbrycebryumbualsbuatsbuazebubalbubasbubbybubedbuberbubesbubosbuccabuccobuchubuckobucksbuckybudasbuddhbuddybudgebudgybudhsbuffabuffobuffsbuffybufosbuganbuggybugisbuglebugrebuhlsbuhrsbuildbuiltbuistbukatbukhsbulakbulaubulbsbulbybulgebulgybulksbulkybullabullsbullybulsebultibultsbumbobumpsbumpybunasbuncebunchbuncobundabundsbundubundybungabungobungsbungybunkobunksbunnsbunnybuntsbuntybunyabuoysburanburaoburdsburedburelburerburesburetburghburgsburhsburinburisburkaburkeburlsburlyburnsburntburnyburosburpsburroburrsburrybursaburseburstburtsburutburysbusbybusesbushibushsbushybusksbuskybussubustobustsbusysbutchbuteabutedbuteobuterbutesbuticbutsubuttebuttsbuttybutylbutynbutyrbuxombuxusbuyerbuzesbuzzsbuzzybyardbyeedbyeerbyeesbyendbygosbylawbyninbyonsbyousbyredbyrerbyresbyronbysenbythsbywaycaabacaamacaamscabalcabancabascabbycabdacabercabincabiocablecabobcabotcacamcacancacaocacascachecackscacticacurcaddocaddycadedcadercadescadetcadewcadgecadgycadiecadiscadoscadrecaduacaduscadyscaecacafedcafercafescaffacaffscafhscafizcagedcagercagescageycaggycagitcagnscagotcahizcahotcahowcaidscainscairacairdcairncairocaitecajancajuncakedcakercakescakeycakyscalascalebcalfscalidcalifcalincaliscalixcalkscallacallecallicallocallscalmscalmycalorcalpecalpscalvecalxscalyxcamancamascambscamedcamelcameocamercamescamiscampacampecampocampscamuscanalcanascanchcandocandscandycanedcanelcanercanescanidcaniscankscannacannycanoecanoncansocantocantscantycanuncanyscaobacapaxcapedcapelcapercapescaphscaplecapoccaponcapotcappycapracapricapsacaputcaraccarascaratcarbocardocardscaredcarercarescaretcarexcarfscargacargocaribcaridcarkscarlocarlscaroacarobcarolcaromcaroscarpscarrscarrycarsecartecartscartycaruacarumcaruscarvecaryacarylcaryscasalcasascascocasedcaselcasercasescaseycashacashscaskscassecastecastscasuscatancatascatchcatedcatelcatercatescathacathycatsocatticattycauchcaudacaufscaukscauldcaulkcaulscaumacaumscaupocaupscausecavaecavalcavascavedcavelcavercavescaviacaviecavilcavincavuscavyscawkscawkycaxoncayoscazascazicccoyacdromcdwosceasecebidcebilceburcebuscecalcecilcecumcedarcededcedercedescedrecedryceibaceiboceileceilsceintceliacellacellocellsceltscensecentocentsceorlcepascepedcepercepescequiceralcerascerciceredcererceresceriacericcerincernsceroscertycerylcestscetedcetercetesceticcetidcetincetiscetuscetylceyxscgseschaaschabschacechackchacochacschadschafechaffchaftchagachainchairchaischaitchajachakachalkchalschamachampchamschanechangchankchantchaoschapechapschaptcharachardcharecharkcharmcharrcharschartcharychasechasmchastchatichatschauichaukchaunchauschawkchawlchawschayachayschazycheapchearcheatcheckcheedcheekcheepcheercheescheetchefscheirchekachekechekichelachelpchelychenachengchenscherachertchesechesschestchethchetschevechevychewschewychiamchianchiaschicachichchickchicochicschidechidschiefchienchihschildchilechilichillchilschimbchimechimpchimuchinachinechingchinkchinochinschintchiotchipschirkchirmchirochirpchirrchitachitschivechivychloechlorchoakchobschocachockchocochocschodechoelchoeschogachoilchoirchokechokycholacholdcholicholocholschompchoopchopachopschorachordchorechortchosechottchoupchouschoutchowkchowschoyachriachrischubschuckchudechudschuetchufachuffchugschujechumpchumschunkchunschurlchurmchurnchurrchusechutechutschyakchylechymecibolcicadcicercidercigarciguaciliacillscimarcimascimexcimiacinchcinctcindycinedcinelcinercinescionsciposcircacircecircsciriocirriciscocisedcisercisescistacistscitalcitedciteecitercitescituacityscivedcivercivescivetciviccivilcivvycixoscizarcizedcizercizesclackcladsclagsclaikclaimclakeclambclameclampclamsclangclankclansclapeclapsclaptclaraclareclarkclaroclartclaryclashclaspclassclatsclautclavaclaveclavyclawkclawsclayscleadcleamcleanclearcleatcleckcledscleedcleekcleercleesclefscleftclegsclemsclepeclepsclerkcleveclewsclickcliffcliftclimaclimbclimeclineclingclinkclintcliosclipscliptcliteclitsclivecloakcloamclockclodscloffclogscloitclokeclombclompcloneclongcloofcloomcloopclootclopsclosecloshcloteclothclotscloudclourcloutcloveclownclowscloysclubscluckcluedcluercluescluffclumpclumsclungclunkclydeclyerclypecnidacnsescoachcoactcoagscoaidcoakscoalscoalycoanscoaptcoarbcoastcoaticoatscoaxscoaxycobbycobiacoblecobracobuscocascoccicoccocockscockycoclecocoacocoscocuscodascodedcodercodescodexcodlecodolcodoncodoscoedscoffscoftscogoncoguecohencoholcohoscoifscoigncoilscoinscoinycoirscoitscoixscokedcokercokescokyscolancolascoldscoledcolercolescoletcoliccolincoliscolkscollacollscollycoloncolorcolpscoltscolyscolzacomalcomancomascombecombocombscombycomedcomercomescometcomfycomiccomidcommacomoxcompocomptcomusconalconchcondocondsconedconerconesconeycongacongecongocongsconiaconicconinconksconkyconnsconnyconorconoycontecontoconusconyscoobacooeecooercooeycoofscoojacookscookycoolscoolycoombcoomscoomycoonscoonycoopscooptcoorgcoostcootscopalcopascopedcopeicopencopercopescopiscoppscoppycopracoprscopsecopsycoptscopuscopyscoquecorahcoralcoramcorascorbecorbscorbycordscordycoredcoreecorercorescoreycorfscorgecorgicorincorkecorkscorkycormscornscornucornycoroacorolcorpscorsecortacorvecorylcoryscoseccosencosescosetcoseycoshscossecostacostscosyscotchcotedcotercotescothecothscothycotoscottacottecottycotyscouaccouchcoudecouedcouercouescoughcouldcoulscoumacounecountcoupecoupscourbcourscourtcouthcovedcovercovescovetcoveycovidcovincowalcowancowedcowercowlecowlscowrycowyscoxalcoxascoxescoxyscoyancoylycoyolcoyoscoypucozedcozencozercozescozyscrabscrackcraftcragscraiecraigcrailcraincrakecrampcramscranecrangcrankcranscrapecrapscrapycrarecrasecrashcrasscratecravecravocrawlcrawmcrawscraxscrayscrazecrazycreakcreamcreascreatcrecycredocreedcreekcreelcreemcreencreepcreercreescremecremscrenacrepecreptcrepycresscrestcretacretecreuxcrewscrexscribocribscrickcricscriedcriercrieycrigscrilecrimecrimpcrinecrinkcrinscrispcrisscrithcroakcroatcrocicrockcrocscroftcroiscromacromecromscronecronkcronycroodcrookcroolcrooncropscrorecrosacrosscroudcroupcroutcrowdcrowlcrowncrowscroyscrozecrucecruckcrudecrudscrudycruelcruetcrullcrumbcrumpcrumscrunkcruntcruorcrupscruracrusecrushcrustcruthcrutscruxscrwthcryalcryercryptctenecubancubascubbycubebcubedcubercubescubiccubiscubitcucascuckscuddycuecacuevacuffscuffycuficcuirscuishcujamcukedcukercukesculetculexcullacullscullyculmsculmyculpaculpecultscumalcumarcumaycumbucumiccumincumolcumpscumylcunancunascundscuntscunyecunzacuonscupaycupelcupidcuppacuppycuratcurbscurbycurchcurdscurdycuredcurercurescuriacuriecurincuriocurlscurlycurnscurrscurrycursacursecurstcurtscuruacurvecurvycuseccushscushycusiecuskscuspscussocutchcutedcutercutescutiecutincutiscuttycutupcuvyscuyascyanscyathcycadcycascyclecyclocydercykedcykercykescylixcymarcymascymbacymedcymercymescymrycyniccyonscyprecyrilcyruscystscytonczarsczechdabbadabbsdabbydabihdaceddacerdacesdachadacusdadapdadasdaddydadeddaderdadesdadosdadusdaersdaffsdaffydafladaftsdagandagdadaggadaggydagondagosdahesdaijodailsdailydainsdaintdairadairidairydaisydaivadakardakerdakirdalardaleadaleddalerdalesdalfsdalisdalksdalledallydalosdaltsdamandamardamasdameddamerdamesdamiadamiedammedamnsdamondampsdampydanaidanasdancedancydandadandidandsdandydaneddanerdanesdangsdanicdaniodanisdanksdanlidannydanskdantadaracdarafdaratdarbydarcidardsdareddarendarerdaresdargodargsdaricdariidarindarisdarksdarkydarnsdaroodarrsdarstdartsdaryldaseddaserdasesdashsdashydasisdasntdassydaswedasyadatasdatchdateddaterdatesdatildatumdaubedaubsdaubydaudsdauksdaunsdauntdauridaursdautsdauwsdaveddavendaverdavesdaviddavitdavysdawdydaweddawerdawesdawksdawnsdawnydawutdayaldazasdazeddazerdazesdazysddaysdeadsdeafsdeairdealsdealtdeansdearedearndearsdearydeashdeathdeavedebardebbydebeldebendebisdebitdebtsdebusdebutdecaddecaldecandecapdecasdecaydecildeckedecksdecordecoydecrydecusdecyldedandededdederdedesdedosdeedsdeedydeemsdeepsdeersdeessdeevsdefatdeferdefixdeflydefogdeftsdefysdegasdegumdegusdeicedeifydeigndeilsdeinkdeinodeismdeistdeitydekasdekkodekledelaydeleddelerdelesdelfsdelftdelhideliadelitdelladellsdeloodelphdeltadeltsdelvedemaldemeddemerdemesdemisdemitdemobdemondemosdemurdemysdenatdenaydendadenebdeneddenerdenesdenimdenisdensedentsdentydenysdeotadepasdepohdepotdepthderahderatderayderbyderedderekdererderesderfsdericderksdermadermsdernedernsderrederryderthdesexdesisdesksdesmadessadesyldetardetaxdeterdetindetoxdettedeturdeucedeulsdeusedeutodeutsdevasdeveddeverdevesdevexdevildevisdevondevowdewandewardewaxdewerdeweydewysdeyeddeyerdeyesdhabbdhaisdhakadhaksdhansdhavadhawsdheridhobidholedhonidhonydhoondhotidhouldhowsdhyaldiactdialsdiambdianadianediansdiarydiausdiazodiceddicerdicesdichsdicksdickydicotdictadidaldiddydidiedidledidnadidntdidosdidstdidusdidymdiebsdiegodiemsdienedieridiersdietsdifdadightdigitdignedigordiguedikasdikeddikerdikesdildodillidillsdillydilosdimeddimerdimesdimitdimlydimmydimnadimpsdimyadinahdinardineddinerdinesdingedingodingsdingydinicdinkadinksdinkydintsdinusdiodediolsdionedionsdioondiosediotadioxydipsydipusdircadirdsdireddirerdiresdirgedirksdirlsdirtsdirtydisasdiscsdisesdishsdishydisksdismedisnaditalditasditchditedditerditesdittodittsdittydivandivasdiveddiveldiverdivesdivetdivotdivusdivvydixiedixitdixysdizendizzsdizzydjavedjiasdjukadnasedoabsdoalldoanddoatsdobbydobeddoberdobesdobladobradobysdocksdoddsdoddydodeddoderdodesdodgedodgydodosdoegsdoersdoestdoffsdogaldogeddogerdogesdogeydoggodoggydogiedoglydogmadogradogysdohasdohesdoigtdoilydoinadoingdoitsdokeddokerdokesdokosdolasdolcedoleddolerdolesdolfsdoliadolisdollsdollydolmadolordolphdoltsdolusdomaldombadomeddomerdomesdomicdomnsdomptdomysdonaldonardonasdonatdonaxdoneddoneedonerdonesdonetdoneydongadongsdoniadonisdonnadonnedonnsdonordontsdonumdoobsdoojadooksdooledoolidoolsdoolydoomsdoonsdoopsdoorsdopasdopeddoperdopesdopeydopysdorabdoraddorasdoreedoriadoricdorisdorjedorksdorkydormsdormydornsdorpsdorrsdorsedortsdortydorysdosasdoseddoseldoserdosesdosisdostsdotaldoteddoterdotesdothsdotosdottydotysdouardoubtdoucedoucsdoughdougsdoumsdoupedoupsdouradoursdousedoutsdoveddoverdovesdowdsdowdydoweddoweldowerdowfsdowiedowledowlsdownsdownydowpsdowrydowsedowstdowvedoxasdoxysdoyendoyledoylydozeddozendozerdozesdozysdphildrabadrabsdracodradsdraffdraftdragodragsdraildraindrakedramadrammdramsdrangdrankdrantdrapedratedratsdravedrawkdrawldrawndrawsdraysdreaddreamdreardreeddreepdreerdreesdregsdreindrengdrentdressdrestdreuldrewsdreyedreysdriasdribsdrieddrierdriesdriftdrilldrilydrinkdrinndripsdriskdrithdrivedrockdroghdrohsdroildroitdrolldromedronadronedronydrooldroopdropsdroptdrossdrouddroukdrovedrovydrowndrowsdrubsdrugsdruiddrumsdrungdrunkdrupadrupedrusedrusydruxydryaddryasdryerdrylydrythduadsdualadualidualsduaneduansdubaidubbadubbsdubbydubheducalducatducesduchyducksduckyducosductsdudedduderdudesdueloduelsduenaduersduetsduffsdugalduhatduhrsduimsduitsdujandukeddukerdukesdukhndulatdulcedulerduliadullsdullydulsedultsdulysdumaldumasdumbadumbsdummydumpsdumpydunalduncedunchduneddunerdunesdungsdungydunksdunnedunnodunnydunstduntsdunysduoleduomodupedduperdupesdupladupleduppyduraldurasduraxdureddurerduresdurgaduriodurnsdurocdurosdurradurrydurstduryldusedduserdusesdushsdusiodusksduskydustsdustydusundutchdutradutysduvetduxesdwaledwalmdwangdwarfdwauldwelldweltdwinedwykadyadsdyaksdyausdyceddycerdycesdyedsdyersdyingdykeddykerdykesdylandynamdyneddynerdynesdyseseachseagereagleeagreealedealerealeseamedeamereamesearalearedearleearlsearlyearnsearshearsteartheasedeaseleasereaseseastseasyseateneatereathseavedeavereavesebensebliseboedeboereboesebonsebonyecadseccaseccleecheaechedecherechesechisechonechosecizeeclatecoidecoleecrusectadectalectosedamsedanaeddaseddereddiceddieeddoseddysedeasedemaedensedgaredgededgeredgesedgysedhesedictedifyedileeditheditsediyaednasedonieduceeductedwineekedeekereekeseelereelyseerieeeryseffeteffieefiksegadsegalsegbasegbosegeanegersegesteggareggereggyseghenegmasegolsegredegreregresegretegypteheuseidereighseighteigneeikoneildseimakeimereiredeirereireseirieeiselejamsejectejoosekahaekersekingekkasekoisekronelainelandelanselapselateelaylelboweldereldineleanelectelegyelemieleuteleveelficelfinelianeliaselideelihuelioteliteelixselizaelkedelkerelkesellaselledellenellerelleselmenelmerelmyseloahelodselogeelogyeloinelongelonselopeelopselricelsaselsedelserelseselsineludeelulseluteelvanelvedelverelveselvetelviselymiemailembarembayembedemberembogembowemboxembusemceeemeeremendemeryemesaemeusemewsemilsemilyemimsemirsemitsemmasemmeremmetemmewemojiemongemoteemoveempeoempteemptsemptyemuleemydsenactenageenamsenaptenarmenateencedencerencesencupencysendedenderendewendosendowendueeneaseneidenemaenemyengemengleengynenhateniacenidsenifsenjoyenkisenlayenlilenmewennewennuienochenodeenoilenolsenormenowsenrayenribenrolenrutensedenserensesensisenskyensueentadentalenterentiaentosentryenureenvieenvoyenvysenzymeoanseoliceoliseoseseosinepactepeedepeerepeesepensephahephasephodephorepicsepochepodeepopteppieeppysepsomepuloepureequalequidequipequisequuseradeeralseraseeratoeravaerbiaerectereptergalergatergonergosergoterianeriasericaerickericseriederiererieserikaerikserinserizoerkederkererkesermasermedermerermeserminermiternedernerernesernieernsterodeeroseerrorersarersederserersesershserstserthserucaerucseructeruptervumerwineryoneryxsescasescotesereeshineskareskeresnedesneresnesesoxsespysesqueessayessedessesessexessieesteresthsestocestopestreestusetaacetapeetchseternethalethanethedetheletherethesethicethidethosethyletnasettasettinettleetuasetudeetuisetweeetymseugedeugereugeseughseupadeuroseuruseusolevadeevalsevansevaseeveaseveneevenseventeverseverteveryevetsevictevilseviteevoedevoerevoesevokeewderewerseweryewrysexactexaltexamsexcelexcurexdieexeatexectexertexileexistexiteexitsexlexexodeexodyexonsexpelexterextolextraexudeexulteyahseyedseyenseyerseyetseyeyseyghteyingeyledeylereyleseynedeynereyneseyotseyotyeyraseyredeyreneyrereyreseyrieeyrireyrysezbasezrasfabasfabesfablefacedfacerfacesfacetfaciafacksfactofactsfactyfacysfaddyfadedfadenfaderfadesfadgefadmefadysfaeryfaffsfaffyfagedfagerfagesfagotfagusfahamfahrsfailsfainsfaintfairmfairsfairyfaithfakedfakerfakesfakirfakysfalcofalksfallsfallyfalsefalwefalxsfamasfamedfamerfamesfanalfanamfanasfancyfandsfanedfanerfanesfangsfangyfannyfanonfantifantsfanwefanysfaonsfaradfarcefarcyfardefardhfardofardsfaredfarenfarerfaresfarlsfarmsfarmyfarosfarryfarsefarsifashsfastifastsfatalfatedfaterfatesfatilfatlyfatsofattyfatwafaughfauldfaulefaultfaunafaunsfausefaustfauvefauxsfavasfavelfavnsfavorfavusfawedfawerfawesfawnsfawnyfaxedfaxesfayalfazedfazerfazesfeaksfealsfearsfeastfeatsfeatyfeazefecalfecesfecksfediafeedsfeedyfeelsfeerefeersfeesefeetsfeezefehmsfeifsfeignfeilsfeinefeintfeistfeizefeledfelerfelesfelidfelisfelixfellsfellyfelonfeltsfeltyfelupfemedfemerfemesfemicfemmefemurfencefendsfendyfenksfennyfentsfeodsfeoffferaeferalferdeferedfererferesferiaferieferioferksferlyfermefermsfernsfernyferreferriferroferryferusfessefestefestsfetalfetchfetedfeterfetesfetidfetisfetorfettefetusfeuarfeudsfeuedfeverfewelfeynefeyrefezesfezzyfhlmcfiardfiarsfiatsfiberfibrefibryficedficerficesfichefichuficosficusfidacfidedfiderfidesfidgefidiafidosfiefsfieldfiendfientfieryfifedfiferfifesfifiefifosfifthfiftyfiggyfightfijisfikedfikerfikesfikiefilaofilarfilchfiledfilerfilesfiletfilixfillefillsfillyfilmsfilmyfilosfilthfinalfinchfindsfindyfinedfinerfinesfinewfingufinisfinksfinnsfinnyfinosfintsfiordfiotsfiquefircafiredfirerfiresfirksfirmsfirnsfirryfirstfirthfiscsfisedfiserfisesfishsfishyfisksfistsfistyfitchfitlyfittsfittyfitzsfivedfiverfivesfixedfixerfixesfizzsfizzyfjeldfjordflabsflackflaffflagsflailflainflairflakeflaksflakyflambflameflamsflamyflaneflangflankflansflapsflareflaryflashflaskflatsflavoflawnflawsflawyflaxsflaxyflaysfleakfleamflearfleasfleayfleckfledsfleedfleenfleerfleesfleetflemeflemsfleshfletafletefletsflewsflexsfleysflickflierflimpflingflintflipeflipsflirtfliskfliteflitsflixsfloatflobsflockflocsfloedfloerfloesfloeyflogsflongflonsfloodflookfloorflopsflorafloryfloshflossflotafloteflotsflourfloutflowkflownflowsfloydflubsfluedfluerfluesflueyflufffluidflukeflukyflumeflumpflungflunkfluorfluosflurnflurrflurtflushfluskfluteflutyfluxsflyerflypeflytefnesefnmasfoalsfoalyfoamsfoamyfocalfocisfocusfoddafoderfodgefoehnfogedfogerfogesfogeyfoggyfogiefoglefogonfogosfogoufogusfogysfohatfohesfoilsfoinsfoismfoistfoldsfoldyfoledfolerfolesfoliafoliefoliofolksfolkyfollyfolwefomesfomorfondefondsfondufonedfonerfonesfongefonlyfonnefonosfontsfoodsfoodyfoolsfootsfootyfoppyforasforayforbsforbyforcefordofordsfordyforedforelforerforesforgeforgoforksforkyformeformsformyforstforteforthfortsfortyforumfoshsfosiefossafossefotchfotuifoudsfoulefoulsfoundfounsfountfourbfoursfoutefouthfoutyfoveafowksfowlsfoxedfoxerfoxesfoxlyfoxysfoyerfozysfrabsfrackfractfraedfraerfraesfragsfraidfraikfrailframeframsfrancfrankfrapefrapsfrasefrassfratsfraudfrausfrawnfraynfraysfrazefreakfreamfreckfredsfreedfreerfreesfreetfreirfreitfremdfrensfreonfrerefreshfressfretsfrettfreudfreyafreyrfreysfriarfribsfriedfrierfriggfrigsfrijafrikefrillfrimsfriskfristfrithfritsfrittfritzfrizefrizsfrizzfrockfroedfroerfroesfrogsfromsfrondfronsfrontfroomfrorefrornfroryfroshfrostfrotefrothfrotsfrowlfrownfrowsfrowyfrozefruitfrumpfrushfryerfuagefuarsfubbyfubsyfuchsfucisfucksfucusfuderfudgefudgyfuelsfuerofuffsfuffyfugalfugasfuggyfughsfuglefuguefugusfujisfulahfulbefulksfullsfullyfulthfultzfulupfulwafumedfumerfumesfumetfumidfumysfundifundsfungefungifungofunicfunisfunjefunkafunksfunkyfunnyfuntsfuralfuranfurcafurilfurlsfurorfurryfurudfurylfurysfurzefurzyfuscsfusedfuseefuselfuserfusesfushtfusilfussyfustsfustyfususfutedfuterfutesfutwafutzsfuyedfuyerfuyesfuzedfuzeefuzerfuzesfuzzsfuzzyfykedfykerfykesfyrdsfyttegabbygabedgabelgabergabesgabisgablegabysgaddigadedgadergadesgadgegadicgadidgadregadusgaeasgaelsgaensgaetsgaffegaffsgagasgagedgageegagergagesgagorgaiasgailsgailygainegainsgairsgaitsgaizegalahgalasgalaxgalbegaleagaledgaleegaleigalengalergalesgaletgaleygalgagalikgalisgallagalligallsgallygalopgalpegalpsgaltsgambagambsgamedgamergamesgameygamicgamingammagammygampsgamutgamysganamganchgandaganedganefganerganesgangagangegangsganilganjagansagansygantagantsganzagaolsgaonsgapasgapedgapergapesgaposgappygapysgaradgarasgarbsgarcegardsgardygaredgarehgarergaresgarlegarnsgaroogarosgarsegarthgarumgarysgasangasesgashsgashygaspsgaspygassygastsgatasgatchgatedgatergatesgathagatorgattsgaubsgaubygaudsgaudygaugegaulsgaultgaumsgaumygaunsgauntgaupsgauragauregaursgaussgautsgauzegauzygavedgavelgavergavesgaviagavotgawbygawksgawkygawmsgawnsgayalgaylygaynegazedgazeegazelgazergazesgazetgazisgazongazysgealsgeansgearsgeasegeatsgeburgeckogecksgeddsgeeksgeersgeesegeestgeetsgeezsgeggsgeicsgeinsgeiragekkogeldsgelidgellsgellygeltsgemelgemmagemmygemotgemulgenalgenasgenedgenepgenergenesgenetgenicgeniegeniigeningeniogenipgennygenoagenomgenosgenregenrogentsgentygenuagenusgenysgeodegeoffgeoidgeonsgeotygerahgerbegerbsgereageredgerergeresgerimgeripgermsgermygernsgerysgesangesesgessegessogestegestsgetaegetahgetasgetengethsgeticgetupgeumsgeyangezesghanaghansghastghatsghautghazigheedgheergheesghegsghentghessgholeghoomghostghoulghuzsghyllgiantgibbigibbygibedgibelgibergibesgibusgiddygiedsgiensgiffygiftsgigedgigergigesgigisgigotgiguegilasgildsgiledgilergilesgiliagilimgillsgillygilosgilpygilsegiltsgimelgimpsginepgingsginksginnygipongippygipsygirbagirdsgiredgirergiresgirlsgirlygirnsgirnygirosgirrsgirrugirsegirshgirthgirtsgisedgisergisesgishsgislagislegistsgitedgitergitesgithsgiustgivedgivengivergivesgiveygizzsglaceglackgladegladsgladyglagaglaikglairglakyglamaglamsglandglansglareglarsglaryglassglaumglaurglauxglaveglazeglazygleadgleamgleanglebaglebeglebygledegledygleedgleekgleengleergleesgleetglegsglennglensglentglewsgleysglialgliasglibsglidegliffglikeglimeglimsglinkglintgliskglistgloamgloargloatglobeglobsglobyglodegloeaglomeglomsgloomglopsgloreglorsglorygloseglossglostgloutgloveglowsgloysglozeglubsgluckgluedgluergluesglueyglugsglumaglumeglumpglumsglutsglynnglynsglyphgmansgnarlgnarsgnashgnatsgnawngnawsgnewsgnidegnofsgnomegnowsgoadsgoafsgoalagoalsgoansgoarsgoatsgoatygoavegobangobbegobbygobetgobiagobiogobisgobosgobysgodedgodergodesgodetgodlygoelsgoensgoersgoetygoffsgoggagogosgoinggolasgoldegoldigoldsgoldygoleegolemgoletgolfsgolgigolisgollsgollygoloegolosgolpegomangomasgombogomedgomergomesgonadgonalgonasgondigondsgonedgonergonesgongsgoniagonidgonnagonnegonysgoodsgoodygoofsgoofygooksgoolsgoomagoonsgoopsgoosegoostgoosygootsgooutgoralgorangorasgorbsgorcegordsgoredgorergoresgorgegoricgorkygormagormsgorragorrygorsegorsygorysgosesgoshsgossygotchgotedgotergotesgothagothsgotragottagoudagoudsgoudygougegoumigoupsgouragourdgoursgoutsgoutygovedgovergovesgowangowdsgowfsgowksgowlsgownsgoyimgoyingoylegraalgrabsgracegradegradsgraffgrafsgraftgrailgraingraipgramagramegrampgramsgrandgranegrankgranograntgrapegraphgrapygraspgrassgrategratsgravegravygraysgrazegreatgrebegrebogrecegreedgreekgreengreergreesgreetgregegregggregogregsgreingreitgrenegretagretegretsgrevegrewsgreysgriasgricegridegridsgriefgriffgriftgrigsgrikegrillgrilsgrimegrimpgrimsgrimygrindgrinsgrintgripegripsgripygrisegristgrithgritsgrizegroangroatgroffgrogsgroingrondgroomgroopgrootgropegrossgroszgrotegrotsgroufgroupgroutgrovegrovygrowlgrowngrowsgrubsgruedgruelgruergruesgruffgrufsgruisgrumegrumpgrumsgrunsgruntgrushgrussgrydegrypegspotgsuitguabaguacoguakaguamaguanaguanoguansguaosguaraguardguarsguasaguatoguavaguazagubboguckigucksgudedgudergudesgudgegudokguelfguessguestguevigufasguffsguffygugalgugusguhasguhrsguiacguibaguibsguideguidoguigeguijoguildguileguiltguilyguisegujargulaegulargulasgulchguldsguledgulergulesgulfsgulfygulixgullsgullygulosgulphgulpsgulpygultsgultygulysgumbogumbygumlygummagummygumpsgunasgundigundygungegunjsgunksgunlsgunnegunnygunzsguppygurangurgeguricgurksgurlsgurlygurmygurrsgurrygurtsgurusgusesgushsgushyguslaguslegustogustsgustygutisgutsyguttagutteguttiguttsguttyguyerguyleguzedguzerguzesguzulgwagsgweedgwelygwensgwinegyallgybedgybergybesgygesgygisgyledgylergylesgymelgynedgynergynesgynicgynnegypedgypergypesgyppogypsegypsygyralgyredgyrergyresgyricgyrisgyrongyrosgyrusgysedgysergysesgytedgytergytesgyvedgyvergyveshaabshaafshaakshaarshababhabbehabedhaberhabeshabithablehabushachehackshackyhaddohadedhaderhadeshadjihadjshaecshaemahaemohaemshaetshaffshafizhaftshaggyhagiahagishahashaheshaidahaikhhaikshailshailyhainehainshainthairehairshairyhaitihajedhajerhajeshajibhajishajjihajjshakamhakeahakedhakerhakeshakimhakkahakoshakushalalhalashalchhaledhalerhaleshalfshalkshallshalmahalmshaloahaloshalpshalsehaltshalvehalwehamalhamedhamelhamerhameshamishammyhamsahamushamzahanaphancehanchhandshandyhangehangshanifhankshankyhannahanoshansahansehantshaolehaomahaorihapishaplyhappyhapusharbiharbshardshardyharedharemharerharesharkaharksharleharlsharmsharnsharpaharpsharpyharreharrsharryharshhartsharvsharyshasanhasedhaserhaseshashshashyhaskshaskyhaspshastahastehastshastyhatchhatedhatelhaterhateshathihathshatishattehattihattshattyhaughhauldhaulmhaulshaulthaumshaunthausahausehautshavedhavelhavenhaverhaveshavochawerhawkshawkyhawmshawokhawsehayashayeyhayzshazedhazelhazenhazerhazeshazlehazyshbombheadsheadyheafshealdhealsheamsheapsheapyheardhearsheartheathheatsheaveheavyhebedhebenheberhebeshechsheckshectehederhedgehedgyheedsheedyheelsheepsheersheezeheezyheftsheftyhegelheggehehedheherhehesheiauheidiheighheiisheinsheinzheirsheldsheledhelenhelerheleshelgeheliohelixhellohellshellyhelmsheloehelothelpshelvehemadhemalhemashemedhemenhemerhemeshemicheminhemishemlshemolhemoshempshempyhenadhencehendehendshendyhenenhengshennahennyhenryhentsheparheptaheratherbsherbyherdsheredheremherenhererheresherieherlshermahermohernehernsheronherosherrshersehertehertshertzherveheryshespshestshetedheterheteshettyheuauheughheuksheveahevedhevishewedhewelhewerheweshewnshewtshexadhexashexerhexeshexishexylheyghheyhsheynehianthiatehickshidedhiderhideshieldhiemshienzhifishighshighthigrehijrahikedhikerhikeshilalhilarhilchhildahiledhilerhileshillshillyhilsahiltshilumhilushimashimpshinauhinchhindihindshinduhinedhinerhineshingehingshinkshinnyhintshipedhiperhipeshippahippehippohippshippyhiramhiredhirenhirerhireshiroshirsehiseshishshisnshispahistshitchhithehitonhivedhiverhiveshizzshlershmseshoagyhoardhoarshoaryhoasthoaxshobbyhobithoboshoboyhoccohockshockyhocushoddyhodrshoershofulhoganhogashoggyhoghshognihogoshohedhoherhoheshohnshoickhoinshoisehoisthoitshojushokanhokerhokeyhokumholdsholedholerholesholeyholiahollahollohollshollyholmsholosholpsholtsholweholyshomamhomedhomerhomeshomeyhomoshomyshondahondohondshonedhonerhoneshoneyhongshonkshonkyhonorhontshonzohoochhoodshoodyhooeyhoofshoofyhookshookyhoolshoolyhoomshoonshoopshoosehooshhootshoovehopedhoperhopeshopishoppohoppyhoralhorashordehoredhorerhoreshorimhormehornshornyhorsehorsthorsyhoryshosedhoselhosenhoserhoseshostahostshotchhotedhotelhotenhoterhoteshotishotlyhottahoughhoulthoundhoupshourihourshousehousshousyhouvehovashovedhovelhovenhoverhoveshowdyhoweahowedhowelhowerhoweshowffhowkshowlshowpshowsohowvehoxeshoyashoylehsienhsuanhsviihsvishuacahuacohuarihuavehubbahubbshubbyhuchohuchshuckshudgehuedshuershueyshuffshuffyhugedhugerhugeshughshugoshugyshuheshuiashukedhukerhukeshulanhulashulchhulkshulkyhullohullshullyhulushumanhumashumbohumedhumerhumeshumethumichumidhuminhumorhumphhumpshumpyhumushunchhundihungshunhshunkshunkyhuntehuntshupashurashurdshuredhurerhureshurfshurlshurlyhuronhurrahurrihurrshurryhursthurtshurtyhusedhuserhuseshushohushshuskshuskyhusoshussyhutchhutiahuzzahuzzshyadshyblahydrahydrohydrshyenahyenshyinghykedhykerhykeshylashyledhyleghylerhyleshylichymarhymenhymnshyndehynedhynerhyneshyoidhypedhyperhypeshyphahyphohyposhyraxhyrsehyrsthysonhytheiambeiambiiambsianusibadsibansiberiibexsibidsibledibleriblesibotaibrdsibsenicacoicalsicbmsicedsiceniichesichorichosichusicicaicilyicingickleickysiconsicsesicticictusidahoidaicidantiddatiddioidealideanideasideatidemsideosidgahidicsidiomidiosidiotidismidistiditeidledidleridlesidlysidolaidolsidoseidrylidylsierneifereiffysigaraigdyriglooihlatihramihvhsiiwisijmasijoreikatsikeysikonaikrasilamaileacileonileumileusilexsiliaciliadilialilianiliasiliauilimailioniliosiliumilkasilkedilkerilkesilkonillthillysilokoilotsilyasimageimagoimamsimansimaumimbanimbarimbatimbayimbedimberimbesimbowimboximbueimersimideimidoimineiminoimmewimmisimmitimmiximparimpelimpenimpisimplyimpotimpysimshiinajainaneinaptinarminbedinberinbesinboxinbysincanincasinchsincleincogincurincusincutindanindedinderindesindewindexindiaindicindinindolindosindowindraindriindueindusindylindysineedineerineesineptineriinerminertineyeinezsinferinfitinfixinfraingasingeringleingotinialiniasinigoinioninjuninkeninkerinketinkleinkrainkysinlawinlayinletinlysinmewinnedinnerinnesinnetinomainoneinorbinputinreminrosinrubinruninseainseeinsetinstsinsueinterintilintosintraintrointueinulainureinurninustinvarinwitiodaliodiciodoliodosionedionerionesioniaionicionisiotasiowaniowasiphisipidsipilsipsusiradeirakiiraniiransiraqiiraqsirateirenaireneirfanirgunirianiridsirishirmasirohairokoiroksironeironsironyirousirpedirperirpesirpexirvinirwinisaacisawaisbasiseumishesisiacislamislayisledislerislesisletislotismalismysisseiissueissusistleitalaitaliitchsitchyitczeiteasitemsitemyitensitersitheritmositsesitzasiulusivansiviedivinsivoryivrysixiasixilsixionixoraixtilixtleixtliiyarsiyyarizardizarsizediizledizlerizlesizoteiztleizumiizzysjabiajabotjabuljacaljackojacksjackyjacobjacusjadedjaderjadesjadysjagasjagatjagerjaggsjaggyjagirjaglajaguajahesjahvejailsjaimejainajainsjakedjakerjakesjakiejakobjakosjakunjalapjamanjamasjambejambojambsjamesjamiejamisjammyjanedjanerjanesjanetjanksjannsjanosjantsjantujantyjanuajanusjaobsjapanjapedjaperjapesjapyxjarasjardsjaredjargsjarlsjarmojarrajarryjarvyjaseyjasonjaspejaspsjathajatisjatkijatnijatosjauksjaunsjauntjaupsjavanjavasjaveljaverjawabjawedjawnsjawysjayetjazeljazzsjazzyjeansjeanyjearsjeatsjebusjeelsjeepsjeersjeeryjeffsjehadjehupjehusjelabjellojellsjellyjemezjemmyjennajennyjerezjeribjeridjerksjerkyjerlsjermsjerryjertsjessejestsjesusjetedjeterjetesjettyjeweljewryjewysjheeljhooljhowsjibbsjibbyjibedjiberjibesjibisjiboajiffsjiffyjiggyjihadjillsjiltsjimmyjimpsjinasjingojingsjinjajinksjinnijinnsjinnyjinxsjippojiquijirdsjirgajirisjitisjitrojivasjivedjiverjivesjixiejoansjobosjochsjockojocksjocumjocusjodeljodosjoelsjoeysjohanjohnsjoinsjointjoistjokedjokerjokesjokuljokysjoledjolerjolesjolifjollsjollyjoltsjoltyjonahjonasjonesjongsjonisjoolajoomsjoonsjoramjoreejorgejorumjosedjoserjosesjoshijoshsjosiejosipjososjossajotasjottyjoughjougsjouksjoulejoulsjoursjoustjovasjovedjoverjovesjowarjoweljowerjowlsjowlyjowpyjoycejozysjpegsjuangjuansjubasjubbejubedjuberjubesjucksjudahjudasjudedjuderjudesjudexjudgejudosjudysjuftijugaljugasjugedjugerjugesjuggsjugumjuhasjuicejuicyjuisejujusjukedjukerjukesjuledjulepjulerjulesjuliajulidjuliejuliojulusjulysjumbajumbojumbyjummajumpsjumpyjuncojunedjunerjunesjungsjunksjunosjuntajuntojuntsjupedjuperjupesjuponjuraljurasjuratjuredjureljurerjuresjurisjurorjurysjussijustojustsjutedjuterjutesjuticjutkajuttyjuviajuyasjuzasjynxskaabakaamakabelkabobkadiskadmikadoskaduskafalkafaskafirkafizkafkakaftakagedkagerkageskagoskaguskaharkahaskahaukahuskaidskaikskailskaimokainskaiwikajarkakankakarkakaskakiskakkekalankalaskaledkalerkaleskalifkaliskalkikalonkaloskalpakamaokamaskambakamedkamelkamerkameskametkamikkamiskanaekanapkanaskanatkandekandskanehkangakangskanjikansakantskapaikapaskapiakapokkappakappekappskapurkaputkaratkarbikarchkarelkarenkariskarlskarmakarnskarobkaroskaroukarrikarstkasaskashakashikaskakasmskassukatarkatedkaterkateskathakathskathykatiekatikkatunkatyskaurikaurykavaskaviskawnskayakkayankaykokayoskazakkaziskazookeachkeawekebabkebobkeckskeckykedarkedgekeechkeekskeelskeenakeenskeepskeeshkeestkeetskeevekefirkeftikeidskeirskeitakeithkeldskeledkelehkelekkelepkelerkeleskelkskellakellskellykelpskelpykeltskeltykemalkembskempekempskemptkempykenafkenaikenchkendskennokennskenoskentskenyakepiskeptskeratkerbskerelkereskerfskerlskernskerrikerrykersekervekeryxkesarkestsketalketasketchketenketolketoskettekettyketusketylkeupskevankevelkeverkevinkevynkexeskexyskeyedkhadikhairkhajakhakikhamikhanskharskhasakhasikhasskhatskhayakhetskhilakhirskhmerkhojakhokakhondkhotskhuaikhulakhuzikhvatkiaatkiackkiakikiangkibedkibeikiberkibeskibyskickskiddekiddykielskierskievekieyekihoskikarkikedkikerkikeskikiskikkikikuskilahkilankilehkileykilimkillskillykilnskiloskilpskiltskimbokimmokimrykinahkinaskinchkindskinedkinerkineskingskingukinickinitkinkskinkykinoskioeakiokokioskkiowakipedkiperkipeskippykiriskirkskirnskirvekishskishykisrakissykistskiswakitabkitankitarkitedkiterkiteskithekithskittekittykivaskivedkiverkiveskivuskiwaikiwiskiyaskiyiskizilklamsklansklausklickklingklipsklomskloofklopskloshkmetsknabsknackknagsknapeknapsknarkknarlknarsknaveknawskneadkneckkneedkneelkneerkneesknellkneltknetsknewskneziknezskniazknickknifeknishknitsknobsknockknollknopsknorsknospknotsknoutknoweknownknowsknubsknuffknurlknursknuteknutsknyazkoaedkoaerkoaeskoalakoalikobankobaskobiskobuskochskodakkodaskodrokoelskoerikoffskoftskogiakohenkohlskohuakoilakoilskoinekokamkokankokilkokiokokoskokrakokumkokuskolaskoleakoliskoloskombukomedkomerkomeskomiskonakkonaskondekongokongukoniakonzekookakoordkoorgkophskopiskopjekoppakorahkorankoraskoreakoreckoredkorerkoreskorinkoriskoroakorwakoryskoseskosinkososkotalkotarkotaskotoskotowkouzakovilkoyankozoskraalkraftkragskraitkralskramakrangkranskrautkreelkreiskremskrengkrepikrinakromekronakronekroonkrooskrosaksarskuanskuarskubaskubbakudaskudoskuduskudzukueiskufickugedkugelkugerkugeskukiskukrikukuikukuskulahkulakkulankulaskuliskulmskumankumbikumnikumykkunaikunbikungskunkskurdskuriskurkukurmikurtskuruskusamkusankusaskushakustikusumkutchkvasskvintkwanskwapakweekkwelakyackkyahskyarskyatskyawskyddekykedkykerkykeskyledkylerkyleskyleykyliekylixkyloskymrykyriekytedkyterkyteskythekyunglaanglabanlabbalabellabialabislaborlabralaccalacedlacerlaceslacetlachelacislackslactolacysladdeladedladenladerladesladikladinladleladyslaetilaetslaevolaftelaftslaganlagenlagerlaglylagnalaichlaicslaidslaighlainelainslairdlairslairylaismlaitylakaolakedlakerlakeslakhslakielakinlakkelakyslallslaloslamaslambalambslambylamedlamellamerlameslamialaminlammslammylamnalampslamuslamutlanailanaolanaslanazlancelanchlandslanedlanerlaneslaneylangilangolangslankslankylannylansalantslanumlanxslaozilapellapislaponlappalappslapselapsilapuplarchlardslardylaredlarerlareslargelargolarialaridlarinlarislarixlarkslarkylarrylarumlaruslarvalarvelaryslasaslasedlaserlaseslashslasislaskslasselassolastelastslastylatahlataslataxlatchlatedlatenlaterlateslatexlathelathslathylatinlatonlatrolattelatuslauanlaudslaughlauialaundlaunslauralaurslavaslavedlaverlaveslaviclawedlawerlaweslawkslawndlawnslawnylawzylaxeslaxlylaybylayerlayialaynelazarlazedlazerlazeslazysleachleadsleadyleafsleafyleahsleaksleakylealsleamsleansleantleanyleapsleaptlearnlearsleaseleashleastleasyleathleatsleaveleavylebanlechelechslecksledaslededledenlederledesledgeledgyledolledumleechleedeleedsleefsleeksleekyleemeleepsleereleersleeryleeseleetsleftsleftylefullegallegedlegerlegesleggeleggylegitlegoalegualehislehrslehualeifsleighleilaleithlekhalelialemanlemedlemellemerlemeslemmalemnalemonlemurlenadlenaslencalenchlendslendulenedlenerleneslenislennylenoslenthlentolentsleodsleonsleoralepallepasleperlepidleppylepralepreleprylepusleredlererlereslerotlerpslerwalesedleserleseslesghlesiylessnlestsletchletedletenleterleteslethelethyletoslettelettslettyletupleuchleucoleucsleudsleukeleuksleumaleunglevedleveelevellevenleverleveslevetlevinlevirlevislevoslevyslewdslewielewislewthlexeslexialeytelhasalhotaliagelianalianeliangliardliarslibbylibelliberlibralibyaliccalicedlicerliceslichilichslicitlickslidaslidedliderlideslidgelidosliedsliefsliegelienslierslieshlieuelieuslievelifedlifenliferlifeslifeylifosliftsliganligasligedligerligesliggelightligneliinslijaslikedlikenlikerlikeslikinlilaclilasliledlilerlileslillsliltslilyslimanlimaslimaxlimbolimbslimbulimbylimedlimenlimerlimeslimeylimitlimmalimmulimnslimoslimpalimpslimpylimsylimuslimyslinaslinchlindalindolindslindylinealinedlinenlinerlineslinetlingalingelingolingslingylinhalinielininlinjalinjelinkslinkylinnelinnslinonlinoslintslintylinumlinuslinyslionslipanlipaslipiclipidlipinlippylipselipyllirasliredlirerlireslisaslisedliserliseslishsliskslislelisnelispslistslitaslitchlitedliterliteslithelithilitholithslithylitralitrelituslitzslivedlivenliverliveslividlivorlivreliwanlixtslizaslizesllamallanolleusllewslloydlluddllynsllyrsloachloadsloafsloamsloamyloansloasaloathloaveloballobarlobbylobedloberlobesloboslocallocaslochelochslochylocislockslockylocoslocumlocusloddelodedloderlodeslodgelodhalodurloessloffeloftsloftyloganlogedlogerlogesloggelogialogiclogieloginlogoilogonlogoslogyslohanloharloinsloireloirslokaolokaslokedlokerlokesloketlokislolaslollslollyloloslomaslondslonedlonerloneslongalongelongslonksloobsloobyloochloodsloofslooksloolsloomsloonsloonyloopsloopyloordlooselootslopedloperlopesloppyloralloranloraslordslordyloredlorellorenlorerloresloriclorislornsloroslorrylorumloryslosedloselloserlosesloshslostslotaslotedloterloteslothsloticlotoslottalottelottolotuslouchloudsloueyloughlouielouislouksloululoupeloupslourilourslouselousyloutsloutylovedloveeloverloveslowanlowaslowerlowghlowhslowkslowlylownslowrylowthlowysloxesloxialoxicloyalloydslubaslubedluberlubeslubralucanlucedlucerluceslucetlucialucidlucksluckylucrelucysludosluffaluffslugedlugerlugesluianluigiluitelukaslukedlukerlukeslulablulaslullsluluslumenlummylumpslumpylunarlunaslunchlundalunedlunellunerluneslunetlungelungilungslungylunkalunnsluntslunyslupedluperlupeslupidlupislupusluralluraslurchluredlurerlureslurgsluridlurislurkslurkylurrylushslushylusksluskylustslustylutaolutedluteoluterlutesluthslutraluxedluxerluxesluxusluzeslxxeslxxxslyamslyardlyceelychelycidlycuslydenlydialyerylyguslyinglykenlymphlynchlyndelynedlynerlyneslynnelynnslynxslyonslyraslyredlyrerlyreslyriclyridlyrielysedlyserlyseslysinlysislyssalythelyticlyttamaadsmaamsmaatsmabasmabbymabelmabismacanmacaomacaumacawmaccomacedmacermacesmachimachomacksmaclemaconmacosmacromadammadedmadermadesmadgemadiamadidmadismadlymadocmadosmafasmafiamaficmafoomagasmagedmagermagesmaggymaghimaghsmagicmagismagmamagogmagotmagusmaharmahasmahdimahesmahismahoemahramahrimahuamaianmaiasmaidamaidsmaidumaidymaiidmailsmaimsmainemainsmaintmairemaiusmaizemajasmajormajosmakahmakedmakermakesmakismakosmakuamakukmakusmalarmalasmalaxmalaymaledmaleomalermalesmaletmalicmalikmalismallsmalmamalmsmalmymalosmaltamaltomaltsmaltymalummalusmalvamamasmambamambomamiemammamammymamosmanalmanasmancamancymandemandsmanedmanehmaneimanermanesmaneymangamangemangimangomangsmangymaniamanicmanidmaniemanismaniumanksmanlymannamannsmannymanocmanormanosmansemansomantamantomantsmanulmanusmanxsmanysmaorimapaumaplemaposmappymaquimaraemaraimaralmarasmarchmarcimarcomarcsmardymaredmarekmarermaresmargemariamaridmariemariomarismarkamarkomarksmarlamarlimarlsmarlymarmsmarocmarokmarosmarrymarshmarsimartsmartumartymarusmarysmasaimasasmasedmasermasesmashamashsmashymasksmasonmassamassemassymastsmastymasusmataimatarmataxmatchmatedmatermatesmateymathsmatiematinmatkamatramatsumattamattemattimattsmattymatysmatzomaudsmaughmaulemaulsmaundmaunsmaurimauvemauxsmavismawksmawkymawpsmaxesmaximmayanmayasmaybemaydamayermayeymayntmayormayosmazasmazdamazedmazermazesmazicmazurmazutmazysmbayamborimbubamckaymdmasmeachmeadsmeaksmealsmealymeansmeantmearsmeasemeathmeatsmeatymeawlmeawsmeccameconmedalmededmedermedesmediamedicmediomedlemedlymedocmeecemeechmeedsmeeksmeersmeesemeethmeetsmegasmeggymegosmeilemeinemeinsmeinymeiosmeithmelammelasmelchmeldsmeledmeleemelermelesmeliamelicmellsmelnemeloemelonmelosmeltsmemosmendemendimendsmengemengsmenicmenowmensamensemenskmentsmenusmenysmeowsmerakmeratmercemerchmercymerdsmeredmerelmerermeresmergemerghmerilmeritmerkemerksmerlemerlsmeropmerosmeroumerrymersemerusmesadmesalmesasmesedmeselmesemmesermesesmeshsmeshymesicmesnemesonmesosmessemessymestsmesuametadmetalmetasmetedmetelmetermetesmethsmeticmetifmetinmetismetolmetrametremetrometrymettemetzemeumsmeusemeutemevedmevermevesmewermewlsmexalmeynemezzomhorrmiamimiansmiaosmiaowmiasmmiaulmicahmicasmicedmicermicesmichemichsmichtmicksmickymicosmicromicrsmidasmiddymidedmidermidesmidgemidgymidonmidstmieksmiensmiffsmiffymightmijlsmikedmikermikesmikeymikiemikirmikismilanmilasmilchmildsmiledmilermilesmilhamilksmilkymillamillemillimillsmillymilosmilpamiltsmiltymimasmimedmimeomimermimesmimicmimirmimismimlymimpsmimusminarminasmincemindsminedminerminesmingemingomingsmingyminimminksminnyminorminosminotminowmintsmintyminumminusminxsminysmiqramiracmirakmirasmirdsmiredmirermiresmiridmirksmirkymirosmirthmirysmirzamisdomisedmisermisesmisgomiskymislemislymissamissymistsmistymisysmitchmitedmitermitesmitismitramitremittsmittymituamitusmitysmixedmixenmixermixesmixupmixysmizarmizzymnememniummoansmoatemoatsmobbymobedmoblemochamochemocksmocoamocosmodalmodedmodelmodemmodermodesmodocmodusmodysmoedsmoevemoffsmoggymogosmogulmoharmohasmohelmohosmohrsmohurmoilemoilsmoiosmoiramoiremoisemoismmoistmoitsmoitymojosmokedmokermokesmokismokosmokummokysmolalmolarmolasmoldsmoldymoledmolermolesmolgemolkamollemollsmollymolpemoltomoltsmolysmomedmomermomesmommemommymomosmomotmomusmonadmonalmonasmondemonedmonelmonermonesmoneymongomongsmonksmonnymonosmontemonthmontsmontumontymoochmoodsmoodymoolamoolsmoongmoonsmoonymoopsmooremoornmoorsmoorymoosamoosemoostmoothmootsmopanmopedmopermopesmophsmoplamoppymopsymopusmoquimoralmoranmorasmoratmoraymordvmoredmorelmorermoresmorgamorgsmoriamoricmorilmorinmormomornemornsmorocmoronmorosmorphmorromorsemorthmortsmorusmorwemosedmoselmosermosesmoseymosgumosksmossimossymostemostsmosulmosurmotedmotelmotermotesmotetmoteymothsmothymotifmotonmotormotosmottemottomottsmottymoudsmoudymouldmoulemoulsmoultmoulymoundmounsmountmoupsmournmousemousymouthmoutsmovedmovermovesmoviemowchmowedmowermowesmowhamowiemownsmowramowsemowthmowtsmoxasmoxiemoxosmoyasmoyenmoylemoyosmpretmrsesmsasamuangmucedmucermucesmuchsmucicmucidmucinmucksmuckymucormucromucusmudarmuddemuddsmuddymudeemudirmudramuffsmuffymuftimuftymugasmuggsmuggymugilmuidsmuirsmuistmujikmukrimuktimulchmulctmuledmulermulesmuleymulgamulksmullamullsmulsemultimultsmummsmummymumpsmunchmundamundsmungamungemungomungsmungymuniamunjamunjsmuntsmuongmuralmuranmurasmuratmuredmurermuresmurexmurgamuridmurksmurkymurlymurmimurphmurramurremurrsmurrymurthmurutmurvamurzamusalmusarmusasmuscamuscimusedmusermusesmusetmusgumushamushsmushymusicmusiemusitmusksmuskymussymusthmustsmustymutasmutchmutedmutermutesmuthsmuticmuttsmuxesmuxysmuzosmuzzsmuzzymyallmyalsmymarmynahmynasmyoidmyomamyopemyopsmyopymyrasmyriamyronmyrrhmyselmysidmysismystsmythemythsmyxasmyxosnaamsnabaknabalnabbynabitnabksnablanablenabobnabusnacednacernacesnachonachsnacrenacrynadasnaddenadirnaelsnaevenagasnaggynaghtnagornahornahuanahumnaiadnaiasnaidsnaifsnaigsnaiksnailsnailynaimsnainsnaiosnairsnairynaishnaivenajasnakednakernakesnakirnakoonakosnalednalernalesnallsnamasnamaznambenamdanamednamernamesnammunamosnanasnancenancynandanandinandunanednanernanesnanganannanannynanosnantsnantznaominaotonapalnapasnapednapernapesnapoonappenappynapusnardsnarednarennarernaresnaricnarksnarkynarranarrenarrsnartsnarwenarysnasabnasalnaschnasesnashsnasisnasosnassanastsnastynasuanasusnatalnatchnatednaternatesnathenathsnatkanatrsnattsnattynauchnaumknauntnautsnavalnavarnavednavelnavernavesnavetnavewnavvynavysnawabnawlsnawtsnayarnaytsnazednazernazesnazimnazirnazisneafsnealsneapsnearsneathneatsnebbynebelnebosnecksneddyneedsneedyneeldneeleneemsneepsneersneeseneetsneezeneffynegernegevnegronegusneifeneifsneighneilsneistnejdinejdsnellsnellynemasnemptnenianentaneonsneozanepalnepasnepernerednererneresnerisnerkanerosnerrenervenervynesednesernesesneshsnestsnestynetedneternetesnethsnetisnetopnettsnettyneumaneumeneuronevednevelnevennevernevesnevewnevosnevoynevusnewarnewelnewlynewsynewtsnexalnextsnexumnexusngaiongaisngapinginangokonhansniallniatanibbynicednicernicesnichenicisnicksnickynicolnidalnidednidernidesnidgenidisnidornidusnieceniefsnielsniepanievenifednifernifesniffsniffynificnifleniftynigelnighsnightnigreniguanihalnihilnikaunikednikernikesnikkonilednilernilesnillsnilotniltsnimbinimbsninasninedninerninesningsninibninjaninnyninonninoxninthnintuninutniobeniogsnioponiotanipasnippynisanniseinisesniseynisisnissenistenisusnitchniternitidnitonnitosnitrenitronitrynittyniuanniuedniuerniuesnivalnixesnixienizamnizysnjavenjordnoahsnoamsnobbynoblenoblynocksnodalnoddynodednodernodesnodisnodusnoelsnoeminogainogalnoghtnogosnohitnohownoiednoiernoiesnoilsnoilynointnoirsnoisenoisynoktanoldenolednolernolesnollenollsnolosnoltsnomadnomasnomednomennomernomesnomicnomosnonasnoncenondanondononednonernonesnonetnonicnonlynonnenonnynonosnonusnonyanonylnooksnookynoonsnoopsnoosenootsnopalnopednopernopesnorahnorasnorianoricnorienorisnormanormsnornanornsnorsenorsknorthnosednoselnosernosesnoseynoshsnoslenostsnosusnosysnotalnotannotchnotednoternotesnottsnotumnotusnouchnouldnoulenounsnoupsnovasnovelnovemnovosnovumnowaynowchnowdsnowednowelnowesnowtsnowysnoxalnoxasnoyaunoyernoylsnozisnozlenthesnubasnubbynubianucalnuchanucinnudasnuddsnudednudernudesnudgenugaenukednukernukesnullonullsnumasnumbsnumdanumennumminumpsnumudnunchnunkinunkynunninupednupernupesnuquenurlsnurlynursenursynuskunuttynyalanyayanydianylonnymilnymphnyoronysesnyssanyulanyxisoadaloakenoakeroakumoakysoaredoaricoarysoasaloasesoasisoastsoatenoathsoatysobansobeahobeseobexsobeysobitsobleyoboedoboeroboesoboleoboloobolsobrokoccuroceanocherochesochnaochreochroochryochtsocoteocqueocrasocreaoctadoctanoctasoctetocticoctosoctylocubyoculoodalsodaxsoddlyodelsodeonodeumodicsodinsodistodiumodizeodmylodoomodorsodsesodsosodumsodyleodylsodzesoecusoeletoeninoesesofersoffalofferoftenofteroftlyogamsogeedogeerogeesoghamoghuzogiveogledogleroglesoglioogmicogorsogpusogredogrerogresogumsoheloohiasohiosohmicohoysoiledoileroilysoimedoimeroimesointsoisinokapiokaysokeedokeerokeesokehsokersoketsokeysokiasokiedokierokiesokrasokrugolafsolamsolaxsolaysolchaolchioldenolderoldieoleasolegsoleicoleinolenaolentoleosolgasolidsoligooliosolivaoliveollasollieolofsologyolonaolorsolpedolperolpesolsonomahaomaniomansomaosomarsomberombreomegaomensomersominaomitsomlahomnisonansoncasoncedonceroncesonciaoncinondedonderondesonditondysonelyonersoneryoneuponiononiumonkeyonkosonlayonlysonmunonsesonsetontalontosonymsonymyonyxsonzasoofysooidsoolakoollyoonesoontsoopakoopodoordsootidoozedoozeroozesoozoaoozysopahsopakeopalsopataopensopepeoperaophicophisopiedopieropiesopineopiumopsysopticopyedopyeropyesorachoradsorageoralsorangorantoraonoraryorateorbedorbicorbitorbysorcasorcinorcusordalorderordusoreadoreasoreosorfedorferorfesorgalorganorgiaorgicorgueorgysoriasoribiorieloriolorionoriyaorledorlerorlesorletorloporlosormerornasornisoromoorpinorrisorselorsonortetorthoortolortyxorvalorvetoryaloryxsoryzaorzososageosarsoscanoscaroscinoselaoshacosideosieroskarosmicosminosoneossalossedosserossesossetosteoosticotaryotateotherothinoticsotkonotomiottarotterottosotyakouabeouchsoughsoughtouijaoukiaoulapounceoundsoundyoupheourieousedouselouserousesoustsoutbyoutdooutedoutenouteroutgooutlyoutreouzedouzelouzerouzesovalsovantovaryovateovensoversovertovestoveysovileovineovismovistovoidovoloovulaovuleovumsowchsowelsowensowersowghtowherowingowlerowletowlysownedownerowredowrerowresowsedowsenowserowsesoxaneoxansoxbowoxboyoxeasoxensoxersoxeyeoxflyoxideoxidsoximeoxlipoxmanoxteroxylsoyanaoyersoyezsoyletozansozarkozenaoziasozonepaagepaalspaardpaarspaauwpabaspablopacaspacaypacedpacerpacespachapachtpachypackspacospactspacuspadarpaddapaddypadgepadlepadowpadrepaduspaeanpaeonpaganpagaspagedpagerpagespagodpaguspahaspahespahispahmipahospaidspaienpaikspailspainspaintpaipspairspaisapaisepalarpalaspalaupalaypalchpaleapaledpaleopalerpalespaletpalispallapallipallspallupallypalmapalmopalmspalmypalospalpipalpspalsypaltapaltspaluspalyspamirpampapanakpanaxpancepanchpancypandapandspandypanedpanelpanerpanespangipangspanicpanimpanispankspannapannepanospansepansypantapantopantspantypanympaolapaolopaonspapalpapaspapawpapedpaperpapespapeypapiopappipappypapuapapyrpaqueparahparamparaoparasparchpardepardopardsparedparelparenparerparespargepargoparisparkaparksparkyparleparlyparmaparolparraparrsparryparseparsipartopartspartyparuspasanpaschpasespashapashmpashspasispaskspasmopaspypassepassopastapastepastspastypasulpataopataspatchpatedpateepatelpatenpaterpatespathspathypatinpatiopatlypatospatsypattapattepattupattypatuspatyspaugypaulapaulspaumspaunepaupspausepautspauxipavanpavedpavenpaverpavespaviapavidpavinpavispavonpavospavyspawerpawkspawkypawlspawnspaxespayedpayeepayenpayerpayespaynipaynspayorpaysepbsespeacepeachpeagepeagspeaispeakspeakypealspeanspearlpearspeartpeasepeasypeatspeatypeavypebanpebaspecanpeccopechspechtpeckspeckypecospeculpedalpedaspedeepedespedispedospedropedumpeecepeedspeekspeelepeelspeenspeeoypeepspeepypeerspeertpeerypeevepegaspeggypegmspehospeinepeinspeisepekanpekedpekerpekespekinpekoepelaspeledpelerpelespelewpelfspellspelmapelonpeltapeltspeluspenalpencependapendspengopenispenkspennapennipennypensypentapentspeonspeonypepospeppypepsipercaperceperchpercyperduperdyperedperelpererperesperilperisperitperksperkyperlaperlepermspernsperrypersepertspertyperunperusperyspesahpesaspesedpeserpesespeskypesospestepestopestspetalpetarpetedpeterpetespetitpetospetrepetropetrspettopettypeuhlpeulspeweepewetpewitpewyspfalzpfuispfundphacaphaetphagephanephanopharepharophasephasmphealphebepheerphenephenypheonphewsphialphillphilophilsphitsphizsphloxphobyphocaphohsphomaphonephonophonsphonyphoosphoraphorephosephotophotsphrenphtorphutsphylaphylephymaphysaphytophyzspiabapialspianopianspiastpicaepicalpicaspiceapicedpicerpicespichipicispickspickypiclepicospicotpicrapictspiculpicuspidanpiecepiedspiendpienopienspierspietapietepietspietypiezopiffspiggspiggypightpiglypigmypikaspikedpikelpikerpikespikeypikispiklepikyspilarpilaupilchpileapiledpilerpilespilinpilispillspilmspilmypilonpilotpilumpiluspilwepilyspimanpimaspimpspinalpinaspinaxpinchpindapindspindypinedpinerpinespineypingspinicpinkspinkypinnapinnypinonpinospintapintepintopintspinuspinylpinyspionypiotrpiotspiouspioxepipalpipaspipedpiperpipespipetpipilpipispipitpippypiprapipyspiquepiraipiriepirlspirnspirnypirolpirospirrspirrypisanpisaypiscopisedpiserpisespishspishupiskspiskypisospistepistspisumpitaspitaupitchpithspithypitonpittapityspiuripivotpixespixiepixyspizedpizerpizespizzaplaceplackplagaplageplaidplainplaitplaksplaneplangplaniplankplanoplansplantplapsplashplasmplassplateplatsplattplatyplaudplayaplaysplazapleadpleaspleatplebeplebspleckpledspleinpleneplenypleonpleshpleteplewsplexspleyspleytplicapliedplierplimsplinyplittploatploceplockplocsplodsplombplookplopsploteplotsploukploutplowsployspluckpludspluffplugsplumaplumbplumeplumpplumsplumyplunkplupspluriplushplutoplyerpnyxspoachpoakepoakspobbypocanpochepockspockypocospodalpodaspoddypodexpodgepodgypodospoemspoesypoetspoggepoggypogospogyspohaspohespohnapoilspoilupoindpointpoisepoizepokalpokanpokedpokerpokespoketpokeypokompokyspolabpolarpoledpolerpolespoleypoliopolispolkapolkspollspollypolospoltspolyppolyspomakpombepombopomedpomelpomerpomespomeypommepommypomospompapompsponcaponcepondopondspondyponedponerponesponeypongapongopongsponjapontopontspontyponyspooaspoochpoodspoofspoohspookapookspoolipoolspoolypoonspoopspoorspootspopalpopedpoperpopespopetpoppapoppyporalporchporedporerporesporgeporgyporiaporksporkyporosporrsporryportaporteportoportsportyporusporysposcaposedposerposesposeyposhspositpossepostsposyspotchpotedpoterpotespotoopottopottspottypoucepouchpoufspoulppoultpoundpoupspourspoutspoutypowanpowenpowerpowpspoxespoxyspoyndpoyoupozedpozerpozespraampradspraedpraerpraespramepramspranaprankprasepratepratsprattprausprawnprayaprayspredepredypreefpreenpreesprepspressprestpreveprexypreysprialprianpriaspriceprichprickpridepridypriedpriefprierpriesprigsprillprimaprimeprimoprimpprimsprimyprineprinkprintprionpriorpriseprismprisspriusprivyprizeproalproasprobeprobsproddprodsproemprofsprogsproinprokeprollproneprongpronkproofproospropsproreproseprosoprossprostprosyproteprotoproudproveprowlprowsproxsproxypruceprudeprudypruedpruerpruespruhsprunepruntprutspryanpryerprysepsalmpshaspshavpshawpsoaspsorapsychpuanspubalpubespubicpubispucedpucelpucerpucespuckapuckspuddypudgepudgypudicpudsypuduspuerspuetspuffspuffypuggipuggypughspugilpuhespuistpuitspujaspukaspukedpukerpukespukkapukuspukyspulaspuledpulerpulespulexpulispulkapulkspullipullspulpspulpypulsepultspuluspulyspumaspumedpumerpumespumpspumyspunanpunaspunchpunctpungapungipungspungypunicpunkapunkspunkypunospuntapuntipuntopuntspuntypunyspuoyspupalpupaspupedpuperpupespupilpuppypurdypuredpureepurerpurespurgapurgepurimpurispurlspurrepurrspurrypursepursypuruspusespushspusilpussyputidputryputtsputtyputupputzspuxyspuyaspyalspychepyetspygalpygmypyicspyinspykarpykedpykerpykespylarpylaspylicpylonpynedpynerpynespyoidpyotspyralpyranpyredpyrerpyrespyrexpyrospyruspyxespyxiepyxisqeredqererqeresqerisqophsquabsquackquadequadiquadsquaffquagsquailquairquakequakyqualequalmquansquantquapsquarequarkquarlquarsquartquashquasiquassquataquatsquaukquavequawkquawsquaydquaysqubbaqubitqueakquealqueanquechqueckqueenqueerqueetqueghqueisquellquemequerlquernqueryquestquetsqueuequeysquibsquicaquicequichquickquidsquietquiffquilaquillquiltquinaquinkquinsquintquipoquipsquipuquiraquirequirkquirlquirtquishquitequitsquituquizsqungsquobsquodsquoifquoilquoinquoitquokequollquookquopsquotaquotequothquotsquranqurtiraadsraashrabatrabbirabicrabidrabinrabisrabotracasracedracerracesracherachsracksracleraconracysradarradasradderadedradekraderradesradiiradioradixradonrafedraferrafesrafferaffsrafikrafteraftsraftyragasragedragerragesraggyraghurahesrahulraiaeraiasraidsraifsrailsrainsrainyraipsraiserajahrajasrajivrakanrakedrakeerakelrakerrakesrakhsrakisrakitrakusraledralerralesralfsrallyralphramalramanramasramboramedrameeramerramesrametramexramieramisrammyramonramperampsramusranalranasranceranchranddrandsrandyranedraneeranerranesrangerangsrangyranidranisranksrannsrannyrantsrantyrapedraperrapesrapherapicrapidrapperaptsraredrarerraresrasasrasedrasenraserrasesrashsraspsraspyrasseratalratanratasratchratedratelraterratesratherathsratioratonrattirattyratwarauksrauliraulsraunsrauporavedravelravenraverravesravinravisrawlyraxesrayahrayanrayasrayedrayonrazedrazeerazerrazesrazoorazorrazzsreaalreachreactreaddreadsreadyreaksrealmrealsreamereamsreamyreapsrearmrearsreaskreasyreatareaverebabrebagrebanrebarrebecrebedrebegrebelrebiarebidrebobrebopreboxrebudrebusrebutrebuyrecapreccereccoreccyrecksreconrectarectirectorectsrecurrecutredanreddereddsreddyrededrederredesrediaredidredifredigredipredlyredosredoxredryredubreduereduxredyereedsreedyreefsreefyreeksreekyreelsreemsreensreesereeskreestreetsreeverefanrefarrefelreferrefitrefixreflyreftsrefutregalregelregesregetreggaregiaregiereginregleregmaregneregurrehesrehoereidsreifsreifyreignreimsreinareinsreitsrekisreknerelaprelaxrelayreletrelicrelikrelotrelysremanremapremedremerremesremexremisremitremixremopremueremusrenalrenayrendsrenegrenesrenetrenewrengsreninrenksrenkyrennerenterentsrenusreoilreownrepayrepegrepelrepenrepewrepicrepinreplyrepotreppsrereererigrerobrerowrerubrerunresawresayresedreseereserresesresetresewresexreshsresinresowrespsrestsrestyresueresunresupretagretanretaxretchretedretemreterretesretexretheretiaretieretinretipretroretryrettereubsreuelreulereumereunereuserevedrevelreverrevesrevetrevierevuerewaxrewedrewerrewesrewetrewinrewlerewmerewthrexenrexesreynsreyserhamnrheaerheasrheenrheicrheinrhemarhemerheumrhimerhinarhinerhinorhobsrhodarhoeorhombrhumbrhymerhymyrialsriantriataribanribatribbyribedriberribesricedricerricesriceyrichsrichtricinricksrickyridedridenriderridesridgeridgyriefsriemsriersrifedriferrifesriffiriffsrifisrifleriftsriftyrigelrightrigidrigolrigorrikksriledrilerrilesrileyrillerillsrillyrilysrimalrimasrimedrimerrimesrimeyrimpirimusrimysrinchrinderindsrindyrinedrinerrinesringeringsringyrinkarinksrinseriotsripalripasripedripenriperripesripuprisedrisenriserrisesrishirishsrisksriskyrispsrisseristsritasritedriterritesritzyrivalrivasrivedrivelrivenriverrivesrivetrixesrixysriyalroachroadsroamsroansroarsroastrobedroberrobesrobinroblerobotroburrocherocksrockyrocoaroctaroddsroddyrodedrodeoroderrodesrodgerodysroedsroersroeysroganrogerrogueroguyrohanrohobrohunroialroidsroilsroilyroinsrointroistroitsrokasrokedrokeerokerrokesrokeyrokysroledroleorolerrolesrolferolfsrollorollsromalromanromedromeoromerromesromicrompsrompurompyroncoronderondorondsronedronerronesrongarongsroninronneronnirontsroodsroodyroofsroofyrooksrookyroolsroomsroomyroonsroopsroosaroostrootsrootyrooveropedroperropesroppsropysroqueroralroricroridrorisrortyrorysrosalrosasrosedroselrosenroseoroserrosesrosetrosinrostsrosysrotalrotanrotasrotchrotedroterrotesrotgerotorrotosrotserottarotysroubsroudsrouedrouerrouesrouetrougeroughrougyrouksroukyroundrounsroupsroupyrouseroustrouterouthroutsrouxsrovedroverrovesrovetrowanrowdyrowedrowelrowenrowerrowetrownsrowtyrowysroxesroxieroxysroyalroyetroyneroytsrozumruachruanarubedruberrubesrubiarubinrubleruborrubusrubysrucherucksruckyrudasruddsruddyrudedruderrudesrudgerudysruensruersrufferuffsrufolruftsrufusrugasrugbyruggyruginruingruinsrukhsruledrulerrulesrullsrulysrumalrumanrumborumenrumexrumlyrummyrumorrumpsrunbyrunchrundirunedrunerrunesrungsrunicruninrunnyruntsruntyrupasrupeerupiarupieruralrurusrusasrusedruserrusesrushsrushyrusinrusksruskyrusmarusotrustsrustyrutasrutchruthsruticrutinruttyrutylruvidruxesryalsrybatryderryensrymedrymerrymesryndsryntsryotsrypedryperrypesrysesryshsrythssaadhsaadssaanssabalsabansabassabedsabersabessabiasabiksabirsablesablysabotsabrasabresabzisacaesacarsackssacossacrasacresacrosaddasadedsadersadessadhesadhssadhusadicsadiesadlysadossadrssafarsafedsafensafersafessafissaftssagaisagassagedsagersagessaggysagossagrasagumsagussagyssahebsahessahhssahibsahmesahossahuisaicssaidisaidssaifysaigasaiidsailssailysaimssaimysainssaintsaiphsaipssairssairysaitesaithsaivasajousakaisakassakedsakelsakersakessakhasakissaktisaladsalalsalamsalarsalatsalaysalebsaledsalepsalersalessalicsalixsallesallysalmasalmisalmosalmssalolsalonsalpasalpssalsesaltasaltssaltysaluesalvasalvesalvosalvysamajsamalsamansamassambasambosamedsamelsamensamersamessamhssamirsammysampisampssanaisanctsancysandssandysanedsanersanessangasangssangusankssannysansisantasantosantssapansapassapeksapidsapinsaplesaporsapossappysaqibsarafsarahsaransarassarcosardssaredsareesarersaressargosarifsaripsarissarkssarnasarnssarodsaronsarossarposarrasarsasarsesarsisartssaruksarussasansasassashssasinsassesassysatansatedsatersatessatinsatlesatyrsaucesaucysaufssaughsauhssaukssauldsaulssaultsaumssaunasaurasaurssaurysautesautssautysauvesavedsaversavessavinsavorsavoysavvysawahsawansawedsawersawnssawtssaxedsaxersaxessaxonsayalsayassayersayidsayndsazenscabsscadsscaffscalascaldscalescallscalpscaltscalyscampscamsscansscantscapescapsscardscarescarfscarnscarpscarsscartscaryscasescatescathscatsscattscaulscaumscaupscaurscautscawdscawlscawssceatscenascendscenescentscernschahschosschuhschwascianscifiscindscinkscionsciotscisesclavsclawsclersclimscoadscoatscobsscoffscogsscokescolbscoldscolescommsconescoonscoopscootscopascopescopsscorescornscotescothscotsscottscoukscoupscourscoutscovescovyscowlscowsscrabscraescragscramscranscrapscratscrawscrayscreescrewscridscrimscrinscripscritscrobscrodscrogscrooscrowscrubscrufscrumscrysscudiscudoscudsscuffscuftscugssculkscullsculpscumsscunsscupsscurfscursscusescutascutescutsscyedscyerscyesscyldscylescythscytssdainseahsseakssealsseamsseamyseanssearssearyseatsseaveseavyseaxssebassebatsebicsebumseccosechesechssecksseclesecossecresectssedansedatsedersedgesedgysedumseechseedsseedyseegeseeksseelsseelyseemsseensseenuseepsseepyseersseethseetssegarseggesegnosegolsegosseguesehyoseidsseighseineseintseiseseismseitsseityseizesekarsekedsekersekessekosselahselchseldsseledselerselesselfssellasellisellssellyseltsselvaselveselyssemedsemensemersemessemicsemissenamsencesencisendssengesennasenorsensasensesensosentssenzasepadsepalsepiasepicseponsepoyseptaseptiseptssequaserabseracseraiseralserasserauserawserbsseredserehsererseresserfssergesericserieserifserinserioserissermoseronserosserowserraserrsserrysertasertsserumserutserveservoseryesesiasesmasessasestisetaesetalsetasseteesetensethssetimsetonsettosettssetupseughsevenseversewansewedsewelsewensewersewessewinsewnssexedsexessexlysextosextssexysseyedseyenseyerseyesseyhsseyndseyntsfootsgadsshabsshackshaddshadeshadsshadyshaftshagsshahishahsshaikshailshaisshakashakeshakoshakushakyshaleshallshalmshaltshalyshamashameshamsshaneshangshankshansshantshapeshapsshapyshardsharesharisharksharnsharpshashshatsshaulshaupshaveshawlshawmshawnshawsshawyshayssheafshealsheanshearsheassheatshedssheedsheensheepsheersheessheetsheiksheilshelasheldshelfshellshelsshemushendshengshensshentsheolsherdshernsherssheteshethshetsshevashewashewnshewsshiahshiceshideshiedshielshiershiesshiftshihsshikoshiksshilfshilhshillshilyshimsshinashineshinsshinyshipsshireshirkshirlshirrshirtshishshisnshistshitashiveshivsshivyshluhshlusshoadshoalshoarshoasshoatshockshodeshodsshoedshoershoesshogishogsshojishojosholasholeshonashoneshoodshooishookshoolshoonshoopshoorshoosshootshopsshoqsshoreshorlshornshorsshortshoryshoteshotsshottshousshoutshoveshownshowsshowyshoyashrabshrafshragshramshrapshredshreeshrewshripshrogshrowshrubshrugshtikshubashuckshudeshuffshugsshulsshuneshunsshuntshureshurfshushshuteshutsshyamshyershylysiagasiakssialssiamssibbysibylsiccasicedsicelsicersicessichssickssiclesidassidedsidersidessidhesidissidlesidthsidyssiegesienasierssieursievasievesievysifacsifedsifersifessiftssighssightsigilsiglasigmasignssikarsikassikedsikersikessiketsikhssilassiledsilensilersilessilexsilkssilkysillssillysilossiltssiltysilvasilylsimalsimarsimassimedsimersimessimiasimonsimpssinaesinalsinassincesinchsindisindssinedsinersinessinewsingesinghsingssinhssinicsinkssinkysintosintusinussiolssionssiouxsipedsipersipessipidsipyssiredsirensirersiressirihsirissirkisirkysirocsirtssirupsisalsisedsiselsisersisessishssisississusissysistssitaositarsitassitchsitedsitersitessithesithssitiositkasittasitussiumssiusisivansivassiversiwansiwinsixersixessixtesixthsixtysizalsizarsizedsizelsizersizessizyssizzssjaakskaffskagsskainskairskaldskallskalsskareskarsskartskateskatsskawsskeanskeedskeegskeelskeenskeerskeesskeetskefsskegsskeifskeinskelfskellskelpskelsskempskeneskensskeosskepsskereskerssketeskewlskewsskewyskeysskiceskidiskidsskiedskierskiesskieyskiffskiftskillskilsskimeskimpskimsskinkskinsskipsskirlskirpskirrskirtskiteskitsskiveskivsskoalskoosskoutskuasskuedskuerskuesskulkskullskulpskunkskunsskuseskuteskyedskyerskyesskyeyskyreslabsslacksladesladsslaedslaerslaesslagsslaieslainslaitslakeslakyslampslamsslaneslangslankslantslapeslapsslareslartslashslateslathslatsslattslatyslaumslaveslavislavsslawsslaysslazyslebsslecksledssleedsleeksleepsleersleessleetsleidslentslepssleptsleteslewssleyssliceslichslickslideslidssliksslilyslimeslimsslimyslineslingslinkslipeslipsslirtslishsliteslitsslivesloamsloansloatslobsslockslodssloedsloersloesslogsslokaslokesloneslonkslonssloomsloopsloosslopeslopsslopyslorpsloshsloteslothslotsslourslowhslowssloydslubssludssludysluedsluersluesslugssluigsluitslumpslumsslungslunkslurpslursslushslutsslylyslypesmacksmaiksmallsmalmsmaltsmarmsmartsmashsmazesmearsmeedsmeeksmeersmeessmeirsmellsmeltsmerksmethsmewssmichsmiftsmilesmiltsmilysmirksmitesmithsmitssmittsmocksmogssmokesmokysmoltsmooksmoorsmoossmootsmoresmotesmoussmoutsmugssmurrsmurssmusesmushsmutssmythsnabssnacksnaffsnafusnagssnailsnakesnakysnapesnapssnapysnaresnarksnarlsnarssnarysnastsnathsnawssneadsneaksneapsnebssnecksnedssneedsneersneessnellsnerpsnetssnewssnibssnicksnidesniffsniftsniggsnigssnipesnipssnipysnirlsnirtsnitesnivysnobssnocksnodssnoeksnoffsnogasnogssnokesnoodsnooksnoopsnootsnopssnoresnorksnortsnotssnoutsnowksnowlsnowssnowysnubssnucksnuffsnugssnumssnupssnurlsnurpsnurssnurtsoakssoakysoalssoamssoapssoapysoarssoarysoavesobbysobersocedsocersocessochtsociisockssockysoclesocossodassoddysodersodicsodiosodomsodyssofarsofassofiasofissoftasoftssoftysogassogersogetsoggysohessohossoilssoilysojassojersokassokedsokensokersokessokossolansolarsolassolaysoldisoldosoldssoleasoledsolensolersolessolfasolidsoliosolissolodsolonsolossolumsolussolvesolyssomajsomalsomassomedsomersomessommasomnesonarsoncysondesondssongosongssongysonicsonjasonkssonlysonnysonsysookesookssookysoolssoonssoordsootesoothsootssootysopedsopersopessophisophssophysoporsoppysoprasoralsorassorbssordasordssoredsoreesorelsorersoressorexsorgosorissornssorrasorrysortssortysorussorvasorwesoryssosessoshssosiasosossotedsotelsotersotessothesothosotiesotiksotilsotolsoucesoudssoughsoukesoulssoulysoumssoundsounesounssoupssoupysourssourysousesouthsoutssowansowarsowcesowelsowersowlesowlssownesownssowsesowtesowtssoyassoylesoyotsozinspaadspacespackspacyspadespadospadsspaedspaerspaesspahispaidspaikspakespaksspakyspaldspalespallspaltspamsspanespangspankspannspanssparesparksparmsparsspartsparyspasmspassspatespatsspavespawlspawnspawsspaysspeakspealspeanspearspecespeckspecsspedsspeedspeelspeenspeerspeetspeirspekespelkspellspeltspendspentspeossperespermspersspetsspewsspewyspexssphexspialspicaspicespickspicyspiedspielspierspiffspigsspikespikyspilespillspiltspinaspinespinkspinsspinyspirespirospirtspiryspisespissspitespitsspitzspivssplatsplayspletsplitspockspodespoilspokespokyspolespongsponkspoofspookspoolspoomspoonspoorspootsporesporssportsposhspotsspoutspradspragspratsprayspreespretsprewsprigspritsprodspruesprugsprysspudsspuedspuerspuesspugsspukespumespumyspungspunkspunsspurlspurnspursspurtsputasputesputsspyerspynesquabsquadsquamsquatsquawsquibsquidsquinsquirsquitsrimssrutistaabstabsstackstacystadestaffstagestagsstagystaiastaidstailstainstaiostairstakestalestalkstallstalsstampstamsstandstanestangstankstansstantstapsstarestarfstarkstarnstarsstartstarystashstatestatsstaukstaunstaupstavestawnstawsstaysstchisteadsteakstealsteamsteanstechstedssteedsteeksteelsteemsteensteepsteersteesstegssteidsteiksteinstelastelestellstemastemsstendstengstenostensstentstepssteptsteresteristerksternsterostersstertstetsstevestewsstewysteysstianstibsstichstickstidsstifestiffstikestilestillstiltstimestimsstimystinestingstinkstintstionstipastipestirkstirpstirsstirtstitestithstivestivystoakstoasstoatstobsstockstodsstoepstoffstofsstogastogsstogystoicstokestolastolestomastompstondstonestongstontstonystoodstoofstookstoolstoomstoonstoopstoorstootstopastopestopsstorestorkstormstorsstorystoshstossstotestotsstounstoupstourstoutstovestowsstradstraestragstramstrapstrasstrawstraystredstreestrerstresstretstrewstreystriastridstrigstripstritstrixstromstropstrowstroystrubstruestrumstrutstruvstubbstubsstuckstudestudsstudystuedstuerstuesstufastuffstugsstukestullstulmstulpstumpstumsstungstunkstunsstuntstupastupestuppsturbsturksturtstussstutsstyanstycastyedstyerstyesstylestylostyxssuadesuagesuantsuavesubahsubersubrasuccisuchssuckssucresudansuddssuddysudicsudrasudsysuedesuentsuerssuetssuetysuevesuevisuffssufissugansugarsughssugihsugissuidssuinasuinesuingsuintsuistsuitesuitssuitysujissukeysukussulassuldssuleasulfasulkasulkssulkysullasullssullysulussumacsumaksumossumphsumpssunedsunersunessungssunilsunkssunnasunnisunnssunnysuntssunupsuomisupaisupassupedsupersupessuprasurahsuralsurassuratsurdssuredsurersuressurfssurfysurgesurgysurlysurmasurrasuryasusansusessusiesusissusussutorsutossutrasutussuumssuwedsuwersuwessuyogsuzansuzessuzyssvansswabsswackswadsswageswagsswainswaipswaleswalsswamiswampswamsswamyswangswankswansswapeswapsswardswareswarfswarmswartswashswateswathswatiswatsswaysswaziswealswearsweatswedesweepsweersweetswegoswellswelpsweltswepssweptswerdswichswickswiftswigsswileswillswimsswimyswineswingswinkswipeswipyswirdswireswirlswishswissswithswiveswizsswobsswolnswomsswoonswoopswopsswordsworeswornswoshswotsswownswowsswumsswungswuresybilsycedsyceesycersycessyconsyedssykedsykersykessyledsylersylessylidsylphsylvasymarsynchsyncssynedsynersynessynodsyredsyrensyrersyressyrmasyrtssyrupsythesythssyunstaalstaarstabbytabertabestabettabictabidtablatabletabogtabootabortabustabuttaccatacedtacertacestacettachetachstacittackstackytacsotactstadedtadertadestaelstaenstaffytafiataftstagaltaggytaguatahastahiltahintahrstahuataichtaigatailstailytainotainstainttaipitaipotairatairntaisetaitstajiktakaotakartakedtakentakertakestakintaktstakustakyrtakystalaktalaotalartalastalcstaldstaledtalertalestalistalkstalkytallstallytalmatalontalpataluktalustamastambotamedtamertamestamiltamistammytampstamultamustanaktanantanastandytanedtanertanestangatangitangotangstangytanhatanhstaniatankatankstanoatanostansytantitantstanyatanzytapastapedtapentapertapestapettapiatapirtapistapoatappatapultapustaquataraftaraitarastarautardotardytareataredtareqtarertarestarfatargetarietarintaristarmitarnstaroctaroktarostarottarpstarretarritarrstarrytarsetarsitarsotartstarvetascotasestashstaskstassetastetastotastytasustatartatchtatedtatertatestathstatietatoutattatattstattytatustaubetaulataulitaumstaunstaunttaupetaupotauritaurstautstavedtavertavestavystawastawertawgitawietawnstawnytawpitawsetaxedtaxeltaxertaxestaxistaxontaxortaxustaxystayertayirtayratazeltaziatazzatcarttcawitcelltchaitchedtchertchestchistchustchwiteachteadeteadsteaerteaeyteakstealsteamsteansteapstearstearttearyteaseteasyteatsteatyteaveteazetebettebustecastechstechytecksteclatecontecostecumtedasteddytedgeteeksteelsteemsteendteensteenyteersteestteethteetsteetyteffsteguateheeteianteilsteindteineteinttejontejustekketekyatelarteledteleitelertelestelictelistellstelltteltstelyntemantemastembetembutemintemnetempetempitempotempstempttemsetenaitenchtendstenedtenertenestenettengstenguteniateniotennetennotennutenontenortensetenthtentstentytepaltepeetepidteporterapterasterceterekterettereuterinteristermatermsternaterneternsterpsterraterriterryterseterzotestatesteteststestytetchtetedteteltetertetestethstetontetratettytetumteukstewantewastewedteweltewertewittewlytexantexastextsteynetezesthackthadsthaisthaksthanathanethankthanstharftharmtharsthatnthatsthavethawnthawsthawytheahtheastheatthebsthecatheedtheektheertheestheettheftthegntheirthemathemethemsthenstheostheowtheretherfthermthesethetathewsthewytheysthickthiefthighthigsthilkthillthinethingthinkthinsthiolthiosthirdthirlthirsthirtthisnthobsthofsthoftthoketholetholithonethongthonsthoomthoosthorethornthorothorpthorsthortthosethoththousthowlthowsthowtthramthrapthrawthraxthreethrewthridthripthrobthroethropthrosthrouthrowthrumthrusthruvthuanthudsthugsthujathulethulrthumbthumpthungthuocthurlthurmthurtthuyathymethymythyrotiamstiangtiaostiaratiarstibbutibbytibettibeytibiatibioticalticcaticedticerticestickstickyticultidaltiddetiddytidedtidertidestidystiedstienstierstiffstiffytiftstigedtigertigestighstighttigretiguatikedtikertikestikistikkatikortikurtikustildatildetiledtilertilestiliatillstillytilthtiltstiltytimaltimartimbetimbotimedtimertimestimidtimnetimontimortimostimurtinastincttindstineatinedtinertinestinettingetingitingstinkstinnetinnitinnytinostintatintotintstintytinystioustipedtipertipestipletippytipsytipuptiredtirertirestirlstirmatirontirostirrstirvetisartisestisictisrititantitartitedtitertitestithetithstitistitletitretittytitustivertivystiwaztizastizzytlacotmematoadstoadytoagstoasttoatstobastobedtobertobestobietobittobystockstocostodastodaytoddstoddytodeatodedtodertodestodostodustodystoedstoffstoffytoftstofustogastogedtoghttogtstoguetohertohewtohostoilstoisetoitstoitytokaytokedtokentokertokestokintokostolantolastoldotoldstoledtolertolestollstollytoltstolustolyltomantomastombetombstomedtomertomestomintommytonaltonedtonertonestongatongetongotongstonictonkstonnatonnetontotonustonystookstoolstoomstoonatoonstoopstooshtoothtootstopautopaztopedtopeetopektopertopestopettophstopiatopictopistopostoppytopsltopsytoquetorahtoraltorantorastorchtorcstoredtorertorestorettorictoriitormatornstorostorsetorsktorsotortatortstorustorvetorystosedtosertosestoshstoshytoskstossytostotoststosystotaltotastotedtotemtotertotestotostottytotumtotystouchtoughtougstouldtoupstourntourstousetousytoutstouzetovahtovartowaitowantowdstoweltowertownstownytowystoxastoxestoxictoxintoxontoyertoyontozedtozeetozertozestozystrabutracetracktracttracytradetradstradytragitragstrahstraiktrailtraintraistraittramatrametramptramstranktranstranttrapatrapetrapstrashtrasstrasytravetrawltraystreadtreattreedtreentreertreestreeytrefstrekstrematrendtrenstrenttresstresttretstrewetrewstreystriadtrialtriastribetribotricatricetricktridetriedtriertrifatrigstriketrilltrimstrinetrinktrinstriortriostripetripstripytristtritetrixstrixytroadtroattrocatrocktrocotrodetrodstrofttrogstroictroketrolltromptronatronctronetronstrooptroottropetrothtrotstroultrouttrovetrowltrowstroystrubstrubutrucetrucktrudytruedtruertruestrufftrugstrulltrulytrumptrunktrunstrushtrusstrusttruthtrymatrypatrypstrysttrytstsarstsebetseretshistsiastsinetsubatsubotsugatsumatsunstuanstuarntuarttuathtubaetubaltubartubastubbatubbytubedtubertubestubigtubiktucantucettuchstuckstuckytucumtudeltudortuetstufantufastuffstuftstuftytugantuguituikstuismtukedtukertukestukratulastuledtulertulestuliptulletullstulsitulustumedtumertumestumidtummytumortumpstunastuncatundstunedtunertunestungatungotungstunictunkstunnatunnytunostunustunystupaitupektupiktupistuqueturboturbsturcoturdsturfsturfyturgyturioturisturkiturkoturksturmaturmsturnsturpsturrsturseturustushetushstuskstuskytutedtuteetutertutestuthstutintutlytutortuttituttytutustuumstuwistuxestuzastuzestuzlatwaedtwaertwaestwaintwaletwalstwalttwanatwangtwanktwanttwatstwaystweagtweaktweedtweegtweeltweentweertweestweettweiltweretwerptweystwicetwicktwigstwilltwilttwinetwinktwinstwinytwiretwirktwirltwisttwitetwitstwixttyalltychetydietydystyeedtyeertyeestyerstygertyightyingtykedtykentykertykestylertylustympstyndstynedtynertynestynystypaltypedtypertypestyphatypictypostyppstypystyrantyredtyrertyrestyrostyrrstystetythetytostzaamtzarsuangsuaupeuayebubiisucalsucheeuckiaudalsudasiudderudelludicsudishudsesughesuglysugricuhlanuhllouiguruilysuinaluintaukaseulansulcerulemaulexsullasullerulletulmiculminulmosulmusulnadulnaeulnarulnasuloidultrauluasuluhiululaululuulvanulvasumauaumbedumbelumberumbesumbleumbosumbraumbreumiakumiriumphsumptyunactunaddunalsunamiunamounaptunarkunarmunaryunausunbagunbarunbayunbedunberunbesunbetunbidunbitunbogunbowunboxunboyunbuduncapuncasuncedunceruncesunciauncisuncleuncosuncoyuncusuncutundamundedundenunderundesundidundigundimundogundonundosundryundubundueundugundyeundysunethuneyeunfarunfedunfewunfitunfixunfurungagungetungkaungodungotungumunhadunhapunhatunhexunhidunhitunhotuniatuniceuniedunieruniesunifyuninnunionuniosuniteunitsunityunjamunkedunkenunkerunkesunketunkeyunkidunkinunkleunlapunlawunlayunledunletunlidunlieunlitunmadunmanunmetunmewunmixunnewunnununodeunoilunoldunonaunornunownunpayunpegunpenunpinunpotunputunramunrayunredunridunrigunripunrowunrraunrununsadunsayunseeunsetunsewunsexunshyunsinunslyunsonunstyunsununtapuntaruntaxuntieuntiluntinuntopuntosuntysuntzsunurnunuseunwanunwaxunwebunwedunwetunwigunwitunwonunzedunzenunzerunzesuparmupbarupbayupbidupbuyupcryupcutupdosupdryupeatupendupflyupgetupgosuphafupherupjetuplasuplayuplegupmixuponsupperuppopupridupripuprunupsetupseyupsitupsunupsupuptieupupaupwaxupwayupyaturaliuralsuransuraosurareurariuraseurateurbanurbicurdedurdeeurderurdesurdusurealureasuredoureicureidurenaurenturetsurgedurgerurgesuriahurialurianuriasuricsurielurimsurineuriteurithurlarurledurmanurnaeurnalurnasuroxsurrysursalursasursesursidursonursukursusurubuurucuurvasusageusantusarausarsusedsuseeduseeruseesusentusersushakusherushesuskokusneausnicusqueusterusualusunsusureusurpusuryutahsutaisutchsutchyuteesuteriutiasuticautickutileutrosutrumutsukutterutumsuvalsuvateuvealuveasuvicsuvidsuvioluvitouvrouuvulauvveruzansuzarauzbakuzbeguzbekuzemavachevacoavadedvadervadesvadimvadysvagalvagasvagedvagervagesvaguevagusvailsvainsvairevairsvairyvajravakiavakilvaledvalervalesvaletvalidvalisvallsvalmyvalorvalsavalsevaluevalvavalvevalylvampsvancevandavanedvanervanesvangsvanirvantsvapidvaporvaranvarasvardavardyvarecvaredvarervaresvarisvarixvarksvarnavarusvarvevarysvasalvasasvasedvaservasesvastsvastyvasumvasusvaticvaudyvaultvauntvautsvautyvayusvealsvealyvedasveddavedicvedroveensveepsveersveeryveganvegasvehmevehmsveilsveilyveinsveinyvejozvelalvelarvelasveldtveledvelervelesvelicvellsvelosveltevelumvenalvenasvendsvenedvenewveneyvengevenieveninvenomventsvenuevenusvepseverasverbsverbyverdsverekvergevergiverisvernsverpaverreverseversoverstvertsvertuverveverysvesedveservesesvespavestavestsvetasvetchvetosveuvevexedvexervexesvexilvextsvhookviagevialsviandviaryvibexvibixvicarvicedvicervicesviciavickivicksvickyvidedvideovidervidesvidryviduavidyaviersviewsviewyvifdavigasvigiavigilvigorvijaovijayvilasvildsviledvilervilesvilisvillavillevillivillsvimenvinalvinasvincevineavinedvinervinesvinicvinnyvinodvinosvintavintsvinumvinylvinysviolavioleviolsvioxxviperviralvirasviredvireovirerviresvirgavirgevirgoviridvirlsvironvirtuvirusvisasvisedviservisesvisievisitvisnevisonvisorvistavistovitalvitasvitisvitoevittaviuvavivasvivaxvivdavivedvivekvivervivesvividvixenvizesvizirvizorvlachvleisvmothvoarsvocalvodkavoetsvoglevoguevogulvoicevoidsvoilevolarvoledvolervolesvoletvolgevolowvoltavoltivoltsvolvavomervomitvotalvotasvotedvotervotesvouchvougevoulivowedvowelvowervoxesvoyolvraicvuggsvuggyvughsvulnsvulvavycedvycervycesvyingwaacswaagswaapawaarswaasiwabbywabedwaberwabeswabiswacedwacerwaceswackewackswackywacoswaddswaddywadedwaderwadeswadiswadnawadyswaegswaerswafdswaferwaffswaftswaftywagedwagelwagerwageswaggywagonwaheswahoowaidswaifswaiftwaikswailswailywainswairdwairswaisewaistwaitswaivewakanwakaswakedwakenwakerwakeswakfswakhiwakifwakonwakyswaldswaledwalerwaleswaliswalkswallswallywalmswalshwalthwaltswaltywaltzwalwewalyswamedwamelwamerwameswampswamuswandswandywanedwanerwaneswaneywangawangowangswanlewanlywannawannywantswantywanyswanzewapedwappowappswarchwardswaredwarerwareswarfswarkswarlswarlywarmswarnswarntwarpswarrewarriwarrywarsewarstwarthwartswartywaruawarvewaryewaryswasatwascowasedwaselwaserwaseswashowashswashywasirwasntwaspswaspywastewastswastywatapwatchwaterwathswattswauchwaufswaughwaulswaunswaupswaurawaurswauvewavedwaverwaveswaveywavyswawahwawaswawedwawelwawerwaweswawlswaxenwaxerwaxeswaxyswayaowayedwaykswaynewazirweaksweakywealdwealsweamsweanswearswearyweasyweavewebbyweberwechtwededwederwedeswedgewedgyweedaweedsweedyweeksweelsweelyweensweenyweepsweepyweeshweetsweezeweftsweftywegasweighweirdweirsweismweivewekaswekauwekiswelchweldsweledwelerweleswelewwelfswelkswellswellywelshwelteweltswenchwendewendiwendswendywenedwenerweneswenliwennywentswepenweptsweredwererwereswerfsweriswerkewerkswernswerrewerstwertswesedweserwesesweshswesilwestewestswestywetaswetlywevedweverweveswevetwevilwexesweyleweyvewezenweznswhaapwhackwhalawhalewhallwhalmwhalpwhalywhamewhampwhamswhandwhangwhankwhanswhapswharewharfwharlwharpwharswhartwhasewhatawhatswhaukwhaulwhaupwhaurwhauswhealwheamwheatwheedwheelwheemwheenwheepwheerwheeswheftwheinwhekiwhelkwhelmwhelpwhenswherewherswhetswhewlwhewswhewtwheyswhibawhichwhickwhidswhiffwhiftwhigswhilewhilkwhillwhilswhimswhinewhingwhinswhinywhipswhiptwhirlwhirswhishwhiskwhispwhistwhitewhitswhitywhizswhoaswholewhomswhonewhoofwhoopwhooswhootwhopswhorewhorlwhortwhosewhosowhotswhudswhuffwhulkwhunswhupswhurswhurtwhushwhutewhuzswhyoswiccawicedwicerwiceswichswichtwickewickswickywiddywidedwidenwiderwideswidowwidthwiduswidwewieldwierswierywifedwiferwifeswifiewiganwiggswiggywightwikedwikerwikeswikkewildswiledwilerwileswilgawilkswillswillywilnewiltswilwewilyswimedwimerwimeswimpswincewinchwindswindywinedwinerwineswingswingywinkswinlywinnawintswinyswinzewipedwiperwipeswirdswiredwirerwireswirlswiroswirrawirrswiryswisedwisenwiserwiseswishawishswishtwislywispswispywissewistewistswitanwitchwitedwitenwiterwiteswithewithswithywittswittywivedwiverwiveswiyatwiyotwizenwizeswlokawoadswoadywoakswoaldwoanswodedwodenwoderwodeswodgewodgywoftswofulwoibewokaswokedwokerwokeswoldewoldswoldywolfswollewollswolofwolvewomanwombswombywomenwonedwonerwoneswongawongswonkywonnawontswoodswoodywooerwoofswoofywookswooldwoolswoomswoonswooshwoosywootzwoozywopenwordswordyworedworerworesworksworkyworldwormswormywornsworryworseworstworthwortswostswotedwoterwoteswouchwoufswoughwouldwoulswoundwovedwovenwoverwoveswowedwowerwoweswowfswowkewowtswoxenwoxeswrackwrafswrampwrangwranswrapswrathwrawlwrawswrayswreakwreatwreckwrekewrenswrestwreyswrickwridewriedwrierwrieswrigswringwristwritewrithwritswrivewrokewrongwrootwrotewrothwroxswrungwrylywudgewuduswuggswulkswullswunnawurstwushswuspswustewustswuzuswuzzywydedwyderwydeswykedwykerwykeswylaswyledwylerwyleswyndswynedwynerwyneswynnswypedwyperwypeswyseswysonwytedwytenwyterwyteswythewyvedwyverwyvesxebecxemasxemedxemerxemesxeniaxenonxenosxenylxeresxericxerifxeroxxerusxiansxicakxiiisxinasxincaxipedxiperxipesxoanaxosasxraysxurelxviiixviisxxiiixxiisxxivsxxixsxxviixxvisxxxesxylanxylasxylemxyliaxylicxylolxylonxylosxylylxyridxyrisxystixystsyabasyabbiyabbyyabusyacalyaccayachtyadedyaderyadesyaffsyageryagisyaguayahanyahesyahooyahweyairdyairsyajedyajeryajesyajnayakanyakasyakinyakkayakutyalahyalbsyaledyaleryalesyalisyallayalusyamasyamelyamenyameoyammayampayamphyampsyananyanasyangsyanksyankyyapasyaplyyapokyaponyappsyappyyaquiyarakyarayyarbsyardsyaredyareryaresyarkeyarksyarlsyarlyyarmsyarnsyarrsyarthyarusyasesyashtyasnayatedyateryatesyatisyaudsyauldyaulpyaulsyaupsyavasyawdsyawlsyawnsyawnyyawpsyawysyayasyazooyciedycieryciesydaysydradyeadsyeahsyeansyearayeardyearnyearsyeastyeatsyededyederyedesyeelsyeggsyeldsyelksyellsyelmsyelpsyeltsyemanyemenyendsyenisyerbayerbsyerdsyeredyereryeresyergayerksyerneyernsyerstyerthyesedyeseryesesyesosyessoyestsyestyyetasyethsyeuksyeukyyevedyevenyeveryevesyewenyexesyezdiyezesyezzyyfereygapoyghedygheryghesyieldyiftsyighsyillsyiltsyinceyinstyirdsyirksyirmsyirnsyirrsyirthyisesyitedyiteryitesyivedyiveryivesylikeymelsynowsyobisyoccoyocksyodedyodelyoderyodesyodhsyodleyogasyoghsyoginyogisyoickyoitsyojanyokedyokelyokeryokesyokysyoldsyolksyolkyyollsyomeryomudyondsyonisyontsyooksyoopsyoredyoreryoresyorksyotedyoteryotesyoudsyouffyoulsyoungyoupsyournyoursyouseyouthyouveyouzeyovenyowedyoweryowesyowieyowlsyowtsyoxesyquemyraftyrensysameyuansyucasyuccayuchiyucksyuckyyuensyuftsyugasyuhesyuitsyukedyukeryukesyukisyulanyuledyuleryulesyumanyumasyummyyuncayunxsyuponyuppyyurakyurokyurtayurtsyurukyusesyutusyuxesyvelsywarszabrazabtizaccozachszaimszainszamanzamaszambozamiazandezantezantszanyszanzezapaszapuszaquezarfszarpszatiszaxeszayatzayinzealszebeczebrazebubzebuszeedszeinszeismzeistzekedzekerzekeszemiszemmizemnizendszenikzenuszerdazermazeroszestszestyzetaszhmudziarazibetziegaziffsziharzillazimbizimbszimmezimmizincozincszinedzinerzineszingszinkszinkyzionszipaszippyziraizirakziraszircozitiszizelziziazizzszlotyzmudzzoboszoccozoclezocorzoealzoeaszoganzogoszohakzoharzoicszoidezoidszoismzoistzokorzollezollszombizonalzonarzonaszonedzonerzoneszoniczontazooidzookszoomszoonszopedzoperzopeszoquezorilzorrozosmazowiezubrszuchezuddazuluszumiczuniszuzaszygalzygaszygonzymedzymerzymeszymiczymin";
const JW_FEST=["santa","merry","carol","elves","frost","snowy","holly","candy","light","angel","bells","gifts","cheer","feast","jolly","sleds","gnome","cocoa","stars","flake","icing","treat","scarf","boots","skate","slope","chill","glove","fudge","glows","peace","kings","choir","organ","wraps","socks","plaid","pines","cedar","trees","lodge","cabin","igloo","polar","north","reins","comet","cupid","vixen","dolls","drums","gravy","roast","spice","cider","punch","mince","flame","blaze","white","sleet","parka","mitts","songs","wafer","ember","magic","cards","skier","glaze","myrrh","robin","goose","fairy","teddy","night","train","hotel","plane","route","visit","tours","guide","paris","trams","ferry","coach","beach","coast","river","tower","abbey","opera","plaza","money","coins","seats","track","rails","trips","globe","world","views","photo","husky","crepe","moose","camel","dunes","metro","euros","dubai","sauna","rhine","wawel","wurst","zloty","spire","stall","taxis","buses","atlas"];
const JW_TRIPW=["train","hotel","plane","route","visit","tours","guide","paris","trams","ferry","coach","beach","coast","river","tower","abbey","opera","plaza","money","coins","seats","track","rails","trips","globe","world","views","photo","husky","crepe","moose","camel","dunes","metro","euros","dubai","sauna","rhine","wawel","wurst","zloty","spire","stall","taxis","buses","atlas"];
const JW_NY=["party","happy","clock","years","toast","count","fizzy","dance","music","spark","start","fresh","goals","flute"];
const JW_COMMON=["about","above","actor","adore","after","again","agree","alarm","album","alert","alive","alley","allow","alone","amber","ample","apple","arena","aroma","arrow","aside","award","aware","bacon","badge","baker","basic","basin","batch","beard","beast","begin","bench","berry","birth","black","blame","blank","blend","bless","blind","block","bloom","board","boast","bonus","boost","booth","brain","brave","break","brick","bride","brief","bring","broad","brook","brown","brush","build","bunch","burst","cable","canal","cargo","catch","chain","chair","chalk","charm","chart","chase","cheap","check","chess","chest","chief","child","chime","chips","chord","claim","class","clean","clear","clerk","click","cliff","climb","clock","close","cloth","cloud","clown","coral","couch","count","court","cover","craft","crane","crash","cream","crowd","crown","curly","cycle","daily","dairy","daisy","delta","dense","diary","dodge","dough","dozen","draft","drama","dress","drift","drink","drive","eager","eagle","early","eight","elbow","elder","empty","enjoy","enter","equal","event","exact","extra","fable","faint","fairy","faith","false","fancy","fence","fetch","fever","field","final","flags","flash","fleet","float","flock","floor","flour","fluff","focus","force","forge","forty","frame","fresh","front","funny","giant","given","glass","gleam","glory","goose","grace","grade","grain","grand","grape","grass","great","green","greet","group","grove","guest","habit","harsh","heart","heavy","hello","hobby","horse","house","human","humor","ideal","image","index","inner","input","ivory","jewel","joint","judge","juice","kayak","knife","knock","known","label","large","laser","later","lemon","level","lever","lucky","lunch","major","maker","maple","march","match","maybe","mayor","medal","melon","mercy","metal","minor","model","motor","mount","mouse","movie","naval","nerve","never","newly","night","ninja","noble","noise","novel","nurse","ocean","offer","often","olive","onion","orbit","order","other","otter","outer","owner","paint","panel","panda","patch","pearl","pedal","penny","phone","piece","pilot","pitch","place","plain","plant","plate","point","porch","pound","power","press","price","pride","prime","print","prize","proud","queen","quick","quiet","quilt","quite","radio","rainy","raise","range","rapid","raven","reach","ready","relax","reply","rhyme","rider","ridge","right","rival","robin","robot","rocky","round","royal","rugby","ruler","rural","salad","sandy","sauce","scale","scene","scent","score","scout","shade","shake","shape","share","shark","sharp","sheep","shelf","shell","shiny","shirt","shore","short","shout","sight","skill","sleep","slice","slide","smart","smell","smoke","snack","snail","solar","solid","sound","space","spare","speak","speed","spell","spend","spine","spoon","sport","squad","stage","stair","stamp","stand","start","steam","steel","stick","stone","store","story","straw","study","style","sunny","super","swift","swing","table","taste","teach","thank","theme","thick","thing","think","three","thumb","tiger","title","today","topic","torch","total","touch","towel","trace","trade","trail","trend","trick","truck","truly","trust","truth","twins","uncle","under","union","unity","upper","usual","value","video","vivid","vocal","voice","wagon","waltz","watch","water","whale","wheat","wheel","whole","witty","wrist","write","yacht","young","youth","zebra"];
// ---------------- Jingle Words (a 5-letter word game, same word for everyone each day) ----------------
const JW_OK=new Set((JW_ALLOWED.match(/.{5}/g)||[]).concat(JW_FEST,JW_COMMON,JW_NY));
const seeded=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const JW_TRIP=new Set(JW_TRIPW);
const JW_DAILY=(()=>{const r=seeded(2026),mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const x=mix(JW_FEST.filter(w=>!JW_TRIP.has(w))),t=mix(JW_FEST.filter(w=>JW_TRIP.has(w))),o=[];while(x.length||t.length){for(let k=0;k<3&&x.length;k++)o.push(x.shift());if(t.length)o.push(t.shift())}return o})();
const JW_DEER=(x,y,lead)=>`<g transform="translate(${x},${y})"><g class="lg l1"><path d="M11 28 l-5 8 l2 7"/></g><g class="lg l2"><path d="M32 28 l5 8 l-1 7"/></g>
  <ellipse cx="7" cy="22" rx="3" ry="2" fill="#fff"/><ellipse cx="22" cy="25" rx="15" ry="7.5" fill="#8a5a33"/><ellipse cx="23" cy="29" rx="9.5" ry="3" fill="#dcc09c"/>
  <path d="M30 22 L38 10 L44 13 L36 28 Z" fill="#8a5a33"/><path d="M41 5 L38 -5 M39.2 -1 L35 -3 M43.5 5 L46.5 -5 M45.6 -1 L49.5 -3" stroke="#ead0a2" stroke-width="1.9" stroke-linecap="round" fill="none"/>
  <ellipse cx="39.5" cy="6" rx="3" ry="1.3" transform="rotate(-30 39.5 6)" fill="#6f4521"/><ellipse cx="44" cy="10" rx="6.2" ry="4.5" transform="rotate(18 44 10)" fill="#8a5a33"/><ellipse cx="49" cy="12.6" rx="3.9" ry="2.9" fill="#9b6a40"/>
  <circle cx="52.6" cy="13" r="2.3" fill="${lead?"#e3342b":"#2a1d14"}"${lead?' class="jw-rn"':""}/><circle cx="44.6" cy="8.6" r="1" fill="#1d140c"/>
  <path d="M33 20.5 L39.5 25.5" stroke="#c8302c" stroke-width="3.2"/><circle cx="37.5" cy="27" r="1.9" fill="#f0c24b"/>
  <g class="lg l3"><path d="M14 29 l-6 7 l3 7"/></g><g class="lg l4"><path d="M35 28 l6 7 l-2 8"/></g></g>`;
const JW_SLEIGH=`<svg class="jw-svg" viewBox="0 0 212 64" aria-hidden="true">
  <path d="M56 29 Q95 45 136 41 M137 41 Q165 43 188 37" stroke="#e9c46a" stroke-width="1.2" fill="none"/>
  ${JW_DEER(100,18,false)}${JW_DEER(152,14,true)}
  <ellipse cx="15" cy="28" rx="10" ry="12" fill="#7a5230"/><rect x="7" y="11" width="9" height="9" rx="1" fill="#e2574c"/><path d="M11.5 11v9M7 15.5h9" stroke="#f6e7c1" stroke-width="1.4"/><rect x="15.5" y="13" width="8" height="8" rx="1" fill="#3b82c4"/><path d="M19.5 13v8" stroke="#f0c24b" stroke-width="1.4"/>
  <path d="M24 40 Q24 18 36 17 Q47 18 47 40 Z" fill="#d0312d"/><rect x="24" y="31" width="23" height="3.4" fill="#2a1d14"/><rect x="33" y="30.5" width="5" height="4.4" rx=".8" fill="none" stroke="#f0c24b" stroke-width="1.2"/>
  <circle cx="38" cy="14" r="6" fill="#f2c6a0"/><path d="M31.8 14 Q33.5 27 39 27 Q44.5 26 44.6 14 Q41.5 18 38.5 17 Q35 18 31.8 14Z" fill="#fff"/><circle cx="40" cy="12.4" r=".9" fill="#1d140c"/><circle cx="43" cy="14.6" r="1.5" fill="#f2a38a"/>
  <path d="M31.2 11 Q34.5 0 45 3.5 Q48.5 5.5 44.5 10 Z" fill="#d0312d"/><rect x="30.6" y="9" width="15" height="3.4" rx="1.7" fill="#fff"/><circle cx="46.5" cy="4.8" r="2.4" fill="#fff"/>
  <path d="M44 25 L54 28" stroke="#d0312d" stroke-width="4.6" stroke-linecap="round"/><circle cx="55" cy="28.2" r="2.7" fill="#2f8a58"/>
  <path d="M6 38 L58 38 Q66 38 68 30 Q70 24 76 25 Q71 27 71 32 Q70 48 56 50 L14 50 Q4 50 4 42 Z" fill="#b8262a" stroke="#f0c24b" stroke-width="1.5"/>
  <path d="M11 45 Q19 40 27 45 T43 45 T59 44" stroke="#f0c24b" stroke-width="1.2" fill="none"/>
  <path d="M16 50 V58 M52 50 V58" stroke="#f0c24b" stroke-width="2"/><path d="M1 58 L64 58 Q75 58 75 50" stroke="#f0c24b" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>`;
// New Year words only come up on New Year’s Eve and New Year’s Day
const nyNow=(d=new Date())=>(d.getMonth()===11&&d.getDate()===31)||(d.getMonth()===0&&d.getDate()===1);
const dayKey=(d=new Date())=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const WORD={id:"words",name:"Jingle Words",icon:"🎄",introOnce:true,cat:"brain",col:["#1d5a3b","#3fae6f"],noShare:true,dom:true,hud:false,tag:"A new word every day",
  how:`Guess the 5-letter word in 6 tries.<span class="jw-how"><i class="jw-c">G</i> right letter, right spot<br><i class="jw-p">O</i> in the word, wrong spot<br><i class="jw-a">X</i> not in the word</span>Everyone in the family gets the same word each day!`,
  tileSub(){const st=LS.get("jw_stats"+meK(),null),d=LS.get("jw_day"+meK(),null),done=d&&d.date===dayKey()&&d.done,fire=st&&st.streak?" · 🔥 "+st.streak:"";return (done?(d.won?"Solved today ✓":"New word tomorrow"):"Today’s word is ready")+fire},
  todayWord(d){const pin={"2026-12-16":"rails","2026-12-24":"santa","2026-12-25":"merry","2026-12-31":"party","2027-01-01":"happy"}[dayKey(d)];if(pin)return pin;const ms=new Date(dayKey(d)+"T12:00:00")-new Date("2026-12-01T12:00:00"),n=Math.round(ms/864e5);return JW_DAILY[((n%JW_DAILY.length)+JW_DAILY.length)%JW_DAILY.length]},
  init(){const s=this,el=E.dom;s.el=el;s.mode="daily";if(E.mp){s.ans="";s.setup(false);s.mode="race"}else s.setup(true);s.t0=Date.now();
    const fl=Array.from({length:16},()=>`<i style="left:${rnd(0,100).toFixed(1)}%;animation-duration:${rnd(7,14).toFixed(1)}s;animation-delay:-${rnd(0,14).toFixed(1)}s;font-size:${rnd(8,15).toFixed(0)}px">❄</i>`).join("");
    el.innerHTML=`<div class="jw"><div class="jw-sky" aria-hidden="true">${fl}<div class="jw-sleigh"><div class="jw-bob">${JW_SLEIGH}</div></div></div>
      <div class="jw-bar"><button type="button" class="jw-help" aria-label="How to play">?</button><span class="jw-mode"></span><button type="button" class="jw-statb" aria-label="Stats">📊</button></div>
      <div class="jw-msg" hidden></div><div class="jw-grid"></div><div class="jw-kb"></div><div class="jw-end" hidden></div></div>`;
    s.grid=el.querySelector(".jw-grid");s.kb=el.querySelector(".jw-kb");s.msgEl=el.querySelector(".jw-msg");s.end=el.querySelector(".jw-end");s.sleigh=el.querySelector(".jw-sleigh");
    s.grid.innerHTML=Array.from({length:6},(_,r)=>`<div class="jw-row">${Array.from({length:5},(_,c)=>`<div class="jw-tile" data-r="${r}" data-c="${c}"></div>`).join("")}</div>`).join("");
    s.kb.innerHTML=["QWERTYUIOP","ASDFGHJKL","⏎ZXCVBNM⌫"].map(r=>`<div class="jw-kr">${r.split("").map(k=>`<button type="button" class="jw-key${k==="⏎"||k==="⌫"?" wide":""}" data-k="${k}">${k==="⏎"?"ENTER":k}</button>`).join("")}</div>`).join("");
    s.kb.querySelectorAll(".jw-key").forEach(b=>b.addEventListener("pointerdown",e=>{e.preventDefault();if(E.state!=="play")return;const k=b.dataset.k;s.input(k==="⏎"?"Enter":k==="⌫"?"Backspace":k)}));
    el.querySelector(".jw").classList.toggle("dark",!!P.dark);el.querySelector(".jw-statb").onclick=()=>s.showEnd(true);el.querySelector(".jw-help").onclick=()=>s.showHelp();s.layout();s.paint()},
  setup(daily){const s=this;s.cur="";s.rows=[];s.res=[];s.busy=false;s.over=false;s.won=false;
    if(daily){s.mode="daily";s.ans=s.todayWord().toUpperCase();const d=LS.get("jw_day"+meK(),null);if(d&&d.date===dayKey()&&d.ans===s.ans){s.rows=d.rows||[];s.res=s.rows.map(w=>s.score(w));s.over=!!d.done;s.won=!!d.won}}
    else{s.mode="practice";const pool=nyNow()?JW_NY.concat(JW_NY,JW_FEST):JW_FEST;let w;do{w=pick(pool)}while(w.toUpperCase()===s.ans);s.ans=w.toUpperCase()}},
  start(){const s=this;s.t0=Date.now();if(s.over&&!E.mp)setTimeout(()=>s.showEnd(),300)},
  ghostTop:54,ghost(){const s=this;return {r:(s.res||[]).map(r=>r.join("")).join("")}},
  ghostHTML(g){const col={c:"#2f8f5b",p:"#d4a72c",a:"#7c8796"},rows=String(g.r).match(/.{1,5}/g)||[],last=rows[rows.length-1];
    return last?`<span class="jw-mini"><i>${last.split("").map(x=>`<u style="background:${col[x]||"#555"}"></u>`).join("")}</i></span><em>${rows.length}/6</em>`:`<em>thinking…</em>`},
  raceEnd(won){const s=this,secs=(Date.now()-s.t0)/1000,pts=won?(7-s.rows.length)*100+Math.max(0,Math.round(240-secs)):0;E.setScore(pts);setTimeout(()=>{if(cur===s)E.over(won?"Solved! 🎉":"Out of guesses",`The word was <b>${s.ans}</b>`)},won?1600:1400)},
  layout(){const s=this;if(!s.el)return;const kbH=3*58+16,top=60,avail=E.H-kbH-top-24,t=Math.floor(Math.max(34,Math.min(62,(Math.min(E.W,420)-40)/5-6,avail/6-6)));s.el.querySelector(".jw").style.setProperty("--t",t+"px")},
  score(w){const a=this.ans.split(""),g=w.split(""),r=Array(5).fill("a");g.forEach((ch,i)=>{if(ch===a[i]){r[i]="c";a[i]=null}});g.forEach((ch,i)=>{if(r[i]==="c")return;const j=a.indexOf(ch);if(j>=0){r[i]="p";a[j]=null}});return r},
  keyRaw(k){if(/^[a-zA-Z]$/.test(k)||k==="Enter"||k==="Backspace"){this.input(k);return true}return false},
  input(k){const s=this;if(s.busy||s.over)return;const r=s.rows.length;if(r>=6)return;
    if(k==="Backspace"){s.cur=s.cur.slice(0,-1);s.paint();return}
    if(k==="Enter"){if(s.cur.length<5){s.toast("Not enough letters");s.shake(r);return}if(!JW_OK.has(s.cur.toLowerCase())){s.toast("Not in the word list");s.shake(r);return}s.submit();return}
    if(s.cur.length<5&&/^[a-zA-Z]$/.test(k)){s.cur+=k.toUpperCase();s.paint();const t=s.grid.querySelector(`[data-r="${r}"][data-c="${s.cur.length-1}"]`);t.classList.remove("pop");void t.offsetWidth;t.classList.add("pop")}},
  submit(){const s=this,r=s.rows.length,w=s.cur,res=s.score(w);s.rows.push(w);s.res.push(res);s.cur="";s.busy=true;
    const tiles=[...s.grid.querySelectorAll(`[data-r="${r}"]`)];
    tiles.forEach((t,i)=>{setTimeout(()=>{t.classList.add("flip");setTimeout(()=>{t.classList.add("jw-"+res[i])},250);setTimeout(()=>t.classList.remove("flip"),520)},i*260)});
    const win=res.every(x=>x==="c"),lost=!win&&s.rows.length>=6;
    setTimeout(()=>{s.busy=false;s.paintKeys();
      if(win&&E.mp){s.over=true;s.won=true;tiles.forEach((t,i)=>setTimeout(()=>t.classList.add("bounce"),i*90));s.fly();s.raceEnd(true)}
      else if(lost&&E.mp){s.over=true;s.toast(s.ans,2600);s.raceEnd(false)}
      else if(win){s.over=true;s.won=true;s.toast(["Ho ho ho! 🎅","Magnificent!","Splendid!","Great!","Nice one!","Phew!"][r],1800);tiles.forEach((t,i)=>setTimeout(()=>{t.classList.add("bounce")},i*90));s.fly();s.record(true);setTimeout(()=>s.showEnd(),1900)}
      else if(lost){s.over=true;s.toast(s.ans,2600);s.record(false);setTimeout(()=>s.showEnd(),2000)}
      else s.save()},5*260+300)},
  save(){const s=this;if(s.mode!=="daily")return;LS.set("jw_day"+meK(),{date:dayKey(),ans:s.ans,rows:s.rows,done:s.over,won:s.won})},
  record(won){const s=this;s.save();if(s.mode!=="daily")return;const st=LS.get("jw_stats"+meK(),{played:0,wins:0,streak:0,max:0,dist:[0,0,0,0,0,0],last:""});
    st.played++;if(won){st.wins++;st.dist[s.rows.length-1]++;st.streak=(st.last&&s.dayDiff(st.last)===1?st.streak:0)+1;st.max=Math.max(st.max,st.streak)}else st.streak=0;st.last=dayKey();LS.set("jw_stats"+meK(),st);if(myName())famPut(`jw/${dayKey()}/${encodeURIComponent(pkey(myName()))}`,{n:myName(),g:won?s.rows.length:0,r:s.res.map(r=>r.join("")).join("")})},
  dayDiff(a){return Math.round((new Date(dayKey()+"T12:00:00")-new Date(a+"T12:00:00"))/864e5)},
  paint(){const s=this;for(let r=0;r<6;r++){const w=r<s.rows.length?s.rows[r]:r===s.rows.length?s.cur:"";for(let c=0;c<5;c++){const t=s.grid.querySelector(`[data-r="${r}"][data-c="${c}"]`);t.textContent=w[c]||"";
      if(r<s.rows.length){t.className="jw-tile jw-"+s.res[r][c]}else{t.className="jw-tile"+(w[c]?" full":"")}}}s.paintKeys();
    s.el.querySelector(".jw-mode").textContent=s.mode==="race"?"🌐 Race word: same word for everyone":s.mode==="daily"?"🎄 Daily word · "+new Date().toLocaleDateString("en-GB",{day:"numeric",month:"short"}):"🎁 Practice word"},
  paintKeys(){const s=this,best={};s.rows.forEach((w,r)=>w.split("").forEach((ch,i)=>{const v=s.res[r][i],o=best[ch];if(v==="c"||(v==="p"&&o!=="c")||!o)best[ch]=v}));
    s.kb.querySelectorAll(".jw-key").forEach(b=>{const v=best[b.dataset.k];b.classList.remove("jw-c","jw-p","jw-a");if(v)b.classList.add("jw-"+v)})},
  shake(r){const row=this.grid.children[r];row.classList.remove("shake");void row.offsetWidth;row.classList.add("shake")},
  toast(t,ms){const m=this.msgEl;m.textContent=t;m.hidden=false;clearTimeout(this.tt);this.tt=setTimeout(()=>m.hidden=true,ms||1200)},
  fly(){const sl=this.sleigh;sl.classList.remove("go");void sl.offsetWidth;sl.classList.add("go")},
  shareText(){const s=this,sq={c:"🟩",p:"🟨",a:"⬜"};return `🎄 Jingle Words ${new Date().toLocaleDateString("en-GB",{day:"numeric",month:"short"})} ${s.won?s.rows.length:"X"}/6\n\n`+s.res.map(r=>r.map(x=>sq[x]).join("")).join("\n")},
  showEnd(statsOnly){const s=this,st=LS.get("jw_stats"+meK(),{played:0,wins:0,streak:0,max:0,dist:[0,0,0,0,0,0]}),mx=Math.max(1,...st.dist),daily=s.mode==="daily";
    const head=statsOnly&&!s.over?"<h3>Your stats</h3>":s.won?`<h3>You got it${s.rows.length===1?" first go!":" in "+s.rows.length+"!"} 🎉</h3>`:`<h3>The word was <b class="jw-ans">${s.ans}</b></h3>`;
    s.end.innerHTML=`<div class="jw-card">${head}
      <div class="jw-stats"><span><b>${st.played}</b>Played</span><span><b>${st.played?Math.round(st.wins/st.played*100):0}</b>Win %</span><span><b>${st.streak}</b>Streak</span><span><b>${st.max}</b>Best streak</span></div>
      <p class="jw-dh">Guesses (daily word)</p><div class="jw-dist">${st.dist.map((n,i)=>`<div><i>${i+1}</i><span class="${daily&&s.won&&s.rows.length===i+1?"on":""}" style="width:${Math.max(8,n/mx*100)}%">${n}</span></div>`).join("")}</div>
      ${s.over&&daily?`<p class="jw-next">A new word comes tomorrow.</p>`:""}${daily?`<div class="jw-fam"></div>`:""}
      <div class="jw-btns">${s.over&&daily?`<button type="button" class="jw-share">Share</button>`:""}${s.over?`<button type="button" class="jw-prac">${daily?"Practice word":"Another word"}</button>`:`<button type="button" class="jw-close">Back to the game</button>`}</div></div>`;
    s.end.hidden=false;const sh=s.end.querySelector(".jw-share");
    if(sh)sh.onclick=async()=>{const t=s.shareText();try{if(navigator.share){await navigator.share({text:t});return}}catch(e){if(e&&e.name==="AbortError")return}try{await navigator.clipboard.writeText(t);sh.textContent="Copied ✓"}catch(e){sh.textContent="Couldn’t share"}};
    const pr=s.end.querySelector(".jw-prac");if(pr)pr.onclick=()=>{s.end.hidden=true;s.setup(false);s.paint()};
    const cl=s.end.querySelector(".jw-close");if(cl)cl.onclick=()=>s.end.hidden=true;
    s.end.onclick=e=>{if(e.target===s.end)s.end.hidden=true};if(daily)s.famBoard()},
  famBoard(){const s=this,box=s.end.querySelector(".jw-fam");if(!box)return;if(!myName()){box.innerHTML=`<p class="jw-fh">Add your name on the games page to see the family’s results here.</p>`;return}
    box.innerHTML=`<p class="jw-dh">Family today</p><p class="jw-fh">Loading…</p>`;
    famGet(`jw/${dayKey()}`).then(j=>{if(!box.isConnected)return;const rows=jwUniq(Object.values(j||{})),me=myName().toLowerCase();
      if(s.over&&s.mode==="daily"&&!rows.some(r=>r.n.toLowerCase()===me))rows.push({n:myName()||"Me",g:s.won?s.rows.length:0,r:s.res.map(r=>r.join("")).join("")});
      if(!rows.length){box.innerHTML=`<p class="jw-dh">Family today</p><p class="jw-fh">${j===null&&gWhy?`Couldn’t load the family’s results. ${gWhy}`:"Nobody else has finished today’s word yet."}</p>`;return}
      rows.sort((a,b)=>(a.g||9)-(b.g||9));const col={c:"var(--c)",p:"var(--p)",a:"var(--a)"};
      box.innerHTML=`<p class="jw-dh">Family today</p>`+rows.map(r=>`<div class="jw-fr"><b>${esc(r.n)}</b><span class="jw-mini">${(r.r.match(/.{1,5}/g)||[]).map(row=>`<i>${row.split("").map(x=>`<u style="background:${col[x]}"></u>`).join("")}</i>`).join("")}</span><em>${r.g?r.g+"/6":"X/6"}</em></div>`).join("")})},
  showHelp(){const s=this;s.end.innerHTML=`<div class="jw-card"><h3>How to play</h3><p class="jw-howp">${s.how}</p><div class="jw-btns"><button type="button" class="jw-close">Got it</button></div></div>`;s.end.hidden=false;
    s.end.querySelector(".jw-close").onclick=()=>s.end.hidden=true;s.end.onclick=e=>{if(e.target===s.end)s.end.hidden=true}},
  draw(){}};

// ---------------- Trip Quiz ----------------
const QZ_C={France:["🇫🇷","Paris","Euro"],Germany:["🇩🇪","Berlin","Euro"],Czechia:["🇨🇿","Prague","Czech koruna"],Poland:["🇵🇱","Warsaw","Polish złoty"],Lithuania:["🇱🇹","Vilnius","Euro"],Latvia:["🇱🇻","Riga","Euro"],
  Estonia:["🇪🇪","Tallinn","Euro"],Finland:["🇫🇮","Helsinki","Euro"],UAE:["🇦🇪","Abu Dhabi","UAE dirham"],Austria:["🇦🇹","Vienna","Euro"]};
const QZ_FACTS=[["paris","🗼","the Eiffel Tower"],["prague","🌉","the Charles Bridge"],["rovaniemi","🎅","Santa Claus Village"],["dubai","🏙️","the Burj Khalifa, the world’s tallest building"],["munich","🍺","the Hofbräuhaus beer hall"],
  ["dresden","🏛️","the Zwinger palace"],["krakow","🏰","Wawel Castle"],["cologne","⛪","the huge twin-spired cathedral by the Rhine"],["nuremberg","⚖️","the Nuremberg Trials courtroom"],["rothenburg","🏘️","the Plönlein, a famous crooked corner of old houses"],
  ["vilnius","🗼","Gediminas Tower on its hill"],["riga","🏠","the House of the Blackheads"],["helsinki","⛴️","the sea fortress of Suomenlinna"],["warsaw","🏢","the Palace of Culture and Science"],["strasbourg","🛶","Petite France, with canals and half-timbered houses"],
  ["tallinn","🏰","a walled medieval Old Town on the Baltic Sea"],["salzburg","🎻","Mozart’s birthplace"],["vienna","👑","Schönbrunn Palace"]];
const QUIZ={id:"quiz",name:"Trip Quiz",icon:"🌍",cat:"brain",col:["#2563a8","#5fa8e6"],overSound:"coin",dom:true,tag:"Flags, capitals, words",how:"10 questions about the countries and cities on our trip. Flags, capitals, money, words and famous places. How many can you get?",
  init(){const s=this;s.el=E.dom;s.el.innerHTML=`<div class="qz"><p class="qz-n"></p><div class="qz-big"></div><h3 class="qz-q"></h3><div class="qz-opts"></div></div>`;s.qs=[];s.i=0;s.lock=false},
  make(){const cities=(typeof CITIES!=="undefined"?CITIES:[]),ids=new Set(cities.map(c=>c.id)),names=Object.fromEntries(cities.map(c=>[c.id,cname(c)]));
    const cs=[...new Set(cities.map(c=>c.country))].filter(c=>QZ_C[c]);const countries=cs.length>=4?cs:Object.keys(QZ_C);const all=Object.keys(QZ_C),qs=[];
    const four=(right,pool)=>shuffle([right,...shuffle(pool.filter(x=>x!==right)).slice(0,3)]);
    countries.forEach(c=>{qs.push({k:"flag",big:QZ_C[c][0],q:"Which country has this flag?",a:c,o:four(c,all)});
      qs.push({k:"cap",big:"🏛️",q:`What is the capital of ${c==="UAE"?"the UAE":c}?`,a:QZ_C[c][1],o:four(QZ_C[c][1],[...all.map(x=>QZ_C[x][1]),"Rome","Madrid","Oslo","Budapest"])});
      qs.push({k:"money",big:"💶",q:`What money do they use in ${c==="UAE"?"the UAE":c}?`,a:QZ_C[c][2],o:four(QZ_C[c][2],["Euro","Czech koruna","Polish złoty","UAE dirham","Swiss franc","British pound"])})});
    if(typeof PHRASES!=="undefined"){const by={};countries.forEach(c=>{const P2=PHRASES[c];if(!P2)return;Object.values(P2).forEach(g=>{if(Array.isArray(g))g.forEach(r=>{if(Array.isArray(r)&&r[0]&&r[1]){(by[r[0]]=by[r[0]]||{})[c]=r[1]}})})});
      Object.entries(by).forEach(([en,m])=>{const cc=Object.keys(m).filter((c,i,a)=>a.findIndex(x=>m[x]===m[c])===i);if(cc.length<4||en.length>24)return;cc.forEach(c=>{const P2=PHRASES[c];qs.push({k:"phrase",big:"💬",q:`How do you say “${en}” in ${P2.name}?`,a:m[c],o:four(m[c],cc.map(x=>m[x]))})})})}
    const fc=QZ_FACTS.filter(f=>ids.has(f[0])),cn=fc.map(f=>names[f[0]]);fc.forEach(f=>qs.push({k:"place",big:f[1],q:`Which city has ${f[2]}?`,a:names[f[0]],o:four(names[f[0]],Object.values(names))}));
    const by={};qs.filter(q=>q.o.length===4).forEach(q=>{const k=q.k||"x";(by[k]=by[k]||[]).push(q)});const out=[];
    [["place",3],["phrase",3],["flag",2],["cap",1],["money",1]].forEach(([k,n])=>out.push(...shuffle(by[k]||[]).slice(0,n)));
    const rest=shuffle(qs.filter(q=>q.o.length===4&&!out.includes(q)));while(out.length<10&&rest.length)out.push(rest.shift());return shuffle(out)},
  start(){const s=this;s.qs=s.make();s.i=0;s.marks=[];s.show()},
  ghost(){const s=this;return {i:Math.min(s.i+1,s.qs.length),n:s.qs.length,m:(s.marks||[]).join("")}},
  ghostHTML(g){return `<span class="gh-dots">${String(g.m).split("").map(x=>x==="1"?"✅":"❌").join("")||"…"}</span><br>Question ${g.i} of ${g.n}`},
  show(){const s=this,q=s.qs[s.i],el=s.el;if(!q){E.over(E.score>=9?"Trip expert! 🌍":E.score>=6?"Well done! 🎉":"Good try!");return}s.lock=false;
    el.querySelector(".qz-n").textContent=`Question ${s.i+1} of ${s.qs.length}`;el.querySelector(".qz-big").textContent=q.big;el.querySelector(".qz-q").textContent=q.q;
    const o=el.querySelector(".qz-opts");o.innerHTML=q.o.map((x,i)=>`<button type="button" data-i="${i}">${x.replace(/</g,"&lt;")}</button>`).join("");
    o.querySelectorAll("button").forEach(b=>b.onclick=()=>{if(s.lock)return;s.lock=true;const v=q.o[+b.dataset.i],ok=v===q.a;s.marks.push(ok?1:0);if(ok){E.add(1);sfx("coin")}else sfx("bad");
      o.querySelectorAll("button").forEach(x=>{const xv=q.o[+x.dataset.i];if(xv===q.a)x.classList.add("ok");else if(x===b)x.classList.add("no")});
      setTimeout(()=>{if(cur!==s||E.state!=="play")return;s.i++;s.show()},ok?750:1500)})},
  draw(){}};

// ---------------- Jingle Bells (repeat the tune) ----------------
const SIMON={id:"simon",name:"Jingle Bells",icon:"🔔",cat:"brain",col:["#c99a3e","#f0d27a"],tag:"Repeat the tune",how:"Watch and listen as the bells ring, then tap them in the same order. Each round adds one more bell!",scoreName:"Rounds",
  init(){const s=this;s.seq=[];s.i=0;s.phase="wait";s.lit=-1;s.litT=0;s.t=0;s.q=[];s.notes=[523.25,659.25,783.99,1046.5];s.cols=[P.red,P.green,P.gold,P.blue];
    const m=Math.min(W-30,H-90);s.m=m;s.ox=(W-m)/2;s.oy=(H-m)/2+10},
  start(){audio();this.next()},
  next(){const s=this;s.seq.push(ri(0,3));s.i=0;s.phase="show";s.q=s.seq.slice();s.t=-.6;s.gapT=Math.max(.16,.32-s.seq.length*.01);s.onT=Math.max(.28,.5-s.seq.length*.015)},
  ghost(){const s=this;return {r:E.score,l:s.lit,p:s.phase==="input"?1:0}},
  drawGhost(c,g,n,k){const s=this;ghostCard(c,k,n,64,30,(c,x,y)=>{for(let i=0;i<4;i++){c.fillStyle=s.cols[i];c.globalAlpha=g.l===i?1:.35;rr(c,x+(i%2)*15,y+(i>1?15:0),13,13,3);c.fill()}c.globalAlpha=1;
    c.fillStyle="#fff";c.font="800 12px system-ui,sans-serif";c.textAlign="left";c.textBaseline="middle";c.fillText(`${g.r} 🔔`,x+34,y+15)},s.oy+s.m+68<H?{x:6,y:s.oy+s.m+8,dir:"right"}:{},g.dead)},
  pad(x,y){const s=this,h=s.m/2;if(x<s.ox||y<s.oy||x>s.ox+s.m||y>s.oy+s.m)return -1;return (y>s.oy+h?2:0)+(x>s.ox+h?1:0)},
  ring(k,d){this.lit=k;this.litT=d||.3;bell(this.notes[k],.9)},
  press(x,y){const s=this;if(s.phase!=="input")return;const k=s.pad(x,y);if(k<0)return;s.ring(k,.22);
    if(k!==s.seq[s.i]){s.phase="over";bell(130,.7,.4);setTimeout(()=>{if(cur===s)E.over("Wrong bell! 🔔")},350);return}
    s.i++;if(s.i>=s.seq.length){E.add(1);s.phase="good";s.t=0;E.burst(W/2,s.oy+s.m/2,{n:16,k:"star",c:[P.gold,"#fff",P.red,P.green],v0:80,v1:240,r0:2.5,r1:4.5})}},
  update(dt){const s=this;s.t+=dt;if(s.litT>0){s.litT-=dt;if(s.litT<=0)s.lit=-1}
    if(s.phase==="show"&&s.t>=0){if(s.lit<0&&s.t>=s.gapT){if(s.q.length){s.ring(s.q.shift(),s.onT);s.t=0}else{s.phase="input";s.t=0}}}
    if(s.phase==="good"&&s.t>.75)s.next()},
  draw(c){const s=this,h=s.m/2,g=10;c.fillStyle=P.bg;c.fillRect(0,0,W,H);
    for(let k=0;k<4;k++){const x=s.ox+(k%2)*h,y=s.oy+(k>1?h:0),on=s.lit===k;c.save();c.globalAlpha=on?1:.55;if(on){c.shadowColor=s.cols[k];c.shadowBlur=30}
      c.fillStyle=s.cols[k];rr(c,x+g/2,y+g/2,h-g,h-g,22);c.fill();c.restore();emo(c,"🔔",x+h/2,y+h/2,h*(on?.42:.34),k%2===1,on?Math.sin(performance.now()/40)*.25:0)}
    const txtS=s.phase==="show"?"Listen…":s.phase==="input"?"Your turn":s.phase==="good"?"Well done!":"";
    txt(c,txtS,W/2,s.oy-24,16,P.muted,700)}};

// a little progress bar inside a ghost card
function ghBar(c,x,y,w,f,col){c.fillStyle="rgba(255,255,255,.22)";rr(c,x,y,w,7,3.5);c.fill();c.fillStyle=col||"#4fd18b";rr(c,x,y,Math.max(7,w*clamp(f,0,1)),7,3.5);c.fill()}
function ghTxt(c,t,x,y,sz){c.fillStyle="#fff";c.font=`800 ${sz||12}px system-ui,sans-serif`;c.textAlign="left";c.textBaseline="middle";c.fillText(t,x,y)}

// ---------------- Elf Pop ----------------
const POP={id:"pop",name:"Elf Pop",icon:"🧝",cat:"action",col:["#2f8a58","#e2574c"],overSound:"ding",tag:"Tap the elves",how:"Elves pop out of the chimneys. Tap them fast! 🌟 is worth 3.<br>Don’t tap the snowman ⛄. You have 45 seconds.<br><b>🌐 Online battle (2–4 players):</b> everyone sees the same elves, live. Whoever taps an elf first gets it! A snowman costs you 2 points.",
  mpTurn:true,mpMax:4,mpTag:"2–4 players, live: tap the elves first",mpScoreName:"Points",seatIc:["🔴","🟢","🟡","🔵"],
  init(){const s=this;s.on=false;s.cols=3;s.rows=4;s.cw=Math.min(W/3,(H-50)/4.2);s.ox=(W-s.cw*3)/2;s.oy=50+((H-50)-s.cw*4)/2;s.holes=Array.from({length:12},()=>null);s.t=45;s.spawn=.4;s.lives=3;s.fx=[];s.flash=0;if(E.mp)s.netInit()},
  update(dt){const s=this;if(s.on){s.netUpdate(dt);return}s.t-=dt;if(s.t<=0){s.t=0;E.over("Time’s up! ⏰");return}if(s.flash>0)s.flash-=dt;
    s.spawn-=dt;if(s.spawn<=0){const free=s.holes.map((h,i)=>h?-1:i).filter(i=>i>=0);if(free.length){const r=GR(),k=pick(free),life=clamp(1.15-(45-s.t)*.012,.6,1.15);s.holes[k]={e:r<.1?"🌟":r<.28?"⛄":"🧝",t:0,life}}s.spawn=clamp(.75-(45-s.t)*.008,.32,.75)*rnd(.7,1.2)}
    s.holes.forEach((h,i)=>{if(!h)return;h.t+=dt;if(h.t>h.life)s.holes[i]=null});s.fx=s.fx.filter(f=>(f.t+=dt)<.7)},
  press(x,y){const s=this;const cx=Math.floor((x-s.ox)/s.cw),cy=Math.floor((y-s.oy)/s.cw);if(cx<0||cy<0||cx>=3||cy>=4)return;const i=cy*3+cx,h=s.holes[i];if(!h||h.hit)return;if(s.on){s.netTap(i,h,cx,cy);return}
    const X=s.ox+cx*s.cw+s.cw/2,Y=s.oy+cy*s.cw+s.cw*.45;h.hit=1;h.life=Math.min(h.life,h.t+.15);
    if(h.e==="⛄"){s.lives--;s.flash=.35;sfx("bad");E.shake(5);s.fx.push({x:X,y:Y,s:"−❤️",t:0});if(navigator.vibrate)try{navigator.vibrate(80)}catch(e){}if(s.lives<=0)E.over("Oops, too many snowmen ⛄")}
    else{const v=h.e==="🌟"?3:1;E.add(v);sfx(v>1?"coin":"pop");E.burst(X,Y,{n:v>1?16:8,k:"star",c:v>1?[P.gold,"#fff"]:[P.green,P.red,"#fff"],v0:50,v1:170,r0:2,r1:3.6});s.fx.push({x:X,y:Y,s:"+"+v,t:0})}},
  draw(c){const s=this,cw=s.cw;sky(c,W,H);if(!s.stars)s.stars=Array.from({length:30},()=>[rnd(0,W),rnd(0,H*.5),rnd(.6,1.6),rnd(0,6)]);
    c.fillStyle=P.dark?"#fff":"rgba(255,255,255,.9)";for(const [x,y,r,p] of s.stars){c.globalAlpha=P.dark?.4+.4*Math.sin(performance.now()/500+p):.5;c.beginPath();c.arc(x,y,r,0,7);c.fill()}c.globalAlpha=1;
    for(let row=0;row<4;row++){const Y=s.oy+row*cw+cw*.8,col=P.dark?(row%2?"#4a2a22":"#542f26"):(row%2?"#8c4434":"#9a4b39");c.fillStyle=col;c.fillRect(0,Y,W,cw*.45);
      c.fillStyle="rgba(0,0,0,.16)";for(let x=-(row%2)*12;x<W;x+=24){c.beginPath();c.arc(x+12,Y+cw*.2,11,0,Math.PI);c.fill();c.beginPath();c.arc(x,Y+cw*.38,11,0,Math.PI);c.fill()}
      c.fillStyle=P.snow;c.beginPath();c.moveTo(0,Y+5);for(let x=0;x<=W;x+=16)c.quadraticCurveTo(x+8,Y+(x/16%2?9:3),x+16,Y+5);c.lineTo(W,Y-3);c.lineTo(0,Y-3);c.fill()}
    if(s.flash>0){c.fillStyle=`rgba(220,40,40,${s.flash*.5})`;c.fillRect(0,0,W,H)}
    c.fillStyle=P.line;rr(c,12,14,W-24,8,4);c.fill();c.fillStyle=s.t<10?P.red:P.green;rr(c,12,14,(W-24)*s.t/45,8,4);c.fill();
    if(s.on){const n=s.seats.length,w=(W-24)/n;s.seats.forEach((id,i)=>{const x=12+i*w;txt(c,`${s.PC[i]} ${(i===s.me?"You":E.mp.name(id)).slice(0,8)} ${s.pts[i]}`,x+w/2,36,12,i===s.me?P.ink:P.muted,i===s.me?900:700)})}
    else{txt(c,"❤️".repeat(Math.max(0,s.lives)),12,36,14,P.ink,600,"left");txt(c,Math.ceil(s.t)+"s",W-12,36,14,P.muted,700,"right")}
    for(let i=0;i<12;i++){const cx=i%3,cy=Math.floor(i/3),X=s.ox+cx*cw,Y=s.oy+cy*cw,h=s.holes[i],w=cw*.66,x0=X+(cw-w)/2,yb=Y+cw*.62;
      if(h){const k=Math.min(1,h.t/.12,(h.life-h.t)/.12),up=Math.max(0,k);c.save();c.beginPath();c.rect(X,Y-cw,cw,yb-Y+cw);c.clip();emo(c,h.e,X+cw/2,yb+cw*.27-cw*.52*up,cw*.5*(h.hit?.85:1));c.restore()}
      c.fillStyle=P.red;c.fillRect(x0,yb,w,cw*.3);c.strokeStyle=P.dark?"#7a2a22":"#f1c6c0";c.lineWidth=1.5;
      for(let r=0;r<3;r++){const yy=yb+r*cw*.1;c.beginPath();c.moveTo(x0,yy);c.lineTo(x0+w,yy);c.stroke();for(let q=0;q<4;q++){const xx=x0+(q+(r%2?.5:0))*w/4;c.beginPath();c.moveTo(xx,yy);c.lineTo(xx,yy+cw*.1);c.stroke()}}
      c.fillStyle=P.snow;rr(c,x0-5,yb-6,w+10,9,5);c.fill()}
    for(const f of s.fx)txt(c,f.s,f.x,f.y-f.t*40,f.z||20,f.c||(f.s[0]==="+"?P.green:P.red),900);
    if(s.on&&!s.host&&performance.now()-s.lastIn>3000&&E.state==="play")txtO(c,`Waiting for ${E.mp.name(s.seats[0])}…`,W/2,H/2,16,"#fff","rgba(0,0,0,.55)",800)}};
// Elf Pop battle (online, live). The first player's phone makes the elves and decides who tapped first.
Object.assign(POP,{PC:["🔴","🟢","🟡","🔵"],
  netInit(){const s=this,mp=E.mp;s.on=true;s.seats=mp.seats.slice();s.me=s.seats.indexOf(mp.me);s.host=s.me===0;s.pts=s.seats.map(()=>0);s.nid=0;s.claims=[];s.cT=0;s.sT=0;s.lastIn=performance.now();s.done=false;s.finT=0},
  netTap(i,h,cx,cy){const s=this;if(s.me<0||E.state!=="play"||h.o!=null)return;const X=s.ox+cx*s.cw+s.cw/2,Y=s.oy+cy*s.cw+s.cw*.45;h.hit=1;
    if(s.host)s.claim(s.me,h.id);else{s.claims.push(h.id);s.claims=s.claims.slice(-6);s.cT=0;E.live({k:5,c:s.claims});
      if(h.e==="⛄"){sfx("bad");E.shake(4);s.fx.push({x:X,y:Y,s:"−2",t:0})}else{sfx(h.e==="🌟"?"coin":"pop");E.burst(X,Y,{n:8,k:"star",c:[P.green,P.red,"#fff"],v0:50,v1:170,r0:2,r1:3.6});s.fx.push({x:X,y:Y,s:"+"+(h.e==="🌟"?3:1),t:0})}}},
  // host: the first tap to arrive wins the elf
  claim(seat,id){const s=this,i=s.holes.findIndex(h=>h&&h.id===id);if(i<0)return;const h=s.holes[i];if(h.o!=null)return;h.o=seat;h.hit=1;h.life=Math.min(h.life,h.t+.35);
    const v=h.e==="⛄"?-2:h.e==="🌟"?3:1;s.pts[seat]=Math.max(0,s.pts[seat]+v);const X=s.ox+(i%3)*s.cw+s.cw/2,Y=s.oy+Math.floor(i/3)*s.cw+s.cw*.45;
    if(seat===s.me){if(v<0){sfx("bad");E.shake(4)}else{sfx(v>1?"coin":"pop");E.burst(X,Y,{n:8,k:"star",c:[P.green,P.red,"#fff"],v0:50,v1:170,r0:2,r1:3.6})}s.fx.push({x:X,y:Y,s:(v>0?"+":"−")+Math.abs(v),t:0});E.setScore(s.pts[seat])}
    else s.fx.push({x:X,y:Y,s:E.mp.name(s.seats[seat]).slice(0,8),t:0,z:15,c:P.blue});s.netSend()},
  onLive(from,d){const s=this;if(!s.on||!d)return;
    if(d.k===5&&s.host){const seat=s.seats.indexOf(from);if(seat>=0&&Array.isArray(d.c))d.c.forEach(id=>s.claim(seat,id));return}
    if(d.k===4&&!s.host&&from===s.seats[0]&&d.n>=(s.lastN||0)){s.lastN=d.n;s.lastIn=performance.now();s.t=d.tm;
      const old=s.holes;s.holes=Array.from({length:12},()=>null);(d.h||[]).forEach(([i,id,e,life,age,o])=>{const was=old[i]&&old[i].id===id?old[i]:null,h={id,e:["🧝","🌟","⛄"][e],life,t:was?Math.max(was.t,age):age,o:o<0?null:o,hit:was&&was.hit||o>=0?1:0};
        if(o>=0&&was&&was.o==null&&o!==s.me&&was.hit){const X=s.ox+(i%3)*s.cw+s.cw/2,Y=s.oy+Math.floor(i/3)*s.cw+s.cw*.2;s.fx.push({x:X,y:Y,s:E.mp.name(s.seats[o]).slice(0,8)+" was faster!",t:0,z:13,c:P.blue})}
        else if(o>=0&&was&&was.o==null&&o!==s.me){const X=s.ox+(i%3)*s.cw+s.cw/2,Y=s.oy+Math.floor(i/3)*s.cw+s.cw*.45;s.fx.push({x:X,y:Y,s:E.mp.name(s.seats[o]).slice(0,8),t:0,z:15,c:P.blue})}
        s.holes[i]=h});
      const mine=d.p[s.me];if(s.me>=0&&mine!==E.score)E.setScore(mine);s.pts=d.p.slice();if(d.e)s.netEnd()}},
  netSend(){const s=this;s.sT=.1;s.nN=(s.nN||0)+1;E.live({k:4,n:s.nN,tm:Math.round(s.t*100)/100,p:s.pts,h:s.holes.map((h,i)=>h?[i,h.id,["🧝","🌟","⛄"].indexOf(h.e),Math.round(h.life*100)/100,Math.round(h.t*100)/100,h.o==null?-1:h.o]:null).filter(Boolean),e:s.done?1:0})},
  netUpdate(dt){const s=this;if(s.flash>0)s.flash-=dt;s.fx=s.fx.filter(f=>(f.t+=dt)<.9);
    s.holes.forEach((h,i)=>{if(!h)return;h.t+=dt;if(h.t>h.life+(s.host?0:.4))s.holes[i]=null});
    if(!s.host){if(s.claims.length){s.cT-=dt;if(s.cT<=0){s.cT=.25;E.live({k:5,c:s.claims})}}if(s.t>0)s.t-=dt;if(performance.now()-s.lastIn>12000&&E.state==="play")E.over("The game stopped",`${esc(E.mp.name(s.seats[0]))} left`);return}
    s.t-=dt;if(s.t<=0){s.t=0;s.done=true;s.netSend();let k=0;const again=()=>{s.netSend();if(++k<6)s.finT=setTimeout(again,300)};s.finT=setTimeout(again,300);s.netEnd();return}
    s.spawn-=dt;if(s.spawn<=0){const free=s.holes.map((h,i)=>h?-1:i).filter(i=>i>=0);if(free.length){const r=Math.random(),k=free[Math.floor(Math.random()*free.length)],life=clamp(1.35-(45-s.t)*.012,.85,1.35)+.25;s.holes[k]={id:++s.nid,e:r<.1?"🌟":r<.25?"⛄":"🧝",t:0,life}}
      s.spawn=clamp(.62-(45-s.t)*.006,.3,.62)*(.7+Math.random()*.5);s.netSend()}
    s.sT-=dt;if(s.sT<=0)s.netSend()},
  netEnd(){const s=this;if(E.state!=="play")return;const mx=Math.max(...s.pts),top=s.pts.map((v,i)=>v===mx?i:-1).filter(i=>i>=0),nm=i=>i===s.me?"You":E.mp.name(s.seats[i]);E.won=top.length===1&&top[0]===s.me;
    E.over(top.length>1?"It’s a tie! 🤝":E.won?"You win! 🎉":`${esc(nm(top[0]))} wins!`,`Points: ${s.pts.map((v,i)=>`${esc(nm(i))} ${v}`).join(" · ")}`)},
  stop(){clearTimeout(this.finT)}});

// ---------------- Present Catch ----------------
const CATCH={id:"catch",name:"Present Catch",icon:"🛷",cat:"action",col:["#c8302c","#f0c24b"],tag:"Fill Santa’s sled",how:"Slide your finger to move the sled. Catch the presents 🎁 and stars ⭐.<br>Don’t catch the coal 🪨, and don’t drop presents!",
  init(){const s=this;s.sz=clamp(W*.13,40,60);s.x=W/2;s.y=H-s.sz*.8;s.items=[];s.next=.5;s.t=0;s.lives=5;s.fx=[];s.flakes=Array.from({length:40},()=>({x:rnd(0,W),y:rnd(0,H),r:rnd(.8,2.4),v:rnd(12,32)}));
    s.hills=Array.from({length:7},(_,i)=>({x:i*W/5+rnd(-20,20),w:rnd(W*.3,W*.5),h:rnd(H*.08,H*.16)}));s.trees=Array.from({length:9},()=>({x:rnd(0,W),h:rnd(22,40),seed:ri(1,999)}))},
  drag(x){this.x=clamp(x,this.sz/2,W-this.sz/2)},
  ghost(){return {x:r3(this.x/W)}},
  drawGhost(c,g,n){const s=this,x=g.x*W;emo(c,"🛷",x,s.y,s.sz*1.2);emo(c,"🎅",x+s.sz*.05,s.y-s.sz*.45,s.sz*.62);ghostTag(c,x,s.y-s.sz*1.05,n)},
  key(k){if(k==="left")this.x=clamp(this.x-W*.08,this.sz/2,W-this.sz/2);if(k==="right")this.x=clamp(this.x+W*.08,this.sz/2,W-this.sz/2)},
  update(dt){const s=this;s.t+=dt;s.next-=dt;const lvl=1+s.t/20;
    if(s.next<=0){const r=GR();s.items.push({e:r<.08?"⭐":r<.27?"🪨":"🎁",x:rnd(s.sz*.4,W-s.sz*.4),y:-20,v:H*rnd(.22,.3)*Math.min(2.3,lvl),r:rnd(-.3,.3)});s.next=Math.max(.32,.95-s.t*.012)*rnd(.7,1.2)}
    for(const it of s.items){it.y+=it.v*dt;it.r+=dt*.8;
      if(!it.done&&it.y>s.y-s.sz*.45&&it.y<s.y+s.sz*.2&&Math.abs(it.x-s.x)<s.sz*.62){it.done=1;
        if(it.e==="🪨"){s.lives--;sfx("bad");E.shake(5);E.burst(it.x,s.y-20,{n:10,c:["#333","#555","#777"]});s.fx.push({x:it.x,y:s.y-30,s:"−❤️",t:0});if(navigator.vibrate)try{navigator.vibrate(70)}catch(e){}}else{const v=it.e==="⭐"?5:1;E.add(v);sfx(v>1?"coin":"pop");E.burst(it.x,s.y-24,{n:v>1?14:7,k:"star",c:[P.gold,"#fff",P.red],v0:40,v1:150,r0:2,r1:3.5});s.fx.push({x:it.x,y:s.y-30,s:"+"+v,t:0})}}
      if(!it.done&&it.y>H+20){it.done=1;if(it.e==="🎁"){s.lives--;sfx("thud");s.fx.push({x:it.x,y:H-20,s:"Dropped!",t:0})}}}
    s.items=s.items.filter(it=>!it.done||it.y<-99);s.fx=s.fx.filter(f=>(f.t+=dt)<.8);if(s.lives<=0)E.over("Out of hearts! 🛷")},
  draw(c){const s=this;sky(c,W,H);const gy=H-s.sz*.3;
    c.fillStyle=P.far;for(const h of s.hills){c.beginPath();c.ellipse(h.x,gy,h.w/2,h.h*1.6,0,Math.PI,0);c.fill()}
    c.fillStyle=P.mid;for(const h of s.hills){c.beginPath();c.ellipse(h.x+h.w*.4,gy,h.w/2.6,h.h,0,Math.PI,0);c.fill()}
    for(const t of s.trees)pine(c,t.x,gy+2,t.h*.6,t.h,0,t.seed);
    c.fillStyle=P.snow;c.fillRect(0,gy,W,H-gy);
    c.fillStyle="rgba(255,255,255,.8)";for(const f of s.flakes){f.y+=f.v/60;if(f.y>H)f.y=-4;c.beginPath();c.arc(f.x,f.y,f.r,0,7);c.fill()}
    for(const it of s.items)emo(c,it.e,it.x,it.y,s.sz*.62,false,it.r);
    emo(c,"🛷",s.x,s.y,s.sz*1.2);emo(c,"🎅",s.x+s.sz*.05,s.y-s.sz*.45,s.sz*.62);
    txt(c,"❤️".repeat(Math.max(0,s.lives)),10,16,13,P.ink,600,"left");
    for(const f of s.fx)txt(c,f.s,f.x,f.y-f.t*40,18,f.s[0]==="+"?P.green:P.red,900)}};

// ---------------- City Search (word search with our trip's cities) ----------------
const FIND={id:"find",name:"City Search",icon:"🔎",cat:"brain",col:["#6b46c1","#a98be6"],tag:"Find our cities",how:"Find the trip’s cities hidden in the letters. Drag your finger across a word to circle it. Words can go any direction!",
  low:true,scoreName:"Time",fmt:v=>{v=Math.round(v);return Math.floor(v/60)+":"+String(v%60).padStart(2,"0")},
  init(){const s=this,N=10;s.N=N;const cities=(typeof CITIES!=="undefined"?CITIES:[]).map(cname);const pool=[...new Set((cities.length?cities:["Paris","Prague","Riga","Dubai","Munich","Dresden","Warsaw","Tallinn","Helsinki","Vilnius"])
      .map(n=>n.normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/ł/g,"l").toUpperCase().replace(/[^A-Z]/g,"")).filter(n=>n.length>=4&&n.length<=N))];
    const D=[[1,0],[0,1],[1,1],[-1,1],[-1,0],[0,-1],[-1,-1],[1,-1]];
    for(let tries=0;tries<20;tries++){const g=Array.from({length:N},()=>Array(N).fill("")),placed=[];
      for(const w of shuffle(pool.slice()).sort((a,b)=>b.length-a.length)){if(placed.length>=7)break;let ok=false;
        for(let t=0;t<300&&!ok;t++){const [dx,dy]=pick(t<150?D.slice(0,4):D),x=ri(0,N-1),y=ri(0,N-1),ex=x+dx*(w.length-1),ey=y+dy*(w.length-1);if(ex<0||ey<0||ex>=N||ey>=N)continue;
          let fit=true;for(let i=0;i<w.length;i++){const ch=g[y+dy*i][x+dx*i];if(ch&&ch!==w[i]){fit=false;break}}if(!fit)continue;
          for(let i=0;i<w.length;i++)g[y+dy*i][x+dx*i]=w[i];placed.push({w,x,y,dx,dy,found:false});ok=true}}
      if(placed.length>=Math.min(6,pool.length)){s.g=g.map(r=>r.map(ch=>ch||"ABCDEFGHIJKLMNOPRSTUVWZ"[ri(0,22)]));s.words=placed;break}}
    const listH=80;s.cs=Math.floor(Math.min((W-16)/N,(H-listH-16)/N));s.ox=Math.floor((W-s.cs*N)/2);s.oy=8;s.sel=null;s.time=0;s.found=[];s.colors=[P.red,P.green,P.blue,P.gold,"#a06cd5","#e0789a","#3bb3c3"]},
  cell(x,y){const s=this;return [clamp(Math.floor((x-s.ox)/s.cs),0,s.N-1),clamp(Math.floor((y-s.oy)/s.cs),0,s.N-1)]},
  drag(x,y,isDown){const s=this,[cx,cy]=s.cell(x,y);if(isDown){if(x<s.ox||y<s.oy||x>s.ox+s.cs*s.N||y>s.oy+s.cs*s.N){s.sel=null;return}s.sel={x0:cx,y0:cy,x1:cx,y1:cy};return}if(!s.sel)return;
    let dx=cx-s.sel.x0,dy=cy-s.sel.y0;const ang=Math.round(Math.atan2(dy,dx)/(Math.PI/4)),len=Math.max(Math.abs(dx),Math.abs(dy)),ux=Math.round(Math.cos(ang*Math.PI/4)),uy=Math.round(Math.sin(ang*Math.PI/4));
    s.sel.x1=clamp(s.sel.x0+ux*len,0,s.N-1);s.sel.y1=clamp(s.sel.y0+uy*len,0,s.N-1)},
  release(){const s=this,sl=s.sel;s.sel=null;if(!sl)return true;const dx=Math.sign(sl.x1-sl.x0),dy=Math.sign(sl.y1-sl.y0),len=Math.max(Math.abs(sl.x1-sl.x0),Math.abs(sl.y1-sl.y0))+1;
    let w="";for(let i=0;i<len;i++)w+=s.g[sl.y0+dy*i][sl.x0+dx*i];
    const hit=s.words.find(q=>!q.found&&(q.w===w||q.w===[...w].reverse().join("")));
    if(hit){hit.found=true;s.found.push({x0:sl.x0,y0:sl.y0,x1:sl.x1,y1:sl.y1,c:s.colors[s.found.length%s.colors.length]});sfx("coin");E.burst(s.ox+(sl.x0+sl.x1+1)/2*s.cs,s.oy+(sl.y0+sl.y1+1)/2*s.cs,{n:14,k:"star",v0:50,v1:180,r0:2,r1:4});if(navigator.vibrate)try{navigator.vibrate(20)}catch(e){}if(s.words.every(q=>q.found))E.win("You found them all! 🔎")}
    return true},
  update(dt){this.time+=dt;E.setScore(this.time)},
  ghost(){const s=this;return {f:s.found.length,n:s.words.length}},
  drawGhost(c,g,n,k){const s=this,rows=Math.ceil(s.words.length/(s.words.length>4?3:2)),y=s.oy+s.cs*s.N+18+rows*24;ghostCard(c,k,n,96,18,(c,x,y2)=>{ghBar(c,x,y2+5,58,g.f/(g.n||1));ghTxt(c,`${g.f}/${g.n}`,x+64,y2+9)},y+50<H?{x:6,y,dir:"right"}:{},g.dead)},
  draw(c){const s=this,cs=s.cs;c.fillStyle=P.bg;c.fillRect(0,0,W,H);c.fillStyle=P.panel;rr(c,s.ox-4,s.oy-4,cs*s.N+8,cs*s.N+8,10);c.fill();
    const cap=(a,col,al)=>{c.save();c.globalAlpha=al;c.strokeStyle=col;c.lineCap="round";c.lineWidth=cs*.78;c.beginPath();c.moveTo(s.ox+a.x0*cs+cs/2,s.oy+a.y0*cs+cs/2);c.lineTo(s.ox+a.x1*cs+cs/2,s.oy+a.y1*cs+cs/2);c.stroke();c.restore()};
    s.found.forEach(f=>cap(f,f.c,.35));if(s.sel)cap(s.sel,P.gold,.5);
    for(let y=0;y<s.N;y++)for(let x=0;x<s.N;x++)txt(c,s.g[y][x],s.ox+x*cs+cs/2,s.oy+y*cs+cs/2+1,Math.round(cs*.52),P.ink,700);
    const top=s.oy+cs*s.N+18,cols=s.words.length>4?3:2,colW=(W-20)/cols;
    s.words.forEach((q,i)=>{const x=10+(i%cols)*colW+colW/2,y=top+Math.floor(i/cols)*24;const name=q.w[0]+q.w.slice(1).toLowerCase();txt(c,name,x,y,15,q.found?P.muted:P.ink,q.found?500:700);
      if(q.found){c.strokeStyle=P.muted;c.lineWidth=1.5;const tw=c.measureText(name).width;c.beginPath();c.moveTo(x-tw/2,y);c.lineTo(x+tw/2,y);c.stroke()}})}};

// ---------------- Snowy Slalom (ski down, dodge trees, escape the yeti) ----------------
function skier(c,x,y,s,ang,air,blink){c.save();c.translate(x,y);c.rotate(-ang*.9);const k=s/20;c.scale(k*(1+air*.25),k*(1+air*.25));if(blink)c.globalAlpha=.45;
  c.fillStyle="rgba(40,60,90,.18)";if(!air){c.beginPath();c.ellipse(0,12,12,4,0,0,7);c.fill()}
  c.strokeStyle="#3b78d1";c.lineWidth=3;c.lineCap="round";c.beginPath();c.moveTo(-5,-11);c.lineTo(-6,15);c.moveTo(5,-11);c.lineTo(6,15);c.stroke();
  c.strokeStyle="#5b4636";c.lineWidth=1.3;c.beginPath();c.moveTo(-9,-2);c.lineTo(-12,12);c.moveTo(9,-2);c.lineTo(12,12);c.stroke();
  c.fillStyle="#d0312d";rr(c,-7,-6,14,13,5);c.fill();c.fillStyle="#fff";c.fillRect(-7,4,14,2.5);c.fillStyle="#2a1d14";c.fillRect(-7,0,14,2);
  c.fillStyle="#f2c6a0";c.beginPath();c.arc(0,-9,4.5,0,7);c.fill();c.fillStyle="#fff";c.beginPath();c.moveTo(-4,-8);c.quadraticCurveTo(0,0,4,-8);c.fill();
  c.fillStyle="#d0312d";c.beginPath();c.moveTo(-4.5,-11);c.quadraticCurveTo(0,-20,5,-16);c.lineTo(4.5,-11);c.fill();c.fillStyle="#fff";c.fillRect(-5,-12.5,10,2.4);c.beginPath();c.arc(5.5,-16.5,1.8,0,7);c.fill();
  c.restore()}
function yeti(c,x,y,s,t,trip){c.save();c.translate(x,y);const k=s/40;c.scale(k,k);if(trip)c.rotate(Math.sin(t*12)*.6);
  const fur=P.dark?"#dfe9f2":"#f4f8fb",sh="#b8cadb";c.fillStyle=sh;c.beginPath();c.ellipse(0,6,22,24,0,0,7);c.fill();c.fillStyle=fur;c.beginPath();c.ellipse(-2,3,20,22,0,0,7);c.fill();
  const arm=Math.sin(t*10)*.5;[[-1,arm],[1,-arm]].forEach(([d,a])=>{c.save();c.translate(d*16,-6);c.rotate(d*(-.9+a));c.fillStyle=fur;c.beginPath();c.ellipse(0,-12,6,13,0,0,7);c.fill();c.fillStyle=sh;c.beginPath();c.ellipse(0,-24,5,4,0,0,7);c.fill();c.restore()});
  c.fillStyle="#9fb6ca";rr(c,-10,-14,20,15,6);c.fill();c.fillStyle="#fff";c.beginPath();c.arc(-4.5,-9,3,0,7);c.arc(4.5,-9,3,0,7);c.fill();c.fillStyle="#1d2733";c.beginPath();c.arc(-4,-8.5,1.5,0,7);c.arc(4,-8.5,1.5,0,7);c.fill();
  c.fillStyle="#5b2330";c.beginPath();c.ellipse(0,-2.5,5,3+Math.abs(Math.sin(t*8))*2,0,0,7);c.fill();c.fillStyle="#fff";c.fillRect(-3,-5,2,2);c.fillRect(1,-5,2,2);
  c.fillStyle=sh;c.beginPath();c.ellipse(-9,27,7,4,0,0,7);c.ellipse(9,27,7,4,0,0,7);c.fill();c.restore()}
const SKI={id:"ski",name:"Snowy Slalom",icon:"⛷️",cat:"action",col:["#2f6f9e","#9fd3f0"],tag:"Ski, jump, escape the yeti",scoreName:"Score",
  how:"Slide your finger left and right to steer Santa down the mountain.<br>Go between the flags, jump the ramps, grab presents 🎁 and dodge the trees.<br>Watch out for the <b>yeti</b>!",
  init(){const s=this;s.sz=clamp(W*.085,26,40);s.x=W/2;s.tx=W/2;s.sy=H*.3;s.v=230;s.dist=0;s.bonus=0;s.obs=[];s.next=0;s.lives=3;s.crash=0;s.inv=0;s.air=0;s.boost=0;s.ang=0;s.trail=[];s.flag=0;
    s.yeti=null;s.nextYeti=650;s.t=0;s.dots=Array.from({length:40},()=>({x:rnd(0,W),y:rnd(0,H),r:rnd(1,2.2)}));s.msg="";s.msgT=0},
  ghost(){const s=this;return {x:Math.round(s.x/W*1e3)/1e3,d:Math.round(s.dist),a:Math.round(s.ang*100)/100,c:s.crash>0?1:0}},
  drawGhost(c,g,n){const s=this,x=g.x*W,y=s.sy+(g.d-s.dist);if(y>-20&&y<H+20){skier(c,x,y,s.sz,g.c?.8:g.a,0,false);ghostTag(c,x,y-s.sz*1.4,n)}else ghostTag(c,x,y<0?12:H-12,n,y<0?"▲ ":"▼ ")},
  drag(x){this.tx=clamp(x,16,W-16)},key(k){if(k==="left")this.tx=clamp(this.x-W*.18,16,W-16);if(k==="right")this.tx=clamp(this.x+W*.18,16,W-16)},
  spawn(y){const s=this,r=GR(),sz=s.sz,lvl=Math.min(1,s.dist/9000);
    if(r<.2){const gap=clamp(W*.34-lvl*W*.08,sz*3,W*.4),cx=rnd(gap/2+20,W-gap/2-20);s.obs.push({t:"gate",x:cx,y,gap,col:(s.flag++%2)?P.blue:P.red,done:0})}
    else if(r<.27)s.obs.push({t:"ramp",x:rnd(40,W-40),y,w:sz*1.6})
    else if(r<.36)s.obs.push({t:"gift",x:rnd(30,W-30),y})
    else{const n=GR()<.35+lvl*.3?ri(2,3):1;for(let i=0;i<n;i++)s.obs.push(GR()<.18?{t:"rock",x:rnd(20,W-20),y:y+rnd(-20,20),r:sz*rnd(.35,.5)}:{t:"tree",x:rnd(16,W-16),y:y+rnd(-30,30),w:sz*rnd(.9,1.3),seed:ri(1,9999),deco:GR()<.15?1:0})}},
  update(dt){const s=this;s.t+=dt;if(s.msgT>0)s.msgT-=dt;if(s.inv>0)s.inv-=dt;
    if(s.crash>0){s.crash-=dt;if(s.crash<=0){s.inv=1.6;s.v=Math.max(200,s.v*.6)}}
    const tgtV=Math.min(560,230+s.dist/30)*(s.boost>0?1.3:1);if(s.boost>0)s.boost-=dt;
    if(s.crash<=0){s.v+=(tgtV-s.v)*Math.min(1,dt*1.2);const dx=s.tx-s.x,lat=clamp(dx*5,-s.v*.85,s.v*.85);s.x=clamp(s.x+lat*dt,14,W-14);s.ang=Math.atan2(lat,s.v)}
    const mv=s.crash>0?0:s.v*dt*(1-Math.abs(s.ang)*.25);s.dist+=mv;if(s.air>0)s.air-=dt;
    while(s.next<s.dist+H*1.2){s.spawn(s.next+H);s.next+=rnd(70,150)*clamp(1.1-s.dist/20000,.6,1.1)}
    for(const o of s.obs){const y=s.sy+(o.y-s.dist-H);o.sy=y}
    s.obs=s.obs.filter(o=>o.y-s.dist-H>-H*.6);
    if(mv>0){s.trail.push({x:s.x,y:s.dist,air:s.air>0});if(s.trail.length>60)s.trail.shift()}
    E.setScore(Math.floor(s.dist/12)+s.bonus);
    // collisions
    const px=s.x,py=s.sy,hr=s.sz*.32;
    for(const o of s.obs){const dy=o.sy-py;if(Math.abs(dy)>s.sz*1.4)continue;
      if(o.t==="gate"&&!o.done&&dy<0){o.done=1;if(Math.abs(px-o.x)<o.gap/2){s.bonus+=10;sfx("gate");E.floatTxt(o.x,py-20,"+10",P.green,16);if(s.yeti)s.yeti.d+=30}else{E.floatTxt(px,py-24,"Missed!",P.muted,13)}}
      if(o.t==="gift"&&!o.done&&Math.hypot(o.x-px,dy)<s.sz*.6){o.done=1;s.bonus+=5;sfx("coin");E.burst(o.x,o.sy,{n:10,k:"star",v0:40,v1:150,r0:2,r1:3.5})}
      if(o.t==="ramp"&&!o.done&&Math.abs(dy)<8&&Math.abs(o.x-px)<o.w/2&&s.air<=0&&s.crash<=0){o.done=1;s.air=.95;s.boost=2;s.bonus+=15;sfx("whoosh");E.floatTxt(px,py-30,"Jump! +15",P.gold,17);if(s.yeti)s.yeti.d+=70}
      if(s.air>0||s.inv>0||s.crash>0)continue;
      if(o.t==="tree"&&Math.abs(o.x-px)<o.w*.32+hr*.6&&dy<s.sz*.1&&dy>-s.sz*.55||o.t==="rock"&&Math.hypot(o.x-px,dy)<o.r+hr*.7){s.hit(o.t==="tree"?"tree":"rock");if(E.state!=="play")return;break}}
    // the yeti
    if(!s.yeti&&E.score>=s.nextYeti){s.yeti={d:200,t:0,x:W/2,trip:0};s.msg="⚠️ YETI! Go through flags & jump ramps!";s.msgT=2.4;sfx("bad")}
    const y=s.yeti;if(y){y.t+=dt;if(y.trip>0){y.trip-=dt;y.d+=dt*240;if(y.trip<=0){s.yeti=null;s.nextYeti=E.score+900}}
      else{y.d-=dt*(s.crash>0?70:26);y.x+=(s.x-y.x)*Math.min(1,dt*1.6);
        if(y.t>10){y.trip=1.6;s.bonus+=50;sfx("win");s.msg="The yeti fell over! +50";s.msgT=1.8}
        else if(y.d<=12){if(s.inv>0&&y.d>-5){}else{sfx("boom");E.shake(9,.5);s.lives=0;E.over("The yeti caught you! 👣");return}}}}
    for(const d of s.dots){d.y-=mv;if(d.y<0){d.y+=H;d.x=rnd(0,W)}}},
  hit(what){const s=this;s.lives--;s.crash=.9;sfx("hit");E.shake(6);E.burst(s.x,s.sy,{n:16,c:["#fff",P.snow2,"#cfe2f3"],up:140});if(s.yeti)s.yeti.d-=40;
    if(s.lives<=0)E.over(what==="tree"?"Crashed into a tree!":"Hit a rock!")},
  draw(c){const s=this;const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,P.dark?"#c9d6e2":"#ffffff");g.addColorStop(1,P.dark?"#9fb3c5":"#e4eef6");c.fillStyle=g;c.fillRect(0,0,W,H);
    c.fillStyle=P.dark?"rgba(255,255,255,.35)":"rgba(170,195,220,.5)";for(const d of s.dots){c.beginPath();c.arc(d.x,d.y,d.r,0,7);c.fill()}
    c.strokeStyle=P.dark?"rgba(90,110,135,.35)":"rgba(150,175,200,.55)";c.lineWidth=1.6;for(const off of[-4,4]){c.beginPath();let pen=false;for(const p of s.trail){const y=s.sy-(s.dist-p.y);if(p.air){pen=false;continue}pen?c.lineTo(p.x+off,y):c.moveTo(p.x+off,y);pen=true}c.stroke()}
    const items=s.obs.filter(o=>o.sy>-60&&o.sy<H+60).sort((a,b)=>a.sy-b.sy);
    for(const o of items){if(o.t==="tree")pine(c,o.x,o.sy+o.w*.25,o.w,o.w*1.5,o.deco,o.seed);
      else if(o.t==="rock"){c.fillStyle="#7d8894";c.beginPath();c.ellipse(o.x,o.sy,o.r,o.r*.75,0,0,7);c.fill();c.fillStyle="#a3adb8";c.beginPath();c.ellipse(o.x-o.r*.25,o.sy-o.r*.25,o.r*.45,o.r*.3,0,0,7);c.fill();c.fillStyle=P.snow;c.beginPath();c.ellipse(o.x,o.sy-o.r*.55,o.r*.6,o.r*.22,0,0,7);c.fill()}
      else if(o.t==="gift"&&!o.done)emo(c,"🎁",o.x,o.sy,s.sz*.8)
      else if(o.t==="ramp"){c.fillStyle=P.dark?"#7fa1c0":"#b9d3e8";c.beginPath();c.moveTo(o.x-o.w/2,o.sy+6);c.lineTo(o.x+o.w/2,o.sy+6);c.lineTo(o.x+o.w*.35,o.sy-8);c.lineTo(o.x-o.w*.35,o.sy-8);c.closePath();c.fill();c.fillStyle="#f0c24b";c.fillRect(o.x-o.w*.35,o.sy-9,o.w*.7,3)}
      else if(o.t==="gate"){[o.x-o.gap/2,o.x+o.gap/2].forEach(fx=>{c.strokeStyle="#555";c.lineWidth=2;c.beginPath();c.moveTo(fx,o.sy+4);c.lineTo(fx,o.sy-26);c.stroke();c.fillStyle=o.done?P.muted:o.col;c.beginPath();c.moveTo(fx,o.sy-26);c.lineTo(fx+(fx<o.x?14:-14),o.sy-20);c.lineTo(fx,o.sy-14);c.fill()})}}
    const air=s.air>0?Math.sin((1-s.air/.95)*Math.PI):0;skier(c,s.x,s.sy-air*18,s.sz,s.crash>0?Math.sin(s.t*20)*1.4:s.ang,air,s.inv>0&&Math.floor(s.t*10)%2);
    if(s.yeti){const y=s.yeti;yeti(c,y.x,s.sy-y.d-20,s.sz*1.5,y.t,y.trip>0)}
    txt(c,"❤️".repeat(Math.max(0,s.lives)),10,16,13,P.ink,600,"left");
    if(s.msgT>0)txtO(c,s.msg,W/2,H*.7,15,"#fff","rgba(200,40,40,.7)",800)}};

// ---------------- Bauble Slice (swipe to slice) ----------------
const BCOL=[["#e2574c","#8e1f1a"],["#f0c24b","#9a6a12"],["#3b82c4","#163e66"],["#2f9a62","#124a2d"],["#a463d6","#4c2470"],["#cfd8e0","#6d7c8a"]];
function bauble(c,r,col,pat){const g=c.createRadialGradient(-r*.35,-r*.35,r*.1,0,0,r);g.addColorStop(0,"#fff");g.addColorStop(.18,col[0]);g.addColorStop(1,col[1]);c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,7);c.fill();
  c.save();c.beginPath();c.arc(0,0,r,0,7);c.clip();c.globalAlpha=.75;if(pat===0){c.fillStyle="rgba(255,255,255,.8)";c.fillRect(-r,-r*.12,r*2,r*.24);c.fillStyle="rgba(255,255,255,.5)";c.fillRect(-r,r*.25,r*2,r*.08)}
  else if(pat===1){c.fillStyle="rgba(255,255,255,.85)";for(let i=0;i<6;i++){const a=i*1.05;c.beginPath();c.arc(Math.cos(a)*r*.55,Math.sin(a)*r*.55,r*.12,0,7);c.fill()}}
  else{c.strokeStyle="rgba(255,255,255,.8)";c.lineWidth=r*.1;c.beginPath();for(let x=-r;x<=r;x+=r*.25)c.lineTo(x,Math.sin(x/r*6)*r*.18);c.stroke()}c.restore();
  c.fillStyle="#d9b24a";rr(c,-r*.22,-r*1.12,r*.44,r*.26,2);c.fill();c.strokeStyle="#d9b24a";c.lineWidth=2;c.beginPath();c.arc(0,-r*1.2,r*.13,Math.PI,0);c.stroke();
  c.fillStyle="rgba(255,255,255,.7)";c.beginPath();c.ellipse(-r*.38,-r*.42,r*.16,r*.28,.6,0,7);c.fill()}
function ginger(c,r){c.fillStyle="#b9733a";c.beginPath();c.arc(0,-r*.55,r*.38,0,7);c.fill();rr(c,-r*.35,-r*.25,r*.7,r*.75,r*.2);c.fill();
  c.lineWidth=r*.3;c.lineCap="round";c.strokeStyle="#b9733a";c.beginPath();c.moveTo(-r*.3,-r*.1);c.lineTo(-r*.75,r*.15);c.moveTo(r*.3,-r*.1);c.lineTo(r*.75,r*.15);c.moveTo(-r*.2,r*.45);c.lineTo(-r*.4,r*.95);c.moveTo(r*.2,r*.45);c.lineTo(r*.4,r*.95);c.stroke();
  c.strokeStyle="#fff";c.lineWidth=r*.06;c.beginPath();c.moveTo(-r*.72,r*.05);c.lineTo(-r*.6,r*.2);c.moveTo(r*.72,r*.05);c.lineTo(r*.6,r*.2);c.stroke();c.fillStyle="#fff";[[-.13,-.62],[.13,-.62]].forEach(([a,b])=>{c.beginPath();c.arc(a*r,b*r,r*.06,0,7);c.fill()});
  c.beginPath();c.arc(0,-r*.48,r*.17,.2,Math.PI-.2);c.strokeStyle="#fff";c.stroke();c.fillStyle="#e2574c";c.beginPath();c.arc(0,0,r*.08,0,7);c.arc(0,r*.25,r*.08,0,7);c.fill()}
function coal(c,r,t){c.save();c.shadowColor="#ff7a2e";c.shadowBlur=10+Math.sin(t*10)*5;c.fillStyle="#2b2b2e";c.beginPath();for(let i=0;i<9;i++){const a=i/9*Math.PI*2,rr2=r*(.82+(i%3)*.09);c.lineTo(Math.cos(a)*rr2,Math.sin(a)*rr2)}c.closePath();c.fill();c.restore();
  c.fillStyle="#ff8a3d";for(let i=0;i<4;i++){c.globalAlpha=.5+.5*Math.sin(t*9+i*2);c.beginPath();c.arc(Math.cos(i*1.7)*r*.4,Math.sin(i*1.7)*r*.4,r*.09,0,7);c.fill()}c.globalAlpha=1;
  c.fillStyle="#555";c.beginPath();c.ellipse(-r*.3,-r*.35,r*.22,r*.12,-.5,0,7);c.fill()}
const SLICE={id:"slice",name:"Bauble Slice",icon:"🔮",cat:"action",col:["#a463d6","#e2574c"],tag:"Swipe to slice",how:"Swipe your finger to slice the baubles and gingerbread.<br>Don’t let 3 fall, and <b>never slice the coal!</b>",
  init(){const s=this;s.items=[];s.halves=[];s.blade=[];s.next=.6;s.t=0;s.miss=0;s.g=H*1.05;s.r=clamp(W*.075,24,38);s.combo=0;s.flakes=Array.from({length:40},()=>({x:rnd(0,W),y:rnd(0,H),r:rnd(.8,2.4),v:rnd(10,30)}));
    s.lights=Array.from({length:14},(_,i)=>({x:(i+.5)*W/14,c:pick(["#e2574c","#f0c24b","#5ea7e6","#2f9a62","#a463d6"]),p:rnd(0,6)}))},
  launch(){const s=this,n=Math.min(5,1+Math.floor(rnd(0,1.6+E.score/12)));for(let i=0;i<n;i++){const x=rnd(W*.15,W*.85),h=rnd(H*.5,H*.85),vy=-Math.sqrt(2*s.g*h),vx=(W/2-x)*rnd(.2,.9)/(Math.abs(vy)/s.g*2);
    const coalOK=E.score>=3&&GR()<.13+Math.min(.1,E.score/400);const kind=coalOK?"coal":GR()<.18?"ginger":"bauble";
    s.items.push({kind,x,y:H+s.r,vx,vy,rot:rnd(0,6),vr:rnd(-3,3),col:pick(BCOL),pat:ri(0,2),r:s.r*(kind==="ginger"?1.1:rnd(.9,1.1)),delay:i*rnd(.05,.25)})}sfx("swish")},
  drag(x,y,isDown){const s=this;if(isDown){s.blade=[];s.combo=0}s.blade.push({x,y,t:s.t});if(s.blade.length<2)return;const a=s.blade[s.blade.length-2],b=s.blade[s.blade.length-1],len=Math.hypot(b.x-a.x,b.y-a.y);if(len<4)return;
    for(const it of s.items){if(it.cut||it.delay>0)continue;const d=segDist(it.x,it.y,a.x,a.y,b.x,b.y);if(d<it.r){it.cut=1;s.cutIt(it,Math.atan2(b.y-a.y,b.x-a.x));if(E.state!=="play")return}}},
  release(){const s=this;if(s.combo>=3){const bonus=s.combo;E.add(bonus);sfx("win");E.floatTxt(W/2,H*.3,`Combo ×${s.combo} +${bonus}`,P.gold,22)}s.combo=0;return true},
  cutIt(it,ang){const s=this;if(it.kind==="coal"){sfx("boom");E.shake(10,.5);E.burst(it.x,it.y,{n:30,c:["#333","#ff8a3d","#ffd27a","#666"],v0:120,v1:380,r0:2,r1:5});E.over("You sliced the coal! 💥");return}
    s.combo++;E.add(it.kind==="ginger"?2:1);sfx("slice");const nx=Math.cos(ang+Math.PI/2),ny=Math.sin(ang+Math.PI/2);
    [-1,1].forEach(d=>s.halves.push({...it,ang,side:d,vx:it.vx+nx*d*90,vy:Math.min(it.vy,0)*.4+ny*d*90-60,vr:d*rnd(3,6),t:0}));
    const col=it.kind==="ginger"?["#b9733a","#fff","#e2574c"]:[it.col[0],"#fff",it.col[1]];E.burst(it.x,it.y,{n:14,c:col,k:it.kind==="ginger"?"dot":"star",v0:60,v1:220,r0:2,r1:4,up:20})},
  update(dt){const s=this;s.t+=dt;s.next-=dt;if(s.next<=0){s.launch();s.next=clamp(1.9-E.score/60,.9,1.9)*rnd(.85,1.15)}
    for(const it of s.items){if(it.delay>0){it.delay-=dt;continue}it.vy+=s.g*dt;it.x+=it.vx*dt;it.y+=it.vy*dt;it.rot+=it.vr*dt;
      if(!it.cut&&it.vy>0&&it.y>H+it.r*1.5){it.gone=1;if(it.kind!=="coal"){s.miss++;sfx("thud");E.floatTxt(clamp(it.x,30,W-30),H-30,"✗",P.red,26);if(s.miss>=3){E.over("Three got away!");return}}}}
    s.items=s.items.filter(it=>!it.cut&&!it.gone);
    for(const h of s.halves){h.t+=dt;h.vy+=s.g*dt;h.x+=h.vx*dt;h.y+=h.vy*dt;h.rot+=h.vr*dt}s.halves=s.halves.filter(h=>h.y<H+80&&h.t<3);
    s.blade=s.blade.filter(p=>s.t-p.t<.14);for(const f of s.flakes){f.y+=f.v*dt;if(f.y>H)f.y=-4}},
  drawItem(c,it){c.save();c.translate(it.x,it.y);if(it.side){c.rotate(it.ang);c.beginPath();c.rect(-it.r*2,it.side<0?-it.r*2:0,it.r*4,it.r*2);c.clip();c.rotate(-it.ang)}c.rotate(it.rot);
    if(it.kind==="bauble")bauble(c,it.r,it.col,it.pat);else if(it.kind==="ginger")ginger(c,it.r);else coal(c,it.r,this.t);c.restore()},
  ghostMs:70,ghost(){const s=this;return {b:s.blade.slice(-7).map(p=>[r3(p.x/W),r3(p.y/H)])}},
  drawGhost(c,g,n){const b=g.b||[];if(b.length<2)return;c.save();c.strokeStyle="#bde3ff";c.lineCap="round";c.lineJoin="round";c.lineWidth=5;c.beginPath();b.forEach(([x,y],i)=>i?c.lineTo(x*W,y*H):c.moveTo(x*W,y*H));c.stroke();c.restore();const l=b[b.length-1];ghostTag(c,l[0]*W,l[1]*H-18,n)},
  draw(c){const s=this;const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,P.dark?"#0c1424":"#1d2f52");g.addColorStop(1,P.dark?"#1d1430":"#3b2a5e");c.fillStyle=g;c.fillRect(0,0,W,H);
    c.strokeStyle="rgba(30,30,30,.6)";c.lineWidth=1.5;c.beginPath();c.moveTo(0,14);for(const l of s.lights)c.quadraticCurveTo(l.x-W/28,26,l.x,16);c.stroke();
    for(const l of s.lights){c.save();c.fillStyle=l.c;c.globalAlpha=.6+.4*Math.sin(s.t*3+l.p);c.shadowColor=l.c;c.shadowBlur=12;c.beginPath();c.ellipse(l.x,21,3.5,5,0,0,7);c.fill();c.restore()}
    c.fillStyle="rgba(255,255,255,.7)";for(const f of s.flakes){c.beginPath();c.arc(f.x,f.y,f.r,0,7);c.fill()}
    for(const h of s.halves)s.drawItem(c,h);for(const it of s.items)if(it.delay<=0)s.drawItem(c,it);
    if(s.blade.length>1){c.lineCap="round";c.lineJoin="round";for(let i=1;i<s.blade.length;i++){const a=s.blade[i-1],b=s.blade[i],k=i/s.blade.length;c.strokeStyle=`rgba(255,255,255,${.35+k*.6})`;c.lineWidth=2+k*7;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}
      c.save();c.shadowColor="#9fd3ff";c.shadowBlur=12;c.strokeStyle="rgba(190,225,255,.8)";c.lineWidth=2;c.beginPath();s.blade.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke();c.restore()}
    for(let i=0;i<3;i++)txt(c,"✗",W-18-i*22,44,20,i<s.miss?P.red:"rgba(255,255,255,.3)",900);
    if(E.state==="play"&&s.t<2.5){c.globalAlpha=clamp(2.5-s.t,0,1);txtO(c,"Swipe to slice!",W/2,H*.5,20,"#fff","rgba(0,0,0,.4)",800);c.globalAlpha=1}}};
function segDist(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;let t=l?((px-ax)*dx+(py-ay)*dy)/l:0;t=clamp(t,0,1);return Math.hypot(px-(ax+t*dx),py-(ay+t*dy))}

// ---------------- map tiles (online games) ----------------
const TILEC={};let tileErr=0,tileOK=0;
function tile(url){let t=TILEC[url];if(!t){t=TILEC[url]={img:new Image(),ok:0,err:0};t.img.onload=()=>{t.ok=1;tileOK++};t.img.onerror=()=>{t.err=1;tileErr++};t.img.src=url}return t}
const MX=lon=>(lon+180)/360,MY=lat=>{const s=Math.sin(lat*Math.PI/180);return .5-Math.log((1+s)/(1-s))/(4*Math.PI)};
const IX=x=>x*360-180,IY=y=>180/Math.PI*Math.atan(Math.sinh(Math.PI*(1-2*y)));
const T_SAT=(z,x,y)=>`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
const T_GRAY=(z,x,y)=>`https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_${P.dark?"Dark":"Light"}_Gray_Base/MapServer/tile/${z}/${y}/${x}`;
function drawMap(c,src,cx,cy,zoom,w,h,maxZ,ox,oy){ox=ox||0;oy=oy||0;const S=256*Math.pow(2,zoom),z=clamp(Math.round(zoom+(DPR>1.5?.55:0)),1,maxZ||17),n=1<<z,ts=S/n,x0=cx*S-w/2,y0=cy*S-h/2;let loading=0;
  const tx0=Math.floor(x0/ts),tx1=Math.floor((x0+w)/ts),ty0=Math.max(0,Math.floor(y0/ts)),ty1=Math.min(n-1,Math.floor((y0+h)/ts));
  for(let ty=ty0;ty<=ty1;ty++)for(let tx=tx0;tx<=tx1;tx++){const X=ox+tx*ts-x0,Y=oy+ty*ts-y0,wx=((tx%n)+n)%n,t=tile(src(z,wx,ty));
    if(t.ok)c.drawImage(t.img,X,Y,ts+.6,ts+.6);else{if(!t.err)loading++;for(let up=1;up<=5&&z-up>=0;up++){const f=1<<up,px=wx>>up,py=ty>>up,pt=TILEC[src(z-up,px,py)];if(pt&&pt.ok){const sz=256/f;c.drawImage(pt.img,(wx-px*f)*sz,(ty-py*f)*sz,sz,sz,X,Y,ts+.6,ts+.6);break}}}}
  return loading}
function km(a,b){const R=6371,r=Math.PI/180,dl=(b[1]-a[1])*r,dn=(b[0]-a[0])*r,h=Math.sin(dl/2)**2+Math.cos(a[1]*r)*Math.cos(b[1]*r)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
function pinMark(c,x,y,col,s){c.save();c.translate(x,y);c.fillStyle="rgba(0,0,0,.25)";c.beginPath();c.ellipse(0,2,s*.35,s*.12,0,0,7);c.fill();c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-s*.15,-s*.35,-s*.45,-s*.5,-s*.45,-s*.78);c.arc(0,-s*.78,s*.45,Math.PI,0);c.bezierCurveTo(s*.45,-s*.5,s*.15,-s*.35,0,0);c.fill();
  c.fillStyle="#fff";c.beginPath();c.arc(0,-s*.78,s*.17,0,7);c.fill();c.restore()}

// ---------------- Pin the City (online map) ----------------
const PIN_X=[["Rome","🇮🇹",12.4964,41.9028],["Madrid","🇪🇸",-3.7038,40.4168],["London","🇬🇧",-0.1276,51.5072],["Berlin","🇩🇪",13.405,52.52],["Vienna","🇦🇹",16.3738,48.2082],["Amsterdam","🇳🇱",4.9041,52.3676],["Brussels","🇧🇪",4.3517,50.8503],
  ["Oslo","🇳🇴",10.7522,59.9139],["Stockholm","🇸🇪",18.0686,59.3293],["Copenhagen","🇩🇰",12.5683,55.6761],["Budapest","🇭🇺",19.0402,47.4979],["Athens","🇬🇷",23.7275,37.9838],["Lisbon","🇵🇹",-9.1393,38.7223],["Dublin","🇮🇪",-6.2603,53.3498],
  ["Zurich","🇨🇭",8.5417,47.3769],["Venice","🇮🇹",12.3155,45.4408],["Barcelona","🇪🇸",2.1734,41.3851],["Edinburgh","🇬🇧",-3.1883,55.9533],["Hamburg","🇩🇪",9.9937,53.5511],["Milan","🇮🇹",9.19,45.4642],["Salzburg","🇦🇹",13.055,47.8095],["Bucharest","🇷🇴",26.1025,44.4268]];
const FLAG={France:"🇫🇷",Germany:"🇩🇪",Czechia:"🇨🇿",Poland:"🇵🇱",Lithuania:"🇱🇹",Latvia:"🇱🇻",Estonia:"🇪🇪",Finland:"🇫🇮",Austria:"🇦🇹"};
const PIN={id:"pin",name:"Pin the City",icon:"📍",cat:"online",online:true,col:["#2f8a58","#3b82c4"],scoreName:"Points",noPause:true,
  tag:"Tap where the city is",how:"A city name comes up. Tap where you think it is on the map of Europe (no names on it!).<br>The closer you are, the more points. 10 cities.",
  init(){const s=this;const trip=(typeof CITIES!=="undefined"?CITIES:[]).filter(c=>c.ll&&c.ll[0]>-11&&c.ll[0]<32&&c.ll[1]>35&&c.ll[1]<71).map(c=>[cname(c),FLAG[c.country]||"",c.ll[0],c.ll[1]]);
    s.qs=shuffle(trip).slice(0,6).concat(shuffle(PIN_X.slice()).slice(0,10)).slice(0,10);s.qs=shuffle(s.qs);s.i=0;s.phase="ask";s.t=0;s.guess=null;s.res=null;
    s.top=64;s.mw=W;s.mh=H-s.top;const b=[-11,32,35,70.8],dx=MX(b[1])-MX(b[0]),dy=MY(b[2])-MY(b[3]),S=Math.min(s.mw/dx,s.mh/dy);s.zoom=Math.log2(S/256);s.S=S;s.cx=(MX(b[0])+MX(b[1]))/2;s.cy=(MY(b[2])+MY(b[3]))/2},
  toScreen(lon,lat){const s=this;return [(MX(lon)-s.cx)*s.S+s.mw/2,(MY(lat)-s.cy)*s.S+s.mh/2+s.top]},
  toLL(x,y){const s=this;return [IX((x-s.mw/2)/s.S+s.cx),IY((y-s.top-s.mh/2)/s.S+s.cy)]},
  press(x,y){const s=this;if(s.phase==="ask"){if(y<s.top)return;const q=s.qs[s.i],ll=s.toLL(x,y),d=km(ll,[q[2],q[3]]),pts=Math.round(1000*Math.exp(-d/350));s.guess=[x,y];s.res={d,pts};s.phase="show";s.t=0;E.add(pts);sfx(pts>700?"coin":pts>300?"pop":"thud");
      if(pts>850){const [tx,ty]=s.toScreen(q[2],q[3]);E.burst(tx,ty,{n:16,k:"star"})}}
    else if(s.phase==="show"&&s.t>.7)s.nextQ()},
  nextQ(){const s=this;s.i++;s.guess=null;s.res=null;s.t=0;if(s.i>=s.qs.length){s.phase="done";const sc=E.score;E.over(sc>=8000?"Map master! 🌍":sc>=5000?"Great map skills! 🗺️":"Good try! 📍",`Average ${Math.round(sc/10)} points a city`);return}s.phase="ask"},
  update(dt){const s=this;s.t+=dt;if(s.phase==="show"&&s.t>3.2)s.nextQ()},
  ghost(){const s=this,ll=s.guess&&s.phase!=="ask"?s.toLL(s.guess[0],s.guess[1]):null;return {i:s.i,n:s.qs.length,g:ll?[r3(ll[0]),r3(ll[1])]:0}},
  drawGhost(c,g,n,k){const s=this;if(g.i===s.i&&g.g){const [x,y]=s.toScreen(g.g[0],g.g[1]);emo(c,"📍",x,y-12,26);ghostTag(c,x,y-34,n)}
    else ghostCard(c,k,n,70,14,(c,x,y)=>ghTxt(c,g.i>=g.n?"finished":`city ${Math.min(g.i+1,g.n)}/${g.n}`,x,y+7,11),{x:W-90,y:s.top+6},g.dead)},
  draw(c){const s=this;c.fillStyle=P.dark?"#1d2228":"#dfe6ec";c.fillRect(0,0,W,H);c.save();c.beginPath();c.rect(0,s.top,s.mw,s.mh);c.clip();
    const loading=drawMap(c,T_GRAY,s.cx,s.cy,s.zoom,s.mw,s.mh,16,0,s.top);c.restore();
    if(tileErr>3&&!tileOK)txtO(c,navigator.onLine===false?"No internet, so no map 🌐":"The map website isn’t answering 🌐",W/2,s.top+s.mh/2,16,"#fff","rgba(0,0,0,.5)",800);
    else if(loading&&!tileOK)txt(c,"Loading map…",W/2,s.top+s.mh/2,15,P.muted,600);
    const q=s.qs[s.i];c.fillStyle=P.dark?"#241f1a":"#fffaf2";c.fillRect(0,0,W,s.top);c.fillStyle=P.line;c.fillRect(0,s.top-1,W,1);
    if(q){txt(c,`City ${Math.min(s.i+1,10)} of 10`,W/2,15,11,P.muted,700);txt(c,`${q[1]} Where is ${q[0]}?`,W/2,40,Math.min(22,W/16),P.ink,800)}
    if(s.phase==="show"&&q){const [tx,ty]=s.toScreen(q[2],q[3]),[gx,gy]=s.guess,k=clamp(s.t/.6,0,1);
      c.strokeStyle=P.dark?"#fff":"#2a2521";c.setLineDash([6,5]);c.lineWidth=2;c.beginPath();c.moveTo(gx,gy);c.lineTo(gx+(tx-gx)*k,gy+(ty-gy)*k);c.stroke();c.setLineDash([]);
      pinMark(c,gx,gy,"#3b82c4",26);if(k>=1){pinMark(c,tx,ty,"#d0312d",30);const mx=(gx+tx)/2,my=(gy+ty)/2-14;txtO(c,`${Math.round(s.res.d)} km · +${s.res.pts}`,clamp(mx,70,W-70),clamp(my,s.top+20,H-20),15,"#fff","rgba(0,0,0,.55)",800)}
      if(s.t>.7)txtO(c,"Tap for the next city",W/2,H-22,13,"#fff","rgba(0,0,0,.45)",700)}
    else if(s.phase==="ask"&&E.state==="play"&&s.i===0&&s.t<3){c.globalAlpha=clamp(3-s.t,0,1);txtO(c,"Tap the map!",W/2,s.top+40,16,"#fff","rgba(0,0,0,.45)",800);c.globalAlpha=1}}};

// ---------------- Sky Spy (satellite photos, online) ----------------
const SPY_P=[["paris","the Eiffel Tower",48.85826,2.29451],["paris","the Arc de Triomphe",48.87378,2.29504],["paris","the Louvre",48.861,2.33585],["strasbourg","the Cathedral",48.58183,7.75097],
  ["cologne","the Cathedral",50.9413,6.95828],["cologne","the Hohenzollern Bridge",50.94136,6.96526],["rothenburg","the walled Old Town",49.37717,10.17912],["nuremberg","the Imperial Castle",49.45785,11.07613],
  ["munich","Marienplatz",48.13737,11.57549],["munich","Nymphenburg Palace",48.15826,11.50337],["dresden","the Zwinger",51.05303,13.73389],["dresden","the Frauenkirche",51.05189,13.74155],
  ["prague","the Charles Bridge",50.08648,14.41141],["prague","Prague Castle",50.09086,14.4005],["prague","Old Town Square",50.0875,14.42131],["krakow","the Main Square",50.06168,19.93727],["krakow","Wawel Castle",50.05403,19.93539],
  ["warsaw","the Palace of Culture",52.2318,21.00602],["warsaw","the National Stadium",52.23947,21.04569],["vilnius","Cathedral Square",54.68597,25.28754],["riga","the Old Town",56.94725,24.10686],["riga","the Central Market",56.94394,24.11481],
  ["tallinn","the Old Town",59.43725,24.74536],["helsinki","Senate Square",60.17033,24.95219],["helsinki","the Suomenlinna sea fortress",60.1454,24.9881],["rovaniemi","Santa Claus Village",66.54349,25.84724],
  ["dubai","the Burj Khalifa",25.19716,55.27438],["dubai","the Palm Jumeirah",25.11241,55.139],["dubai","the Burj Al Arab",25.14124,55.1853]];
const SPY_Z=[17,15,13];
const SPY={id:"spy",name:"Sky Spy",icon:"🛰️",cat:"online",online:true,dom:true,col:["#1f3b57","#4f86b8"],scoreName:"Points",
  tag:"Guess the city from space",how:"You see a satellite photo of somewhere on our trip. Which city is it?<br>Get it straight away for 3 points. Zoom out for a clue, but it costs a point.",
  init(){const s=this,el=E.dom;s.el=el;const cities=(typeof CITIES!=="undefined"?CITIES:[]);s.names=Object.fromEntries(cities.map(c=>[c.id,cname(c)]).filter(([id])=>SPY_P.some(p=>p[0]===id)));s.ours=true;
    if(Object.keys(s.names).length<4){s.ours=false;s.names={};SPY_P.forEach(p=>{s.names[p[0]]=p[0]==="krakow"?"Kraków":p[0][0].toUpperCase()+p[0].slice(1)})}
    const pool=SPY_P.filter(p=>s.names[p[0]]),byC={};shuffle(pool.slice()).forEach(p=>{(byC[p[0]]=byC[p[0]]||[]).push(p)});
    s.rounds=shuffle(Object.values(byC).map(a=>a[0])).slice(0,8);s.i=0;
    el.innerHTML=`<div class="spy"><div class="spy-top"><span class="spy-r"></span><span class="spy-pts"></span></div><div class="spy-map"><canvas></canvas><div class="spy-ring"></div><div class="spy-lbl" hidden></div><div class="spy-load" hidden>Loading photo…</div></div>
      <p class="spy-q">${s.ours?"Which city on our trip is this?":"Which city is this?"}</p><div class="spy-opts"></div><div class="spy-acts"><button type="button" class="spy-zoom">🔍 Zoom out <small>(−1 point)</small></button><button type="button" class="spy-next" hidden>Next ›</button></div></div>`;
    s.cv=el.querySelector("canvas");s.cx2=s.cv.getContext("2d");el.querySelector(".spy-zoom").onclick=()=>s.zoomOut();el.querySelector(".spy-next").onclick=()=>s.next();s.layout();s.setRound()},
  layout(){const s=this;if(!s.cv)return;const box=s.el.querySelector(".spy-map"),w=Math.min(E.W-24,480),h=Math.round(Math.max(170,Math.min(w,E.H-300)));box.style.height=h+"px";box.style.width=w+"px";s.w=w;s.h=h;s.cv.width=w*DPR;s.cv.height=h*DPR;s.cv.style.width=w+"px";s.cv.style.height=h+"px";s.dirty=1},
  setRound(){const s=this,r=s.rounds[s.i];if(!r)return;s.lvl=0;s.z=SPY_Z[0];s.tz=s.z;s.answered=false;s.dirty=1;const el=s.el;
    for(const z of [17,15,13,11]){const n=1<<z,X=MX(r[3])*n,Y=MY(r[2])*n;for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)tile(T_SAT(z,Math.floor(X)+dx,Math.floor(Y)+dy))}
    el.querySelector(".spy-r").textContent=`Photo ${s.i+1} of ${s.rounds.length}`;el.querySelector(".spy-lbl").hidden=true;el.querySelector(".spy-next").hidden=true;el.querySelector(".spy-zoom").hidden=false;s.paintPts();
    const ids=Object.keys(s.names),opts=shuffle([r[0],...shuffle(ids.filter(x=>x!==r[0])).slice(0,3)]);
    const o=el.querySelector(".spy-opts");o.innerHTML=opts.map(id=>`<button type="button" data-c="${id}">${esc(s.names[id])}</button>`).join("");
    o.querySelectorAll("button").forEach(b=>b.onclick=()=>s.answer(b))},
  paintPts(){const s=this;s.el.querySelector(".spy-pts").textContent=s.answered?"":`⭐ Worth ${3-s.lvl} point${3-s.lvl>1?"s":""}`;const zb=s.el.querySelector(".spy-zoom");zb.disabled=s.lvl>=2||s.answered},
  zoomOut(){const s=this;if(s.answered||s.lvl>=2||E.state!=="play")return;s.lvl++;s.tz=SPY_Z[s.lvl];sfx("whoosh");s.paintPts()},
  answer(b){const s=this;if(s.answered||E.state!=="play")return;s.answered=true;const r=s.rounds[s.i],ok=b.dataset.c===r[0];
    s.el.querySelectorAll(".spy-opts button").forEach(x=>{if(x.dataset.c===r[0])x.classList.add("ok");else if(x===b)x.classList.add("no");x.disabled=true});
    if(ok){const p=3-s.lvl;E.add(p);sfx("coin")}else sfx("bad");
    const l=s.el.querySelector(".spy-lbl");l.textContent=`📍 ${r[1].replace(/^the /,"The ")}, ${s.names[r[0]]}`;l.hidden=false;s.tz=11.5;s.el.querySelector(".spy-zoom").hidden=true;const nx=s.el.querySelector(".spy-next");nx.hidden=false;nx.textContent=s.i+1>=s.rounds.length?"See my score ›":"Next ›";s.paintPts()},
  next(){const s=this;if(E.state!=="play")return;s.i++;if(s.i>=s.rounds.length){const sc=E.score,mx=s.rounds.length*3;E.over(sc>=mx*.8?"Super spy! 🕵️":sc>=mx*.5?"Good spying! 🛰️":"Keep looking! 🔍",`${sc} out of ${mx}`);return}s.setRound()},
  ghostTop:40,ghost(){const s=this;return {i:Math.min(s.i+1,s.rounds.length),n:s.rounds.length,p:E.score}},
  ghostHTML(g){return `Photo ${g.i} of ${g.n}<br>${g.p} point${g.p===1?"":"s"}`},
  start(){},
  update(dt){const s=this;if(!s.cv)return;s.render(dt)},
  render(dt){const s=this,r=s.rounds[s.i];if(!r)return;if(Math.abs(s.z-s.tz)>.01){s.z+=(s.tz-s.z)*Math.min(1,dt*2.6);s.dirty=1}
    if(!s.dirty&&!s.loading)return;const c=s.cx2;c.setTransform(DPR,0,0,DPR,0,0);c.fillStyle="#22303d";c.fillRect(0,0,s.w,s.h);
    s.loading=drawMap(c,T_SAT,MX(r[3]),MY(r[2]),s.z,s.w,s.h,18);s.dirty=0;
    const ld=s.el.querySelector(".spy-load");ld.hidden=!s.loading||tileOK>0&&s.loading<4;if(tileErr>3&&!tileOK){ld.hidden=false;ld.textContent=navigator.onLine===false?"No internet, so the photos can’t load 🌐":"The photo website isn’t answering 🌐"}
    if(s.answered&&s.z<12.5){pinMark(c,s.w/2,s.h/2,"#d0312d",28)}},
  draw(){}};

// ---------------- Elf Workshop: read the letter, make the toy, stuff it, stitch it, box it, sack it ----------------
const WS_TOYS=[["teddy","teddy bear"],["bunny","bunny"],["deer","reindeer"],["peng","penguin"],["cat","kitten"]];
const WS_FAB=[["red","#d0453b"],["blue","#3f7fcf"],["green","#3d9a5f"],["purple","#8e5bc9"],["pink","#e98bb0"],["brown","#9a6a43"]];
const WS_BOX=[["#c8302c","#f0c24b"],["#2f8a58","#e2574c"],["#3b6fb8","#e9eef3"],["#e0a83a","#c8302c"],["#7a4bb8","#f0c24b"]];
// letters come from the places on our trip, starting with "Dear Santa" in their own language
const WS_KIDS={France:["🇫🇷","Cher Père Noël,",["Léa","Hugo","Chloé","Louis"]],Germany:["🇩🇪","Lieber Weihnachtsmann,",["Mia","Finn","Emma","Paul"]],
  Czechia:["🇨🇿","Milý Ježíšku,",["Tereza","Jakub","Eliška"]],Poland:["🇵🇱","Drogi Mikołaju,",["Zosia","Kuba","Ola","Antek"]],Lithuania:["🇱🇹","Mielas Kalėdų Seneli,",["Ugnė","Matas"]],
  Latvia:["🇱🇻","Mīļo Ziemassvētku vecīt,",["Sofija","Roberts"]],Estonia:["🇪🇪","Kallis jõuluvana,",["Mia","Rasmus"]],Finland:["🇫🇮","Hyvä joulupukki,",["Aino","Eetu","Ella"]],
  UAE:["🇦🇪","Dear Santa,",["Layla","Omar"]],Austria:["🇦🇹","Liebes Christkind,",["Anna","Lukas"]],Australia:["🇦🇺","Dear Santa,",["Charlotte","Jack","Ruby"]]};
const WS_FACES=["🧒","👧","👦","🧒🏽","👧🏼","👦🏻","🧒🏻","👧🏾"];
const WS_TIME=150;
function wsShade(h,t){return t>=0?mix(h,"#ffffff",t):mix(h,"#000000",-t)}
// a soft toy. puff: 0 = flat fabric, 1 = perfectly stuffed, above 1 = too full
function plush(c,type,x,y,S,col,puff,o){o=o||{};const p=clamp(puff,0,1.3),k=.8+.2*Math.min(p,1)+(p>1?(p-1)*.45:0),flat=1-Math.min(1,p);
  c.save();c.translate(x,y);if(o.squash)c.scale(1+o.squash*.05,1-o.squash*.05);
  const lt=wsShade(col,.45),dk=wsShade(col,-.3),soft=1-flat*.85;
  const blob=(cx,cy,rx,ry,base,rot,line)=>{ry*=1-flat*.3;const g=c.createRadialGradient(cx-rx*.35,cy-ry*.45,Math.min(rx,ry)*.08,cx,cy,Math.max(rx,ry)*1.05);
    g.addColorStop(0,base==="#ffffff"?"#ffffff":wsShade(base,.3*soft));g.addColorStop(1,base==="#ffffff"?"#dfe6ec":wsShade(base,-.22*soft));c.fillStyle=g;c.beginPath();c.ellipse(cx,cy,rx,ry,rot||0,0,7);c.fill();
    if(line!==false){c.strokeStyle=base==="#ffffff"?"#c9d3dc":dk;c.lineWidth=Math.max(1,S*.012);if(flat>.45)c.setLineDash([S*.035,S*.025]);c.stroke();c.setLineDash([])}};
  const by=S*.2,hy=-S*.25,rB=[S*.37*k,S*.35*k],rH=[S*.3*k,S*.27*k];
  // ears / antlers behind the head
  if(type==="teddy"){[-1,1].forEach(d=>{blob(d*S*.23,hy-S*.21,S*.1,S*.1,col);c.fillStyle=lt;c.beginPath();c.arc(d*S*.23,hy-S*.21,S*.05,0,7);c.fill()})}
  if(type==="bunny"){[-1,1].forEach(d=>{blob(d*S*.11,hy-S*.4,S*.075,S*.22,col,d*.14);c.fillStyle="#f6b8c8";c.beginPath();c.ellipse(d*S*.11,hy-S*.39,S*.035,S*.15,d*.14,0,7);c.fill()})}
  if(type==="cat"){[-1,1].forEach(d=>{c.fillStyle=col;c.strokeStyle=dk;c.lineWidth=Math.max(1,S*.012);c.beginPath();c.moveTo(d*S*.26,hy-S*.05);c.lineTo(d*S*.25,hy-S*.33);c.lineTo(d*S*.07,hy-S*.2);c.closePath();c.fill();c.stroke();
    c.fillStyle="#f6b8c8";c.beginPath();c.moveTo(d*S*.22,hy-S*.1);c.lineTo(d*S*.22,hy-S*.26);c.lineTo(d*S*.11,hy-S*.19);c.closePath();c.fill()})}
  if(type==="deer"){c.strokeStyle="#d9b382";c.lineWidth=S*.035;c.lineCap="round";[-1,1].forEach(d=>{c.beginPath();c.moveTo(d*S*.12,hy-S*.2);c.lineTo(d*S*.2,hy-S*.46);c.moveTo(d*S*.16,hy-S*.34);c.lineTo(d*S*.3,hy-S*.4);c.moveTo(d*S*.19,hy-S*.43);c.lineTo(d*S*.13,hy-S*.53);c.stroke();
    blob(d*S*.28,hy-S*.12,S*.09,S*.045,col,d*-.5)})}
  // arms, feet
  const limb=type==="peng"?col:col;
  if(type==="peng"){[-1,1].forEach(d=>blob(d*S*.37,by-S*.02,S*.07,S*.2,col,d*-.35));c.fillStyle="#f29b2c";[-1,1].forEach(d=>{c.beginPath();c.ellipse(d*S*.14,by+S*.36,S*.1,S*.05,0,0,7);c.fill()})}
  else{[-1,1].forEach(d=>blob(d*S*.18,by+S*.32,S*.12,S*.08,limb));[-1,1].forEach(d=>blob(d*S*.36,by-S*.02,S*.09,S*.16,limb,d*-.5));
    if(type!=="cat")[-1,1].forEach(d=>{c.fillStyle=lt;c.beginPath();c.ellipse(d*S*.18,by+S*.33,S*.06,S*.04,0,0,7);c.fill()})}
  if(type==="cat"){c.strokeStyle=col;c.lineWidth=S*.06;c.lineCap="round";c.beginPath();c.moveTo(S*.3,by+S*.2);c.quadraticCurveTo(S*.58,by+S*.15,S*.5,by-S*.18);c.stroke();c.strokeStyle=dk;c.lineWidth=S*.02;c.beginPath();c.moveTo(S*.5,by-S*.02);c.lineTo(S*.56,by+S*.0);c.moveTo(S*.44,by+S*.14);c.lineTo(S*.5,by+S*.19);c.stroke()}
  if(type==="bunny"){c.fillStyle="#fff";c.beginPath();c.arc(-S*.33,by+S*.2,S*.07,0,7);c.fill()}
  // body + tummy
  blob(0,by,rB[0],rB[1],col);
  if(type==="peng")blob(0,by+S*.03,rB[0]*.72,rB[1]*.85,"#ffffff",0,false);else{c.fillStyle=lt;c.globalAlpha=.85;c.beginPath();c.ellipse(0,by+S*.05,rB[0]*.55,rB[1]*.58*(1-flat*.3),0,0,7);c.fill();c.globalAlpha=1}
  if(p>1.02){c.strokeStyle=dk;c.lineWidth=Math.max(1,S*.01);for(let i=0;i<6;i++){const a=-1.2+i*.5,ex=Math.cos(a)*rB[0],ey=by+Math.sin(a)*rB[1];c.beginPath();c.moveTo(ex*.88,ey*.92+by*.08);c.lineTo(ex*.97,ey*.97+by*.03);c.stroke()}}
  // head + face
  blob(0,hy,rH[0],rH[1],col);
  if(type==="peng"){blob(0,hy+S*.04,rH[0]*.72,rH[1]*.7,"#ffffff",0,false)}
  const ey=hy-S*.02*(1-flat),ex=S*.11;
  if(o.closed){c.strokeStyle="#2a1d14";c.lineWidth=S*.02;[-1,1].forEach(d=>{c.beginPath();c.arc(d*ex,ey,S*.03,Math.PI*1.1,Math.PI*1.9);c.stroke()})}
  else[-1,1].forEach(d=>{c.fillStyle="#2a1d14";c.beginPath();c.arc(d*ex,ey,S*.036,0,7);c.fill();c.fillStyle="#fff";c.beginPath();c.arc(d*ex+S*.012,ey-S*.013,S*.012,0,7);c.fill()});
  c.fillStyle="rgba(240,110,130,.35)";[-1,1].forEach(d=>{c.beginPath();c.ellipse(d*S*.18,hy+S*.08,S*.05,S*.03,0,0,7);c.fill()});
  const my=hy+S*.09;
  if(type==="teddy"||type==="deer"){c.fillStyle=type==="deer"?wsShade(col,.5):lt;c.beginPath();c.ellipse(0,my,S*.12,S*.085,0,0,7);c.fill()}
  if(type==="peng"){c.fillStyle="#f29b2c";c.beginPath();c.moveTo(-S*.06,my-S*.04);c.lineTo(S*.06,my-S*.04);c.lineTo(0,my+S*.05);c.closePath();c.fill()}
  else if(type==="deer"){c.save();c.shadowColor="#ff3b30";c.shadowBlur=S*.08;c.fillStyle="#e3342b";c.beginPath();c.arc(0,my-S*.03,S*.055,0,7);c.fill();c.restore()}
  else{c.fillStyle=type==="teddy"?"#3a2618":"#e9849c";c.beginPath();c.moveTo(-S*.04,my-S*.04);c.lineTo(S*.04,my-S*.04);c.lineTo(0,my+S*.0);c.closePath();c.fill()}
  c.strokeStyle="#3a2618";c.lineWidth=Math.max(1,S*.016);c.lineCap="round";c.beginPath();c.moveTo(0,my+(type==="peng"?S*.05:S*.0));c.lineTo(0,my+S*.04);c.moveTo(-S*.05,my+S*.05);c.quadraticCurveTo(0,my+S*.1,S*.05,my+S*.05);c.stroke();
  if(type==="bunny"){c.fillStyle="#fff";c.fillRect(-S*.022,my+S*.06,S*.02,S*.035);c.fillRect(S*.002,my+S*.06,S*.02,S*.035)}
  if(type==="cat"){c.strokeStyle="rgba(60,40,30,.6)";c.lineWidth=Math.max(.8,S*.008);[-1,1].forEach(d=>{for(let i=-1;i<=1;i++){c.beginPath();c.moveTo(d*S*.08,my+i*S*.02);c.lineTo(d*S*.25,my+i*S*.04-S*.01);c.stroke()}})}
  if(o.scarf){c.fillStyle="#fff";c.globalAlpha=.9;c.beginPath();c.ellipse(0,hy+rH[1]*.92,rH[0]*.8,S*.045,0,0,7);c.fill();c.globalAlpha=1}
  c.restore()}
function wsBody(S,puff){const k=.8+.2*Math.min(puff,1);return {x:0,y:S*.2,rx:S*.37*k,ry:S*.35*k*(1-(1-Math.min(1,puff))*.3)}}
function giftBox(c,x,y,w,h,col,rib,lid,bow){const lh=h*.24;c.save();c.translate(x,y);
  c.fillStyle="rgba(0,0,0,.18)";c.beginPath();c.ellipse(0,h/2+4,w*.55,h*.07,0,0,7);c.fill();
  c.fillStyle=wsShade(col,-.15);c.fillRect(-w/2,-h/2+lh*.6,w,h-lh*.6);c.fillStyle=col;c.fillRect(-w/2,-h/2+lh*.6,w*.72,h-lh*.6);
  c.fillStyle=rib;c.fillRect(-w*.07,-h/2+lh*.6,w*.14,h-lh*.6);
  const a=(1-lid)*-.9,ly=-h/2-(1-lid)*h*.28;c.save();c.translate(-w*.55,ly+lh);c.rotate(a);c.translate(w*.55,-ly-lh);
  c.fillStyle=wsShade(col,.12);c.fillRect(-w*.55,ly,w*1.1,lh);c.fillStyle=rib;c.fillRect(-w*.07,ly,w*.14,lh);c.fillStyle="rgba(255,255,255,.18)";c.fillRect(-w*.55,ly,w*1.1,lh*.3);c.restore();
  if(lid>=1)c.fillRect(-w*.07,-h/2,w*.14,lh*.6);
  if(bow){const bs=w*.2*bow,by=-h/2-2;c.fillStyle=rib;c.strokeStyle=wsShade(rib==="#e9eef3"?"#9aa7b3":rib,-.25);c.lineWidth=1.5;
    [-1,1].forEach(d=>{c.beginPath();c.ellipse(d*bs*.9,by-bs*.35,bs,bs*.55,d*-.45,0,7);c.fill();c.stroke()});
    [-1,1].forEach(d=>{c.beginPath();c.moveTo(0,by);c.lineTo(d*bs*.6,by+bs*1.2);c.lineTo(d*bs*.25,by+bs*1.05);c.closePath();c.fill()});c.beginPath();c.arc(0,by-bs*.15,bs*.33,0,7);c.fill();c.stroke()}
  c.restore()}
function wsSack(c,x,y,s,n,bump){c.save();c.translate(x,y);const g=1+Math.min(n,14)*.025+bump*.08;c.scale(g,g*(1-bump*.05));
  c.fillStyle="rgba(0,0,0,.18)";c.beginPath();c.ellipse(0,s*.52,s*.55,s*.08,0,0,7);c.fill();
  const gr=c.createRadialGradient(-s*.2,-s*.05,s*.1,0,s*.1,s*.7);gr.addColorStop(0,"#b8312c");gr.addColorStop(1,"#7e1c19");c.fillStyle=gr;
  c.beginPath();c.moveTo(-s*.22,-s*.3);c.quadraticCurveTo(-s*.62,s*.05,-s*.45,s*.45);c.quadraticCurveTo(0,s*.62,s*.45,s*.45);c.quadraticCurveTo(s*.62,s*.05,s*.22,-s*.3);c.closePath();c.fill();
  c.fillStyle="#d84a3e";c.beginPath();c.ellipse(0,-s*.32,s*.27,s*.09,0,0,7);c.fill();c.fillStyle="#5a1512";c.beginPath();c.ellipse(0,-s*.32,s*.2,s*.055,0,0,7);c.fill();
  c.strokeStyle="#f0c24b";c.lineWidth=s*.04;c.beginPath();c.moveTo(-s*.25,-s*.24);c.quadraticCurveTo(0,-s*.17,s*.25,-s*.24);c.stroke();
  c.fillStyle="#f0c24b";c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?s*.05:s*.12;c.lineTo(Math.cos(a)*r,s*.12+Math.sin(a)*r)}c.closePath();c.fill();
  c.restore()}
function elfFace(c,x,y,s,mood,t){c.save();c.translate(x,y);
  c.fillStyle="#f2c6a0";[-1,1].forEach(d=>{c.beginPath();c.moveTo(d*s*.38,-s*.05);c.lineTo(d*s*.68,-s*.28);c.lineTo(d*s*.4,s*.12);c.closePath();c.fill()});
  c.beginPath();c.arc(0,0,s*.42,0,7);c.fill();
  c.fillStyle="#2f8a58";c.beginPath();c.moveTo(-s*.46,-s*.16);c.quadraticCurveTo(-s*.1,-s*1.05,s*.62,-s*.86+Math.sin(t*3)*s*.04);c.quadraticCurveTo(s*.1,-s*.55,s*.46,-s*.16);c.closePath();c.fill();
  c.fillStyle="#d0312d";rr(c,-s*.5,-s*.28,s,s*.17,s*.08);c.fill();c.fillStyle="#f0c24b";c.beginPath();c.arc(s*.64,-s*.86+Math.sin(t*3)*s*.04,s*.09,0,7);c.fill();
  c.fillStyle="rgba(230,110,110,.45)";[-1,1].forEach(d=>{c.beginPath();c.arc(d*s*.22,s*.12,s*.08,0,7);c.fill()});
  c.fillStyle="#2a1d14";if(mood==="sad"){[-1,1].forEach(d=>{c.beginPath();c.arc(d*s*.14,-s*.02,s*.045,0,7);c.fill()});c.lineWidth=s*.05;c.strokeStyle="#7a3a2a";c.beginPath();c.arc(0,s*.27,s*.1,Math.PI*1.15,Math.PI*1.85);c.stroke()}
  else{[-1,1].forEach(d=>{c.beginPath();if(mood==="happy"){c.lineWidth=s*.045;c.strokeStyle="#2a1d14";c.arc(d*s*.14,0,s*.05,Math.PI*1.1,Math.PI*1.9);c.stroke()}else{c.arc(d*s*.14,-s*.02,s*.045,0,7);c.fill()}});
    c.fillStyle="#7a3a2a";c.beginPath();if(mood==="oh"){c.ellipse(0,s*.2,s*.06,s*.08,0,0,7)}else{c.arc(0,s*.14,s*.14,.15,Math.PI-.15)}c.fill()}
  c.restore()}
const ELF={id:"workshop",name:"Elf Workshop",icon:"🧸",cat:"action",col:["#7a2418","#e0a83a"],scoreName:"Points",noRepeat:true,
  tag:"Make toys for Santa",
  how:"You’re one of Santa’s elves! Read each child’s letter, then:<br>✂️ pick the right toy and colour · ☁️ hold to stuff it · 🪡 trace the stitches · 🎁 close the box and tie the bow · 🛷 drag it into Santa’s sack.<br>Make as many happy kids as you can before the sleigh leaves!",
  init(){const s=this;s.t=0;s.left=WS_TIME;s.n=0;s.good=0;s.stars=0;s.sad=0;s.streak=0;s.flakes=Array.from({length:26},()=>({x:rnd(0,1),y:rnd(0,1),r:rnd(.8,2),v:rnd(.04,.1)}));
    s.lights=Array.from({length:12},(_,i)=>({c:pick(["#e2574c","#f0c24b","#5ea7e6","#4fb07c","#c48de6"]),p:rnd(0,6)}));s.say("Read the letter, then pick the toy!",3,"happy");s.newOrder(true);s.layout()},
  layout(){const s=this;s.lH=Math.min(92,H*.15);s.stY=s.lH+14;s.bT=s.stY+30;s.pT=H-Math.max(118,H*.2);s.bH=s.pT-s.bT;s.S=Math.min(W*.46,s.bH*.66);s.cx=W*.5;s.cy=s.bT+s.bH*.47},
  resize(){this.layout()},
  newOrder(first){const s=this,cities=(typeof CITIES!=="undefined"?CITIES:[]).filter(c=>WS_KIDS[c.country]);let city,ct;
    if(cities.length&&GR()<.85){const c=pick(cities);city=cname(c);ct=c.country}else{ct=pick(["Australia","Australia","Austria"]);city=ct==="Australia"?pick(["Sydney","Melbourne","Brisbane"]):"Vienna"}
    const K=WS_KIDS[ct];let kid=pick(K[2]);if(s.prev&&s.prev.kid===kid)kid=pick(K[2].filter(k=>k!==kid))||kid;s.o={toy:pick(WS_TOYS),fab:pick(WS_FAB),kid,city,flag:K[0],hi:K[1],face:pick(WS_FACES)};
    if(s.prev&&s.prev.toy===s.o.toy&&s.prev.fab===s.o.fab)s.o.fab=pick(WS_FAB.filter(f=>f!==s.o.fab));s.prev=s.o;
    s.phase="pick";s.selT=null;s.selF=null;s.fill=0;s.zone=null;s.gotStar=[0,0,0];s.holding=false;s.popT=0;s.holes=null;s.hi=0;s.wob=0;s.lid=0;s.bow=0;s.mk=0;s.gift={x:0,y:0,drag:false};s.start=s.t;s.react=null;s.slide=first?0:1;s.box=pick(WS_BOX);s.mood="happy"},
  say(m,d,mood){this.msg=m;this.msgT=d||1.8;if(mood)this.mood=mood},
  diff(){return Math.min(1,this.n/7)},
  // ---------- input ----------
  btn(x,y,r){return x>=r[0]&&x<=r[0]+r[2]&&y>=r[1]&&y<=r[1]+r[3]},
  pickRects(){const s=this,w=(W-20)/5,y0=s.pT+6,cw=(W-20)/6;return {toys:WS_TOYS.map((t,i)=>[10+i*w+3,y0,w-6,54]),fabs:WS_FAB.map((f,i)=>[10+i*cw+cw/2-17,y0+62,34,34])}},
  cutRect(){const s=this;return [W/2-80,Math.min(s.cy+s.S*.5,s.pT-106),160,42]},
  holdRect(){const s=this;return [20,s.pT+16,W-40,60]},
  press(x,y){const s=this;if(s.react||s.slide>0)return;
    if(s.phase==="pick"){const R=s.pickRects();R.toys.forEach((r,i)=>{if(s.btn(x,y,r)){s.selT=WS_TOYS[i];sfx("pop")}});R.fabs.forEach((r,i)=>{if(s.btn(x,y,[r[0]-6,r[1]-6,r[2]+12,r[3]+12])){s.selF=WS_FAB[i];sfx("pop")}});
      if(s.selT&&s.selF&&s.btn(x,y,s.cutRect()))s.cut();return}
    if(s.phase==="stuff"){if(s.btn(x,y,s.holdRect())||Math.hypot(x-s.cx,y-s.cy)<s.S*.6)s.holding=true;return}
    if(s.phase==="wrap"){s.wrapTap();return}
    if(s.phase==="sack"){if(Math.hypot(x-(s.cx+s.gift.x),y-(s.cy+s.S*.12+s.gift.y))<s.S*.6){s.gift.drag=true;s.gift.ox=x-s.gift.x;s.gift.oy=y-s.gift.y}return}},
  drag(x,y,isDown){const s=this;if(s.phase==="stitch")s.stitchAt(x,y,isDown);if(s.phase==="sack"&&s.gift.drag){s.gift.x=x-s.gift.ox;s.gift.y=y-s.gift.oy}},
  release(x,y){const s=this;if(s.phase==="stuff"&&s.holding){s.holding=false;s.stuffStop()}
    if(s.phase==="stitch"){s.sewing=false;s.needle=null;s.wobOn=false}
    if(s.phase==="sack"&&s.gift.drag){s.gift.drag=false;const sk=s.sackPos();if(Math.hypot(s.cx+s.gift.x-sk[0],s.cy+s.S*.12+s.gift.y-sk[1])<sk[2]*.8)s.deliver();else{s.say("Drag it right into the sack!",1.6,"oh")}}
    return true},
  key(k){const s=this;if(k==="action"||k==="up"){if(s.phase==="stuff")s.holding=true;else if(s.phase==="wrap")s.wrapTap();else if(s.phase==="sack")s.deliver();else if(s.phase==="pick"&&s.selT&&s.selF)s.cut()}},
  keyUp(k){if((k==="action"||k==="up")&&this.phase==="stuff"&&this.holding){this.holding=false;this.stuffStop()}},
  // ---------- steps ----------
  cut(){const s=this;s.phase="stuff";sfx("swish");const d=s.diff(),w=.16-d*.07,c=rnd(.68,.82);s.zone=[c-w/2,c+w/2];s.say("Hold to stuff it. Stop in the green!",2.4,"happy");E.burst(s.cx,s.cy,{n:10,k:"conf",c:[s.selF[1],"#fff"],v0:50,v1:160})},
  stuffStop(){const s=this,f=s.fill;if(f<s.zone[0]){s.say("A bit more stuffing…",1.2,"oh");return}
    if(f<=s.zone[1]){s.gotStar[0]=1;sfx("ding");s.say("Perfect stuffing! ⭐",1.6,"happy");E.burst(s.cx,s.cy-s.S*.2,{n:12,k:"star",c:[P.gold,"#fff"],v0:60,v1:180,r0:2,r1:4})}
    else{sfx("pop");s.say("A little too squishy, but okay!",1.6,"oh")}
    s.toStitch()},
  toStitch(){const s=this;s.phase="stitch";const n=7+Math.round(s.diff()*4),b=wsBody(s.S,1);s.holes=[];
    for(let i=0;i<n;i++){const a=-1.05+i*(1.85/(n-1));s.holes.push([s.cx+Math.cos(a)*b.rx*.86,s.cy+b.y+Math.sin(a)*b.ry*.86])}s.hi=1;s.wob=0;s.wobOn=false;s.stT=s.t;s.say("Trace the stitches with your finger 🪡",2.4,"happy")},
  stitchAt(x,y,isDown){const s=this,H2=s.holes;if(!H2||s.hi>=H2.length)return;const nx=H2[s.hi],pv=H2[s.hi-1];
    if(isDown){s.sewing=segDist(x,y,pv[0],pv[1],nx[0],nx[1])<44||Math.hypot(x-nx[0],y-nx[1])<44;if(!s.sewing){s.say("Start at the gold dot 🪡",1.4,"oh");return}}else if(!s.sewing)return;
    s.needle=[x,y];const d=segDist(x,y,pv[0],pv[1],nx[0],nx[1]);
    if(d>30){if(!s.wobOn){s.wobOn=true;s.wob++;sfx("bad");s.say("Wobbly! Stay on the dotted line",1.4,"oh")}}else s.wobOn=false;
    if(Math.hypot(x-nx[0],y-nx[1])<24){s.hi++;sfx("tick");if(s.hi>=H2.length){s.stitchDone()}}},
  stitchDone(){const s=this;s.needle=null;if(s.wob===0){s.gotStar[1]=1;sfx("ding");s.say("Neat stitches! ⭐",1.6,"happy");E.burst(s.holes[s.holes.length-1][0],s.holes[s.holes.length-1][1],{n:12,k:"star",c:[P.gold,"#fff"],v0:60,v1:170,r0:2,r1:4})}
    else{sfx("gate");s.say(s.wob>2?"All sewn up (a bit wobbly)":"Sewn up!",1.5,"happy")}setTimeout(()=>{if(cur===s&&s.phase==="stitch"){s.phase="wrap";s.lid=0;s.closing=false;s.say("Tap to close the box",2,"happy")}},450)},
  wrapTap(){const s=this;if(s.lid<1&&!s.closing){s.closing=true;sfx("thud");s.say("Now tap when the ribbon is in the gold!",2.2,"happy");s.mk=0;s.mkT=0;return}
    if(s.lid>=1&&!s.bow){const z=s.goldZone(),m=s.mkPos();s.bow=.01;if(m>=z[0]&&m<=z[1]){s.gotStar[2]=1;sfx("ding");s.say("Perfect bow! ⭐",1.5,"happy");E.burst(s.cx,s.cy-s.S*.45,{n:14,k:"star",c:[P.gold,"#fff",s.box[1]],v0:60,v1:180,r0:2,r1:4})}
      else{sfx("pop");s.say("A bit lopsided, but pretty!",1.5,"oh")}setTimeout(()=>{if(cur===s&&s.phase==="wrap"){s.phase="sack";s.gift={x:0,y:0,drag:false};s.say("Drag the present into Santa’s sack!",2.4,"happy")}},500)}},
  goldZone(){const w=.16-this.diff()*.07;return [.5-w/2,.5+w/2]},
  mkPos(){return (Math.sin(this.mkT*(2.2+this.diff()*2.2))+1)/2},
  sackPos(){const s=this;return [W-s.S*.42-6,s.bT+s.S*.42,s.S*.6]},
  deliver(){const s=this,o=s.o,ok=s.selT===o.toy&&s.selF===o.fab,st=s.gotStar.reduce((a,b)=>a+b,0),secs=s.t-s.start,sk=s.sackPos();s.n++;
    s.phase="done";s.sackBump=1;sfx("whoosh");
    if(ok){const pts=50+st*25+Math.max(0,Math.round(30-secs));s.good++;s.stars+=st;s.streak=st===3?s.streak+1:0;E.add(pts+(s.streak>=2?25:0));
      setTimeout(()=>{if(cur!==s)return;sfx("win");E.burst(sk[0],sk[1]-sk[2]*.3,{n:18,k:"star",c:[P.gold,"#fff",P.red,P.green],v0:80,v1:240,r0:2,r1:4.5});E.floatTxt(sk[0],sk[1]-sk[2]*.6,"+"+pts,P.gold,20);
        if(s.streak>=2)E.floatTxt(W/2,s.bT+30,`Super elf ×${s.streak}! +25`,P.gold,18)},300);
      s.react={ok:true,txt:pick(["Thank you, elf! 😄","Yay! It’s perfect! 🥰","Best present ever! 🎉","Wow, thank you Santa! 😍"])};s.say(st===3?"A perfect toy! ⭐⭐⭐":"Another happy kid!",1.8,"happy")}
    else{s.sad++;s.streak=0;setTimeout(()=>{if(cur===s)sfx("bad")},300);const want=`${o.fab[0]} ${o.toy[1]}`;s.react={ok:false,txt:`Oh… I asked for a ${want} 😢`};s.say("Oops! Read the letter carefully",2.2,"sad")}
    setTimeout(()=>{if(cur!==s||E.state!=="play")return;s.newOrder(false)},1900)},
  update(dt){const s=this;s.t+=dt;s.left-=dt;if(s.msgT>0)s.msgT-=dt;if(s.sackBump>0)s.sackBump=Math.max(0,s.sackBump-dt*3);if(s.slide>0)s.slide=Math.max(0,s.slide-dt*3);
    if(s.left<=0){s.left=0;E.over("The sleigh is leaving! 🛷",`${s.good} happy kid${s.good===1?"":"s"} · ${s.stars} ⭐${s.sad?` · ${s.sad} wrong toy${s.sad>1?"s":""}`:""}`);return}
    if(s.left<10&&Math.floor(s.left*2)!==Math.floor((s.left+dt)*2))sfx("tick");
    if(s.phase==="stuff"){if(s.holding){const sp=.32+s.fill*.35;s.fill+=dt*sp;s.puffT=(s.puffT||0)-dt;if(s.puffT<=0){s.puffT=.09;sfx("flap");E.burst(Math.max(s.S*.25,s.cx-s.S*.88)+s.S*.2,s.cy+s.S*.05,{n:2,c:["#fff","#f4f4f4"],a:-.25,spread:.3,v0:180,v1:260,up:40,g:120,r0:3,r1:6,life:.5})}
        if(s.fill>=1){s.holding=false;s.fill=.35;s.popT=.6;sfx("boom");E.shake(6);E.burst(s.cx,s.cy,{n:24,c:["#fff","#eee",s.selF[1]],v0:80,v1:260,r0:3,r1:6});s.say("POP! Too much stuffing! Try again",2,"sad")}}}
    if(s.popT>0)s.popT-=dt;
    if(s.phase==="wrap"){if(s.closing&&s.lid<1){s.lid=Math.min(1,s.lid+dt*3.5)}if(s.lid>=1&&!s.bow)s.mkT+=dt;if(s.bow>0&&s.bow<1)s.bow=Math.min(1,s.bow+dt*4)}
    if(s.phase==="done"){s.gift.y+=(-(s.cy-s.sackPos()[1])-s.gift.y)*Math.min(1,dt*8);s.gift.x+=((s.sackPos()[0]-s.cx)-s.gift.x)*Math.min(1,dt*8);s.giftScale=Math.max(0,(s.giftScale==null?1:s.giftScale)-dt*2.5)}else s.giftScale=1;
    for(const f of s.flakes){f.y+=f.v*dt;if(f.y>1)f.y=0}},
  // ---------- drawing ----------
  ghost(){const s=this;return {g:s.good,p:s.phase}},
  drawGhost(c,g,n,k){const s=this,ph={pick:"✂️ picking",stuff:"☁️ stuffing",stitch:"🪡 stitching",wrap:"🎁 wrapping",sack:"🛷 packing",done:"✅ done"}[g.p]||"";
    ghostCard(c,k,n,88,30,(c,x,y)=>{ghTxt(c,`${g.g} happy kid${g.g===1?"":"s"}`,x,y+7,11);ghTxt(c,ph,x,y+22,11)},{x:W-112,y:s.bT+2},g.dead)},
  draw(c){const s=this,t=s.t,S=s.S;
    // workshop wall
    const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,P.dark?"#3a2617":"#c9935a");g.addColorStop(1,P.dark?"#24170e":"#9c6a3a");c.fillStyle=g;c.fillRect(0,0,W,H);
    c.strokeStyle=P.dark?"rgba(0,0,0,.25)":"rgba(90,50,20,.2)";c.lineWidth=1;for(let x=0;x<W;x+=34){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}
    // window with snow
    const wx=12,wy=s.bT+6,ww=Math.min(96,W*.26),wh=ww*.8;c.fillStyle=P.dark?"#0c1626":"#9cc6e8";rr(c,wx,wy,ww,wh,8);c.fill();c.save();rr(c,wx,wy,ww,wh,8);c.clip();
    c.fillStyle="#fff";for(const f of s.flakes){c.beginPath();c.arc(wx+f.x*ww,wy+f.y*wh,f.r,0,7);c.fill()}c.fillStyle=P.dark?"#dfe8f0":"#fff";c.beginPath();c.ellipse(wx+ww/2,wy+wh,ww*.7,wh*.2,0,0,7);c.fill();c.restore();
    c.strokeStyle=P.dark?"#6b4a2e":"#7a4e28";c.lineWidth=4;rr(c,wx,wy,ww,wh,8);c.stroke();c.beginPath();c.moveTo(wx+ww/2,wy);c.lineTo(wx+ww/2,wy+wh);c.moveTo(wx,wy+wh/2);c.lineTo(wx+ww,wy+wh/2);c.stroke();
    // bench top
    const tY=s.cy+S*.55;c.fillStyle=P.dark?"#5b3a22":"#8a5a30";c.fillRect(0,tY,W,s.pT-tY);c.fillStyle=P.dark?"#6f4a2c":"#a06a3a";c.fillRect(0,tY,W,8);
    c.strokeStyle="rgba(0,0,0,.12)";for(let y=tY+16;y<s.pT;y+=14){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
    // fairy lights along the top of the bench area
    c.strokeStyle="rgba(30,20,10,.6)";c.lineWidth=1.2;c.beginPath();c.moveTo(0,s.bT-2);for(let i=0;i<s.lights.length;i++){const x=(i+.5)*W/s.lights.length;c.quadraticCurveTo(x-W/s.lights.length/2,s.bT+10,x,s.bT+2)}c.stroke();
    s.lights.forEach((l,i)=>{const x=(i+.5)*W/s.lights.length;c.save();c.fillStyle=l.c;c.globalAlpha=.65+.35*Math.sin(t*3+l.p);c.shadowColor=l.c;c.shadowBlur=10;c.beginPath();c.ellipse(x,s.bT+7,3.2,4.6,0,0,7);c.fill();c.restore()});
    // Santa's sack (fills up as you deliver)
    const sk=s.sackPos();wsSack(c,sk[0],sk[1],sk[2],s.good,s.sackBump||0);
    // the toy / present on the bench
    const sl=s.slide*W;c.save();c.translate(sl,0);
    if(s.phase==="pick"){if(s.selT){const pc=s.selF?s.selF[1]:"#e9dccb";plush(c,s.selT[0],s.cx,s.cy-S*.06,S*.92,pc,.05);if(!s.selF)txt(c,"Now pick a colour",s.cx,s.cy+S*.5,14,"#fff",700)}
      else txtO(c,"Pick the toy and colour ⬇️",s.cx,s.cy,15,"#fff","rgba(60,30,10,.5)",800);
      if(s.selT&&s.selF){const r=s.cutRect();c.fillStyle="#2f8a58";rr(c,r[0],r[1],r[2],r[3],14);c.fill();txt(c,"✂️ Cut it out",r[0]+r[2]/2,r[1]+r[3]/2+1,16,"#fff",800)}}
    else if(s.phase==="stuff"){const mid=(s.zone[0]+s.zone[1])/2,pf=s.fill/mid;plush(c,s.selT[0],s.cx,s.cy,S,s.selF[1],pf,{squash:s.holding?Math.sin(t*30):0});
      if(s.popT>0){txtO(c,"POP!",s.cx,s.cy-S*.6,30,"#fff",P.red,900)}
      // stuffing bag
      const bgx=Math.max(S*.25,s.cx-S*.88);c.fillStyle="#f4f1ea";c.beginPath();c.ellipse(bgx,s.cy+S*.15,S*.22,S*.26,0,0,7);c.fill();c.fillStyle="#e2d8c6";c.fillRect(bgx-S*.08,s.cy-S*.14,S*.16,S*.07);
      for(let i=0;i<4;i++){c.fillStyle="#fff";c.beginPath();c.arc(bgx-S*(.07-i*.05),s.cy-S*.18-i%2*4,S*.06,0,7);c.fill()}
      // meter
      const sk2=s.sackPos(),mx=Math.min(W-20,s.cx+S*.72),mt=Math.max(s.cy-S*.28,sk2[1]+sk2[2]*.62),mh=Math.max(60,Math.min(S*.8,s.cy+S*.55-mt));c.fillStyle="rgba(0,0,0,.28)";rr(c,mx-9,mt,18,mh,9);c.fill();c.fillStyle="#4fb07c";c.fillRect(mx-9,mt+mh*(1-s.zone[1]),18,mh*(s.zone[1]-s.zone[0]));
      c.fillStyle=s.fill>s.zone[1]?P.red:"#fff";rr(c,mx-6,mt+mh*(1-Math.min(1,s.fill)),12,mh*Math.min(1,s.fill),6);c.fill();txt(c,"☁️",mx,mt-10,14)}
    else if(s.phase==="stitch"){plush(c,s.selT[0],s.cx,s.cy,S,s.selF[1],1);const H2=s.holes;
      c.lineCap="round";for(let i=0;i<H2.length-1;i++){const a=H2[i],b=H2[i+1];if(i+1<s.hi){c.strokeStyle="#fff";c.lineWidth=2.4;const mx2=(a[0]+b[0])/2,my2=(a[1]+b[1])/2,nx=-(b[1]-a[1])*.25,ny=(b[0]-a[0])*.25;c.beginPath();c.moveTo(mx2-nx,my2-ny);c.lineTo(mx2+nx,my2+ny);c.stroke()}
        else{c.strokeStyle="rgba(40,20,10,.55)";c.lineWidth=4;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();c.strokeStyle="#fff";c.lineWidth=1.6;c.setLineDash([4,5]);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();c.setLineDash([])}}
      H2.forEach((h,i)=>{c.fillStyle=i<s.hi?"#fff":i===s.hi?P.gold:"rgba(255,255,255,.7)";c.beginPath();c.arc(h[0],h[1],i===s.hi?5+Math.sin(t*8):3,0,7);c.fill()});
      const nd=s.needle||H2[Math.min(s.hi,H2.length-1)];c.save();c.translate(nd[0],nd[1]);c.rotate(-.8);c.fillStyle="#cfd8e0";c.fillRect(-1.5,-22,3,24);c.beginPath();c.arc(0,-20,2.2,0,7);c.fillStyle="#7d8894";c.fill();c.restore();
      if(s.needle){c.strokeStyle="#d0312d";c.lineWidth=1.3;c.beginPath();const lh=H2[s.hi-1];c.moveTo(lh[0],lh[1]);c.quadraticCurveTo((lh[0]+nd[0])/2,(lh[1]+nd[1])/2+12,nd[0],nd[1]);c.stroke()}}
    else if(s.phase==="wrap"){const bw=S*.95,bh=S*.78,dy=s.cy+S*.12;if(s.lid<.6){plush(c,s.selT[0],s.cx,dy-bh*.35-(1-s.lid)*S*.05,S*.62,s.selF[1],1,{closed:true})}giftBox(c,s.cx,dy,bw,bh,s.box[0],s.box[1],s.lid,s.bow)}
    else if(s.phase==="sack"||s.phase==="done"){const k=s.giftScale==null?1:s.giftScale;if(k>0){c.save();c.translate(s.cx+s.gift.x,s.cy+S*.12+s.gift.y);c.scale(k,k);giftBox(c,0,0,S*.95,S*.78,s.box[0],s.box[1],1,1);c.restore()}
      if(s.phase==="sack"&&!s.gift.drag){c.strokeStyle="rgba(255,255,255,.7)";c.lineWidth=2;c.setLineDash([6,6]);c.beginPath();c.moveTo(s.cx+S*.3,s.cy-S*.15);c.quadraticCurveTo(sk[0]-S*.2,s.cy-S*.5,sk[0]-S*.1,sk[1]+S*.1);c.stroke();c.setLineDash([])}}
    c.restore();
    // the letter
    s.drawLetter(c);
    // steps
    const steps=[["✂️","pick"],["☁️","stuff"],["🪡","stitch"],["🎁","wrap"],["🛷","sack"]],ci=steps.findIndex(x=>x[1]===s.phase),cy=s.stY+9;
    steps.forEach(([ic,id],i)=>{const x=W*.08+i*Math.min(38,W*.1),on=i===ci,done=ci<0||i<ci;c.fillStyle=on?P.gold:done?"rgba(79,176,124,.9)":"rgba(0,0,0,.25)";c.beginPath();c.arc(x,cy,on?13:11,0,7);c.fill();emo(c,done&&!on?"✔️":ic,x,cy,on?15:12)});
    const lft=Math.ceil(s.left),tc=s.left<15?(Math.floor(t*4)%2?"#fff":P.red):"#fff";txtO(c,`⏱ ${Math.floor(lft/60)}:${String(lft%60).padStart(2,"0")}`,W-46,cy,15,tc,"rgba(50,25,10,.55)",800);
    txt(c,`🧸 ${s.good}`,W-108,cy,14,"#fff",800);
    // the elf (that's you!) with a speech bubble
    const ex=34,ey=s.pT-30;elfFace(c,ex,ey,30,s.mood,t);
    if(s.msgT>0&&s.msg){c.globalAlpha=Math.min(1,s.msgT*3);c.font=`700 13px ${FONT}`;const tw=Math.min(W-90,c.measureText(s.msg).width+20);c.fillStyle="rgba(255,255,255,.94)";rr(c,ex+24,ey-30,tw,28,12);c.fill();
      c.beginPath();c.moveTo(ex+26,ey-12);c.lineTo(ex+16,ey-4);c.lineTo(ex+34,ey-6);c.fill();txt(c,s.msg,ex+24+tw/2,ey-16,13,"#3a2a1c",700);c.globalAlpha=1}
    // bottom panel
    c.fillStyle=P.dark?"#1d140d":"#f3e6d2";c.fillRect(0,s.pT,W,H-s.pT);c.fillStyle="rgba(0,0,0,.15)";c.fillRect(0,s.pT,W,2);
    if(s.phase==="pick"){const R=s.pickRects();R.toys.forEach((r,i)=>{const on=s.selT===WS_TOYS[i];c.fillStyle=on?P.gold:(P.dark?"#2e2217":"#fffaf2");rr(c,r[0],r[1],r[2],r[3],12);c.fill();c.strokeStyle=on?wsShade("#e0a83a",-.3):P.line;c.lineWidth=on?2.5:1;c.stroke();
        plush(c,WS_TOYS[i][0],r[0]+r[2]/2,r[1]+r[3]*.48,Math.min(r[2],r[3])*.62,"#d9c3a5",1);txt(c,WS_TOYS[i][1].split(" ")[0],r[0]+r[2]/2,r[1]+r[3]-6,9,P.muted,700)});
      R.fabs.forEach((r,i)=>{const on=s.selF===WS_FAB[i],cx=r[0]+r[2]/2,cy2=r[1]+r[3]/2;c.fillStyle=WS_FAB[i][1];c.beginPath();c.arc(cx,cy2,15,0,7);c.fill();c.strokeStyle="rgba(255,255,255,.5)";c.setLineDash([3,3]);c.lineWidth=1.2;c.beginPath();c.arc(cx,cy2,11,0,7);c.stroke();c.setLineDash([]);
        if(on){c.strokeStyle=P.ink;c.lineWidth=3;c.beginPath();c.arc(cx,cy2,19,0,7);c.stroke()}})}
    else if(s.phase==="stuff"){const r=s.holdRect();c.fillStyle=s.holding?"#3d8f5f":"#2f8a58";rr(c,r[0],r[1]+(s.holding?2:0),r[2],r[3],16);c.fill();txt(c,s.holding?"Stuffing… let go in the green!":"☁️ Hold to stuff",W/2,r[1]+r[3]/2+(s.holding?3:1),17,"#fff",800)}
    else if(s.phase==="stitch"){txt(c,"🪡 Trace from dot to dot",W/2,s.pT+30,16,P.ink,800);txt(c,`${Math.max(0,s.hi-1)} of ${s.holes.length-1} stitches`,W/2,s.pT+56,13,P.muted,700)}
    else if(s.phase==="wrap"){if(s.lid<1)txt(c,"👆 Tap to close the box",W/2,s.pT+44,17,P.ink,800);
      else{const bx=30,bw=W-60,by2=s.pT+26,z=s.goldZone(),m=s.bow?s.lastMk:s.mkPos();if(!s.bow)s.lastMk=m;c.fillStyle="rgba(0,0,0,.18)";rr(c,bx,by2,bw,22,11);c.fill();c.fillStyle="#f0c24b";c.fillRect(bx+bw*z[0],by2,bw*(z[1]-z[0]),22);
        c.fillStyle=s.box[1]==="#e9eef3"?"#9aa7b3":s.box[1];c.beginPath();c.arc(bx+bw*m,by2+11,13,0,7);c.fill();c.strokeStyle="#fff";c.lineWidth=2;c.stroke();txt(c,"🎀 Tap when it’s in the gold!",W/2,by2+48,14,P.ink,800)}}
    else if(s.phase==="sack")txt(c,"🛷 Drag the present into Santa’s sack",W/2,s.pT+44,15,P.ink,800);
    else if(s.phase==="done")txt(c,s.react&&s.react.ok?"Delivered! 🎉":"Delivered… but it was the wrong toy",W/2,s.pT+44,15,P.ink,800)},
  drawLetter(c){const s=this,o=s.o,x=10,y=8-s.slide*90,w=W-20,h=s.lH;c.save();c.shadowColor="rgba(0,0,0,.25)";c.shadowBlur=8;c.fillStyle="#fbf3e2";rr(c,x,y,w,h,12);c.fill();c.restore();
    c.strokeStyle="#e8d7b6";c.lineWidth=1;for(let ly=y+28;ly<y+h-6;ly+=16){c.beginPath();c.moveTo(x+56,ly);c.lineTo(x+w-58,ly);c.stroke()}
    c.fillStyle="#d0312d";c.fillRect(x,y,4,h);
    const av=s.react?(s.react.ok?"😄":"😢"):o.face;c.fillStyle="#fff";c.beginPath();c.arc(x+28,y+h/2,22,0,7);c.fill();emo(c,av,x+28,y+h/2,30);
    const tx=x+58,tw=w-58-60;c.save();c.beginPath();c.rect(tx,y,tw,h);c.clip();
    if(s.react){txt(c,s.react.txt,tx,y+h/2,14,s.react.ok?"#2f6f45":"#a2312a",800,"left")}
    else{c.textAlign="left";c.textBaseline="middle";c.font=`italic 500 12px Georgia,serif`;c.fillStyle="#7a5a3a";c.fillText(o.hi,tx,y+h*.18);
      c.font=`600 13px ${FONT}`;c.fillStyle="#3a2a1c";c.fillText("Please can I have a",tx,y+h*.41);
      c.font=`900 17px ${FONT}`;c.fillStyle=o.fab[1];const fw=c.measureText(o.fab[0]+" ").width;c.fillText(o.fab[0]+" ",tx,y+h*.63);c.fillStyle="#3a2a1c";c.fillText(o.toy[1]+"?",tx+fw,y+h*.63);
      c.font=`600 11px ${FONT}`;c.fillStyle="#8a7358";c.fillText(`— ${o.kid}, ${o.city} ${o.flag}`,tx,y+h*.86)}
    c.restore();plush(c,o.toy[0],x+w-30,y+h/2+4,40,o.fab[1],1)}};

// ---------------- Gingerbread Jump (bounce up the candy platforms) ----------------
const JUMP={id:"jump",name:"Gingerbread Jump",icon:"🍭",cat:"action",col:["#b9733a","#f2c27a"],tag:"Bounce up the candy",scoreName:"Height",
  how:"The gingerbread man bounces by himself. Slide your finger left and right (or use ◀ ▶) to land on the platforms and climb as high as you can.<br>🎁 Presents are springs · 🧊 ice moves · 🍪 cookies crumble when you land · ⭐ stars are bonus points.<br>Jump <b>on top</b> of a snowman to squash it, but don’t bump into one! Falling off the bottom ends the game.",
  controls:[["◀","left",1],["▶","right",1]],
  init(){const s=this;s.r=clamp(W*.05,15,22);s.g=H*2.25;s.jv=H*1.38;s.p={x:W/2,y:H*.8,vy:-H*1.38,face:1,sq:0};s.tx=W/2;s.cam=0;s.top=H*.8;s.bonus=0;s.plats=[];s.mons=[];s.stars=[];s.t=0;
    s.plats.push({x:W/2,y:H*.86,w:W*.5,t:"n"});s.hiY=H*.86;s.gen(-H*1.2);s.sky=Array.from({length:50},()=>[rnd(0,1),rnd(0,1),rnd(.6,1.7)])},
  ghost(){const s=this,p=s.p;return {x:Math.round(p.x/W*1e3)/1e3,h:Math.round((H*.8-p.y)/H*1e3)/1e3,f:p.face}},
  drawGhost(c,g,n){const s=this,x=g.x*W,y=H*.8-g.h*H-s.cam;if(y>-10&&y<H+40){c.save();c.translate(x,y);c.scale(g.f||1,1);c.translate(0,-s.r*.95);ginger(c,s.r);c.restore();ghostTag(c,x,y-s.r*2.3,n)}
    else ghostTag(c,x,y<0?12:H-12,`${n} ${Math.max(0,Math.round(g.h*H/8))}m`,y<0?"▲ ":"▼ ")},
  height(){return Math.max(0,Math.round((H*.8-this.top)/8))},
  gen(upto){const s=this;while(s.hiY>upto){const h=Math.max(0,(H*.8-s.hiY)/8),d=Math.min(1,h/4000),gap=lerp(H*.085,H*.19,d)*rnd(.75,1.1);s.hiY-=gap;
    const w=clamp(W*.2-d*W*.05,52,90),r=GR();let t="n";if(h>150&&r<.16+d*.14)t="m";else if(h>300&&r<.3+d*.1)t="b";const pl={x:rnd(w/2+6,W-w/2-6),y:s.hiY,w,t,vx:t==="m"?rnd(50,90+d*70)*(GR()<.5?-1:1):0};s.plats.push(pl);
    if(t==="b"){const y2=s.hiY-gap*.5;s.plats.push({x:rnd(w/2+6,W-w/2-6),y:y2,w,t:"n"});s.hiY=Math.min(s.hiY,y2)}
    if(t==="n"&&GR()<.08)pl.spring=1;if(GR()<.13)s.stars.push({x:pl.x,y:pl.y-s.r*2.2});
    if(h>900&&GR()<.05+d*.06)s.mons.push({x:rnd(30,W-30),y:pl.y-H*.09,vx:rnd(40,80)*(GR()<.5?-1:1),dead:0})}},
  drag(x){this.tx=x},key(k){if(k==="left")this.tx=this.p.x-W*.12;if(k==="right")this.tx=this.p.x+W*.12},
  update(dt){const s=this,p=s.p;s.t+=dt;const dx=s.tx-p.x;p.x+=clamp(dx*7,-W*1.4,W*1.4)*dt;if(Math.abs(dx)>2)p.face=dx>0?1:-1;
    if(p.x<-s.r){p.x+=W+s.r*2;s.tx+=W}if(p.x>W+s.r){p.x-=W+s.r*2;s.tx-=W}
    const prev=p.y;p.vy+=s.g*dt;p.y+=p.vy*dt;if(p.sq>0)p.sq-=dt*4;
    for(const pl of s.plats){if(pl.t==="m"){pl.x+=pl.vx*dt;if(pl.x<pl.w/2||pl.x>W-pl.w/2){pl.vx*=-1;pl.x=clamp(pl.x,pl.w/2,W-pl.w/2)}}if(pl.fall)pl.y+=dt*H*.9}
    if(p.vy>0)for(const pl of s.plats){if(pl.gone||pl.fall)continue;if(prev<=pl.y&&p.y>=pl.y&&Math.abs(p.x-pl.x)<pl.w/2+s.r*.45){
      if(pl.t==="b"){pl.fall=1;sfx("thud");E.burst(pl.x,pl.y,{n:10,c:["#b9733a","#8a5226","#f2c27a"],v0:40,v1:140,r0:2,r1:4});continue}
      p.y=pl.y;p.vy=pl.spring?-s.jv*1.65:-s.jv;p.sq=1;sfx(pl.spring?"whoosh":"jump");if(pl.spring){pl.boing=1;E.burst(pl.x,pl.y,{n:10,k:"star",c:[P.gold,"#fff"],v0:50,v1:160,r0:2,r1:3.5})}break}}
    for(const st of s.stars)if(!st.got&&Math.hypot(st.x-p.x,st.y-(p.y-s.r))<s.r*1.6){st.got=1;s.bonus+=25;sfx("coin");E.floatTxt(st.x,st.y-s.cam,"+25",P.gold,16)}
    for(const m of s.mons){if(m.dead)continue;m.x+=m.vx*dt;if(m.x<20||m.x>W-20)m.vx*=-1;const dy=(p.y-s.r)-m.y;if(Math.abs(p.x-m.x)<s.r*1.6&&Math.abs(dy)<s.r*1.8){
      if(p.vy>0&&dy<0){m.dead=1;p.vy=-s.jv*1.1;s.bonus+=50;sfx("pop");E.floatTxt(m.x,m.y-s.cam,"Squash! +50",P.gold,16);E.burst(m.x,m.y-s.cam,{n:16,c:["#fff",P.snow2]})}
      else{sfx("hit");E.shake(6);E.over("Bumped into a snowman! ⛄");return}}}
    if(p.y<s.top)s.top=p.y;const want=p.y-H*.42;if(want<s.cam)s.cam=want;
    s.gen(s.cam-H*.3);const cut=s.cam+H+60;s.plats=s.plats.filter(pl=>pl.y<cut);s.stars=s.stars.filter(x=>x.y<cut&&!x.got);s.mons=s.mons.filter(m=>m.y<cut);
    E.setScore(s.height()+s.bonus);
    if(p.y-s.cam>H+s.r*2){sfx("bad");E.over("Oops, he fell down!",`You climbed ${s.height()} m`)}},
  draw(c){const s=this,h=s.height(),k=Math.min(1,h/3000),cam=s.cam;
    const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,mix(P.dark?"#0b1830":"#8fc3ea","#050914",k));g.addColorStop(1,mix(P.dark?"#1d3557":"#e8f3fb","#1b2140",k));c.fillStyle=g;c.fillRect(0,0,W,H);
    if(P.dark||k>.2){c.fillStyle="#fff";for(const [x,y,r] of s.sky){c.globalAlpha=(P.dark?.6:k)*.8;c.beginPath();c.arc(x*W,((y*H-cam*.05)%H+H)%H,r,0,7);c.fill()}c.globalAlpha=1}
    if(cam>-H*1.5){const by=H*1.05-cam*.3;c.fillStyle=P.far;c.beginPath();c.ellipse(W*.25,by,W*.5,H*.18,0,Math.PI,0);c.ellipse(W*.85,by,W*.45,H*.14,0,Math.PI,0);c.fill()}
    for(const pl of s.plats){const x=pl.x-pl.w/2,y=pl.y-cam,ph=11;if(y<-20||y>H+20)continue;c.save();if(pl.fall){c.globalAlpha=.6;c.translate(pl.x,y);c.rotate(.3);c.translate(-pl.x,-y)}
      if(pl.t==="n"){c.fillStyle="#fff";rr(c,x,y,pl.w,ph,ph/2);c.fill();c.save();rr(c,x,y,pl.w,ph,ph/2);c.clip();c.fillStyle="#d83a32";for(let sx=x-ph;sx<x+pl.w+ph;sx+=12){c.beginPath();c.moveTo(sx,y+ph);c.lineTo(sx+6,y);c.lineTo(sx+10,y);c.lineTo(sx+4,y+ph);c.fill()}c.restore()}
      else if(pl.t==="m"){c.fillStyle="rgba(150,210,245,.9)";rr(c,x,y,pl.w,ph,4);c.fill();c.fillStyle="rgba(255,255,255,.7)";c.fillRect(x+4,y+2,pl.w-8,2)}
      else{c.fillStyle="#b9733a";rr(c,x,y,pl.w,ph+2,6);c.fill();c.strokeStyle="#6e4220";c.lineWidth=1.3;c.beginPath();c.moveTo(x+pl.w*.3,y);c.lineTo(x+pl.w*.38,y+ph);c.moveTo(x+pl.w*.65,y);c.lineTo(x+pl.w*.6,y+ph*.7);c.stroke();c.fillStyle="#fff";[.15,.5,.82].forEach(f=>{c.beginPath();c.arc(x+pl.w*f,y+4,1.6,0,7);c.fill()})}
      if(pl.spring){const bw=18,bh=pl.boing?10:14;c.fillStyle="#2f8a58";c.fillRect(pl.x-bw/2,y-bh,bw,bh);c.fillStyle="#f0c24b";c.fillRect(pl.x-2,y-bh,4,bh);c.fillRect(pl.x-bw/2,y-bh/2-2,bw,4)}
      c.restore()}
    for(const st of s.stars){const y=st.y-cam;emo(c,"⭐",st.x,y+Math.sin(s.t*4+st.x)*3,18)}
    for(const m of s.mons){if(m.dead)continue;emo(c,"⛄",m.x,m.y-cam,s.r*2.4,m.vx<0)}
    const p=s.p,sq=Math.max(0,p.sq),sx=1+sq*.18,sy=1-sq*.18;c.save();c.translate(p.x,p.y-cam);c.scale(sx*p.face,sy);c.translate(0,-s.r*.95);ginger(c,s.r);c.restore();
    if(E.state==="play"&&s.t<3){c.globalAlpha=clamp(3-s.t,0,1);txtO(c,"Slide left and right to steer",W/2,H*.3,15,"#fff","rgba(60,30,10,.5)",800);c.globalAlpha=1}}};

// ---------------- Chimney Drop (drop presents down the chimneys from Santa's sleigh) ----------------
const CHIM={id:"chimney",name:"Chimney Drop",icon:"🎅",cat:"action",col:["#1f3b57","#c8443a"],tag:"Presents down the chimneys",scoreName:"Score",
  how:"Santa’s sleigh flies over the rooftops. <b>Tap</b> to drop a present, and aim it so it falls right down a chimney.<br>Drop early: the houses keep moving while the present falls!<br>🔥 Don’t drop into a chimney with smoke, the fire is on. A present that misses or burns costs a ❤️.",
  init(){const s=this;s.sx=W*.3;s.sy=H*.17;s.k=clamp(W/320,.9,1.5);s.v=120;s.houses=[];s.drops=[];s.lives=3;s.t=0;s.combo=0;s.g=H*1.5;s.nextX=W*.55;s.stars=Array.from({length:40},()=>[rnd(0,W),rnd(0,H*.55),rnd(.6,1.6),rnd(0,6)]);
    s.flakes=Array.from({length:40},()=>({x:rnd(0,W),y:rnd(0,H),r:rnd(.8,2.2),v:rnd(15,35)}));while(s.nextX<W*1.6)s.addHouse()},
  addHouse(){const s=this,w=rnd(W*.24,W*.36),h=rnd(H*.16,H*.3),cw=clamp(W*.1,30,44),gx=s.nextX,roofH=w*rnd(.18,.3);const smoke=s.houses.length>1&&GR()<.26;
    s.houses.push({x:gx,w,h,roofH,cw,cx:gx+w*rnd(.25,.75),ch:clamp(H*.05,22,34),col:pick(["#c8714a","#d9a441","#5c8fb8","#8c5fae","#4f9a6a","#d8d0c0"]),smoke,done:0,seed:ri(1,999)});s.nextX+=w+rnd(W*.06,W*.2)},
  press(){const s=this;if(s.drops.filter(d=>!d.end).length>=3)return;s.drops.push({x:s.sx-12*s.k,y:s.sy+6*s.k,vy:0,col:pick(["#e2574c","#3b82c4","#2f8a58","#d4a72c","#a463d6"]),rot:0});sfx("swish")},
  key(k){if(k==="action"||k==="down"||k==="up")this.press()},
  ground(){return H*.93},
  roofTop(hs){return this.ground()-hs.h},
  update(dt){const s=this;s.t+=dt;s.v=Math.min(260,120+s.t*1.6);const mv=s.v*dt;for(const h of s.houses)h.x-=mv,h.cx-=mv;s.nextX-=mv;
    s.houses=s.houses.filter(h=>h.x+h.w>-40);while(s.nextX<W*1.6)s.addHouse();
    for(const f of s.flakes){f.y+=f.v*dt;f.x-=mv*.15;if(f.y>H)f.y=-4;if(f.x<0)f.x+=W}
    for(const d of s.drops){if(d.end){d.t=(d.t||0)+dt;if(d.on)d.x-=mv;continue}d.vy+=s.g*dt;d.y+=d.vy*dt;d.rot+=dt*2;const ps=13*s.k,b=d.y+ps/2;
      for(const h of s.houses){if(d.x<h.x-ps/2||d.x>h.x+h.w+ps/2)continue;const top=s.roofTop(h),cT=top-h.roofH*.35-h.ch;
        if(Math.abs(d.x-h.cx)<h.cw/2+ps*.3&&b>=cT){d.end=1;if(Math.abs(d.x-h.cx)<h.cw*.42){if(h.smoke){s.miss(d,"Ouch! That fire was on 🔥")}else{const perfect=Math.abs(d.x-h.cx)<h.cw*.15;s.combo++;const pts=10+(perfect?5:0)+Math.min(20,(s.combo-1)*2);E.add(pts);h.done++;d.inside=1;d.y=cT;
            sfx(perfect?"ding":"coin");E.burst(h.cx,cT,{n:perfect?18:10,k:"star",c:[P.gold,"#fff",d.col],v0:60,v1:200,r0:2,r1:4});E.floatTxt(h.cx,cT-16,perfect?`Perfect! +${pts}`:`+${pts}`,P.gold,16)}}
          else{d.on=1;d.y=cT-ps/2;s.miss(d,"Bonk! Hit the chimney edge")}break}
        const rx=(d.x-h.x)/h.w,roofY=top-h.roofH*(1-Math.abs(rx*2-1));if(b>=roofY&&d.x>h.x&&d.x<h.x+h.w){d.end=1;d.on=1;d.y=roofY-ps/2;s.miss(d,"Missed! It landed on the roof");break}}
      if(!d.end&&b>=s.ground()){d.end=1;d.on=1;d.y=s.ground()-ps/2;s.miss(d,"Missed! It fell in the snow")}
      if(E.state!=="play")return}
    s.drops=s.drops.filter(d=>!d.end||d.t<(d.inside?.25:1.6))},
  miss(d,why){const s=this;s.combo=0;s.lives--;sfx("bad");E.shake(4);E.floatTxt(clamp(d.x,70,W-70),d.y-20,why,P.red,13);if(s.lives<=0)setTimeout(()=>{if(cur===s)E.over("Out of presents to spare!")},10)},
  ghost(){const s=this;return {d:s.drops.filter(d=>!d.end).slice(0,4).map(d=>[r3(d.x/W),r3(d.y/H)]),v:s.lives}},
  drawGhost(c,g,n){const s=this,k=s.k,t=s.t,by=s.sy-16*k+Math.sin(t*3+1)*5;c.save();c.translate(s.sx+28*k,by);c.scale(-1,1);sleigh(c,-6*k,0,k*.85,t*14);c.restore();ghostTag(c,s.sx,by-30*k,n);
    (g.d||[]).forEach(([x,y])=>{const ps=13*k;c.fillStyle="#fff";c.fillRect(x*W-ps/2,y*H-ps/2,ps,ps)})},
  draw(c){const s=this,t=s.t,k=s.k;const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,P.dark?"#040a18":"#0e1f3d");g.addColorStop(1,P.dark?"#17284a":"#2f4f7a");c.fillStyle=g;c.fillRect(0,0,W,H);
    for(const [x,y,r,p] of s.stars){c.fillStyle="#fff";c.globalAlpha=.4+.4*Math.sin(t*2+p);c.beginPath();c.arc(x,y,r,0,7);c.fill()}c.globalAlpha=1;
    c.save();c.fillStyle="#f4efd8";c.shadowColor="#f4efd8";c.shadowBlur=24;c.beginPath();c.arc(W*.82,H*.12,22,0,7);c.fill();c.restore();
    const gy=s.ground();
    for(const h of s.houses){const top=s.roofTop(h),x=h.x,w=h.w;
      c.fillStyle=h.col;c.fillRect(x,top,w,gy-top);c.fillStyle="rgba(0,0,0,.12)";c.fillRect(x+w*.7,top,w*.3,gy-top);
      let sd=h.seed;const r=()=>{sd=(sd*9301+49297)%233280;return sd/233280};for(let wy=top+12;wy<gy-24;wy+=26)for(let wx=x+10;wx<x+w-18;wx+=24){c.fillStyle=r()<.7?"#ffd77a":"#2b3550";c.fillRect(wx,wy,12,14)}
      c.fillStyle="#6b3d2a";c.fillRect(x+w*.45,gy-26,14,26);
      // chimney (drawn behind the roof)
      const cT=top-h.roofH*.35-h.ch;c.fillStyle="#9c3b2b";c.fillRect(h.cx-h.cw/2,cT,h.cw,h.ch+h.roofH*.4);c.strokeStyle="rgba(0,0,0,.2)";c.lineWidth=1;for(let yy=cT+6;yy<cT+h.ch+h.roofH*.35;yy+=7){c.beginPath();c.moveTo(h.cx-h.cw/2,yy);c.lineTo(h.cx+h.cw/2,yy);c.stroke()}
      c.fillStyle="#7a2c20";c.fillRect(h.cx-h.cw/2-3,cT-4,h.cw+6,6);c.fillStyle=P.snow;rr(c,h.cx-h.cw/2-4,cT-8,h.cw+8,6,3);c.fill();c.fillStyle="#1c1210";c.fillRect(h.cx-h.cw*.36,cT-3,h.cw*.72,3);
      if(h.smoke)for(let i=0;i<4;i++){const ph=(t*.8+i*.25)%1;c.fillStyle=`rgba(200,205,215,${.55*(1-ph)})`;c.beginPath();c.arc(h.cx+Math.sin(ph*6+i)*6,cT-10-ph*50,6+ph*12,0,7);c.fill()}
      if(h.smoke){c.save();c.fillStyle="#ff9a3d";c.shadowColor="#ff6a1a";c.shadowBlur=12;c.beginPath();c.ellipse(h.cx,cT-1,h.cw*.25,3,0,0,7);c.fill();c.restore()}
      if(h.done)emo(c,"✅",h.cx+h.cw/2+8,cT-10,14);
      // roof
      c.fillStyle=P.dark?"#4a2f2a":"#6b3f35";c.beginPath();c.moveTo(x-6,top);c.lineTo(x+w/2,top-h.roofH);c.lineTo(x+w+6,top);c.closePath();c.fill();
      c.fillStyle=P.snow;c.beginPath();c.moveTo(x-6,top);c.lineTo(x+w/2,top-h.roofH);c.lineTo(x+w+6,top);c.lineTo(x+w+2,top+4);c.lineTo(x+w/2,top-h.roofH+7);c.lineTo(x-2,top+4);c.closePath();c.fill()}
    c.fillStyle=P.snow;c.fillRect(0,gy,W,H-gy);
    for(const d of s.drops){if(d.inside&&d.t>0)continue;const ps=13*k;c.save();c.translate(d.x,d.y);if(!d.end)c.rotate(Math.sin(d.rot)*.3);if(d.on)c.globalAlpha=Math.max(0,1-(d.t||0)/1.6);c.fillStyle=d.col;c.fillRect(-ps/2,-ps/2,ps,ps);c.fillStyle="#f6e7c1";c.fillRect(-1.5,-ps/2,3,ps);c.fillRect(-ps/2,-1.5,ps,3);c.restore()}
    // Santa's sleigh, flying to the right
    const by=s.sy+Math.sin(t*3)*5;c.save();c.translate(s.sx+40*k,by);c.scale(-1,1);sleigh(c,-6*k,0,k,t*14);c.restore();
    txt(c,"❤️".repeat(Math.max(0,s.lives)),10,16,14,"#fff",700,"left");if(s.combo>=2)txtO(c,`×${s.combo} in a row`,W-12,16,13,P.gold,"rgba(0,0,0,.45)",800,"right");
    c.fillStyle="rgba(255,255,255,.8)";for(const f of s.flakes){c.beginPath();c.arc(f.x,f.y,f.r,0,7);c.fill()}
    if(E.state==="play"&&t<4){c.globalAlpha=clamp(4-t,0,1);txtO(c,"Tap to drop a present",W/2,H*.42,16,"#fff","rgba(0,0,0,.45)",800);c.globalAlpha=1}}};

// ---------------- Penguin Hockey (air hockey, 1 or 2 players) ----------------
const HOCK={id:"hockey",name:"Penguin Hockey",icon:"🏒",cat:"duo",mpTurn:true,mpScoreName:"Goals",mpTag:"2 players, live: you vs each other",col:["#2f6f9e","#e2574c"],tag:"Air hockey · also live online",scoreName:"Wins in a row",ctrlAlways:true,noPause:false,
  how:"Drag your paddle to hit the puck into the other goal.<br><b>🤖 1 player:</b> you’re red at the bottom, playing the penguin. First to 3 goals wins, and each win makes the penguin better.<br><b>👫 2 players:</b> hold the phone flat between you. Red plays at the bottom, blue at the top. First to 5!<br><b>🌐 Online:</b> play live against someone on their own phone. You’re always red at the bottom of your screen. First to 5!",
  controls:[["🤖 1 player","p1"],["👫 2 players","p2"]],bigCtrls:true,
  isOn(k){return k===(LS.get("gm_hockmode","p1"))},
  key(k){if(E.mp)return;if(k==="p1"||k==="p2"){if(k===LS.get("gm_hockmode","p1"))return;LS.set("gm_hockmode",k);this.mode=k;E.score=0;E.setScore(0);this.lvl=0;this.newMatch();if(E.state==="play")E.state="ready",showOv(this.name,k==="p2"?"2 players: red at the bottom, blue at the top. First to 5!":"1 player against the penguin. First to 3!","Start",null,"🏒")}},
  init(){const s=this;s.mode=E.mp?"on":LS.get("gm_hockmode","p1");s.lvl=0;s.newMatch();s.bind()},
  newMatch(){const s=this;s.pr=clamp(W*.045,12,20);s.mr=clamp(W*.085,24,38);s.gw=W*.42;s.top=8;s.bot=H-8;s.goals=[0,0];s.to=s.mode==="p1"?3:5;s.me={x:W/2,y:H*.82,vx:0,vy:0,tx:W/2,ty:H*.82};s.ai={x:W/2,y:H*.18,vx:0,vy:0,tx:W/2,ty:H*.18};s.msg="";s.msgT=0;s.vis={x:0,y:0};
    if(s.mode==="on")s.netInit();else s.serve(1)},
  serve(toward){const s=this;s.pk={x:W/2,y:H/2+(toward>0?H*.06:-H*.06),vx:0,vy:0};s.wait=.6},
  bind(){const s=this,cv=E.cv;if(s.bound)return;s.ptr={};const pos=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
    s.h1=e=>{if(E.state!=="play")return;const [x,y]=pos(e);s.ptr[e.pointerId]=(s.mode==="p2"&&y<H/2)?"ai":"me";s.h2(e)};
    s.h2=e=>{const who=s.ptr[e.pointerId];if(!who)return;const [x,y]=pos(e),m=s[who];m.tx=x;m.ty=y};
    s.h3=e=>{delete s.ptr[e.pointerId]};cv.addEventListener("pointerdown",s.h1);cv.addEventListener("pointermove",s.h2);cv.addEventListener("pointerup",s.h3);cv.addEventListener("pointercancel",s.h3);s.bound=1},
  stop(){const s=this,cv=E.cv;clearTimeout(s.finT);if(!s.bound)return;cv.removeEventListener("pointerdown",s.h1);cv.removeEventListener("pointermove",s.h2);cv.removeEventListener("pointerup",s.h3);cv.removeEventListener("pointercancel",s.h3);s.bound=0},
  start(){},
  moveM(m,dt,lo,hi,maxV){const s=this,tx=clamp(m.tx,s.mr,W-s.mr),ty=clamp(m.ty,lo+s.mr,hi-s.mr);let dx=tx-m.x,dy=ty-m.y;const d=Math.hypot(dx,dy),mv=maxV*dt;if(d>mv){dx*=mv/d;dy*=mv/d}
    m.vx=dx/dt;m.vy=dy/dt;m.x+=dx;m.y+=dy},
  hit(m){const s=this,p=s.pk,dx=p.x-m.x,dy=p.y-m.y,d=Math.hypot(dx,dy),min=s.pr+s.mr;if(d>=min||d===0)return false;const nx=dx/d,ny=dy/d;p.x=m.x+nx*min;p.y=m.y+ny*min;
    const rv=(p.vx-m.vx)*nx+(p.vy-m.vy)*ny;if(rv<0){p.vx-=1.9*rv*nx;p.vy-=1.9*rv*ny}const sp=Math.hypot(p.vx,p.vy),mx=H*2.2;if(sp>mx){p.vx*=mx/sp;p.vy*=mx/sp}sfx("tick");if(navigator.vibrate&&m===s.me)try{navigator.vibrate(8)}catch(e){}return true},
  // the sides and ends of the table (not the goal mouths)
  wall(q,snd){const s=this;if(q.x<s.pr){q.x=s.pr;q.vx=Math.abs(q.vx)*.92;if(snd)sfx("tick")}if(q.x>W-s.pr){q.x=W-s.pr;q.vx=-Math.abs(q.vx)*.92;if(snd)sfx("tick")}
    const inG=Math.abs(q.x-W/2)<s.gw/2;if(q.y<s.top+s.pr&&!inG){q.y=s.top+s.pr;q.vy=Math.abs(q.vy)*.92}if(q.y>s.bot-s.pr&&!inG){q.y=s.bot-s.pr;q.vy=-Math.abs(q.vy)*.92}},
  update(dt){const s=this,p=s.pk;if(s.msgT>0)s.msgT-=dt;
    if(s.mode==="on"){s.netUpdate(dt);return}
    if(s.wait>0){s.wait-=dt}
    s.moveM(s.me,dt,H/2,s.bot,H*3);
    if(s.mode==="p2")s.moveM(s.ai,dt,s.top,H/2,H*3);
    else{const L=s.lvl,sp=H*(.75+L*.18),a=s.ai;if(p.y<H*.52&&p.vy<H*.4){let dx=W/2-p.x,dy=H-p.y;const dl=Math.hypot(dx,dy)||1;dx/=dl;dy/=dl;const back=a.y<p.y-s.mr*.3?s.mr*.6:s.mr*1.2;a.tx=p.x-dx*back;a.ty=p.y-dy*back}else{a.tx=W/2+(p.x-W/2)*.5;a.ty=H*.13}s.moveM(a,dt,s.top,H/2,sp)}
    if(s.wait>0)return;
    const steps=3;for(let i=0;i<steps;i++){p.x+=p.vx*dt/steps;p.y+=p.vy*dt/steps;s.hit(s.me);s.hit(s.ai);s.wall(p,true);
      if(p.y<-s.pr){s.goal(0);return}if(p.y>H+s.pr){s.goal(1);return}}
    const f=Math.pow(.992,dt*60);p.vx*=f;p.vy*=f},
  goal(who){const s=this;s.goals[who]++;const red=who===0;sfx(red||s.mode==="p2"?"win":"bad");E.burst(W/2,red?20:H-20,{n:30,k:"conf",v0:120,v1:340,up:red?-200:200,c:red?[P.red,"#fff",P.gold]:["#3b82c4","#fff",P.gold]});
    s.msg=s.mode==="p2"?(red?"Red scores!":"Blue scores!"):(red?"GOAL! 🎉":"The penguin scored 🐧");s.msgT=1.2;
    if(s.goals[who]>=s.to){if(s.mode==="p2"){E.over(red?"Red wins! 🔴":"Blue wins! 🔵",`${s.goals[0]} – ${s.goals[1]}`);return}
      if(red){E.add(1);s.lvl++;sfx("win");E.confetti();s.msg=`You won ${s.goals[0]}–${s.goals[1]}! Next match: penguin level ${s.lvl+1}`;s.msgT=2.4;const keep=s.msg;s.newMatch();s.msg=keep;s.msgT=2.4;s.wait=2.2}
      else E.over("The penguin won 🐧",`${s.goals[0]} – ${s.goals[1]}`);return}
    s.serve(red?-1:1)},
  // ---------- online: live, each on their own phone ----------
  // Each phone shows its own player at the bottom. Whoever has the puck in their half moves it (so your own hits feel instant)
  // and sends it ~20 times a second; when it crosses the middle line the other phone takes over. A goal is counted by the phone it went into.
  netInit(){const s=this,mp=E.mp;s.seat=mp.seat;s.oppId=s.seat<0?"":mp.seats[1-s.seat]||"";s.oppN=s.oppId?mp.name(s.oppId):"";s.conc=0;s.oconc=0;s.n=1;s.ownSeat=0;s.own=s.seat===0;s.prov=false;
    s.sendT=0;s.lastSend=0;s.lastIn=performance.now();s.lost=false;s.seenOpp=0;s.gave=null;s.serve(s.seat===1?-1:1);s.wait=1.2},
  nx(x,y){return this.seat===1?[1-x/W,1-y/H]:[x/W,y/H]},lx(a){return this.seat===1?[(1-a[0])*W,(1-a[1])*H]:[a[0]*W,a[1]*H]},
  nv(vx,vy){return this.seat===1?[-vx/W,-vy/H]:[vx/W,vy/H]},lv(a){return this.seat===1?[-a[0]*W,-a[1]*H]:[a[0]*W,a[1]*H]},
  pkNet(p){const s=this,r=v=>Math.round(v*1e4)/1e4,[x,y]=s.nx(p.x,p.y),[vx,vy]=s.nv(p.vx,p.vy);return [r(x),r(y),r(vx),r(vy)]},
  // a puck state from the other phone, moved on by how long it took to get here
  pkLocal(a,age){const s=this,[x,y]=s.lx(a),[vx,vy]=s.lv([a[2],a[3]]),q={x,y,vx,vy};let t=Math.min(.6,Math.max(0,age));const h=1/120;
    while(t>1e-6){const d=Math.min(h,t);t-=d;q.x+=q.vx*d;q.y+=q.vy*d;s.wall(q,false);if(q.y<-s.pr){q.y=-s.pr;q.vx=q.vy=0;break}if(q.y>H+s.pr)break;const f=Math.pow(.992,d*60);q.vx*=f;q.vy*=f}return q},
  setPk(q){const s=this,p=s.pk,dx=p.x+s.vis.x-q.x,dy=p.y+s.vis.y-q.y;if(Math.hypot(dx,dy)<H*.25){s.vis.x=dx;s.vis.y=dy}else s.vis.x=s.vis.y=0;s.pk=q},
  netUpdate(dt){const s=this,now=performance.now();if(s.seat<0)return;
    s.moveM(s.me,dt,H/2,s.bot,H*3);const a=s.ai,k=Math.min(1,dt*18);a.x+=(a.tx-a.x)*k;a.y+=(a.ty-a.y)*k;
    const dk=Math.pow(1e-5,dt);s.vis.x*=dk;s.vis.y*=dk;
    if(s.wait>0)s.wait-=dt;
    else{const p=s.pk,own=s.own,steps=3;
      for(let i=0;i<steps;i++){p.x+=p.vx*dt/steps;p.y+=p.vy*dt/steps;if(own&&s.hit(s.me))s.send(true);s.wall(p,own);
        if(p.y<-s.pr){p.y=-s.pr;p.vx=p.vy=0}   // in their goal: their phone says if it counts
        if(p.y>H+s.pr){if(own){s.conceded();return}p.y=H+s.pr;p.vx=p.vy=0}}
      const f=Math.pow(.992,dt*60);p.vx*=f;p.vy*=f;
      if(s.own&&p.y<H/2&&p.vy<0){s.n++;s.ownSeat=1-s.seat;s.own=false;s.prov=false;s.gave={n:s.n,p:s.pkNet(p),t:now};s.send(true)}   // over to them
      else if(!s.own&&p.y>H/2&&p.vy>0){s.n++;s.ownSeat=s.seat;s.own=true;s.prov=true}}   // coming to me: take it straight away
    s.sendT-=dt;if(s.sendT<=0)s.send(false);
    const q=(now-s.lastIn)/1000;s.lost=q>2.5;if(q>15&&E.state==="play"){E.over(`${s.oppN} left the game`,`${s.oconc} – ${s.conc}`)}},
  send(urgent){const s=this;if(s.seat<0||!E.mp)return;const now=performance.now();if(now-s.lastSend<(urgent?12:40))return;s.lastSend=now;s.sendT=.05;
    const r=v=>Math.round(v*1e4)/1e4,[mx,my]=s.nx(s.me.x,s.me.y),d={k:1,m:[r(mx),r(my)],n:s.n,o:s.ownSeat,g:s.conc};
    if(s.own){d.p=s.pkNet(s.pk);d.pa=0}else if(s.gave&&s.gave.n===s.n){d.p=s.gave.p;d.pa=Math.round(now-s.gave.t)}
    E.live(d)},
  conceded(){const s=this;s.conc++;s.goals=[s.oconc,s.conc];sfx("bad");E.shake(4);E.burst(W/2,H-20,{n:26,k:"conf",v0:120,v1:320,up:200,c:["#3b82c4","#fff",P.gold]});s.msg=`${s.oppN} scored`;s.msgT=1.3;
    s.n++;s.ownSeat=s.seat;s.own=true;s.prov=false;s.gave=null;s.serve(1);s.wait=1.1;s.lastSend=0;s.send(true);
    if(s.conc>=s.to){const fin=(i)=>{s.lastSend=0;s.send(true);if(i<6)s.finT=setTimeout(()=>fin(i+1),250)};fin(0);s.finish(false)}},
  finish(won){const s=this;if(E.state!=="play")return;E.won=won;if(won){sfx("win");E.confetti()}E.over(won?"You win! 🎉":`${s.oppN} wins!`,`${s.oconc} – ${s.conc}`)},
  onLive(from,d,age){const s=this;if(s.mode!=="on"||s.seat<0||from!==s.oppId||!d||d.k!==1)return;s.lastIn=performance.now();
    if(d.m){const [x,y]=s.lx(d.m);s.ai.tx=x;s.ai.ty=y;if(!s.seenOpp){s.seenOpp=1;s.ai.x=x;s.ai.y=y}}
    if(+d.g>s.oconc){s.oconc=+d.g;s.goals=[s.oconc,s.conc];E.setScore(s.oconc);if(E.state==="play"){sfx("win");E.burst(W/2,20,{n:30,k:"conf",v0:120,v1:340,up:-200,c:[P.red,"#fff",P.gold]});s.msg="GOAL! 🎉";s.msgT=1.2}
      if(s.oconc>=s.to){s.finish(true);return}}
    if(E.state!=="play")return;const me=s.seat,them=1-me,st=d.p?s.pkLocal(d.p,(age+(+d.pa||0))/1000):null;
    if(d.n>s.n){s.n=d.n;s.ownSeat=d.o;s.prov=false;
      if(d.o===me){if(!s.own&&st)s.setPk(st);s.own=true;s.wait=0}   // they passed it to me
      else{s.own=false;if(st)s.setPk(st);s.wait=d.p&&d.p[2]===0&&d.p[3]===0?.3:0}}
    else if(d.n===s.n){if(d.o===them&&!s.own&&st)s.setPk(st);else if(d.o===me&&s.prov)s.prov=false}
    else if(s.prov&&d.n===s.n-1&&d.o===them&&st&&st.y<H/2){s.n=d.n;s.ownSeat=them;s.own=false;s.prov=false;s.setPk(st)}},   // I took it early but they hit it back first
  draw(c){const s=this;c.fillStyle=P.dark?"#cfdde8":"#eef6fb";c.fillRect(0,0,W,H);c.strokeStyle="rgba(59,130,196,.35)";c.lineWidth=2;c.strokeRect(4,4,W-8,H-8);
    c.strokeStyle="rgba(200,68,58,.55)";c.lineWidth=3;c.beginPath();c.moveTo(0,H/2);c.lineTo(W,H/2);c.stroke();c.strokeStyle="rgba(59,130,196,.4)";c.lineWidth=2;c.beginPath();c.arc(W/2,H/2,W*.16,0,7);c.stroke();
    [[0,1],[H,-1]].forEach(([y,d])=>{c.strokeStyle="rgba(59,130,196,.4)";c.beginPath();c.arc(W/2,y,s.gw*.6,0,Math.PI*2);c.stroke();c.fillStyle=d>0?"#3b82c4":"#d0312d";c.fillRect(W/2-s.gw/2,y-(d>0?0:8),s.gw,8)});
    txt(c,String(s.goals[1]),W-24,H/2-24,26,"rgba(59,130,196,.7)",900);txt(c,String(s.goals[0]),W-24,H/2+26,26,"rgba(200,68,58,.75)",900);
    const mal=(m,col,pen)=>{c.fillStyle="rgba(0,0,0,.15)";c.beginPath();c.arc(m.x+2,m.y+4,s.mr,0,7);c.fill();const g=c.createRadialGradient(m.x-s.mr*.3,m.y-s.mr*.3,s.mr*.1,m.x,m.y,s.mr);g.addColorStop(0,"#fff");g.addColorStop(.25,col);g.addColorStop(1,wsShade(col,-.3));c.fillStyle=g;c.beginPath();c.arc(m.x,m.y,s.mr,0,7);c.fill();
      c.fillStyle=wsShade(col,-.15);c.beginPath();c.arc(m.x,m.y,s.mr*.42,0,7);c.fill();if(pen)emo(c,"🐧",m.x,m.y,s.mr*1.05)};
    const on=s.mode==="on";if(!on||s.seat>=0)mal(s.ai,"#3b82c4",s.mode==="p1");if(!on||s.seat>=0)mal(s.me,"#d0312d",false);
    const p=s.pk,px=p.x+(on?s.vis.x:0),py=p.y+(on?s.vis.y:0);c.fillStyle="#222";c.beginPath();c.arc(px,py,s.pr,0,7);c.fill();c.strokeStyle="#555";c.lineWidth=2;c.beginPath();c.arc(px,py,s.pr*.65,0,7);c.stroke();
    if(s.mode==="p1")txt(c,`Penguin level ${s.lvl+1}`,12,H/2-16,12,"rgba(59,130,196,.85)",800,"left");
    if(on){if(s.seat<0){txtO(c,"Two people are playing.",W/2,H/2-14,16,"#fff","rgba(0,0,0,.5)",800);txtO(c,"You can play the next game.",W/2,H/2+12,14,"#fff","rgba(0,0,0,.5)",700);return}
      txt(c,"🔵 "+s.oppN,12,H/2-16,12,"rgba(59,130,196,.9)",800,"left");txt(c,"🔴 You",12,H/2+18,12,"rgba(200,68,58,.9)",800,"left");
      txt(c,liveVia(s.oppId)==="direct"?"⚡ direct":"🌐 via internet",12,H/2+38,10,"rgba(60,80,100,.55)",700,"left");
      if(s.lost&&E.state==="play")txtO(c,`Waiting for ${s.oppN}…`,W/2,H*.3,16,"#fff","rgba(0,0,0,.5)",800)}
    if(s.msgT>0)txtO(c,s.msg,W/2,H/2,Math.min(20,W/18),"#fff","rgba(0,0,0,.5)",900)}};

// ---------------- Four in a Row (1 or 2 players) ----------------
const FOUR={id:"four",name:"Four in a Row",icon:"🔴",cat:"duo",mpTurn:true,seatIc:["🔴","🟢"],col:["#c8443a","#2f8a58"],tag:"Bauble connect 4 · 1 or 2 players",scoreName:"Wins in a row",ctrlAlways:true,
  how:"Take turns dropping baubles into the columns. Tap a column to drop yours.<br>The first to get <b>4 in a row</b> (across, up and down, or diagonal) wins!<br><b>🤖 1 player:</b> you’re red against the elf, who gets cleverer every time you win. <b>👫 2 players:</b> red and green take turns.",
  controls:[["🤖 1 player","p1"],["👫 2 players","p2"]],bigCtrls:true,
  isOn(k){return k===(LS.get("gm_fourmode","p1"))},
  key(k){if(k==="p1"||k==="p2"){if(k===LS.get("gm_fourmode","p1"))return;LS.set("gm_fourmode",k);this.mode=k;E.score=0;E.setScore(0);this.lvl=0;this.newGame()}
    if(k==="left")this.pick=Math.max(0,(this.pick||3)-1);if(k==="right")this.pick=Math.min(6,(this.pick==null?3:this.pick)+1);if(k==="action"||k==="down")this.drop(this.pick==null?3:this.pick)},
  init(){const s=this;s.mode=E.mp?"online":LS.get("gm_fourmode","p1");s.seat=E.mp?E.mp.seat:-1;s.lvl=0;s.newGame()},
  newGame(){const s=this;s.b=Array.from({length:6},()=>Array(7).fill(0));s.turn=1;s.anim=null;s.win=null;s.busy=false;s.pick=3;
    s.cs=Math.floor(Math.min((W-16)/7,(H-70)/6.4));s.ox=Math.floor((W-s.cs*7)/2);s.oy=Math.floor(54+(H-60-s.cs*6)/2);s.moves="";s.msg=s.mode==="p2"?"Red goes first":s.mode==="online"?s.turnMsg():"Your turn (red)"},
  who(p){const m=E.mp;return m?m.name(m.seats[p-1]):""},
  turnMsg(){const s=this;if(s.seat<0)return `Watching: ${s.who(s.turn)}’s turn`;return s.turn===s.seat+1?`Your turn (${s.seat?"green":"red"})`:`${s.who(s.turn)}’s turn…`},
  onRoom(room){const s=this;if(s.mode!=="online"||s.busy||s.win)return;const m=String(room.m||"");if(m.length>s.moves.length)s.place(+m[s.moves.length]);
    if(room.p){const opp=E.mp.seats[1-Math.max(0,s.seat)];const v=room.p[opp];if(s.seat>=0&&(!v||Date.now()-(+v.t||0)>30000)&&!s.left){s.left=true;s.msg=`${s.who(2-Math.max(0,s.seat))} left the game`}}},
  tap(x,y){const s=this;const c=Math.floor((x-s.ox)/s.cs);if(c<0||c>6)return;s.pick=c;s.drop(c)},
  press(x){const c=Math.floor((x-this.ox)/this.cs);if(c>=0&&c<7)this.pick=c},
  drop(c){const s=this;if(s.busy||s.win||E.state!=="play")return;if(s.mode==="p1"&&s.turn!==1)return;if(s.mode==="online"){if(s.seat<0||s.turn!==s.seat+1)return;let ok=false;for(let i=5;i>=0;i--)if(!s.b[i][c])ok=true;if(!ok)return;E.mpSend({m:s.moves+c})}s.place(c)},
  place(c){const s=this;let r=-1;for(let i=5;i>=0;i--)if(!s.b[i][c]){r=i;break}if(r<0){sfx("bad");return}
    s.busy=true;s.moves+=c;s.anim={c,r,y:-1,p:s.turn,v:0};sfx("pop")},
  land(){const s=this,a=s.anim;s.b[a.r][a.c]=a.p;s.anim=null;sfx("thud");const w=s.check(s.b,a.r,a.c);
    if(w){s.win=w;const red=a.p===1;sfx(red||s.mode==="p2"?"win":"bad");E.burst(s.ox+(a.c+.5)*s.cs,s.oy+(a.r+.5)*s.cs,{n:24,k:"star",c:red?[P.red,P.gold,"#fff"]:[P.green,P.gold,"#fff"],v0:80,v1:260,r0:2,r1:4.5});
      if(s.mode==="p2"){s.msg=red?"Red wins! 🔴":"Green wins! 🟢";setTimeout(()=>{if(cur===s)E.over(s.msg)},1400);return}
      if(s.mode==="online"){const mine=s.seat>=0&&a.p===s.seat+1;s.msg=mine?"You win! 🎉":`${s.who(a.p)} wins!`;if(mine)E.confetti();setTimeout(()=>{if(cur===s)E.over(s.msg,`${s.who(1)} 🔴 vs ${s.who(2)} 🟢`)},1500);return}
      if(red){E.add(1);s.lvl++;s.msg="You win! 🎉 The elf is getting cleverer…";E.confetti();setTimeout(()=>{if(cur===s&&E.state==="play")s.newGame()},1800)}
      else{s.msg="The elf wins 🧝";setTimeout(()=>{if(cur===s)E.over("The elf got four in a row 🧝")},1400)}return}
    if(s.b[0].every(v=>v)&&s.mode==="online"){s.msg="It’s a draw!";setTimeout(()=>{if(cur===s)E.over("It’s a draw! 🤝")},1400);return}
    if(s.b[0].every(v=>v)){s.msg="It’s a draw! New game…";setTimeout(()=>{if(cur===s&&E.state==="play")s.newGame()},1600);return}
    s.turn=3-s.turn;s.busy=false;if(s.mode==="online"){s.msg=s.turnMsg();if(E.mp&&MP&&MP.room)s.onRoom(mpView(MP.room));return}s.msg=s.mode==="p2"?(s.turn===1?"Red’s turn":"Green’s turn"):(s.turn===1?"Your turn":"The elf is thinking…");
    if(s.mode==="p1"&&s.turn===2){s.busy=true;setTimeout(()=>{if(cur!==s||E.state!=="play")return;s.busy=false;s.place(s.aiMove())},450)}},
  check(b,r,c){const p=b[r][c];for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]]){const cells=[[r,c]];for(const sgn of [1,-1]){let i=1;while(true){const R=r+dr*i*sgn,C=c+dc*i*sgn;if(R<0||R>5||C<0||C>6||b[R][C]!==p)break;cells.push([R,C]);i++}}if(cells.length>=4)return cells}return null},
  aiMove(){const s=this,b=s.b.map(r=>r.slice()),depth=[2,3,4,5,5][Math.min(4,s.lvl)],order=[3,2,4,1,5,0,6];
    const rowOf=(c)=>{for(let i=5;i>=0;i--)if(!b[i][c])return i;return -1};
    const score=()=>{let sc=0;for(let r=0;r<6;r++)if(b[r][3]===2)sc+=3;else if(b[r][3]===1)sc-=3;
      const win=(a)=>{const n2=a.filter(v=>v===2).length,n1=a.filter(v=>v===1).length;if(n2&&n1)return 0;if(n2===3)return 5;if(n2===2)return 2;if(n1===3)return -4;if(n1===2)return -2;return 0};
      for(let r=0;r<6;r++)for(let c=0;c<7;c++)for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]]){const R=r+dr*3,C=c+dc*3;if(R>5||C<0||C>6)continue;sc+=win([0,1,2,3].map(i=>b[r+dr*i][c+dc*i]))}return sc};
    const nega=(d,al,be,p)=>{let best=-1e9,mv=-1;for(const c of order){const r=rowOf(c);if(r<0)continue;b[r][c]=p;let v;
        if(s.check(b,r,c))v=100000+d;else if(d===0)v=(p===2?1:-1)*score();else v=-nega(d-1,-be,-al,3-p).v;b[r][c]=0;
        if(v>best){best=v;mv=c}al=Math.max(al,v);if(al>=be)break}return {v:mv<0?0:best,c:mv}};
    let {c}=nega(depth,-1e9,1e9,2);if(s.lvl===0&&GR()<.25){const ok=order.filter(x=>rowOf(x)>=0);c=pick(ok)}if(c<0)c=order.find(x=>rowOf(x)>=0);return c},
  update(dt){const s=this,a=s.anim;if(a){a.v+=dt*40;a.y+=a.v*dt;if(a.y>=a.r){a.y=a.r;s.land()}}},
  draw(c){const s=this,cs=s.cs;c.fillStyle=P.bg;c.fillRect(0,0,W,H);
    const red=["#e2574c","#9e1f1a"],grn=["#3fae6f","#1d5a3b"],disc=(x,y,p,a)=>{const col=p===1?red:grn,r=cs*.4;c.save();c.globalAlpha=a||1;const g=c.createRadialGradient(x-r*.35,y-r*.35,r*.1,x,y,r);g.addColorStop(0,"#fff");g.addColorStop(.2,col[0]);g.addColorStop(1,col[1]);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();
      c.fillStyle="#d9b24a";c.fillRect(x-r*.18,y-r*1.08,r*.36,r*.2);c.restore()};
    // whose turn + the bauble waiting above the board
    txt(c,s.msg,W/2,20,15,P.ink,800);if(!s.win&&!s.anim&&(s.mode==="p2"||(s.mode==="online"?s.turn===s.seat+1:s.turn===1)))disc(s.ox+(s.pick+.5)*cs,s.oy-cs*.55,s.turn,.9);
    if(s.anim)disc(s.ox+(s.anim.c+.5)*cs,s.oy+(s.anim.y+.5)*cs,s.anim.p);
    c.fillStyle=P.dark?"#1f4f7a":"#3b6fb8";rr(c,s.ox-6,s.oy-6,cs*7+12,cs*6+12,14);c.fill();
    for(let r=0;r<6;r++)for(let k=0;k<7;k++){const x=s.ox+(k+.5)*cs,y=s.oy+(r+.5)*cs;c.fillStyle=P.dark?"#0f1d2c":"#eaf3fa";c.beginPath();c.arc(x,y,cs*.41,0,7);c.fill();if(s.b[r][k])disc(x,y,s.b[r][k])}
    c.fillStyle=P.snow;rr(c,s.ox-8,s.oy-10,cs*7+16,8,4);c.fill();
    if(s.win){c.strokeStyle=P.gold;c.lineWidth=4;s.win.forEach(([r,k])=>{c.beginPath();c.arc(s.ox+(k+.5)*cs,s.oy+(r+.5)*cs,cs*.44,0,7);c.stroke()})}
    if(s.mode==="p1")txt(c,`Elf level ${s.lvl+1}`,W/2,s.oy+cs*6+22,12,P.muted,700);if(s.mode==="online")txt(c,`🔴 ${s.who(1)}  vs  ${s.who(2)} 🟢`,W/2,s.oy+cs*6+22,13,P.muted,800)}};

// ---------------- Snowball Battle: an artillery game in a big snowy valley (like Worms or Pocket Tanks) ----------------
// Played sideways, full screen. The valley is in fixed "world units", so every phone has exactly the same valley.
// Each turn: walk a little, pick a snowball, drag back from your snowman and let go. Snowballs dig craters in the snow.
function snowman(c,x,y,s,scarf,face,t,hit){c.save();c.translate(x,y);if(hit>0)c.rotate(Math.sin(hit*40)*.15*hit);
  c.fillStyle="rgba(0,0,0,.12)";c.beginPath();c.ellipse(0,2,s*.55,s*.12,0,0,7);c.fill();
  const ball=(cy,r)=>{const g=c.createRadialGradient(-r*.3,cy-r*.3,r*.1,0,cy,r);g.addColorStop(0,"#fff");g.addColorStop(1,"#cfdde8");c.fillStyle=g;c.beginPath();c.arc(0,cy,r,0,7);c.fill()};
  ball(-s*.32,s*.36);ball(-s*.86,s*.27);ball(-s*1.26,s*.2);
  c.fillStyle="#2a1d14";[-.2,0,.2].forEach((d,i)=>{c.beginPath();c.arc(0,-s*.72-i*s*.12,s*.03,0,7);c.fill()});
  c.fillStyle="#2a1d14";[-1,1].forEach(d=>{c.beginPath();c.arc(d*s*.07+face*s*.05,-s*1.3,s*.028,0,7);c.fill()});
  c.fillStyle="#f29b2c";c.beginPath();c.moveTo(0,-s*1.25);c.lineTo(s*.2*face,-s*1.22);c.lineTo(0,-s*1.19);c.fill();
  c.fillStyle=scarf;c.fillRect(-s*.22,-s*1.1,s*.44,s*.08);c.fillRect(-s*.05*face-s*.04,-s*1.08,s*.09,s*.25);
  c.fillStyle="#2a1d14";c.fillRect(-s*.18,-s*1.52,s*.36,s*.08);c.fillRect(-s*.12,-s*1.72,s*.24,s*.22);c.fillStyle=scarf;c.fillRect(-s*.12,-s*1.57,s*.24,s*.05);
  c.strokeStyle="#6d4527";c.lineWidth=Math.max(1,s*.04);c.lineCap="round";c.beginPath();c.moveTo(-s*.3*face,-s*.88);c.lineTo(-s*.6*face,-s*1.08);c.moveTo(s*.3*face,-s*.88);c.lineTo(s*.58*face,-s*.98+Math.sin(t*3)*s*.03);c.stroke();
  c.restore()}
const SB={WW:3200,WH:1100,G:640,DT:1/120,WATER:1040,SPEED:1400,SZ:42,FUEL:170,TURN:45,
  // the snowballs you can throw. n = how many each player gets (-1 = as many as you like)
  WEAP:[{id:"ball",ic:"⚪",name:"Snowball",n:-1,dmg:32,cr:40,r:9,hint:"Plain and simple"},
    {id:"big",ic:"⛄",name:"Mega snowball",n:2,dmg:48,cr:72,r:15,hint:"Big boom, huge crater"},
    {id:"tri",ic:"❄️",name:"Triple flakes",n:2,dmg:20,cr:30,r:7,hint:"Three snowballs at once"},
    {id:"ice",ic:"🧊",name:"Icicle",n:2,dmg:46,cr:16,r:6,spd:1.3,nowind:true,hint:"Fast, and the wind can’t push it"},
    {id:"gift",ic:"🎁",name:"Present bomb",n:1,dmg:22,cr:36,r:11,hint:"Bursts into 5 mini snowballs"},
    {id:"roll",ic:"🎳",name:"Snow roller",n:2,dmg:38,cr:48,r:12,hint:"Bounces and rolls, then pops"}],
  COL:["#d0312d","#2f8a58"]};
const SNOW={id:"snowball",name:"Snowball Battle",icon:"⛄",cat:"duo",land:true,C:SB,mpTurn:true,seatIc:["🔴","🟢"],mpTag:"2 players, take turns",col:["#3b82c4","#d0312d"],tag:"Snowball fight across a snowy valley",scoreName:"Wins in a row",
  intro:"Knock out the other snowman! <b>Drag back from your snowman</b> to throw, hold ◀ ▶ to walk, and pick special snowballs. Tap <b>?</b> for all the tips.",
  how:"Turn your phone sideways! Take turns to knock out the other snowman.<br>🎯 <b>Drag back from your snowman</b> like a slingshot, then let go. Longer drag = harder throw.<br>👣 Hold ◀ ▶ to walk a little each turn. 🎒 Tap the snowball button to pick: ⚪ snowball, ⛄ mega snowball, ❄️ triple flakes, 🧊 icicle, 🎁 present bomb, 🎳 snow roller.<br>🚩 Watch the wind. Snowballs blow holes in the snow, so snowmen can fall. Don’t fall in the icy lake!<br>🗺️ Tap the little map to see the whole valley, and drag the sky to look around.",
  introExtra(){const m=LS.get("gm_sbmode","p1");return `<div class="sb-modes"><button type="button" data-m="p1" class="${m==="p1"?"on":""}">🤖 vs computer</button><button type="button" data-m="p2" class="${m==="p2"?"on":""}">👫 2 players, 1 phone</button></div>${ROT?`<p class="gm-fam">🔄 Turn your phone sideways</p>`:""}<p class="gm-fam">🌐 Online: Games → Play online</p>`},
  introWire(ov){const s=this;ov.querySelectorAll(".sb-modes button").forEach(b=>b.onclick=e=>{e.stopPropagation();sfx("tick");LS.set("gm_sbmode",b.dataset.m);ov.querySelectorAll(".sb-modes button").forEach(x=>x.classList.toggle("on",x===b));s.mode=b.dataset.m;s.lvl=0;E.setScore(0);s.newMatch()})},
  init(){const s=this;s.mode=E.mp?"on":LS.get("gm_sbmode","p1");s.seat=E.mp?E.mp.seat:-1;s.nm=E.mp?E.mp.seats.map(id=>E.mp.name(id)):null;s.lvl=0;s.t=0;s.newMatch()},
  start(){},stop(){clearTimeout(this.nextT)},
  // ---------- the valley ----------
  newMatch(){const s=this,WW=SB.WW;s.wseed=ri(1,2e9);const g=new Float32Array(WW+1);
    const waves=[0,1,2,3].map(i=>[rnd(.0012,.0032)*(1+i*.9),rnd(0,6.3),rnd(28,70)/(1+i*.6)]),lake=GR()<.4,mid=WW/2+rnd(-200,200),midH=lake?-rnd(260,330):rnd(230,340),midW=rnd(170,300);
    s.x0=[rnd(320,620),WW-rnd(320,620)];
    for(let x=0;x<=WW;x++){let y=760;waves.forEach(([f,p,a])=>y+=Math.sin(x*f+p)*a);const d=(x-mid)/midW;y-=midH/(1+d*d);
      s.x0.forEach(px=>{const q=Math.abs(x-px)/90;if(q<1){const k=(1-q*q);y=y*(1-k)+(Math.min(y,780))*k}});
      g[x]=Math.round(clamp(y,330,SB.WH+30)*16)/16}
    s.x0.forEach((px,i)=>{if(g[Math.round(px)]>SB.WATER-60)s.x0[i]=i?WW-300:300});
    s.base=g;s.g=g.slice();s.craters=[];s.trees=[];for(let i=0;i<22;i++){const x=rnd(60,WW-60);if(s.x0.some(p=>Math.abs(p-x)<110))continue;s.trees.push({x,h:rnd(70,140),seed:ri(1,999)})}
    s.far=Array.from({length:9},(_,i)=>({x:i/8,h:rnd(.18,.34),w:rnd(.12,.22)}));s.stars=Array.from({length:60},()=>[GR(),GR()*.6,GR()*1.5+.4]);
    s.sm=s.x0.map((x,i)=>({x,y:s.gnd(x),hp:100,face:i?-1:1,vx:0,vy:0,air:false,fall0:0,hit:0,tx:null,dead:false}));
    s.ammo=[0,1].map(()=>SB.WEAP.map(w=>w.n));s.wi=[0,0];s.n=0;s.proj=[];s.parts=[];s.pops=[];s.acc=0;s.ph="aim";s.tray=false;s.over=false;s.aimD=null;s.pan=null;s.walk=0;s.free=false;s.ovw=false;s.msg="";s.msgT=0;s.recs={};s.live=null;s.waitT=0;
    s.cam={x:s.x0[0]+300,y:600,z:1};s.camT=Object.assign({},s.cam);s.beginTurn(true)},
  gnd(x){const g=this.g;x=Math.round(x);return x<0||x>SB.WW?SB.WH+60:g[x]},
  // a hole in the snow. Snow above a hole falls in, so the ground just gets lower.
  crater(cx,cy,r,rec){const s=this,g=s.g;if(rec){cx=Math.round(cx*10)/10;cy=Math.round(cy*10)/10}const x0=Math.max(0,Math.ceil(cx-r)),x1=Math.min(SB.WW,Math.floor(cx+r));
    for(let x=x0;x<=x1;x++){const dx=x-cx,q=r*r-dx*dx;if(q<=0)continue;const h=Math.sqrt(q),top=cy-h,bot=cy+h;if(g[x]>=bot)continue;g[x]=Math.round(Math.min(SB.WH+30,g[x]<top?g[x]+2*h:bot)*16)/16}
    if(rec)s.turnCr.push([cx,cy,r])},
  rebuild(){const s=this;s.g=s.base.slice();s.craters.forEach(([x,y,r])=>s.crater(x,y,r,false))},
  windFor(n){let h=(this.wseed^Math.imul(n+1,2654435761))>>>0;h^=h<<13;h>>>=0;h^=h>>>17;h^=h<<5;h>>>=0;return (h%21)-10},
  // ---------- whose turn ----------
  act(){return this.n%2},
  who(i){const s=this;if(s.mode==="on")return E.mp.seats[i]===E.mp.me?"You":(s.nm&&s.nm[i])||E.mp.name(E.mp.seats[i]);if(s.mode==="p1")return i?"Computer":"You";return i?"Green":"Red"},
  mine(){const s=this,a=s.act();if(s.over)return false;if(s.mode==="p2")return true;if(s.mode==="p1")return a===0;return a===s.seat},
  beginTurn(first){const s=this,a=s.act(),me=s.sm[a];s.wind=s.windFor(s.n);s.fuel=SB.FUEL;s.tleft=SB.TURN;s.ph="aim";s.proj=[];s.turnCr=[];s.aimD=null;s.walk=0;s.tray=false;s.free=false;s.live=null;s.liveT=0;
    s.msg=s.mode==="p2"?`${s.who(a)}’s turn`:s.mine()?"Your turn!":s.mode==="p1"?"Computer’s turn":`${s.who(a)}’s turn`;s.msgT=1.6;if(!first)sfx("ding");
    if(s.mode==="p1"&&a===1)s.aiT=1.2;s.camT={x:me.x+(s.sm[1-a].x>me.x?1:-1)*W*.2/s.cam.z,y:me.y-140,z:s.zn()}},
  zn(){return clamp(H/540,.48,1.35)},zo(){return Math.min(W/SB.WW,H/(SB.WH-260))},
  // ---------- throwing ----------
  fire(vx,vy){const s=this,a=s.act(),wi=s.wi[a],w=SB.WEAP[wi];if(s.ammo[a][wi]===0)return;if(s.ammo[a][wi]>0)s.ammo[a][wi]--;if(s.ammo[a][wi]===0)s.wi[a]=0;
    const rec={x:Math.round(s.sm[a].x*10)/10,w:wi,vx:Math.round(vx*1000)/1000,vy:Math.round(vy*1000)/1000};if(s.mode==="on")E.mpSend({["t"+s.n]:JSON.stringify(rec)});s.launch(rec)},
  skip(){const s=this,a=s.act(),rec={x:Math.round(s.sm[a].x*10)/10,skip:1};if(s.mode==="on")E.mpSend({["t"+s.n]:JSON.stringify(rec)});s.msg="Time’s up!";s.msgT=1.2;s.launch(rec)},
  launch(rec){const s=this,a=s.act(),m=s.sm[a];m.x=clamp(+rec.x,30,SB.WW-30);m.y=s.gnd(m.x);m.tx=null;s.ph="fly";s.acc=0;s.settleT=0;s.aimD=null;s.tray=false;s.walk=0;s.cratersBefore=s.craters.slice();s.turnCr=[];
    if(rec.skip){s.proj=[];return}const w=SB.WEAP[rec.w]||SB.WEAP[0],vx=+rec.vx,vy=+rec.vy;m.face=vx<0?-1:1;
    const hx=m.x+m.face*SB.SZ*.5,hy=m.y-SB.SZ*1.05,mk=(vx,vy,k)=>({x:hx,y:hy,vx,vy,w:k||w,t:0,dead:false,bounce:0,trail:[]});
    if(w.id==="tri"){const C=0.9922,S=0.1246;s.proj=[mk(vx,vy),mk(vx*C-vy*S,vy*C+vx*S),mk(vx*C+vy*S,vy*C-vx*S)]}else s.proj=[mk(vx,vy)];sfx("swish")},
  // one fixed physics step for a snowball (shared by the real throw and the computer's planning)
  step(p,wind){if(!p.w.nowind)p.vx+=wind*5*SB.DT;p.vy+=SB.G*SB.DT;p.x+=p.vx*SB.DT;p.y+=p.vy*SB.DT;p.t+=SB.DT},
  hitMan(p){const s=this;for(let i=0;i<2;i++){const m=s.sm[i];if(m.dead)continue;const dx=p.x-m.x,dy=p.y-(m.y-SB.SZ*.8),rr=SB.SZ*.55+p.w.r;if(dx*dx+dy*dy<rr*rr&&(p.t>.15||i!==s.act()))return i}return -1},
  updFly(){const s=this,wind=s.wind;
    for(const p of s.proj){if(p.dead)continue;s.step(p,wind);if((p.t*60|0)%2===0){p.trail.push([p.x,p.y]);if(p.trail.length>14)p.trail.shift()}
      if(p.x<-60||p.x>SB.WW+60||p.y>SB.WH+80||p.t>14){p.dead=true;continue}
      const hm=s.hitMan(p);if(hm>=0){s.boom(p,hm);continue}
      const gy=s.gnd(p.x);
      if(p.y>=gy){if(p.w.id==="roll"&&p.t<4&&p.bounce<6){// roll along the snow
          const dxg=s.gnd(p.x+4)-s.gnd(p.x-4),nl=Math.sqrt(dxg*dxg+64),nx=dxg/nl,ny=-8/nl,dot=p.vx*nx+p.vy*ny;p.y=gy-.5;
          if(dot<0){p.vx-=1.45*dot*nx;p.vy-=1.45*dot*ny}p.vx*=.985;p.vy*=.985;if(Math.abs(dot)>60){p.bounce++;sfx("tick")}
          if(p.vx*p.vx+p.vy*p.vy<900)s.boom(p,-1)}
        else s.boom(p,-1)}
      else if(p.w.id==="roll"&&p.t>4.5)s.boom(p,-1)}
    s.proj=s.proj.filter(p=>!p.dead)},
  boom(p,direct){const s=this,w=p.w;p.dead=true;s.crater(p.x,p.y,w.cr,true);s.lastBoom={x:p.x,y:p.y};
    const reach=w.cr*.9+34;for(let i=0;i<2;i++){const m=s.sm[i];if(m.dead)continue;const dx=m.x-p.x,dy=(m.y-SB.SZ*.8)-p.y,d=Math.sqrt(dx*dx+dy*dy);
      if(d<reach||direct===i){const dmg=Math.round(w.dmg*(direct===i?1.15:1-.6*d/reach));if(dmg<=0)continue;m.hp=Math.max(0,m.hp-dmg);m.hit=.6;s.pops.push({x:m.x,y:m.y-SB.SZ*2,t:0,s:"−"+dmg});
        const k=dmg*7,dir=dx===0?(p.vx>0?1:-1):(dx>0?1:-1);m.vx=dir*k*.6;m.vy=-k*.55;if(!m.air){m.air=true;m.fall0=m.y}sfx(i===s.act()&&s.mode!=="p2"?"bad":"thud")}}
    if(w.id==="gift"){[-320,-160,0,160,320].forEach(v=>s.proj.push({x:p.x,y:p.y-6,vx:v,vy:-430+Math.abs(v)*.4,w:{id:"mini",dmg:14,cr:26,r:6},t:0,dead:false,bounce:0,trail:[]}))}
    sfx(w.cr>60?"thud":"pop");E.shake(w.cr>60?8:4);
    const n=Math.min(34,10+w.cr*.4);for(let i=0;i<n;i++){const a=fr(0,Math.PI*2),v=fr(80,320);s.parts.push({x:p.x,y:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-160,t:0,life:fr(.5,1.1),r:fr(2,6)})}},
  // snowmen fly when hit, and fall if the snow under them is gone
  updMen(){const s=this;for(let i=0;i<2;i++){const m=s.sm[i];if(m.dead)continue;
      if(!m.air&&s.gnd(m.x)>m.y+1.5){m.air=true;m.fall0=m.y;m.vx=0;m.vy=0}
      if(!m.air)continue;m.vy+=SB.G*SB.DT;m.x+=m.vx*SB.DT;m.y+=m.vy*SB.DT;if(m.x<20){m.x=20;m.vx=Math.abs(m.vx)*.3}if(m.x>SB.WW-20){m.x=SB.WW-20;m.vx=-Math.abs(m.vx)*.3}
      if(m.y>SB.WATER+10){m.hp=0;m.dead=true;m.air=false;m.y=SB.WATER+12;s.pops.push({x:m.x,y:SB.WATER-60,t:0,s:"Splash! 🌊"});sfx("bad");continue}
      const gy=s.gnd(m.x);if(m.y>=gy&&m.vy>=0){m.y=gy;const f=m.y-m.fall0;if(f>170){const d=Math.round((f-170)/7);m.hp=Math.max(0,m.hp-d);s.pops.push({x:m.x,y:m.y-SB.SZ*2,t:0,s:"−"+d});m.hit=.5;sfx("thud")}m.air=false;m.vx=m.vy=0}}},
  settled(){return !this.proj.length&&this.sm.every(m=>!m.air)},
  outcome(){const s=this;return {c:s.turnCr,hp:s.sm.map(m=>m.hp),x:s.sm.map(m=>Math.round(m.x*10)/10),y:s.sm.map(m=>Math.round(m.y*10)/10),d:s.sm.map(m=>m.dead?1:0)}},
  applyOut(o){const s=this;s.craters=s.cratersBefore.concat(o.c||[]);s.rebuild();s.sm.forEach((m,i)=>{m.hp=+o.hp[i];m.x=+o.x[i];m.y=+o.y[i];m.dead=!!(o.d&&o.d[i]);m.air=false;m.vx=m.vy=0})},
  endTurn(){const s=this,a=s.act();s.craters=s.cratersBefore.concat(s.turnCr);
    if(s.mode==="on"){if(a===s.seat){E.mpSend({["o"+s.n]:JSON.stringify(s.outcome())})}else{const o=s.recs["o"+s.n];if(!o){s.ph="wait";s.waitT=0;return}s.applyOut(o)}}
    s.afterTurn()},
  afterTurn(){const s=this,ko=s.sm.map(m=>m.hp<=0||m.dead);if(ko[0]||ko[1]){s.finish(ko);return}s.n++;s.beginTurn()},
  finish(ko){const s=this;s.over=true;s.ph="over";const win=ko[0]&&ko[1]?-1:ko[0]?1:0,res=`${s.who(0)} ${s.sm[0].hp} ❤ · ${s.who(1)} ${s.sm[1].hp} ❤`;
    if(win>=0){const m=s.sm[1-win];m.hit=1}
    s.nextT=setTimeout(()=>{if(cur!==s||E.state!=="play")return;
      if(s.mode==="on"){E.won=win>=0&&win===s.seat;E.over(win<0?"It’s a draw! 🤝":E.won?"You win! 🎉":`${esc(s.who(win))} wins!`,res);return}
      if(s.mode==="p2"){E.hideScore=true;E.over(win<0?"It’s a draw! 🤝":win?"Green wins! 🟢":"Red wins! 🔴",res);return}
      if(win===0){E.add(1);s.lvl++;sfx("win");E.confetti();s.msg=`You won! Next: computer level ${s.lvl+1}`;s.msgT=2.6;s.nextT=setTimeout(()=>{if(cur===s&&E.state==="play"){const k=s.msg;s.newMatch();s.msg="New valley! "+k.replace("You won! ","");s.msgT=2.2}},2200)}
      else E.over(win<0?"It’s a draw! 🤝":"The computer won ☃️",E.score?`You won ${E.score} in a row first!`:"Try again!")},900)},
  // ---------- the computer ----------
  trace(x,y,vx,vy,w){const s=this,p={x,y,vx,vy,w,t:0};for(let i=0;i<1400;i++){s.step(p,s.wind);if(p.x<-60||p.x>SB.WW+60||p.y>SB.WH+60)return null;if(p.t>.15){const m=s.sm[0],dx=p.x-m.x,dy=p.y-(m.y-SB.SZ*.8);if(dx*dx+dy*dy<(SB.SZ*.55+w.r)**2)return {x:p.x,y:p.y}}if(p.y>=s.gnd(p.x))return {x:p.x,y:p.y}}return null},
  aiFire(){const s=this,me=s.sm[1],them=s.sm[0],am=s.ammo[1],ok=i=>am[i]!==0;let wi=0;const r=Math.random();
    if(ok(4)&&r<.15)wi=4;else if(ok(1)&&r<.4)wi=1;else if(ok(2)&&r<.55)wi=2;else if(ok(3)&&r<.68)wi=3;s.wi[1]=wi;const w=SB.WEAP[wi],sp=SB.SPEED*(w.spd||1),dir=them.x<me.x?-1:1,hx=me.x+dir*SB.SZ*.5,hy=me.y-SB.SZ*1.05,tx=them.x,ty=them.y-SB.SZ*.8;
    let best=null,bd=1e9;for(let a=.18;a<1.42;a+=.035)for(let pw=.25;pw<=1.001;pw+=.025){const q=s.trace(hx,hy,dir*Math.cos(a)*sp*pw,-Math.sin(a)*sp*pw,w);if(!q)continue;const d=Math.hypot(q.x-tx,q.y-ty);if(d<bd){bd=d;best=[a,pw]}}
    if(!best)best=[.8,.7];const L=s.lvl,ea=(Math.random()-.5)*2*.11/(1+L*.8),ep=(Math.random()-.5)*2*.07/(1+L*.8),a=best[0]+ea,pw=clamp(best[1]+ep,.2,1);
    me.face=dir;s.fire(dir*Math.cos(a)*sp*pw,-Math.sin(a)*sp*pw)},
  // ---------- each frame ----------
  update(dt){const s=this;s.t+=dt;if(s.msgT>0)s.msgT-=dt;s.sm.forEach(m=>{if(m.hit>0)m.hit-=dt});
    if(s.mode==="on"&&s.seat>=0&&!s.over){s.goneT=(s.goneT||0)+dt;if(s.goneT>1){s.goneT=0;if(s.oppGone()){s.over=true;E.won=true;E.over(`${esc(s.who(1-s.seat))} left the game`,"You win!");return}}}
    s.parts.forEach(p=>{p.t+=dt;p.vy+=SB.G*.8*dt;p.x+=p.vx*dt;p.y+=p.vy*dt});s.parts=s.parts.filter(p=>p.t<p.life);s.pops.forEach(p=>p.t+=dt);s.pops=s.pops.filter(p=>p.t<1.4);
    const a=s.act(),me=s.sm[a];
    if(s.ph==="aim"){
      if(s.mine()){ // walking
        if(s.walk&&s.fuel>0){const sp=95*dt,nx=clamp(me.x+s.walk*sp,30,SB.WW-30),rise=s.gnd(me.x)-s.gnd(nx);me.face=s.walk;if(rise<sp*1.6&&s.gnd(nx)<SB.WATER-4){s.fuel-=Math.abs(nx-me.x);me.x=nx;me.y=s.gnd(nx)}}
        if(s.mode==="on"){s.tleft-=dt;if(s.tleft<=0){s.skip();return}s.liveT-=dt;if(s.liveT<=0){s.liveT=.1;const d=s.aimD?s.aimOf(s.aimD):null;E.live({k:9,n:s.n,x:Math.round(me.x),f:me.face,a:d?Math.round(d.a*100)/100:null,p:d?Math.round(d.p*100)/100:0,w:s.wi[a]})}}}
      else if(s.mode==="p1"&&a===1){s.aiT-=dt;if(s.aiT<=0)s.aiFire()}
      else if(s.mode==="on"){s.tleft-=dt;const L=s.live;if(L&&L.x!=null){me.tx=L.x;me.face=L.f||me.face}
        if(me.tx!=null){const d=me.tx-me.x,st=140*dt;me.x+=Math.abs(d)<st?d:Math.sign(d)*st;me.y=s.gnd(me.x)}
        const r=s.recs["t"+s.n];if(r){me.tx=+r.x;if(Math.abs(me.x-r.x)<3)s.launch(r)}
        else if(s.tleft<-20&&s.oppGone()){s.over=true;E.won=true;E.over(`${esc(s.who(a))} left the game`,"You win!");return}}}
    if(s.ph==="fly"||s.ph==="settle"){s.acc+=dt;let n=0;while(s.acc>=SB.DT&&n<40){s.acc-=SB.DT;n++;if(s.proj.length)s.updFly();s.updMen()}
      if(s.ph==="fly"&&!s.proj.length)s.ph="settle";if(s.ph==="settle"){s.settleT+=dt;if(s.settled()&&s.settleT>.8)s.endTurn()}}
    if(s.ph==="wait"){s.waitT+=dt;const o=s.recs["o"+s.n];if(o){s.applyOut(o);s.ph="settle2";s.afterTurn()}else if(s.waitT>8){s.afterTurn()}}
    s.camera(dt)},
  oppGone(){const room=MP&&MP.room,id=E.mp&&E.mp.seats[1-Math.max(0,this.seat)];return !!room&&(!room.p||!room.p[id]||!fresh(room.p[id]))},
  onRoom(room){const s=this;if(s.mode!=="on")return;for(const k in room){if(/^[to]\d+$/.test(k)&&!s.recs[k])try{s.recs[k]=JSON.parse(room[k])}catch(e){}}},
  onLive(from,d){const s=this;if(s.mode!=="on"||!d||d.k!==9||d.n!==s.n||s.mine())return;if(from!==E.mp.seats[s.act()])return;s.live=d;if(d.w!=null)s.wi[s.act()]=d.w},
  // ---------- camera ----------
  camera(dt){const s=this,c=s.cam,a=s.act(),me=s.sm[a];let T=s.camT;
    if(s.ph==="fly"&&s.proj.length){const p=s.proj[0],gy=Math.min(SB.WATER,s.gnd(p.x)),top=Math.min(p.y,gy)-110,bot=gy+70,z=clamp(Math.min(s.zn(),H/(bot-top)),s.zo(),s.zn());T={x:p.x,y:(top+bot)/2,z}}
    else if((s.ph==="settle"||s.ph==="wait")&&s.lastBoom)T={x:s.lastBoom.x,y:s.lastBoom.y-100,z:s.zn()};
    else if(s.ph==="aim"&&!s.free)T={x:me.x+(s.sm[1-a].x>me.x?1:-1)*W*.18/c.z,y:me.y-150,z:s.zn()};
    if(s.ovw)T={x:SB.WW/2,y:SB.WH-H/2/s.zo()-10,z:s.zo()};
    if(!s.pan){const k=Math.min(1,dt*(s.ph==="fly"?5:3));c.x+=(T.x-c.x)*k;c.y+=(T.y-c.y)*k;c.z+=(T.z-c.z)*Math.min(1,dt*4)}s.clampCam()},
  clampCam(){const s=this,c=s.cam,hw=W/2/c.z,hh=H/2/c.z;c.x=SB.WW<hw*2?SB.WW/2:clamp(c.x,hw,SB.WW-hw);c.y=clamp(c.y,hh-420,SB.WH+30-hh)},
  sx(x){const c=this.cam;return (x-c.x)*c.z+W/2},sy(y){const c=this.cam;return (y-c.y)*c.z+H/2},
  // ---------- touch ----------
  ui(){const s=this,S=E.safe||{l:0,r:0,t:0,b:0},bw=54,bh=48,y=H-S.b-bh-10,mmW=Math.min(240,W*.3),pw=Math.min(170,W*.22),wy=y-62;
    return {walkL:[S.l+10,y,bw,bh],walkR:[S.l+14+bw,y,bw,bh],weap:[W-S.r-140,y,130,bh],map:[W/2-mmW/2,S.t+30,mmW,34],hpL:[S.l+104,S.t+8,pw,40],hpR:[W-S.r-8-pw,S.t+8,pw,40],
      tray:SB.WEAP.map((w,i)=>[W-S.r-10-(SB.WEAP.length-i)*58,wy,54,54])}},
  inR(r,x,y){return x>=r[0]&&x<=r[0]+r[2]&&y>=r[1]&&y<=r[1]+r[3]},
  aimOf(d){const s=this,dx=d.x0-d.x,dy=d.y0-d.y,len=Math.hypot(dx,dy),p=Math.min(1,len/(Math.min(W,H)*.42));return {a:Math.atan2(-dy,dx),p,dx:dx/(len||1),dy:dy/(len||1),len}},
  press(x,y){const s=this,u=s.ui(),a=s.act(),me=s.sm[a];if(s.inR(u.map,x,y)){s.ovw=!s.ovw;s.free=false;sfx("tick");return}
    if(s.mine()&&s.ph==="aim"){
      if(s.tray){for(let i=0;i<u.tray.length;i++)if(s.inR(u.tray[i],x,y)){if(s.ammo[a][i]!==0){s.wi[a]=i;sfx("pop")}else sfx("bad");s.tray=false;return}}
      if(s.inR(u.weap,x,y)){s.tray=!s.tray;sfx("tick");return}
      if(s.inR(u.walkL,x,y)){s.walk=-1;return}if(s.inR(u.walkR,x,y)){s.walk=1;return}s.tray=false;
      const X=s.sx(me.x),Y=s.sy(me.y-SB.SZ*.8);if(!s.ovw&&Math.hypot(x-X,y-Y)<Math.max(70,SB.SZ*1.6*s.cam.z)){s.aimD={x0:x,y0:y,x,y};return}}
    s.pan={x,y,cx:s.cam.x,cy:s.cam.y};s.free=true},
  drag(x,y,down){const s=this;if(down)return;if(s.aimD){s.aimD.x=x;s.aimD.y=y;const d=s.aimOf(s.aimD);if(d.len>10)s.sm[s.act()].face=d.dx<0?-1:1}
    else if(s.pan){s.ovw=false;s.cam.x=s.pan.cx+(s.pan.x-x)/s.cam.z;s.cam.y=s.pan.cy+(s.pan.y-y)/s.cam.z;s.clampCam()}},
  release(){const s=this;s.walk=0;if(s.aimD){const d=s.aimOf(s.aimD);s.aimD=null;if(d.p>.08&&s.mine()&&s.ph==="aim"){const a=s.act(),w=SB.WEAP[s.wi[a]],sp=SB.SPEED*(w.spd||1)*d.p;s.ovw=false;s.fire(d.dx*sp,d.dy*sp)}}s.pan=null;return true},
  key(k){const s=this;if(!s.mine()||s.ph!=="aim")return;if(k==="left"||k==="right"){s.walk=k==="left"?-1:1;clearTimeout(s.kT);s.kT=setTimeout(()=>s.walk=0,160)}},
  resize(){this.clampCam()},
  // ---------- drawing ----------
  draw(c){const s=this,z=s.cam.z,dark=P.dark;
    const sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,dark?"#0a1a33":"#7fb8e6");sky.addColorStop(1,dark?"#2a4a72":"#e6f2fb");c.fillStyle=sky;c.fillRect(0,0,W,H);
    if(dark){c.fillStyle="#fff";s.stars.forEach(([x,y,r])=>{c.globalAlpha=.5+.5*Math.sin(s.t*2+x*40);c.beginPath();c.arc(x*W,y*H,r,0,7);c.fill()});c.globalAlpha=1;c.fillStyle="#f4f1d0";c.beginPath();c.arc(W*.82,H*.18,18,0,7);c.fill()}
    else{c.fillStyle="rgba(255,244,200,.9)";c.beginPath();c.arc(W*.82,H*.16,20,0,7);c.fill()}
    // far mountains (slow parallax)
    const px=(s.cam.x/SB.WW-.5)*W*.25;[[.35,dark?"#2b4466":"#b9d2e8",.12],[.5,dark?"#36557d":"#cfe1f0",.22]].forEach(([k,col,yy])=>{c.fillStyle=col;c.beginPath();c.moveTo(0,H);
      s.far.forEach(m=>{const mx=((m.x*1.6*W-px*k*4)%(W*1.6)+W*1.6)%(W*1.6)-W*.3,my=H*(.38+yy)-m.h*H*.9;c.moveTo(mx-m.w*W,H);c.lineTo(mx,my);c.lineTo(mx+m.w*W,H)});c.fill()});
    // the icy lake
    const wy=s.sy(SB.WATER);if(wy<H){const lg=c.createLinearGradient(0,wy,0,H);lg.addColorStop(0,dark?"#4f86b8":"#8fc5ea");lg.addColorStop(1,dark?"#1f3b57":"#4f86b8");c.fillStyle=lg;c.fillRect(0,wy,W,H-wy);
      c.strokeStyle="rgba(255,255,255,.55)";c.lineWidth=2;c.beginPath();for(let x=0;x<=W;x+=8){const yy=wy+Math.sin(x*.05+s.t*2)*2;x?c.lineTo(x,yy):c.moveTo(x,yy)}c.stroke()}
    // snow
    const x0=Math.max(0,Math.floor(s.cam.x-W/2/z)-4),x1=Math.min(SB.WW,Math.ceil(s.cam.x+W/2/z)+4),st=Math.max(1,Math.round(2/z));
    const sg=c.createLinearGradient(0,s.sy(400),0,s.sy(SB.WH));sg.addColorStop(0,dark?"#e8f0f7":"#ffffff");sg.addColorStop(1,dark?"#9bb3c9":"#c9dceb");c.fillStyle=sg;c.beginPath();c.moveTo(s.sx(x0),H+5);
    for(let x=x0;x<=x1;x+=st)c.lineTo(s.sx(x),s.sy(s.g[x]));c.lineTo(s.sx(x1),H+5);c.closePath();c.fill();
    c.strokeStyle=dark?"#ffffff":"#b7cfe2";c.lineWidth=Math.max(1.5,3*z);c.beginPath();for(let x=x0;x<=x1;x+=st){const X=s.sx(x),Y=s.sy(s.g[x]);x===x0?c.moveTo(X,Y):c.lineTo(X,Y)}c.stroke();
    // trees
    s.trees.forEach(t=>{const gy=s.gnd(t.x);if(gy>SB.WATER-8)return;const X=s.sx(t.x);if(X<-80||X>W+80)return;pine(c,X,s.sy(gy)+2,t.h*.55*z,t.h*z,true,t.seed)});
    // snowmen
    s.sm.forEach((m,i)=>{const X=s.sx(m.x),Y=s.sy(m.y);if(X<-60||X>W+60)return;if(m.dead){c.save();c.globalAlpha=.55}snowman(c,X,Y,SB.SZ*z,SB.COL[i],m.face,s.t+i,m.hit);if(m.dead)c.restore();
      const bw=46*z+10,by=Y-SB.SZ*z*1.95-10;c.fillStyle="rgba(20,30,45,.55)";rr(c,X-bw/2,by,bw,7,3.5);c.fill();c.fillStyle=m.hp>50?"#4fd18b":m.hp>25?"#f0c24b":"#e2574c";rr(c,X-bw/2,by,Math.max(0,bw*m.hp/100),7,3.5);c.fill();
      txtO(c,s.who(i),X,by-9,11,"#fff","rgba(0,0,0,.45)",800)});
    // aiming
    const a=s.act(),me=s.sm[a];
    if(s.aimD&&s.mine()){const d=s.aimOf(s.aimD),w=SB.WEAP[s.wi[a]],sp=SB.SPEED*(w.spd||1)*d.p,p={x:me.x+me.face*SB.SZ*.5,y:me.y-SB.SZ*1.05,vx:d.dx*sp,vy:d.dy*sp,w:{nowind:true},t:0};
      c.fillStyle="rgba(255,255,255,.95)";c.strokeStyle="rgba(30,50,70,.5)";c.lineWidth=1;for(let i=1;i<=60;i++){s.step(p,0);if(i%6===0){const r=Math.max(1.5,3.2*z*(1-i/90));c.beginPath();c.arc(s.sx(p.x),s.sy(p.y),r,0,7);c.fill();c.stroke()}}
      const X=s.sx(me.x),Y=s.sy(me.y)+14;c.fillStyle="rgba(20,30,45,.6)";rr(c,X-30,Y-5,60,8,4);c.fill();c.fillStyle=d.p>.85?"#e2574c":d.p>.5?"#f0c24b":"#4fd18b";rr(c,X-30,Y-5,60*d.p,8,4);c.fill()}
    else if(s.live&&s.live.a!=null&&s.ph==="aim"&&!s.mine()){const L=s.live,X=s.sx(me.x+me.face*SB.SZ*.5),Y=s.sy(me.y-SB.SZ*1.05),len=30+70*L.p;c.strokeStyle="rgba(255,255,255,.85)";c.lineWidth=3;c.setLineDash([6,5]);c.beginPath();c.moveTo(X,Y);c.lineTo(X+Math.cos(L.a)*len,Y-Math.sin(L.a)*len);c.stroke();c.setLineDash([])}
    // snowballs
    s.proj.forEach(p=>{const X=s.sx(p.x),Y=s.sy(p.y),r=Math.max(3,p.w.r*z);c.fillStyle="rgba(255,255,255,.5)";p.trail.forEach(([tx,ty],i)=>{c.beginPath();c.arc(s.sx(tx),s.sy(ty),r*.45*i/p.trail.length,0,7);c.fill()});
      if(p.w.id==="gift")emo(c,"🎁",X,Y,r*2.4,false,p.t*6);
      else if(p.w.id==="ice"){c.save();c.translate(X,Y);c.rotate(Math.atan2(p.vy,p.vx));c.fillStyle="#bfe6ff";c.strokeStyle="#5ea7e6";c.lineWidth=1.5;c.beginPath();c.moveTo(r*2.6,0);c.lineTo(-r*1.6,-r*.8);c.lineTo(-r*1.6,r*.8);c.closePath();c.fill();c.stroke();c.restore()}
      else{c.fillStyle="#fff";c.strokeStyle="#9fb3c4";c.lineWidth=1.5;c.beginPath();c.arc(X,Y,r,0,7);c.fill();c.stroke();if(p.w.id==="roll"){c.strokeStyle="#5ea7e6";c.beginPath();c.arc(X,Y,r*.6,p.t*12,p.t*12+2);c.stroke()}}});
    c.fillStyle=dark?"#e8f0f7":"#fff";s.parts.forEach(p=>{c.globalAlpha=1-p.t/p.life;c.beginPath();c.arc(s.sx(p.x),s.sy(p.y),p.r*Math.max(.6,z),0,7);c.fill()});c.globalAlpha=1;
    s.pops.forEach(p=>txtO(c,p.s,s.sx(p.x),s.sy(p.y)-p.t*40,16,p.s[0]==="−"?"#ff6b5e":"#fff","rgba(0,0,0,.5)",900));
    s.drawUI(c)},
  drawUI(c){const s=this,u=s.ui(),a=s.act(),S=E.safe||{l:0,r:0,t:0,b:0};
    // health panels
    [u.hpL,u.hpR].forEach((r,i)=>{const m=s.sm[i],on=a===i&&!s.over;c.fillStyle="rgba(20,30,45,.62)";rr(c,r[0],r[1],r[2],r[3],10);c.fill();if(on){c.strokeStyle="#ffd54a";c.lineWidth=2;rr(c,r[0]+1,r[1]+1,r[2]-2,r[3]-2,9);c.stroke()}
      c.fillStyle=SB.COL[i];c.beginPath();c.arc(r[0]+13,r[1]+13,5,0,7);c.fill();txt(c,(on?"▶ ":"")+s.who(i),r[0]+23,r[1]+13,12,"#fff",800,"left");txt(c,String(m.hp),r[0]+r[2]-9,r[1]+13,12,"#fff",800,"right");
      c.fillStyle="rgba(255,255,255,.2)";rr(c,r[0]+8,r[1]+26,r[2]-16,7,3.5);c.fill();c.fillStyle=m.hp>50?"#4fd18b":m.hp>25?"#f0c24b":"#e2574c";rr(c,r[0]+8,r[1]+26,(r[2]-16)*m.hp/100,7,3.5);c.fill()});
    // wind
    const wx=W/2,wyy=S.t+16,wv=s.wind;c.fillStyle="rgba(20,30,45,.6)";rr(c,wx-62,wyy-11,124,22,11);c.fill();txt(c,"🚩 Wind",wx-28,wyy+1,11,"#fff",800);
    c.strokeStyle=wv?"#9fd3ff":"rgba(255,255,255,.4)";c.lineWidth=3;c.lineCap="round";const L=Math.abs(wv)*2.6,ax=wx+24;c.beginPath();c.moveTo(ax-L*Math.sign(wv||1),wyy);c.lineTo(ax+L*Math.sign(wv||1),wyy);c.stroke();
    if(wv){c.fillStyle="#9fd3ff";c.beginPath();const tip=ax+L*Math.sign(wv);c.moveTo(tip+5*Math.sign(wv),wyy);c.lineTo(tip-3*Math.sign(wv),wyy-5);c.lineTo(tip-3*Math.sign(wv),wyy+5);c.fill()}else txt(c,"calm",ax,wyy+1,10,"#fff",700);
    // little map of the whole valley
    const mr=u.map,k=mr[2]/SB.WW,kh=mr[3]/(SB.WH-300);c.fillStyle="rgba(20,30,45,.55)";rr(c,mr[0],mr[1],mr[2],mr[3],8);c.fill();c.save();rr(c,mr[0],mr[1],mr[2],mr[3],8);c.clip();
    c.fillStyle="#e8f2fa";c.beginPath();c.moveTo(mr[0],mr[1]+mr[3]);for(let x=0;x<=SB.WW;x+=40)c.lineTo(mr[0]+x*k,mr[1]+(s.g[x]-300)*kh);c.lineTo(mr[0]+mr[2],mr[1]+mr[3]);c.fill();
    c.fillStyle="#5ea7e6";c.fillRect(mr[0],mr[1]+(SB.WATER-300)*kh,mr[2],mr[3]);
    s.sm.forEach((m,i)=>{c.fillStyle=SB.COL[i];c.beginPath();c.arc(mr[0]+m.x*k,mr[1]+(m.y-300)*kh-3,3.5,0,7);c.fill()});s.proj.forEach(p=>{c.fillStyle="#fff";c.beginPath();c.arc(mr[0]+p.x*k,mr[1]+(p.y-300)*kh,2,0,7);c.fill()});
    const vw=W/s.cam.z*k;c.strokeStyle="rgba(255,255,255,.8)";c.lineWidth=1;c.strokeRect(mr[0]+(s.cam.x*k-vw/2),mr[1]+1,vw,mr[3]-2);c.restore();
    txt(c,s.ovw?"tap to zoom in":"tap: whole valley",W/2,mr[1]+mr[3]+8,9,"rgba(255,255,255,.85)",700);
    // turn timer (online)
    if(s.mode==="on"&&s.ph==="aim"&&s.tleft<15&&s.tleft>0)txtO(c,`⏱ ${Math.ceil(s.tleft)}`,W/2,mr[1]+mr[3]+26,16,s.tleft<6?"#ff6b5e":"#fff","rgba(0,0,0,.5)",900);
    // controls for the player whose turn it is
    if(s.mine()&&s.ph==="aim"){const btn=(r,t,on)=>{c.fillStyle=on?"rgba(255,213,74,.9)":"rgba(20,30,45,.62)";rr(c,r[0],r[1],r[2],r[3],12);c.fill();txt(c,t,r[0]+r[2]/2,r[1]+r[3]/2+1,18,on?"#2a1d14":"#fff",900)};
      btn(u.walkL,"◀",s.walk<0);btn(u.walkR,"▶",s.walk>0);c.fillStyle="rgba(255,255,255,.25)";rr(c,u.walkL[0],u.walkL[1]-12,u.walkR[0]+u.walkR[2]-u.walkL[0],6,3);c.fill();
      c.fillStyle="#9fd3ff";rr(c,u.walkL[0],u.walkL[1]-12,(u.walkR[0]+u.walkR[2]-u.walkL[0])*s.fuel/SB.FUEL,6,3);c.fill();txt(c,"👣",u.walkL[0]+4,u.walkL[1]-22,11,"#fff",700,"left");
      const wi=s.wi[a],w=SB.WEAP[wi],n=s.ammo[a][wi],r=u.weap;c.fillStyle=s.tray?"rgba(255,213,74,.95)":"rgba(20,30,45,.62)";rr(c,r[0],r[1],r[2],r[3],12);c.fill();emo(c,w.ic,r[0]+24,r[1]+r[3]/2,24);
      txt(c,w.name,r[0]+44,r[1]+17,11,s.tray?"#2a1d14":"#fff",800,"left");txt(c,n<0?"∞":`×${n}`,r[0]+44,r[1]+33,12,s.tray?"#2a1d14":"#ffd54a",900,"left");
      if(s.tray){u.tray.forEach((t,i)=>{const q=s.ammo[a][i],ww=SB.WEAP[i];c.fillStyle=i===wi?"rgba(255,213,74,.95)":q===0?"rgba(20,30,45,.35)":"rgba(20,30,45,.75)";rr(c,t[0],t[1],t[2],t[3],12);c.fill();c.globalAlpha=q===0?.35:1;emo(c,ww.ic,t[0]+t[2]/2,t[1]+22,24);txt(c,q<0?"∞":String(q),t[0]+t[2]/2,t[1]+44,11,i===wi?"#2a1d14":"#fff",900);c.globalAlpha=1});
        txtO(c,w.hint,W-S.r-10-SB.WEAP.length*29,u.tray[0][1]-12,12,"#fff","rgba(0,0,0,.5)",800)}
      if(!s.aimD&&s.msgT<=0)txtO(c,"Drag back from your snowman to throw",W/2,H-S.b-22,13,"#fff","rgba(0,0,0,.45)",800)}
    else if(s.ph==="aim"&&!s.over){txtO(c,s.mode==="p1"?"The computer is aiming…":`${s.who(a)} is aiming…`,W/2,H-S.b-22,13,"#fff","rgba(0,0,0,.45)",800)}
    if(s.mode==="p1")txtO(c,`🏆 ${E.score} in a row · computer level ${s.lvl+1}`,u.hpL[0]+4,u.hpL[1]+u.hpL[3]+12,11,"#fff","rgba(0,0,0,.4)",800,"left");
    if(s.msgT>0)txtO(c,s.msg,W/2,H*.42,Math.min(30,W/22),"#fff","rgba(0,0,0,.5)",900)}};

const GAMES=[RUN,ELF,JUMP,CHIM,SKI,SLICE,FLY,CATCH,POP,CHASE,SNAKE,BRICK,TWO,DROP,STACK,SWEEP,WORD,QUIZ,SIMON,FIND,MEM,HOCK,FOUR,SNOW,PIN,SPY];
window.TripGames={open(){palette();if(!dlg)build();if(!dlg.open)dlg.showModal();list()},close,GAMES,E,play};
})();
