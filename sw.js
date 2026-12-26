'use strict'
// Keeps MistakeMap working without a connection. New files are fetched first when there is one.
// Some networks connect but never answer, so the saved copy is used after two and a half seconds.
const NAME='mistakemap-4',FILES=['./','index.html','class.html','quiz.html','proof.html','style.css','class.css','ways.js','quiz.js','teach.js','draw.js','sim.js','home.js','class.js','own.js','proof.js','data/decimals.js','data/results.js','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png']
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES)))})
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('mistakemap-')&&n!==NAME).map(n=>caches.delete(n)))).then(()=>clients.claim())))
addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return
 const kept=()=>caches.match(e.request,{ignoreSearch:true}),late=new Promise(ok=>setTimeout(()=>kept().then(r=>r&&ok(r)),2500))
 const fresh=fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(NAME).then(c=>c.put(e.request,copy))}return r}).catch(()=>kept().then(r=>r||Response.error()))
 e.respondWith(Promise.race([fresh,late]))
})
