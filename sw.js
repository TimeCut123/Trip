// Trip Map offline support
const V="trip-v146", CORE=["index.html","manifest.webmanifest","icon-192.png","icon-512.png"];
const TILES="trip-tiles2", MAXT=9000;let puts=0;
// Big files that hardly ever change stay on the phone between updates. The code after each name is its fingerprint: it's only downloaded again when that changes
const KEEP="trip-keep", BIG={"map-data.json":"5f5d2a4817b0a50d","libs.js":"e143e97439e84292","games.js":"ed0901af8652386e","fonts.css":"7cab7181fefbd2ea"}, MUST=["map-data.json","libs.js"];
const TYPE={json:"application/json",js:"text/javascript",css:"text/css"};
const mark=async b=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",b))].slice(0,8).map(x=>x.toString(16).padStart(2,"0")).join("");
async function keepBig(){const c=await caches.open(KEEP),old=(await caches.keys()).filter(k=>/^trip-v\d+$/.test(k)&&k!==V);
  await Promise.all(Object.keys(BIG).map(async f=>{const save=b=>c.put(f,new Response(b,{headers:{"Content-Type":TYPE[f.split(".").pop()]}}));
    for(const n of [KEEP,...old]){const r=await (await caches.open(n)).match(f);if(r){const b=await r.arrayBuffer();if(await mark(b)===BIG[f]){if(n!==KEEP)await save(b);return}}}
    try{const r=await fetch(new Request(f,{cache:"reload"}));if(!r.ok)throw 0;await save(await r.arrayBuffer())}
    catch(x){if(MUST.includes(f)&&!(await c.match(f)))throw x}}))}
self.addEventListener("install",e=>{e.waitUntil(Promise.all([caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:"reload"})))),keepBig()]).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.open("trip-x").then(c=>c.keys().then(k=>Promise.all(k.filter(r=>r.url.endsWith("santa-video.mp4")).map(r=>c.delete(r))))).catch(()=>0).then(()=>caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==TILES&&k!==KEEP&&k!=="trip-x").map(k=>caches.delete(k)))).then(()=>self.clients.claim())))});
async function trim(){const c=await caches.open(TILES),k=await c.keys();if(k.length>MAXT)for(const r of k.slice(0,k.length-MAXT))await c.delete(r)}
// tile address -> [zoom, x, y]
function tileOf(url){let m=url.match(/\/tile\/(\d+)\/(\d+)\/(\d+)/);if(m)return [+m[1],+m[3],+m[2]];m=url.match(/\/(\d+)\/(\d+)\/(\d+)\.png/);return m?[+m[1],+m[2],+m[3]]:null}
// remove saved street-map tiles for places the trip has already left (the app sends the boxes of the places still to come)
async function prune(boxes){const c=await caches.open(TILES),ks=await c.keys();let n=0;
  for(const r of ks){const t=tileOf(r.url);if(!t||t[0]<9)continue;const [z,x,y]=t,N=2**z,w=x/N*360-180,e=(x+1)/N*360-180,lat=v=>Math.atan(Math.sinh(Math.PI*(1-2*v/N)))*180/Math.PI,nn=lat(y),s=lat(y+1);
    if(!boxes.some(b=>e>=b[0]&&w<=b[2]&&nn>=b[1]&&s<=b[3])){await c.delete(r);n++}}
  return n}
self.addEventListener("message",e=>{const d=e.data||{};if(d.type==="prune"&&Array.isArray(d.boxes)&&d.boxes.length)e.waitUntil(prune(d.boxes).catch(()=>0))});
// the take-off video: kept for offline. Phones ask for it in pieces, so hand back just the piece they want
async function video(r){const c=await caches.open("trip-x"),k=r.url.split("?")[0],hit=await c.match(k),g=r.headers.get("range");
  if(!hit){const res=await fetch(r);if(!g&&res.status===200)c.put(k,res.clone()).catch(()=>0);return res}
  if(!g)return hit;const b=await hit.blob(),n=b.size,m=/bytes=(\d*)-(\d*)/.exec(g)||[];let s=m[1]?+m[1]:m[2]?Math.max(0,n-m[2]):0,t=m[1]&&m[2]?Math.min(+m[2],n-1):n-1;
  if(s>=n)return new Response("",{status:416,headers:{"Content-Range":"bytes */"+n}});
  return new Response(b.slice(s,t+1),{status:206,headers:{"Content-Type":"video/mp4","Accept-Ranges":"bytes","Content-Range":`bytes ${s}-${t}/${n}`,"Content-Length":String(t-s+1)}})}
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=="GET")return;
  if(u.origin===location.origin){
    if(u.search.includes("fresh="))return;   // version checks always go to the website
    if(u.pathname.endsWith(".mp4")){e.respondWith(video(r));return}
    const big=u.pathname.split("/").pop();
    if(BIG[big]){e.respondWith(caches.open(KEEP).then(async c=>{const hit=await c.match(big);if(hit)return hit;const res=await fetch(r);if(res.ok)c.put(big,res.clone());return res}));return}
    // app files: use the saved copy straight away and don't download it again. A new version arrives with a new sw.js.
    e.respondWith(caches.open(V).then(async c=>{const hit=r.mode==="navigate"?(await c.match("index.html")||await c.match("./")):await c.match(r,{ignoreSearch:true});if(hit)return hit;
      try{const res=await fetch(r);if(res.ok&&r.mode!=="navigate")c.put(r,res.clone());return res}catch(err){return (await c.match("index.html"))||Response.error()}}));return}
  if(/arcgisonline\.com|tile\.openstreetmap\.org/.test(u.host)){
    // map tiles: saved copy first, otherwise download and keep
    e.respondWith(caches.open(TILES).then(async c=>{const hit=await c.match(r.url);if(hit)return hit;
      try{let res;try{res=await fetch(r.url,{mode:"cors"})}catch(x){res=await fetch(r)}
        if(res.ok){c.put(r.url,res.clone());if(++puts%500===0)trim()}return res}catch(err){return new Response("",{status:504})}}));return}
  if(/fonts\.(googleapis|gstatic)\.com/.test(u.host)){
    e.respondWith(caches.open("trip-x").then(async c=>{const hit=await c.match(r);if(hit)return hit;const res=await fetch(r);c.put(r,res.clone());return res}));return}
  if(u.host==="api.open-meteo.com"||u.host==="archive-api.open-meteo.com"||u.host==="open.er-api.com"){
    e.respondWith(fetch(r).then(res=>{const cl=res.clone();caches.open("trip-x").then(c=>c.put(r,cl));return res}).catch(()=>caches.match(r)));return}
});
// northern lights alerts. The push itself is empty: the words are fetched from the family's shared data, with plain words ready if that fails
async function pushCfg(){try{const r=await (await caches.open("trip-x")).match("push-cfg");return r?await r.json():null}catch(e){return null}}
self.addEventListener("push",e=>{e.waitUntil((async()=>{let m=null;const c=await pushCfg();
  if(c&&c.u)try{const a=new AbortController(),t=setTimeout(()=>a.abort(),5000),r=await fetch(c.u+"/m.json",{cache:"no-store",signal:a.signal});clearTimeout(t);if(r.ok)m=await r.json()}catch(x){}
  if(m&&!(Date.now()-m.at<12e5))m=null;const k=m&&m.k,cl=m&&m.cl>=0&&m.cl<=100?Math.round(m.cl):null,again=m&&m.n>1;
  const [title,body]=k==="test"?["Test alert","It works. This is how an alert looks and sounds."]
    :k==="link"?["Practice alert",m.by==="aurora"?"Aurora Alert is connected. On your nights in Rovaniemi, you\u2019ll be told when its camera sees the lights.":"The \u201cTell everyone\u201d button works."]
    :k==="aurora"?m.pre?["Faint northern lights","The SnowHotel camera can see them, but your eyes might not yet. Get ready."]:[again?"Northern lights! Still time to look":"Northern lights at the SnowHotel!","Aurora Alert\u2019s camera can see them. Go outside and look north."]
    :k==="family"?[again?"Northern lights! Still time to look":"Northern lights! Look outside!","Someone in your family can see them right now."]
    :[again?"Northern lights! Still time to look":"Northern lights!","Go outside and look north."+(cl==null?"":cl<25?" The sky is mostly clear.":cl<60?" There\u2019s some cloud, so look for gaps.":" It\u2019s quite cloudy, so look for gaps.")];
  await self.registration.showNotification(title,{body,icon:"icon-192.png",tag:"nl",renotify:true,requireInteraction:true,silent:false,vibrate:[400,150,400,150,800],data:{nl:1}})})())});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil((async()=>{const c=await pushCfg();if(c&&c.u)fetch(c.u+".json",{method:"PATCH",body:JSON.stringify({ack:Date.now()})}).catch(()=>0);
  const L=await self.clients.matchAll({type:"window",includeUncontrolled:true}),w=L.find(x=>x.url.startsWith(self.registration.scope));if(w){try{await w.focus()}catch(x){}w.postMessage({type:"nl"});return}await self.clients.openWindow("./?nl=1")})())});
