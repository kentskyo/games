const version='ben-battle-v4.4'
const base=self.registration.scope
const files=['index.html','game.js','art.js','battle.js','duel.js','screen.css','forest.jpg','title.jpg','icon-192.png','icon-512.png','apple.png','game.webmanifest'].map(f=>new URL(f,base).href)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version)
 await Promise.all(files.map(async url=>{
  const res=await fetch(url,{cache:'reload'})
  if(!res.ok||res.redirected||(!url.endsWith('index.html')&&res.headers.get('content-type')?.includes('text/html')))throw Error('Game asset unavailable')
  await cache.put(url,res)
 }))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('ben-battle-v')&&k!==version)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET')return
 const url=new URL(req.url)
 url.search='';url.hash=''
 const key=url.href===base?files[0]:url.href
 if(!files.includes(key))return
 event.respondWith((async()=>{
  const cache=await caches.open(version)
  try{return await fetch(req)}catch{return (await cache.match(key))||Response.error()}
 })())
})
