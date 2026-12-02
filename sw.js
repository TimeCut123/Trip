// Trip Map offline support
const V="trip-v31", CORE=["./","index.html","libs.js","map-data.json","manifest.webmanifest","icon-192.png","icon-512.png"];
const TILES="trip-tiles2", MAXT=15000;let puts=0;
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==TILES&&k!=="trip-x").map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
async function trim(){const c=await caches.open(TILES),k=await c.keys();if(k.length>MAXT)for(const r of k.slice(0,k.length-MAXT))await c.delete(r)}
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=="GET")return;
  if(u.origin===location.origin){
    // app files: show saved copy instantly, refresh it in the background
    e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(r,{ignoreSearch:true})||(r.mode==="navigate"?await c.match("index.html"):null);
      const net=fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}).catch(()=>hit);return hit||net}));return}
  if(/arcgisonline\.com|tile\.openstreetmap\.org/.test(u.host)){
    // map tiles: saved copy first, otherwise download and keep
    e.respondWith(caches.open(TILES).then(async c=>{const hit=await c.match(r.url);if(hit)return hit;
      try{let res;try{res=await fetch(r.url,{mode:"cors"})}catch(x){res=await fetch(r)}
        if(res.ok){c.put(r.url,res.clone());if(++puts%200===0)trim()}return res}catch(err){return new Response("",{status:504})}}));return}
  if(/fonts\.(googleapis|gstatic)\.com/.test(u.host)){
    e.respondWith(caches.open("trip-x").then(async c=>{const hit=await c.match(r);if(hit)return hit;const res=await fetch(r);c.put(r,res.clone());return res}));return}
  if(u.host==="api.open-meteo.com"||u.host==="archive-api.open-meteo.com"||u.host==="open.er-api.com"){
    e.respondWith(fetch(r).then(res=>{const cl=res.clone();caches.open("trip-x").then(c=>c.put(r,cl));return res}).catch(()=>caches.match(r)));return}
});
