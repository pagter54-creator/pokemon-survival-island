const root=document.querySelector('main')
const prefix='survival-island-web-'
let launched=false
async function launch(){
 if(launched)return
 launched=true
 try{await import('./ui.mjs?v=130')}
 catch(error){
  launched=false
  root.textContent='게임을 불러오지 못했습니다. 네트워크 연결을 확인한 뒤 새로고침해 주세요.'
  console.error(error)
 }
}
async function registerOnDemandCache(){
 if(!navigator.serviceWorker||!globalThis.caches)return
 const isLocal=['localhost','127.0.0.1','[::1]'].includes(location.hostname)
 if(location.protocol!=='https:'&&!isLocal)return
 try{
  await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
  const reg=await navigator.serviceWorker.ready
  const res=await fetch('./asset-manifest.json?v=130',{cache:'no-store',signal:AbortSignal.timeout(8000)})
  if(!res.ok)return
  const manifest=await res.json()
  const worker=navigator.serviceWorker.controller||reg.active
  if(worker&&manifest?.version)worker.postMessage({kind:'activate-cache',version:manifest.version})
 }catch(err){
  console.warn('sw init skipped:',err)
 }
}
registerOnDemandCache()
launch()
