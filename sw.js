const prefix='survival-island-web-'
const metaCache=prefix+'metadata'
const scope=self.registration.scope
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('message',e=>{
 if(e.data?.kind!=='activate-cache')return
 e.waitUntil((async()=>{
  const name=prefix+e.data.version
  if(/^survival-island-web-[a-f0-9]{16}$/.test(name)){
   const meta=await caches.open(metaCache)
   await meta.put(new URL('__active_cache__',scope),new Response(name))
   for(const key of await caches.keys()){
    if(key.startsWith(prefix)&&key!==name&&key!==metaCache)await caches.delete(key)
   }
  }
  e.ports[0]?.postMessage('ok')
 })())
})
self.addEventListener('fetch',e=>{
 const {request}=e
 const url=new URL(request.url)
 if(request.method!=='GET'||!url.href.startsWith(scope)||url.pathname.endsWith('/asset-manifest.json'))return
 const rel=url.href.slice(scope.length)
 if(!rel||request.mode==='navigate'||/\.(?:html|mjs|js|css|json)(?:\?|$)/i.test(url.pathname)){
  e.respondWith(networkFirst(request))
  return
 }
 if(/^(?:sprites|SurvivalIsland-v1\/assets|SE|battle anims|battle%20anims)\//i.test(rel)){
  e.respondWith(cacheFirstMedia(request,url))
 }
})
async function activeCache(){
 const meta=await caches.open(metaCache)
 const cur=await meta.match(new URL('__active_cache__',scope))
 const name=cur?await cur.text():prefix+'runtime'
 return caches.open(name)
}
async function networkFirst(request){
 const cache=await activeCache()
 try{
  const fresh=await fetch(request)
  if(fresh.ok&&!request.headers.has('range'))await cache.put(request.url.split('?')[0],fresh.clone()).catch(()=>{})
  return fresh
 }catch(err){
  const key=request.mode==='navigate'?new URL('index.html',scope).href:request.url.split('?')[0]
  const cached=await cache.match(key)||await caches.match(request)
  if(cached)return cached
  throw err
 }
}
async function rangeReply(cached,range){
 const match=/^bytes=(\d*)-(\d*)$/.exec(range)
 if(!match||(!match[1]&&!match[2]))return cached
 const data=await cached.blob(),size=data.size
 const start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]))
 const end=match[1]&&match[2]?Math.min(size-1,Number(match[2])):size-1
 if(start>=size||start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}})
 return new Response(data.slice(start,end+1),{status:206,headers:{
  'Content-Type':cached.headers.get('Content-Type')||'application/octet-stream',
  'Accept-Ranges':'bytes',
  'Content-Range':'bytes '+start+'-'+end+'/'+size,
  'Content-Length':String(end-start+1)
 }})
}
async function cacheFirstMedia(request,url){
 const cache=await activeCache()
 const cleanKey=url.origin+url.pathname
 let cached=await cache.match(cleanKey)
 if(!cached){
  const fresh=await fetch(cleanKey)
  if(!fresh.ok)return fresh
  await cache.put(cleanKey,fresh.clone()).catch(()=>{})
  cached=fresh
 }
 const range=request.headers.get('range')
 return range?rangeReply(cached,range):cached
}
