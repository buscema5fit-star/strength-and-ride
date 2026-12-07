// Strength & Ride 2.2.0 – Exercise Library V1. Cache only public application assets, never account data or RPCs.
const C = 'sr-v220-library-v1';
const SDK = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.89.0/dist/umd/supabase.js';
const A = ['./index.html','./app-2.1.3.js','./app-2.2.0.js','./exercise-library-v1.js','./sync-2.1.3.js','./auth-2.1.3.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
const librarySlugs=["air-squat","romanian-deadlift","reverse-lunge","single-leg-calf-raise","push-up","barbell-bent-over-row","pull-up","side-plank","split-squat","single-leg-romanian-deadlift","glute-bridge","dumbbell-shoulder-press","dead-bug","bird-dog","marching-in-place","arm-circles","hip-circles","cat-cow","bodyweight-good-morning"];
A.push(...librarySlugs.flatMap(slug=>['./exercise-assets-v1/'+slug+'.gif','./exercise-assets-v1/'+slug+'.png']));
const urls = new Set(A.map(p=>new URL(p,self.registration.scope).href));
const shell = new URL('./index.html',self.registration.scope).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(C);
 // Bypass HTTP cache; the new worker activates only after all dependencies are ready.
 await cache.addAll([...A.map(p=>new Request(new URL(p,self.registration.scope),{cache:'reload'})),new Request(SDK,{cache:'reload',mode:'cors'})]);
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
// Keep previous release caches so already open tabs can still use their own assets.
self.addEventListener('fetch',event=>{
 const req=event.request, u=new URL(req.url);
 if(req.method!=='GET')return;
 if(req.mode==='navigate' && u.origin===location.origin && (u.pathname===new URL(self.registration.scope).pathname || u.pathname===new URL(shell).pathname)){
  // Online: fetch fresh HTML. Offline: serve this complete installed release.
  event.respondWith((async()=>{try{const res=await fetch(req,{cache:'no-cache'});if(res.ok)return res;throw Error('Navigation failed')}catch{ return (await caches.open(C)).match(shell).then(r=>r||Response.error())}})());return;
 }
 if(urls.has(u.href)||u.href===SDK){
  event.respondWith((async()=>{const cache=await caches.open(C);const hit=await cache.match(req);if(hit)return hit;const res=await fetch(req);if(res.ok)await cache.put(req,res.clone());return res})());return;
 }
 // Older open tabs can request their previous public JS files. Do not intercept unrelated requests.
 if(u.origin===location.origin && ['app.js','auth.js','sync.js'].some(p=>u.href===new URL(p,self.registration.scope).href)){
  event.respondWith(fetch(req).catch(async()=>await caches.match(req)||Response.error()));
 }
});
