import {theme,music,rogueDir,cryFile,championTheme,villainTheme} from './rogue.mjs?v=160'
import {animateMove,mapPins,weatherIcons,rear,backMon,narrate,film,stepFile,cueDuration,teraClass,hudName} from './cinema.mjs?v=160'
import {loadContent} from './SurvivalIsland-v1/load-content.mjs?v=160'
import {decodeMatch,encodeSoloSave,decodeSoloSave} from './network.mjs?v=160'
import {Match,heroProfiles,heroGroups,stats,living,count,statusNames} from './engine.mjs?v=160'
const IS_REAL_BROWSER=typeof window!=='undefined'&&typeof window.requestAnimationFrame==='function'&&typeof Image!=='undefined'
const META_KEY='survival-island-meta-v1'
const SOLO_SAVE_KEY='survival-island-solo-save-v1'
const $=s=>document.querySelector(s),root=$('main')
let gameScale=1,hudScale=1,screenScale=1,hudCompact=false,tutScale=1
const inLakePlay=()=>!!(root?.classList?.contains?.('play')&&!root.classList.contains('is-tut2'))
const activeScale=()=>inLakePlay()?hudScale:screenScale*(tut&&IS_REAL_BROWSER&&!tut.complete?tutScale:1)
const gameWidth=()=>inLakePlay()?(hudCompact?800:1600):window.innerWidth/gameScale
const gameHeight=()=>inLakePlay()?(hudCompact?450:900):window.innerHeight/gameScale
function logicalBox(box){
 if(!box||activeScale()===1)return box
 const s=activeScale()
 return Object.fromEntries(['left','right','top','bottom','width','height'].map(k=>[k,box[k]/s]))
}
function sizeIsland(){
 const html=document.documentElement
 if(!html?.style||!window.matchMedia)return
 const w=window.innerWidth,h=window.innerHeight
 const coarse=window.matchMedia('(pointer:coarse)').matches
 const mobile=Math.min(w,h)<=640&&(w<=1100||coarse)
 const portrait=(mobile||(coarse&&Math.min(w,h)<=900))&&h>w
 const fitW_raw=Math.min(w,h*16/9)
 hudCompact=!portrait&&(mobile||(coarse&&fitW_raw<=1040))
 html.classList.toggle('is-portrait',portrait)
 html.classList.toggle('is-landscape',mobile&&!portrait)
 html.classList.toggle('is-compact',hudCompact)
 const css=getComputedStyle(html),inset=side=>parseFloat(css.getPropertyValue('--safe-'+side))||0
 const dx=inset('left')+inset('right'),dy=inset('top')+inset('bottom')
 const availW=Math.max(1,w-dx),availH=Math.max(1,h-dy)
 const fitW=Math.min(availW,availH*16/9)
 const baseW=hudCompact?800:1600
 hudScale=Math.max(.2,fitW/baseW)
 screenScale=Math.max(.2,Math.min(availW/1366,availH/768))
 gameScale=1
 html.style.setProperty('--hud-scale',String(hudScale))
 html.style.setProperty('--screen-scale',String(screenScale))
 html.style.setProperty('--island-scale','1')
 html.style.setProperty('--offset-x','0px')
 html.style.setProperty('--offset-y','0px')
 document.body.inert=portrait
}
if(typeof window!=='undefined'&&window.matchMedia){
 sizeIsland()
 window.addEventListener('resize',sizeIsland)
 window.visualViewport?.addEventListener('resize',sizeIsland)
 for(const event of ['keydown','keyup','click','pointerdown','touchstart'])window.addEventListener(event,e=>{
  if(document.documentElement.classList.contains('is-portrait')){e.preventDefault();e.stopImmediatePropagation()}
 },{capture:true,passive:false})
}
const d=await loadContent()
const SOLO_ONLY=true;const createCloudTransport=()=>({request:async()=>({status:403,body:{}}),modeFor:()=>'solo',isHosting:()=>false})
const cloudTransport=SOLO_ONLY?{request:async()=>({status:403,body:{error:'솔로 전용 웹 버전입니다'}}),modeFor:()=>'solo',isHosting:()=>false}:createCloudTransport(d)
const SOUND_KEY='survival-island-sound-v1'
const DEFAULT_VOL={master:.8,bgm:.35,move:.65,step:.55,cry:.75}
const soundVol={...DEFAULT_VOL}
let soundOpen=false,mute=false,battleMapOpen=false,battleBagOpen=false,battleInfoModalOpen=false
function loadSoundPrefs(){
 try{
  const raw=globalThis.localStorage?.getItem?.(SOUND_KEY)
  if(!raw)return
  const parsed=JSON.parse(raw)
  for(const k of Object.keys(DEFAULT_VOL))if(typeof parsed?.[k]==='number'&&Number.isFinite(parsed[k]))soundVol[k]=Math.max(0,Math.min(1,parsed[k]))
  if(typeof parsed?.mute==='boolean')mute=parsed.mute
 }catch{}
}
function saveSoundPrefs(){
 try{
  globalThis.localStorage?.setItem?.(SOUND_KEY,JSON.stringify({...soundVol,mute}))
 }catch{}
}
loadSoundPrefs()
const effVol=k=>mute?0:Math.max(0,Math.min(1,soundVol.master*(soundVol[k]??1)))
let hovered=null,shop=false,book=null,landing=null,place=null,pop=null,musicState='',movie,walkKey,stepIndex=0,g,p,avatar=0,starter=0,mode='physical',level='normal',nickname='지우',paused=false,speed=1,sel,item,ball,target,previous,hold
let factionOpen=false,muralOpen=false,narrExpanded=false,narrAtBottom=true,narrScrollTop=0,hoverTimer=null,dragging=false,captureSwapUid=null,nOfferId=null,nGiveUid=null,toastSeq=0,toastTimer=null,bagMode='bag',sellCart={},mapZoomOpen=false,tutMin=false,teachUi=null,abilityUi=null,battleInfoOpen=false,calloutQueue=[],calloutSeq=0,calloutTimer=null,lastSidePageTick=0
const RANK_ORDER=[['atk','공'],['def','방'],['spa','특공'],['spd','특방'],['spe','스피드'],['acc','명중'],['eva','회피']]
const SIDE_PER_PAGE=5
const abilityNameKo=id=>d.battle2AbilitiesById?.get(id)?.nameKo||d.fieldAbilitiesById.get(id)?.nameKo||'특성 없음'
const abilityShortDesc=id=>d.battle2AbilitiesById?.get(id)?.summaryKo||(d.fieldAbilitiesById?.get(id)?.supportedBySpec?abilityBrief(d.fieldAbilitiesById.get(id)):'전투 특성')
const isStageNpcEvent=ev=>!!(ev&&['moveTutor','abilityNpc','nurseJoy','sycamore','steven','hexManiac','ansha','briney','lana','caraliss','canari','cheryl','ballguy','erika','kiawe','brycen','janine','nNpc','elm','cynthia'].includes(ev.kind)&&!ev.accepted)
const moveClassIcon=cls=>{
 if(cls==='physical')return '<svg class="mv-cls-ic cls-physical" viewBox="0 0 18 18" width="15" height="15" role="img" aria-label="물리" title="물리"><title>물리</title><polygon points="9,1 11.4,5.6 16.5,4.2 13.6,8.6 17,12.5 11.9,12.2 11,17 8.4,13 3.5,15.2 5.4,10.3 1,7.5 6.2,6.4" fill="#ea580c" stroke="#7c2d12" stroke-width="1"/><polygon points="9,4.2 10.4,7.2 13.4,7 11.2,9.2 12.1,12.2 9,10.7 6,12.2 6.8,9.2 4.6,7 7.6,7.2" fill="#fde047"/></svg>'
 if(cls==='special')return '<svg class="mv-cls-ic cls-special" viewBox="0 0 18 18" width="15" height="15" role="img" aria-label="특수" title="특수"><title>특수</title><ellipse cx="9" cy="9" rx="7.6" ry="5.6" fill="#4f46e5" stroke="#1e1b4b" stroke-width="1.1"/><ellipse cx="9" cy="9" rx="4.7" ry="3.2" fill="none" stroke="#e0e7ff" stroke-width="1.3"/><circle cx="9" cy="9" r="1.4" fill="#ffffff"/></svg>'
 return '<svg class="mv-cls-ic cls-status" viewBox="0 0 18 18" width="15" height="15" role="img" aria-label="변화" title="변화"><title>변화</title><circle cx="9" cy="9" r="7.2" fill="#f1f5f9" stroke="#334155" stroke-width="1.2"/><path d="M9,1.8 A7.2,7.2 0 0,1 9,16.2 A3.6,3.6 0 0,1 9,9 A3.6,3.6 0 0,0 9,1.8 Z" fill="#64748b"/><circle cx="9" cy="5.4" r="1.3" fill="#64748b"/><circle cx="9" cy="12.6" r="1.3" fill="#f1f5f9"/></svg>'
}
const moveMetaCompact=(mv,includePp=true)=>{
 const pwr=mv.damageClass==='status'?null:(mv.powerMode==='standard'?g.effectiveMovePower(mv):mv.power)
 const acc=mv.accuracy===null?'필중':'명중 '+mv.accuracy
 return [pwr?'위력 '+pwr:null,acc,includePp&&mv.pp!=null?'PP '+mv.pp:null].filter(Boolean).join(' · ')
}
const moveEffectText=mv=>mv?.effectSummaryKo||'-'
const setBagMode=m=>{bagMode=m;shop=m!=='bag';if(m!=='sell')sellCart={}}
const globalToasts=[]
let narrCacheGame=null,narrMatcher=null,narrPlayerSig=''
const narrMemo=new Map()
function escapeRe(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}
function buildNarrMatcher(game){
 const sig=(game?.players||[]).map(u=>u.name).join('|')
 if(narrCacheGame===game&&narrMatcher&&narrPlayerSig===sig)return narrMatcher
 narrCacheGame=game;narrPlayerSig=sig;narrMemo.clear()
 const map=new Map()
 const add=(k,cls)=>{if(k&&String(k).length>=2&&!map.has(k))map.set(k,cls)}
 const addExact=(k,cls)=>{if(k&&!map.has(k))map.set(k,cls)}
 for(const m of d.pokemon||[]){add(m.displayNameKo,'nt-mon');add(m.nameKo,'nt-mon')}
 for(const m of d.megas||[]){add(m.displayNameKo,'nt-mon');add(m.nameKo,'nt-mon')}
 for(const m of d.gmax||[]){add(m.displayNameKo,'nt-mon');add(m.nameKo,'nt-mon')}
 addExact('뮤','nt-mon')
 for(const t of d.items||[])add(t.nameKo,'nt-item')
 for(const r of d.regions||[])add(r.nameKo,'nt-zone')
 add('간호순','nt-who');add('플라타느 박사','nt-who');add('조무래기','nt-who');add('거다이맥스','nt-dmg')
 for(const f of d.phase4?.factions||[]){
  add(f.nameKo,'nt-who')
  for(const x of [...(f.admins||[]),...(f.bosses||[])])add(x.nameKo,'nt-who')
 }
 for(const list of [d.gymLeaders,d.eliteFour,d.champions])for(const x of list||[])add(x.nameKo,'nt-who')
 for(const u of game?.players||[])if(u?.name)map.set(u.name,'nt-who')
 const stMap=[['화상','nt-st-burn'],['화상 피해','nt-st-burn'],['독 상태','nt-st-poison'],['독 피해','nt-st-poison'],['마비','nt-st-paralysis'],['얼음','nt-st-freeze'],['잠듦','nt-st-sleep'],['졸음','nt-st-sleep'],['혼란','nt-st-confusion'],['구속','nt-st-trap']]
 for(const [k,v] of stMap)map.set(k,v)
 const dmgWords=['금지구역','기절','폐쇄','탈락','무효','피해']
 for(const w of dmgWords)if(!map.has(w))map.set(w,'nt-dmg')
 const entityKeys=[...map.keys()].sort((a,b)=>b.length-a.length).map(escapeRe)
 const numPattern='Lv\\.\\d+|[+−-]\\d+(?:,\\d+)*(?:\\s*(?:P|XP|%))?|\\d+(?:\\.\\d+)?(?:초|턴|단계|페이즈|%|\\s*P|\\s*XP)|×\\d+(?:\\.\\d+)?'
 const re=new RegExp('('+[...entityKeys,numPattern].join('|')+')','g')
 narrMatcher={map,re}
 return narrMatcher
}
function highlightNarr(raw){
 const text=String(raw||'')
 if(!text)return ''
 const cached=narrMemo.get(text)
 if(cached!==undefined)return cached
 const {map,re}=buildNarrMatcher(g)
 re.lastIndex=0
 let out='',last=0,m
 while((m=re.exec(text))!==null){
  if(m.index>last)out+=esc(text.slice(last,m.index))
  const tok=m[0]
  let cls=map.get(tok)
  if(!cls)cls=/^[−-]/.test(tok)?'nt-dmg':'nt-num'
  out+='<span class="'+cls+'">'+esc(tok)+'</span>'
  last=m.index+tok.length
 }
 if(last<text.length)out+=esc(text.slice(last))
 if(narrMemo.size>400)narrMemo.clear()
 narrMemo.set(text,out)
 return out
}
function pushGlobalToast(html,ms=2200){
 const now=Date.now()
 while(globalToasts.length&&globalToasts[0].until<=now)globalToasts.shift()
 globalToasts.push({id:++toastSeq,html,until:now+ms})
 if(globalToasts.length>3)globalToasts.shift()
 clearTimeout(toastTimer)
 toastTimer=setTimeout(()=>{
  const t=Date.now()
  for(let i=globalToasts.length-1;i>=0;i--)if(globalToasts[i].until<=t)globalToasts.splice(i,1)
  if(p&&!g.done)draw()
 },ms+40)
}
const trainers=Object.keys(heroProfiles)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const img=(url,c='',back='',uid=null)=>`<img class="${c}" alt="" src="${url}" data-alt="${back}"${uid==null?'':' data-mon="'+uid+'"'}>`
document.addEventListener('error',e=>{let a=e.target;if(a.dataset?.alt){a.src=a.dataset.alt;a.dataset.alt=''}},true)
const art=(s,uid,c='')=>img(s.assets.frontAnimated||s.assets.front,'sprite'+(c?' '+c:''),s.assets.front,uid)
const btn=(a,label,on=false,disabled=false,c='')=>`<button data-a="${a}" class="${c} ${on?'on':''}" ${disabled==='soft'?'aria-disabled="true"':disabled?'disabled':''}>${label}</button>`
const audio=key=>{const v=effVol('move');let src=({selectConfirm:'SE/select.m4a',menu:'SE/menu_open.m4a',error:'SE/error.m4a',heal:'SE/restore.m4a',throw:'SE/pb_throw.m4a',catch:'SE/pb_catch.m4a',release:'SE/pb_rel.m4a',bounce:'SE/pb_bounce_1.m4a',flee:'SE/flee.m4a',legend:'SE/legend.m4a',ready:'SE/upgrade.m4a',loot:'SE/item_pickup.m4a',buy:'SE/buy.m4a',dial:'SE/select.m4a',evolve:'SE/upgrade.m4a',ability:'SE/shing.m4a',itemTrigger:'SE/sparkle.m4a',fieldSkill:'SE/shine.m4a',stat_up:'SE/sparkle.m4a',stat_down:'SE/charge.m4a',status_burn:'SE/status_burn.m4a',status_poison:'SE/status_poison.m4a',status_paralyze:'SE/status_paralyze.m4a',status_freeze:'SE/status_freeze.m4a',status_sleep:'SE/status_sleep.m4a',status_confuse:'SE/status_confuse.m4a',status_trap:'SE/status_trap.m4a',status_flinch:'SE/status_trap.m4a'})[key]||d.presentation.soundEffects[key]?.path;if(src&&v>0&&typeof Audio!=='undefined'){let a=new Audio(src);a.volume=(key==='loot'?.68:.54)*v;a.play().catch(()=>{})}}
const time=n=>[Math.floor(n/60000),Math.floor(n/1000)%60].map(x=>String(x).padStart(2,'0')).join(':')
const types=s=>s.types.map(t=>`<i class="${t}">${d.typesById.get(t).nameKo}</i>`).join('')
const it=id=>d.itemsById.get(id),mon=id=>d.pokemonById.get(id)||d.megasById?.get(id)||d.gmaxById?.get(id)
function soundPopoverHtml(){
 const rows=[['master','전체'],['bgm','음악'],['move','기술'],['step','걸음'],['cry','울음']]
 return `<div class="sound-pop" role="dialog" aria-label="환경 및 소리 설정">
  <div class="sound-pop-head"><strong>⚙ 환경 · 소리 설정</strong>${btn('mute',mute?'🔇 음소거 해제':'🔊 음소거',mute,false,'sound-mute-btn')}</div>
  <div class="sound-sliders">${rows.map(([k,label])=>`<label class="sound-row${k==='master'?' is-master':''}"><span>${label}</span><input type="range" min="0" max="100" data-vol-key="${k}" value="${Math.round(soundVol[k]*100)}"><span class="vol-pct">${Math.round(soundVol[k]*100)}%</span></label>`).join('')}</div>
  <div class="sound-pop-foot">${btn('sound-reset','소리 기본값')}${btn('sound-toggle','닫기')}</div>
 </div>`
}
const sound=()=>btn("dex","포켓몬 도감")+btn("itemsDex","도구 도감")+'<div class="sound-wrap">'+btn('sound-toggle',(mute||soundVol.master===0?'🔇':'🔊')+' 소리 설정',soundOpen,false,'sound-btn')+(soundOpen?soundPopoverHtml():'')+'</div>'
const inGameSound=()=>btn("dex","📖 도감",false,false,"top-icon-btn")+'<div class="sound-wrap">'+btn('sound-toggle',(mute||soundVol.master===0?'🔇':'🔊'),soundOpen,false,'sound-btn top-icon-btn')+(soundOpen?soundPopoverHtml():'')+'</div>'
function factionPopoverHtml(){
 if(!g?.faction)return ''
 const f=g.faction
 const legs=(f.legendaryIds||[]).map(id=>mon(id)?.nameKo).filter(Boolean)
 return `<div class="faction-pop" role="dialog" aria-label="조직 특수 규칙">
  <div class="faction-pop-head"><strong>⚑ ${esc(f.nameKo)}</strong><span>${f.genLabel?esc(f.genLabel):''}</span></div>
  <p>${esc(f.ruleShort)}</p>
  ${legs.length?'<small>전설 후보: '+esc(legs.join(' · '))+'</small>':''}
 </div>`
}
function ruinsMuralGridHtml(m,compact=false){
 if(!m)return ''
 const openSet=new Set(m.revealed||[])
 const cells=Array.from({length:9},(_,i)=>openSet.has(i)?'<span class="mural-cell is-open"></span>':'<span class="mural-cell is-stone"><i>?</i></span>').join('')
 return `<div class="mural-slab${compact?' is-compact':''}">
  <img class="mural-sil" src="${esc(m.sprite)}" alt="고대 벽화 실루엣" draggable="false">
  <div class="mural-grid">${cells}</div>
 </div>`
}
function muralPopoverHtml(m){
 if(!m)return ''
 const cnt=m.revealedCount||0
 const fullLeft=m.fullAtMs>g.time?'전체 공개까지 '+secs(m.fullAtMs):'실루엣 완성!'
 return `<div class="mural-pop" role="dialog" aria-label="고대 벽화 현황">
  <div class="mural-pop-head"><strong>🏛 고대 벽화</strong><span class="mural-cnt${cnt>=9?' is-full':''}">${cnt}/9 복원</span></div>
  ${ruinsMuralGridHtml(m,false)}
  <div class="mural-pop-meta">
   <b>${esc(fullLeft)}</b>
   <span>출현 예정 ${time(m.atMs)}</span>
  </div>
  <small>${cnt>=9?'전체 실루엣이 드러났습니다. 곧 전설의 포켓몬이 나타납니다!':'모든 플레이어에게 공유됩니다. 고대 유적에서 난천을 도우면 +1칸 복원됩니다.'}</small>
 </div>`
}

const SESSION_KEY='survival-island-room-v1'
let watchSeat=null,lastCountdown='',pendingChoice=null,choiceSeq=0,roomDropPick='',lastDropSec='',tut=null,statusAlert=null,dotFlashTimer=null,statusAlertTimer=null
let resultTab='summary',resultLogFilter='all',resultLogAsc=false,hofReplayKey=0
const dotFlashes=new Map()
const STATUS_ORDER=['burn','poison','paralysis','freeze','sleep','drowsy','confusion','trap']
const primaryStatus=m=>{
 const st=STATUS_ORDER.find(k=>m?.status?.[k])
 return st?(st==='drowsy'?'sleep':st):''
}
function showStatusBlock(status,text,uid=null){
 audio('status_'+status)
 if(g)g.message={text,until:g.time+2600}
 statusAlert={status,text,until:Date.now()+1800}
 clearTimeout(statusAlertTimer)
 statusAlertTimer=setTimeout(()=>{statusAlert=null;if(p&&!movie)draw()},1850)
 if(uid!=null){
  dotFlashes.set(uid,{status,dmg:0,until:Date.now()+800})
  clearTimeout(dotFlashTimer)
  dotFlashTimer=setTimeout(()=>{if(p&&!movie)draw()},850)
 }
 if(p&&!movie)draw()
}
let roomTransport=location.protocol==='http:'?'lan':'cloud',roomHostInput='',hostAddresses=[],hostInfoState='idle'
let room=null,roomError='',roomPending=false,roomTimer=null,remoteGame=null,copiedKey='',copiedTimer=null,helpDialog=null
let screenMode='setup',setupStep=0,bootProgress=0,bootLeaving=false,bootTimer=null,bootDone=false,tutLorePage=-1,champCutscene=null,champVsTimer=null,endStinger=null,endStingerShown=false,endStingerTimer=null,hofCeremony=null,hofTimer=null,hofShutter=false,hofRecordedForGame=null,hofReturnToGallery=false,factionIntro=null,factionIntroTimer=null,factionIntroShownForMatch=null,factionShutter=null,factionShutterTimer=null,lastAutoSaveAt=0,lastAutoRegion='',lastAutoFight=false,titleRoster=null,multiModalOpen=false
const FACTION_INTRO_DATA={
 rocket:{
  bg:'SurvivalIsland-v1/assets/battle-backgrounds/bg-hideout-v2.webp',
  c1:'#241418',c2:'#7a1820',accent:'#ff5a5f',
  bgmTitle:'로켓단 보스 테마',cam:'cam-zoom',
  bosses:['giovanni'],grunts:['rocketgrunt','rocketgruntf'],
  speaker:'로켓단 보스 비주기',
  headline:'로켓단이 섬을 점령했다!',
  quote:'“후후후… 이 섬의 모든 상권과 포켓몬은 이제 우리 <b>로켓단</b>의 손아귀에 들어왔다!”',
  ruleBanner:'섬의 상점 가격이 20% 할인되고, 배틀·조무래기 코인 보상이 40% 증가합니다!'
 },
 aqua_magma:{
  bg:'SurvivalIsland-v1/assets/battle-backgrounds/bg-volcano-v2.webp',
  c1:'#7d2116',c2:'#114478',accent:'#ff9c42',
  bgmTitle:'마그마·아쿠아단 리더 테마',cam:'cam-pan-lr',
  bosses:['maxie-gen6','archie-gen6'],grunts:['magmagrunt','aquagrunt'],
  speaker:'마적 & 아강',
  headline:'마그마단 & 아쿠아단이 섬에 상륙했다!',
  quote:'“작열하는 대지냐, 끝없는 바다냐! 이 섬의 하늘과 <b>날씨</b>를 우리가 지배하겠다!”',
  ruleBanner:'섬의 쾌청·비 날씨 출현 빈도가 2.5배 높아지고, 날씨 지속시간이 40% 길어집니다!'
 },
 galactic:{
  bg:'SurvivalIsland-v1/assets/battle-backgrounds/bg-ruins-v2.webp',
  c1:'#121736',c2:'#21537a',accent:'#5ce1e6',
  bgmTitle:'갤럭시단 보스 테마',cam:'cam-rise',
  bosses:['cyrus'],grunts:['galacticgrunt','galacticgruntf'],
  speaker:'갤럭시단 보스 태홍',
  headline:'갤럭시단이 시공간 균열을 열었다!',
  quote:'“불완전한 세계는 끝났다… 시공의 틈을 열어 <b>새로운 세계</b>를 창조하리라!”',
  ruleBanner:'섬 전역에 시공간 균열이 열려, 9세대 패러독스 포켓몬이 야생으로 출현합니다!'
 },
 plasma:{
  bg:'SurvivalIsland-v1/assets/battle-backgrounds/bg-temple-v2.webp',
  c1:'#172536',c2:'#2a5c80',accent:'#8fd3ff',
  bgmTitle:'플라즈마단 게치스 테마',cam:'cam-zoom',
  bosses:['ghetsis'],grunts:['plasmagrunt','plasmagruntf'],
  speaker:'플라즈마단 게치스',
  headline:'플라즈마단이 섬에 포고령을 내렸다!',
  quote:'“어리석은 트레이너들이여! 이 섬을 다스릴 진정한 왕은 오직 <b>플라즈마단</b>뿐이다!”',
  ruleBanner:'섬의 야생 포획률이 20%, 포획 경험치가 25% 상승하고 몬스터볼 수급이 늘어납니다!'
 },
 flare:{
  bg:'SurvivalIsland-v1/assets/battle-backgrounds/bg-laboratory-v2.webp',
  c1:'#5c120d',c2:'#b33e15',accent:'#ffb347',
  bgmTitle:'플레어단 보스 테마',cam:'cam-diag',
  bosses:['lysandre'],grunts:['flaregrunt','flaregruntf'],
  speaker:'플레어단 보스 플라드리',
  headline:'플레어단이 섬을 불꽃으로 물들였다!',
  quote:'“아름다운 세계를 위해, 선택받은 자들의 궁극의 힘—<b>메가진화</b>를 해방하겠다!”',
  ruleBanner:'섬 곳곳에 순환 메가 스팟이 생성되어, 메가진화 계열 포켓몬이 대거 출현합니다!'
 },
 skull_aether:{
  bg:'SurvivalIsland-v1/assets/battle-backgrounds/bg-harbor-v2.webp',
  c1:'#221136',c2:'#66236b',accent:'#e47aff',
  bgmTitle:'스컬단 보스 테마',cam:'cam-pan-lr',
  bosses:['guzma','lusamine'],grunts:['skullgrunt','aetherfoundation'],
  speaker:'구즈마 & 루자미네',
  headline:'스컬단 & 에테르 재단이 섬을 장악했다!',
  quote:'“이 섬은 이제 우리 놀이터야! <b>울트라홀 너머의 손님들</b>까지 잔뜩 불러 놓았지!”',
  ruleBanner:'섬의 리전폼 출현율이 높아지고, 배회하는 울트라비스트가 섬에 나타납니다!'
 },
 yell_macro:{
  bg:'SurvivalIsland-v1/assets/battle-backgrounds/bg-power-plant-v2.webp',
  c1:'#1c1129',c2:'#8c1c4c',accent:'#ff5ca8',
  bgmTitle:'매크로코스모스 보스 테마',cam:'cam-tilt',
  bosses:['rose','marnie'],grunts:['yellgrunt','leaguestaff'],
  speaker:'로즈 & 마리',
  headline:'옐단 & 매크로코스모스가 거다이맥스를 개방했다!',
  quote:'“가라르 입자를 섬 전역에 방출합니다! 폭주하는 <b>거다이맥스</b>의 열광을 맞이하십시오!”',
  ruleBanner:'섬에 폭주 거다이맥스 레이드 존이 주기적으로 열려, 토벌·기여 시 고가치 보상이 주어집니다!'
 },
 star:{
  bg:'SurvivalIsland-v1/assets/battle-backgrounds/bg-plaza-v2.webp',
  c1:'#23102b',c2:'#941e42',accent:'#ffce54',
  bgmTitle:'스타단 보스 테마',cam:'cam-diag',
  bosses:['penny'],grunts:['stargrunt-s','stargruntf-v'],
  speaker:'스타단 보스 모란',
  headline:'스타단이 섬 전역에 집결했다!',
  quote:'“스타단, 전원 집합! 이 섬 전체를 반짝이는 <b>테라스탈</b> 에너지로 물들여 버리자!”',
  ruleBanner:'섬 전역의 야생 포켓몬들이 32% 확률로 테라스탈 상태로 출현합니다!'
 }
}
function renderFactionShutter(){
 let el=$('#shutter-layer')
 if(!factionShutter){el?.remove?.();return}
 if(!el&&typeof document.createElement==='function'&&document.body?.append){
  el=document.createElement('div');el.id='shutter-layer';document.body.append(el)
 }
 if(!el)return
 const fs=factionShutter
 const stamp=fs.phase==='close'?`<div class="fi-shutter-stamp"><b>SURVIVAL START!</b><small>${esc(fs.zone||'서바이벌 아일랜드')}</small></div>`:''
 el.innerHTML=`<div class="fi-shutter is-${fs.phase}" style="--fi-acc:${fs.accent||'#ffce54'}"><div class="fi-sh-top"></div><div class="fi-sh-bot"></div>${stamp}</div>`
}
function openFactionIntro(faction,autoMs=6200){
 if(!faction||!IS_REAL_BROWSER)return
 clearTimeout(factionIntroTimer)
 const meta=FACTION_INTRO_DATA[faction.id]||FACTION_INTRO_DATA.rocket
 factionIntro={faction,meta,leaving:false}
 factionIntroShownForMatch=g
 audio('legend')
 const bKey=villainTheme(faction.bgmTeam||faction.id,'boss'),bVol=effVol('bgm')*.62
 if(!mute){musicState=bKey+bVol;music(bKey,bVol)}
 if(autoMs>0)factionIntroTimer=setTimeout(closeFactionIntro,autoMs)
}
function closeFactionIntro(){
 clearTimeout(factionIntroTimer);clearTimeout(factionShutterTimer)
 if(!factionIntro||factionIntro.leaving)return
 const meta=factionIntro.meta
 factionIntro.leaving=true
 audio('ready')
 const zoneName=p?.region?.nameKo||'서바이벌 아일랜드'
 factionShutter={phase:'close',accent:meta.accent,zone:zoneName}
 renderFactionShutter()
 factionShutterTimer=setTimeout(()=>{
  factionIntro=null
  if(!room&&p&&!p.busy&&!p.fight&&!g.done&&!tut)g.action(p,'search')
  musicState=''
  if(p)syncMusic()
  factionShutter={phase:'open',accent:meta.accent,zone:zoneName}
  renderFactionShutter()
  draw()
  factionShutterTimer=setTimeout(()=>{
   factionShutter=null
   renderFactionShutter()
  },360)
 },340)
}
function factionBackdropHtml(fid){
 if(fid==='rocket'){
  const emblem='<svg class="fi-emblem" viewBox="0 0 32 32" shape-rendering="crispEdges"><path fill="#ff3b47" d="M8 5h14v2h2v2h2v6h-2v2h-2v2h-2v2h2v2h2v4h-5v-4h-2v-2h-2v-2h-2v8H8V5zm5 5v6h6v-2h2v-2h-2v-2h-6z"/></svg>'
  return `${emblem}<div class="fi-fx fi-fx-rocket"><div class="fi-searchlight l"></div><div class="fi-searchlight r"></div><div class="fi-scan-soft"></div></div>`
 }
 if(fid==='aqua_magma'){
  const embers=Array.from({length:16},(_,i)=>`<i class="fi-ember" style="left:${(i*17+5)%43+2}%;bottom:${(i*23+7)%62}%;animation-delay:${-(i%5)*.5}s"></i>`).join('')
  const rain=Array.from({length:18},(_,i)=>`<i class="fi-rain" style="left:${54+(i*19+7)%41}%;top:${(i*29+3)%72}%;animation-delay:${-(i%6)*.28}s"></i>`).join('')
  const emblem='<svg class="fi-emblem" viewBox="0 0 32 32" shape-rendering="crispEdges"><path fill="#ff6b35" d="M2 24l6-12 4 6 4-10v16H2z"/><path fill="#38a6ff" d="M16 14h4l3-4 4 4h3v10H16V14z"/><rect x="15" y="4" width="2" height="24" fill="#ffce54"/></svg>'
  return `<div class="fi-split-glow"></div>${emblem}<div class="fi-fx">${embers}${rain}</div>`
 }
 if(fid==='galactic'){
  const stars=Array.from({length:22},(_,i)=>`<i class="fi-star-dot" style="left:${(i*37+11)%88+6}%;top:${(i*53+9)%64+8}%;animation-delay:${-(i%5)*.55}s"></i>`).join('')
  const emblem='<svg class="fi-emblem" viewBox="0 0 32 32" shape-rendering="crispEdges"><rect x="10" y="10" width="12" height="12" fill="#5ce1e6"/><rect x="12" y="8" width="8" height="16" fill="#5ce1e6"/><rect x="8" y="12" width="16" height="8" fill="#5ce1e6"/><path fill="#ffce54" d="M3 18h26v2H3v-2zm3-2h6v2H6v-2zm14 4h6v2h-6v-2z"/></svg>'
  return `${emblem}<div class="fi-fx fi-fx-galactic"><div class="fi-rift l"></div><div class="fi-rift r"></div>${stars}</div>`
 }
 if(fid==='plasma'){
  const gems=Array.from({length:12},(_,i)=>`<i class="fi-ice-dia" style="left:${(i*37+11)%84+8}%;top:${(i*53+7)%56+12}%;animation-delay:${-(i%4)*.7}s"></i>`).join('')
  const emblem='<svg class="fi-emblem" viewBox="0 0 32 32" shape-rendering="crispEdges"><path fill="#8fd3ff" d="M7 5h18v12h-2v4h-2v3h-3v3h-4v-3h-3v-3H9v-4H7V5zm4 4v8h2v3h6v-3h2V9H11z"/></svg>'
  return `${emblem}<div class="fi-fx"><div class="fi-beam-col" style="left:14%"></div><div class="fi-beam-col" style="right:14%"></div>${gems}</div>`
 }
 if(fid==='flare'){
  const sparks=Array.from({length:18},(_,i)=>`<i class="fi-ember" style="left:${(i*37+11)%88+6}%;bottom:${(i*53+9)%58}%;background:#ffb347;animation-delay:${-(i%5)*.45}s"></i>`).join('')
  const emblem='<svg class="fi-emblem" viewBox="0 0 32 32" shape-rendering="crispEdges"><path fill="#ff8a33" d="M14 3h4v6h4v4h4v4h-4v4h-4v8h-4v-8h-4v-4H6v-4h4v-4h4V3z"/><rect x="13" y="13" width="6" height="6" fill="#fff3b0"/></svg>'
  return `${emblem}<div class="fi-fx"><div class="fi-mega-ring r1"></div><div class="fi-mega-ring r2"></div>${sparks}</div>`
 }
 if(fid==='skull_aether'){
  const orbs=Array.from({length:14},(_,i)=>`<i class="fi-aura-dot" style="left:${(i*37+11)%88+6}%;top:${(i*53+9)%64+10}%;animation-delay:${-(i%5)*.5}s"></i>`).join('')
  return `<div class="fi-fx"><div class="fi-wormhole w1"></div><div class="fi-wormhole w2"></div><div class="fi-wormhole w3"></div>${orbs}</div>`
 }
 if(fid==='yell_macro'){
  const sparks=Array.from({length:18},(_,i)=>`<i class="fi-ember" style="left:${(i*37+11)%88+6}%;bottom:${(i*53+9)%60}%;background:#ff5ca8;animation-delay:${-(i%5)*.4}s"></i>`).join('')
  return `<div class="fi-fx"><div class="fi-dmax-col" style="left:11%"></div><div class="fi-dmax-col" style="left:31%"></div><div class="fi-dmax-col" style="right:31%"></div><div class="fi-dmax-col" style="right:11%"></div><div class="fi-dmax-cloud"></div>${sparks}</div>`
 }
 const cols=['#ffce54','#ff73a5','#5ce1e6','#fff9e6']
 const shards=Array.from({length:18},(_,i)=>`<i class="fi-tera-shard" style="left:${(i*37+11)%88+6}%;top:${(i*53+9)%64+8}%;background:${cols[i%cols.length]};animation-delay:${-(i%6)*.45}s"></i>`).join('')
 const emblem='<svg class="fi-emblem" viewBox="0 0 32 32" shape-rendering="crispEdges"><path fill="#ffce54" d="M14 3h4l3 7h7l-5 5 2 8-9-5-9 5 2-8-5-5h7l3-7z"/><rect x="13" y="13" width="6" height="6" fill="#fff9e6"/></svg>'
 return `${emblem}<div class="fi-fx">${shards}</div>`
}
function renderFactionIntro(){
 if(!factionIntro)return ''
 const {faction,meta}=factionIntro
 const isDual=(meta.bosses?.length||0)>=2
 const bosses=(meta.bosses||[]).map(av=>`<img class="fi-boss${isDual?' is-dual':''}" src="sprites/trainers/${esc(av)}.png" alt="">`).join('')
 const leftG=meta.grunts?.[0]?`<img class="fi-grunt left" src="sprites/trainers/${esc(meta.grunts[0])}.png" alt="">`:''
 const rightG=meta.grunts?.[1]?`<img class="fi-grunt right" src="sprites/trainers/${esc(meta.grunts[1])}.png" alt="">`:''
 return `<div class="faction-intro" data-a="faction-intro-close" style="--fi-c1:${meta.c1};--fi-c2:${meta.c2};--fi-acc:${meta.accent}">
  <div class="fi-bg ${meta.cam||'cam-zoom'}" style="background-image:url('${meta.bg}')"></div>
  <div class="fi-vignette"></div>
  ${factionBackdropHtml(faction.id)}
  <div class="fi-bar top"><span>◆ WARNING · ISLAND OCCUPIED · ${esc(faction.nameKo)} ◆</span><span class="fi-bgm-pill"><span class="fi-eq"><i></i><i></i><i></i><i></i></span>♪ ${esc(meta.bgmTitle||'조직 보스 테마')}</span></div>
  <div class="fi-content">
   <div class="fi-head">
    <span class="fi-kicker">이번 판 점령 악의 조직</span>
    <h1>${esc(meta.headline)}</h1>
   </div>
   <div class="fi-stage">
    <div class="fi-dais"></div>
    <div class="fi-cast">${leftG}<div class="fi-boss-row">${bosses}</div>${rightG}</div>
   </div>
   <div class="pk-win fi-rule-card">
    <span class="fi-rule-badge">⚑ 특수 규칙</span>
    <div class="fi-rule-copy">
     <strong>${esc(meta.ruleBanner)}</strong>
     <small>${esc(faction.ruleShort||'')}</small>
    </div>
   </div>
   <div class="fi-msg-wrap">
    <div class="pk-msg pk-win-dark">
     <div class="pk-msg-name">${esc(meta.speaker)}</div>
     <p>${meta.quote}</p>
     <div class="pk-msg-foot"><span>아무 곳이나 클릭하거나 Enter로 즉시 시작</span>${btn('faction-intro-close','▶ 서바이벌 개시!',false,false,'pk-btn gold')}</div>
    </div>
   </div>
  </div>
 </div>`
}
const ROAM_SPOTS=[
 {left:'14%',top:'27%',h:98,flip:true,delay:'0s'},
 {left:'82%',top:'24%',h:108,flip:false,delay:'-1.1s'},
 {left:'10%',top:'61%',h:102,flip:true,delay:'-2.0s'},
 {left:'28%',top:'75%',h:112,flip:true,delay:'-0.6s'},
 {left:'70%',top:'74%',h:106,flip:false,delay:'-2.8s'},
 {left:'87%',top:'56%',h:102,flip:false,delay:'-1.7s'}
]
const CHAMPION_INTRO_DATA={
 red:{role:'관동지방 전설',aceId:'charizard',quote:'“……<br>…………!<br>(<b>최후의 승자</b>를 바라보며 말없이 몬스터볼을 꺼내 들었다!)”'},
 lance:{role:'성도·관동 챔피언',aceId:'dragonite',quote:'“드래곤과 함께 살아남은 용맹함이 보이는군.<br>진정한 <b>챔피언의 자리</b>를 걸고 승부하자!”'},
 steven:{role:'호연지방 챔피언',aceId:'metagross-mega',quote:'“광산에서 만났을 때부터 예감하고 있었어.<br>결국 <b>가장 강하고 멋진 트레이너</b>가 누구인지, 여기서 증명해 보자!”'},
 cynthia:{role:'신오지방 챔피언',aceId:'garchomp',quote:'“이곳까지 살아남아 올라온 것을 진심으로 축하해.<br>하지만 내 앞에서 <b>포켓몬들의 진짜 힘</b>을 증명할 수 있을까? …자, <em>전력으로 상대해 주지!</em>”'},
 iris:{role:'하나지방 챔피언',aceId:'haxorus',quote:'“우와, 여기까지 살아남다니 정말 대단해!<br>나랑 내 포켓몬들의 진심, <b>전력으로 받아 내 줘!</b>”'},
 diantha:{role:'칼로스지방 챔피언',aceId:'gardevoir-mega',quote:'“훌륭한 여정이었어요.<br>당신과 파트너들이 쌓아 온 <b>유대의 빛</b>을 이 무대에서 보여 주세요.”'},
 kukui:{role:'알로라 초대 챔피언',aceId:'incineroar',quote:'“강의실에서 만나던 그 트레이너가 여기까지 왔군!<br>이번엔 박사가 아니라 <b>챔피언</b>으로서 전력으로 맞붙어 주마!”'},
 leon:{role:'가라르지방 챔피언',aceId:'charizard',quote:'“좋아, <b>챔피언 타임</b>이다!<br>이 섬에서 살아남은 너와 최고의 승부를 펼쳐 전당을 불태워 보자고!”'},
 geeta:{role:'팔데아 톱챔피언',aceId:'glimmora',quote:'“당신의 실력을 시험할 시간입니다.<br>톱챔피언으로서 <b>한 치의 양보도 없이</b> 상대해 드리죠.”'}
}
const PROF_LORE_PAGES=[
 {tag:'1 / 4 · 초대장',html:'“어이, 반갑다! 나는 <b>쿠쿠이 박사</b>!<br>이 섬의 이름은 <b>「서바이벌 아일랜드」</b> — 전설의 포켓몬이 깃든 20개 구역으로 이루어진 특별한 무대지.<br>전 세계에서 초청된 <b>8명의 트레이너</b>가 같은 날 이 섬에 내려 최후의 승자를 가린다!”'},
 {tag:'2 / 4 · 이상 기류와 생존',html:'“시간이 지날수록 섬 외곽부터 <em>이상 기류(금지구역)</em>가 좁혀온다!<br>탐색으로 도구와 야생 포켓몬을 찾고, <b>악의 조직·체육관 관장·사천왕·전설의 포켓몬</b>에 맞서 파티를 키워라.<br>금지구역에서 지체하면 그대로 탈락하니, 늘 지도를 확인하는 게 핵심이야!”'},
 {tag:'3 / 4 · Battle 2.0 규칙',html:'“이번 리그는 <b>Battle 2.0</b> 룰로 진행된다!<br>포켓몬마다 <b>2개의 기술</b>로 승부하며, 같은 타입 기술에는 <em>자속 1.2× 보너스</em>가 붙지.<br>레벨업으로 <b>[떠올림]</b>이 열리면 자력기를 교체하고, <b>만능 TM·특성 패치</b>로 나만의 파티를 완성해 보자!”'},
 {tag:'4 / 4 · 챔피언의 방과 전당등록',html:'“8인 중 최후까지 살아남은 단 한 명만이 <b>챔피언의 방</b> 문을 열 수 있다.<br>그곳에서 9지방 챔피언 중 한 명과 전력 승부를 펼쳐 이기면… 너와 파트너의 이름이 <em>전당등록</em>에 영구히 새겨진다!<br>자, 이제 실전 강의로 들어가 볼까?”'}
]
const DIFF_LABELS={tutorial:'튜토리얼',youngster:'반바지 꼬마 급',easy:'조무래기 급',normal:'엘리트 트레이너 급',hard:'관장 급',elite4:'사천왕 급',champion:'챔피언 급'}
function loadMeta(){
 try{
  const raw=globalThis.localStorage?.getItem?.(META_KEY)
  if(raw){const m=JSON.parse(raw);if(m&&typeof m==='object')return {hofRecords:Array.isArray(m.hofRecords)?m.hofRecords:[],lastConfig:m.lastConfig||null}}
 }catch{}
 return {hofRecords:[],lastConfig:null}
}
function saveMeta(m){
 try{globalThis.localStorage?.setItem?.(META_KEY,JSON.stringify(m))}catch{}
}
function loadSoloSave(){
 try{
  const raw=globalThis.localStorage?.getItem?.(SOLO_SAVE_KEY)
  if(!raw)return null
  const s=JSON.parse(raw)
  return s?.version===1&&s.payload?s:null
 }catch{return null}
}
function clearSoloSave(){
 try{globalThis.localStorage?.removeItem?.(SOLO_SAVE_KEY)}catch{}
}
function saveSoloMatch(silent=false){
 if(room||tut||!g||!p||g.done||p.out)return false
 try{
  const payload=encodeSoloSave(g)
  const dt=new Date()
  const pad=n=>String(n).padStart(2,'0')
  const savedAt=`${dt.getFullYear()}-${pad(dt.getMonth()+1)}-${pad(dt.getDate())} ${pad(dt.getHours())}:${pad(dt.getMinutes())}`
  const summary={
   name:p.name,avatar:p.avatar,level:g.difficultyKey||'normal',
   regionName:p.region?.nameKo||'',timeMs:g.time,aliveCount:g.alive?.length||0,
   coins:p.coins||0,badgeType:p.badgeType||null,
   team:(p.team||[]).slice(0,6).map(m=>({id:m.spec?.id||'',level:m.level||1,icon:m.spec?.assets?.front||''}))
  }
  globalThis.localStorage?.setItem?.(SOLO_SAVE_KEY,JSON.stringify({version:1,savedAt,summary,payload}))
  lastAutoSaveAt=Date.now()
  if(!silent){pushGlobalToast('<div class="toast-item"><b>솔로 진행 데이터를 저장했습니다!</b></div>',1800);audio('selectConfirm');draw()}
  return true
 }catch{
  if(!silent){pushGlobalToast('<div class="toast-item"><b>저장 공간이 부족해 저장하지 못했습니다.</b></div>',2200);audio('error');draw()}
  return false
 }
}
function resumeSoloMatch(){
 const save=loadSoloSave()
 if(!save)return false
 try{
  const ng=new Match(d)
  decodeSoloSave(ng,save.payload)
  g=ng;p=g.me;room=null;tut=null;paused=false;speed=1;landing=null;pop=place=item=null;teachUi=abilityUi=null
  champCutscene=null;endStinger=null;hofCeremony=null;endStingerShown=false;hofRecordedForGame=null;clearTimeout(factionIntroTimer);factionIntro=null;factionIntroShownForMatch=g
  sel=g.activeMon(p)||p.team[0];previous=null;lastAutoRegion=p.region?.id||'';lastAutoFight=!!p.fight
  lastAutoSaveAt=Date.now()
  audio('ready')
  draw()
  return true
 }catch(err){
  console.warn('resume failed',err)
  clearSoloSave()
  pushGlobalToast('<div class="toast-item"><b>저장 데이터를 불러오지 못해 초기화했습니다.</b></div>',2400)
  screenMode='hub';renderCurrentFrontScreen()
  return false
 }
}
function makeHofRecord(game,player){
 const tm=(player.team||[]).slice(0,6).map(m=>({
  id:m.spec?.id||'pikachu',
  nameKo:hudName(m.spec,!!m.megaForm),
  level:m.level||1,
  gender:m.gender||'',
  types:game.activeTypes?game.activeTypes(m):(m.spec?.types||['normal']),
  abilityNameKo:abilityNameKo(m.abilityId),
  heldId:m.held||null,
  heldNameKo:m.held?(it(m.held)?.nameKo||m.held):'없음',
  megaForm:!!m.megaForm,
  moves:(m.moves||[]).slice(0,2).map(s=>{const mv=game.getMove?.(s.id)||d.battle2MovesById?.get(s.id);return {nameKo:mv?.nameKo||s.id,type:mv?.type||'normal'}})
 }))
 const dt=new Date(),pad=n=>String(n).padStart(2,'0')
 return {
  id:'hof-'+Date.now(),
  date:`${dt.getFullYear()}-${pad(dt.getMonth()+1)}-${pad(dt.getDate())}`,
  name:player.name,avatar:player.avatar,trainerId:trainerIdNumber(game,player),
  timeMs:game.time,championId:game.championInfo?.id||'cynthia',
  championNameKo:game.championInfo?.nameKo||'챔피언',
  difficulty:DIFF_LABELS[game.difficultyKey||'normal']||'엘리트 트레이너 급',
  factionNameKo:game.faction?.nameKo||'',
  badgeType:player.badgeType||null,
  team:tm
 }
}
function recordHallOfFame(game,player){
 if(!game?.hallOfFame||!player||hofRecordedForGame===game)return null
 hofRecordedForGame=game
 const rec=makeHofRecord(game,player)
 const meta=loadMeta()
 meta.hofRecords=[rec,...(meta.hofRecords||[])].slice(0,20)
 saveMeta(meta)
 titleRoster=null
 return rec
}
function pickTitleRoster(forceDemo=false){
 if(titleRoster&&!forceDemo)return titleRoster
 const meta=loadMeta()
 const latest=meta.hofRecords?.[0]
 if(latest?.team?.length){
  titleRoster=latest.team.slice(0,6).map(m=>m.id).filter(Boolean)
  while(titleRoster.length<6)titleRoster.push('pikachu')
  return titleRoster
 }
 if(forceDemo){
  titleRoster=['typhlosion','lucario','milotic','gardevoir','dragonite','gengar']
  return titleRoster
 }
 const pool=['pikachu','dragonite','lapras','arcanine','gengar','eevee','bulbasaur','charmander','squirtle','chikorita','cyndaquil','totodile','lucario','gardevoir','milotic','typhlosion','flygon','snorlax','gyarados','scizor','absol','umbreon','espeon','ampharos','charizard','blastoise','venusaur','garchomp','metagross','togekiss']
 const out=[]
 const copy=[...pool]
 while(out.length<6&&copy.length){
  out.push(copy.splice(Math.floor(Math.random()*copy.length),1)[0])
 }
 titleRoster=out
 return titleRoster
}
const DEMO_HOF_RECORD={
 id:'demo-hof',date:'2026-12-25',name:'골드',avatar:'ethan',trainerId:'48291',timeMs:1294000,
 championId:'cynthia',championNameKo:'챔피언 난천',difficulty:'관장 급',factionNameKo:'로켓단',badgeType:'fire',
 team:[
  {id:'typhlosion',nameKo:'블레이범',level:70,gender:'male',types:['fire'],abilityNameKo:'맹화',heldId:'choice-specs',heldNameKo:'구애안경',moves:[{nameKo:'분화',type:'fire'},{nameKo:'화염방사',type:'fire'}]},
  {id:'lucario',nameKo:'루카리오',level:68,gender:'male',types:['fighting','steel'],abilityNameKo:'정신력',heldId:'life-orb',heldNameKo:'생명의구슬',moves:[{nameKo:'인파이트',type:'fighting'},{nameKo:'불릿펀치',type:'steel'}]},
  {id:'milotic',nameKo:'밀로틱',level:66,gender:'female',types:['water'],abilityNameKo:'이상한비늘',heldId:'focus-sash',heldNameKo:'기합의띠',moves:[{nameKo:'파도타기',type:'water'},{nameKo:'냉동빔',type:'ice'}]},
  {id:'gardevoir',nameKo:'가디안',level:65,gender:'female',types:['psychic','fairy'],abilityNameKo:'트레이스',heldId:'focus-sash',heldNameKo:'기합의띠',moves:[{nameKo:'문포스',type:'fairy'},{nameKo:'사이코키네시스',type:'psychic'}]},
  {id:'dragonite',nameKo:'망나뇽',level:67,gender:'male',types:['dragon','flying'],abilityNameKo:'멀티스케일',heldId:'life-orb',heldNameKo:'생명의구슬',moves:[{nameKo:'신속',type:'normal'},{nameKo:'역린',type:'dragon'}]},
  {id:'gengar',nameKo:'팬텀',level:64,gender:'male',types:['ghost','poison'],abilityNameKo:'저주받은바디',heldId:'life-orb',heldNameKo:'생명의구슬',moves:[{nameKo:'섀도볼',type:'ghost'},{nameKo:'오물폭탄',type:'poison'}]}
 ]
}
const TUTORIAL_TOPICS=['탐색','아이템 사용','도구 건네주기','아이템 판매','아이템 구매','이동','날씨 시스템','전투 규칙 이해','야생 포켓몬 전투','포획','악의 조직 전투','플레이어 조우','관장전','전설 이벤트']
const TUTORIAL_SCENARIO=[
 {id:'intro',topic:'개요',panel:'stage',title:'튜토리얼에 오신 것을 환영합니다!',body:'서바이벌 아일랜드는 8명의 트레이너가 섬을 누비며 성장하고 최종 우승자를 가리는 실시간 포켓몬 서바이벌 게임입니다. 지금부터 14가지 핵심 시스템을 하나씩 직접 조작하며 배워봅시다. (조작 전까지 시간은 일시정지됩니다)',prompt:'아래 [튜토리얼 시작 ▶] 버튼을 눌러 첫 번째 실습을 시작하세요.',selector:'[data-a="tut-continue"]',cta:'튜토리얼 시작 ▶'},
 {id:'search',topic:'탐색',panel:'action',title:'1. 지역 탐색 (Search)',body:'기본 자동 탐색은 4초에 스태미너 8을 씁니다. 날씨와 선두 특성에 따라 달라집니다. 대기 포켓몬도 클릭하면 필드 기술을 쓸 수 있어요. 휴식으로 회복하고 전투 중에는 스태미너가 고정됩니다. 탐색하면, 야생 포켓몬 조우·도구 파밍·지역 이벤트·트레이너 조우가 발생합니다. 먼저 직접 지역을 탐색해 아이템을 찾아봅시다.',prompt:'하단 중앙의 강조된 [🔍 탐색 시작하기] 버튼을 누르세요.',selector:'[data-a="tut-search"]'},
 {id:'use-item',topic:'아이템 사용',panel:'bag',title:'2. 아이템 사용',body:'방금 탐색 중 야생의 기습을 살짝 받아 HP가 줄었고, 상처약과 진주·기합의띠를 얻었습니다! 우측 가방에서 회복약이나 사탕 등 소모품을 클릭하면 사용/장착/판매 메뉴가 열립니다.',prompt:()=>!pop?'우측 가방에서 [상처약]을 클릭하세요.':!pop.mode?'열린 메뉴에서 [사용한다] 버튼을 클릭하세요.':'회복할 포켓몬을 클릭하세요.',selector:()=>!pop?'[data-a="item:potion"]':!pop.mode?'[data-a="manual"]':'[data-a="recipient:'+p.team[0].uid+'"]'},
 {id:'give-item',topic:'도구 건네주기',panel:'bag',title:'3. 도구 건네주기 (장착)',body:'지닐 수 있는 도구(기합의띠, 먹다남은음식, 구애 시리즈 등)는 포켓몬에게 건네주어 장착할 수 있습니다. 가방에서 [건네준다]를 누르거나, 포켓몬 카드 위로 드래그해도 즉시 장착됩니다.',prompt:()=>!pop?'우측 가방에서 [기합의띠]를 클릭하세요.':!pop.mode?'열린 메뉴에서 [건네준다] 버튼을 클릭하세요.':'기합의띠를 장착할 포켓몬을 클릭하세요.',selector:()=>!pop?'[data-a="item:focus-sash"]':!pop.mode?'[data-a="give"]':'[data-a="recipient:'+p.team[0].uid+'"]'},
 {id:'sell-item',topic:'아이템 판매',panel:'bag',title:'4. 아이템 판매 & 환금',body:'진주·큰진주·금구슬 같은 환금 도구나 남는 도구는 [판매] 모드에서 클릭해 예약한 뒤 확정 판매하여 코인(P)을 벌 수 있습니다.',prompt:()=>bagMode!=='sell'?'가방 상단의 [판매] 버튼을 누르세요.':!sellCart.pearl?'판매 목록에서 [진주]를 클릭해 예약하거나 [환금 일괄 판매]를 누르세요.':'[판매 확정] 버튼을 눌러 진주를 판매하세요.',selector:()=>bagMode!=='sell'?'[data-a="bag-mode:sell"]':!sellCart.pearl?'[data-a="sell-add:pearl"],[data-a="sell-treasures"]':'[data-a="sell-confirm"]'},
 {id:'buy-item',topic:'아이템 구매',panel:'bag',title:'5. 아이템 구매',body:'진주를 팔아 100 P가 모였습니다! 상점에서는 지역과 페이즈(1~5페이즈)에 따라 몬스터볼·회복약·장비·특수 도구를 구입할 수 있습니다.',prompt:'상점 아래 [구매] 목록에서 [몬스터볼]을 구매해 보세요.',selector:'[data-a="buy:poke-ball"]'},
 {id:'move',topic:'이동',panel:'map',title:'6. 섬 지도 & 지역 이동',body:'서바이벌 아일랜드는 20개 지역으로 이루어져 있습니다. 주황색은 곧 폐쇄될 지역, 어두운 색은 금지구역입니다. 현재 위치와 연결된 밝은 색 지역을 눌러 이동할 수 있습니다.',prompt:()=>{const dest=g.zones[tut.moveTargetIdx];return '우측 섬 지도에서 밝은 색 인접 지역 ['+(dest?.nameKo||'인접 지역')+']을 클릭해 이동하세요.'},selector:()=>'[data-a="move:'+tut.moveTargetIdx+'"]'},
 {id:'weather',topic:'날씨 시스템',panel:'stage',title:'7. 날씨 & 필드 시스템',body:'지금 지역에 비(🌧️)가 내리고 있습니다! 지도 아이콘과 화면 연출로 날씨를 확인할 수 있습니다. [쾌청] 불꽃 1.2× / [비] 물 1.2× / [모래바람] 바위 특방↑ / [싸라기눈] 얼음 방어↑ / [눈보라] 매 턴 피해 효과가 적용되며, 각 지역 고유 필드 보정도 존재합니다.',prompt:'상단 화면과 지도의 🌧️ 비 표시를 확인한 뒤 [확인하고 다음 ▶]을 누르세요.',selector:'[data-a="tut-continue"]',cta:'확인하고 다음 ▶'},
 {id:'battle-rules',topic:'전투 규칙 이해',panel:'stage',title:'8. Battle 2.0 전투 규칙 이해',body:'Battle 2.0에서는 포켓몬마다 2개의 기술로 직접 승부합니다! 포켓몬과 같은 타입 기술에는 자속 1.2× 보너스가 붙고, 물리/특수/변화 구분과 상성 배율이 적용됩니다. 레벨업 시 [떠올림]으로 자력기를 교체하거나 만능 TM·특성 패치로 전력을 다듬을 수 있으며, 교전 중에는 10초 안에 기술·교체·도구·도주를 선택합니다.',prompt:'이브이 카드의 상성 배율과 액션 바의 기술 2개를 살핀 뒤 [전투 해보기 ▶]를 누르세요.',selector:'[data-a="tut-continue"]',cta:'전투 해보기 ▶'},
 {id:'wild-battle',topic:'야생 포켓몬 전투',panel:'action',title:'9. 야생 포켓몬 전투',body:'액션 바의 기술 버튼(2개 중 선택)을 눌러 상대를 공격하세요! 다른 포켓몬을 선택하고 [교체]를 누르면 출전 포켓몬이 바뀌며, 스피드가 빠르면 선공합니다.',prompt:'하단 액션 바의 첫 번째 기술 버튼을 눌러 이브이를 공격하세요.',selector:'[data-a="mv:0"],[data-a="confirm"]'},
 {id:'capture',topic:'포획',panel:'bag',title:'10. 포켓몬 포획',body:'상대 체력을 깎아 놓으니 포획 확률(가방 아이콘 옆 %)이 크게 올랐습니다! 야생전에서는 가방의 몬스터볼을 누르면 즉시 볼을 던져 동료로 영입할 수 있습니다. (6마리가 꽉 차면 교체 확인 팝업이 뜹니다)',prompt:'우측 가방에서 [몬스터볼]을 클릭해 이브이를 포획하세요!',selector:'[data-a="item:poke-ball"],[data-a="item:great-ball"],[data-a="item:ultra-ball"]'},
 {id:'villain',topic:'악의 조직 전투',panel:'stage',title:'11. 악의 조직 조우 및 토벌',body:'매 판 특정 악의 조직(로켓단 등)이 등장하며 조무래기→간부→보스가 지역을 배회합니다. 악의 조직과는 1:1 트레이너 룰로 싸우며, [도망간다]로 회피할 수도 있습니다.',prompt:'하단의 기술 버튼을 눌러 로켓단 조무래기를 쓰러뜨리세요.',selector:'[data-a="mv:0"],[data-a="attack"]'},
 {id:'pvp',topic:'플레이어 조우',panel:'stage',title:'12. 다른 트레이너 (PvP) 조우',body:'같은 지역을 탐색하다 보면 다른 플레이어(또는 AI)와 마주칩니다. 포획할 수 없는 트레이너전에서는 기술·교체·도구·도주 중 한 행동을 선택합니다. 교전이 끝나면 서로 5초간 교전 보호를 얻습니다.',prompt:'기술 버튼을 눌러 라이벌 트레이너와 한 턴을 겨루세요.',selector:'[data-a="mv:0"],[data-a="confirm"]'},
 {id:'gym-start',topic:'관장전',panel:'action',title:'13. 체육관 관장 도전',body:'중반 이후 각 지역에 체육관 4곳이 열립니다. [관장 도전]은 6마리 풀파티 1:1 룰로 진행되며, 최초 격파 시 220 P와 해당 타입 위력 +5 배지(1인 1개 한정)를 획득합니다.',prompt:'하단 중앙의 [🏅 노말 관장 도전 · 관장 청목] 버튼을 누르세요.',selector:'[data-a="gym-challenge"]'},
 {id:'gym-battle',topic:'관장전',panel:'action',title:'14. 관장전 & 최종 결전 1:1 룰',body:'관장전과 최후의 결전은 6마리 전체 파티를 쓰며 [기술 2개 / 교체 / 도구 사용] 중 하나를 선택해 턴제로 겨룹니다. 출전 포켓몬이 상대를 공격하거나 교체·회복으로 승리를 노리세요!',prompt:'하단의 기술 버튼을 눌러 관장 청목을 격파하세요! (상대가 남으면 한 번 더 공격)',selector:'[data-a="mv:0"],[data-a="attack"]'},
 {id:'legendary',topic:'전설 이벤트',panel:'action',title:'15. 전설의 포켓몬 이벤트',body:'경기 중 붉은 테두리 지역에 강력한 전설/환상 포켓몬이 출현합니다! 하이퍼볼로 포획해 전력으로 삼거나, 쓰러뜨려 막대한 경험치·특수 보상을 챙길 수 있습니다.',prompt:()=>!p.fight?.wild?'하단의 [✦ 전설의 포켓몬 조우하기] 버튼을 누르세요.':'가방의 [하이퍼볼]을 던져 포획하거나 기술 버튼으로 쓰러뜨리세요!',selector:()=>!p.fight?.wild?'[data-a="tut-legend"]':'[data-a="item:ultra-ball"],[data-a="mv:0"],[data-a="confirm"]'},
 {id:'complete',topic:'완료',panel:'stage',title:'튜토리얼 완료!',body:'수고하셨습니다! 모든 핵심 시스템을 마스터했습니다. 이제 자유롭게 솔로 모드나 멀티플레이에서 우승과 전당등록에 도전해 보세요!',prompt:'중앙 완료 창에서 다음 행동을 선택하세요.',selector:'[data-a="tut-finish-play"]'}
]
const TUTORIAL_GUIDES={
 intro:{goal:'서바이벌 아일랜드의 기본 규칙과 화면 구성을 익힐 준비를 한다.',tip:['8인 실시간 생존전 · 20개 구역','조작 전까지 시간은 일시정지','강조된 버튼만 따라 눌러 진행']},
 search:{goal:'현재 지역을 탐색해 아이템을 파밍하는 법을 익힌다.',tip:['탐색 4초 · 스태미너 8 소모','야생·도구·NPC·트레이너 조우','휴식으로 스태미너 회복']},
 'use-item':{goal:'가방의 회복 도구를 꺼내 다친 파트너를 치료한다.',tip:['가방 클릭 → [사용한다] → 대상 선택','전투 중에도 1턴 소비로 사용 가능','상처약은 HP를 즉시 회복']},
 'give-item':{goal:'지닐 수 있는 도구(기합의띠)를 파트너에게 장착한다.',tip:['가방 → [건네준다] 또는 드래그 장착','기합의띠는 풀피 일격 KO 방지','전투 종료 후 소모품 일부 복구']},
 'sell-item':{goal:'환금 도구(진주)를 판매해 코인(P)을 확보한다.',tip:['[판매] 탭에서 좌클릭 +1 예약','우클릭으로 개별 예약 취소 가능','[판매 확정] 시 즉시 코인 입금']},
 'buy-item':{goal:'벌어들인 코인으로 상점에서 몬스터볼을 구입한다.',tip:['지역·페이즈별 상점 품목 상이','배낭 24칸 초과 시 구매 불가','기합의띠 등 고급 장비는 고가']},
 move:{goal:'섬 지도를 보고 인접한 안전 구역으로 이동한다.',tip:['주황 테두리는 폐쇄 임박 지역','어두운 지역은 금지구역(탈락 위험)','밝은 인접 노드를 눌러 이동']},
 weather:{goal:'날씨·필드·룸 효과가 전투에 주는 변화를 확인한다.',tip:['쾌청 불꽃↑ · 비 물↑ · 모래 바위 특방↑','지역 날씨/필드/룸은 실시간 공유','상단 공유 바에서 상태 확인 가능']},
 'battle-rules':{goal:'Battle 2.0의 2기술·자속 1.2×·턴 제한 규칙을 이해한다.',tip:['포켓몬당 기술 2개 · 자속 1.2×','레벨업 시 [떠올림]으로 자력기 교체','만능 TM · 특성 패치로 전력 커스텀']},
 'wild-battle':{goal:'Battle 2.0 기술 버튼으로 야생 이브이를 공격해 본다.',tip:['액션 바의 기술 2개 중 직접 선택','물리/특수 아이콘과 상성 ◎/○/△/× 확인','스피드가 높은 쪽이 선공']},
 capture:{goal:'HP가 낮아진 야생 포켓몬에게 몬스터볼을 던져 포획한다.',tip:['체력이 낮을수록 포획 확률 상승','야생전 가방 아이콘 옆에 확률(%) 표시','6마리 가득 시 교체 확인창 등장']},
 villain:{goal:'섬을 배회하는 악의 조직 조무래기와 1:1 승부를 치른다.',tip:['조무래기 → 간부 → 보스 순 등장','도망간다 버튼으로 회피 가능','토벌 시 코인과 보상 획득']},
 pvp:{goal:'다른 트레이너(PvP)와의 실시간 조우 전투를 체험한다.',tip:['트레이너전은 포획 불가','기술/교체/도구/도주 중 선택','종료 후 5초 교전 보호 부여']},
 'gym-start':{goal:'지역에 열린 체육관에 입장해 관장전을 시작한다.',tip:['6마리 풀파티 1:1 공식 룰','최초 격파 시 220 P + 배지(+5)','1인 1배지 한정 소유']},
 'gym-battle':{goal:'관장 청목의 파티를 쓰러뜨리고 체육관 배지를 얻는다.',tip:['공격·교체·도구 사용으로 승부','출전 포켓몬 상성 유리하게 유지','기절 전 미리 교체하는 게 핵심']},
 legendary:{goal:'붉은 테두리 전설 출현 이벤트에서 썬더를 포획하거나 격파한다.',tip:['하이퍼볼로 포획 시 강력한 전력 합류','토벌해도 대량 XP와 특수 보상','제한 시간 지나면 소멸']},
 complete:{goal:'모든 14가지 핵심 시스템 실습을 완료하고 실전에 출격한다.',tip:['이제 솔로/멀티 우승에 도전 가능','최후 1인은 챔피언의 방 진출','우승 후 전당등록 기록 영구 보존']}
}
const dropSig=r=>r?.drop?[Math.max(0,Math.ceil(r.drop.remainingMs/1000)),r.drop.selected,r.drop.confirmed,r.drop.confirmedCount,r.drop.totalHumans].join('/'):''
function currentTutSpec(){return tut?TUTORIAL_SCENARIO[tut.step]:null}
function tutorialStepTarget(){
 const s=currentTutSpec()
 if(!s)return ''
 return typeof s.selector==='function'?s.selector():(s.selector||'')
}
function tutorialStepPrompt(){
 const s=currentTutSpec()
 if(!s)return ''
 return typeof s.prompt==='function'?s.prompt():(s.prompt||'')
}
function nudgeTutorial(){
 audio('error')
 if(tut){tut.nudge=Date.now()+900}
 draw()
}
function prepareTutorialStep(){
 if(!tut||!p||g.done)return
 const s=currentTutSpec()
 if(!s)return
 setBagMode(s.id==='buy-item'?'buy':'bag')
 pop=null;place=null;item=null;ball=null
 const lead=p.team[0]
 if(s.id==='intro'){
  g.tutorialScripted=true
  lead.level=14;g.refresh(lead);lead.hp=lead.max;lead.held=null;lead.status={}
  p.bag={'poke-ball':2,'potion':1};p.coins=0;p.region.weather='normal'
  for(const u of g.players)if(u!==p&&u.region===p.region){
   const alt=g.zones.find(z=>z!==p.region&&!z.closed)
   if(alt)u.region=alt
  }
  tut.waiting=true
 }else if(s.id==='search'){
  g.tutorialSearchHook=player=>{
   player.bag.pearl=(player.bag.pearl||0)+1
   player.bag['focus-sash']=(player.bag['focus-sash']||0)+1
   lead.hp=Math.max(1,Math.floor(lead.max*.65))
   g.note('탐색 성공! 진주, 기합의띠 발견! (야생 기습으로 HP 감소)','loot',player)
   g.scenes.push({kind:'loot',id:'pearl',audience:[player.i]})
   tut.searchDone=true
  }
  tut.searchDone=false
  tut.waiting=true
 }else if(s.id==='use-item'){
  if(!p.bag.potion)p.bag.potion=1
  if(lead.hp>=lead.max)lead.hp=Math.max(1,Math.floor(lead.max*.65))
  tut.waiting=true
 }else if(s.id==='give-item'){
  lead.hp=lead.max
  if(!p.bag['focus-sash']&&!lead.held)p.bag['focus-sash']=1
  tut.waiting=true
 }else if(s.id==='sell-item'){
  if(!p.bag.pearl)p.bag.pearl=1
  tut.waiting=true
 }else if(s.id==='buy-item'){
  setBagMode('buy')
  p.coins=Math.max(p.coins,100)
  tut.boughtCount=0
  tut.waiting=true
 }else if(s.id==='move'){
  p.stamina2=Math.max(p.stamina2,g.g.stamina.walkCost*2)
  setBagMode('bag')
  const nid=p.region.neighborIds.find(id=>!g.zone.get(id).closed)||p.region.neighborIds[0]
  tut.moveTargetIdx=Math.max(0,g.zones.findIndex(z=>z.id===nid))
  tut.moveOrigin=p.region.id
  tut.waiting=true
 }else if(s.id==='weather'){
  p.region.weather='rain'
  tut.waiting=true
 }else if(s.id==='battle-rules'){
  for(const m of p.team){m.hp=m.max;m.status={}}
  const w=g.create('eevee',10,{held:null})
  w.region=p.region;w.expiry=g.time+999999;w.noFlee=true;w.tutorialGuaranteedCatch=true
  w.tutorialMinHp=Math.max(8,Math.floor(w.max*.25))
  g.wild.push(w)
  g.encounter(p,null,w)
  tut.waiting=true
 }else if(s.id==='wild-battle'){
  tut.wildSeqStart=p.fight?.sequence||0
  tut.waiting=true
 }else if(s.id==='capture'){
  if(p.fight?.wild)p.fight.wild.tutorialMinHp=0
  if(!p.bag['poke-ball']&&!p.bag['great-ball']&&!p.bag['ultra-ball'])p.bag['poke-ball']=2
  tut.waiting=true
 }else if(s.id==='villain'){
  for(const m of p.team){m.hp=m.max;m.status={}}
  if(lead.level<16){lead.level=16;g.refresh(lead);lead.hp=lead.max}
  g.faction=d.phase4?.factions?.find(f=>f.id==='rocket')||g.faction
  const grunt={id:'tut-grunt',rank:'grunt',nameKo:'로켓단 조무래기',avatar:'rocketgrunt',bgmTeam:'rocket',bgmId:'',region:p.region,team:[g.create('rattata',10,{held:null})],lock:null,spawnedAt:g.time}
  grunt.team[0].max=Math.min(grunt.team[0].max,28);grunt.team[0].hp=grunt.team[0].max
  g.villains=[grunt]
  g.encounterVillain(p,grunt)
  tut.waiting=true
 }else if(s.id==='pvp'){
  for(const m of p.team){m.hp=m.max;m.status={}}
  const rival=g.players.find(u=>u!==p&&!u.out)
  if(rival){
   if(rival.fight)g.endFight(rival.fight)
   g.cancelAction(rival)
   rival.region=p.region;rival.rest=0
   rival.team=[g.create(g.options[1],11,{held:null})]
   rival.team[0].max=Math.min(rival.team[0].max,35);rival.team[0].hp=rival.team[0].max
   if(p.fight)g.endFight(p.fight)
   g.cancelAction(p);p.rest=0;p.hidden=0
   g.encounter(p,rival)
  }
  tut.waiting=true
 }else if(s.id==='gym-start'){
  for(const m of p.team){m.hp=m.max;m.status={}}
  if(lead.level<18){lead.level=18;g.refresh(lead);lead.hp=lead.max}
  g.gmaxRaid=null;p.badgeType=null
  const larry=d.gymLeadersById?.get('larry')
  g.activeGyms=[{regionId:p.region.id,gymId:'larry',type:'normal',typeKo:'노말',badgeId:'badge-normal',nameKo:larry?.nameKo||'관장 청목',avatar:larry?.avatar||'larry',gen:9,cleared:false,clearedBy:null,lockedBy:null,tutorialTeam:['lechonk','wooloo'],tutorialLevel:10,tutorialMaxHp:26}]
  tut.waiting=true
 }else if(s.id==='gym-battle'){
  tut.waiting=true
 }else if(s.id==='legendary'){
  for(const m of p.team){m.hp=m.max;m.status={}}
  p.bag['ultra-ball']=Math.max(p.bag['ultra-ball']||0,2)
  const leg=Object.assign(g.create('zapdos',14,{held:null}),{region:p.region,expiry:g.time+999999,noFlee:true,tutorialGuaranteedCatch:true,event:{pokemonId:'zapdos',category:'subLegendary',rewardItemId:'leftovers'}})
  leg.max=Math.min(leg.max,55);leg.hp=leg.max
  g.wild.push(leg)
  g.scenes.push({kind:'legend',region:p.region,species:leg.spec})
  tut.legMon=leg;tut.legDone=false
  tut.waiting=true
 }else if(s.id==='complete'){
  tut.complete=true
  tut.waiting=true
 }
}
function checkTutorialAdvance(){
 if(!tut||!p||g.done||movie)return false
 const s=currentTutSpec()
 if(!s)return false
 const lead=p.team[0]
 let advance=false
 if(s.id==='search'&&tut.searchDone&&!p.busy)advance=true
 else if(s.id==='use-item'&&!p.busy&&lead.hp>=lead.max)advance=true
 else if(s.id==='give-item'&&lead.held)advance=true
 else if(s.id==='sell-item'&&!p.bag.pearl)advance=true
 else if(s.id==='buy-item'&&tut.boughtCount>0){setBagMode('bag');advance=true}
 else if(s.id==='move'&&p.region.id!==tut.moveOrigin&&!p.busy)advance=true
 else if(s.id==='wild-battle'&&(p.fight?.sequence>tut.wildSeqStart||!p.fight))advance=true
 else if(s.id==='capture'&&!p.fight)advance=true
 else if(s.id==='villain'&&!p.fight)advance=true
 else if(s.id==='pvp'&&(!p.fight||p.fight.sequence>0)){if(p.fight)g.endFight(p.fight);advance=true}
 else if(s.id==='gym-start'&&p.fight?.league)advance=true
 else if(s.id==='gym-battle'&&!p.fight&&p.badgeType)advance=true
 else if(s.id==='legendary'&&tut.legEncountered&&!p.fight)advance=true
 if(!advance)return false
 if(tut.step<TUTORIAL_SCENARIO.length-1){
  tut.step++
  prepareTutorialStep()
  return true
 }
 return false
}
function tutorialAllows(a,id){
 if(!tut||tut.complete)return true
 if(['sound-toggle','sound-reset','mute','battle-map-toggle','battle-bag-toggle','battle-info','battle-info-modal-open','battle-info-close','dex','itemsDex','tut-skip','tut-finish-play','tut-min','home'].includes(a))return true
 if(!tut.waiting)return false
 const s=currentTutSpec()
 if(!s)return true
 if(s.id==='intro'||s.id==='weather'||s.id==='battle-rules')return a==='tut-continue'
 if(s.id==='search')return a==='tut-search'
 if(s.id==='use-item')return !pop?(a==='item'&&id==='potion'):!pop.mode?(a==='manual'):(a==='recipient')
 if(s.id==='give-item')return !pop?(a==='item'&&id==='focus-sash'):!pop.mode?(a==='give'):(a==='recipient')
 if(s.id==='sell-item')return bagMode!=='sell'?(a==='bag-mode'&&id==='sell'||a==='shop'):((a==='sell-add'&&id==='pearl')||a==='sell-confirm'||a==='sell-treasures'||(a==='sell'&&id==='pearl'))
 if(s.id==='buy-item')return a==='buy'&&(id==='poke-ball'||id==='potion')
 if(s.id==='move')return a==='move'&&+id===tut.moveTargetIdx
 if(s.id==='wild-battle')return a==='mv'||a==='confirm'||a==='pick'
 if(s.id==='capture')return (a==='item'||a==='qball')&&it(id)?.category==='ball'
 if(s.id==='villain')return ['mv','attack','switch','pick','item','manual','recipient','nature'].includes(a)
 if(s.id==='pvp')return a==='mv'||a==='confirm'||a==='pick'
 if(s.id==='gym-start')return a==='gym-challenge'
 if(s.id==='gym-battle')return ['mv','attack','switch','pick','item','manual','recipient','nature'].includes(a)
 if(s.id==='legendary')return !p.fight?.wild?(a==='tut-legend'):(((a==='item'||a==='qball')&&it(id)?.category==='ball')||a==='mv'||a==='confirm'||a==='pick')
 return true
}
function positionTutorialCard(){
 const card=root.querySelector?.('.tutorial-card')
 if(!card||!card.style||typeof window==='undefined')return
 const s=currentTutSpec()
 if(!s)return
 const vw=gameWidth()||1280,vh=gameHeight()||720
 if(vw<=900){
  card.style.left='';card.style.top='';card.style.right='';card.style.bottom='';card.style.transform=''
  return
 }
 const cw=card.offsetWidth||350,ch=card.offsetHeight||210
 const targetSel=tutorialStepTarget()
 const targetEl=(targetSel&&root.querySelector?.(targetSel))||root.querySelector?.('#'+s.panel)
 const tr=logicalBox(targetEl?.getBoundingClientRect?.())
 if(!tr||tr.width<=0||tr.height<=0){
  card.style.left='16px';card.style.bottom='16px';card.style.top='';card.style.right='';card.style.transform=''
  return
 }
 const stageEl=$('#stage'),sr=logicalBox(stageEl?.getBoundingClientRect?.())
 const pad=14,gap=14
 const clamp=(x,y)=>[Math.max(pad,Math.min(vw-cw-pad,x)),Math.max(54,Math.min(vh-ch-pad,y))]
 const candidates=[
  [tr.left-cw-gap,Math.min(tr.top,vh-ch-pad)],
  [tr.right+gap,Math.min(tr.top,vh-ch-pad)],
  [Math.min(tr.left,vw-cw-pad),tr.top-ch-gap],
  [Math.min(tr.left,vw-cw-pad),tr.bottom+gap]
 ]
 if(sr&&sr.width>0&&sr.height>0)candidates.push([sr.left+14,sr.bottom-ch-12],[sr.right-cw-14,sr.top+42])
 const overlaps=(x,y)=>!(x+cw+6<=tr.left||x>=tr.right+6||y+ch+6<=tr.top||y>=tr.bottom+6)
 let chosen=null
 for(const [rx,ry] of candidates){
  const [cx,cy]=clamp(rx,ry)
  if(!overlaps(cx,cy)){chosen=[cx,cy];break}
 }
 if(!chosen)chosen=sr&&sr.width>0?[Math.max(pad,sr.left+14),Math.max(54,sr.top+42)]:[16,Math.max(54,vh-ch-16)]
 card.style.left=Math.round(chosen[0])+'px'
 card.style.top=Math.round(chosen[1])+'px'
 card.style.right='auto'
 card.style.bottom='auto'
 card.style.transform='none'
}
function applyTutorialHighlights(){
 const selStr=(tut&&!room&&!g.done&&!movie&&!tut.complete)?tutorialStepTarget():''
 for(const old of root.querySelectorAll?.('.tut-spot')||[])old.classList?.remove?.('tut-spot')
 if(selStr&&root.querySelectorAll){
  for(const el of root.querySelectorAll(selStr)){
   if(!el.disabled)el.classList?.add?.('tut-spot')
  }
 }
 positionTutorialCard()
}
function tutorialCardHtml(){
 const s=currentTutSpec()
 if(!s||tut.complete)return ''
 const total=TUTORIAL_SCENARIO.length-1,pct=Math.round((tut.step/total)*100)
 const nudging=tut.nudge&&tut.nudge>Date.now()
 const prompt=tutorialStepPrompt()
 const foldBtn=btn('tut-min',tutMin?'펼치기':'접기',false,false,'copy-btn')
 return `<aside class="tutorial-card${nudging?' tut-nudge':''}${tutMin?' is-min':''}"><div class="tut-head"><span class="tut-step">📘 ${tut.step+1} / ${total+1} · ${esc(s.topic)}</span><div class="tut-head-btns">${foldBtn}${btn('tut-skip','종료',false,false,'copy-btn')}</div></div>
 <div class="tut-progress"><div style="width:${pct}%"></div></div>
 <strong>${esc(s.title)}</strong>${tutMin?'':'<p>'+esc(s.body)+'</p>'}
 <div class="tut-mission active"><span>▶ ${esc(nudging?'강조된 버튼을 먼저 조작해 주세요!':prompt)}</span></div>
 ${s.cta?`<div class="tut-actions">${btn('tut-continue',esc(s.cta),false,false,'gold tut-spot')}</div>`:''}</aside>`
}
function tutorialCompleteModal(){
 return `<div class="shade"><section class="tut-complete-modal"><h2>🎓 튜토리얼 마스터 완료!</h2>
 <p class="drop-hint">서바이벌 아일랜드의 14가지 핵심 규칙과 조작을 모두 직접 익혔습니다.</p>
 <div class="tut-complete-grid">${TUTORIAL_TOPICS.map(t=>`<span class="tut-badge-ok">✓ ${esc(t)}</span>`).join('')}</div>
 <div class="row">${btn('home','메인 로비로')}${btn('tut-finish-play','실전 솔로 모드 시작 ▶',false,false,'gold')}</div></section></div>`
}
const LAN_CODES=[
 {code:'LAN-H01',side:'호스트',title:'Play.html 직접 실행 상태로 LAN 방 생성',cause:'Play.html 파일을 직접 열어 방 만들기를 눌렀거나, 호스트 IP:포트가 비어 있습니다.',hostTip:'호스트는 반드시 SurvivalIsland.exe(또는 Play.cmd)를 실행해 로컬 서버를 켠 뒤 방을 만들어야 합니다.',guestTip:'게스트는 SurvivalIsland.exe(또는 Play.html/Play.cmd)에서 호스트에게 받은 IPv4:포트를 입력해 참가합니다.'},
 {code:'LAN-H02',side:'호스트',title:'외부 LAN IPv4 주소 미감지',cause:'PC에 공유기(Wi-Fi/유선 랜) 또는 가상 LAN(Radmin VPN·하마치 등) IPv4 주소가 잡히지 않았습니다.',hostTip:'네트워크 연결(공유기 또는 VPN)을 확인한 뒤 방을 다시 열거나 Play.cmd 검은 창의 LAN 주소를 확인하세요.',guestTip:'호스트가 공유기/VPN에 연결된 뒤 새 IPv4 주소를 다시 받아 입력하세요.'},
 {code:'LAN-H03',side:'호스트',title:'로컬 서버 중단 또는 포트(8137) 충돌',cause:'게임 창/Play.cmd를 닫았거나, 다른 창/프로그램이 이미 8137 포트를 사용 중입니다.',hostTip:'게임 창(또는 Play.cmd)을 닫지 말고 유지하세요. 포트 충돌 오류 시 기존 실행 창을 닫거나 set SURVIVAL_PORT=8138 후 실행하세요.',guestTip:'호스트가 SurvivalIsland.exe(또는 Play.cmd)를 다시 켠 뒤 재시도하세요.'},
 {code:'LAN-H04',side:'호스트·공통',title:'참가자 연결 끊김 (15초 무응답)',cause:'참가자의 인터넷/Wi-Fi가 끊겼거나 절전·백그라운드로 응답이 15초 이상 중단됐습니다.',hostTip:'호스트 방화벽이나 공유기 안정성을 확인하고, 대기 중 끊긴 자리는 새로 재접속하거나 강퇴할 수 있습니다.',guestTip:'네트워크 연결을 확인하고 같은 호스트 주소와 방 코드로 다시 참가하세요.'},
 {code:'LAN-G01',side:'게스트',title:'호스트 주소 미입력',cause:'LAN 참가/생성 시 호스트 IPv4:포트 입력칸이 비어 있습니다.',hostTip:'준비 방 상단의 [주소 복사] 버튼으로 IPv4:포트를 복사해 게스트에게 전달하세요.',guestTip:'전달받은 주소(예: 192.168.0.10:8137)를 입력한 뒤 참가를 누르세요.'},
 {code:'LAN-G02',side:'게스트',title:'호스트 주소 형식 오류',cause:'주소에 공백·한글·오타가 있거나 포트 번호(1~65535) 형식이 올바르지 않습니다.',hostTip:'포트 포함 전체 주소(예: 192.168.0.10:8137)를 정확히 복사해 전달하세요.',guestTip:'http:// 없이 192.168.0.10:8137처럼 공백 없이 입력하세요.'},
 {code:'LAN-G03',side:'게스트',title:'호스트 서버 연결 거부 또는 도달 불가',cause:'호스트 방화벽 차단, SurvivalIsland.exe/Play.cmd 미실행, 다른 네트워크 대역, 또는 127.0.0.1 입력 오류입니다.',hostTip:'SurvivalIsland.exe 실행 유지 + Windows 방화벽에서 node.exe(또는 TCP 8137) 허용 + 127.0.0.1이 아닌 192.168.x.x/VPN 주소를 전달하세요. IP가 여러 개면 다른 주소도 시도하세요.',guestTip:'호스트와 같은 Wi-Fi/공유기 또는 같은 가상 LAN(Radmin VPN 등)에 연결됐는지 확인하고, 호스트 주소를 다시 확인하세요.'},
 {code:'LAN-G04',side:'게스트',title:'호스트 응답 시간 초과 (10초)',cause:'방화벽이 패킷을 조용히 차단하거나 공유기 AP 격리(게스트 Wi-Fi 격리)가 켜져 있습니다.',hostTip:'Windows 보안 → 방화벽에서 개인/공용 네트워크 node.exe 허용 및 공유기 AP 격리 해제를 확인하세요.',guestTip:'공용/게스트 Wi-Fi 대신 같은 내부망 또는 VPN을 사용하거나 Supabase 간편 멀티를 이용하세요.'},
 {code:'LAN-G05',side:'게스트',title:'HTTPS 페이지에서 HTTP LAN 접속 차단',cause:'HTTPS 웹 주소에서 열린 창은 브라우저 보안 정책상 로컬 HTTP LAN 서버에 직접 연결할 수 없습니다.',hostTip:'게스트에게 배포 폴더 안의 Play.html 또는 Play.cmd를 직접 실행하도록 안내하세요.',guestTip:'배포 폴더의 Play.html을 직접 열거나 Play.cmd로 실행해 접속하세요.'},
 {code:'LAN-G06',side:'게스트',title:'잘못된 포트 또는 다른 프로그램 응답',cause:'입력한 주소/포트(8137 등)에서 서바이벌 아일랜드 서버가 아닌 다른 프로그램이 응답하고 있습니다.',hostTip:'Play.cmd 콘솔에 표시된 실제 포트 번호(기본 8137, 변경 시 SURVIVAL_PORT)를 확인해 알려주세요.',guestTip:'호스트가 알려준 정확한 IP와 포트 번호를 다시 입력하세요.'},
 {code:'LAN-R01',side:'공통',title:'방을 찾을 수 없음 (404)',cause:'방 코드 오타, 방장 나가기, 전원 퇴장, 또는 호스트 서버가 재시작되어 방이 삭제됐습니다.',hostTip:'방 코드 [복사] 버튼으로 정확한 8자리 코드를 다시 공유하세요. 방장이 나가면 대기 방은 즉시 닫힙니다.',guestTip:'대소문자 구분 없이 8자리 방 코드를 정확히 입력했는지 확인하세요.'},
 {code:'LAN-R02',side:'공통',title:'정원 초과 또는 이미 시작된 방 (409/503)',cause:'8명이 모두 찼거나 이미 경기가 시작된 방에 참가하려 했습니다.',hostTip:'대기 중인 새 방을 만들거나 빈자리를 확인한 뒤 안내하세요.',guestTip:'다른 대기 방에 참가하거나 경기 종료 후 다시 참가하세요.'},
 {code:'LAN-R03',side:'공통',title:'참가 세션 만료 또는 강퇴 (403)',cause:'세션 토큰이 일치하지 않거나, 대기실 타임아웃(45초)·방장 강퇴로 자리에서 제외됐습니다.',hostTip:'강퇴가 아니라면 방 코드가 맞는지 확인하고 새로 참가하도록 안내하세요.',guestTip:'세션이 만료됐으므로 방 코드로 다시 참가하세요.'},
 {code:'LAN-R04',side:'공통',title:'준비 미완료 또는 스타팅 미선택 (400/409)',cause:'스타팅을 고르지 않았거나 아직 [준비 완료]를 누르지 않은 참가자가 있습니다.',hostTip:'참가자 카드에서 모든 인원이 [준비 완료] 상태인지 확인한 뒤 경기 시작을 누르세요.',guestTip:'스타팅 포켓몬을 선택한 뒤 [준비 완료] 버튼을 눌러 주세요.'},
 {code:'LAN-R05',side:'공통',title:'요청 형식 오류 또는 버전 불일치 (400/405/413)',cause:'잘못된 요청 형식이나 서로 다른 버전의 파일로 접속했습니다.',hostTip:'호스트와 게스트가 모두 같은 버전(1.1.0) 배포 폴더를 실행 중인지 확인하세요.',guestTip:'최신 버전 파일로 새로고침(Ctrl+F5) 후 다시 접속하세요.'}
]
const lanErr=(code,message,status=0)=>Object.assign(new Error(message),{lanCode:code,status})
const isLoopbackOrigin=origin=>/^https?:\/\/(127\.0\.0\.1|localhost|\[::1\])(?::|$)/i.test(origin||'')
const activeLanCode=(explicit='')=>{
 const match=(explicit||roomError||room?.hostAlerts?.[0]?.code||'').match(/LAN-[HGR]\d{2}/)
 if(match)return match[0]
 if(hostInfoState==='no-lan')return 'LAN-H02'
 if(hostInfoState==='error')return 'LAN-H03'
 return ''
}
function markCopied(key){
 clearTimeout(copiedTimer)
 copiedKey=key
 copiedTimer=setTimeout(()=>{
  copiedKey=''
  if(room&&!p&&document.activeElement?.id!=='room-name')roomScreen()
 },1800)
 if(room&&!p&&document.activeElement?.id!=='room-name')roomScreen()
}
async function copyText(text,key){
 if(!text)return false
 let ok=false
 try{
  if(globalThis.navigator?.clipboard?.writeText){await navigator.clipboard.writeText(text);ok=true}
 }catch{}
 if(!ok&&typeof document.createElement==='function'&&document.body?.append){
  try{
   const ta=document.createElement('textarea')
   ta.value=text;ta.setAttribute?.('readonly','');ta.style.cssText='position:fixed;left:-9999px;top:0'
   document.body.append(ta)
   ta.select?.()
   ok=!!document.execCommand?.('copy')
   ta.remove?.()
  }catch{}
 }
 if(ok)markCopied(key)
 else globalThis.prompt?.('아래 내용을 직접 복사해 주세요.',text)
 return ok
}
function diagnosticSummary(){
 const alerts=(room?.hostAlerts||[]).map(a=>`${a.code}(${a.ip}/${a.op})`).join(', ')
 return [
  '서바이벌 아일랜드 1.6.0 LAN 진단',
  '프로토콜: '+(location.protocol||'unknown'),
  '방식: '+(room?(room.cloud?'Supabase':'LAN')+' · 역할: '+(room.seat===0?'호스트(방장)':'게스트(P'+(room.seat+1)+')'):roomTransport.toUpperCase()),
  room?.code?'방 코드: '+room.code:'',
  room?.origin?'서버 주소: '+room.origin:(roomHostInput?'입력 주소: '+roomHostInput:''),
  hostAddresses.length?'감지 LAN IP: '+hostAddresses.join(', '):'감지 LAN IP 없음 (상태: '+hostInfoState+')',
  roomError?'최근 오류: '+roomError:'',
  alerts?'호스트 측 오류 로그: '+alerts:''
 ].filter(Boolean).join('\n')
}
function openCredits(){
 helpDialog?.close?.()
 const dialog=document.createElement('dialog')
 helpDialog=dialog
 dialog.className='lan-help-dialog credits-dialog'
 document.body.append(dialog)
 dialog.innerHTML='<div class="detail-title"><b>저작권 · 라이선스 및 리소스 출처</b>'+btn('exit','닫기')+'</div>'+
 '<div class="lan-help-body credits-body">'+
 '<div class="credits-notice"><strong>비영리 팬게임 고지 (Non-Commercial Fan Game)</strong><p>본 게임(서바이벌 아일랜드)은 포켓몬스터를 기반으로 제작된 <b>비영리·무료 팬게임</b>이며, 상업적 이용·유료 배포·재판매를 금지합니다. Pokémon 및 관련 캐릭터·명칭·원작 그래픽·음원의 저작권은 <b>© Pokémon / Nintendo / Creatures Inc. / GAME FREAK inc.</b>에 있으며 공식 제휴·승인 작품이 아닙니다.</p></div>'+
 '<section class="lan-guide-block"><h3>주요 에셋 출처 및 라이선스</h3><div class="lan-code-list">'+
 '<article class="lan-code-item"><div class="lan-code-top"><span class="lan-code-badge">PokéRogue Assets</span><span class="lan-side-tag">CC BY-NC-SA 4.0 · CC0 1.0</span></div><p class="lan-code-cause">6~9세대·메가진화 도트 스프라이트, 기술 애니메이션 시트 및 효과음, 포켓몬 울음소리, BGM, UI 효과음 (`rogue.mjs` 파생 타이밍 데이터 포함)</p><div class="lan-code-tips"><div><b>출처</b> <a href="https://github.com/pagefaultgames/pokerogue-assets" target="_blank" rel="noopener noreferrer">github.com/pagefaultgames/pokerogue-assets</a></div><div><b>저작자 표기</b> PokéRogue Contributors · Gen 8 Animation Project (StCooler, DarrylBD99, WolfPP, ardicoozer, riddlemeree, Drake Baku) · Andr06 (REUSE.toml / CREDITS.md 준수)</div></div></article>'+
 '<article class="lan-code-item"><div class="lan-code-top"><span class="lan-code-badge">Pokémon Showdown</span><span class="lan-side-tag">Smogon Sprite Project</span></div><p class="lan-code-cause">1~5세대 정지/애니메이션 도트 스프라이트, 파티 미니 아이콘, 트레이너 스프라이트, 도구 아이콘, 타입 배지</p><div class="lan-code-tips"><div><b>출처</b> <a href="https://play.pokemonshowdown.com/sprites/gen5/" target="_blank" rel="noopener noreferrer">play.pokemonshowdown.com/sprites/gen5/</a> · <a href="https://github.com/smogon/sprites" target="_blank" rel="noopener noreferrer">github.com/smogon/sprites</a></div><div><b>권리 표기</b> 원작 스프라이트는 Nintendo / Game Freak / The Pokémon Company 자산이며, 후속 세대 및 커스텀 도트는 Smogon / Pokémon Showdown 커뮤니티 아티스트의 비영리 팬 창작물입니다.</div></div></article>'+
 '<article class="lan-code-item"><div class="lan-code-top"><span class="lan-code-badge">PokéAPI &amp; Galmuri</span><span class="lan-side-tag">Open Data · SIL OFL 1.1</span></div><p class="lan-code-cause">종족값·상성·성격·진화 메타데이터(PokéAPI) 및 Galmuri11/Galmuri14 픽셀 폰트(Minseo Lee)</p><div class="lan-code-tips"><div><b>출처</b> <a href="https://github.com/PokeAPI/pokeapi" target="_blank" rel="noopener noreferrer">github.com/PokeAPI/pokeapi</a> · Galmuri (SIL Open Font License 1.1)</div></div></article>'+
 '</div></section></div>'
 dialog.onclick=e=>{
  if(e.target===dialog)return dialog.close?.()
  const button=e.target.closest?.('button')
  if(button?.dataset?.a==='exit')dialog.close?.()
 }
 dialog.onclose=()=>{dialog.remove?.();if(helpDialog===dialog)helpDialog=null}
 dialog.showModal?.()
}
function openLanHelp(focus=''){
 helpDialog?.close?.()
 const activeCode=activeLanCode(focus)
 const dialog=document.createElement('dialog')
 helpDialog=dialog
 dialog.className='lan-help-dialog'
 document.body.append(dialog)
 dialog.innerHTML='<div class="detail-title"><b>LAN 서버 연결 도움말 · 오류 코드 안내</b>'+btn('copy-diag','진단 정보 복사',false,false,'copy-btn')+btn('exit','닫기')+'</div>'+
 '<div class="lan-help-body">'+
 (activeCode?'<div class="lan-active-banner">현재 감지된 오류 코드: <b>'+esc(activeCode)+'</b> — 아래 강조된 항목을 먼저 확인해 주세요.</div>':'')+
 '<section class="lan-guide-block"><h3>1. 빠른 연결 절차</h3><div class="lan-steps-grid">'+
 '<div><h4>호스트 (방 만드는 사람)</h4><ol><li>게임 폴더의 <b>SurvivalIsland.exe</b>(또는 Play.cmd)를 실행합니다. (경기 종료 전까지 창을 닫지 마세요)</li><li>게임 하단 멀티플레이에서 방식을 <b>LAN (IPv4:포트)</b>으로 두고 <b>방 만들기</b>를 누릅니다.</li><li>상단의 <b>방 코드 [복사]</b>와 <b>[주소 복사]</b> 버튼으로 코드·<code>IPv4:포트</code>를 친구에게 전달합니다.</li></ol></div>'+
 '<div><h4>게스트 (참가하는 사람)</h4><ol><li>배포 폴더의 <b>SurvivalIsland.exe</b>(또는 Play.html / Play.cmd)를 실행합니다.</li><li>멀티플레이 방식을 <b>LAN (IPv4:포트)</b>으로 선택하고, 받은 <b>IPv4:포트</b>와 <b>방 코드</b>를 입력합니다.</li><li><b>참가</b>를 누릅니다. <code>127.0.0.1</code>이나 <code>localhost</code>는 본인 PC 전용 주소이므로 입력하지 마세요.</li></ol></div>'+
 '</div></section>'+
 '<section class="lan-guide-block"><h3>2. 방화벽 · 네트워크 핵심 점검</h3><ul class="lan-checklist">'+
 '<li><b>Windows 방화벽</b>: 호스트 PC에서 처음 실행 시 <code>node.exe</code> 네트워크 허용 팝업이 뜨면 <b>개인/공용 모두 허용</b>해야 합니다. 막혔다면 Windows Defender 방화벽에서 <b>TCP 8137</b> 인바운드 허용을 추가하세요.</li>'+
 '<li><b>같은 네트워크 / 가상 LAN</b>: 두 PC가 같은 Wi-Fi·공유기에 연결돼 있어야 합니다. 서로 다른 집이면 <b>Radmin VPN / 하마치</b> 같은 가상 LAN을 켜고 해당 가상 IPv4 주소를 쓰거나, <b>Supabase (코드 간편)</b> 방식을 사용하세요.</li>'+
 '<li><b>공유기 AP 격리 &amp; 다중 IP</b>: 카페·학교·게스트 Wi-Fi는 기기 간 통신을 막을 수 있습니다. 호스트 주소가 여러 개 뜬다면 다른 <code>IPv4:포트</code>로 시도하세요.</li>'+
 '</ul></section>'+
 '<section class="lan-guide-block"><h3>3. 오류 코드별 점검 지침 (호스트 · 게스트)</h3><div class="lan-code-list">'+
 LAN_CODES.map(entry=>'<article class="lan-code-item'+(activeCode===entry.code?' is-focus':'')+'">'+
 '<div class="lan-code-top"><span class="lan-code-badge">'+entry.code+'</span><span class="lan-side-tag">'+entry.side+'</span><strong>'+esc(entry.title)+'</strong></div>'+
 '<p class="lan-code-cause">'+esc(entry.cause)+'</p>'+
 '<div class="lan-code-tips"><div><b>호스트 점검</b> '+esc(entry.hostTip)+'</div><div><b>게스트 점검</b> '+esc(entry.guestTip)+'</div></div>'+
 '</article>').join('')+
 '</div></section></div>'
 dialog.onclick=e=>{
  if(e.target===dialog)return dialog.close?.()
  const button=e.target.closest?.('button')
  if(!button)return
  const [a]=button.dataset.a.split(':')
  if(a==='exit')return dialog.close?.()
  if(a==='copy-diag'){copyText(diagnosticSummary(),'diag').then(ok=>{if(ok){button.textContent='복사됨 ✓';button.classList?.add?.('copied')}})}
 }
 dialog.onclose=()=>{dialog.remove?.();if(helpDialog===dialog)helpDialog=null}
 dialog.showModal?.()
}
const currentTurn=()=>[p?.fight?.id??p?.fight?.start,p?.fight?.sequence,g?.round].join('/')
const activeChoice=()=>p?.choice||(pendingChoice&&pendingChoice.turn===currentTurn()?pendingChoice.choice:null)
function viewedPlayer(){
 if(!p||!p.out||!room||g.done)return p
 const target=g.watchedSeat!=null?g.players[g.watchedSeat]:null
 if(target&&!target.out&&target.team?.some(m=>m.hp>0))return target
 return g.alive.find(x=>x.i===watchSeat)||g.alive[0]||p
}
function normalizeHostOrigin(raw){
 const text=String(raw||'').trim().replace(/\/+$/,'')
 if(!text)return location.protocol==='file:'||!location.protocol?'':location.origin
 if(/\s/.test(text))throw lanErr('LAN-G02','호스트 주소에 공백이 포함돼 있어. (예: 192.168.0.10:8137)')
 const withScheme=/^https?:\/\//i.test(text)?text:'http://'+text
 let parsed
 try{parsed=new URL(withScheme)}catch{throw lanErr('LAN-G02','호스트 주소 형식을 확인해 줘. (예: 192.168.0.10:8137)')}
 if(!['http:','https:'].includes(parsed.protocol)||!parsed.hostname)throw lanErr('LAN-G02','호스트 주소 형식을 확인해 줘. (예: 192.168.0.10:8137)')
 if(parsed.port&&(!/^\d+$/.test(parsed.port)||+parsed.port<1||+parsed.port>65535))throw lanErr('LAN-G02','포트 번호를 확인해 줘. (예: 192.168.0.10:8137)')
 if(!parsed.port&&parsed.protocol==='http:')parsed.port='8137'
 return parsed.origin
}
function fetchHostInfo(origin){
 fetch(new URL('/api/host-info',origin),{signal:AbortSignal.timeout(3000)}).then(r=>r.ok?r.json():null).then(info=>{
  if(!room||room.cloud||room.origin!==origin)return
  if(info?.lan?.length){hostAddresses=info.lan;hostInfoState='ok'}
  else if(info){hostAddresses=[];hostInfoState='no-lan'}
  else hostInfoState='error'
  if(!p&&document.activeElement?.id!=='room-name')roomScreen()
 }).catch(()=>{
  if(!room||room.cloud||room.origin!==origin)return
  hostInfoState='error'
  if(!p&&document.activeElement?.id!=='room-name')roomScreen()
 })
}
function saveSession(r){
 try{
  if(!globalThis.sessionStorage)return
  if(!r)sessionStorage.removeItem(SESSION_KEY)
  else sessionStorage.setItem(SESSION_KEY,JSON.stringify({code:r.code,token:r.token,origin:r.origin,cloud:!!r.cloud,seat:r.seat??0}))
 }catch{}
}
function loadSession(){
 try{
  const raw=globalThis.sessionStorage?.getItem(SESSION_KEY)
  return raw?JSON.parse(raw):null
 }catch{return null}
}
const REGION_STARTERS={
 관동:['bulbasaur','charmander','squirtle'],
 성도:['chikorita','cyndaquil','totodile'],
 호연:['treecko','torchic','mudkip'],
 신오:['turtwig','chimchar','piplup'],
 하나:['snivy','tepig','oshawott'],
 칼로스:['chespin','fennekin','froakie'],
 알로라:['rowlet','litten','popplio'],
 가라르:['grookey','scorbunny','sobble'],
 히스이:['rowlet','cyndaquil','oshawott'],
 팔데아:['sprigatito','fuecoco','quaxly'],
 북신:['sprigatito','fuecoco','quaxly']
}
const REGION_GEN_LABEL={관동:'관동 · 1세대',성도:'성도 · 2세대',호연:'호연 · 3세대',신오:'신오 · 4세대',하나:'하나 · 5세대',칼로스:'칼로스 · 6세대',알로라:'알로라 · 7세대',가라르:'가라르 · 8세대',히스이:'히스이 · 레전드',팔데아:'팔데아 · 9세대',북신:'북신 · 9세대'}
const heroRegionPrefix=id=>(heroProfiles[id]||'').split(/[\s·]/)[0]
function heroStarterIndices(avatarId=trainers[avatar]){
 const ids=REGION_STARTERS[heroRegionPrefix(avatarId)]||REGION_STARTERS['관동']
 const idxs=ids.map(id=>g.options.indexOf(id)).filter(i=>i>=0)
 return idxs.length===3?idxs:[0,1,2]
}
function syncStarterToAvatar(){
 const trio=heroStarterIndices()
 if(!trio.includes(starter))starter=trio[((starter%3)+3)%3]??trio[0]
}
const trainerOptionsHtml=selIdx=>heroGroups.map(grp=>'<optgroup label="'+grp.label+'">'+trainers.slice(grp.start,grp.end).map((id,off)=>{const idx=grp.start+off;return `<option value="${idx}" ${idx===selIdx?'selected':''}>${heroProfiles[id]}</option>`}).join('')+'</optgroup>').join('')
function roomLandingMenu(){
 const drop=room.drop
 const picked=drop.confirmed?drop.selected:(roomDropPick||drop.selected)
 const sec=Math.max(0,Math.ceil(drop.remainingMs/1000))
 const pct=Math.max(0,Math.min(100,Math.round(drop.remainingMs/(drop.totalMs||10000)*100)))
 const zoneName=picked&&g.zone.get(picked)?.nameKo
 const btnLabel=drop.confirmed?'확정 완료 · 대기 중 ('+drop.confirmedCount+'/'+drop.totalHumans+')':zoneName?zoneName+'에 투입 확정':'랜덤 위치로 투입 확정'
 return '<div class="shade"><section class="landing"><div class="drop-head"><h2>시작 지역 선택</h2><span class="drop-timer'+(sec<=3?' warn':'')+'">'+sec+'초</span></div>'+
 '<div class="drop-bar"><div style="width:'+pct+'%"></div></div>'+
 '<p class="drop-hint">'+(drop.confirmed?'다른 참가자를 기다리고 있어요. 모두 확정하거나 시간이 끝나면 시작됩니다.':'10초 안에 출발 지점을 고르세요. 고르지 않으면 빈 지역에 무작위 배치됩니다. ('+drop.confirmedCount+'/'+drop.totalHumans+' 확정)')+'</p>'+
 '<div class="atlas">'+mapPins(g,null,!!drop.confirmed,picked||true)+'</div>'+landingTypes(picked)+
 '<div class="row">'+btn('room-drop-confirm',btnLabel,!!drop.confirmed,!!drop.confirmed,'gold')+'</div></section></div>'
}
function starterPanelHtml(forRoom,locked){
 syncStarterToAvatar()
 const trio=heroStarterIndices(),s=mon(g.options[starter]),v=stats(s,10)
 const actPrefix=forRoom?'room-pick:':'starter:',modePrefix=forRoom?'room-mode:':''
 const cardsHtml=trio.map((optIdx,slot)=>{
  const pk=mon(g.options[optIdx])
  return btn(actPrefix+optIdx,`<span class="starter-stage">${art(pk)}</span><strong class="starter-name">${esc(hudName(pk))}</strong><div class="starter-types">${types(pk)}</div>`,starter===optIdx,locked,'candidate c'+slot)
 }).join('')
 const lsEntry=d.battle2LearnsetsByFormId?.get(s.id)
 const startMoves=(lsEntry?.levelUp||[]).filter(([,lv])=>lv<=10).slice(-2).map(([mid])=>d.battle2MovesById?.get(mid)).filter(Boolean)
 const movesPreviewHtml=`<div class="starter-moves-preview">${startMoves.length?startMoves.map(mv=>`<span class="mv-chip t-${mv.type}">${esc(mv.nameKo)}${moveClassIcon(mv.damageClass)}${mv.power?`<small>${g.effectiveMovePower(mv,0)}</small>`:''}</span>`).join(''):'<span class="mv-chip t-normal">발버둥</span>'}</div>`
 const bottomAction=forRoom
  ?`<div class="row room-action-row">${btn('room-ready',locked?'준비 취소':'준비 완료',locked,!!room.drop)}${room.seat===0?btn('room-start','경기 시작　▶',false,!!room.drop||!room.players.filter(Boolean).every(x=>x.ready),'gold'):''}</div><p class="room-status" role="status">${esc(roomError)}</p>`
  :`<div class="lobby-items-strip"><b>시작 도구</b>${Object.entries(d.rules.match.starter.items).map(([id,n])=>`<span class="starter-item-chip">${img(it(id).icon)}${it(id).nameKo} ×${n}</span>`).join('')}</div>${btn('start','투입 지역 선택　▶',false,false,'gold lobby-deploy-btn')}`
 return `<div class="candidates starter-trio">${cardsHtml}</div>
 <div class="partner-detail-row">
  <div class="partner-radar-box">${statsRadar({stat:s.baseStats},90)}<div class="radar-cap"><b>${esc(hudName(s))}</b> · 종족값 합계 ${s.bst}</div></div>
  <div class="partner-controls">
   <h3>03　초기 기술 <small>Lv.10 합류 자력기 2개</small></h3>
   ${movesPreviewHtml}
   ${bottomAction}
  </div>
 </div>`
}
function roomScreen(){
 root.className='lobby room-lobby'
 const difficulty=[['youngster','반바지 꼬마 급'],['easy','조무래기 급'],['normal','엘리트 트레이너 급'],['hard','관장 급'],['elite4','사천왕 급'],['champion','챔피언 급']]
 const me=room.players?.[room.seat]
 if(me){
  const idx=trainers.indexOf(me.avatar);if(idx>=0)avatar=idx
  if(me.name)nickname=me.name
 }
 syncStarterToAvatar()
 const locked=!!me?.ready||!!room.drop
 const genLbl=REGION_GEN_LABEL[heroRegionPrefix(trainers[avatar])]||'파트너 3종'
 const s=mon(g.options[starter]),v=stats(s,10)
 const humans=room.players.filter(Boolean)
 const readyCount=humans.filter(x=>x.ready).length
 const connInfo=room.cloud
  ?'Supabase 간편 멀티 ('+(cloudTransport.modeFor(room.code)==='rpc'?'릴레이':'실시간')+')'+(room.seat===0?' · 방장은 경기 중 이 창을 유지해 주세요':'')
  :'LAN 직접 연결 · 참가자에게 아래 방 코드와 주소를 모두 알려 주세요'
 const lanBar=!room.cloud?(
  '<div class="room-lan-bar">'+
  (hostAddresses.length
   ?hostAddresses.map((addr,idx)=>'<span class="lan-addr-pill"><span>접속 주소</span><code>'+esc(addr)+'</code>'+btn('copy-lan:'+idx,copiedKey==='lan:'+idx?'복사됨 ✓':'주소 복사',false,false,'copy-btn'+(copiedKey==='lan:'+idx?' copied':''))+'</span>').join('')
   :(room.origin?'<span class="lan-addr-pill"><span>접속 주소</span><code>'+esc(room.origin.replace(/^https?:\/\//,''))+'</code>'+btn('copy-lan:origin',copiedKey==='lan:origin'?'복사됨 ✓':'주소 복사',false,false,'copy-btn'+(copiedKey==='lan:origin'?' copied':''))+'</span>':''))+
  (room.seat===0&&hostInfoState==='no-lan'?'<span class="lan-warn-tag">[LAN-H02] 외부 LAN IPv4 미감지 · 네트워크/VPN 확인</span>':'')+
  (room.seat===0&&hostInfoState==='error'?'<span class="lan-warn-tag">[LAN-H03] 호스트 주소 조회 실패</span>':'')+
  '</div>'
 ):''
 const hostAlertsBar=!room.cloud&&room.seat===0&&room.hostAlerts?.length?(
  '<div class="room-host-alerts"><b>호스트 접속 오류 감지</b><div class="alert-items">'+
  room.hostAlerts.map(a=>'<span><code>'+esc(a.code)+'</code> '+esc(a.ip)+' · '+esc(a.error)+'</span>').join('')+
  '</div>'+btn('lan-help:'+room.hostAlerts[room.hostAlerts.length-1].code,'해결 방법',false,false,'copy-btn')+'</div>'
 ):''
 const helpAlert=!room.cloud&&(roomError.includes('[LAN-')||hostInfoState==='no-lan'||hostInfoState==='error'||room.hostAlerts?.length)
 root.innerHTML='<header><b>◈　MULTIPLAYER ROOM</b><div>'+sound()+btn('room-leave','나가기')+'</div></header>'+
 '<section class="room-roster"><div class="room-head"><div class="room-title"><h2>참가자 현황 <span class="room-code-pill">방 코드 <b>'+esc(room.code)+'</b>'+btn('copy-code',copiedKey==='code'?'복사됨 ✓':'복사',false,false,'copy-btn'+(copiedKey==='code'?' copied':''))+'</span></h2><p class="room-addr">'+connInfo+'</p>'+lanBar+'</div>'+
 '<div class="room-head-actions"><span class="room-count">참가 '+humans.length+'/8 · 준비 '+readyCount+'/'+humans.length+'</span>'+(!room.cloud?btn('lan-help','?',false,false,'help-btn'+(helpAlert?' has-alert':'')):'')+'</div></div>'+hostAlertsBar+
 '<div class="room-seats">'+room.players.map((member,i)=>{
  if(!member){
   return '<div class="seat-card is-empty"><div class="seat-sprite empty-slot">AI</div><div class="seat-info">'+
    '<div class="seat-top"><span class="seat-num">P'+(i+1)+'</span><strong class="seat-name">빈자리 · AI</strong></div>'+
    '<div class="seat-meta"><span class="seat-area">자동 배정</span></div>'+
    '<div class="seat-foot"><span class="seat-status st-ai">봇 참가</span></div></div></div>'
  }
  const statusClass=member.left?'st-off':!member.connected?'st-off':member.ready?'st-ready':'st-wait'
  const statusLabel=member.left?'퇴장':!member.connected?(room.cloud?'연결 끊김':'연결 끊김 · LAN-H04'):member.ready?'준비 완료':'선택 중'
  const metaText=i===room.seat?'파트너: '+hudName(mon(g.options[starter])):(member.ready?'출전 준비 완료':'파트너 선택 중')
  const cardClass='seat-card'+(i===room.seat?' is-me':'')+(member.ready?' is-ready':'')+(!member.connected||member.left?' is-offline':'')
  return '<div class="'+cardClass+'"><div class="seat-sprite">'+img('sprites/trainers/'+member.avatar+'.png')+'</div><div class="seat-info">'+
   '<div class="seat-top"><span class="seat-num">P'+(i+1)+'</span><strong class="seat-name" title="'+esc(member.name)+'">'+esc(member.name)+'</strong>'+
   (i===0?'<span class="badge-host">방장</span>':'')+(i===room.seat?'<span class="badge-me">나</span>':'')+'</div>'+
   '<div class="seat-meta"><span class="seat-area" title="'+esc(metaText)+'">'+esc(metaText)+'</span></div>'+
   '<div class="seat-foot"><span class="seat-status '+statusClass+'">'+statusLabel+'</span>'+
   (room.seat===0&&i>0&&!room.drop?btn('room-kick:'+i,'강퇴',false,false,'kick-btn'):'')+'</div></div></div>'
 }).join('')+'</div></section>'+
 '<div class="room-body"><section class="room-me"><h2>01　내 설정</h2>'+
 '<div class="portrait room-portrait">'+btn('room-prev','◀',false,locked)+img('sprites/trainers/'+trainers[avatar]+'.png')+btn('room-next','▶',false,locked)+'</div>'+
 '<div class="room-profile"><label>트레이너<select id="room-hero" '+(locked?'disabled':'')+'>'+trainerOptionsHtml(avatar)+'</select></label>'+
 '<label>닉네임<input id="room-name" maxlength="8" value="'+esc(nickname)+'" '+(locked?'disabled':'')+'></label>'+
 '<p class="room-drop-note">시작 지역은 경기 시작 직후 10초 동안 섬 지도에서 고릅니다.</p></div>'+
 (room.seat===0?'<div class="room-diff"><h3>AI 난이도</h3><div class="room-diff-grid">'+difficulty.map(([key,label])=>btn('room-level:'+key,label,room.level===key,!!room.drop)).join('')+'</div></div>':'')+
 '</section><section class="room-pick-panel"><h2>02　파트너 선택 <small>'+genLbl+' · 풀 / 불 / 물</small></h2>'+starterPanelHtml(true,locked)+'</section></div>'+(room.drop?roomLandingMenu():'')
}
async function roomRequest(op,extra={}){
 if(SOLO_ONLY)return
 extra={protocol:'field-v2',...extra}
 if(roomPending){
  if(op==='poll')return
  const code=room?.code
  while(roomPending)await new Promise(resolve=>setTimeout(resolve,25))
  if(code!==room?.code)return
 }
 clearTimeout(roomTimer)
 roomPending=true
 let lanContext={cloud:false,op,origin:'',isHostSide:false}
 try{
  const cloud=room?.cloud??extra.cloud??(roomTransport==='cloud')
  lanContext.cloud=cloud
  const watchParam=op==='poll'&&p?.out&&!g?.done&&watchSeat!=null&&extra.watch===undefined?{watch:watchSeat}:{}
  let next,origin=room?.origin||''
  if(cloud){
   const res=await cloudTransport.request({op,code:room?.code,token:room?.token,seq:room?.seq,...watchParam,...extra})
   if(res.status!==200)throw Object.assign(new Error(res.body?.error||'연결 오류'),{status:res.status})
   next=res.body
  }else{
   origin=room?.origin||normalizeHostOrigin(extra.host??roomHostInput)
   if(!origin)throw op==='create'?lanErr('LAN-H01','LAN 방 만들기는 Play.cmd로 실행하거나 호스트 IP:포트를 입력해 줘.'):lanErr('LAN-G01','LAN 참가는 호스트 IP:포트를 입력해 줘. (예: 192.168.0.10:8137)')
   if(location.protocol==='https:'&&origin.startsWith('http://'))throw lanErr('LAN-G05','HTTPS 페이지에서는 HTTP LAN 서버에 직접 연결할 수 없어. 로컬 Play.html 또는 Play.cmd로 열어 접속해 줘.')
   lanContext.origin=origin
   lanContext.isHostSide=room?.seat===0||(op==='create'&&isLoopbackOrigin(origin))
   const res=await fetch(new URL('/api/room',origin),{method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(10000),body:JSON.stringify({
    op,code:room?.code,token:room?.token,seq:room?.seq,...watchParam,...extra
   })})
   try{next=await res.json()}catch{throw lanErr('LAN-G06','지정한 주소에 다른 프로그램이 실행 중이거나 서버 응답이 올바르지 않아.',res.status)}
   if(!res.ok)throw lanErr(next.code||'LAN-R05',next.error||'요청을 처리하지 못했어.',res.status)
  }
  if(next.protocol!=='field-v2')throw lanErr('LAN-R06','서버와 방 규격이 다릅니다. field-v2 호스트가 필요합니다.')
  if(op==='leave'){saveSession(null);hostAddresses=[];hostInfoState='idle';roomDropPick='';lastDropSec='';return}
  const wasStarted=!!room?.started
  const redraw=!room||JSON.stringify(room.players)!==JSON.stringify(next.players)||room.level!==next.level||JSON.stringify(room.hostAlerts||[])!==JSON.stringify(next.hostAlerts||[])||dropSig(room)!==dropSig(next)||roomError
  fieldCommandSeq=Math.max(fieldCommandSeq,next.fieldCommandSeq||0);next.origin=origin;next.cloud=cloud
  const snapshot=next.match
  delete next.match
  room=next;roomError=''
  saveSession(room)
  if(!cloud&&room.seat===0&&hostInfoState==='idle')fetchHostInfo(origin)
  if(room.drop){
   const sec=Math.max(0,Math.ceil(room.drop.remainingMs/1000))
   if(!room.drop.confirmed&&sec>=1&&sec<=3){
    const tag=room.code+'/'+sec
    if(tag!==lastDropSec){lastDropSec=tag;audio('turnCountdown')}
   }
  }else{roomDropPick='';lastDropSec=''}
  if(wasStarted&&!room.started){
   remoteGame=null;p=null;watchSeat=null;lastCountdown='';pendingChoice=null
   hovered=null;shop=false;place=pop=null;musicState='';music('',0);movie=null;walkKey='';previous=null
   resultTab='summary';resultLogFilter='all';resultLogAsc=false;hofReplayKey=0
   g=new Match(d)
   roomScreen()
  }else if(snapshot)acceptMatch(snapshot)
  else if(redraw&&(room.drop||document.activeElement?.id!=='room-name'))roomScreen()
  clearTimeout(roomTimer)
  const interval=cloud?(cloudTransport.modeFor(room.code)==='ws'?150:350):100
  roomTimer=setTimeout(()=>roomRequest('poll'),interval)
 }catch(error){
  if(!lanContext.cloud){
   if(error.lanCode)roomError='['+error.lanCode+'] '+error.message
   else if(error.name==='TimeoutError'||error.name==='AbortError')roomError=lanContext.isHostSide?'[LAN-H03] 호스트 로컬 서버 응답이 시간 초과됐어. Play.cmd 창이 켜져 있는지 확인해 줘.':'[LAN-G04] 호스트 응답 시간이 초과됐어. 방화벽 포트(8137) 차단 또는 다른 네트워크 대역인지 확인해 줘.'
   else roomError=lanContext.isHostSide?'[LAN-H03] 호스트 로컬 서버에 연결할 수 없어. Play.cmd가 실행 중인지, 8137 포트가 충돌하지 않았는지 확인해 줘.':'[LAN-G03] 호스트 서버에 연결할 수 없어. 방화벽·같은 네트워크·IPv4:포트 오타·호스트 실행 여부를 확인해 줘.'
  }else roomError=error.message||'방 서버에 연결할 수 없어.'
  if(room&&(error.status===403||error.status===404)){saveSession(null);hostAddresses=[];hostInfoState='idle';room=null;remoteGame=null;reset()}
  else if(room){if(!p)roomScreen();else draw();roomTimer=setTimeout(()=>roomRequest('poll'),900)}
  else lobby()
 }finally{roomPending=false}
}
function acceptMatch(snapshot){
 const selectedId=sel?.uid,targetId=target?.i,recipientId=pop?.target?.uid
 if(!remoteGame){
  remoteGame=new Match(d)
  for(const method of ['action','order','swapParty','trade','sellTreasures','consume','equip','use','choose','resolveRegionEvent','challengeGym','challengeElite','attackRaid','chooseLeague','startChampion','setRest','resume','fieldSkill','emerge','eatHeld'])
   remoteGame[method]=(_player,...args)=>sendPlay(method,args)
 }
 const queued=remoteGame.scenes,queuedSounds=remoteGame.sounds||[]
 g=decodeMatch(remoteGame,snapshot)
 p=g.me
 if(p.out&&g.watchedSeat!=null)watchSeat=g.watchedSeat
 if(pendingChoice&&pendingChoice.turn!==currentTurn())pendingChoice=null
 sel=p.team.find(m=>m.uid===selectedId)||p.team[0]
 target=g.players[targetId]
 if(recipientId!=null&&pop){
  pop.target=p.team.find(m=>m.uid===recipientId)
  if(!pop.target)pop=null
 }
 g.scenes=[...queued,...g.scenes]
 g.sounds=[...queuedSounds,...(g.sounds||[])]
 if(!p.out&&(p.fight||g.round)&&!activeChoice()){
  const deadline=p.fight&&g.time>=(p.fight.opens||0)?p.fight.deadline:(g.round&&g.time>=(g.finalOpens??0)?g.deadline:0)
  const leftSec=deadline?Math.ceil((deadline-g.time)/1000):0
  if(leftSec>=1&&leftSec<=3){
   const tag=[p.fight?.start,p.fight?.sequence,g.round,leftSec].join('/')
   if(tag!==lastCountdown){lastCountdown=tag;audio('turnCountdown')}
  }
 }
 if(movie)advanceMovie(true)
 if(!movie&&(!p.out||viewedPlayer()!==p))footsteps()
 if(IS_REAL_BROWSER&&g.faction&&g.time<5000&&factionIntroShownForMatch!==g&&!p.out&&!g.done)openFactionIntro(g.faction,4200)
 draw()
}
let playQueue=Promise.resolve(),fieldCommandSeq=0
function sendPlay(method,args){
 if(!room)return false
 clearTimeout(roomTimer)
 const turn=currentTurn()
 const choice=c=>({kind:c.kind,id:c.id,m:c.m?.uid,replace:c.replace?.uid,target:c.target?.i,nature:d.natures.indexOf(c.nature),battleId:p.fight?.id,sequence:p.fight?.sequence,actorUid:g.activeMon(p)?.uid})
 const ref=x=>x?.uid??x?.id??x
 const payload=(method==='choose'||method==='final'||method==='chooseLeague')?[choice(args[0])]:
  method==='use'?[ref(args[0]),args[1],d.natures.indexOf(args[2])]:method==='swapParty'?[args[0],args[1],p.team[args[0]]?.uid,p.team[args[1]]?.uid??null]:args.map(ref)
 const code=room.code,matchId=g.matchId,commandId=++fieldCommandSeq
 let tag=0
 if(method==='choose'||method==='final'||method==='chooseLeague'){
  tag=++choiceSeq
  pendingChoice={turn,choice:args[0],tag}
  draw()
 }
 playQueue=playQueue.then(async()=>{
  try{
   while(room?.code===code&&roomPending)await new Promise(resolve=>setTimeout(resolve,25))
   if(room?.code===code)await roomRequest('play',{method,args:payload,turn,protocol:'field-v2',matchId,commandId})
  }finally{
   if(tag&&pendingChoice?.tag===tag){pendingChoice=null;if(p&&!movie)draw()}
  }
 })
 return true
}
function finalChoice(choice){
 if(p?.fight?.league)return room?sendPlay('chooseLeague',[choice]):g.chooseLeague(p,choice)
 if(p?.fight){if(g.time<(p.fight.opens||0))return;return g.choose(p,choice)}
 if(g.time<(g.finalOpens??0)||g.time>=g.deadline||activeChoice())return
 if(room)sendPlay('final',[choice])
 else p.choice=choice
}
async function leaveRoom(){
 clearTimeout(roomTimer)
 while(roomPending)await new Promise(resolve=>setTimeout(resolve,25))
 clearTimeout(roomTimer)
 await roomRequest('leave')
 saveSession(null)
 hostAddresses=[];hostInfoState='idle';copiedKey='';clearTimeout(copiedTimer);roomDropPick='';lastDropSec='';tut=null;dotFlashes.clear();statusAlert=null;clearTimeout(dotFlashTimer);clearTimeout(statusAlertTimer);clearTimeout(hoverTimer);clearTimeout(toastTimer);globalToasts.length=0;factionOpen=false;narrExpanded=false;narrAtBottom=true;narrScrollTop=0;dragging=false;captureSwapUid=null;mapZoomOpen=false;tutMin=false;setBagMode('bag');resultTab='summary';resultLogFilter='all';resultLogAsc=false;hofReplayKey=0
 room=null;remoteGame=null;roomError=''
 reset()
}
function startBootFlow(){
 clearTimeout(bootTimer)
 screenMode='boot';bootProgress=0;bootLeaving=false;bootDone=false
 const roster=pickTitleRoster()
 const urls=[
  'SurvivalIsland-v1/assets/island/island-20.webp',
  'sprites/trainers/kukui.png',
  'sprites/itemicons/poke-ball.png',
  ...roster.map(id=>'sprites/gen5ani/'+id+'.gif'),
  ...roster.map(id=>'sprites/gen5/'+id+'.png')
 ]
 let loaded=0
 const total=urls.length+1
 const finish=()=>{
  if(bootDone||screenMode!=='boot')return
  bootDone=true;bootProgress=100;bootLeaving=true
  renderBootScreen()
  clearTimeout(bootTimer)
  bootTimer=setTimeout(()=>{
   bootLeaving=false
   if(screenMode==='boot'){screenMode='title';renderCurrentFrontScreen()}
  },460)
 }
 const minWait=Date.now()+1350
 const checkDone=()=>{
  bootProgress=Math.min(100,Math.round(loaded/total*100))
  if(screenMode==='boot')renderBootScreen()
  if(loaded>=total){
   const wait=Math.max(0,minWait-Date.now())
   clearTimeout(bootTimer)
   bootTimer=setTimeout(finish,wait)
  }
 }
 renderBootScreen()
 for(const src of urls){
  const im=new Image()
  im.onload=im.onerror=()=>{loaded++;checkDone()}
  im.src=src
 }
 if(document.fonts?.ready)document.fonts.ready.then(()=>{loaded++;checkDone()}).catch(()=>{loaded++;checkDone()})
 else{loaded++;checkDone()}
 bootTimer=setTimeout(finish,3600)
}
function renderBootScreen(){
 root.className='boot-screen'
 const filled=Math.round(bootProgress/5)
 const bars=Array.from({length:20},(_,i)=>`<i class="${i<filled?(bootProgress>=100?'done':'on'):''}"></i>`).join('')
 root.innerHTML=`<div class="boot-wrap${bootLeaving?' is-leaving':''}" data-a="boot-skip">
  <div class="boot-kicker">NOTICE</div>
  <h1 class="boot-main">본 게임은 비영리 2차 창작 팬 게임입니다.</h1>
  <p class="boot-copy">© Pokémon / Nintendo / Creatures Inc. / GAME FREAK inc.<br>본 프로젝트는 상업적 목적 없이 제작되었으며, 원작의 권리는 각 원저작권자에게 있습니다.<small>리소스 출처: PokéRogue Assets (CC BY-NC-SA 4.0 / CC0) · Pokémon Showdown · PokéAPI · Galmuri (OFL 1.1)</small></p>
  <div class="boot-loader">
   <div class="boot-status"><span><img src="sprites/itemicons/poke-ball.png" class="pk-ico" alt="">메인 화면 리소스 불러오는 중…</span><b>${bootProgress}%</b></div>
   <div class="boot-bar">${bars}</div>
  </div>
  <div class="boot-foot">페이드 인 / 페이드 아웃 후 타이틀 화면으로 이동합니다. (클릭하여 건너뛰기)</div>
 </div>`
}
function renderTitleScreen(){
 root.className='title-screen'
 const roster=pickTitleRoster()
 const roamHtml=roster.map((id,i)=>{
  const sp=ROAM_SPOTS[i]||ROAM_SPOTS[0]
  return `<div class="t-roam-mon${sp.flip?' flip':''}" style="left:${sp.left};top:${sp.top};animation-delay:${sp.delay}"><img src="sprites/gen5ani/${id}.gif" data-alt="sprites/gen5/${id}.png" style="height:${sp.h}px" alt=""></div>`
 }).join('')
 root.innerHTML=`<div class="t-bg" data-a="title-enter"></div>
 <div class="px-cloud" style="top:13%;width:90px;animation-duration:36s;animation-delay:-8s"></div>
 <div class="px-cloud" style="top:26%;width:72px;animation-duration:48s;animation-delay:-24s"></div>
 <div class="t-top"><span class="t-tag">SURVIVAL ISLAND · v1.6.0${SOLO_ONLY?' · WEB':''}</span><span class="t-tag">BATTLE 2.0</span></div>
 <div class="t-logo-wrap"><div class="t-logo-kicker">◆ POKÉMON SURVIVAL ISLAND ◆</div><h1 class="t-logo-h1">서바이벌 아일랜드</h1><div class="t-press">- PRESS ANY BUTTON / 화면 아무 곳이나 터치 -</div></div>
 <div class="t-roam-layer">${roamHtml}</div>
 <div class="t-legal">© Pokémon / Nintendo / Creatures Inc. / GAME FREAK inc. · 비영리 팬게임</div>`
}
function renderHubScreen(){
 root.className='hub-screen'
 const meta=loadMeta()
 const save=loadSoloSave()
 const hofCount=(meta.hofRecords||[]).length
 const saveCard=save?(()=>{
  const sm=save.summary||{}
  const bItem=sm.badgeType&&it('badge-'+sm.badgeType)
  const teamSlots=Array.from({length:6},(_,i)=>{
   const tm=sm.team?.[i]
   if(!tm)return '<div class="save-mon is-empty">＋</div>'
   const src=tm.icon||('sprites/gen5/'+tm.id+'.png')
   return `<div class="save-mon"><img src="${src}" data-alt="sprites/gen5/${tm.id}.png" alt=""><small>Lv.${tm.level}</small></div>`
  }).join('')
  return `<section class="pk-win save-card">
   <div class="pk-win-head"><span>▶ 이어하기 (솔로 서바이벌 진행 중 데이터)</span><span style="color:#ffe69b;font-size:12px">저장 시각: ${esc(save.savedAt||'')}</span></div>
   <div class="save-body">
    <div class="mint-box save-port"><img src="sprites/trainers/${esc(sm.avatar||'ethan')}.png" alt=""></div>
    <div class="save-info">
     <div class="save-kv"><span>트레이너</span><b>${esc(sm.name||'지우')} (${esc(DIFF_LABELS[sm.level]||'보통')})</b></div>
     <div class="save-kv"><span>현재 위치</span><b>${esc(sm.regionName||'-')}</b></div>
     <div class="save-kv"><span>플레이 시간</span><b>${time(sm.timeMs||0)}</b></div>
     <div class="save-kv"><span>생존 인원</span><b>${sm.aliveCount||0} / 8명</b></div>
     <div class="save-kv"><span>소지금</span><b>${(sm.coins||0).toLocaleString()} P</b></div>
     <div class="save-kv"><span>배지</span><b>${bItem?img(bItem.icon)+esc(d.typesById.get(sm.badgeType)?.nameKo||'')+' (+5)':'없음'}</b></div>
    </div>
    <div class="save-right">
     <div class="save-team">${teamSlots}</div>
     <div class="save-btns">${btn('hub-continue','▶ 이어서 플레이',false,false,'pk-btn gold')}${btn('hub-save-delete','삭제',false,false,'pk-btn danger')}</div>
    </div>
   </div>
  </section>`
 })():''
 const multiModalHtml=multiModalOpen&&!SOLO_ONLY?`<div class="shade"><section class="pk-win" style="width:min(540px,92vw);padding:0;overflow:hidden"><div class="pk-win-head"><span>멀티플레이 연결 (최대 8인)</span>${btn('hub-multi-close','닫기',false,false,'pk-btn')}</div><div style="padding:18px 20px;display:flex;flex-direction:column;gap:12px"><label style="font-family:Galmuri14,sans-serif;font-size:13px">닉네임<input id="hub-nick" maxlength="8" value="${esc(nickname)}" style="width:100%;margin-top:4px;padding:8px;border:3px solid #132e42;border-radius:6px;font:14px Galmuri11,sans-serif"></label><select id="room-transport" aria-label="연결 방식" style="padding:8px;border:3px solid #132e42;border-radius:6px;font:14px Galmuri11,sans-serif"><option value="cloud" ${roomTransport==='cloud'?'selected':''}>Supabase (코드 간편)</option><option value="lan" ${roomTransport==='lan'?'selected':''}>LAN (IPv4:포트)</option></select>${roomTransport==='lan'?`<input id="room-host" placeholder="호스트 IP:포트 (예: 192.168.0.10:8137)" value="${esc(roomHostInput)}" autocomplete="off" style="padding:8px;border:3px solid #132e42;border-radius:6px;font:14px Galmuri11,sans-serif">`:''}<input id="room-code" maxlength="8" placeholder="방 코드" autocomplete="off" style="padding:8px;border:3px solid #132e42;border-radius:6px;font:14px Galmuri11,sans-serif"><div style="display:flex;gap:8px;justify-content:center">${btn('room-create','방 만들기',false,false,'pk-btn gold')}${btn('room-join','참가',false,false,'pk-btn sea')}${btn('lan-help','LAN 도움말',false,false,'pk-btn')}</div><small role="status" style="text-align:center;color:#b3322b">${esc(roomError)}</small></div></section></div>`:''
 root.innerHTML=`<div class="hub-wrap">
  <header class="hub-head">
   <div class="hub-head-l"><img src="sprites/itemicons/poke-ball.png" alt=""><strong>SURVIVAL ISLAND</strong><small>BATTLE 2.0</small></div>
   <div class="hub-head-r"><span class="hub-stat-box">전당등록 ${hofCount}회</span><div class="sound-wrap">${btn('sound-toggle',(mute||soundVol.master===0?'음향 OFF':'음향 ON'),soundOpen,false,'pk-btn sound-btn')}${soundOpen?soundPopoverHtml():''}</div></div>
  </header>
  ${saveCard}
  <div class="hub-cmds">
   <button class="cmd-item focus" data-a="hub-new-solo"><div class="cmd-ic"><img src="sprites/itemicons/poke-ball.png" alt=""></div><div><strong><span class="pk-cursor">▶</span>새 게임 (솔로 서바이벌)</strong><small>트레이너 · 파트너 · 투입 지역을 단계별로 설정해 출격</small></div></button>
   ${SOLO_ONLY?'<button class="cmd-item" data-a="dex"><div class="cmd-ic"><img src="sprites/itemicons/data-card.png" alt=""></div><div><strong>포켓몬 · 기술 도감</strong><small>1,025종 포켓몬 종족값 · 상성 · 자력기 · 도구 도감</small></div></button>':'<button class="cmd-item" data-a="hub-multi"><div class="cmd-ic"><img src="sprites/itemicons/contest-pass.png" alt=""></div><div><strong>멀티플레이</strong><small>최대 8인 · Supabase 코드 간편 / LAN 직접 연결</small></div></button>'}
   <button class="cmd-item" data-a="hub-tutorial"><div class="cmd-ic"><img src="sprites/itemicons/exp-share.png" alt=""></div><div><strong>박사의 서바이벌 강의</strong><small>세계관 오프닝 &amp; 14단계 Battle 2.0 3분할 실전 튜토리얼</small></div><span class="cmd-new">개편</span></button>
   <button class="cmd-item" data-a="hub-hof"><div class="cmd-ic"><img src="sprites/itemicons/badge-dragon.png" alt=""></div><div><strong>전당 등록 기록 · 도감</strong><small>역대 우승 파티 저장소(${hofCount}/20) · 세레모니 다시 보기</small></div></button>
   <button class="cmd-item cmd-wide" data-a="hub-settings"><div class="cmd-ic"><img src="sprites/itemicons/data-card.png" alt=""></div><div><strong>환경 설정 · 출처 · 권리 고지</strong><small>BGM/SE 음량, 저장 데이터 관리, 비영리 팬게임 출처 및 저작권 안내</small></div></button>
  </div>
  <footer class="hub-foot"><span>솔로 모드 한정: 자동 체크포인트 저장 및 수동 중간 저장 지원</span><span>비영리 팬 프로젝트 · Galmuri 픽셀 폰트</span></footer>
 </div>${multiModalHtml}`
}
function renderProfLore(){
 root.className='prof-lore-screen'
 const pg=PROF_LORE_PAGES[Math.max(0,Math.min(PROF_LORE_PAGES.length-1,tutLorePage))]
 root.innerHTML=`<div class="prof-lore-bg" data-a="lore-next"></div>
 <div class="prof-top"><span class="prof-badge">PROLOGUE · 서바이벌 아일랜드의 비밀</span>${btn('lore-skip','실습으로 건너뛰기 ▶',false,false,'pk-btn')}</div>
 <div class="pk-win prof-map-win"><div class="pk-win-head" style="padding:5px 10px;font-size:13px">섬 구역도 · 20지역</div><div class="prof-map-inner"><div class="prof-storm"></div><i class="p-dot" style="top:24%;left:26%"></i><i class="p-dot" style="top:22%;right:26%"></i><i class="p-dot" style="top:46%;left:18%"></i><i class="p-dot" style="top:48%;right:19%"></i><i class="p-dot" style="bottom:28%;left:32%"></i><i class="p-dot" style="bottom:26%;right:34%"></i><i class="p-dot" style="top:38%;left:48%"></i><i class="p-dot" style="bottom:36%;left:52%"></i></div><div class="prof-map-cap">트레이너 8인 · 붉은 선 안으로 생존!</div></div>
 <div class="prof-pad"></div>
 <div class="prof-cast"><img class="pet" src="sprites/gen5ani/rockruff.webp" data-alt="sprites/gen5/rockruff.png" alt="암멍이"><img class="prof" src="sprites/trainers/kukui.png" alt="쿠쿠이 박사"></div>
 <div class="prof-msg-wrap" data-a="lore-next"><div class="pk-msg"><div class="pk-msg-name">쿠쿠이 박사 · 서바이벌 리그 위원장</div><p>${pg.html}</p><div class="pk-msg-foot"><span>오프닝 서사 [ ${pg.tag} ]</span><span>${tutLorePage>=PROF_LORE_PAGES.length-1?'실전 강의 시작':'계속'} <span class="pk-tri">▼</span></span></div></div></div>`
}
function startNewTutorialFlow(){
 g=new Match(d)
 level='tutorial';p=null;landing=null;tut=null;tutLorePage=0;screenMode='lore'
 renderCurrentFrontScreen()
}
function launchRealTutorial(){
 tutLorePage=-1
 g=new Match(d);level='tutorial'
 g.start(nickname.trim()||'지우',trainers[avatar],g.options[starter],mode,'tutorial','forest')
 g.localCapturePresentation=true;landing=null;p=g.me
 tut={step:0,waiting:true,complete:false}
 prepareTutorialStep()
 screenMode='setup'
 draw()
}
function updateTutScale(){
 if(!IS_REAL_BROWSER)return
 const frame=root.querySelector?.('.tut2-game-frame')
 const scaled=root.querySelector?.('.tut2-game-scale')
 if(!frame||!scaled)return
 const fw=frame.clientWidth||1064,fh=frame.clientHeight||600
 const sx=fw/1600,sy=fh/900
 tutScale=Math.max(.3,Math.min(1,Math.min(sx,sy)))
 scaled.style.transform=`scale(${tutScale})`
 scaled.style.left=Math.max(0,Math.floor((fw-1600*tutScale)/2))+'px'
 scaled.style.top=Math.max(0,Math.floor((fh-900*tutScale)/2))+'px'
}
function tut2GuideHtml(){
 const s=currentTutSpec()
 if(!s)return ''
 const total=TUTORIAL_SCENARIO.length-1
 const gd=TUTORIAL_GUIDES[s.id]||{goal:s.body,tip:[]}
 const blocks=Array.from({length:total+1},(_,i)=>`<i class="tut-blk${i<tut.step?' done':i===tut.step?' cur':''}"></i>`).join('')
 const prompt=tutorialStepPrompt()
 return `<div class="pk-win-head"><span>▶ 현재 단계 가이드</span><span style="color:#ffe69b">${tut.step+1} / ${total+1}</span></div>
 <div class="tut2-guide-body">
  <div class="tut2-stage-title"><strong>${esc(s.topic)}</strong><div class="tut-prog-blocks">${blocks}</div></div>
  <div class="tut2-box"><span class="tut2-lbl">현재 목표</span><p>${esc(gd.goal)}</p></div>
  <div><span class="tut2-lbl is-gold">지금 해야 할 행동</span><div class="tut2-steps"><div class="tut2-step cur"><span class="st-ic">▶</span><span>${esc(prompt)}</span></div></div></div>
  <div class="tut2-tip"><strong>핵심 규칙</strong><ul>${(gd.tip||[]).map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>
  <div class="tut2-guide-foot">${btn('tut-skip','튜토리얼 건너뛰기',false,false,'pk-btn')}</div>
 </div>`
}
function tut2DialogHtml(){
 const s=currentTutSpec()
 if(!s)return ''
 const nudging=tut.nudge&&tut.nudge>Date.now()
 const actionRight=s.cta?btn('tut-continue',esc(s.cta),false,false,'pk-btn gold tut-spot'):`<span>계속 <span class="pk-tri">▼</span></span>`
 return `<div class="pk-msg-name">쿠쿠이 박사 · Battle 2.0 실전 강의</div>
 <p>${esc(nudging?'강조된 버튼을 먼저 조작해 보자! · ':'')+esc(s.body)}</p>
 <div class="pk-msg-foot"><span>▶ 위 실게임 화면에서 직접 조작하면 다음 단계로 진행됩니다</span>${actionRight}</div>`
}
function champMetaOf(champ){
 const id=champ?.id||'cynthia'
 const info=CHAMPION_INTRO_DATA[id]||CHAMPION_INTRO_DATA.cynthia
 const bgmPath=championTheme(champ?.gen||4,id)
 return {id,nameKo:champ?.nameKo||'챔피언',avatar:champ?.avatar||id,gen:champ?.gen||4,role:info.role,aceId:info.aceId,quote:info.quote,bgmLabel:bgmPath.split('/').pop()}
}
function openChampIntro(demoChamp=null){
 clearTimeout(champVsTimer)
 const champ=demoChamp||g?.peekChampion?.()||{id:'cynthia',nameKo:'챔피언 난천',avatar:'cynthia',gen:4}
 const meta=champMetaOf(champ)
 champCutscene={phase:'dialogue',champ:meta}
 const key=championTheme(meta.gen,meta.id)
 if(!mute)music(key,effVol('bgm')*.55)
 draw()
}
function launchChampBattle(){
 clearTimeout(champVsTimer)
 const cs=champCutscene
 champCutscene=null
 if(!cs)return draw()
 if(p&&g&&g.done&&!g.championDone&&g.winner===p){
  room?sendPlay('startChampion',[]):g.startChampion(p,cs.champ.gen)
 }
 draw()
}
function renderChampCutscene(){
 if(!champCutscene)return ''
 const c=champCutscene.champ
 if(champCutscene.phase==='vs'){
  const myAce=p?.team?.[0]?.spec?.id||'typhlosion'
  const myAvatar=p?.avatar||trainers[avatar]||'ethan'
  const myName=p?.name||nickname||'도전자'
  return `<div class="champ-cutscene" data-a="champ-vs-skip"><div class="vs-wrap">
   <div class="vs-bar top"><span>SURVIVAL ISLAND · CHAMPION BATTLE</span><span>BGM: ${esc(c.bgmLabel)}</span></div>
   <div class="vs-left"><img class="vs-tr" src="sprites/trainers/${esc(myAvatar)}.png" alt=""><img class="vs-ace flip" src="sprites/gen5ani/${esc(myAce)}.gif" data-alt="sprites/gen5/${esc(myAce)}.png" alt=""></div>
   <div class="vs-right"><img class="vs-ace" src="sprites/gen5ani/${esc(c.aceId)}.gif" data-alt="sprites/gen5/${esc(c.aceId)}.png" alt=""><img class="vs-tr" src="sprites/trainers/${esc(c.avatar)}.png" alt=""></div>
   <div class="vs-divider"></div><div class="vs-badge">VS</div>
   <div class="vs-bar bot"><div class="vs-plate"><small>최후의 생존자</small><strong>도전자 ${esc(myName)}</strong></div><div class="vs-plate r"><small>${esc(c.role)}</small><strong>${esc(c.nameKo)}</strong></div></div>
  </div></div>`
 }
 return `<div class="champ-cutscene"><div class="ch-bg"></div><div class="ch-beam" style="left:16%"></div><div class="ch-beam" style="right:16%"></div>
  <div class="ch-top"><div class="ch-crest">◆ CHAMPION'S CHAMBER · ${esc(c.role)} ◆</div><div class="ch-heal"><img src="sprites/itemicons/potion.png" class="pk-ico" alt="">파티 전원 HP · PP · 상태이상 완전 회복!</div></div>
  <div class="ch-dais"></div>
  <div class="ch-cast"><img class="tr" src="sprites/trainers/${esc(c.avatar)}.png" alt="${esc(c.nameKo)}"><img class="ace" src="sprites/gen5ani/${esc(c.aceId)}.gif" data-alt="sprites/gen5/${esc(c.aceId)}.png" alt=""></div>
  <div class="ch-msg-wrap"><div class="pk-msg pk-win-dark"><div class="pk-msg-name">${esc(c.nameKo)}</div><p>${c.quote}</p><div class="pk-msg-foot"><span>BGM: ${esc(c.bgmLabel)}</span><div class="ch-msg-actions">${btn('champ-cancel','잠시 물러난다',false,false,'pk-btn')}${btn('champ-accept','▶ 승부를 받아들인다',false,false,'pk-btn gold')}</div></div></div></div>
 </div>`
}
function triggerEndStinger(kind){
 clearTimeout(endStingerTimer)
 endStingerShown=true
 endStinger={kind}
 if(kind==='victory'){if(!mute)music('pokerogue audio asset/bw/victory_gym',effVol('bgm')*.55)}
 else audio('faint')
 endStingerTimer=setTimeout(()=>{endStinger=null;if(p)draw()},3800)
}
function renderEndStinger(){
 if(!endStinger)return ''
 const myAvatar=p?.avatar||trainers[avatar]||'ethan'
 if(endStinger.kind==='victory'){
  const cols=['#ffce54','#46dab6','#fff9e6','#f75231','#399cff']
  const confetti=Array.from({length:28},(_,i)=>`<i class="confetti-sq" style="left:${(i*31+4)%96}%;background:${cols[i%cols.length]};animation-duration:${3+(i%4)*.6}s;animation-delay:${-(i%6)*.5}s"></i>`).join('')
  const teamIds=(p?.team?.length?p.team.slice(0,4).map(m=>m.spec?.id):['typhlosion','milotic','lucario','garchomp'])
  const leftMons=teamIds.slice(0,2).map((id,i)=>`<img class="vm" src="sprites/gen5ani/${id}.gif" data-alt="sprites/gen5/${id}.png" style="animation-delay:${i*.3}s" alt="">`).join('')
  const rightMons=teamIds.slice(2,4).map((id,i)=>`<img class="vm" src="sprites/gen5ani/${id}.gif" data-alt="sprites/gen5/${id}.png" style="animation-delay:${.5+i*.3}s" alt="">`).join('')
  return `<div class="end-stinger" data-a="stinger-skip"><div class="vic-bg"></div>${confetti}<div class="lb-bar top">SURVIVAL ISLAND · MATCH COMPLETE</div><div class="vic-center"><div class="vic-kicker">1ST PLACE · 8인 중 최후의 생존자</div><h1 class="vic-title">최후의 생존자!</h1><div class="vic-lineup">${leftMons}<img class="vt" src="sprites/trainers/${esc(myAvatar)}.png" alt="">${rightMons}</div><div class="pk-win vic-invite">▶ 챔피언의 방이 열렸습니다 — 전당등록에 도전하세요!</div></div><div class="lb-bar bot">아무 곳이나 클릭해 결과 요약으로 이동 ▼</div></div>`
 }
 const myRank=p&&g?computeRank(g,p):3
 const survTxt=p&&g?time(p.outAt??g.time):'14:28'
 const causeTxt=p?.outCause||'파티 전멸'
 const leadId=p?.team?.[0]?.spec?.id||'typhlosion'
 const rain=Array.from({length:30},(_,i)=>`<i class="rain-px" style="left:${(i*29+3)%96}%;animation-duration:${1.2+(i%4)*.3}s;animation-delay:${-(i%7)*.22}s"></i>`).join('')
 return `<div class="end-stinger" data-a="stinger-skip"><div class="def-bg"></div>${rain}<div class="lb-bar top is-crimson">SURVIVAL ISLAND · ELIMINATED</div><div class="def-center"><div class="def-rank">FINAL RANK #${myRank} / ${g?.players?.length||8} · 생존 ${survTxt} · ${esc(causeTxt)}</div><h1 class="def-title">눈앞이 캄캄해졌다…</h1><div class="def-cast"><img class="dt" src="sprites/trainers/${esc(myAvatar)}.png" alt=""><img class="dm" src="sprites/gen5/${esc(leadId)}.png" alt=""></div><div class="pk-win-dark def-box">“더 이상 싸울 수 있는 포켓몬이 없다…”<br>잠시 후 경기 결과와 8인 순위표로 이동합니다.</div></div><div class="lb-bar bot is-crimson">아무 곳이나 클릭해 결과 보기 ▼</div></div>`
}
function openHofCeremony(record,startAct='machine',startIdx=0,returnToGal=false){
 clearInterval(hofTimer)
 if(!record?.team?.length)return
 hofReturnToGallery=returnToGal
 hofCeremony={record,act:startAct,idx:startIdx,entryNo:Math.max(1,(loadMeta().hofRecords||[]).length)}
 hofShutter=startAct==='spotlight'
 if(!mute)music('Hall of Fame',effVol('bgm')*.55)
 if(startAct==='machine'){
  audio('legend')
  hofTimer=setTimeout(()=>advanceHofCeremony(),2200)
 }else if(startAct==='spotlight'){
  const sp=mon(record.team[startIdx]?.id)
  if(sp)playCry(sp,120)
  hofTimer=setTimeout(()=>advanceHofCeremony(),2400)
 }
 renderHofMount()
}
function advanceHofCeremony(){
 clearTimeout(hofTimer)
 if(!hofCeremony)return
 const tm=hofCeremony.record.team||[]
 if(hofCeremony.act==='machine'){
  hofCeremony.act='spotlight';hofCeremony.idx=0;hofShutter=true
  const sp=mon(tm[0]?.id);if(sp)playCry(sp,120)
  hofTimer=setTimeout(()=>advanceHofCeremony(),2400)
 }else if(hofCeremony.act==='spotlight'){
  if(hofCeremony.idx+1<tm.length){
   hofCeremony.idx++;hofShutter=true
   const sp=mon(tm[hofCeremony.idx]?.id);if(sp)playCry(sp,120)
   hofTimer=setTimeout(()=>advanceHofCeremony(),2400)
  }else{
   hofCeremony.act='finale';hofShutter=false
  }
 }
 renderHofMount()
}
function renderHofMount(){
 let el=$('#hof-layer')
 if(!hofCeremony){el?.remove?.();return}
 if(!el&&typeof document.createElement==='function'&&document.body?.append){
  el=document.createElement('div');el.id='hof-layer';document.body.append(el)
 }
 if(el)el.innerHTML=renderHofCeremonyHtml()
}
function renderHofCeremonyHtml(){
 if(!hofCeremony)return ''
 const rec=hofCeremony.record,tm=rec.team||[]
 const shutter=hofShutter?'<div class="hof-shutter"></div>':''
 hofShutter=false
 if(hofCeremony.act==='machine'){
  const balls=Array.from({length:6},()=>`<div class="hof1-ball"><img src="sprites/itemicons/poke-ball.png" alt=""></div>`).join('')
  return `<div class="hof-ceremony" data-a="hof-next"><div class="hof-top-bar"><strong>전당 기록 장치 기동 중…</strong><small>ACT 1 · HALL OF FAME ARCHIVE</small></div><div class="hof1-bg"></div><div class="hof1-col" style="left:8%"></div><div class="hof1-col" style="left:21%"></div><div class="hof1-col" style="right:21%"></div><div class="hof1-col" style="right:8%"></div><div class="hof1-deck">${balls}</div><div class="pk-win hof1-note">함께 싸운 ${tm.length}마리의 파트너를 전당에 영구히 기록합니다!</div></div>`
 }
 if(hofCeremony.act==='spotlight'){
  const i=Math.max(0,Math.min(tm.length-1,hofCeremony.idx)),m=tm[i]
  const pips=tm.map((x,k)=>`<div class="h2-pip ${k<i?'done':k===i?'cur':''}"><img src="sprites/gen5/${esc(x.id)}.png" alt=""></div>`).join('')
  const sex=m.gender==='male'?' ♂':m.gender==='female'?' ♀':''
  const typeBadges=(m.types||['normal']).map(t=>`<i class="${t}">${esc(d.typesById.get(t)?.nameKo||t)}</i>`).join('')
  const heldIc=m.heldId&&it(m.heldId)?.icon?img(it(m.heldId).icon):''
  const mv1=m.moves?.[0]?`${m.moves[0].nameKo} (${d.typesById.get(m.moves[0].type)?.nameKo||m.moves[0].type})`:'-'
  const mv2=m.moves?.[1]?`${m.moves[1].nameKo} (${d.typesById.get(m.moves[1].type)?.nameKo||m.moves[1].type})`:'-'
  const ribbonIc=rec.badgeType&&it('badge-'+rec.badgeType)?.icon?it('badge-'+rec.badgeType).icon:'sprites/itemicons/badge-dragon.png'
  return `<div class="hof-ceremony" data-a="hof-next">${shutter}<div class="hof-top-bar"><strong>포켓몬리그 챔피언 전당 각인</strong><small>ACT 2 · INDIVIDUAL REGISTRY</small></div><div class="hof2-bg"></div><div class="hof2-pips">${pips}</div><div class="hof2-grid"><div class="hof2-ped"><div class="hof2-box-ring"></div><img class="mon" src="sprites/gen5ani/${esc(m.id)}.gif" data-alt="sprites/gen5/${esc(m.id)}.png" alt="${esc(m.nameKo)}"></div><div class="pk-win hof2-ledger"><span class="hof2-no">RECORD NO. 0${i+1} / 0${tm.length}</span><h2>${esc(m.nameKo)}${sex}<small>Lv.${m.level}</small></h2><div class="hof2-types">${typeBadges}</div><div class="hof2-cells"><div class="hof2-cell"><small>특성</small><b>${esc(m.abilityNameKo||'특성 없음')}</b></div><div class="hof2-cell"><small>지닌 도구</small><b>${heldIc}${esc(m.heldNameKo||'없음')}</b></div><div class="hof2-cell"><small>기술 1</small><b>${esc(mv1)}</b></div><div class="hof2-cell"><small>기술 2</small><b>${esc(mv2)}</b></div></div><div class="hof2-ribbon"><img src="${ribbonIc}" alt=""><div><strong>서바이벌 아일랜드 챔피언 리본 각인</strong><span>격파: ${esc(rec.championNameKo)} · ID:${esc(rec.trainerId)}</span></div></div></div></div><div class="hof2-cap">클릭하여 다음 파트너 각인 (${i+1}/${tm.length})</div></div>`
 }
 const left=[4,2,0].map(k=>tm[k]).filter(Boolean)
 const right=[1,3,5].map(k=>tm[k]).filter(Boolean)
 const slot=(m,tier)=>`<div class="hof3-slot ${tier}"><img src="sprites/gen5ani/${esc(m.id)}.gif" data-alt="sprites/gen5/${esc(m.id)}.png" alt="${esc(m.nameKo)}"><span>${esc(m.nameKo)}<small>Lv.${m.level}</small></span></div>`
 const leftHtml=left.map((m,idx)=>slot(m,'t'+(left.length-idx))).join('')
 const rightHtml=right.map((m,idx)=>slot(m,'t'+(idx+1))).join('')
 const sparks=Array.from({length:16},(_,i)=>`<i class="hof3-spark" style="left:${(i*21+6)%90+5}%;bottom:${18+(i*19)%58}%;animation-delay:${-(i%5)*.6}s"></i>`).join('')
 return `<div class="hof-ceremony"><div class="hof-top-bar"><strong>포켓몬리그 챔피언을 축하합니다!</strong><small>서바이벌 아일랜드 전당등록 · ${esc(rec.championNameKo)} 격파</small></div><div class="hof3-bg"><div class="hof3-beam" style="left:10%;transform:rotate(-16deg)"></div><div class="hof3-beam" style="left:32%;transform:rotate(-6deg)"></div><div class="hof3-beam" style="right:32%;transform:rotate(6deg)"></div><div class="hof3-beam" style="right:10%;transform:rotate(16deg)"></div>${sparks}<div class="hof3-floor"></div></div><div class="hof3-lineup">${leftHtml}<div class="hof3-center"><img src="sprites/trainers/${esc(rec.avatar)}.png" alt=""><span>★ 챔피언 ${esc(rec.name)}</span></div>${rightHtml}</div><div class="hof3-bot"><div><strong>트레이너 ${esc(rec.name)} · ID:${esc(rec.trainerId)} · 제${hofCeremony.entryNo}회 전당등록</strong><span>플레이 시간: ${time(rec.timeMs)} · ${esc(rec.date||'')} · BGM: Hall of Fame</span></div><div class="hof3-btns">${btn('hof-export-png','기념 카드 저장',false,false,'pk-btn')}${btn('hof-replay','4막 다시 보기',false,false,'pk-btn sea')}${btn('hof-close',hofReturnToGallery?'기록장으로 돌아가기':'상세 결과 보기',false,false,'pk-btn gold')}</div></div></div>`
}
async function exportHofCardPng(){
 const rec=hofCeremony?.record
 if(!rec)return
 try{
  const cv=document.createElement('canvas');cv.width=1280;cv.height=720
  const ctx=cv.getContext('2d')
  ctx.fillStyle='#991010';ctx.fillRect(0,0,1280,720)
  ctx.fillStyle='#b41515';for(let y=0;y<720;y+=16)ctx.fillRect(0,y,1280,8)
  ctx.fillStyle='#09090c';ctx.fillRect(0,0,1280,88);ctx.fillRect(0,616,1280,104)
  ctx.fillStyle='#ffce54';ctx.fillRect(0,88,1280,6);ctx.fillRect(0,610,1280,6)
  ctx.textAlign='center';ctx.fillStyle='#fff9dc';ctx.font='bold 34px Galmuri14, sans-serif'
  ctx.fillText('포켓몬리그 챔피언 전당등록 기념 카드',640,56)
  ctx.fillStyle='#ffce54';ctx.font='20px Galmuri14, sans-serif'
  ctx.fillText(`챔피언 ${rec.name} (ID:${rec.trainerId}) · 격파: ${rec.championNameKo} · ${time(rec.timeMs)}`,640,664)
  ctx.fillStyle='#d6cba8';ctx.font='16px Galmuri11, sans-serif'
  ctx.fillText((rec.team||[]).map(m=>`${m.nameKo} Lv.${m.level}`).join('  ·  '),640,694)
  const loadIm=src=>new Promise(res=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>res(null);im.src=src})
  ctx.imageSmoothingEnabled=false
  const tr=await loadIm('sprites/trainers/'+rec.avatar+'.png')
  if(tr)ctx.drawImage(tr,550,230,180,180)
  const xs=[110,290,440,840,990,1170],ys=[330,360,390,390,360,330]
  for(let i=0;i<(rec.team||[]).length&&i<6;i++){
   const im=await loadIm('sprites/gen5/'+rec.team[i].id+'.png')
   if(im)ctx.drawImage(im,xs[i]-72,ys[i]-72,144,144)
  }
  const url=cv.toDataURL('image/png')
  const a=document.createElement('a');a.href=url;a.download=`hall-of-fame-${rec.date||'run'}.png`;a.click()
  pushGlobalToast('<div class="toast-item"><b>기념 카드 PNG를 저장했습니다!</b></div>',2000)
 }catch{
  pushGlobalToast('<div class="toast-item"><b>로컬 파일 보안 정책으로 PNG 내보내기가 제한됩니다.</b></div>',2400)
 }
}
function openHofGallery(){
 helpDialog?.close?.()
 const dialog=document.createElement('dialog');helpDialog=dialog;dialog.className='hof-gallery-dialog'
 document.body.append(dialog)
 const recs=loadMeta().hofRecords||[]
 const rows=recs.length?recs.map((r,idx)=>`<article class="hof-gal-card"><div class="mint-box"><img src="sprites/trainers/${esc(r.avatar)}.png" alt=""></div><div class="hof-gal-meta"><strong>제${recs.length-idx}회 · 챔피언 ${esc(r.name)} (ID:${esc(r.trainerId)})</strong><small>${esc(r.date||'')} · ${esc(r.championNameKo)} 격파 · ${time(r.timeMs)} · ${esc(r.difficulty||'')}</small><div class="hof-gal-mons">${(r.team||[]).map(m=>`<img src="sprites/gen5/${esc(m.id)}.png" title="${esc(m.nameKo)} Lv.${m.level}" alt="">`).join('')}</div></div>${btn('hof-gallery-play:'+idx,'4막 다시 보기',false,false,'pk-btn sea')}</article>`).join(''):'<div class="hof-gal-empty">아직 전당등록 기록이 없습니다.<br>최후의 생존자가 되어 챔피언에 도전해 보세요!</div>'
 dialog.innerHTML=`<div class="pk-win-head"><span>전당 등록 기록장 · 도감</span>${btn('exit','닫기',false,false,'pk-btn')}</div><div class="hof-gal-body"><div class="hof-gal-tools">${btn('gal-dex','포켓몬 도감',false,false,'pk-btn gold')}${btn('gal-items','도구 도감',false,false,'pk-btn')}<span class="hof-gal-count">누적 전당등록 ${recs.length}회</span></div>${rows}</div>`
 dialog.onclick=e=>{
  if(e.target===dialog)return dialog.close()
  const b=e.target.closest('button');if(!b)return
  const [act,val]=(b.dataset.a||'').split(':')
  if(act==='exit')return dialog.close()
  if(act==='gal-dex'){dialog.close();return openBook('dex')}
  if(act==='gal-items'){dialog.close();return openBook('itemsDex')}
  if(act==='hof-gallery-play'){const r=recs[+val];if(r){dialog.close();openHofCeremony(r,'machine',0,true)}}
 }
 dialog.onclose=()=>{dialog.remove();if(helpDialog===dialog)helpDialog=null}
 dialog.showModal()
}
function openHubSettings(){
 helpDialog?.close?.()
 const dialog=document.createElement('dialog');helpDialog=dialog;dialog.className='hub-settings-dialog'
 document.body.append(dialog)
 const paint=()=>{
  dialog.innerHTML=`<div class="pk-win-head"><span>환경 설정 · 저장 데이터 · 출처</span>${btn('exit','닫기',false,false,'pk-btn')}</div><div class="hub-settings-body">${soundPopoverHtml()}<div class="hub-settings-actions">${btn('set-clear-save','솔로 중간 저장 삭제',false,!loadSoloSave(),'pk-btn danger')}${btn('set-credits','출처 · 권리 고지',false,false,'pk-btn')}</div></div>`
 }
 dialog.oninput=e=>{
  if(e.target.dataset?.volKey){
   const k=e.target.dataset.volKey
   soundVol[k]=Math.max(0,Math.min(1,e.target.value/100));saveSoundPrefs()
   const pct=e.target.nextElementSibling;if(pct)pct.textContent=e.target.value+'%'
  }
 }
 dialog.onclick=e=>{
  if(e.target===dialog)return dialog.close()
  const b=e.target.closest('button');if(!b)return
  const act=b.dataset.a
  if(act==='exit'||act==='sound-toggle')return dialog.close()
  if(act==='mute'){mute=!mute;saveSoundPrefs();paint()}
  if(act==='sound-reset'){Object.assign(soundVol,DEFAULT_VOL);mute=false;saveSoundPrefs();paint()}
  if(act==='set-clear-save'){clearSoloSave();paint();renderCurrentFrontScreen()}
  if(act==='set-credits'){dialog.close();openCredits()}
 }
 dialog.onclose=()=>{dialog.remove();if(helpDialog===dialog)helpDialog=null}
 paint();dialog.showModal()
}
function renderCurrentFrontScreen(){
 if(screenMode==='boot')return renderBootScreen()
 if(screenMode==='title')return renderTitleScreen()
 if(screenMode==='hub')return renderHubScreen()
 if(screenMode==='lore')return renderProfLore()
 return lobby()
}
function lobby(){
 syncStarterToAvatar()
 const regLbl=REGION_GEN_LABEL[heroRegionPrefix(trainers[avatar])]||'파트너 3종'
 if(setupStep>=1){
  root.className='setup-step-screen'
  const stepper=`<div class="pk-stepper"><div class="st-step ${setupStep>1?'done':'cur'}">${setupStep===1?'▶ ':''}01 트레이너 · 난이도</div><div class="st-conn"></div><div class="st-step ${setupStep>2?'done':setupStep===2?'cur':''}">${setupStep===2?'▶ ':''}02 파트너 선택</div><div class="st-conn"></div><div class="st-step ${setupStep===3?'cur':''}">${setupStep===3?'▶ ':''}03 투입 지역 선택</div></div>`
  const diffs=[['youngster','반바지 꼬마 급'],['easy','조무래기 급'],['normal','엘리트 트레이너 급'],['hard','관장 급'],['elite4','사천왕 급'],['champion','챔피언 급']]
  let body='',foot=''
  if(setupStep===1){
   body=`<div class="setup-step1-grid"><section class="pk-win setup-step1-port"><div class="mint-box"><img src="sprites/trainers/${trainers[avatar]}.png" alt=""></div><div class="setup-step1-nav">${btn('prev','◀',false,false,'pk-btn')}<strong>${esc(heroProfiles[trainers[avatar]]||'')}</strong>${btn('next','▶',false,false,'pk-btn')}</div></section><section class="pk-win setup-step1-form"><h2><span>트레이너 · 난이도 설정</span><small style="font-size:12px;color:#3d5b6f">${regLbl}</small></h2><label>트레이너<select id="hero">${trainerOptionsHtml(avatar)}</select></label><label>닉네임<input maxlength="8" value="${esc(nickname)}"></label><label>봇 난이도<select id="bot-level">${diffs.map(([k,l])=>`<option value="${k}" ${level===k?'selected':''}>${l}</option>`).join('')}</select></label></section></div>`
   foot=`${btn('setup-back-hub','◀ 메인 허브로',false,false,'pk-btn')}${btn('setup-step:2','다음: 파트너 선택 ▶',false,false,'pk-btn gold')}`
  }else if(setupStep===2){
   const trio=heroStarterIndices()
   const cards=trio.map((optIdx,slot)=>{
    const pk=mon(g.options[optIdx])
    const ls=d.battle2LearnsetsByFormId?.get(pk.id)
    const mvs=(ls?.levelUp||[]).filter(([,lv])=>lv<=10).slice(-2).map(([mid])=>d.battle2MovesById?.get(mid)).filter(Boolean)
    return `<button class="s-card c${slot}${starter===optIdx?' on':''}" data-a="starter:${optIdx}"><div class="s-art">${art(pk)}</div><div class="s-name">${esc(hudName(pk))}</div><div>${types(pk)} <small style="color:#466275">· BST ${pk.bst}</small></div><div class="s-mvs">${mvs.map(mv=>`<div class="s-mv"><b>${esc(mv.nameKo)}${moveClassIcon(mv.damageClass)}</b><span>${esc(d.typesById.get(mv.type)?.nameKo||'')} ${mv.power?'· '+g.effectiveMovePower(mv,0):''}</span></div>`).join('')}</div><div class="s-stats"><div>공격<b>${pk.baseStats.A}</b></div><div>특공<b>${pk.baseStats.C}</b></div><div>스피드<b>${pk.baseStats.S}</b></div></div></button>`
   }).join('')
   const itemsHtml=Object.entries(d.rules.match.starter.items).map(([id,n])=>`<span class="s-item-chip">${img(it(id).icon)}${esc(it(id).nameKo)} ×${n}</span>`).join('')
   body=`<div class="setup-grid"><aside class="pk-win setup-left"><strong style="color:var(--px-sea);font-size:13px">STEP 01 선택 요약</strong><div class="mint-box"><img src="sprites/trainers/${trainers[avatar]}.png" alt=""></div><h3>${esc(nickname||'지우')}</h3><div class="setup-kv"><div>지방: <b>${esc(regLbl)}</b></div><div>난이도: <b>${esc(DIFF_LABELS[level]||'엘리트 트레이너 급')}</b></div><div>규칙: <b>Battle 2.0 공정 AI</b></div></div><div class="setup-items"><small>기본 지급 시작 도구</small>${itemsHtml}</div></aside><section class="pk-win setup-right"><h2>파트너 포켓몬 선택 <small>${regLbl} · 풀 / 불 / 물 · Lv.10</small></h2><div class="setup-step2-trio">${cards}</div></section></div>`
   foot=`${btn('setup-step:1','◀ 이전: 트레이너 설정',false,false,'pk-btn')}${btn('setup-step:3','다음: 투입 지역 선택 ▶',false,false,'pk-btn gold')}`
  }else{
   const zId=landing||'forest'
   body=`<section class="pk-win setup-step3-panel"><h2 style="width:100%;margin:0;color:var(--px-sea)">투입 지역 선택 · <b>${esc(g.zone.get(zId)?.nameKo||'숲')}</b></h2><div class="atlas">${mapPins(g,null,false,zId)}</div>${landingTypes(zId)}</section>`
   foot=`${btn('setup-step:2','◀ 이전: 파트너 선택',false,false,'pk-btn')}${btn('deploy',(g.zone.get(zId)?.nameKo||'숲')+'에 투입 ▶',false,false,'pk-btn gold')}`
  }
  root.innerHTML=`<div class="setup-wrap">${stepper}${body}<footer class="setup-foot">${foot}</footer></div>`
  return
 }
 root.className='lobby'
 root.innerHTML=`<header><b>◈　SURVIVAL ISLAND <small>1.6.0${SOLO_ONLY?' · WEB':''}</small></b><div>${sound()}</div></header>
 <div class="logo"><small>◆　 P O K É M O N　 S U R V I V A L 　◆</small><h1>서바이벌 아일랜드</h1><span>8인 생존전　·　트레이너 1명 + 봇 7명</span></div>
 <div class="lobby-deck">
  <section class="lobby-trainer-card"><h2><span>01　트레이너</span><span class="region-pill">${regLbl}</span></h2><div class="portrait">${btn('prev','◀')}${img('sprites/trainers/'+trainers[avatar]+'.png')}${btn('next','▶')}</div>
  <label>트레이너<select id="hero">${trainerOptionsHtml(avatar)}</select></label>
  <label>닉네임<input maxlength="8" value="${esc(nickname)}"></label><label>봇 난이도<select id="bot-level">${[['tutorial','튜토리얼 (입문)'],['youngster','반바지 꼬마 급'],['easy','조무래기 급'],['normal','엘리트 트레이너 급'],['hard','관장 급'],['elite4','사천왕 급'],['champion','챔피언 급']].map(([k,l])=>`<option value="${k}" ${level===k?'selected':''}>${l}</option>`).join('')}</select></label></section>
  <section class="lobby-partner-card"><h2>02　파트너 선택 <small>${regLbl} · 풀 / 불 / 물 · Lv.10</small></h2>
  ${starterPanelHtml(false,false)}</section>
 </div>
 ${SOLO_ONLY?'':`<section class="lan-join"><div class="lan-join-head"><h2>멀티플레이</h2>${btn('lan-help','?',false,false,'help-btn'+(roomError.includes('[LAN-')?' has-alert':''))}</div><select id="room-transport" aria-label="연결 방식"><option value="cloud" ${roomTransport==='cloud'?'selected':''}>Supabase (코드 간편)</option><option value="lan" ${roomTransport==='lan'?'selected':''}>LAN (IPv4:포트)</option></select>${roomTransport==='lan'?`<input id="room-host" placeholder="호스트 IP:포트 (예: 192.168.0.10:8137)" value="${esc(roomHostInput)}" autocomplete="off">`:''}<input id="room-code" maxlength="8" placeholder="방 코드" autocomplete="off">${btn("room-create","방 만들기")}${btn("room-join","참가")}<small role="status">${esc(roomError)}</small></section>`}
 <footer class="lobby-legal"><div class="legal-lines"><strong>비영리 팬게임 · 상업적 이용 금지</strong><span>© Pokémon / Nintendo / Creatures Inc. / GAME FREAK inc. 비공식 팬 프로젝트 · 리소스 출처: <a href="https://github.com/pagefaultgames/pokerogue-assets" target="_blank" rel="noopener noreferrer">PokéRogue Assets</a> (CC BY-NC-SA 4.0 / CC0) · <a href="https://play.pokemonshowdown.com/sprites/gen5/" target="_blank" rel="noopener noreferrer">Pokémon Showdown / Smogon</a> · PokéAPI · Galmuri (OFL 1.1)</span></div>${btn('credits','출처 · 권리 고지',false,false,'legal-btn')}</footer>${landing?landingMenu():''}`
}
function reset(){clearTimeout(factionIntroTimer);clearTimeout(factionShutterTimer);factionIntro=null;factionShutter=null;factionIntroShownForMatch=null;$('#shutter-layer')?.remove?.();clearTimeout(champVsTimer);clearTimeout(endStingerTimer);clearTimeout(hofTimer);champCutscene=null;endStinger=null;endStingerShown=false;hofCeremony=null;hofRecordedForGame=null;hofReturnToGallery=false;multiModalOpen=false;tutLorePage=-1;tutScale=1;lastAutoRegion='';lastAutoFight=false;$('#hof-layer')?.remove?.();shiftMode=null;meterPinned=false;watchSeat=null;lastCountdown='';pendingChoice=null;hovered=null;setBagMode('bag');battleMapOpen=false;battleBagOpen=false;battleInfoModalOpen=false;book=null;helpDialog?.close?.();helpDialog=null;copiedKey='';clearTimeout(copiedTimer);roomDropPick='';lastDropSec='';tut=null;dotFlashes.clear();statusAlert=null;clearTimeout(dotFlashTimer);clearTimeout(statusAlertTimer);clearTimeout(hoverTimer);clearTimeout(toastTimer);globalToasts.length=0;factionOpen=false;muralOpen=false;narrExpanded=false;narrAtBottom=true;narrScrollTop=0;dragging=false;captureSwapUid=null;mapZoomOpen=false;tutMin=false;resultTab='summary';resultLogFilter='all';resultLogAsc=false;hofReplayKey=0;landing=null;place=pop=null;musicState='';music('',0);movie=null;walkKey='';g=new Match(d);p=null;paused=false;speed=1;starter=0;syncStarterToAvatar();previous=null;if(IS_REAL_BROWSER&&screenMode==='hub')renderHubScreen();else{setupStep=0;screenMode='setup';lobby()}}
function mapZoomModal(view,locked){
 return `<div class="shade"><section class="landing map-zoom-modal"><div class="mz-head"><h2>🗺 서바이벌 아일랜드 전체 지도</h2>${btn('map-zoom-close','✕ 닫기',false,false,'copy-btn')}</div><div class="mz-legend"><span><i class="lg-cur"></i>현재 위치</span><span>점선 · 수로/지름길　♪ 소음　가스 · 특성 억제</span><span><i class="lg-road"></i>이동 가능</span><span><i class="lg-warn"></i>폐쇄 임박</span><span><i class="lg-shut"></i>금지구역</span><span>⚡레이드 · 🏅체육관 · ★사천왕 · ☠악의조직 · ✦메가스팟 · ◆전설</span></div><div class="atlas atlas-zoom">${mapPins(g,view,locked)}</div></section></div>`
}
function landingMenu(){
 return '<div class="shade"><section class="landing"><h2>시작 지역 선택</h2><div class="atlas">'+mapPins(g,null,false,landing)+'</div>'+landingTypes(landing)+'<div class="row">'+btn('landing-cancel','돌아가기')+btn('deploy',g.zone.get(landing).nameKo+'에 투입',false,false,'gold')+'</div></section></div>'
}
const statusColors={poison:'#8b37ce',freeze:'#48b8ef',burn:'#f07428',paralysis:'#e5b900',confusion:'#e7509d',sleep:'#7779d1',drowsy:'#7779d1',trap:'#875739'}
function statusRim(m){
 const entries=Object.keys(m.status).filter(key=>statusColors[key])
 if(!entries.length)return ''
 const gradient=entries.map((key,i)=>statusColors[key]+' '+i*100/entries.length+'% '+(i+1)*100/entries.length+'%').join(',')
 return '<span class="status-rim" title="'+entries.map(key=>statusNames[key]).join(', ')+'" style="--rim:'+ (entries.length===1?statusColors[entries[0]]:'conic-gradient('+gradient+')')+'"></span>'
}
const climate={normal:'일반',sun:'쾌청',rain:'비',sand:'모래바람',snow:'눈',blizzard:'눈보라',grassy:'그래스',electric:'일렉트릭',psychic:'사이코',misty:'미스트'}
const verbs={give:'건네기',search:'탐색',track:'추적',stealth:'은신',move:'이동',useItem:'도구 사용',switch:'교체',attack:'공격',item:'도구',leadSwap:'선두 교체',eatHeld:'열매 먹기',fieldSkill:'필드 기술',flee:'도주',ball:'포획'}
const genderMark=m=>m.gender==='male'?' ♂':m.gender==='female'?' ♀':''
const secs=n=>Math.max(0,Math.ceil((n-g.time)/1000))+'초'
function mult(a,b,incoming){
 const x=g.matchup(a,b),sym=g.g.visibility.typePreview.bands.find(t=>t.eighths.includes(x*8))?.symbol||'·'
 return `<span class="${x===1?'':(x>1)!==incoming?'good':'bad'}">${incoming?'피':'공'} ${sym} ×${x}</span>`
}
function effSym(v){return v>=4?'◎':v>=2?'◎':v===0?'×':v<1?'△':'○'}
function moveLockReason(m,mv){
 if(!m||!mv)return ''
 const held=g.effectiveHeld?g.effectiveHeld(m):m.held
 const bt=m.battleTemp||{}
 if(['choice-band','choice-specs','choice-scarf'].includes(held)&&bt.choiceLockedMoveId&&mv.id!==bt.choiceLockedMoveId)return '구애'
 if(bt.tauntTurns>0&&mv.damageClass==='status')return '도발'
 if(held==='assault-vest'&&mv.damageClass==='status')return '조끼'
 if(bt.disabledMoveId&&bt.disableTurns>0&&mv.id===bt.disabledMoveId)return '봉인'
 if(bt.encoreTurns>0&&bt.encoreMoveId&&mv.id!==bt.encoreMoveId)return '앵콜'
 if(bt.torment&&bt.lastUsedMoveId&&mv.id===bt.lastUsedMoveId)return '트집'
 return ''
}
function moveButtonsHtml(m,foe,disabledAll=false){
 if(!m)return ''
 const usable=g.usableMoveSlots(m)
 if(!usable.length){
  return btn('mv:struggle',`<span class="mv-top"><span class="mv-name-wrap"><b>발버둥</b>${moveClassIcon('physical')}</span><span class="mv-pp">∞</span></span><span class="mv-meta">위력 50 · 필중</span>`,false,disabledAll||!m.hp,'mv-btn t-normal')
 }
 return (m.moves||[]).map((slotObj,i)=>{
  const mv=g.getMove(slotObj.id)
  const isStatus=mv.damageClass==='status'
  const v=(!isStatus&&foe)?g.moveEffectiveness(mv,foe):null
  const effBadge=(v!==null&&mv.type!=='typeless')?`<span class="mv-eff">${effSym(v)}</span>`:''
  const meta=moveMetaCompact(mv,false)
  const lock=(slotObj.pp||0)>0&&!usable.includes(i)?moveLockReason(m,mv):''
  const lockBadge=lock?`<span class="mv-lock">${lock}</span>`:''
  const dis=disabledAll||!m.hp||(slotObj.pp||0)<=0||!usable.includes(i)
  return btn('mv:'+i,`<span class="mv-top"><span class="mv-name-wrap"><b>${esc(mv.nameKo)}</b>${moveClassIcon(mv.damageClass)}</span>${lockBadge}${effBadge}<span class="mv-pp">${slotObj.pp}/${slotObj.maxPp}</span></span><span class="mv-meta">${meta}</span>`,false,dis,'mv-btn t-'+mv.type+(lock?' is-locked':''))
 }).join('')
}
function card(m,enemy=false,q){
 const view=viewedPlayer(),spectating=view!==p
 const live=m.hp/m.max,active=g.round?view.team[0]:view.fight?g.activeMon(view):view.team[0]
 const st=primaryStatus(m),nowMs=Date.now(),fl=dotFlashes.get(m.uid),hasFlash=!!(fl&&fl.until>nowMs)
 const stBadges=m.hp?Object.keys(m.status).filter(k=>statusColors[k]).map(k=>`<span class="st-pill st-pill-${k}">${statusNames[k]}</span>`).join(''):''
 const megaBadge=m.megaForm?'<span class="mega-badge">MEGA</span>':''
 const dotBadge=hasFlash&&fl.dmg>0?`<span class="dot-dmg st-pill-${fl.status}">−${fl.dmg}</span>`:''
 const er=g.d.rules.growth?.earlyRevive
 const spriteCls=[st?'st-'+st:'',teraClass(m)].filter(Boolean).join(' ')
 const idx=enemy?-1:view.team.indexOf(m)
 const chosen=spectating?view.choice:activeChoice()
 const disabled=spectating||(enemy?!g.round:!!chosen&&!!view.fight&&!view.fight.league)
 const fullName=m.spec.displayNameKo||m.spec.nameKo
 const short=hudName(m.spec,!!m.megaForm)
 if(enemy){
  const teraTag=m.teraType?`<span class="tera-badge t-${m.teraType}">✦테라</span>`:''
  const stOverlay=stBadges||dotBadge?`<div class="enemy-status-overlay">${stBadges}${dotBadge}</div>`:''
  const enemyRanks=m.hp?rankChipsHtml(m,'enemy-ranks'):''
  const label=`<div class="enemy-head">${q?'<div class="enemy-owner"><b>'+esc(q.name)+'</b></div>':''}<div class="enemy-title" title="${esc(fullName)}">${megaBadge}<span class="enemy-mon-name">${esc(short)}${genderMark(m)}</span><small class="enemy-lv">Lv.${m.level}</small></div><div class="enemy-types">${types({types:g.activeTypes(m)})}${teraTag}</div>${enemyRanks}</div><div class="enemy-art">${art(m.spec,m.uid,spriteCls)}${stOverlay}</div><div class="hp"><div style="width:${live*100}%;background:${live>.5?'#36c99a':live>.2?'#ffbb40':'#f66'}"></div></div>`
  return btn('enemy:'+q?.i,label,!!q&&target===q,disabled,'card enemy'+(m.hp?'':' faint')+(m.megaForm?' is-mega':'')+(m.teraType?' has-tera tera-card-'+m.teraType:'')+(hasFlash?' dot-flash-'+fl.status:''))
 }
 const canUnequip=!spectating&&!view.fight&&!g.round&&(!view.busy||view.busy.kind==='search')
 const reviveMeta=!m.hp&&!g.round&&er&&g.time<=er.untilMs&&m.faintedAt!=null?'<span class="revive-cd">소생 '+Math.max(1,Math.ceil((m.faintedAt+er.delayMs-g.time)/1000))+'초</span>':'기절'
 const heldOverlay=m.held?`<span class="held-chip${canUnequip?' can-unequip':''}${m.heldConsumedInBattle?' held-consumed':''}" data-unequip="${m.uid}" title="${esc(it(m.held).nameKo)}${m.heldConsumedInBattle?' (전투 중 소비됨 · 종료 후 복구)':''}${!it(m.held).held?' (운반 전용)':''}${canUnequip?' (클릭하여 해제)':''}">${img(it(m.held).icon,'held-icon')}</span>`:''
 const moveSum=(m.moves||[]).map(s=>g.getMove(s.id)?.nameKo).filter(Boolean).join(' · ')||'발버둥'
 const recallBadge=m.pendingMoveRecall?'<span class="recall-badge" title="기술 떠올림 가능">✦ 떠올림</span>':''
 const faceFoot=idx===0&&m===active?'<span class="lead">선두</span>':'<small class="face-lv">Lv.'+m.level+'</small>'
 const fieldTag=(idx===0&&m.abilityId&&g.gas(view.region)&&m.abilityId!=='neutralizing-gas'?'<strong>억제 </strong>':'')+esc(abilityNameKo(m.abilityId))+(m.fieldSkillId?' · '+esc(d.fieldSkillsById.get(m.fieldSkillId)?.nameKo||''):'')
 let label=`${statusRim(m)}<span class="slot-num">${idx+1}</span><div class="face">${img(m.spec.assets.partyIcon,'icon'+(spriteCls?' '+spriteCls:''),m.spec.assets.front,m.uid)}${faceFoot}</div><div class="detail"><div class="card-name-row" title="${esc(fullName)}">${megaBadge}${recallBadge}<span class="card-mon-name">${esc(short)}</span><small class="gender-mark">${genderMark(m)}</small><small class="card-lv">Lv.${m.level}</small></div><div class="card-type-row">${types({types:g.activeTypes(m)})}${stBadges}${dotBadge}${heldOverlay}</div><div class="card-life-row"><div class="hp"><div style="width:${live*100}%;background:${live>.5?'#36c99a':live>.2?'#ffbb40':'#f66'}"></div></div><small class="card-meta">${m.hp?'<span class="hp-txt">HP '+m.hp+'/'+m.max+'</span>':reviveMeta}</small></div><span class="card-style-tag${m.teraType?' is-tera':''}" title="${esc(moveSum)}">${m.teraType?'✦테라 · ':''}${esc(moveSum)}</span><small class="field-card-tag">${fieldTag}</small></div><div class="xpbar" title="경험치 ${m.xp} / ${g.nextLevelXp(m)}"><div style="width:${m.level>=(g.g?.levelCurve?.cap||100)?100:Math.min(100,m.xp/g.nextLevelXp(m)*100)}%"></div></div>`
 const html=btn('pick:'+m.uid,(shiftMode&&canShift(shiftMode,idx)?'<span class="shift-sign">교체</span>':'')+label,!spectating&&sel===m,disabled,'card '+(shiftMode&&canShift(shiftMode,idx)?'shift-target ':'')+(m===active?'is-active-mon ':'')+(m.hp?'':' faint')+(m.megaForm?' is-mega':'')+(m.teraType?' has-tera tera-card-'+m.teraType:'')+(st?' has-st-'+st:'')+(hasFlash?' dot-flash-'+fl.status:''))
 return shiftMode||spectating||view.fight||g.round?html.replace('<button','<button data-slot="'+idx+'"'):html.replace('<button','<button draggable="true" data-slot="'+idx+'"')
}
function slots(list,n,offset=0){return list.map(m=>card(m)).join('')+Array.from({length:Math.max(0,n-list.length)},(_,i)=>'<div class="empty" data-slot="'+(offset+list.length+i)+'">＋</div>').join('')}
function patchChildren(current,next){
 const incoming=[...next.childNodes]
 for(let i=0;i<incoming.length;i++){
  const source=incoming[i],existing=current.childNodes[i]
  if(!existing){current.append(source);continue}
  if(existing.nodeType!==source.nodeType||existing.nodeName!==source.nodeName||
     existing.nodeType===1&&(
      existing.tagName==="IMG"&&(existing.getAttribute("src")!==source.getAttribute("src")||existing.dataset.mon!==source.dataset.mon)||
      existing.dataset?.start!==source.dataset?.start
     )){
   existing.replaceWith(source);continue
  }
  if(existing.nodeType!==1){if(existing.nodeValue!==source.nodeValue)existing.nodeValue=source.nodeValue;continue}
  for(const {name} of [...existing.attributes])if(!source.hasAttribute(name))existing.removeAttribute(name)
  for(const {name,value} of source.attributes)if(existing.getAttribute(name)!==value)existing.setAttribute(name,value)
  patchChildren(existing,source)
 }
 while(current.childNodes.length>incoming.length)current.lastChild.remove()
}
function put(id,s){
 const el=$('#'+id)
 if(!el)return
 if(el._html===s||id==='top'&&el.contains?.(document.activeElement)&&document.activeElement?.type==='range')return
 const focusKey=['action','modal'].includes(id)&&el.contains?.(document.activeElement)?document.activeElement?.dataset?.a:null
 const scrollList=id==='modal'?el.querySelector?.('.field-targets'):id==='bag'?el.querySelector?.('.bag-scroll-area'):null
 const listTop=scrollList?.scrollTop
 const nl=id==='stage'?el.querySelector?.('.narrate-list'):null
 const prevTop=nl?nl.scrollTop:narrScrollTop
 const wasBottom=nl?(nl.scrollHeight-nl.clientHeight-nl.scrollTop<=14):narrAtBottom
 if(['stage','party','map','bag'].includes(id)&&el.childNodes){
  const template=document.createElement('template')
  template.innerHTML=s
  patchChildren(el,template.content)
 }else el.innerHTML=s
 el._html=s
 if(focusKey)Array.from(el.querySelectorAll?.('button[data-a]')||[]).find(b=>b.dataset.a===focusKey&&!b.disabled)?.focus({preventScroll:true})
 if(listTop!=null){const list=id==='modal'?el.querySelector?.('.field-targets'):el.querySelector?.('.bag-scroll-area');if(list)list.scrollTop=listTop}
 if(id==='stage'){
  const updated=el.querySelector?.('.narrate-list')
  if(updated){
   if(wasBottom&&narrAtBottom)updated.scrollTop=updated.scrollHeight
   else updated.scrollTop=prevTop
  }
 }
}
let shiftMode=null,meterPinned=false
function shiftSnapshot(m){
 return {owner:p.i,from:p.team.indexOf(m),ids:p.team.map(x=>x.uid)}
}
function canShift(mode,to){
 if(!mode||!p||book||helpDialog||mode.owner!==p.i||p.out||viewedPlayer()!==p||movie||paused||g.done||g.round||p.fight||p.regionEvent||g.inPresentation(p)||g.buried(p)||p.busy&&p.busy.kind!=='search'||pop||mapZoomOpen)return false
 const {from,ids}=mode,team=p.team
 if(team.length!==ids.length||team.some((x,i)=>x.uid!==ids[i])||from===to||to<0||to>=6||!team[from]||!team[to]||team[from].status.trap||team[to].status.trap)return false
 return from!==0&&to!==0||!g.finalPending&&!!team[from===0?to:from].hp
}
function shiftButton(m){
 const mode=shiftSnapshot(m),ok=p.team.some((_,i)=>canShift(mode,i))
 return btn('party-shift','포켓몬 이동',false,!ok)+(ok?(mode.from===0||canShift(mode,0)?'<small>선두 교체 2초</small>':''):'<small>교체 가능한 대상 없음</small>')
}
function effortShape(m,axes,point){
 const max=g.d.rules.growth?.effortValues?.maxPerStat||252
 const points=axes.map(([k],i)=>point(i,72*Math.min(1,Math.max(0,(m.ev?.[k]||0)/max))))
 return '<polygon class="ev-shape" points="'+points.join(' ')+'"/>'
}
function abilityBrief(a){
 if(a.fieldEffectIds.includes('pickup-search'))return '빈칸에 도구 획득 · 탐색 10%, 출전 후 50%'
 return [...new Set([...a.fieldEffectIds,...a.battleEffectIds].map(fieldEffectLabel))].join(' · ')||'적용 효과 없음'
}
function inspectionAbility(m){
 const a=d.fieldAbilitiesById.get(m.abilityId)
 const b2=d.battle2AbilitiesById?.get(m.abilityId)
 if(!a&&!b2)return '특성 없음'
 const suppressed=p.team[0]===m&&!p.fight&&!g.round&&g.gas(p.region)&&m.abilityId!=='neutralizing-gas'
 return '<b>'+esc(a?.nameKo||b2?.nameKo)+'</b>'+(!m.hp?' · 기절':suppressed?' · 필드 억제':'')+'<span class="effect-brief">'+esc(a?abilityBrief(a):(b2?.isMegaOnly?'메가진화 전용 특성':'전투 특성'))+'</span>'
}
const meterMarkup='<span class="meter-wrap"><button type="button" data-a="stamina-info" aria-describedby="meter-tip" class="mini-meter"><span>스태미너</span><span id="meter-num"></span><span class="meter-track"><i id="meter-fill"></i></span></button><span popover="manual" role="tooltip" id="meter-tip"></span></span>'
function meterValue(){return Math.floor((p.stamina2??(g.maxStamina2?g.maxStamina2(p):g.g.stamina.max*2))/2)}
function meterText(){
 const a=p.busy,cost=k=>Math.floor(g.actionCost(k,g.tutorialScripted?null:p))
 const wait=n=>(g.staminaWait(p,n)/1000).toFixed(1)+'초'
 const maxSt=g.maxStamina?g.maxStamina(p):g.g.stamina.max
 const after=a?.cost?Math.max(0,Math.floor((g.availableStamina(p)+g.actionCharge(a)-g.actionCharge(a,true))/2)):null
 return ['탐색 '+cost('search')+' · 이동 '+cost('move')+' · 은신 '+cost('stealth'),after==null?'':'행동 후 예상 '+after,p.fight||g.round||g.inPresentation(p)?'전투 중 고정':'휴식 시 탐색까지 '+wait(cost('search'))+' · 완충까지 '+wait(maxSt)].filter(Boolean).join('\n')
}
function updateMeter(close=false){
 const el=root.querySelector?.('.mini-meter'),tip=root.querySelector?.('#meter-tip')
 if(!el?.querySelector||!tip||!p)return
 const max=g.maxStamina?g.maxStamina(p):g.g.stamina.max,value=meterValue()
 el.querySelector('#meter-num').textContent=value+' / '+Math.floor(max)
 el.querySelector('i').style.width=Math.min(100,value/max*100)+'%'
 tip.textContent=meterText()
 const show=()=>{
  if(!tip.isConnected||!tip.showPopover)return
  if(!tip.matches(':popover-open'))tip.showPopover()
  const b=logicalBox(el.getBoundingClientRect())
  tip.style.left=Math.max(6,Math.min(b.left,gameWidth()-tip.offsetWidth-6))+'px'
  tip.style.top=Math.max(6,b.top>=tip.offsetHeight+6?b.top-tip.offsetHeight-4:b.bottom+4)+'px'
 }
 const hide=()=>{if(!meterPinned)tip.hidePopover?.()}
 el.onmouseenter=el.onfocus=show
 el.onmouseleave=el.onblur=hide
 if(close)hide()
 else if(meterPinned)show()
}
function statsRadar(m,minCap=180,effort=false){
 const axes=[['H','HP',110,20],['A','공격',185,68],['B','방어',185,150],['S','스피드',110,205],['D','특수방어',35,150],['C','특수공격',35,68]]
 const point=(i,r)=>[110+Math.sin(i*Math.PI/3)*r,113-Math.cos(i*Math.PI/3)*r].map(n=>n.toFixed(2)).join(',')
 const cap=Math.max(minCap,Math.ceil(Math.max(...Object.values(m.stat))/30)*30)
 const polygons=[24,48,72].map(r=>`<polygon class="radar-grid" points="${axes.map((_,i)=>point(i,r)).join(' ')}"/>`).join('')
 return `<svg class="radar" viewBox="0 0 220 225" role="img" aria-label="${axes.map(([k,name])=>name+' '+m.stat[k]).join(', ')}">
 ${polygons}${axes.map((_,i)=>`<path class="radar-grid" d="M110,113 L${point(i,72)}"/>`).join('')}
 <polygon class="radar-value" points="${axes.map(([k],i)=>point(i,72*m.stat[k]/cap)).join(' ')}"/>
 ${effort?effortShape(m,axes,point):''}
 ${axes.map(([k,name,x,y])=>{const mod=m.nature?.modifiers[k]??1;return `<text x="${x}" y="${y}" class="${mod>1?'raised':mod<1?'lowered':''}">${name} ${mod>1?'▲':mod<1?'▼':''}<tspan x="${x}" dy="15">${k==='H'&&m.hp!=null?m.hp+'/'+m.max:m.stat[k]}</tspan></text>`}).join('')}</svg>`
}
function collectSideEffects(side){
 if(!side)return []
 const out=[]
 if(side.walls?.reflect>0)out.push({label:'리플렉터',val:side.walls.reflect+'턴',cls:'is-wall'})
 if(side.walls?.lightScreen>0)out.push({label:'빛의장막',val:side.walls.lightScreen+'턴',cls:'is-wall'})
 if(side.walls?.auroraVeil>0)out.push({label:'오로라베일',val:side.walls.auroraVeil+'턴',cls:'is-wall'})
 if(side.tailwind>0)out.push({label:'순풍',val:side.tailwind+'턴',cls:'is-wind'})
 if(side.safeguard>0)out.push({label:'신비의부적',val:side.safeguard+'턴',cls:''})
 if(side.mist>0)out.push({label:'흰안개',val:side.mist+'턴',cls:''})
 if(side.luckyChant>0)out.push({label:'행운의주문',val:side.luckyChant+'턴',cls:''})
 const hz=side.hazards
 if(hz?.stealthRock)out.push({label:'스텔스록',val:'ON',cls:'is-hz'})
 if(hz?.spikes>0)out.push({label:'압정',val:'×'+hz.spikes,cls:'is-hz'})
 if(hz?.toxicSpikes>0)out.push({label:'독압정',val:'×'+hz.toxicSpikes,cls:'is-hz'})
 if(hz?.stickyWeb)out.push({label:'끈적네트',val:'ON',cls:'is-hz'})
 return out
}
function sideColHtml(side,cls){
 const list=collectSideEffects(side)
 if(!list.length)return ''
 const pages=Math.ceil(list.length/SIDE_PER_PAGE)
 const page=pages>1?Math.floor(Date.now()/5000)%pages:0
 const slice=list.slice(page*SIDE_PER_PAGE,(page+1)*SIDE_PER_PAGE)
 const items=slice.map(x=>`<div class="side-pill ${x.cls}"><span>${esc(x.label)}</span><b>${esc(x.val)}</b></div>`).join('')
 const pageInd=pages>1?`<div class="side-page-ind">${page+1}/${pages}</div>`:''
 return `<div class="battle-side-col ${cls}">${items}${pageInd}</div>`
}
function rankChipsHtml(m,cls){
 const stages=m?.battleTemp?.stages
 if(!stages)return ''
 const chips=RANK_ORDER.filter(([k])=>stages[k]).map(([k,lbl])=>{
  const v=stages[k]
  return `<span class="rank-chip ${v>0?'is-up':'is-dn'}">${lbl} <b>${v>0?'+':''}${v}</b></span>`
 })
 return chips.length?`<div class="${cls}">${chips.join('')}</div>`:''
}
function tempEffectsSummary(m){
 const bt=m?.battleTemp
 if(!bt)return []
 const out=[]
 if(bt.tauntTurns>0)out.push(`도발 (${bt.tauntTurns}턴)`)
 if(bt.disableTurns>0)out.push(`사슬묶기 (${bt.disableTurns}턴)`)
 if(bt.encoreTurns>0)out.push(`앵콜 (${bt.encoreTurns}턴)`)
 if(bt.torment)out.push('트집')
 if(bt.embargoTurns>0)out.push(`도구봉인 (${bt.embargoTurns}턴)`)
 if(bt.healBlockTurns>0)out.push(`회복봉인 (${bt.healBlockTurns}턴)`)
 if(bt.perishCount!=null)out.push(`멸망의노래 (${bt.perishCount}턴)`)
 if(bt.destinyBond)out.push('길동무')
 if(bt.flashFire)out.push('타오르는불꽃 활성')
 return out
}
function battleInfoModalHtml(view,f,q,r){
 const battle=r?g.finalBattle:f
 const z=view.region
 const oppParty=f?.villain||f?.league
 const allyMon=r?view.team[0]:g.activeMon(view)||view.team[0]
 const foeMon=q?g.activeMon(q):oppParty?(living(oppParty)[0]||oppParty.team[0]):f?.wild||null
 const allySide=battle?.sides?.['p:'+view.i]
 const foeSideKey=q?'p:'+q.i:'foe'
 const foeSide=battle?.sides?.[foeSideKey]
 const renderSideList=side=>{
  const list=collectSideEffects(side)
  return list.length?list.map(x=>`<span class="bi-tag ${x.cls}">${esc(x.label)} <b>${esc(x.val)}</b></span>`).join(''):'<small class="bi-none">없음</small>'
 }
 const renderMonDetail=m=>{
  if(!m)return '<small class="bi-none">정보 없음</small>'
  const stages=m.battleTemp?.stages||{}
  const rankRows=RANK_ORDER.map(([k,lbl])=>{
   const v=stages[k]||0
   return `<div class="bi-rank${v>0?' is-up':v<0?' is-dn':''}"><span>${lbl}</span><b>${v>0?'+':''}${v}</b></div>`
  }).join('')
  const temps=tempEffectsSummary(m)
  const tempHtml=temps.length?`<div class="bi-temps">${temps.map(t=>`<span class="bi-tag is-lock">${esc(t)}</span>`).join('')}</div>`:'<small class="bi-none">추가 상태 없음</small>'
  return `<div class="bi-mon-head"><b>${esc(hudName(m.spec))}</b><small>Lv.${m.level}</small></div><div class="bi-rank-grid">${rankRows}</div><div class="bi-sub">개별 상태</div>${tempHtml}`
 }
 const wText=z.weather!=='normal'?`${weatherIcons[z.weather]?.[0]||''} ${weatherIcons[z.weather]?.[1]||climate[z.weather]}${z.weatherOverride?.endsAt>g.time?' ('+secs(z.weatherOverride.endsAt)+')':''}`:'보통'
 const fText=z.field!=='normal'?`${climate[z.field]}필드${z.fieldOverride?.endsAt>g.time?' ('+secs(z.fieldOverride.endsAt)+')':''}`:'일반'
 const trText=battle?.trickRoomTurns>0?`트릭룸 (${battle.trickRoomTurns}턴)`:'없음'
 return `<div class="shade" data-a="battle-info-close"><section class="battle-info-modal"><h2><span>📋 배틀 상세 정보</span>${btn('battle-info-close','닫기',false,false,'bi-close')}</h2><div class="bi-global"><span>날씨: <b>${esc(wText)}</b></span><span>필드: <b>${esc(fText)}</b></span><span>룸: <b>${esc(trText)}</b></span></div><div class="bi-grid"><div class="bi-col"><h3>아군 진영</h3><div class="bi-tags">${renderSideList(allySide)}</div><h3>아군 포켓몬</h3>${renderMonDetail(allyMon)}</div><div class="bi-col"><h3>상대 진영</h3><div class="bi-tags">${renderSideList(foeSide)}</div><h3>상대 포켓몬</h3>${renderMonDetail(foeMon)}</div></div></section></div>`
}
function spriteCallouts(){
 const cues=g.scenes.filter(c=>c.kind==='callout')
 if(!cues.length)return
 g.scenes=g.scenes.filter(c=>c.kind!=='callout')
 const viewId=viewedPlayer()?.i,nowMs=Date.now()
 let added=false
 for(const c of cues){
  if(c.audience&&!c.audience.includes(viewId))continue
  calloutQueue.push({...c,id:++calloutSeq,until:nowMs+1300})
  audio(c.sfx||(c.category==='item'?'itemTrigger':c.category==='skill'?'fieldSkill':'ability'))
  added=true
 }
 if(calloutQueue.length>4)calloutQueue=calloutQueue.slice(-4)
 if(added){
  clearTimeout(calloutTimer)
  calloutTimer=setTimeout(()=>{const t=Date.now();calloutQueue=calloutQueue.filter(x=>x.until>t);if(p&&!movie)draw()},1350)
 }
}
function calloutLayerHtml(view){
 const nowMs=Date.now()
 calloutQueue=calloutQueue.filter(x=>x.until>nowMs)
 if(!calloutQueue.length)return ''
 const near=[],far=[]
 for(const c of calloutQueue){
  const isNear=c.scope==='field'||c.seat===view.i
  ;(isNear?near:far).push(c)
 }
 const render=c=>`<div class="callout-banner cat-${esc(c.category||'ability')}${c.icon?'':' no-icon'}">${c.icon?img(c.icon,'callout-icon'):''}<div class="callout-text"><small>${esc(c.monName)}의</small><b>${esc(c.label)}</b></div></div>`
 const hasFieldAura=calloutQueue.some(c=>c.scope==='field')
 return `<div class="callout-layer${hasFieldAura?' has-field-aura':''}">${near.length?`<div class="callout-stack is-near">${near.map(render).join('')}</div>`:''}${far.length?`<div class="callout-stack is-far">${far.map(render).join('')}</div>`:''}</div>`
}
function stageSharedBarHtml(z,f,r,view){
 if(!f&&!r)return ''
 const spectating=view!==p
 const pills=[]
 if(battleInfoOpen){
  if(z.weather&&z.weather!=='normal'){
   const wLeft=z.weatherOverride?.endsAt>g.time?' '+secs(z.weatherOverride.endsAt):''
   pills.push(`<span class="bshared-pill is-weather">${weatherIcons[z.weather]?.[0]||''} ${weatherIcons[z.weather]?.[1]||climate[z.weather]}${wLeft}</span>`)
  }
  if(z.field&&z.field!=='normal'){
   const fLeft=z.fieldOverride?.endsAt>g.time?' '+secs(z.fieldOverride.endsAt):''
   pills.push(`<span class="bshared-pill is-field">${climate[z.field]}필드${fLeft}</span>`)
  }
  if(z.room==='trick-room'){
   const rLeft=z.roomOverride?.endsAt>g.time?' '+secs(z.roomOverride.endsAt):''
   pills.push(`<span class="bshared-pill is-room">트릭룸${rLeft}</span>`)
  }
 }
 const detailBtn=battleInfoOpen?btn('battle-info-modal-open','상세',battleInfoModalOpen,false,'lake-pill detail-pill'):''
 const bagBtn=!spectating&&!p.out?btn('battle-bag-toggle',battleBagOpen?'가방 닫기':'가방',battleBagOpen,false,'lake-pill'):''
 const mapBtn=btn('battle-map-toggle',battleMapOpen?'지도 닫기':'지도',battleMapOpen,false,'lake-pill')
 return `<div class="battle-shared-bar"><div class="bshared-pills">${pills.join('')}</div><nav class="battle-nav">${btn('battle-info',battleInfoOpen?'배틀 정보 ▾':'배틀 정보',battleInfoOpen,false,'lake-pill battle-info-btn')}${detailBtn}${bagBtn}${mapBtn}</nav></div>`
}
const BATTLE_CUT_KINDS=new Set(['hit','vs','wild','throw','sendout','switch','statusBlock','finalIntro','flee'])
function draw(){
 if(!movie&&!factionIntro&&!g.scenes.some(c=>c.kind==='hit'||c.kind==='throw'))syncMusic()
 const view=viewedPlayer(),spectating=view!==p
 const inBattleCut=!!(
  (movie?.c&&BATTLE_CUT_KINDS.has(movie.c.kind))||
  movie?.queue?.some(x=>BATTLE_CUT_KINDS.has(x.kind))||
  g.scenes.some(x=>BATTLE_CUT_KINDS.has(x.kind))
 )
 const z=view.region,f=view.fight,r=g.round,a=view.busy,presenting=g.inPresentation(view),locked=spectating||presenting||inBattleCut||!!(a&&a.kind!=='search'||f||r||view.regionEvent),stamp=[view.i,f?.start,f?.sequence,r,g.done].join('/')
 if(shiftMode&&(spectating||!p.team.some((_,i)=>canShift(shiftMode,i))))shiftMode=null
 if(stamp!==previous){
  hovered=null
  place=pop=null
  if(!f&&!r&&!inBattleCut){battleInfoOpen=false;battleInfoModalOpen=false;battleMapOpen=false;battleBagOpen=false;calloutQueue=calloutQueue.filter(c=>c.scope==='field')}
  narrAtBottom=true
  previous=stamp
  sel=g.activeMon(p)||p.team[0]
  target=item=ball=null
 }
 if(p.out){place=pop=null;mapZoomOpen=false;setBagMode('bag');factionOpen=false;muralOpen=false;battleMapOpen=false;battleBagOpen=false;battleInfoModalOpen=false}
 if(f||r||p.regionEvent||g.done||paused)mapZoomOpen=false
 if(p.regionEvent?.kind!=='captureSwap')captureSwapUid=null
 else if(captureSwapUid!=null&&!p.team.some(m=>m.uid===captureSwapUid&&!(m.hp&&m.status?.trap)))captureSwapUid=null
 if(!p.team.includes(sel))sel=p.team[0]
 if(!p.bag[item])item=null
 const useTut2=IS_REAL_BROWSER&&tut&&!room&&!g.done&&!tut.complete
 if(useTut2){
  if(!root.className.split(' ').includes('is-tut2')){
   root.className='play is-tut2'
   root.innerHTML='<div class="tut2-shell"><div class="tut2-top"><div class="tut2-game-frame"><div class="tut2-game-scale"><header id="top"></header><div class="layout"><div id="stage"></div><section id="action"></section><section id="party"></section><section id="map"></section><section id="bag"></section></div><div id="feedback"></div><div id="modal"></div></div></div><aside id="tut2-guide" class="pk-win tut2-guide"></aside></div><div class="tut2-bottom"><div class="mint-box tut2-prof"><img src="sprites/trainers/kukui.png" alt="쿠쿠이 박사"></div><div id="tut2-dialog" class="pk-msg tut2-msg"></div></div></div>'
  }
 }else if(!root.className.split(' ').includes('play')||root.className.split(' ').includes('is-tut2')){
  tutScale=1
  root.className='play'
  root.innerHTML='<header id="top"></header><div class="layout"><div id="stage"></div><section id="action"></section><section id="party"></section><section id="map"></section><section id="bag"></section></div><div id="feedback"></div><div id="modal"></div>'
 }
 root.classList?.toggle?.('zone-closed',!g.done&&!p.out&&!spectating&&z.closed===true)
 root.classList?.toggle?.('zone-warning',!g.done&&!p.out&&!spectating&&z.warn===true&&!z.closed)
 root.classList?.toggle?.('is-spectating',spectating)
 const inBattle=!!(f||r||presenting||inBattleCut)
 const tutSpec=tut&&!room&&!g.done&&!tut.complete?currentTutSpec():null
 const tutFocusTarget=tutSpec?.panel||''
 const effectiveBattleMapOpen=inBattle&&!inBattleCut&&!presenting&&battleMapOpen
 const effectiveBattleBagOpen=inBattle&&!inBattleCut&&!presenting&&(battleBagOpen||tutFocusTarget==='bag')
 root.classList?.toggle?.('is-battle',inBattle)
 root.classList?.toggle?.('battle-map-open',effectiveBattleMapOpen)
 root.classList?.toggle?.('battle-bag-open',effectiveBattleBagOpen)
 for(const id of ['map','stage','bag','action','party'])$('#'+id)?.classList?.toggle?.('tut-focus',tutFocusTarget===id)
 if(!movie)spriteDot()
 spriteToasts()
 const nowMs=Date.now()
 while(globalToasts.length&&globalToasts[0].until<=nowMs)globalToasts.shift()
 const toastHtml=globalToasts.length?'<div class="toast-stack">'+globalToasts.map(t=>t.html).join('')+'</div>':''
 const alertHtml=statusAlert&&statusAlert.until>nowMs?'<div class="status-alert st-alert-'+statusAlert.status+'" role="alert">'+esc(statusAlert.text)+'</div>':''
 const zoneBannerHtml=!p.out&&!spectating&&(z.warn||z.closed)?'<div class="zone-banner">'+(z.closed?'금지구역 · '+(view.closedBudget/1000).toFixed(1)+'초':'지역 폐쇄까지 '+secs(g.warning.at))+'</div>':''
 const stageAlerts='<div class="stage-alerts">'+zoneBannerHtml+alertHtml+'</div>'
 put('feedback',(a?.kind==='useItem'?'<div class="using">'+img(it(a.item).icon)+it(a.item).nameKo+' 사용 중</div>':'')+toastHtml+(room&&!room.cloud&&roomError?'<div class="lan-error-banner"><span>'+esc(roomError)+'</span>'+btn('lan-help','?',false,false,'help-btn has-alert')+'</div>':'')+(tut&&!useTut2&&!room&&!g.done&&!tut.complete?tutorialCardHtml():''))
 const fBadge=g.faction?'<div class="faction-wrap">'+btn('faction-toggle','⚑ '+esc(g.faction.nameKo)+' ▾',factionOpen,false,'faction-pill')+(factionOpen?factionPopoverHtml():'')+'</div>':''
 const bItem=view.badgeType&&it('badge-'+view.badgeType)
 const bPill=bItem?'<span class="badge-pill">'+img(bItem.icon)+d.typesById.get(view.badgeType).nameKo+' (+5)</span>':''
 const dnBuff=g.activeDonut?.(view)
 const dnPill=dnBuff?'<span class="donut-pill dn-'+esc(dnBuff.kind)+'" title="'+esc(dnBuff.desc)+'">🍩 '+esc(dnBuff.nameKo)+' '+secs(dnBuff.endsAt)+'</span>':''
 const scBuff=g.activeScent?.(view)
 const scPill=scBuff?'<span class="scent-pill sc-'+esc(scBuff.kind)+'" title="'+esc(scBuff.desc)+'">🌸 '+esc(scBuff.nameKo)+' '+secs(scBuff.endsAt)+'</span>':''
 const spHide=g.isSpecialHidden?.(view)
 const stealthPill=spHide?'<span class="stealth-pill" title="트레이너 조우 대폭 감소 · 행동 소음 0 · 탐색/야생 조우로 미해제">🥷 특별 은신 '+secs(view.specialHidden)+'</span>':''
 const eggPill=view.pendingEgg?'<span class="egg-pill" title="2분 뒤 희귀 등급 Lv.1 포켓몬 부화">🥚 희귀 알 '+secs(view.pendingEgg.hatchAt)+'</span>':''
 const mural=g.ruinsMural
 const muralBadge=mural?'<div class="mural-wrap">'+btn('mural-toggle','🏛 벽화 '+(mural.revealedCount||0)+'/9 ▾',muralOpen,false,'mural-pill'+(mural.revealedCount>=9?' is-full':''))+(muralOpen?muralPopoverHtml(mural):'')+'</div>':''
 const saveBtn=!room&&!tut&&!g.done&&!p.out?btn('solo-save','💾 저장',false,false,'top-btn pc-only'):''
 const weatherName=weatherIcons[z.weather]?.[1]||(z.weather==='normal'?'맑음':climate[z.weather])
 const weatherIcon=weatherIcons[z.weather]?.[0]||'☀'
 const fieldHeader=(z.field&&z.field!=='normal'?esc(climate[z.field])+'필드':'일반 필드')+(z.room==='trick-room'?' · 트릭룸':'')
 put('top',`<div class="top-left"><strong>${esc(z.nameKo)}</strong><i class="top-sep"></i><span class="top-weather"><em>${weatherIcon}</em> ${esc(weatherName)}</span><span class="top-field pc-only">${fieldHeader}</span><div class="top-buffs pc-only">${bPill}${dnPill}${scPill}${stealthPill}${eggPill}</div></div><div class="top-mid"><span>${g.stage}페이즈<span class="pc-only"> · 위력 <b>${f?.basePower??g.finalPower??g.basePower()}</b></span></span><strong class="top-clock"><em>${time(g.time)}</em></strong><i class="top-sep"></i><span>생존 <b>${g.alive.length}/8</b></span></div><div class="top-right">${fBadge}${muralBadge}${tut&&!room&&!g.done?btn('tut-skip','나가기',false,false,'top-btn'):''}${saveBtn}${inGameSound()}${room?btn('room-leave','나가기',false,false,'top-btn'):btn('speed',speed+'×',false,!!f||!!r,'top-icon-btn')+btn('pause',paused?'▶':'Ⅱ',paused,false,'top-icon-btn')}</div>`)
 const inspected=!dragging&&view.team.find(x=>x.uid===hovered)
 const mapCloseBtn=inBattle&&battleMapOpen?btn('battle-map-toggle','✕',false,false,'bag-close-btn'):''
 put('map',`<h2><strong class="map-title-main">섬 지도</strong><small class="pc-only">${g.warning?'폐쇄 '+secs(g.warning.at):'이동 '+g.fieldDuration(view,'move',g.g.actions.definitions.move.durationMs)/1000+'초'}</small>${btn('map-zoom','확대 ＋',mapZoomOpen,false,'lake-pill map-zoom-btn')}${mapCloseBtn}</h2><div class="atlas">${mapPins(g,view,locked)}</div><small class="${view.bound>g.time?'bound-warn':'pc-only'}">${view.bound>g.time?'⛓ 구속 · 제한 '+secs(view.bound)+' · 금지 여유 '+(view.closedBudget/1000).toFixed(1)+'초':'금지구역 이탈 여유　'+((view.closedBudget??0)/1000).toFixed(1)+'초'}</small>`)
 const q=f?.players.find(u=>u!==view),oppParty=f?.villain||f?.league
 const opponents=r?g.alive.filter(u=>u!==view).map(u=>card(u.team[0],true,u)).join(''):q?card(g.activeMon(q),true,q):oppParty?card(living(oppParty)[0]||oppParty.team[0],true):f?card(f.wild,true):''
 $('#stage').style.backgroundImage='url("'+z.battleBackground+'")'
 $('#stage').dataset??={}
 $('#stage').dataset.weather=!f&&!r?z.weather:'normal'
 const raidActive=!f&&!r&&g.isRaidZone?.(z)?g.gmaxRaid:null
 const raidBanner=raidActive?(()=>{const rm=raidActive.mon,myDmg=raidActive.damageByPlayer?.[view.i]||0,pct=Math.round(myDmg/Math.max(1,rm.max)*100);return `<div class="raid-hud">${art(rm.spec)}<div class="raid-info"><b><span>⚡ ${esc(hudName(rm.spec))} (거다이맥스 존)</span><span>HP ${rm.hp} / ${rm.max}</span></b><div class="raid-bar"><div style="width:${Math.max(0,Math.min(100,rm.hp/rm.max*100))}%"></div></div><small>내 기여도 ${pct}% (${myDmg} 딜) · 종료 ${secs(raidActive.expiry)}</small></div></div>`})():''
 const inspectOverlay=inspected?'<div class="stage-inspect">'+inspection(inspected)+'</div>':''
 spriteCallouts()
 const sharedBarHtml=stageSharedBarHtml(z,f,r,view)
 const fieldTag=(z.field&&z.field!=='normal'?` · ${climate[z.field]}필드`:'')+(z.room==='trick-room'?' · 트릭룸':'')
 if(!movie&&!inBattleCut)put('stage',`<div class="scene${spectating?' spectate-chip':''}"><b>${spectating?'<span class="live-badge">● LIVE</span> 관전 중 · '+esc(view.name)+' · ':''}${z.nameKo}</b>　${weatherIcons[z.weather]?.[0]||''} ${weatherIcons[z.weather]?.[1]||climate[z.weather]}${fieldTag} <span>${r?'결전 '+r+'턴':oppParty?esc(oppParty.nameKo):q?esc(q.name)+' 출현':f?f.wild.event?'특수 조우':'야생 조우':raidActive?'거다이맥스 레이드':z.closed?(spectating?'금지구역':'즉시 탈출!'):z.warn?'폐쇄 임박':g.isSpecialHidden?.(view)?'특별 은신 '+secs(view.specialHidden):view.hidden>g.time?'은신 '+secs(view.hidden):g.time<30000?'교전 보호':'자유 행동'}</span></div>${sharedBarHtml}${stageView(z,f,q,r,a,opponents,view)}${calloutLayerHtml(view)}${stageAlerts}<div class="stage-raid">${raidBanner}</div><div class="stage-inspect-slot">${inspectOverlay}</div>`)
 const chosen=spectating?view.choice:activeChoice()
 if(spectating){
  const specStatus=r?'결전 '+r+'턴'+(chosen?' · 예약됨 '+verbs[chosen.kind]:' · 선택 중'):f?(oppParty?esc(oppParty.nameKo)+'와(과) 대결 중':q?esc(q.name)+'와(과) 교전 중':'야생 교전 중'):a?verbs[a.kind]+(a.target?.nameKo?' '+a.target.nameKo:'')+' 중 '+((a.end-g.time)/1000).toFixed(1)+'초':z.closed?'금지구역 체류 '+((view.closedBudget??0)/1000).toFixed(1)+'초':view.rest>g.time?'교전 보호 '+secs(view.rest):'대기 중'
  const rosterBySeat=new Map((g.spectatorRoster||[]).map(x=>[x.i,x]))
  const channels=g.alive.map(x=>{
   const rs=rosterBySeat.get(x.i)
   const regName=rs?.regionId?g.zone?.get?.(rs.regionId)?.nameKo:(x.region?.nameKo||'')
   const aliveMons=rs?rs.aliveMons:(x.team||[]).filter(m=>m?.hp>0).length
   const totalMons=rs?rs.totalMons:(x.team||[]).length
   const isFighting=rs?rs.fighting:!!x.fight
   const isInRaid=rs?rs.inRaid:!!(x.region&&g.isRaidZone?.(x.region))
   const bType=rs?rs.badgeType:x.badgeType
   const statusChip=isFighting?'<span class="spec-st live">⚔ 교전</span>':isInRaid?'<span class="spec-st raid">⚡ 레이드</span>':regName?'<span class="spec-st">'+esc(regName)+'</span>':''
   const pips=Array.from({length:Math.max(aliveMons,totalMons||1)},(_,k)=>`<i class="${k<aliveMons?'on':'off'}">●</i>`).join('')
   const badgeChip=bType&&it('badge-'+bType)?img(it('badge-'+bType).icon,'spec-badge'):''
   return btn('watch:'+x.i,`<div class="spec-top">${img('sprites/trainers/'+x.avatar+'.png','spec-ava')}<span class="spec-name">${esc(x.name)}${x.human?'':'<em>(AI)</em>'}</span>${badgeChip}</div><div class="spec-meta">${statusChip}<span class="spec-pips">${pips}</span></div>`,x===view,false,'spec-card')
  }).join('')
  put('action',`<div class="hint"><span class="live-badge">● LIVE</span> 관전 중 · <b>${esc(view.name)}</b> · ${specStatus}</div><div class="spec-board">${channels}${btn('home','방 나가기',false,false,'spec-leave')}</div>`)
 }else{
  const gymSlot=!f&&!r&&!g.finalPending&&!g.isRaidZone?.(z)&&g.activeGyms?.find(ag=>ag.regionId===z.id&&!ag.cleared)
  const gymLocked=gymSlot&&gymSlot.lockedBy!=null
  const gymBlocked=gymSlot&&!!p.badgeType
  const eliteSlot=!f&&!r&&!g.finalPending&&!g.isRaidZone?.(z)&&g.activeElites?.find(e=>e.regionId===z.id)
  const eliteHere=eliteSlot&&g.d.eliteFourById?.get(eliteSlot.eliteId)
  const canElite=eliteHere&&!p.defeatedElites?.has(eliteHere.id)
  const canRaid=!f&&!r&&g.isRaidZone?.(z)
  const raidCdLeft=Math.max(0,(p.raidCd||0)-g.time)
  const zoneActions=(canRaid?btn('raid-attack',raidCdLeft?'⚡ 공격 쿨타임 '+secs(p.raidCd):'⚡ 거다이맥스 공격',false,raidCdLeft>0,'gold'):'')+(gymSlot?(gymLocked?btn('gym-busy','🔒 '+esc(g.players[gymSlot.lockedBy]?.name||'상대')+' 도전 중',false,true):gymBlocked?btn('gym-owned','🏅 배지 보유 중 (도전 불가)',false,true):btn('gym-challenge','🏅 '+gymSlot.typeKo+' 관장 도전 · '+gymSlot.nameKo,false,false,'gold')):'')+(canElite?btn('elite-challenge','👑 사천왕 도전 · '+eliteHere.nameKo,false,false,'gold'):'')
  const resting=p.restMode!=='none',cfg=g.g.stamina
  const stealthSvg='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 7q10 14 20 0M6 11l-3 4m9-1v5m6-8 3 4" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>'
  const restSvg='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 3h2l10 17H1zM9 18h6l-3-7z" fill="currentColor" fill-rule="evenodd"/></svg>'
  const pair='<div class="field-pair">'+btn('stealth',stealthSvg+'<span>은신</span>',false,false,'lake-cmd-btn')+btn(resting?'resume':'rest',restSvg+'<span>'+(resting?'탐색 재개':'휴식')+'</span>',false,!!p.regionEvent||resting&&g.availableStamina(p)<2*g.actionCost('search',p),'lake-cmd-btn')+'</div>'
  let commands
  if(presenting||inBattleCut){
  commands='<div class="battle-wait-msg">전투 연출 중…</div>'
  }else if(r){
  commands=moveButtonsHtml(p.team[0],target?.team?.[0],!target)+btn('switch','교체',false,(!sel.hp||sel===p.team[0])?true:!g.canLeave(p.team[0],p)?'soft':false,'lake-cmd-btn lake-sub-btn')
  }else if(f?.league){
  const fleeLabel=f.league.role==='villain'?'도망간다':'항복'
  commands=moveButtonsHtml(p.team[0],f.league.team[0],!p.team[0]?.hp)+btn('switch','교체',false,(!sel.hp||sel===p.team[0])?true:p.team[0].status.trap?'soft':false,'lake-cmd-btn lake-sub-btn')+btn('surrender',fleeLabel,false,false,'lake-cmd-btn lake-sub-btn')
  }else if(f){
  const quickBalls=f.wild&&!f.wild.noCapture?Object.keys(p.bag).filter(id=>p.bag[id]>0&&it(id)?.category==='ball').map(id=>btn('qball:'+id,img(it(id).icon)+'<span>포획 '+Math.round(g.rate(f.wild,id,p)*100)+'%</span><small>×'+p.bag[id]+'</small>',false,false,'qball-btn lake-catch-btn')).join(''):''
  const active=g.activeMon(p)
  const foe=f.wild||g.activeMon(f.players.find(x=>x!==p))
  commands=chosen?'<div class="battle-wait-msg">상대의 행동을 기다리는 중…</div>':f.phase==='replace'?(active?.hp?'<div class="battle-wait-msg">상대 교체 대기 중</div>':btn('switch','교체 확정',false,!sel.hp,'gold lake-cmd-btn')):moveButtonsHtml(active,foe,!active?.hp)+btn('switch','교체',false,!sel.hp||sel===active||!g.canLeave(active,p),'lake-cmd-btn lake-sub-btn')+quickBalls+(!f.wild?.noFlee?btn('flee','도망간다',false,!g.canLeave(active,p,'flee'),'lake-cmd-btn lake-sub-btn'):'')
  }else if(isStageNpcEvent(p.regionEvent)){
  const ev=p.regionEvent
  if(ev.kind==='sycamore'){
   commands='<div class="field-pair">'+btn('revent-challenge','도전한다',false,false,'gold')+btn('revent-cancel','떠난다')+'</div>'
  }else if(ev.kind==='steven'){
   const rewardId=(ev.hasStone&&ev.stoneId)||ev.giftItemId
   commands=rewardId?'<div class="field-pair">'+btn('revent-steven-take',(it(rewardId)?.nameKo||'선물')+' 받기',false,false,'gold')+btn('revent-cancel','떠난다')+'</div>':'<div class="field-pair single">'+btn('revent-cancel','떠난다')+'</div>'
  }else if(ev.kind==='hexManiac'){
   const price=ev.price||100
   commands='<div class="field-pair">'+btn('revent-hex-buy',(it(ev.itemId)?.nameKo||'튼튼밀크')+' 구매 ('+price+' P)',false,p.coins<price,'gold')+btn('revent-cancel','떠난다')+'</div>'
  }else if(ev.kind==='cheryl'){
   commands='<div class="field-pair">'+btn('revent-cheryl-rest','부탁한다',false,false,'gold')+btn('revent-cancel','떠난다')+'</div>'
  }else if(ev.kind==='ballguy'){
   commands='<div class="field-pair">'+btn('revent-ballguy-take','받는다',false,false,'gold')+btn('revent-cancel','떠난다')+'</div>'
  }else if(ev.kind==='erika'){
   commands='<div class="field-pair">'+btn('revent-accept','향기 고르기 ('+(ev.hasGrass?'5분':'2분 30초')+')',false,false,'gold')+btn('revent-cancel','떠난다')+'</div>'
  }else if(ev.kind==='kiawe'){
   commands=ev.canDance?'<div class="field-pair">'+btn('revent-accept','열정의 춤 추기',false,false,'gold')+btn('revent-cancel','떠난다')+'</div>':'<div class="field-pair single">'+btn('revent-cancel','떠난다')+'</div>'
  }else if(ev.kind==='caraliss'){
   commands='<div class="field-pair">'+btn('revent-accept','복원 맡기기',false,false,'gold')+btn('revent-cancel','떠난다')+'</div>'
  }else if(ev.kind==='canari'){
   commands=ev.started?'<div class="field-pair">'+btn('revent-canari-answer:true','⭕',false,false,'gold ox-btn')+btn('revent-canari-answer:false','❌',false,false,'ox-btn')+'</div>':'<div class="field-pair">'+btn('revent-canari-start','퀴즈 도전!',false,false,'gold')+btn('revent-cancel','떠난다')+'</div>'
  }else if(ev.kind==='cynthia'){
   commands=ev.restoring?`<div class="cast">고대 벽화 복원 중 · ${Math.floor(ev.progress||0)}% (${((ev.elapsed||0)/1000).toFixed(1)}초)<div class="hp"><div style="width:${Math.min(100,ev.progress||0)}%"></div></div></div>`+btn('revent-cancel','중간에 떠난다'):'<div class="field-pair">'+btn('revent-cynthia-start','벽화 복원 돕기 (+1칸 · 60P·XP · 3초)',false,false,'gold')+btn('revent-cancel','떠난다')+'</div>'
  }else if(ev.kind==='brycen'){
   commands='<div class="field-pair">'+btn('revent-brycen-challenge','도전한다',false,false,'gold')+btn('revent-cancel','떠난다')+'</div>'
  }else if(ev.kind==='janine'){
   const price=ev.price||150
   commands='<div class="field-pair">'+btn('revent-janine-buy','특별 은신 ('+price+' P)',false,p.coins<price,'gold')+btn('revent-cancel','떠난다')+'</div>'
  }else if(ev.kind==='nNpc'){
   commands='<div class="field-pair">'+btn('revent-accept','교환한다',false,false,'gold')+btn('revent-n-refuse','거절한다 (배틀)')+'</div>'
  }else if(ev.kind==='elm'){
   commands='<div class="field-pair">'+btn('revent-elm-take','알을 받는다',false,false,'gold')+btn('revent-cancel','떠난다')+'</div>'
  }else{
   commands='<div class="field-pair">'+btn('revent-accept','부탁한다',false,false,'gold')+btn('revent-cancel','떠난다')+'</div>'
  }
  }else if(g.buried(p)){
  commands=btn('emerge','지상으로 나오기 · '+secs(p.buriedUntil))
  }else if(a){
  const castLabel=(a.kind==='fieldSkill'?d.fieldSkillsById.get(a.skillId)?.nameKo:verbs[a.kind])+' '+(a.target?.nameKo||a.target?.spec?.nameKo||g.zone.get(a.targetRegionId)?.nameKo||'')
  const castCost=a.cost?Math.floor(a.cost/2):0
  commands=`<div class="cast"><div class="cast-head"><b>${esc(castLabel.trim())} 중</b>${castCost?'<small class="pc-only">소모 '+castCost+'</small>':''}<strong>${Math.max(0,(a.end-g.time)/1000).toFixed(1)}초</strong></div><div class="hp"><div style="width:${Math.max(0,Math.min(100,(g.time-a.start)/Math.max(1,a.end-a.start)*100))}%"></div></div></div>`+(a.kind==='search'?pair+zoneActions:'')
  }else{
  const tutAct=tutSpec?.id==='search'?btn('tut-search','🔍 탐색 시작하기',false,false,'gold'):tutSpec?.id==='legendary'&&!tut.legEncountered?btn('tut-legend','✦ 전설의 포켓몬 조우하기',false,false,'gold'):''
  commands=(tutAct?tutAct+' ':'')+pair+zoneActions
  }
  const leaveReason=!presenting&&((r&&!g.canLeave(p.team[0],p))||(f&&!f.league&&f.phase!=='replace'&&!chosen&&(!g.canLeave(g.activeMon(p),p)||!g.canLeave(g.activeMon(p),p,'flee'))))?[...new Set([g.battleLeaveReason(p),...(!r?[g.battleLeaveReason(p,'flee')]:[])].filter(Boolean))].join(' '):''

  const escapeMs=a?.kind==='move'&&!a.target?.closed?Math.max(0,a.end-g.time):g.staminaWait(p,cfg.walkCost)+g.fieldDuration(p,'move',g.g.actions.definitions.move.durationMs)
  const noExit=z.closed&&!z.neighborIds.some(id=>!g.zone.get(id)?.closed)
  const risk=z.closed&&!f&&!r&&(noExit||escapeMs>=p.closedBudget)
  const npcWait=isStageNpcEvent(p.regionEvent)
  const clock=!(presenting||inBattleCut)&&(f||r)&&!(r&&g.time<g.finalOpens&&!f)?secs(f?.deadline??g.deadline):npcWait?secs(p.regionEvent.deadline):''
  const signal=presenting?'전투 중 고정':inBattleCut?'연출 중':npcWait?esc(p.regionEvent.title+(p.regionEvent.kind==='canari'&&p.regionEvent.started?' · Q'+(p.regionEvent.index+1)+'/3 ('+(p.regionEvent.questions?.[p.regionEvent.index]?.tier||'')+') · 정답 '+p.regionEvent.correct:'')):g.finalPending?(f?'최종 결전 준비 · 현재 교전 마무리':'최종 결전 준비 · 교전 종료 대기'):r&&g.time<g.finalOpens?'결전 준비':chosen?'선택 완료 · 대기 중':f?.phase==='replace'?'기절 · 교체 필요':f?.league?esc(f.league.nameKo):risk?(noExit?'직접 도보 출구 없음':'도보 대기·이동 중 체류 시간 소진 위험!'):shiftMode?'교체할 포켓몬 선택':resting&&!a?'휴식 중':''
  const battleClockMax=10000
  const battleClockLeft=(f||r)&&!presenting&&!inBattleCut?Math.max(0,(f?.deadline??g.deadline)-g.time):0
  const battleClockPct=Math.max(0,Math.min(100,battleClockLeft/battleClockMax*100))
  const clockBarHtml=inBattle&&!presenting&&!inBattleCut?'<div class="battle-clock-bar"><i style="width:'+battleClockPct+'%"></i></div>':''
  const showHint=!(!(presenting||inBattleCut)&&!npcWait&&!g.finalPending&&!r&&!chosen&&!f?.phase&&!f?.league&&!risk&&!shiftMode&&!(resting&&!a)&&!leaveReason)
  put('action',clockBarHtml+'<div class="hint action-status'+(risk?' stamina-risk':'')+(showHint?'':' is-quiet')+'"><b>'+clock+'</b><span>'+signal+'</span>'+(leaveReason?'<small class="leave-reason">'+esc([!g.canLeave(g.activeMon(p),p)?'교체 제한':'',!r&&!g.canLeave(g.activeMon(p),p,'flee')?'도주 제한':'',leaveReason].filter(Boolean).join(' · '))+'</small>':'')+'</div><div class="row" role="group" aria-label="행동 · 스태미너 정보는 파티에서 확인">'+commands+'</div>')
 }
 const remove=!spectating&&sel?.held&&!locked?btn('remove','해제 '+it(sel.held).nameKo,false,false,'unequip-btn'):''
 put('party',`<div class="lake-party-head"><div class="lake-title"><strong>파티</strong><small>${esc(view.name)}　${view.team.length} / 6</small></div>${remove}${spectating?'':meterMarkup}</div><div class="party-dock">${slots(view.team.slice(0,6),6,0)}</div>`)
 if(!spectating)updateMeter()
 const bagObj=view.bag||{}
 const ids=Object.keys(bagObj).filter(id=>!g.isStaminaDrink(id)||g.soloStage1()).sort((a,b)=>Number(it(b).category==='ball')-Number(it(a).category==='ball'))
 const tr=treasureSummary(bagObj)
 if(f||r||spectating)setBagMode('bag')
 for(const k of Object.keys(sellCart)){
  const have=bagObj[k]||0
  if(!have||it(k)?.category==='badge')delete sellCart[k]
  else if(sellCart[k]>have)sellCart[k]=have
 }
 const bagEl=$('#bag')
 const prevScrollEl=bagEl?.querySelector?.('.bag-scroll-area')
 const bagScrollTop=prevScrollEl?prevScrollEl.scrollTop:0
 const prevMode=bagEl?.dataset?.mode||'bag'
 const bagN=count({bag:bagObj}),bagMax=bagN>24?bagN:24
 const modeTabs=!f&&!r&&!spectating?btn('bag-mode:buy','구매',bagMode==='buy',false,'bag-tab-btn')+btn('bag-mode:sell','판매',bagMode==='sell',false,'bag-tab-btn'):''
 const battleBagClose=inBattle&&effectiveBattleBagOpen?btn('battle-bag-toggle','✕',false,false,'bag-close-btn'):''
 const bagHeader=`<h2><strong>가방</strong>${modeTabs}<small class="bag-coins">${(view.coins??0).toLocaleString()} P</small>${battleBagClose}</h2>`
 const bagFoot=`<div class="bag-foot pc-only"><small>보유 ${bagN} / ${bagMax}${bagN>24?' <span class="bag-over">(배지 +1)</span>':''}</small><small>휠 · 드래그 스크롤</small></div>`
 if(bagMode==='buy'){
  put('bag',bagHeader+buyShopView()+bagFoot)
 }else if(bagMode==='sell'){
  put('bag',bagHeader+sellBagView(ids,bagObj,tr,!!a&&a.kind!=='search')+bagFoot)
 }else{
  const bulkBtn=!f&&!r&&!spectating&&tr.n?btn('sell-treasures','💰 환금 일괄 판매 ('+tr.n+'개) +'+tr.sum+' P',false,!!a&&a.kind!=='search','bulk-sell-btn'):''
  put('bag',bagHeader+bulkBtn+`<div class="items bag-scroll-area">${ids.map(id=>{
  const b=it(id).category==='ball',isBadge=it(id).category==='badge',rate=f?.wild&&!f.wild.noCapture&&b?Math.round(g.rate(f.wild,id,view)*100)+'%':''
  const drink=g.isStaminaDrink(id),maxSt2=g.maxStamina2?g.maxStamina2(view):200,drinkReason=drink?f||r?'전투 중 사용 불가':view.stamina2>=maxSt2?'스태미너 가득 참':!g.drinkAvailable(view,id)?'현재 사용 불가':'스태미너 +'+it(id).effect.amount+' · '+it(id).manualUseMs/1000+'초':''
  const disItem=spectating||isBadge||drink&&!g.drinkAvailable(view,id)||!!a&&a.kind!=='search'||!!(f||r)&&(!!chosen||f?.phase==='replace'||b&&!rate||!b&&!view.team.some(m=>g.usable(view,m,id)))
  const button=btn('item:'+id,img(it(id).icon)+'<div class="tile-meta"><span class="bag-name" title="'+esc(it(id).nameKo)+'">'+esc(it(id).nameKo)+'</span><small>'+(drink?(f||r?'전투 중 사용 불가':view.stamina2>=maxSt2?'스태미너 가득 참':'+'+it(id).effect.amount+' · '+it(id).manualUseMs/1000+'초')+' ×'+bagObj[id]:rate+' ×'+bagObj[id])+'</small></div>',!spectating&&item===id,disItem,'bag-tile')
  if(drink)return button.replace('<button','<button title="'+esc(drinkReason)+'"')
  return spectating||isBadge?button:button.replace('<button','<button draggable="true" data-item="'+id+'"')
  }).join('')||'<p class="bag-empty">비어 있음</p>'}</div>`+bagFoot)
 }
 if(bagEl){
  bagEl.dataset??={}
  bagEl.dataset.mode=bagMode
  const nextScrollEl=bagEl.querySelector?.('.bag-scroll-area')
  if(nextScrollEl)nextScrollEl.scrollTop=(prevMode===bagMode?bagScrollTop:0)
 }
 if(!p.bag[item]||paused||(g.done&&!p.fight?.league))pop=null
 if(locked||paused||g.finalPending||p.fight||g.round||p.regionEvent||place&&!p.team.some(m=>m.uid===place.uid&&(!place.skill||place.skill===m.fieldSkillId))||(g.done&&!p.fight?.league))place=null
 if(p.out&&!spectating&&!inBattleCut&&!movie){
  put('action',btn('home','로비로'))
  put('bag','<h2>탈락</h2>')
 }
 if(!movie)spriteLoot()
 if(movie){paintHeal(movie.c?.kind==='heal'?movie.c.uid:null);return}
 if(g.scenes.length&&startMovie())return
 if(tut&&!g.done&&checkTutorialAdvance())return draw()
 if(tut&&!g.done&&!p.busy&&!p.choice&&!tut.complete)tut.waiting=true
 if(room&&g.sounds?.length)g.sounds.splice(0).forEach(audio)
 if(g.done&&!p.fight?.league){
  if(!room&&!tut&&(g.winner!==p||g.championDone))clearSoloSave()
  if(g.hallOfFame&&g.winner===p&&!room&&!tut){
   const rec=recordHallOfFame(g,p)
   if(IS_REAL_BROWSER&&rec&&!hofCeremony)openHofCeremony(rec,'machine',0,false)
  }else if(IS_REAL_BROWSER&&!endStingerShown&&!room&&!tut&&!champCutscene&&!hofCeremony){
   triggerEndStinger(g.winner===p?'victory':'defeat')
  }
 }
 if(p?.regionEvent?.kind!=='nNpc'){nOfferId=null;nGiveUid=null}
 const pauseButtons=btn('pause','계속하기',true)+(!room&&!tut?' '+btn('solo-save-exit','저장 후 메인으로'):'')+' '+btn('home','로비로')
 put('modal',factionIntro?renderFactionIntro():champCutscene?renderChampCutscene():endStinger?renderEndStinger():battleInfoModalOpen&&inBattle?battleInfoModalHtml(view,f,q,r):!spectating&&teachUi?moveTeachModal():!spectating&&abilityUi?abilityChangeModal():!spectating&&p.regionEvent&&!isStageNpcEvent(p.regionEvent)?regionEventModal(p.regionEvent):place?placementPopup():pop?popup():mapZoomOpen?mapZoomModal(view,locked):g.done&&!p.fight?.league?resultModal():tut?.complete?tutorialCompleteModal():paused?`<div class="shade"><section><h1>일시정지</h1><p>${time(g.time)}　·　포획 ${p.caught}　·　생존 ${g.alive.length}명</p>${pauseButtons}</section></div>`:'')
 if(useTut2){put('tut2-guide',tut2GuideHtml());put('tut2-dialog',tut2DialogHtml());updateTutScale()}
 applyTutorialHighlights()
}
function trainerIdNumber(game,player){
 const s=(((game?.seed>>>0)^(((player?.i??0)+1)*2654435761))>>>0)%90000+10000
 return String(s)
}
function computeRank(game,player){
 if(player?.rank)return player.rank
 const win=game.winner
 const sorted=[...(game.players||[])].sort((a,b)=>(a===win?-1:b===win?1:0)||(a.out?1:0)-(b.out?1:0)||(a.out?(b.outAt??0)-(a.outAt??0):((b.team?.reduce((s,m)=>s+m.hp,0)||0)-(a.team?.reduce((s,m)=>s+m.hp,0)||0))))
 const idx=sorted.indexOf(player)
 return idx>=0?idx+1:game.players.length
}
function resultTeamCard(m){
 const spec=m.spec
 if(!spec)return ''
 const evSum=Object.values(m.ev||{}).reduce((s,v)=>s+(v||0),0)
 const held=m.held&&it(m.held)
 const live=m.max?m.hp/m.max:0
 const tera=m.teraType?d.typesById.get(m.teraType):null
 const spriteUrl=spec.assets?.frontAnimated||spec.assets?.front||''
 return `<div class="res-mon-card${m.hp?'':' fainted'}${m.megaForm?' is-mega':''}${m.teraType?' has-tera':''}">
  <div class="res-mon-head"><strong>${m.megaForm?'<span class="mega-badge">MEGA</span>':''}${esc(hudName(spec,!!m.megaForm))}</strong><small>Lv.${m.level}</small></div>
  <div class="res-mon-art">${img(spriteUrl,'res-mon'+(m.teraType?' '+teraClass(m):''),spec.assets?.front||'')}</div>
  <div class="res-mon-types">${types({types:g.activeTypes(m)})}${tera?`<span class="tera-badge t-${m.teraType}">✦ ${esc(tera.nameKo)}</span>`:''}</div>
  <div class="hp"><div style="width:${live*100}%;background:${live>.5?'#36c99a':live>.2?'#ffbb40':'#f66'}"></div></div>
  <div class="res-mon-meta"><span>${m.hp?'HP '+m.hp+'/'+m.max:'기절'}</span><span>${esc(m.nature?.nameKo||'성실')} · ${m.physical?'물리':'특수'}</span></div>
  <div class="res-mon-foot"><span>${held?img(held.icon,'res-held-ico')+esc(held.nameKo):'도구 없음'}</span><small>노력치 ${evSum}/510</small></div>
 </div>`
}
function hofStageHtml(game,player){
 const tm=player.team||[]
 const left=[4,2,0].map(i=>tm[i]).filter(Boolean)
 const right=[1,3,5].map(i=>tm[i]).filter(Boolean)
 const slotHtml=(m,idx,z)=>{
  const spec=m.spec
  if(!spec)return ''
  const cls=['hof-mon',m.teraType?teraClass(m):''].filter(Boolean).join(' ')
  return `<div class="hof-slot" style="--d:${idx*110}ms;--z:${z}">${img(spec.assets?.frontAnimated||spec.assets?.front||'',cls,spec.assets?.front||'')}<span class="hof-tag">${m.megaForm?'✦ ':''}${esc(hudName(spec,!!m.megaForm))} <small>Lv.${m.level}</small></span></div>`
 }
 const leftHtml=left.map((m,idx)=>slotHtml(m,left.length-1-idx,idx+1)).join('')
 const rightHtml=right.map((m,idx)=>slotHtml(m,idx,right.length-idx)).join('')
 const beams=Array.from({length:5},(_,i)=>`<span class="hof-beam hb-${i+1}"></span>`).join('')
 const sparks=Array.from({length:12},(_,i)=>`<i class="hof-spark" style="--sx:${(i*17+7)%92+4}%;--sy:${(i*29+11)%72+14}%;--sd:${(i%5)*0.32}s"></i>`).join('')
 return `<div class="hof-stage" data-replay="${hofReplayKey}">
  <div class="hof-bar-top"><strong>포켓몬리그 챔피언을 축하합니다!</strong><small>서바이벌 아일랜드 전당등록 · ${esc(game.championInfo?.nameKo||'챔피언')} 격파</small></div>
  <div class="hof-canvas">
   <div class="hof-beams">${beams}</div>
   <div class="hof-sparks">${sparks}</div>
   <div class="hof-lineup">
    <div class="hof-wing hof-left">${leftHtml}</div>
    <div class="hof-center">${img('sprites/trainers/'+player.avatar+'.png','hof-trainer')}<span class="hof-trainer-name">${esc(player.name)}</span></div>
    <div class="hof-wing hof-right">${rightHtml}</div>
   </div>
  </div>
  <div class="hof-bar-bot"><span>${esc(player.name)}　ID:${trainerIdNumber(game,player)}　플레이 시간:${time(game.time)}</span>${btn('result-replay-hof','✨ 연출 다시 보기',false,false,'hof-replay-btn')}</div>
 </div>`
}
function resultModal(){
 const isWin=g.winner===p
 const modeClass=isWin?(g.hallOfFame?'mode-hof':'mode-victory'):'mode-defeat'
 const myRank=computeRank(g,p)
 const s=p.stats||{}
 const allLogs=(g.history?.length?g.history:(g.log||[]).map(x=>({...x,cat:'event'})))
 const fBadge=g.faction?`<span class="res-pill faction">⚑ ${esc(g.faction.nameKo)}</span>`:''
 const bItem=p.badgeType&&it('badge-'+p.badgeType)
 const bPill=bItem?`<span class="res-pill badge">${img(bItem.icon)}${esc(d.typesById.get(p.badgeType)?.nameKo||'')} 배지 (+5)</span>`:''
 const heroTeamStrip=(p.team||[]).map(m=>m.spec?`<div class="res-hero-mon${m.hp?'':' fainted'}">${img(m.spec.assets?.frontAnimated||m.spec.assets?.front||'',m.teraType?teraClass(m):'',m.spec.assets?.front||'')}<span>${esc(hudName(m.spec))} <small>Lv.${m.level}</small></span></div>`:'').join('')
 let heroHtml=''
 if(isWin&&g.hallOfFame){
  heroHtml=hofStageHtml(g,p)
 }else if(isWin){
  const champNote=g.championDone?(esc(g.championInfo?.nameKo||'챔피언')+'에게 아쉽게 패배했지만 최후의 생존자 우승 영예는 유지됩니다!'):'모든 경쟁자를 제치고 섬의 최후 승자가 되었습니다! 파티 전원이 완전 회복된 상태로 챔피언전에 도전해 전당등록에 오르세요.'
  const embers=Array.from({length:10},(_,i)=>`<i class="res-particle" style="--px:${(i*19+8)%92+4}%;--pd:${(i%5)*0.45}s"></i>`).join('')
  heroHtml=`<div class="result-hero victory-hero">
   <div class="res-rays"></div><div class="res-particles">${embers}</div>
   <div class="res-hero-main">
    <div class="res-portrait-box">${img('sprites/trainers/'+p.avatar+'.png','res-trainer')}</div>
    <div class="res-hero-copy">
     <div class="res-pills"><span class="res-pill rank-1">👑 1위 / ${g.players.length}인</span><span class="res-pill">${g.championDone?'최후 생존 우승':'우승 · 전당등록 도전 가능'}</span>${fBadge}${bPill}</div>
     <h1>최후의 생존자!</h1>
     <p class="res-sub">${champNote}</p>
    </div>
   </div>
   <div class="res-hero-strip">${heroTeamStrip}</div>
  </div>`
 }else{
  const survTime=time(p.outAt??g.time)
  const cause=p.outCause||'생존전 탈락'
  const winnerText=g.winner?`최종 우승: ${esc(g.winner.name)}${g.hallOfFame?' (🏆 전당등록)':''}`:'무승부 종료'
  const drops=Array.from({length:10},(_,i)=>`<i class="res-particle" style="--px:${(i*23+5)%92+4}%;--pd:${(i%4)*0.55}s"></i>`).join('')
  heroHtml=`<div class="result-hero defeat-hero">
   <div class="res-particles">${drops}</div>
   <div class="res-hero-main">
    <div class="res-portrait-box defeat-portrait">${img('sprites/trainers/'+p.avatar+'.png','res-trainer')}</div>
    <div class="res-hero-copy">
     <div class="res-pills"><span class="res-pill rank-out">#${myRank} / ${g.players.length}</span><span class="res-pill">${survTime} 생존 · ${esc(cause)}</span>${fBadge}${bPill}</div>
     <h1>눈앞이 캄캄해졌다…</h1>
     <p class="res-sub">${winnerText} · 함께 싸운 파트너들의 기록을 확인해 보세요.</p>
    </div>
   </div>
   <div class="res-hero-strip">${heroTeamStrip}</div>
  </div>`
 }
 const tabsHtml=`<div class="result-tabs">
  ${btn('result-tab:summary','📊 경기 요약 & 파티',resultTab==='summary')}
  ${btn('result-tab:standings','🏆 전체 순위표 ('+g.players.length+'인)',resultTab==='standings')}
  ${btn('result-tab:log','📜 전체 게임 로그 ('+allLogs.length+')',resultTab==='log')}
 </div>`
 let bodyHtml=''
 if(resultTab==='summary'){
  const totalKo=(s.pvpKo||0)+(s.wildKo||0)+(s.villainKo||0)
  const kpis=[
   ['최종 순위','#'+myRank+' / '+g.players.length,isWin?(g.hallOfFame?'전당등록 달성':'생존 1위 우승'):time(p.outAt??g.time)+' · '+esc(p.outCause||'탈락')],
   ['처치 · KO',totalKo+'회','트레이너 '+(s.pvpKo||0)+' · 야생 '+(s.wildKo||0)+' · 조직 '+(s.villainKo||0)],
   ['포획 · 진화',p.caught+' / '+(s.evolutions||0),'파티 '+p.team.length+'/6마리 · 전설/특수 '+(s.legendKo||0)],
   ['피해량 · 도구',(s.dealt||0).toLocaleString()+' / '+(s.taken||0).toLocaleString(),'가한 / 받은 피해 · 도구 '+(s.itemsUsed||0)+'회'],
   ['리그 · 거다이맥스','배지 '+(s.gyms||0)+' · 사천왕 '+(s.elites||0),'거다이맥스 '+(s.gmaxKo||0)+'토벌 ('+(s.gmaxDmg||0).toLocaleString()+'딜)'],
   ['경제 · 탐색','+'+(s.coinsEarned||0).toLocaleString()+' P','지출 '+(s.coinsSpent||0).toLocaleString()+' P · 이동 '+(s.moves||0)+' · 탐색 '+(s.searches||0)]
  ]
  bodyHtml=`<div class="result-kpis">${kpis.map(([k,v,sub])=>`<div class="kpi-tile"><small>${k}</small><b>${v}</b><span>${sub}</span></div>`).join('')}</div>
   <h3 class="res-sec-title">함께한 파트너 포켓몬 (${p.team.length} / 6)</h3>
   <div class="result-party-grid">${(p.team||[]).map(resultTeamCard).join('')}</div>`
 }else if(resultTab==='standings'){
  const ranked=[...(g.players||[])].sort((a,b)=>computeRank(g,a)-computeRank(g,b))
  bodyHtml=`<div class="result-standings">${ranked.map(u=>{
   const rk=computeRank(g,u),us=u.stats||{},b=u.badgeType&&it('badge-'+u.badgeType)
   const statusTxt=rk===1?(g.hallOfFame?'🏆 전당등록 우승':'👑 최후 생존'):(u.out?time(u.outAt??g.time)+' 탈락 · '+esc(u.outCause||'파티 전멸'):'생존 종료')
   const miniTeam=(u.team||[]).map(m=>m.spec?`<span class="st-mon${m.hp?'':' off'}" title="${esc(m.spec.displayNameKo||m.spec.nameKo)} Lv.${m.level}">${img(m.spec.assets?.partyIcon||m.spec.assets?.front||'',m.teraType?teraClass(m):'',m.spec.assets?.front||'')}<b>${m.level}</b></span>`:'').join('')
   return `<div class="standing-row${u===p?' is-me':''}${rk===1?' is-win':''}">
    <div class="st-rank r-${rk}">#${rk}</div>
    <div class="st-who">${img('sprites/trainers/'+u.avatar+'.png','st-avatar')}<div><b>${esc(u.name)} <small>${u===p?'(나)':u.human?'(플레이어)':'(AI)'}</small></b><span>${statusTxt}</span></div></div>
    <div class="st-metrics">${b?'<span class="st-badge" title="'+esc(d.typesById.get(u.badgeType)?.nameKo||'')+' 배지">'+img(b.icon)+'</span>':''}<span>KO ${us.pvpKo??'-'} · 포획 ${u.caught??0}</span></div>
    <div class="st-team">${miniTeam}</div>
   </div>`
  }).join('')}</div>`
 }else{
  const cats=[['all','전체'],['battle','⚔ 전투'],['growth','✨ 성장·포획'],['event','⚑ 이벤트·보스'],['move','🗺 이동·탐색']]
  const catNames={battle:'전투',growth:'성장',event:'이벤트',move:'이동'}
  const filtered=allLogs.filter(x=>resultLogFilter==='all'||(x.cat||'event')===resultLogFilter)
  const ordered=resultLogAsc?filtered:[...filtered].reverse()
  bodyHtml=`<div class="res-log-controls">
   <div class="res-log-filters">${cats.map(([k,lbl])=>btn('result-log-filter:'+k,lbl,resultLogFilter===k)).join('')}</div>
   ${btn('result-log-order',resultLogAsc?'⏱ 시간순 ↑':'🕒 최신순 ↓')}
  </div>
  <div class="result-log-feed">${ordered.length?ordered.map(x=>`<div class="res-log-row cat-${x.cat||'event'}"><span class="rl-time">${time(x.time)}</span><em class="rl-cat">${catNames[x.cat||'event']||'기록'}</em><p>${esc(x.text)}</p></div>`).join(''):'<p class="res-log-empty">해당 분류의 기록이 없습니다.</p>'}</div>`
 }
 const actions=(isWin&&!g.championDone?btn('champ-start','👑 챔피언 전당등록 도전',false,false,'gold'):'')+
  (room?(room.seat===0?btn('room-rematch','다시 하기',false,false,isWin&&g.championDone?'gold':''):'<span class="wait-host">방장이 재경기를 시작하면 대기실로 돌아갑니다</span>')+btn('home','방 나가기'):btn('home','로비로',false,false,isWin&&g.championDone?'gold':''))
 return `<div class="shade result-shade"><section class="result-shell ${modeClass}">${heroHtml}${tabsHtml}<div class="result-body">${bodyHtml}</div><footer class="result-foot"><span>${g.faction?esc(g.faction.nameKo)+'　·　':''}총 플레이 시간 ${time(g.time)}</span><div class="result-foot-actions">${actions}</div></footer></section></div>`
}
function regionNpcMeta(ev){
 if(!ev)return null
 if(ev.kind==='moveTutor')return {sprite:ev.npcSprite||'sprites/trainers/mustard-master.png',speaker:ev.npcName||'마스터드',quote:ev.quote||'“오호, 패기가 넘치는 트레이너로군! 자네 포켓몬의 잠재력을 끌어낼 비전 기술 하나를 전수해 주지.”'}
 if(ev.kind==='abilityNpc')return {sprite:ev.npcSprite||'sprites/trainers/volo.png',speaker:ev.npcName||'월로',quote:ev.quote||'“고대의 신전에서 만나다니 기묘한 인연이군요. 원하신다면 포켓몬이 잠재운 본래의 특성을 깨워 드릴까요?”'}
 if(ev.kind==='sycamore'||ev.kind==='sycamoreAdopt')return {sprite:ev.npcSprite||'sprites/trainers/sycamore.png',speaker:ev.npcName||'플라타느 박사',quote:ev.quote||'“봉주르! 메가진화의 신비를 시험해 볼 생각 없나? 내 메가진화 포켓몬과 승부해 이기면 메가스톤을 주지!”'}
 if(ev.kind==='nurseJoy')return {sprite:ev.npcSprite||'sprites/trainers/nurse-joy.png',companion:ev.companionSprite||'sprites/gen5ani/audino.webp',companionFallback:ev.companionFallback||'sprites/gen5/audino.png',companionSize:'medium',speaker:ev.npcName||'간호순',quote:ev.quote||'“어머, 포켓몬들이 많이 지쳤네요! 낡은 회복장치지만 한 마리쯤은 치료해 드릴 수 있어요.”'}
 if(ev.kind==='steven')return {sprite:ev.npcSprite||'sprites/trainers/steven.png',speaker:ev.npcName||'성호',quote:ev.quote||'“안녕? 이 광산에서 희귀한 돌을 찾고 있었거든.”'}
 if(ev.kind==='hexManiac')return {sprite:ev.npcSprite||'sprites/trainers/hexmaniac-gen6.png',speaker:ev.npcName||'오컬트 마니아',quote:ev.quote||'“후후후… 갓 짜낸 신선한 튼튼밀크인데… 하나 사지 않을래?”'}
 if(ev.kind==='ansha')return {sprite:ev.npcSprite||'sprites/trainers/ansha-cook.png',speaker:ev.npcName||'안샤',quote:ev.quote||'“안녕하세요! 저는 안샤예요. 나무열매 하나만 나눠 주시면 달콤하고 특별한 도넛을 구워 드릴게요!”'}
 if(ev.kind==='briney')return {sprite:ev.npcSprite||'sprites/trainers/mrbriney.png',companion:ev.companionSprite||'sprites/gen5ani/wingull.gif',companionFallback:ev.companionFallback||'sprites/gen5/wingull.png',companionSize:'flying',speaker:ev.npcName||'하기 노인',quote:ev.quote||'“피코와 함께라면 바다 건너 어느 곳이든 금방이지! 어디로 태워다 줄까?”'}
 if(ev.kind==='lana')return {sprite:ev.npcSprite||'sprites/trainers/lana.png',speaker:ev.npcName||'수련',quote:ev.quote||'“안녕, 호수가 참 잔잔하지? 나랑 같이 낚시하지 않을래? 미끼가 좋을수록 희귀한 물타입 포켓몬이 낚일 거야.”'}
 if(ev.kind==='caraliss')return {sprite:ev.npcSprite||'sprites/trainers/caraliss.png',speaker:ev.npcName||'모젤란',quote:ev.quote||'“어머, 화석 복원 장치 개조가 대성공했지 뭐예요! 소모품 말고 진귀한 도구를 하나 맡겨 보시면 깜짝 놀랄 도구로 복원해 드릴게요!”'}
 if(ev.kind==='canari')return {sprite:ev.npcSprite||'sprites/trainers/canari.png',speaker:ev.npcName||'카나리',quote:ev.quote||'“하~이! 전기 타입 스트리머 카나리야! 내 전기 포켓몬 O/X 퀴즈 3문제에 도전해 볼래?”'}
 if(ev.kind==='cheryl')return {sprite:ev.npcSprite||'sprites/trainers/cheryl.png',companion:ev.companionSprite||'sprites/gen5ani/blissey.webp',companionFallback:ev.companionFallback||'sprites/gen5/blissey.png',companionSize:'large',speaker:ev.npcName||'모미',quote:ev.quote||'“어머, 다친 포켓몬이 있네요. 저희 해피너스가 잠깐 쉬어갈 수 있게 돌봐 드릴게요.”'}
 if(ev.kind==='ballguy')return {sprite:ev.npcSprite||'sprites/trainers/ballguy.png',speaker:ev.npcName||'볼가이',quote:ev.quote||'“볼~가이! 열심히 모험하는 트레이너에게 이 특제 볼 세트를 선물할게볼!”'}
 if(ev.kind==='elm')return {sprite:ev.npcSprite||'sprites/trainers/elm.png',companion:ev.companionSprite||'sprites/gen5/egg.png',companionFallback:ev.companionFallback||'sprites/itemicons/mystery-egg.png',companionSize:'small',speaker:ev.npcName||'공박사',quote:ev.quote||'“아, 마침 잘 왔네! 연구 중 발견한 귀한 알인데, 2분 정도 데리고 다니면 분명 멋진 포켓몬이 태어날 거야.”'}
 if(ev.kind==='erika')return {sprite:ev.npcSprite||'sprites/trainers/erika.png',speaker:ev.npcName||'민화',quote:ev.quote||'“어머, 싱그러운 풀타입 포켓몬과 함께 계시군요. 꽃향기로 만든 향수 하나를 골라 보시겠어요?”'}
 if(ev.kind==='kiawe')return {sprite:ev.npcSprite||'sprites/trainers/kiawe.png',speaker:ev.npcName||'키아웨',quote:ev.quote||'“화산의 열기가 느껴지시나요? 저와 함께 열정의 춤을 출 포켓몬을 골라 주세요!”'}
 if(ev.kind==='cynthia')return {sprite:ev.npcSprite||'sprites/trainers/cynthia.png',speaker:ev.npcName||'난천',quote:ev.quote||'“이 벽화, 곧 섬에 나타날 전설의 포켓몬을 새겨 둔 것 같아. 잠시만 함께 복원해 볼래?”'}
 if(ev.kind==='brycen')return {sprite:ev.npcSprite||'sprites/trainers/brycen.png',speaker:ev.npcName||'담죽',quote:ev.quote||'“눈보라 속에서도 흔들리지 않는 마음을 지녔는가? 내 얼음 타입 포켓몬들과 겨뤄 보겠나.”'}
 if(ev.kind==='janine')return {sprite:ev.npcSprite||'sprites/trainers/janine.png',speaker:ev.npcName||'도희',quote:ev.quote||'“후훗, 닌자의 비술이 필요하신가요? 150 P만 주시면 90초 동안 기척과 소음을 감춰 드릴게요.”'}
 if(ev.kind==='nNpc')return {sprite:ev.npcSprite||'sprites/trainers/n.png',speaker:ev.npcName||'N',quote:ev.quote||'“여기 있는 세 친구는 내가 보호하던 소중한 포켓몬들이야. 네 동료 하나와 교환해 줄래? 거절한다면… 내 친구들과 함께 승부할게.”'}
 return null
}
function regionEventModal(ev){
 const timerLeft=secs(ev.deadline)
 if(ev.kind==='nurseJoy'){
  return '<div class="shade"><section class="targets region-event-modal"><h2><span class="nurse-duo">'+img('sprites/trainers/nurse-joy.png','nurse-portrait')+img('sprites/gen5ani/audino.webp','audino-companion','sprites/gen5/audino.png')+'</span><span>'+esc(ev.title)+'</span><small class="revent-timer">'+timerLeft+'</small></h2><p class="revent-text">'+esc(ev.text)+'</p>'+
   [0,1].map(i=>p.team.length>i?'<h3>'+(i?'대기':'선두')+'</h3><div>'+p.team.slice(i,i?6:1).map(m=>{
    const needs=!m.hp||m.hp<m.max||Object.keys(m.status).length
    const badge=!m.hp?'<span class="revent-badge revive">50% 부활</span>':needs?'<span class="revent-badge heal">완전 회복</span>':'<span class="revent-badge ok">상태 양호</span>'
    return btn('revent-pick:'+m.uid,art(m.spec)+hudName(m.spec)+'<br>Lv.'+m.level+' · HP '+m.hp+'/'+m.max+'<br>'+badge,false,!needs)
   }).join('')+'</div>':'').join('')+'<div class="row">'+btn('revent-cancel','취소')+'</div></section></div>'
 }
 if(ev.kind==='labTerminal'){
  return '<div class="shade"><section class="targets region-event-modal"><h2><span>'+esc(ev.title)+'</span><small class="revent-timer">'+timerLeft+'</small></h2><p class="revent-text">'+esc(ev.text)+'</p>'+
   '<div class="row revent-actions">'+btn('revent-xp','생존 파티 전원 +350 XP',false,false,'gold')+btn('revent-cancel','취소')+'</div></section></div>'
 }
 if(ev.kind==='moveTutor'){
  const npc=regionNpcMeta(ev)
  return '<div class="shade"><section class="targets region-event-modal npc-encounter-modal"><h2>'+img(npc.sprite,'nurse-portrait')+'<span>'+esc(ev.title)+'</span><small class="revent-timer">'+timerLeft+'</small></h2>'+
   '<blockquote class="npc-quote-box"><b>'+esc(npc.speaker)+'</b><p>'+esc(npc.quote)+'</p></blockquote>'+
   '<p class="revent-text">'+esc(ev.text)+'</p>'+
   '<div class="teach-target-grid">'+p.team.map(m=>btn('revent-tutor-pick:'+m.uid,art(m.spec)+hudName(m.spec)+'<br>Lv.'+m.level+' · 비자력 '+g.teachableMoves(m).length+'개',false,!m.hp||!g.teachableMoves(m).length)).join('')+'</div>'+
   '<div class="row">'+btn('revent-cancel','사양한다')+'</div></section></div>'
 }
 if(ev.kind==='abilityNpc'){
  const npc=regionNpcMeta(ev)
  return '<div class="shade"><section class="targets region-event-modal npc-encounter-modal"><h2>'+img(npc.sprite,'nurse-portrait')+'<span>'+esc(ev.title)+'</span><small class="revent-timer">'+timerLeft+'</small></h2>'+
   '<blockquote class="npc-quote-box"><b>'+esc(npc.speaker)+'</b><p>'+esc(npc.quote)+'</p></blockquote>'+
   '<p class="revent-text">'+esc(ev.text)+'</p>'+
   '<div class="teach-target-grid">'+p.team.map(m=>{
    const avail=g.availableAbilities(m,false)
    return btn('revent-ab-pick:'+m.uid,art(m.spec)+hudName(m.spec)+'<br>'+esc(abilityNameKo(m.abilityId))+(m.megaForm?' (메가 불가)':''),false,!m.hp||!!m.megaForm||avail.length<2)
   }).join('')+'</div>'+
   '<div class="row">'+btn('revent-cancel','사양한다')+'</div></section></div>'
 }
 if(ev.kind==='sycamore'){
  return '<div class="shade"><section class="targets region-event-modal"><h2>'+img('sprites/trainers/sycamore.png','nurse-portrait')+'<span>'+esc(ev.title)+'</span><small class="revent-timer">'+timerLeft+'</small></h2><p class="revent-text">'+esc(ev.text)+'</p>'+
   '<div class="row revent-actions">'+btn('revent-challenge','플라타느 박사에게 도전!',false,false,'gold')+btn('revent-cancel','사양한다')+'</div></section></div>'
 }
 if(ev.kind==='ansha'){
  const npc=regionNpcMeta(ev)
  const items=g.anshaBerries(p)
  return '<div class="shade"><section class="targets region-event-modal npc-encounter-modal"><h2>'+img(npc.sprite,'nurse-portrait')+'<span>'+esc(ev.title)+'</span><small class="revent-timer">'+timerLeft+'</small></h2>'+
   '<blockquote class="npc-quote-box"><b>'+esc(npc.speaker)+'</b><p>'+esc(npc.quote)+'</p></blockquote>'+
   '<p class="revent-text">도넛 재료로 건넬 나무열매를 선택하세요.</p>'+
   '<div class="revent-item-grid">'+items.map(id=>{const t=it(id);return btn('revent-ansha-give:'+id,img(t.icon)+'<span>'+esc(t.nameKo)+'</span><small>×'+p.bag[id]+'</small>',false,false,'revent-item-btn')}).join('')+'</div>'+
   '<div class="row">'+btn('revent-cancel','떠난다')+'</div></section></div>'
 }
 if(ev.kind==='kiawe'){
  const npc=regionNpcMeta(ev)
  const maxLv=Math.max(...p.team.map(m=>m.level))
  return '<div class="shade"><section class="targets region-event-modal npc-encounter-modal"><h2>'+img(npc.sprite,'nurse-portrait')+'<span>'+esc(ev.title)+'</span><small class="revent-timer">'+timerLeft+'</small></h2>'+
   '<blockquote class="npc-quote-box"><b>'+esc(npc.speaker)+'</b><p>'+esc(npc.quote)+'</p></blockquote>'+
   '<p class="revent-text">열정의 춤을 출 포켓몬을 선택하세요. (대상 최대 HP 35% · 스태미너 30 소모 · 주력 노력치 +40 → Lv.'+maxLv+')</p>'+
   '<div class="teach-target-grid">'+p.team.map(m=>btn('revent-kiawe-dance:'+m.uid,art(m.spec)+hudName(m.spec)+'<br>Lv.'+m.level+(m.level<maxLv?' → Lv.'+maxLv:' (최고 레벨)'),false,!m.hp||m.level>=maxLv)).join('')+'</div>'+
   '<div class="row">'+btn('revent-cancel','떠난다')+'</div></section></div>'
 }
 if(ev.kind==='briney'){
  const npc=regionNpcMeta(ev)
  const dests=g.brineyTargets(p).map(id=>g.zone.get(id)).filter(Boolean)
  return '<div class="shade"><section class="targets region-event-modal npc-encounter-modal"><h2>'+img(npc.sprite,'nurse-portrait')+'<span>'+esc(ev.title)+'</span><small class="revent-timer">'+timerLeft+'</small></h2>'+
   '<blockquote class="npc-quote-box"><b>'+esc(npc.speaker)+'</b><p>'+esc(npc.quote)+'</p></blockquote>'+
   '<p class="revent-text">이동할 해안 지역을 선택하세요. (1.5초 · 스태미너 0 · 도착 시 스태미너 +25 회복)</p>'+
   '<div class="revent-zone-grid">'+dests.map(z=>btn('revent-briney-sail:'+z.id,'<b>'+esc(z.nameKo)+'</b><small>'+(z.warn?'폐쇄 임박':'열림')+'</small>',false,false,'revent-zone-btn')).join('')+'</div>'+
   '<div class="row">'+btn('revent-cancel','떠난다')+'</div></section></div>'
 }
 if(ev.kind==='lana'){
  const npc=regionNpcMeta(ev)
  const items=g.baitItems(p)
  return '<div class="shade"><section class="targets region-event-modal npc-encounter-modal"><h2>'+img(npc.sprite,'nurse-portrait')+'<span>'+esc(ev.title)+'</span><small class="revent-timer">'+timerLeft+'</small></h2>'+
   '<blockquote class="npc-quote-box"><b>'+esc(npc.speaker)+'</b><p>'+esc(npc.quote)+'</p></blockquote>'+
   '<p class="revent-text">미끼로 사용할 도구를 선택하세요. (가격이 높을수록 희귀 물타입 등장)</p>'+
   '<div class="revent-item-grid">'+items.map(id=>{const t=it(id);return btn('revent-lana-fish:'+id,img(t.icon)+'<span>'+esc(t.nameKo)+'</span><small>'+(t.price||0)+' P · ×'+p.bag[id]+'</small>',false,false,'revent-item-btn')}).join('')+'</div>'+
   '<div class="row">'+btn('revent-cancel','떠난다')+'</div></section></div>'
 }
 if(ev.kind==='caraliss'){
  const npc=regionNpcMeta(ev)
  const items=g.caralissItems(p)
  return '<div class="shade"><section class="targets region-event-modal npc-encounter-modal"><h2>'+img(npc.sprite,'nurse-portrait')+'<span>'+esc(ev.title)+'</span><small class="revent-timer">'+timerLeft+'</small></h2>'+
   '<blockquote class="npc-quote-box"><b>'+esc(npc.speaker)+'</b><p>'+esc(npc.quote)+'</p></blockquote>'+
   '<p class="revent-text">복원 장치에 맡길 비소모성 도구를 선택하세요. (50% 동 가치 · 20% 고 가치 · 20% 저 가치 · 10% 소멸)</p>'+
   '<div class="revent-item-grid">'+items.map(id=>{const t=it(id);return btn('revent-caraliss-put:'+id,img(t.icon)+'<span>'+esc(t.nameKo)+'</span><small>'+(t.price||0)+' P · ×'+p.bag[id]+'</small>',false,false,'revent-item-btn')}).join('')+'</div>'+
   '<div class="row">'+btn('revent-cancel','떠난다')+'</div></section></div>'
 }
 if(ev.kind==='erika'){
  const npc=regionNpcMeta(ev)
  const durTxt=ev.hasGrass?'5분간':'2분 30초간'
  const scents=[
   ['fragrant','향기로운 향기',durTxt+' 야생 포켓몬 조우 1.5배 · 야생 경험치 +20%'],
   ['passionate','정열적인 향기',durTxt+' 트레이너 탐색·발견 확률 1.6배'],
   ['gentle','부드러운 향기',durTxt+' 야생 조우 0.5배 · 트레이너 발견 0.4배']
  ]
  return '<div class="shade"><section class="targets region-event-modal npc-encounter-modal"><h2>'+img(npc.sprite,'nurse-portrait')+'<span>'+esc(ev.title)+'</span><small class="revent-timer">'+timerLeft+'</small></h2>'+
   '<blockquote class="npc-quote-box"><b>'+esc(npc.speaker)+'</b><p>'+esc(npc.quote)+'</p></blockquote>'+
   '<div class="scent-list">'+scents.map(([k,nm,ds])=>btn('revent-erika-scent:'+k,'<b>'+nm+'</b><small>'+ds+'</small>',false,false,'scent-btn')).join('')+'</div>'+
   '<div class="row">'+btn('revent-cancel','떠난다')+'</div></section></div>'
 }
 if(ev.kind==='nNpc'){
  const npc=regionNpcMeta(ev)
  const offers=(ev.offers||[]).map(id=>mon(id)).filter(Boolean)
  const canTrade=!!(nOfferId&&nGiveUid!=null&&p.team.some(m=>m.uid===nGiveUid&&!(m.hp>0&&m.status?.trap)))
  return '<div class="shade"><section class="targets region-event-modal npc-encounter-modal"><h2>'+img(npc.sprite,'nurse-portrait')+'<span>'+esc(ev.title)+'</span><small class="revent-timer">'+timerLeft+'</small></h2>'+
   '<blockquote class="npc-quote-box"><b>'+esc(npc.speaker)+'</b><p>'+esc(npc.quote)+'</p></blockquote>'+
   '<h3>N이 보호 중인 희귀 포켓몬 (Lv.'+(ev.offerLevel||10)+')</h3>'+
   '<div class="n-trade-grid">'+offers.map(sp=>btn('revent-n-offer:'+sp.id,art(sp)+'<b>'+esc(hudName(sp))+'</b><div>'+types(sp)+'</div>',nOfferId===sp.id,false,'n-trade-card'+(nOfferId===sp.id?' is-picked':''))).join('')+'</div>'+
   '<h3>교환할 내 포켓몬 선택</h3>'+
   '<div class="teach-target-grid">'+p.team.map(m=>{const trapped=!!(m.hp>0&&m.status?.trap);return btn('revent-n-give:'+m.uid,art(m.spec)+hudName(m.spec)+'<br>Lv.'+m.level+(trapped?' (구속)':''),nGiveUid===m.uid,trapped)}).join('')+'</div>'+
   '<div class="row revent-actions">'+btn('revent-n-trade','교환 확정',false,!canTrade,'gold')+btn('revent-n-refuse','거절한다 (배틀)')+'</div></section></div>'
 }
 if(ev.kind==='sycamoreAdopt'&&ev.reward){
  const rMon=mon(ev.reward.baseId),rStone=it(ev.reward.stoneId)
  return '<div class="shade"><section class="targets region-event-modal"><h2>'+img('sprites/trainers/sycamore.png','nurse-portrait')+'<span>'+esc(ev.title)+'</span><small class="revent-timer">'+timerLeft+'</small></h2><p class="revent-text">'+esc(ev.text)+'</p>'+
   (rMon&&rStone?'<div class="revent-gift">'+art(rMon)+'<span><b>'+esc(hudName(rMon))+'</b> Lv.'+ev.reward.level+'</span><span>+ '+img(rStone.icon)+esc(rStone.nameKo)+'</span></div>':'')+
   [0,1].map(i=>p.team.length>i?'<h3>'+(i?'대기':'선두')+' · 교체 대상 선택</h3><div>'+p.team.slice(i,i?6:1).map(m=>btn('revent-adopt:'+m.uid,art(m.spec)+hudName(m.spec)+'<br>Lv.'+m.level+' · HP '+m.hp+'/'+m.max,false,m.hp&&m.status?.trap)).join('')+'</div>':'').join('')+
   '<div class="row">'+btn('revent-skip','포기하고 메가스톤만 받기')+'</div></section></div>'
 }
 if(ev.kind==='captureSwap'&&ev.captured){
  const cap=ev.captured,hasSpace=count(p)<24,pct=Math.max(0,Math.min(100,Math.round((ev.deadline-g.time)/100)))
  const picked=captureSwapUid!=null?p.team.find(m=>m.uid===captureSwapUid):null
  const teamCards=p.team.map((m,i)=>{
   const trapped=!!(m.hp&&m.status?.trap),slotLbl=i?'대기 '+i:'선두',heldIt=m.held&&it(m.held)
   return btn('revent-cap-pick:'+m.uid,
    `<div class="cap-card-top"><span>${slotLbl}</span><small>Lv.${m.level}</small></div>
    <div class="cap-card-mid">${img(m.spec.assets.partyIcon,'icon',m.spec.assets.front)}<div><b>${esc(hudName(m.spec,!!m.megaForm))}</b><small>${m.hp?m.hp+'/'+m.max:'기절'}</small></div></div>
    <div class="cap-card-foot">${trapped?'<span class="cap-trap">⛓ 구속 (교체불가)</span>':heldIt?'<span class="cap-held'+(hasSpace?' ok':' warn')+'">'+img(heldIt.icon)+esc(heldIt.nameKo)+(hasSpace?' (회수)':' (⚠ 소실)')+'</span>':'<span class="cap-none">도구 없음</span>'}</div>`,
    captureSwapUid===m.uid,trapped,'cap-card'+(captureSwapUid===m.uid?' is-picked':'')+(trapped?' is-trapped':''))
  }).join('')
  const capTypes=types({types:g.activeTypes(cap)})
  return `<div class="shade"><section class="capture-swap-modal">
   <div class="cap-head"><div><span class="cap-pill">✦ 포획 성공 · 교체 확정 전 (파티 6/6)</span><h2>${esc(ev.title)}</h2></div><span class="revent-timer">${timerLeft}</span></div>
   <div class="drop-bar"><div style="width:${pct}%"></div></div>
   <p class="revent-text">${esc(ev.text)} ${ev.soloReward?' · 추가 보상 '+esc(it(ev.soloReward).nameKo):''} <small>(시간 초과 시 주력 보호를 위해 신규 포켓몬은 자동 방생됩니다)</small></p>
   <div class="cap-layout">
    <div class="cap-new">
     <span class="slot-badge in">신규 합류</span>
     ${art(cap.spec,cap.uid,teraClass(cap))}
     <strong>${cap.megaForm?'<span class="mega-badge">MEGA</span>':''}${esc(hudName(cap.spec,!!cap.megaForm))} <small>Lv.${cap.level}</small></strong>
     <div class="cap-new-types">${capTypes}${cap.teraType?`<span class="tera-badge t-${cap.teraType}">✦ ${esc(d.typesById.get(cap.teraType).nameKo)}</span>`:''}</div>
     <small>${esc(cap.nature.nameKo)} · ${esc((cap.moves||[]).map(s=>g.getMove(s.id)?.nameKo).filter(Boolean).join(' / ')||'발버둥')}</small>
     <div class="cap-stats"><span>H ${cap.max}</span><span>A ${cap.stat.A}</span><span>B ${cap.stat.B}</span><span>C ${cap.stat.C}</span><span>D ${cap.stat.D}</span><span>S ${cap.stat.S}</span></div>
    </div>
    <div class="cap-team">${teamCards}</div>
   </div>
   <div class="row cap-actions">${btn('revent-cap-release','포획한 포켓몬 놓아주기')}${btn('revent-cap-confirm',picked?esc(hudName(picked.spec))+'과(와) 교체 확정 ▶':'교체할 포켓몬을 선택하세요',false,!picked,'gold')}</div>
  </section></div>`
 }
 return ''
}


 function fieldEffectLabel(id){
  return ({'pickup-search':'탐색 완료 시 10% 도구 획득','pickup-after-battle':'출전 후 전투 종료 시 50% 도구 획득','berry-regeneration':'소비 열매 재생','honey-search':'탐색 5% 꿀 획득','honey-after-battle':'야생 토벌 25% 꿀 획득','berry-stamina':'필드 열매 소비 시 스태미너 +10','berry-effect-boost':'열매 회복량 1.5배','wild-increase':'일반 야생 조우 증가','wild-decrease':'일반 야생 조우 감소','avoid-low-level':'낮은 레벨 야생 회피','high-level-wild':'고레벨 야생 우선','nature-match':'야생 성격 동기화','wild-held-boost':'야생 지닌 도구 확률 증가','lure-grass':'풀 유인','lure-electric':'전기 유인','lure-steel':'강철 유인','lure-water':'물 유인','lure-fire':'불꽃 유인','sand-avoidance':'모래바람 조우·소음 감소','snow-avoidance':'설경 조우·소음 감소','rain-mobility':'비 이동·탐색 가속','sun-mobility':'쾌청 탐색 가속','sand-mobility':'모래바람 탐색 가속','snow-mobility':'설경 이동 가속','sand-snow-adaptation':'모래·눈 페널티 면제','ignore-weather-penalties':'날씨 페널티 면제','rain-rest-heal':'비 휴식 HP 회복','snow-rest-heal':'설경 휴식 HP 회복','dry-skin-rest':'비 회복·쾌청 피로','weather-rain':'비 90초','weather-sun':'쾌청 90초','weather-sand':'모래바람 90초','weather-snow':'설경 90초','region-gas':'지역 특성 억제 60초','battle-ability-suppression':'전투 특성 억제','grounded-trap':'지상 상대 구속','steel-trap':'강철 상대 구속','shadow-trap':'상대 교체·도주 제한','wild-escape':'야생전 선제 도주','noise-duration':'소음 흔적 15초','stealth-detection':'은신 탐지','reveal-held-item':'상대 장비 통찰'})[id]||id
 }

function skillInfo(id){
 const t=d.fieldSkillsById.get(id)
 if(!t)return ''
 const desc={fly:'열린 지역 어디든 이동',teleport:'두 칸 이내 열린 지역 이동',surf:'수로 또는 해안 둘레 4구간까지 이동','rock-climb':'절벽 지름길 이동','rock-smash':'바위 지름길 이동',dig:'잠복 중 탐색·이동 중단, 조우 차단 · 직접 해제 가능','sweet-scent':'일반 야생 탐색 가중치 2배 · 적용 시 소모',wish:'지연 회복 · 지역 변경·교전·기절·결전 준비 시 취소','healing-wish':'사용자 기절 · 경기당 한 번',synthesis:'날씨에 따라 회복량 변동','heal-pulse':'스태미너 회복','milk-drink':'HP를 써서 회복','soft-boiled':'HP를 써서 회복'}
 return [desc[id],t.durationMs&&t.durationMs/1000+'초 지속',t.delayMs&&t.delayMs/1000+'초 후',t.restoreStamina&&'기본 +'+t.restoreStamina,t.hpCostFraction&&'최대 HP '+Math.round(t.hpCostFraction*100)+'% 소모',t.castMs?t.castMs/1000+'초 / 비용 '+Math.floor(t.staminaCost):'경로별 시간·비용',t.cooldownMs&&'재사용 '+t.cooldownMs/1000+'초',['fly','teleport'].includes(id)&&'비행·순간이동 공유'].filter(Boolean).join(' · ')
}
function fieldUiState(game,user,m,targetId){
 const id=m?.fieldSkillId,t=game.d.fieldSkillsById.get(id),dest=game.zone.get(targetId)
 const key=['fly','teleport'].includes(id)?'space-travel':t?.sharedCooldownGroup
 const cooldownMs=Math.max(0,Math.max(m?.fieldCooldowns?.[id]||0,user.sharedSkillCooldowns?.[key]||0)-game.time)
 const available=game.availableStamina(user)/2
 const plan=t&&game.fieldSkillPlan(user,m,id,targetId||null)
 const moving=t?.category==='mobility',route=moving&&dest?game.skillRoute(user,id,targetId):t
 let reason=''
 if(!plan){
  if(!t||!user.team.includes(m)||!m.hp)reason='사용할 수 있는 포켓몬이 없습니다'
  else if(user.fight||game.round||game.finalPending||game.inPresentation(user)||user.regionEvent||game.buried(user)||user.busy&&user.busy.kind!=='search')reason='현재 행동 중에는 사용할 수 없습니다'
  else if(cooldownMs)reason='재사용까지 '+Math.ceil(cooldownMs/1000)+'초'
  else if(moving&&dest?.closed)reason='폐쇄된 목적지입니다'
  else if(moving&&user.bound>game.time&&!user.region.closed)reason='구속 중에는 이동할 수 없습니다'
  else if(moving&&!dest)reason='목적지를 선택하세요'
  else if(!route)reason='연결된 경로가 없습니다'
  else if(available<route.staminaCost)reason='스태미너 '+(route.staminaCost-available<1?'<1':Math.floor(route.staminaCost-available))+' 부족'
  else if(t.category==='stamina'&&user.stamina2>=(game.maxStamina2?game.maxStamina2(user):game.g.stamina.max*2))reason='이미 완충되었습니다'
  else if(t.hpCostFraction&&m.hp<=Math.ceil(m.max*t.hpCostFraction))reason='HP가 부족합니다'
  else if(id==='sweet-scent'&&user.lure)reason='이미 유인 중입니다'
  else if(id==='healing-wish')reason=user.healingWishUsed?'이미 사용했습니다':'다른 생존 포켓몬이 필요합니다'
  else reason='현재 사용 불가'
 }
 const gain=id==='wish'?0:t?.weatherRestore?.[user.region.weather]??t?.restoreStamina??0
 const predictedStamina=plan?Math.min(game.maxStamina?game.maxStamina(user):game.g.stamina.max,available-plan.staminaCost+gain):null
 const summary=plan?[dest?.nameKo,plan.castMs/1000+'초','비용 '+Math.floor(plan.staminaCost),'스태미너 '+Math.floor(available)+' → '+Math.floor(predictedStamina),t.hpCostFraction&&'HP −'+Math.ceil(m.max*t.hpCostFraction),id==='healing-wish'&&'사용하면 기절합니다',dest?.warn&&'폐쇄 임박',user.region.closed&&plan.castMs>=user.closedBudget&&'완료 전 탈락 위험'].filter(Boolean).join(' · '):reason
 return {plan,reason,cooldownMs,predictedStamina,summary}
}
function moveTeachModal(){
 const m=p.team.find(x=>x.uid===teachUi?.uid)
 if(!m||!m.hp){teachUi=null;return ''}
 const src=teachUi.source
 const srcTitle=src==='recall'?'기술 떠올림 (자력기)':src==='omni-tm'?'만능 기술머신 (비자력기)':'격투 도장 · 기술 가르침 (비자력기)'
 const ids=src==='recall'?g.recallableMoves(m):g.teachableMoves(m)
 const allMoves=ids.map(id=>d.battle2MovesById?.get(id)).filter(Boolean)
 const filter=teachUi.filter||'all'
 const shown=filter==='all'?allMoves:allMoves.filter(mv=>mv.damageClass===filter)
 if(teachUi.moveId&&!ids.includes(teachUi.moveId))teachUi.moveId=null
 const curSlots=(m.moves||[]).map((s,i)=>{
  const mv=g.getMove(s.id)
  return btn('teach-slot:'+i,`<span class="mv-slot-head"><b>${esc(mv.nameKo)}</b>${moveClassIcon(mv.damageClass)}</span><small class="mv-slot-meta">${esc(moveMetaCompact(mv))}</small>`,teachUi.slot===i,false,'mv-btn t-'+mv.type)
 }).join('')||(m.moves?.length===0?'<p class="revent-text">보유 기술 없음 (자동 추가)</p>':'')
 const filters=[['all','전체'],['physical','물리'],['special','특수'],['status','변화']].map(([k,lbl])=>btn('teach-filter:'+k,lbl,filter===k)).join('')
 const listHtml=shown.map(mv=>btn('teach-move:'+mv.id,`<span class="mv-chip t-${mv.type}">${esc(mv.nameKo)}${moveClassIcon(mv.damageClass)}</span><span class="teach-info"><b>${esc(moveMetaCompact(mv))}${mv.contact?' <span class="contact-pill">접촉</span>':''}</b><small>${esc(moveEffectText(mv))}</small></span>`,teachUi.moveId===mv.id,false,'teach-row')).join('')||'<p class="revent-text">조건에 맞는 기술이 없습니다.</p>'
 const needsSlot=(m.moves?.length||0)>=2
 const canConfirm=!!teachUi.moveId&&(!needsSlot||teachUi.slot===0||teachUi.slot===1)
 return `<div class="shade"><section class="teach-modal">
  <div class="cap-head"><h2>${esc(srcTitle)}</h2></div>
  <div class="teach-layout">
   <div class="teach-left">
    ${art(m.spec,m.uid,teraClass(m))}
    <strong>${esc(hudName(m.spec,!!m.megaForm))} <small>Lv.${m.level}</small></strong>
    <div class="cap-new-types">${types({types:g.activeTypes(m)})}</div>
    <small>특성 · ${esc(abilityNameKo(m.abilityId))}</small>
    <h3>${needsSlot?'교체할 현재 기술 선택':'새 기술 추가'}</h3>
    <div class="teach-cur-slots">${curSlots}</div>
   </div>
   <div class="teach-right">
    <div class="row teach-filters">${filters}</div>
    <div class="teach-move-list">${listHtml}</div>
   </div>
  </div>
  <div class="row cap-actions">${btn('teach-cancel','취소')}${btn('teach-confirm','교체 확정',false,!canConfirm,'gold')}</div>
 </section></div>`
}
function abilityChangeModal(){
 const m=p.team.find(x=>x.uid===abilityUi?.uid)
 if(!m||!m.hp||m.megaForm){abilityUi=null;return ''}
 const isPatch=abilityUi.source==='patch'
 const list=g.availableAbilities(m,isPatch)
 const picked=abilityUi.abilityId&&list.find(a=>a.id===abilityUi.abilityId)
 const canConfirm=!!picked&&picked.id!==m.abilityId
 return `<div class="shade"><section class="ability-modal">
  <div class="cap-head"><h2>${isPatch?'특성패치 · 특성 변경':'고대 신전 · 일반 특성 변경'}</h2></div>
  <p class="revent-text">${esc(hudName(m.spec))} · 현재 특성: <b>${esc(abilityNameKo(m.abilityId))}</b> ${isPatch?'(일반·숨겨진 특성 선택 가능, 취소 시 미소비)':'(일반 특성만 선택 가능)'}</p>
  <div class="teach-move-list">${list.map(a=>btn('ab-pick:'+a.id,`<span class="ab-row-name"><b>${esc(a.nameKo)}</b>${a.hidden?'<span class="hidden-ab-pill">숨특</span>':''}${a.id===m.abilityId?'<small class="ab-cur">(현재)</small>':''}</span><span class="ab-row-desc">${esc(abilityShortDesc(a.id))}</span>`,abilityUi.abilityId===a.id,false,'teach-row ability-row')).join('')}</div>
  <div class="row cap-actions">${btn('ab-cancel','취소')}${btn('ab-confirm','변경 확정',false,!canConfirm,'gold')}</div>
 </section></div>`
}
function abilityHint(m){
 const a=d.fieldAbilitiesById.get(m.abilityId)
 const b2=d.battle2AbilitiesById?.get(m.abilityId)
 if(!a&&!b2)return '특성 없음'
 const state=!m.hp?'기절':p.fight||g.round?(g.activeMon(p)?.uid===m.uid?'출전':'대기'):p.team[0]!==m?'대기':g.gas(p.region)&&m.abilityId!=='neutralizing-gas'?'필드 억제':a?.fieldEffectIds?.length?'선두 · 조건부':'전투 특성'
 return [a?.nameKo||b2?.nameKo,state,...(a?.fieldEffectIds||[]).map(fieldEffectLabel),...(a?.battleEffectIds||[]).map(fieldEffectLabel),m.abilityId==='pickup'&&(m.held?'장착칸 사용 중':'빈 장착칸 · 반복 전투 제한'),m.harvestedBerry?'재생 열매 · 판매 불가':m.held&&!it(m.held)?.held?'운반 전용'+(count(p)>=24?' · 회수 공간 부족':''):''].filter(Boolean).join(' · ')
}
function landingTypes(id){
 const z=g.zone.get(id)
 return z?'<small class="route-note">'+esc(z.primaryTypes.map(k=>d.typesById.get(k)?.nameKo||k).join(' / '))+'</small>':''
}
function placementPopup(){
 const m=p.team.find(x=>x.uid===place.uid),skill=d.fieldSkillsById.get(m?.fieldSkillId)
 if(!m||place.skill&&place.skill!==m.fieldSkillId){place=null;return ''}
 const cd=fieldUiState(g,p,m,place.target).cooldownMs
 if(place.skill&&skill){
  const state=fieldUiState(g,p,m,place.target)
  const notice='<p class="route-note">'+esc(place.error||state.summary)+'</p>'
   if(skill.category!=='mobility'){const ok=g.fieldSkillPlan(p,m,m.fieldSkillId);return '<div class="shade"><section class="landing field-confirm"><h2>'+skill.nameKo+' 사용</h2><p>'+esc(hudName(m.spec))+' · '+esc(skillInfo(m.fieldSkillId))+'</p>'+notice+btn('field-confirm','사용 확정',false,!ok)+btn('field-cancel','취소')+'</section></div>'}
  const targets=g.zones.filter(z=>g.fieldSkillPlan(p,m,m.fieldSkillId,z.id))
  return '<div class="shade"><section class="landing field-landing"><h2>'+skill.nameKo+' 목적지</h2><div class="atlas">'+mapPins(g,p,false,'skill:'+m.uid+':'+(state.plan?place.target:''))+'</div><div class="field-targets">'+targets.map(z=>{const route=g.skillRoute(p,m.fieldSkillId,z.id);return btn('field-target:'+z.id,z.nameKo+' · '+route.castMs/1000+'초 / '+Math.floor(route.staminaCost),place.target===z.id)}).join('')+'</div><small class="field-path">'+(state.plan?(()=>{const route=g.skillRoute(p,m.fieldSkillId,place.target);return route?.path?(route.direction==='clockwise'?'시계 방향 · ':route.direction==='counterclockwise'?'반시계 방향 · ':'')+route.path.map(id=>g.zone.get(id)?.nameKo).join(' → '):''})():'')+'</small>'+notice+'<div class="field-confirm-row">'+btn('field-confirm',place.target?(g.zone.get(place.target)?.nameKo||'')+' 이동 확정':'목적지를 선택하세요',false,!state.plan) +btn('field-cancel','취소')+'</div></section></div>'
 }
 let skillButton=''
 if(skill){
  const movable=skill.category==='mobility'
  const ok=movable?g.zones.some(z=>g.fieldSkillPlan(p,m,m.fieldSkillId,z.id)):g.fieldSkillPlan(p,m,m.fieldSkillId)
  skillButton=btn('field-use',skill.nameKo+(cd>0?' · '+Math.ceil(cd/1000)+'초':movable?' · 목적지 선택':' · '+skill.castMs/1000+'초 / '+Math.floor(skill.staminaCost)),false,!ok)
 }
 const why=skill&&!(skill.category==='mobility'?g.zones.some(z=>g.fieldSkillPlan(p,m,m.fieldSkillId,z.id)):g.fieldSkillPlan(p,m,m.fieldSkillId))?fieldUiState(g,p,m,skill.category==='mobility'?g.zones.find(z=>g.skillRoute(p,m.fieldSkillId,z.id))?.id:null).reason:''
 const title='<b>'+esc(hudName(m.spec))+'</b>'+(why?'<small class="route-note">'+esc(why==='목적지를 선택하세요'?'이 지역에서는 경로 없음':why)+'</small>':'')
 const recallBtn=m.pendingMoveRecall?btn('open-recall','✦ 기술 떠올림',false,!g.recallableMoves(m).length,'gold'):''
 return '<div class="dismiss"><div class="fly placement" style="right:'+Math.max(8,Math.min(place.right,gameWidth()-236))+'px;top:'+Math.max(8,Math.min(place.top,gameHeight()-360))+'px">'+title+recallBtn+skillButton+(m.held?.endsWith('-berry')?btn('field-eat','장착 열매 먹기'):'')+shiftButton(m)+'</div></div>'
}
function inspection(m){
 const held=it(m.held)
 const statuses=Object.keys(m.status).map(k=>statusNames[k]+' · '+(statusHelp[k]||'상태이상')).join('<br>')
 return '<div class="inspection"><div class="insp-grid"><div class="insp-radar">'+statsRadar(m,180,p.team.includes(m))+(p.team.includes(m)?'<small class="ev-key">● 노력치</small>':'')+'</div><div class="insp-info"><h2>'+esc(hudName(m.spec))+genderMark(m)+' <small>Lv.'+m.level+' · '+esc(m.nature.nameKo)+'</small></h2>'+
 (m.megaForm?'<p class="mega-summary">✦ 메가진화 활성화 중</p>':'')+
 (m.teraType?'<p class="tera-summary t-'+m.teraType+'">✦ 테라스탈 ('+d.typesById.get(m.teraType).nameKo+' 단일 타입)</p>':'')+
 (p.team.includes(m)?'<p class="field-readout">'+inspectionAbility(m)+(m.fieldSkillId?'<br>'+esc(d.fieldSkillsById.get(m.fieldSkillId)?.nameKo+' · '+skillInfo(m.fieldSkillId)):'')+'</p>':'')+
 '<p class="xp-summary">경험치 '+(m.level>=(g.g?.levelCurve?.cap||100)?'MAX':m.xp+' / '+g.nextLevelXp(m))+'</p>'+

 '<p class="held-summary">'+(held?img(held.icon)+esc(held.nameKo)+' · '+esc(describe(held)):'지닌 도구 없음')+'</p>'+
 '<p class="st-summary">'+(statuses||'상태 양호')+'</p></div></div></div>'
}
const statusHelp={burn:'물리 피해 감소 · 지속 피해',poison:'지속 피해',freeze:'행동 불가',paralysis:'스피드 50% 감소 · 움직임 둔화',sleep:'행동 불가',drowsy:'잠듦 예정',confusion:'자해 가능',trap:'교체 제한'}
root.onmouseover=e=>{
 const card=e.target.closest?.('[data-slot]')
 if(!card||!p||movie||dragging)return
 const m=viewedPlayer()?.team[+card.dataset.slot]
 if(!m||hovered===m.uid)return
 clearTimeout(hoverTimer)
 if(e.isTrusted===false||typeof setTimeout!=='function'){hovered=m.uid;draw()}
 else hoverTimer=setTimeout(()=>{hoverTimer=null;if(p&&!movie&&!dragging&&hovered!==m.uid){hovered=m.uid;draw()}},70)
}
root.onmouseout=e=>{
 const card=e.target.closest?.('[data-slot]')
 if(card&&!card.contains?.(e.relatedTarget)){clearTimeout(hoverTimer);if(hovered!=null){hovered=null;if(p&&!movie)draw()}}
}
function applyDrop(m,mode){
 if(g.isStaminaDrink(item))return draw()
 if(!p.team.includes(m)||!p.bag[item]||(mode==='give'?(!it(item)?.held||g.round||p.fight):!g.usable(p,m,item))){pop=null;g.note('현재 이 대상에게 적용할 수 없습니다.');return draw()}
 if(tut)tut.usedBag=true
 if(mode==='give')g.order(p,'give',m,item)
 else if(item==='nature-mint'){pop={mode:'nature',target:m};return}
 else if(g.round||p?.fight)finalChoice({kind:'item',id:item,m})
 else if(item==='attack-mint')g.use(p,m,item)
 else{g.order(p,'useItem',m,item);if(tut)tut.waiting=false}
 pop=item=null
}
function clearDragHints(){
 dragging=false
 $('.party-dock')?.classList?.remove?.('drag-active')
 for(const el of root.querySelectorAll?.('.drag-over')||[])el.classList?.remove?.('drag-over')
}
root.ondragstart=e=>{
 if(p?.out||p&&g.inPresentation(p)){e.preventDefault();return}
 const source=e.target.closest?.('[data-item]')
 if(source&&!source.disabled&&!movie&&!paused){
  clearTimeout(hoverTimer);hovered=null;dragging=true
  $('.party-dock')?.classList?.add?.('drag-active')
  e.dataTransfer.setData('application/x-island-item',source.dataset.item)
  return
 }
 const card=e.target.closest?.('[data-slot][draggable]')
 if(!card||movie||paused){e.preventDefault();return}
 clearTimeout(hoverTimer);hovered=null;dragging=true
 $('.party-dock')?.classList?.add?.('drag-active')
 e.dataTransfer.setData('text/plain',String(p.team[+card.dataset.slot].uid))
}
root.ondragenter=e=>{
 const slot=e.target.closest?.('[data-slot]')
 if(slot&&!p?.out)slot.classList?.add?.('drag-over')
}
root.ondragleave=e=>{
 const slot=e.target.closest?.('[data-slot]')
 if(slot&&!slot.contains?.(e.relatedTarget))slot.classList?.remove?.('drag-over')
}
root.ondragover=e=>{if(!p?.out&&e.target.closest?.('[data-slot]'))e.preventDefault()}
root.ondragend=()=>clearDragHints()
root.ondrop=e=>{
 const slot=e.target.closest?.('[data-slot]')
 clearDragHints()
 if(!slot||!p||p.out||movie||paused||g.inPresentation(p))return
 e.preventDefault()
 const id=e.dataTransfer.getData('application/x-island-item')
 if(id){
  if(tut&&!tut.complete){
   const tid=currentTutSpec()?.id
   if(tid!=='give-item'&&tid!=='use-item')return nudgeTutorial()
  }
  const m=p.team[+slot.dataset.slot]
  if(!m||!it(id)||g.isStaminaDrink(id)||!p.bag[id]||p.busy&&p.busy.kind!=='search'||p.fight?.phase==='replace')return
  const use=g.usable(p,m,id),give=it(id).held&&!g.round&&!p.fight
  if(!use&&!give){g.note('이 포켓몬에게 사용할 수 없다.');return draw()}
  item=id
  if(use&&give){
   pop={mode:'drop',target:m,right:Math.max(8,gameWidth()-(e.clientX/gameScale)),top:Math.max(8,Math.min((e.clientY/gameScale),gameHeight()-175))}
  }else applyDrop(m,give?'give':'useItem')
  return draw()
 }
 const fromIdx=p.team.findIndex(m=>m.uid===Number(e.dataTransfer.getData('text/plain')))
 const toIdx=+slot.dataset.slot
 if(p.team[fromIdx]?.status?.trap||p.team[toIdx]?.status?.trap){
  const trapped=p.team[fromIdx]?.status?.trap?p.team[fromIdx]:p.team[toIdx]
  showStatusBlock('trap',hudName(trapped.spec)+'은(는) 구속 상태이므로 교체할 수 없다!',trapped.uid)
  return
 }
 if(g.swapParty(p,fromIdx,toIdx))draw()
}
root.addEventListener?.('scroll',e=>{
 const list=e.target
 if(!list?.classList?.contains?.('narrate-list'))return
 narrScrollTop=list.scrollTop
 narrAtBottom=(list.scrollHeight-list.clientHeight-list.scrollTop)<=14
},true)
function popup(){
 if(pop.mode==='captureReplace')return '<div class="shade"><section class="targets"><h2>포획 시 교체할 포켓몬 · '+secs(p.fight.deadline)+'</h2><div>'+p.team.map(m=>btn('catch-replace:'+m.uid,art(m.spec)+esc(hudName(m.spec)),false,!!(m.hp&&m.status.trap))).join('')+'</div><p>교체 대상을 확정하면 볼을 던집니다.</p></section></div>'
 if(pop.mode==='drop')return '<div class="dismiss"><div class="fly" style="right:'+Math.min(gameWidth()-205,pop.right)+'px;top:'+pop.top+'px"><b>'+esc(hudName(pop.target.spec))+' · '+it(item).nameKo+'</b>'+btn('manual','사용한다'+(it(item).manualUseMs?' '+it(item).manualUseMs/1000+'초':''),false,!g.usable(p,pop.target,item))+btn('give','건네준다 · 즉시',false,!!(g.round||p.fight))+'</div></div>'
 if(pop.mode==="nature")return mintMenu()
 const k=it(item),ms=k.manualUseMs||k.alternateUse?.manualUseMs||k.berryUseMs,qty=p.bag[item]||0
 const inTurnBattle=!!(g.round||p?.fight)
 const canManual=!!ms||k.category==='mint'
 const batchBtn=!inTurnBattle&&k.category==='growth'&&qty>1?btn('manual-all','모두 사용 (×'+qty+') '+(ms/1000)+'초',false,false,'batch-btn'):''
 if(!pop.mode)return `<div class="dismiss"><div class="fly" style="right:${pop.right}px;top:${pop.top}px"><b>${k.nameKo}</b><small>${describe(k)}</small>${btn('manual','사용한다'+(ms&&!inTurnBattle?' '+ms/1000+'초':''),false,!canManual)}${batchBtn}${btn('give','건네준다 · 즉시',false,!k.held||inTurnBattle)}${inTurnBattle||k.category==='badge'?'':btn('sell','판매 +'+k.sell+' P',false,false,k.category==='treasure'?'gold':'')+btn('discard','버리기')}</div></div>`
 return `<div class="shade"><section class="targets"><h2>${k.nameKo} · ${pop.mode==='give'?'건네준다':pop.mode==='useAll'?'모두 사용 (×'+qty+')':'사용한다'}</h2>${[0,1].map(i=>p.team.length>i?'<h3>'+(i?'대기':'선두')+'</h3><div>'+p.team.slice(i,i?6:1).map(m=>btn('recipient:'+m.uid,art(m.spec)+esc(hudName(m.spec))+'<br>Lv.'+m.level+' · HP '+m.hp+'/'+m.max+'<br>'+(it(m.held)?.nameKo||'미장착'),false,(pop.mode==='useItem'||pop.mode==='useAll')&&!g.usable(p,m,item))).join('')+'</div>':'').join('')}<p>빈 곳을 누르면 취소</p></section></div>`
}
function requestBall(id){
 if(!p.fight?.wild||p.fight.wild.noCapture||activeChoice()||p.fight.phase==='replace')return
 if(p.team.length===6&&!g.deferCapture(p)){item=id;pop={mode:'captureReplace'};return}
 g.choose(p,{kind:'ball',id});if(tut)tut.waiting=false
}
root.oninput=e=>{
 if(e.target.dataset?.volKey){
  const k=e.target.dataset.volKey
  if(k in soundVol){
   soundVol[k]=Math.max(0,Math.min(1,e.target.value/100))
   saveSoundPrefs()
   const pct=e.target.nextElementSibling
   if(pct)pct.textContent=e.target.value+'%'
   if(k==='master'){const sb=$('.sound-btn');if(sb)sb.textContent=(mute||soundVol.master===0?'🔇':'🔊')+(p?'':' 소리 설정')}
   if(p)syncMusic()
  }
  return
 }
 if(e.target.id==='hub-nick'){nickname=e.target.value;return}
 if(e.target.id==='hero'){avatar=Number(e.target.value);syncStarterToAvatar();audio('dial');lobby();return}
 if(e.target.id==='room-hero'){avatar=Number(e.target.value);syncStarterToAvatar();audio('dial');if(room&&!p&&!room.drop)roomRequest('profile',{avatar:trainers[avatar]});return}
 if(e.target.id==='room-name'){nickname=e.target.value;return}
 if(e.target.id==='room-transport'){roomTransport=e.target.value;roomError='';p?draw():screenMode==='hub'?renderHubScreen():lobby();return}
 if(e.target.id==='room-host'){roomHostInput=e.target.value;return}
 if(e.target.id==='room-code')return
 if(e.target.matches('input'))nickname=e.target.value
 else level=e.target.value
}
root.onchange=e=>{if(e.target.id==='room-name'&&room&&!p)roomRequest('profile',{name:nickname})}

root.onclick=e=>{
 const hit=e.target.closest?.('button')?.dataset?.a
 if(shiftMode){
  const mode=shiftMode;shiftMode=null
  const to=p.team.findIndex(m=>'pick:'+m.uid===hit)
  if(canShift(mode,to))g.swapParty(p,mode.from,to)
  return draw()
 }
 if(hit==='stamina-info'){
  meterPinned=!meterPinned
  updateMeter(!meterPinned)
  return
 }
 if(meterPinned){meterPinned=false;updateMeter()}
 const curScreen=()=>p?draw():room?roomScreen():renderCurrentFrontScreen()
 if(!p&&!room){
  const frontBtn=e.target.closest?.('[data-a]')
  const fa=(frontBtn?.dataset?.a||'').split(':')[0],fv=(frontBtn?.dataset?.a||'').split(':')[1]
  if(screenMode==='boot'){clearTimeout(bootTimer);bootDone=true;bootLeaving=false;screenMode='title';return renderCurrentFrontScreen()}
  if(screenMode==='title'){audio('selectConfirm');screenMode='hub';if(!mute)music('field/beach',effVol('bgm')*.4);return renderCurrentFrontScreen()}
  if(fa==='hub-new-solo'){audio('selectConfirm');setupStep=1;screenMode='setup';landing='forest';return lobby()}
  if(fa==='hub-continue'){return resumeSoloMatch()}
  if(fa==='hub-save-delete'){clearSoloSave();audio('selectConfirm');return renderHubScreen()}
  if(fa==='hub-multi'){multiModalOpen=true;roomError='';audio('menu');return renderHubScreen()}
  if(fa==='hub-multi-close'){multiModalOpen=false;audio('selectConfirm');return renderHubScreen()}
  if(fa==='hub-tutorial'){audio('selectConfirm');return startNewTutorialFlow()}
  if(fa==='hub-hof'){audio('menu');return openHofGallery()}
  if(fa==='hub-settings'){audio('menu');return openHubSettings()}
  if(fa==='setup-back-hub'){audio('selectConfirm');setupStep=0;screenMode='hub';return renderHubScreen()}
  if(fa==='setup-step'){audio('selectConfirm');setupStep=Math.max(1,Math.min(3,+fv||1));if(setupStep===3&&!landing)landing='forest';return lobby()}
  if(fa==='lore-skip'){audio('selectConfirm');return launchRealTutorial()}
  if(screenMode==='lore'){
   if(tutLorePage<PROF_LORE_PAGES.length-1){tutLorePage++;audio('selectConfirm');return renderProfLore()}
   audio('ready');return launchRealTutorial()
  }
 }
 if(hofCeremony){
  const hb=e.target.closest?.('button')?.dataset?.a||e.target.closest?.('[data-a]')?.dataset?.a||''
  if(hb==='hof-export-png'){exportHofCardPng();return}
  if(hb==='hof-replay'){openHofCeremony(hofCeremony.record,'machine',0,hofReturnToGallery);return}
  if(hb==='hof-close'){clearTimeout(hofTimer);const backGal=hofReturnToGallery;hofCeremony=null;renderHofMount();if(backGal)openHofGallery();else if(p)draw();else renderCurrentFrontScreen();return}
  if(hb==='hof-next'&&hofCeremony.act!=='finale'){advanceHofCeremony();return}
  return
 }
 if(factionIntro){
  closeFactionIntro();return
 }
 if(champCutscene){
  const cb=e.target.closest?.('button')?.dataset?.a||e.target.closest?.('[data-a]')?.dataset?.a||''
  if(cb==='champ-cancel'){clearTimeout(champVsTimer);champCutscene=null;audio('selectConfirm');return draw()}
  if(cb==='champ-accept'){champCutscene.phase='vs';audio('legend');champVsTimer=setTimeout(launchChampBattle,1700);return draw()}
  if(cb==='champ-vs-skip'){return launchChampBattle()}
  return
 }
 if(endStinger){
  clearTimeout(endStingerTimer);endStinger=null;audio('selectConfirm');return draw()
 }
 if(soundOpen&&!e.target.closest?.('.sound-wrap')){
  soundOpen=false
  if(!e.target.closest?.('button'))return curScreen()
 }
 if(factionOpen&&!e.target.closest?.('.faction-wrap')){
  factionOpen=false
  if(!e.target.closest?.('button'))return curScreen()
 }
 if(muralOpen&&!e.target.closest?.('.mural-wrap')){
  muralOpen=false
  if(!e.target.closest?.('button'))return curScreen()
 }
 const un=e.target.closest?.('[data-unequip]')
 if(un&&p&&!p.out&&!movie&&!paused&&!p.fight&&!g.round&&(!p.busy||p.busy.kind==='search')&&!p.regionEvent&&(!tut||tut.complete)){
  const m=p.team.find(x=>x.uid===+un.dataset.unequip)
  if(m?.held){g.equip(p,m,null,true);audio('selectConfirm');draw();return}
 }
 let b=e.target.closest('button')
 const preAct=(b?.dataset?.a||'').split(':')[0]
 if(preAct==='sound-toggle'){soundOpen=!soundOpen;factionOpen=false;muralOpen=false;audio('menu');return curScreen()}
 if(preAct==='battle-map-toggle'){battleMapOpen=!battleMapOpen;if(battleMapOpen)battleBagOpen=false;audio('menu');return draw()}
 if(preAct==='battle-bag-toggle'){battleBagOpen=!battleBagOpen;if(battleBagOpen)battleMapOpen=false;audio('menu');return draw()}
 if(preAct==='sound-reset'){Object.assign(soundVol,DEFAULT_VOL);mute=false;saveSoundPrefs();if(p)syncMusic();audio('selectConfirm');return curScreen()}
 if(preAct==='mute'){mute=!mute;saveSoundPrefs();if(p)syncMusic();audio('selectConfirm');return curScreen()}
 if(preAct==='faction-toggle'){factionOpen=!factionOpen;muralOpen=false;soundOpen=false;audio('menu');return curScreen()}
 if(preAct==='mural-toggle'){muralOpen=!muralOpen;factionOpen=false;soundOpen=false;audio('menu');return curScreen()}
 if(preAct==='battle-info'){battleInfoOpen=!battleInfoOpen;if(!battleInfoOpen)battleInfoModalOpen=false;audio('menu');return curScreen()}
 if(preAct==='battle-info-modal-open'){battleInfoModalOpen=!battleInfoModalOpen;audio('menu');return curScreen()}
 if(preAct==='battle-info-close'){battleInfoModalOpen=false;audio('selectConfirm');return curScreen()}
 if(e.target?.dataset?.a==='battle-info-close'&&e.target.classList?.contains('shade')){battleInfoModalOpen=false;return curScreen()}
 if(preAct==='narr-toggle'){narrExpanded=!narrExpanded;audio('selectConfirm');return curScreen()}
 if(tut&&!movie&&!tut.complete&&b){
  const [chkAct,chkId]=(b.dataset?.a||'').split(':')
  const soft=b.disabled||b.getAttribute?.('aria-disabled')==='true'
  if(!soft&&!tutorialAllows(chkAct,chkId))return nudgeTutorial()
 }
 if(teachUi&&!movie){
  const [cmd,key]=(b?.dataset.a||'').split(':')
  const m=p.team.find(x=>x.uid===teachUi.uid)
  if(cmd==='teach-filter'){teachUi.filter=key;return draw()}
  if(cmd==='teach-slot'){teachUi.slot=+key;return draw()}
  if(cmd==='teach-move'){teachUi.moveId=key;return draw()}
  if(cmd==='teach-confirm'&&m&&teachUi.moveId){
   const src=teachUi.source
   if(src==='npc')g.resolveRegionEvent(p,{kind:'teach',uid:m.uid,moveId:teachUi.moveId,slot:teachUi.slot??0})
   else g.teachMove(p,m,teachUi.moveId,teachUi.slot??0,src)
   teachUi=null;return draw()
  }
  if(cmd==='teach-cancel'){
   if(teachUi.source==='npc')g.resolveRegionEvent(p,{kind:'cancel'})
   teachUi=null;return draw()
  }
  return
 }
 if(abilityUi&&!movie){
  const [cmd,key]=(b?.dataset.a||'').split(':')
  const m=p.team.find(x=>x.uid===abilityUi.uid)
  if(cmd==='ab-pick'){abilityUi.abilityId=key;return draw()}
  if(cmd==='ab-confirm'&&m&&abilityUi.abilityId){
   if(abilityUi.source==='npc')g.resolveRegionEvent(p,{kind:'ability',uid:m.uid,abilityId:abilityUi.abilityId})
   else g.changeAbility(p,m,abilityUi.abilityId,'patch')
   abilityUi=null;return draw()
  }
  if(cmd==='ab-cancel'){
   if(abilityUi.source==='npc')g.resolveRegionEvent(p,{kind:'cancel'})
   abilityUi=null;return draw()
  }
  return
 }
 if(place&&!movie){
  const command=b?.dataset.a||'',m=p.team.find(x=>x.uid===place.uid),skill=d.fieldSkillsById.get(m?.fieldSkillId)
  if(command==='open-recall'&&m&&m.pendingMoveRecall&&!b.disabled){teachUi={source:'recall',uid:m.uid,slot:0,moveId:null,filter:'all'};place=null;return draw()}
  if(command==='field-use'&&m&&skill&&!b.disabled){place.skill=m.fieldSkillId;place.error=null;return draw()}
  if(command.startsWith('field-target:')&&m&&skill&&!b.disabled){place.target=command.slice(13);place.error=null;return draw()}
  if(command==='field-confirm'&&m&&skill&&(skill.category!=='mobility'||place.target)&&!b.disabled){if(p.out||p.regionEvent||place.skill!==m.fieldSkillId||!fieldUiState(g,p,m,place.target).plan)return draw();if(g.fieldSkill(p,m.uid,m.fieldSkillId,place.target||null)===false)place.error='사용 실패 · 조건을 다시 확인하세요';else place=null;return draw()}
  if(command==='field-eat'&&m){g.eatHeld(p,m.uid);place=null;return draw()}
  if(command==='party-shift'&&m&&!b.disabled){
   const mode=shiftSnapshot(m)
   if(p.team.some((_,i)=>canShift(mode,i)))shiftMode=mode
  }
  place=null;return draw()
 }
 if(pop&&!movie){
  const [cmd,key]=(b?.dataset.a||'').split(':')
  const softDisabled=b?.disabled||b?.getAttribute?.('aria-disabled')==='true'
  if(pop.mode==='captureReplace'){
   if(cmd==='catch-replace'&&!softDisabled)g.choose(p,{kind:'ball',id:item,replace:p.team.find(m=>m.uid===+key)})
   pop=item=null;return draw()
  }
  if(pop.mode==='drop'&&(cmd==='manual'||cmd==='give')){applyDrop(pop.target,cmd==='give'?'give':'useItem');return draw()}
  if(!softDisabled&&cmd==='manual-all'){pop.mode='useAll';return draw()}
  if(!softDisabled&&(cmd==='manual'||cmd==='give')){pop.mode=cmd==='give'?'give':'useItem';return draw()}
  if(cmd==='nature'){
   if(g.round||p?.fight){finalChoice({kind:'item',id:item,m:pop.target,nature:d.natures[+key]});if(tut)tut.waiting=false}
   else g.use(p,pop.target,item,d.natures[+key])
  }
  if(cmd==='sell'){if(tut)tut.usedBag=true;g.trade(p,item,false)}
  if(cmd==='discard'&&!g.round&&!p?.fight?.league)g.consume(p,item)
  if(cmd==='recipient'&&!b.disabled){
   if(tut)tut.usedBag=true
   const m=p.team.find(x=>x.uid===+key)
   if(item==='nature-mint'){pop.mode='nature';pop.target=m;return draw()}
   if(item==='omni-tm'){teachUi={source:'omni-tm',uid:m.uid,slot:0,moveId:null,filter:'all'};pop=item=null;return draw()}
   if(item==='ability-patch'){abilityUi={source:'patch',uid:m.uid,abilityId:m.abilityId};pop=item=null;return draw()}
   if(g.round||p?.fight){if(g.usable(p,m,item)){finalChoice({kind:'item',id:item,m});if(tut)tut.waiting=false}}
   else{g.order(p,pop.mode==='useAll'?'useItem':pop.mode,m,item,pop.mode==='useAll'?(p.bag[item]||1):1);if(tut&&pop.mode!=='give')tut.waiting=false}
  }
  pop=item=null;return draw()
 }
 if(b?.disabled||b?.getAttribute?.('aria-disabled')==='true'){
  const [da,did]=(b.dataset?.a||'').split(':')
  if(da==='move'&&p&&!p.out&&p.bound>g.time&&!p.region.closed){showStatusBlock('trap','구속 상태이므로 '+secs(p.bound)+' 동안 이동할 수 없다!');return}
  if(da==='switch'&&(g.round?!g.canLeave(p?.team[0],p):p?.fight?.league&&p?.team[0]?.status?.trap)){showStatusBlock('trap',hudName(p.team[0].spec)+'은(는) 구속 상태이므로 교체할 수 없다!',p.team[0].uid);return}
  if(da==='throw'&&sel?.status?.trap){showStatusBlock('trap',hudName(sel.spec)+'은(는) 구속 상태이므로 교체할 수 없다!',sel.uid);return}
  if(da==='place'&&p?.team[+did]?.status?.trap){showStatusBlock('trap',hudName(p.team[+did].spec)+'은(는) 구속 상태이므로 교체할 수 없다!',p.team[+did].uid);return}
  audio('error');return
 }
 if(!b)return
 const [a,id]=b.dataset.a.split(':')
 const movieAllowed=['dex','itemsDex','pause','watch','home','room-leave','tut-skip','tut-min','map-zoom','map-zoom-close'].includes(a)
 if((movie||p&&g.inPresentation(p))&&!movieAllowed)return
 if(p?.fight?.pendingCapture&&!['pause','home'].includes(a))return
 audio(['dex','itemsDex','shop','start','room-create','room-join','item'].includes(a)?'menu':'selectConfirm')
 if(a==='dex'||a==='itemsDex')return openBook(a)
 if(a==='credits')return openCredits()
 if(a==='lan-help')return SOLO_ONLY?null:openLanHelp(id||'')
 if(SOLO_ONLY&&a.startsWith('room-'))return
 if(a==='copy-code')return copyText(room?.code||'','code')
 if(a==='copy-lan'){const text=id==='origin'?(room?.origin||'').replace(/^https?:\/\//,''):(hostAddresses[+id]||'');return copyText(text,'lan:'+id)}
 if(a==='tut-min'&&tut){tutMin=!tutMin;return draw()}
 if(a==='map-zoom'){mapZoomOpen=!mapZoomOpen;return draw()}
 if(a==='map-zoom-close'){mapZoomOpen=false;return draw()}
 if(a==='tut-continue'&&tut){if(tut.step<TUTORIAL_SCENARIO.length-1){tut.step++;prepareTutorialStep()}return draw()}
 if(a==='tut-search'&&tut){g.action(p,'search');tut.waiting=false;return draw()}
 if(a==='tut-legend'&&tut){if(tut.legMon&&!p.fight){tut.legEncountered=true;g.encounter(p,null,tut.legMon);tut.waiting=true}return draw()}
 if(a==='tut-skip'&&tut){g.tutorialScripted=false;g.tutorialSearchHook=null;if(p.fight?.wild)p.fight.wild.tutorialMinHp=0;tut=null;return draw()}
 if(a==='tut-finish-play'&&tut){level='youngster';reset();landing='forest';return lobby()}
 if(p?.regionEvent&&!movie){
  if(a==='revent-pick'){g.resolveRegionEvent(p,{kind:'pick',uid:+id});return draw()}
  if(a==='revent-xp'){g.resolveRegionEvent(p,{kind:'xp'});return draw()}
  if(a==='revent-accept'&&p.regionEvent){
   if(p.regionEvent.kind==='nurseJoy'){
    const elig=p.team.filter(m=>!m.hp||m.hp<m.max||Object.keys(m.status).length)
    if(elig.length===1){g.resolveRegionEvent(p,{kind:'pick',uid:elig[0].uid});return draw()}
    p.regionEvent.accepted=true
    return draw()
   }
   p.regionEvent.accepted=true
   if(p.regionEvent.kind==='moveTutor'){
    const elig=p.team.filter(m=>m.hp&&g.teachableMoves(m).length)
    if(elig.length===1){teachUi={source:'npc',uid:elig[0].uid,slot:0,moveId:null,filter:'all'}}
   }else if(p.regionEvent.kind==='abilityNpc'){
    const elig=p.team.filter(m=>m.hp&&!m.megaForm&&g.availableAbilities(m,false).length>=2)
    if(elig.length===1){abilityUi={source:'npc',uid:elig[0].uid,abilityId:elig[0].abilityId}}
   }
   return draw()
  }
  if(a==='revent-steven-take'){g.resolveRegionEvent(p,{kind:'take'});return draw()}
  if(a==='revent-hex-buy'){g.resolveRegionEvent(p,{kind:'buy'});return draw()}
  if(a==='revent-cheryl-rest'){g.resolveRegionEvent(p,{kind:'rest'});return draw()}
  if(a==='revent-ballguy-take'){g.resolveRegionEvent(p,{kind:'take'});return draw()}
  if(a==='revent-ansha-give'){g.resolveRegionEvent(p,{kind:'give',itemId:id});return draw()}
  if(a==='revent-briney-sail'){g.resolveRegionEvent(p,{kind:'sail',regionId:id});return draw()}
  if(a==='revent-lana-fish'){g.resolveRegionEvent(p,{kind:'fish',itemId:id});return draw()}
  if(a==='revent-caraliss-put'){g.resolveRegionEvent(p,{kind:'put',itemId:id});return draw()}
  if(a==='revent-canari-start'){g.resolveRegionEvent(p,{kind:'start'});return draw()}
  if(a==='revent-canari-answer'){g.resolveRegionEvent(p,{kind:'answer',val:id==='true'});return draw()}
  if(a==='revent-cynthia-start'){g.resolveRegionEvent(p,{kind:'start'});return draw()}
  if(a==='revent-erika-scent'){g.resolveRegionEvent(p,{kind:'scent',scent:id});return draw()}
  if(a==='revent-kiawe-dance'){g.resolveRegionEvent(p,{kind:'dance',uid:+id});return draw()}
  if(a==='revent-brycen-challenge'){g.resolveRegionEvent(p,{kind:'challenge'});return draw()}
  if(a==='revent-janine-buy'){g.resolveRegionEvent(p,{kind:'buy'});return draw()}
  if(a==='revent-n-offer'){nOfferId=id;return draw()}
  if(a==='revent-n-give'){nGiveUid=+id;return draw()}
  if(a==='revent-n-trade'&&nOfferId&&nGiveUid!=null){g.resolveRegionEvent(p,{kind:'trade',offerId:nOfferId,giveUid:nGiveUid});nOfferId=null;nGiveUid=null;return draw()}
  if(a==='revent-n-refuse'){g.resolveRegionEvent(p,{kind:'refuse'});nOfferId=null;nGiveUid=null;return draw()}
  if(a==='revent-elm-take'){g.resolveRegionEvent(p,{kind:'take'});return draw()}
  if(a==='revent-tutor-pick'){teachUi={source:'npc',uid:+id,slot:0,moveId:null,filter:'all'};return draw()}
  if(a==='revent-ab-pick'){const tm=p.team.find(x=>x.uid===+id);if(tm&&!tm.megaForm)abilityUi={source:'npc',uid:tm.uid,abilityId:tm.abilityId};return draw()}
  if(a==='revent-challenge'){g.resolveRegionEvent(p,{kind:'challenge'});return draw()}
  if(a==='revent-adopt'){g.resolveRegionEvent(p,{kind:'adopt',uid:+id});return draw()}
  if(a==='revent-skip'){g.resolveRegionEvent(p,{kind:'skip'});return draw()}
  if(a==='revent-cancel'){g.resolveRegionEvent(p,{kind:'cancel'});return draw()}
  if(a==='revent-cap-pick'){captureSwapUid=+id;return draw()}
  if(a==='revent-cap-confirm'&&captureSwapUid!=null){g.resolveRegionEvent(p,{kind:'capture-swap',uid:captureSwapUid});captureSwapUid=null;return draw()}
  if(a==='revent-cap-release'){g.resolveRegionEvent(p,{kind:'capture-release'});captureSwapUid=null;return draw()}
  return
 }
 if(a==='bag-mode'){setBagMode(bagMode===id?'bag':id);if(tut&&bagMode!=='bag')tut.usedBag=true;return draw()}
 if(a==='shop'){setBagMode(bagMode==='buy'?'bag':'buy');if(tut&&shop)tut.usedBag=true;return draw()}
 if(a==='sell-add'){
  const have=p?.bag[id]||0
  if(!(p.busy&&p.busy.kind!=='search')&&have>0&&it(id)?.category!=='badge')sellCart[id]=Math.min(have,(sellCart[id]||0)+1)
  return draw()
 }
 if(a==='sell-confirm'){
  if(!(p.busy&&p.busy.kind!=='search')){
   for(const [sid,qty] of Object.entries(sellCart)){
    const n=Math.min(qty||0,p.bag[sid]||0)
    for(let k=0;k<n;k++)g.trade(p,sid,false)
   }
   if(tut)tut.usedBag=true
   setBagMode('bag')
  }
  return draw()
 }
 if(a==='sell-treasures'){if(tut)tut.usedBag=true;g.sellTreasures(p);return draw()}
 if(a==='buy'||a==='sell'){if(tut&&a==='buy')tut.boughtCount=(tut.boughtCount||0)+1;g.trade(p,id,a==='buy');return draw()}
 if(a==='home')return room?leaveRoom():(IS_REAL_BROWSER?(screenMode='hub',reset()):reset())
 if(a==='result-tab'){resultTab=id||'summary';return draw()}
 if(a==='result-log-filter'){resultLogFilter=id||'all';return draw()}
 if(a==='result-log-order'){resultLogAsc=!resultLogAsc;return draw()}
 if(a==='result-replay-hof'){
  if(IS_REAL_BROWSER&&g.hallOfFame&&p){
   const latest=loadMeta().hofRecords?.[0]||makeHofRecord(g,p)
   return openHofCeremony(latest,'machine',0,false)
  }
  hofReplayKey++;return draw()
 }
 if(a==='solo-save'){return saveSoloMatch(false)}
 if(a==='solo-save-exit'){saveSoloMatch(false);paused=false;screenMode='hub';return reset()}
 if(a==='champ-start'){
  if(IS_REAL_BROWSER&&!room)return openChampIntro()
  room?sendPlay('startChampion',[]):g.startChampion(p);return draw()
 }
 if(a==='watch'&&p?.out){
  watchSeat=+id
  movie=null;root.classList?.remove?.('screening');walkKey='';hovered=null;g.scenes.length=0;g.sounds.length=0
  if(room)roomRequest('poll',{watch:watchSeat})
  return draw()
 }
 if(p?.out&&a!=='room-leave'&&!(g.done&&(a==='room-rematch'||a.startsWith('result-'))))return
 if(a==='room-create'||a==='room-join')return roomRequest(a.slice(5),{code:$('#room-code')?.value.trim(),name:nickname,avatar:trainers[avatar],cloud:roomTransport==='cloud',host:$('#room-host')?.value?.trim()??roomHostInput})
 if(a==='room-leave')return leaveRoom()
 if(a==='room-kick')return roomRequest('kick',{seat:+id})
 if(a==='room-rematch')return roomRequest('rematch')
 if(room&&!p&&room.drop&&!room.drop.confirmed){
  if(a==='landing'){roomDropPick=g.zones[+id].id;roomScreen();return roomRequest('landing',{region:roomDropPick,confirm:false})}
  if(a==='room-drop-confirm')return roomRequest('landing',{region:roomDropPick||room.drop.selected||'',confirm:true})
 }
 if(a==='room-prev'||a==='room-next'){if(!room?.drop&&!room?.players?.[room.seat]?.ready){avatar=(avatar+(a==='room-prev'?-1:1)+trainers.length)%trainers.length;syncStarterToAvatar();audio('dial');return roomRequest('profile',{avatar:trainers[avatar]})}}
 if(a==='room-pick'){starter=+id;return roomScreen()}
 if(a==='room-mode'){mode=id;return roomScreen()}
 if(a==='room-level')return roomRequest('level',{level:id})
 if(a==='room-start')return roomRequest('start')
 if(a==='room-ready')return roomRequest('ready',{starter:g.options[starter],category:mode,ready:!room.players[room.seat].ready,name:nickname,avatar:trainers[avatar]})
 if(room&&!p){return}
 if(!p){
 if(a==='prev'||a==='next'){avatar=(avatar+(a==='prev'?-1:1)+trainers.length)%trainers.length;syncStarterToAvatar()}
 if(a==='starter')starter=+id
 if(a==='physical'||a==='special')mode=a
 if(a==='start'){landing='forest';return lobby()}
 if(a==='landing'){landing=g.zones[+id].id;return lobby()}
 if(a==='landing-cancel'){landing=null;return lobby()}
 if(a!=='deploy'&&a!=='practice')return lobby()
 g.start(nickname.trim()||'지우',trainers[avatar],g.options[starter],mode,level,landing||'forest');g.localCapturePresentation=!room;landing=null;p=g.me
 tut=a==='deploy'&&level==='tutorial'?{step:0,waiting:true,complete:false}:null
 if(tut)prepareTutorialStep();else if(a==='practice')practice();else if(IS_REAL_BROWSER&&g.faction)openFactionIntro(g.faction);else g.action(p,'search')
 return draw()
 }
 if(a==='pause'){paused=!paused;syncMusic();return draw()}
 if(a==='speed'&&!p.fight&&!g.round)speed=({1:3,3:6,6:1})[speed]
 if(paused||(g.done&&!p?.fight?.league))return draw()
 if(a==='pick'){
  sel=p.team.find(m=>m.uid===+id)||sel
  if(!p.fight&&!g.round&&(!p.busy||p.busy.kind==='search')&&sel?.hp){
   const box=logicalBox(b.getBoundingClientRect())
   const above=box.bottom+4>gameHeight()-160
   place={uid:sel.uid,right:Math.max(8,gameWidth()-box.right),top:above?Math.max(8,box.top-124):box.bottom+4}
  }
 }
 if(a==='enemy')target=g.players[+id]
 if(a==='move'){g.order(p,'move',g.zones[+id]);mapZoomOpen=false;if(tut)tut.waiting=false}
 if(a==='stealth')g.order(p,'stealth')
 if(a==='rest')g.setRest(p)
 if(a==='resume')g.resume(p)
 if(a==='emerge')g.emerge(p)
 if(a==='qball'&&p.fight?.wild&&!p.fight.wild.noCapture)requestBall(id)
 if(a==='item'){
 if(g.isStaminaDrink(id)){if(g.drinkAvailable(p,id))g.order(p,'useItem',p.team[0],id);pop=item=null;return draw()}
 item=id
 if(!p.fight||it(id).category!=='ball'){
  const box=logicalBox(b.getBoundingClientRect())
  const right=Math.min(gameWidth()-210,gameWidth()-box.left+6)
  const top=Math.max(4,Math.min(gameHeight()-280,box.top))
  pop={right,top}
 }
 if(p.fight?.wild&&it(id).category==='ball')requestBall(id)
 }
 if(a==='raid-attack'){g.attackRaid(p);return draw()}
 if(a==='gym-challenge'){g.challengeGym(p);if(tut)tut.waiting=false;return draw()}
 if(a==='elite-challenge'){g.challengeElite(p);return draw()}
 if(a==='surrender'&&p.fight?.league){room?sendPlay('chooseLeague',[{kind:'surrender'}]):g.chooseLeague(p,{kind:'surrender'});return draw()}
 if(a==='mv'&&(g.round||p?.fight)){
  const slot=id==='struggle'?'struggle':+id
  if(g.round&&target){finalChoice({kind:'attack',target,slot});if(tut)tut.waiting=false}
  else if(p?.fight?.league){finalChoice({kind:'attack',slot});if(tut)tut.waiting=false}
  else if(p?.fight){g.choose(p,{kind:'attack',slot});if(tut)tut.waiting=false}
 }
 if(a==='confirm'){g.choose(p,{kind:'attack'});if(tut)tut.waiting=false}
 if(a==='flee')g.choose(p,{kind:'flee'})
 if(g.round||p?.fight){
 if(a==='attack'&&(target||p?.fight?.league)){finalChoice({kind:a,target});if(tut)tut.waiting=false}
 if(a==='switch'){finalChoice({kind:a,m:sel});if(tut)tut.waiting=false}
 if(a==='use'&&g.usable(p,sel,item)){finalChoice({kind:'item',id:item,m:sel});if(tut)tut.waiting=false}
 }else if(!p.fight&&(!p.busy||p.busy.kind==='search')){
 if(a==='remove')g.equip(p,sel,null,true)
 if(a==='use')g.action(p,'useItem',sel,item)
 if(a==='drop'&&item)g.consume(p,item)
 }
 draw()
}
setInterval(()=>{
 if(movie){if(!paused)advanceMovie();return}
 if(!p||paused||(g.done&&!g.championActive)||book||room)return
 if(factionIntro&&!room)return
 if(tut&&tut.waiting)return
 if(g.done&&g.championActive){
  speed=1
  const f=p.fight,seq=f?.sequence
  g.tick()
  const left=(p.fight?.deadline||0)-g.time
  if(p.fight&&!p.choice&&left>0&&left<=3000&&left%1000===0)audio('turnCountdown')
  if(!g.scenes.length)g.sounds.splice(0).forEach(audio)
  draw()
  return
 }
 const stepTicks=tut?(p.busy&&!p.fight?2:1):speed
 for(let i=0;i<stepTicks;i++){
 const f=p.fight,seq=f?.sequence,r=g.round
 g.tick()
 const left=(p.fight?.deadline||g.round&&g.deadline)-g.time
 if((p.fight||g.round)&&!p.choice&&left>0&&left<=3000&&left%1000===0)audio('turnCountdown')
 if(g.scenes.length||g.done||f!==p.fight||seq!==f?.sequence||r!==g.round){speed=1;break}
 }
 if(!room&&!tut&&!g.done&&!p.out){
  const curReg=p.region?.id||'',curFight=!!p.fight
  if((curReg!==lastAutoRegion||(lastAutoFight&&!curFight))&&Date.now()-lastAutoSaveAt>=8000)saveSoloMatch(true)
  lastAutoRegion=curReg;lastAutoFight=curFight
 }
 if(!g.scenes.length)g.sounds.splice(0).forEach(audio)
 const sideTick=Math.floor(Date.now()/5000)
 if(sideTick!==lastSidePageTick){lastSidePageTick=sideTick}
 footsteps()
 draw()
},100)
window.addEventListener?.('keydown',e=>{
 if(hofCeremony){
  if(e.key==='Enter'||e.key===' '){
   e.preventDefault()
   if(hofCeremony.act!=='finale')advanceHofCeremony()
   else{clearTimeout(hofTimer);const backGal=hofReturnToGallery;hofCeremony=null;renderHofMount();if(backGal)openHofGallery();else if(p)draw()}
  }
  return
 }
 if(factionIntro){
  if(e.key==='Enter'||e.key===' '||e.key==='Escape'){e.preventDefault();closeFactionIntro()}
  return
 }
 if(champCutscene){
  if(champCutscene.phase==='vs'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();launchChampBattle()}
  return
 }
 if(endStinger){
  if(e.key==='Enter'||e.key===' '||e.key==='Escape'){e.preventDefault();clearTimeout(endStingerTimer);endStinger=null;draw()}
  return
 }
 if(!p&&!room&&IS_REAL_BROWSER){
  if(screenMode==='boot'){clearTimeout(bootTimer);bootDone=true;bootLeaving=false;screenMode='title';renderCurrentFrontScreen();return}
  if(screenMode==='title'){audio('selectConfirm');screenMode='hub';if(!mute)music('field/beach',effVol('bgm')*.4);renderCurrentFrontScreen();return}
  if(screenMode==='lore'&&(e.key==='Enter'||e.key===' ')){
   e.preventDefault()
   if(tutLorePage<PROF_LORE_PAGES.length-1){tutLorePage++;audio('selectConfirm');renderProfLore()}
   else{audio('ready');launchRealTutorial()}
   return
  }
 }
 if(e.key==='Escape'){
  if(e.defaultPrevented||document.querySelector('dialog[open]'))return
  if(shiftMode){shiftMode=null;return draw()}
  if(meterPinned||document.querySelector('#meter-tip')?.matches?.(':popover-open')){meterPinned=false;updateMeter(true);return}
  if(soundOpen){soundOpen=false;return p?draw():room?roomScreen():lobby()}
  if(factionOpen){factionOpen=false;return p?draw():null}
  if(muralOpen){muralOpen=false;return p?draw():null}
  if(battleInfoModalOpen){battleInfoModalOpen=false;return p?draw():null}
  if(battleInfoOpen){battleInfoOpen=false;return p?draw():null}
  if(pop){pop=item=null;return p?draw():null}
  if(mapZoomOpen){mapZoomOpen=false;return p?draw():null}
  if(place){place=null;return p?draw():null}
  if(battleBagOpen){battleBagOpen=false;return p?draw():null}
  if(battleMapOpen){battleMapOpen=false;return p?draw():null}
  if(bagMode!=='bag'){setBagMode('bag');return p?draw():null}
  return
 }
 if(e.ctrlKey||e.metaKey||e.altKey||e.target?.matches?.('input,textarea,select'))return
 if(shiftMode||!p||g.done||book||helpDialog)return
 const k=e.key?.toLowerCase()
 if(k==='n'){narrExpanded=!narrExpanded;draw();return}
 if(k==='m'){if(p.fight||g.round){battleMapOpen=!battleMapOpen;if(battleMapOpen)battleBagOpen=false}else mapZoomOpen=!mapZoomOpen;draw();return}
 if(p.out)return
 if(k==='b'){if(p.fight||g.round){battleBagOpen=!battleBagOpen;if(battleBagOpen)battleMapOpen=false;draw();return}}
 if(k==='p'&&!room){paused=!paused;syncMusic();draw();return}
 if(movie||paused||p.regionEvent||(tut&&!tut.complete))return
 if(k==='s'&&!p.fight&&!g.round){setBagMode(bagMode==='buy'?'bag':'buy');draw();return}
 if(k==='h'&&!p.fight&&!g.round&&(!p.busy||p.busy.kind==='search')){g.order(p,'stealth');draw();return}
 if(['1','2','3'].includes(e.key)){
  const m=p.team[+e.key-1]
  if(m){sel=m;audio('selectConfirm');draw()}
  return
 }
 if(e.key===' '||e.key==='Enter'){
  const primary=root.querySelector?.('#action [data-a^="mv:"]:not(:disabled), #action [data-a="confirm"]:not(:disabled), #action [data-a="attack"]:not(:disabled)')
  if(primary){e.preventDefault();primary.click?.()}
 }
})
root.oncontextmenu=e=>{
 if(!p||p.out||movie||paused||bagMode!=='sell')return
 const tile=e.target.closest?.('[data-sell-id]')
 const id=tile?.dataset?.sellId
 if(id&&sellCart[id]){
  e.preventDefault?.()
  delete sellCart[id]
  audio('selectConfirm')
  draw()
 }
}
if(!IS_REAL_BROWSER){
 reset()
}else{
 window.addEventListener('resize',()=>{if(tut&&!tut.complete)updateTutScale()})
 const qs=new URLSearchParams(location.search||''),sc=qs.get('screen'),hofDemo=qs.get('hofDemo')==='1'
 const savedSession=SOLO_ONLY?null:loadSession()
 if(savedSession?.code&&savedSession?.token){
  reset()
 }else if(sc){
  g=new Match(d);syncStarterToAvatar()
  if(hofDemo){
   const meta=loadMeta()
   if(!meta.hofRecords.length){meta.hofRecords=[DEMO_HOF_RECORD];saveMeta(meta)}
   if(!loadSoloSave()){
    const demoG=new Match(d,777);demoG.start('골드','ethan',demoG.options[0],'physical','hard','forest');demoG.time=684000;demoG.me.coins=420;demoG.me.badgeType='fire'
    try{globalThis.localStorage?.setItem?.(SOLO_SAVE_KEY,JSON.stringify({version:1,savedAt:'2026-12-25 10:42',summary:{name:'골드',avatar:'ethan',level:'hard',regionName:'깊은 숲',timeMs:684000,aliveCount:5,coins:420,badgeType:'fire',team:DEMO_HOF_RECORD.team.map(m=>({id:m.id,level:m.level,icon:'sprites/gen5/'+m.id+'.png'}))},payload:encodeSoloSave(demoG)}))}catch{}
   }
   titleRoster=null
  }
  if(sc==='boot'){screenMode='boot';bootProgress=75;bootLeaving=false;renderBootScreen()}
  else if(sc==='title'){screenMode='title';renderTitleScreen()}
  else if(sc==='hub'){screenMode='hub';renderHubScreen()}
  else if(sc==='setup'){screenMode='setup';setupStep=+(qs.get('step')||2);landing='forest';lobby()}
  else if(sc==='lore'){startNewTutorialFlow();tutLorePage=1;renderProfLore()}
  else if(sc==='tutorial'){launchRealTutorial();tut.step=9;prepareTutorialStep();draw()}
  else if(sc==='champ-intro'||sc==='champ-vs'){g.start('골드','ethan',g.options[4],'physical','hard','forest');p=g.me;g.done=true;g.winner=p;endStingerShown=true;openChampIntro({id:'cynthia',nameKo:'챔피언 난천',avatar:'cynthia',gen:4});if(sc==='champ-vs'){champCutscene.phase='vs';clearTimeout(champVsTimer);draw()}}
  else if(sc==='stinger-win'||sc==='stinger-lose'){g.start('골드','ethan',g.options[4],'physical','hard','forest');p=g.me;g.done=true;g.winner=sc==='stinger-win'?p:g.players[1];if(sc==='stinger-lose'){p.out=true;p.outAt=868000;p.outCause='PvP 패배'}endStingerShown=true;endStinger={kind:sc==='stinger-win'?'victory':'defeat'};draw()}
  else if(sc==='hof-1'||sc==='hof-2'||sc==='hof-3'){screenMode='hub';renderHubScreen();openHofCeremony(DEMO_HOF_RECORD,sc==='hof-1'?'machine':sc==='hof-2'?'spotlight':'finale',sc==='hof-2'?1:0,false);clearTimeout(hofTimer)}
  else if(sc==='hof-gallery'){screenMode='hub';renderHubScreen();openHofGallery()}
  else if(sc==='faction-intro'){const fid=qs.get('faction')||'rocket';g.start('골드','ethan',g.options[4],'physical','hard','forest',null,fid);p=g.me;openFactionIntro(g.faction,0);draw()}
  else if(sc==='faction-transition'){const fid=qs.get('faction')||'rocket';g.start('골드','ethan',g.options[4],'physical','hard','forest',null,fid);p=g.me;const meta=FACTION_INTRO_DATA[fid]||FACTION_INTRO_DATA.rocket;factionShutter={phase:'close',accent:meta.accent,zone:p.region?.nameKo||'깊은 숲'};draw();renderFactionShutter()}
  else if(sc==='mural'){const tiles=Math.max(0,Math.min(9,+(qs.get('tiles')??4)));const showPop=qs.get('pop')!=='0';g.start('골드','ethan',g.options[4],'physical','hard','ruins');p=g.me;g.time=140000;const m=g.ensureRuinsMural();if(m){m.manualTiles=Math.max(0,tiles-m.autoTiles);g.syncRuinsMural();if(tiles>=9){m.revealedCount=9;m.revealed=m.tileOrder.slice(0,9);g.time=m.fullAtMs;m.autoTiles=9}}p.region=g.zone.get('ruins');p.regionEvent={kind:'cynthia',regionId:'ruins',deadline:g.time+15000,restoring:false,progress:0,elapsed:0,npcName:'난천',npcSprite:'sprites/trainers/cynthia.png',title:'고대 유적의 난천',quote:`“이 벽화, 곧 섬에 나타날 전설의 포켓몬을 새겨 둔 것 같아. 지금 ${m?.revealedCount??tiles}/9조각이 드러났어… 잠시만 함께 복원해 볼래?”`,text:'고대 벽화 복원 돕기(3초, 중간 취소 가능). 완료 시 공유 벽화 +1칸 + 개인 보상(탐색 XP 2배·60P, 9/9 완성 시 +120P 및 등장지 선행 확인).'};muralOpen=showPop;factionIntroShownForMatch=g;draw()}
  else if(sc==='hud-a'||sc==='hud-a-battle'||sc==='hud-c'||sc==='hud-c-bag'||sc==='hud-settings'||sc==='lake-explore'||sc==='lake-battle'){
   battleMapOpen=false;battleBagOpen=false;battleInfoModalOpen=false;soundOpen=sc==='hud-settings'
   g.start('골드','ethan',g.options[4],'physical','hard',sc==='hud-a-battle'?'ruins':'forest')
   p=g.me;g.time=258000;g.stage=2;p.coins=420;p.badgeType='fire'
   p.team=[
    Object.assign(g.create('typhlosion',46,{moves:['eruption','focus-blast']}),{held:'leftovers'}),
    Object.assign(g.create('lucario',44,{moves:['aura-sphere','bullet-punch']}),{held:'focus-sash'}),
    Object.assign(g.create('gyarados',43,{moves:['waterfall','dragon-dance']}),{held:'sitrus-berry'}),
    g.create('gardevoir',42,{moves:['moonblast','psychic']}),
    g.create('jolteon',41,{moves:['thunderbolt','volt-switch']})
   ]
   p.bag={'poke-ball':5,'great-ball':3,'ultra-ball':2,'super-potion':4,'hyper-potion':2,'sitrus-berry':3,'leftovers':1,'focus-sash':1,'badge-fire':1}
   p.donutBuff={kind:'swift',nameKo:'신속 도넛',desc:'이동·탐색 속도 +25%',endsAt:g.time+214000}
   const m=g.ensureRuinsMural();if(m){m.manualTiles=Math.max(0,5-m.autoTiles);g.syncRuinsMural()}
   if(sc==='hud-a-battle'||sc==='lake-battle'){
    p.region=g.zone.get('ruins')
    p.region.weather='sun';p.region.weatherOverride={endsAt:g.time+64000}
    p.region.field='grassy';p.region.fieldOverride={endsAt:g.time+52000}
    const chTeam=[g.create('garchomp',52,{moves:['earthquake','dragon-claw']}),g.create('spiritomb',50,{moves:['shadow-ball','dark-pulse']})]
    chTeam[0].boosts={atk:2,spe:1}
    p.team[0].boosts={spa:1}
    chTeam[0].hp=Math.round(chTeam[0].max*.58)
    p.fight={league:{nameKo:'챔피언 난천',avatar:'cynthia',role:'champion',team:chTeam},players:[p],wild:null,deadline:g.time+8000,phase:'turn',sequence:1,start:g.time,sides:{}}
    p.message={text:'난천의 한카리아스가 지진을 준비하는 듯하다! 블레이범, 어떻게 할까?',until:g.time+9000}
   }else{
    p.region=g.zone.get('forest')
    p.message={text:'깊은 숲 안개 너머에서 야생의 기운이 느껴진다! 주변을 탐색해 보자.',until:g.time+9000}
   }
   g.tick=()=>{};factionIntroShownForMatch=g;draw()
  }
  else startBootFlow()
 }else{
  g=new Match(d);syncStarterToAvatar()
  startBootFlow()
 }
}
const savedSession=SOLO_ONLY?null:loadSession()
if(savedSession?.code&&savedSession?.token){
 room={code:savedSession.code,token:savedSession.token,origin:savedSession.origin,cloud:!!savedSession.cloud,seat:savedSession.seat??0,seq:0,players:[]}
 roomRequest('poll')
}
if(!SOLO_ONLY)window.addEventListener?.('beforeunload',e=>{if(cloudTransport.isHosting()){e.preventDefault();e.returnValue=''}})



function practice(){
 g.time=g.g.zone.schedule.at(-1)[0]-100
 g.stage=g.g.zone.schedule.length
 const z=p.region
 g.players.length=4
 g.safe=[z]
 for(const u of g.zones)u.closed=u!==z
 for(const u of g.players){
  u.region=z
  u.team[0].level=36
  g.refresh(u.team[0])
  u.team[0].hp=u.team[0].max
  for(let n=0;n<2;n++){const edge=g.evolutions(u,u.team[0])[0];if(edge)g.evolve(u,u.team[0],edge)}
  for(let j=1;j<=5;j++)u.team.push(g.create(['raichu','lapras','scizor','gengar','flygon','arcanine','lucario','vaporeon'][(u.i+j)%8],36))
  u.bag={'super-potion':2}
 }
 g.log=[];g.sounds=[]
 g.tick()
 g.note('결전 연습 · 교체 → 도구 → 공격')
}
function describe(k){
 if(k.description)return k.description
 if(k.effect.kind==='boostStats')return '지정 능력치 '+k.effect.stats.map(k=>({A:'공격',B:'방어',C:'특공',D:'특방',S:'스피드'})[k]).join('/')+' ×'+k.effect.multiplier
 const e=k.effect,t=d.typesById.get(e.type)?.nameKo||'',cures=(e.cures||e.clear||[]).map(s=>statusNames[s]||'주요 상태').join(' · ')
 return ({
 restoreStamina:'스태미너 +'+e.amount,capture:'야생전에서 사용',gainExperience:'경험치 +'+e.amount,evolve:'조건 충족 시 진화',componentDamage:t+' 공격 ×'+e.multiplier,
 changeNatureModifiers:'성격 보정 변경',heal:'HP +'+(e.hp||e.hpRatio*100+'%')+' '+cures,
 clearStatus:cures+' 치료',boostStats:'조건 충족 시 '+e.stats?.join('/')+' ×'+e.multiplier,
 damageAndRecoil:'피해 ×1.3 · 반동 10%',physicalRetaliation:'물리 피격 시 반격',prevent:'특정 효과 방지',
 surviveAtOne:'체력이 가득 찼을 때 HP 1로 생존',autoHeal:'자동 회복 '+(e.hp||e.hpRatio*100+'%'),
 airborne:'땅 무효 · 피격 시 파손',autoCure:cures+' 자동 치료',resistComponent:t+' 피해 ×0.5',
 fly:'원하는 안전 지역으로 공중날기',sellOnly:'상점 판매 전용 (+'+k.sell+' P)',
 typeBadge:(d.typesById.get(e.type)?.nameKo||'')+' 타입 공격 위력 +'+e.powerBonus+' (1인 1배지 · 판매/폐기 불가 · 가방 1칸 점유)',
 megaEvolve:(d.pokemonById.get(e.baseId)?.nameKo||'')+' 메가진화 ('+(d.megasById?.get(e.megaId)?.types.map(tid=>d.typesById.get(tid)?.nameKo).join('/')||'')+')'
 })[e.kind]||'지니는 도구'
}



function narrationBarHtml(caption='',view=p,clock=''){
 const rawLogs=(view?.log?.length?view.log:g?.log)||[]
 const recent=[...rawLogs].slice(0,30).reverse()
 const items=[]
 for(let i=0;i<recent.length;i++){
  const txt=recent[i]?.text||''
  if(!txt)continue
  items.push({text:txt,live:i===recent.length-1&&!caption})
 }
 if(caption&&items[items.length-1]?.text!==caption){
  items.push({text:caption,live:true})
 }else if(caption&&items.length){
  items[items.length-1].live=true
 }
 const rows=items.map(it=>`<div class="narr-line${it.live?' is-live':''}">${highlightNarr(it.text)}</div>`).join('')||`<div class="narr-line is-live">${highlightNarr('어디를 조사해 볼까?')}</div>`
 const clockHtml=clock?`<span class="narr-clock">${esc(clock)}</span>`:''
 return `<div class="narrate-dock${narrExpanded?' expanded':''}"><div class="narrate-list">${rows}</div>${clockHtml}${btn('narr-toggle',narrExpanded?'▼':'▲',narrExpanded,false,'narr-toggle')}</div>`
}
function stageView(z,f,q,r,a,opponents,view=p){
 const moving=a&&['move','search','track'].includes(a.kind)
 const rawMsg=view?.message?.until>g.time?view.message.text:(g.message?.until>g.time?g.message.text:'')
 if(opponents){
 const oppParty=f?.villain||f?.league
 const useFinal=r||!!f?.league
 const lead=useFinal?view.team[0]:g.activeMon(view)||view.team[0]
 const near=backMon(lead)
 const dots=oppParty?'<div class="opp-roster">'+oppParty.team.map(x=>'<i class="'+(x.hp?'on':'off')+'">●</i>').join('')+'</div>':''
 const cap=view.choice&&!useFinal?'상대가 선택하고 있다…':(rawMsg&&!rawMsg.endsWith('조우!')?rawMsg:oppParty?oppParty.nameKo+'과(와) 대결 중!':f?.wild?.sycamore?'플라타느 박사의 '+hudName(f.wild.spec)+'과(와) 대결 중!':hudName(lead.spec)+', 어떻게 할까?')
 const manyFoes=!!r&&g.alive.length-1>=4
 const battle=r?g.finalBattle:f
 const allySide=battle?.sides?.['p:'+view.i]
 const foeSide=battle?.sides?.[q?'p:'+q.i:'foe']
 const allySideHtml=battleInfoOpen?sideColHtml(allySide,'is-ally'):''
 const foeSideHtml=battleInfoOpen&&!manyFoes?sideColHtml(foeSide,'is-foe'):''
 const allyRanksHtml=rankChipsHtml(lead,'ally-ranks')
 const allyLive=Math.max(0,Math.min(1,lead.hp/Math.max(1,lead.max)))
 const allySt=lead.hp?Object.keys(lead.status||{}).filter(k=>statusColors[k]).map(k=>`<span class="st-pill st-pill-${k}">${statusNames[k]}</span>`).join(''):''
 const allyFl=dotFlashes.get(lead.uid),allyDot=allyFl&&allyFl.until>Date.now()&&allyFl.dmg>0?`<span class="dot-dmg st-pill-${allyFl.status}">−${allyFl.dmg}</span>`:''
 const allyPlateHtml=!r?`<div class="ally-hp-plate"><div class="ahp-head"><b>${esc(hudName(lead.spec,!!lead.megaForm))}${genderMark(lead)}</b>${types({types:g.activeTypes(lead)})}<small>Lv.${lead.level}</small></div><div class="ahp-bar"><span>HP</span><div class="hp"><div style="width:${allyLive*100}%;background:${allyLive>.5?'#36c99a':allyLive>.2?'#ffbb40':'#f66'}"></div></div><small>${lead.hp}/${lead.max}</small></div>${allySt||allyDot?`<div class="ahp-st">${allySt}${allyDot}</div>`:''}</div>`:''
 const bClock=!g.inPresentation(view)&&!(r&&g.time<g.finalOpens&&!f)?secs(f?.deadline??g.deadline):''
 const vCls=['versus',r?'showdown':'',allySideHtml?'has-ally-side':allyRanksHtml?'has-ally-ranks':'',foeSideHtml?'has-foe-side':''].filter(Boolean).join(' ')
 return `<div class="${vCls}">${q?img('sprites/trainers/'+q.avatar+'.png','rival'):oppParty?img('sprites/trainers/'+oppParty.avatar+'.png','rival'):f?.wild?.sycamore?img('sprites/trainers/sycamore.png','rival'):''}${allySideHtml}${allyRanksHtml}${near}<div class="enemies${manyFoes?' many-foes':''}">${opponents}${dots}</div>${allyPlateHtml}${foeSideHtml}</div>${narrationBarHtml(cap,view,bClock)}`
 }
 let words={stealth:'숨을 죽이고 기척을 감추고 있다…',search:z.nameKo+' 주변을 살피고 있다…',move:a?.target?.nameKo+' 방향으로 이동하고 있다…',track:'남겨진 흔적을 따라가고 있다…',fieldSkill:a?.skillId?d.fieldSkillsById.get(a.skillId)?.nameKo+' 사용 중…':'',useItem:a?.item?it(a.item).nameKo+' 사용 중…':''}
 const npc=view?.regionEvent?regionNpcMeta(view.regionEvent):null
 const muralPreview=view?.regionEvent?.kind==='cynthia'&&g.ruinsMural?`<div class="npc-mural-preview">${ruinsMuralGridHtml(g.ruinsMural,true)}<small>공유 벽화 ${g.ruinsMural.revealedCount}/9</small></div>`:''
 const npcHtml=npc?`<div class="stage-npc-encounter${npc.companion?' has-companion':''}${muralPreview?' has-mural':''}">${muralPreview}${img(npc.sprite,'stage-npc-sprite')}${npc.companion?img(npc.companion,'stage-npc-companion'+(npc.companionSize?' comp-'+npc.companionSize:''),npc.companionFallback):''}</div>`:''
 const caption=z.closed?(view!==p?view.name+' · 금지구역!':'위험하다! 지금 바로 금지 구역을 벗어나자!'):npc?.quote?`${npc.speaker}: ${npc.quote}`:rawMsg||words[a?.kind]||'어디를 조사해 볼까?'
 return `<div class="land ${moving?'walking':''}" data-start="${moving?a.start:''}" style="--duration:${a?a.end-a.start:3000}ms;background-image:url(${z.battleBackground})"></div><div class="traveller ${moving?'stride':''}">${backMon(view.team.find(m=>m.hp)||view.team[0])}</div>${npcHtml}${narrationBarHtml(caption,view)}`
}
function spriteToasts(){
 const toasts=g.scenes.filter(c=>c.kind==='legend'||c.kind==='eliminated')
 if(!toasts.length)return
 g.scenes=g.scenes.filter(c=>c.kind!=='legend'&&c.kind!=='eliminated')
 for(const c of toasts){
  if(c.kind==='eliminated'){
   pushGlobalToast('<div class="legend-alert elimination toast-card" role="alert"><div class="elimination-portrait">'+img('sprites/trainers/'+c.avatar+'.png')+'</div><strong>'+esc(c.name)+'의 눈앞이 캄캄해졌다!</strong></div>',2000)
  }else if(c.kind==='legend'){
   pushGlobalToast(`<div class="legend-alert toast-card" role="alert"><strong>${c.result?'특수 개체 '+c.result+'!':c.forecast?'특수 개체 출현 예고':'특수 개체 출현!'}</strong><span>${esc(c.region.nameKo)} · ${c.forecast?'30초 후':esc(hudName(c.species))+(c.result==='퇴장'?'이(가) 떠났다.':'')}</span></div>`,2200)
   g.sounds=g.sounds.filter(s=>s!=='legend');audio('legend')
  }
 }
}
function footsteps(){
 const v=viewedPlayer()
 let a=v?.busy
 if(!a||!['move','track','search'].includes(a.kind))return
 let key=a.start+'-'+Math.floor((g.time-a.start)/400)
 if(key===walkKey)return
 walkKey=key
 const sv=effVol('step')
 if(sv>0&&typeof Audio!=='undefined'){let sound=new Audio(stepFile(g.zones.indexOf(v.region),stepIndex++));sound.volume=.9*sv;sound.play().catch(()=>{})}
}
function spriteDot(){
 const dots=g.scenes.filter(c=>c.kind==='dot')
 if(!dots.length)return
 g.scenes=g.scenes.filter(c=>c.kind!=='dot')
 const viewId=viewedPlayer()?.i,nowMs=Date.now(),played=new Set()
 let changed=false
 for(const c of dots){
  if(c.audience&&!c.audience.includes(viewId))continue
  dotFlashes.set(c.uid,{status:c.status,dmg:c.dmg,until:nowMs+750})
  changed=true
  if(!played.has(c.status)){played.add(c.status);audio('status_'+c.status)}
  if(c.fainted&&c.spec)playCry(c.spec,{faint:true})
 }
 if(changed){
  clearTimeout(dotFlashTimer)
  dotFlashTimer=setTimeout(()=>{if(p&&!movie)draw()},800)
 }
}
function spriteLoot(){
 const loot=g.scenes.filter(c=>c.kind==='loot')
 if(!loot.length||!$('#bag'))return
 g.scenes=g.scenes.filter(c=>c.kind!=='loot')
 g.sounds=g.sounds.filter(key=>key!=='loot')
 for(const c of loot){
  audio('loot')
  if(!document.body?.append||!it(c.id)?.icon)continue
  const box=$('#bag').getBoundingClientRect?.()
  if(!box)continue
  const icon=document.createElement('img')
  icon.className='loot-flight';icon.src=it(c.id).icon;icon.alt=''
  const vw=(typeof window!=='undefined'&&window.innerWidth)||gameWidth()
  const vh=(typeof window!=='undefined'&&window.innerHeight)||gameHeight()
  icon.style.setProperty('--bag-x',(box.left+box.width*.5-vw*.5)+'px')
  icon.style.setProperty('--bag-y',(box.top+28-vh*.5)+'px')
  document.body.append(icon)
  setTimeout(()=>icon.remove(),1000)
 }
}
function finishSoloThrow(c){
 if(!c?.soloThrow||room)return false
 const f=p?.fight
 if(f?.id!==c.fightId||f.sequence!==c.sequence||f.wild?.uid!==c.wildUid)return false
 return g.finishCapturePresentation(f,c.token)
}
function paintSoloThrow(v){
 const c=v.c,t=v.elapsed,resultAt=1000+500*c.shakes
 const el=$('#stage')?.querySelector?.('.solo-throw')
 if(!el?.style?.setProperty)return
 const progress=Math.min(1,t/400),drop=Math.max(0,Math.min(1,(t-700)/300))
 const shake=t>=1000&&t<resultAt?8*Math.sin((t-1000)/500*2*Math.PI):0
 const absorb=Math.max(0,Math.min(1,(t-400)/300))
 const result=t>=resultAt
 el.style.setProperty('--ball-x', (24+53*progress)+'%')
 el.style.setProperty('--ball-y',(51-27*progress-16*Math.sin(Math.PI*progress)+18*drop)+'%')
 el.style.setProperty('--ball-shake',shake+'deg')
 el.style.setProperty('--ball-opacity',result&&!c.caught?'0':'1')
 el.style.setProperty('--wild-scale',String(result&&!c.caught?Math.min(1,(t-resultAt)/200):1-absorb))
 el.style.setProperty('--wild-opacity',String(result&&!c.caught?Math.min(1,(t-resultAt)/200):1-absorb))
 el.style.setProperty('--star-progress',String(Math.max(0,Math.min(1,(t-resultAt)/700))))
 el.dataset.result=result?(c.caught?'caught':'free'):'pending'
 if(result){
  const msg=el.querySelector?.('.solo-throw-msg')
  if(msg)msg.textContent=c.caught?'포획 성공!':'볼에서 빠져나왔다!'
 }
}
function startMovie(){
 if(!$('#stage')||!root.querySelector){
  const pending=g.scenes.find(c=>c.soloThrow)
  if(pending){g.scenes=g.scenes.filter(c=>c!==pending);finishSoloThrow(pending)}
  return false
 }
 const blocking=g.scenes.some(c=>['wild','vs','finalIntro'].includes(c.kind))
 if(blocking&&(pop||place)){place=pop=item=null;put('modal','')}
 $('#stage').dataset.weather='normal'
 speed=1
 let queue=g.scenes.splice(0).filter(c=>c.kind!=='heal'||!c.itemName||!c.audience||c.audience.includes(viewedPlayer().i))
 movie={queue,count:queue.filter(x=>x.kind==='hit').length,game:g}
 root.classList.add('screening')
 nextShot()
 return true
}
function paintHeal(uid){
 for(const sprite of root.querySelectorAll?.('[data-mon]')||[])sprite.classList.toggle('healing-mon',uid!=null&&sprite.dataset.mon===String(uid))
}
function nextShot(){
 const c=movie.queue.shift()
 paintHeal(c?.kind==='heal'?c.uid:null)
 if(c&&['hit','vs','sendout','switch','wild','throw','statusBlock','finalIntro','flee'].includes(c.kind)||(c?.kind==='heal'&&c.itemName)||(!c&&!pop&&!place))put('modal','')
 if(!c){
 movie=null;root.classList.remove('screening')
 g.sounds.splice(0).forEach(audio);draw();return
 }
 const duration=cueDuration(c,movie.count)
 Object.assign(movie,{c,duration,elapsed:0,hit:false,faintCry:false,bounced:false,throwResult:false})
 if(c.kind==='callout'){
  const viewId=viewedPlayer()?.i
  if(!c.audience||c.audience.includes(viewId)){
   calloutQueue.push({...c,id:++calloutSeq,until:Date.now()+1300})
   if(calloutQueue.length>4)calloutQueue=calloutQueue.slice(-4)
   audio(c.sfx||(c.category==='item'?'itemTrigger':c.category==='skill'?'fieldSkill':'ability'))
  }
  return nextShot()
 }
 if(c.kind==='cry'){if(c.spec)playCry(c.spec,{delay:180});return nextShot()}
 if(c.kind==='dot'){if(c.fainted&&c.spec)playCry(c.spec,{faint:true});return nextShot()}
 if(c.kind==='loot'){
  g.sounds=g.sounds.filter(sound=>sound!=='loot');audio('loot');return nextShot()
 }
 if(c.kind==='statusBlock'){
  audio('status_'+c.status)
  if(c.fainted&&c.spec)playCry(c.spec,{faint:true,delay:220})
  put('stage',`<div class="cut" style="--ms:${duration}ms">${film(c,viewedPlayer(),esc,it)}</div>`)
  put('action','<div class="hint">상태이상으로 행동이 제한되었습니다</div><div class="row">'+(statusNames[c.status]||'상태이상')+' · 행동 제한</div>')
  return
 }
 if(c.kind==='finalIntro'){
  put('stage','<div class="final-transition"><strong>최후의 결투가 시작된다!</strong></div>');return
 }
 if(c.kind==='heal'){
  if(c.audience?.includes(viewedPlayer().i)||c.itemName)audio('heal')
  if(c.itemName){
   put('stage',`<div class="cut" style="--ms:${duration}ms">${film(c,viewedPlayer(),esc,it)}</div>`)
   put('action','<div class="hint">연출 중</div><div class="row">'+esc(c.itemName)+' 사용</div>')
  }
  return
 }
 if(c.kind==='sendout'){
  audio('throw')
  setTimeout(()=>{if(movie?.c===c)audio('release')},250)
  const sp=c.nearSpec||c.farSpec
  if(sp)playCry(sp,{delay:280})
  put('stage',`<div class="cut" style="--ms:${duration}ms">${film(c,viewedPlayer(),esc,it)}</div>`)
  put('action','<div class="hint">연출 중</div><div class="row">'+(c.farName?esc(c.farName)+' 승부 개시!':'포켓몬 등장!')+'</div>')
  return
 }
 if(c.kind==='switch'){
  audio('throw')
  setTimeout(()=>{if(movie?.c===c)audio('release')},290)
  playCry(c.species,{delay:310})
  put('stage',`<div class="cut" style="--ms:${duration}ms">${film(c,viewedPlayer(),esc,it)}</div>`)
  put('action','<div class="hint">연출 중</div><div class="row">'+esc(c.name)+' · 포켓몬 교체</div>')
  return
 }
 if(c.kind==='eliminated'){
  pushGlobalToast('<div class="legend-alert elimination toast-card" role="alert"><div class="elimination-portrait">'+img('sprites/trainers/'+c.avatar+'.png')+'</div><strong>'+esc(c.name)+'의 눈앞이 캄캄해졌다!</strong></div>',2000)
  put('feedback','<div class="toast-stack">'+globalToasts.map(t=>t.html).join('')+'</div>')
  return nextShot()
 }
 if(c.kind==='legend'){
  pushGlobalToast(`<div class="legend-alert toast-card" role="alert"><strong>${c.result?'특수 개체 '+c.result+'!':c.forecast?'특수 개체 출현 예고':'특수 개체 출현!'}</strong><span>${esc(c.region.nameKo)} · ${c.forecast?'30초 후':esc(hudName(c.species))+(c.result==='퇴장'?'이(가) 떠났다.':'')}</span></div>`,2200)
  g.sounds=g.sounds.filter(sound=>sound!=='legend');audio('legend')
  put('feedback','<div class="toast-stack">'+globalToasts.map(t=>t.html).join('')+'</div>')
  return nextShot()
 }
 if(c.kind==='flee'){
  put('stage',`<div class="cut"><div class="flee-sprite">${art(c.wild.spec)}</div>${narrate(esc(c.owner||hudName(c.wild.spec))+'이(가) 도망쳤다!')}</div>`)
  put('action','<div class="hint action-status"><span>연출 중</span></div><div class="row"><div class="battle-wait-msg">전투에서 이탈 중…</div></div>')
  g.sounds=g.sounds.filter(sound=>sound!=='flee');audio('flee');return
 }
 try{put('stage',`<div class="cut" style="--ms:${duration}ms">${film(c,viewedPlayer(),esc,it)}</div>`)}
 catch(error){if(!c.soloThrow)throw error;finishSoloThrow(c);movie.queue.push(...g.scenes.splice(0));return nextShot()}
 if(c.soloThrow)paintSoloThrow(movie)
 put('action','<div class="hint">연출 중</div><div class="row">'+({hit:'공격 중',vs:'트레이너 조우',wild:'야생 포켓몬 발견',throw:'포획 시도'})[c.kind]+'</div>')
 if(c.kind==='hit')animateMove(c,duration,battleSound,battleAnimSound)
 else if(c.kind==='throw')audio('throw')
 else{
  audio('encounter');g.sounds=g.sounds.filter(k=>k!=='encounter')
  if(c.kind==='wild'&&c.wild?.spec)playCry(c.wild.spec,{delay:120})
  else if(c.kind==='vs'){
   const oppSpec=c.foeSpec||c.foeSpecs?.find(([uid])=>uid!==viewedPlayer()?.i)?.[1]
   if(oppSpec)playCry(oppSpec,{delay:180})
  }
 }
}
function battleSound(name,gain=1,pitch=1){
 const v=effVol('move')
 if(!v||typeof Audio==='undefined')return
 const sound=new Audio('SE/'+name+'.m4a')
 sound.volume=Math.min(1,gain*v)
 sound.playbackRate=pitch
 sound.play().catch(()=>{})
}
function battleAnimSound(file,volume=100,pitch=100){
 const v=effVol('move')
 if(!v||!file||typeof Audio==='undefined')return
 const sound=new Audio(encodeURI('SurvivalIsland-v1/assets/bgm/battle anims SE/'+file))
 sound.volume=Math.min(1,v*(volume/100)*.94)
 sound.playbackRate=Math.max(.5,Math.min(2,(pitch||100)/100))
 sound.play().catch(()=>{})
}
function playCry(spec,{faint=false,delay=0}={}){
 const v=effVol('cry')
 if(!v||!spec?.dex||typeof Audio==='undefined')return
 const src=cryFile(spec)
 if(!src)return
 const runCry=()=>{
  const cur=effVol('cry')
  if(!cur)return
  const sound=new Audio(encodeURI(src))
  sound.volume=Math.min(1,cur*(faint?.85:.9))
  sound.playbackRate=faint?.82:1
  sound.play().catch(()=>{})
 }
 if(delay>0)setTimeout(runCry,delay)
 else runCry()
}
function advanceMovie(sync=false){
 const v=movie,c=v.c
 if(paused&&c.soloThrow)return
 const end=room?c.presentationEnds?.[viewedPlayer().i]:null
 v.elapsed=Math.max(v.elapsed+(sync?0:100),end!=null?v.duration-(end-g.time):0)
 if(c.kind==="throw"&&!v.bounced&&v.elapsed>=(c.soloThrow?1000:500)){v.bounced=true;audio("bounce")}
 if(c.kind==="throw"&&!v.throwResult&&v.elapsed>=(c.soloThrow?1000+500*c.shakes:1100)){v.throwResult=true;audio(c.caught?"catch":"release")}
 if(c.soloThrow)paintSoloThrow(v)
 if(c.kind==='hit'&&!v.hit&&v.elapsed>=v.duration*.45){
  v.hit=true;const fraction=(c.before-c.after)/c.to.max
  battleSound(fraction<=.12?'hit_weak':fraction>.4?'hit_strong':'hit',.65,fraction>.4?.89:1)
 }
 if(c.kind==='hit'&&c.after===0&&!v.faintCry&&v.elapsed>=v.duration*.58){
  v.faintCry=true
  playCry(c.to?.spec,{faint:true})
 }
 if(v.elapsed>=v.duration){
  if(c.soloThrow&&v.game===g){
   finishSoloThrow(c)
   const follow=g.scenes.splice(0);v.queue.push(...follow);v.count=v.queue.filter(x=>x.kind==='hit').length
  }
  nextShot()
 }
}




function syncMusic(){
 const key=theme(g,viewedPlayer()),level=(mute||paused)?0:effVol('bgm')*.55
 if(musicState===key+level)return
 musicState=key+level;music(key,level)
}
function treasureSummary(bagObj){
 let n=0,sum=0
 for(const [id,qty] of Object.entries(bagObj||{})){
  const t=it(id)
  if(t?.category==='treasure'&&qty>0){n+=qty;sum+=t.sell*qty}
 }
 return {n,sum}
}
function buyShopView(){
 const locked=p.busy&&p.busy.kind!=='search'
 return `<div class="shop-subhead"><span>${esc(p.region.nameKo)} 상점 · ${g.stage}페이즈</span><small>${locked?'행동 중 구매 불가':count(p)>=24?'가방 가득 참':'클릭하여 즉시 구매'}</small></div><div class="market market-grid bag-scroll-area">${g.stock(p).map(t=>{
  const pr=g.shopPrice?.(t)??t.price
  const drink=g.isStaminaDrink(t.id),detail=drink?' · +'+t.effect.amount+' / '+t.manualUseMs/1000+'초':''
  const tile=btn('buy:'+t.id,img(t.icon)+'<div class="tile-meta"><span class="bag-name" title="'+esc(t.nameKo+detail)+'">'+esc(t.nameKo)+'</span><b>'+pr+' P'+(p.coins<pr?' · 부족':detail)+'</b></div>',false,locked||count(p)>=24||p.coins<pr,'trade shop-tile')
  return drink?tile.replace('<button','<button title="'+esc(t.nameKo+detail)+'"'):tile
 }).join('')}</div>`
}
function sellBagView(ids,bagObj,tr,locked){
 let qty=0,sum=0
 for(const [sid,n] of Object.entries(sellCart)){
  const t=it(sid)
  if(t&&n>0){qty+=n;sum+=t.sell*n}
 }
 const bulk=tr.n?btn('sell-treasures','💰 환금 +'+tr.sum+' P',false,locked,'bulk-sell-btn inline-bulk'):''
 const bar=`<div class="sell-bar"><div class="sell-bar-top"><span>예약 <b>${qty}개</b> · <b>+${sum} P</b></span><div class="sell-bar-actions">${bulk}${btn('sell-confirm','판매 확정',false,locked||!qty,'gold sell-confirm-btn')}</div></div><small class="sell-hint">좌클릭: +1 예약 · 우클릭: 개별 취소 · [판매] 재클릭: 일괄 취소</small></div>`
 const grid=`<div class="items sell-grid bag-scroll-area">${ids.map(id=>{
  const t=it(id),isBadge=t.category==='badge',res=sellCart[id]||0
  const b=btn('sell-add:'+id,img(t.icon)+'<div class="tile-meta"><span class="bag-name" title="'+esc(t.nameKo)+'">'+esc(t.nameKo)+'</span><small>+'+t.sell+' P · ×'+bagObj[id]+'</small></div>'+(res?'<span class="sell-badge">'+res+'개</span>':''),res>0,locked||isBadge,'sell-tile'+(res?' is-reserved':''))
  return isBadge?b:b.replace('<button','<button data-sell-id="'+id+'"')
 }).join('')||'<p class="bag-empty">판매할 아이템이 없습니다</p>'}</div>`
 return bar+grid
}
function mintMenu(){
 const labels={A:'공격',B:'방어',C:'특공',D:'특방',S:'속도'}
 const keys=Object.keys(labels)
 const neutral=d.natures.filter(n=>Object.values(n.modifiers).every(x=>x===1))
 const cell=(up,down,i)=>{
  const n=up===down?neutral[i]:d.natures.find(n=>n.modifiers[up]>1&&n.modifiers[down]<1)
  return btn('nature:'+d.natures.indexOf(n),n.nameKo,n===pop.target.nature)
 }
 return '<div class="shade"><section class="mint"><h2>'+esc(hudName(pop.target.spec))+' · 성격 선택</h2><p>대각선은 능력치 변화 없음</p><div class="matrix"><span></span>'+keys.map(k=>'<b>'+labels[k]+' ▼</b>').join('')+keys.map((up,i)=>'<strong>'+labels[up]+' ▲</strong>'+keys.map(down=>cell(up,down,i)).join('')).join('')+'</div></section></div>'
}
function fieldTerms(x){
 const row=d.fieldClassificationById.get(x.id)
 return row?[row.fieldSkill?.nameKo,row.fieldSkillId,...row.originalAbilities.filter(a=>a.supportedBySpec).flatMap(a=>[a.nameKo,a.id])].filter(Boolean):[]
}
function openBook(mode){
 const fieldIndex=new Map(d.pokemon.map(x=>[x.id,fieldTerms(x)]))
 const dialog=document.createElement('dialog')
 book=dialog
 dialog.className='guide'
 document.body.append(dialog)
 let zone=p?.region.id||'all',filter='',genFilter='all',tierFilter='all',typeFilter='all'
 const regionName=id=>g.zone.get(id)?.nameKo
 const habitats=ids=>ids.length===d.regions.length?'전 지역':ids.map(regionName).join(' · ')
 const pretty=m=>m.displayNameKo||m.nameKo
 const routes=new Map()
 for(const edge of d.evolutions){
  if(!edge.itemId)continue
  if(!routes.has(edge.itemId))routes.set(edge.itemId,[])
  routes.get(edge.itemId).push(edge)
 }

 function evolutionRows(edges){
  const portrait=m=>btn('species:'+m.id,img(m.assets.partyIcon,'',m.assets.front)+esc(pretty(m)))
  return edges.map(edge=>{
   const c=edge.condition
   const conditions=[
    edge.minLevel&&'Lv.'+edge.minLevel+' 이상',
    {male:'수컷 ♂',female:'암컷 ♀'}[c.gender],
    c.regionIds&&habitats(c.regionIds),
    c.excludedRegionIds&&habitats(c.excludedRegionIds)+' 제외',
    {'1':'공격 > 방어','0':'공격 = 방어','-1':'공격 < 방어'}[c.calculatedAttackVsDefense]
   ].filter(Boolean)
   const tool=edge.itemId&&it(edge.itemId)
   const trigger=tool?btn('tool:'+tool.id,img(tool.icon)+tool.nameKo+' 사용',false,false,'trigger'):'자동 진화'
   return '<div class="evo-pair">'+portrait(mon(edge.from))+'<strong>→</strong>'+portrait(mon(edge.to))+
    '<small>'+conditions.join(' · ')+(conditions.length?' · ':'')+trigger+'</small></div>'
  }).join('')
 }
 function megaRows(list){
  return (list||[]).map(mg=>{
   const base=mon(mg.baseId),stone=it(mg.stoneId)
   if(!base)return ''
   const origin=btn('species:'+base.id,img(base.assets.partyIcon,'',base.assets.front)+esc(pretty(base)))
   const target=btn('species:'+mg.id,img(mg.assets.partyIcon,'',mg.assets.front)+esc(pretty(mg)))
   const trigger=stone?btn('tool:'+stone.id,img(stone.icon)+stone.nameKo+' 장착',false,false,'trigger'):(mg.requiresMove==='dragon-ascent'?'화룡점정 보유':'메가진화')
   return '<div class="mega-evo-pair">'+origin+'<strong>→</strong>'+target+'<small>메가진화 · '+trigger+'</small></div>'
  }).join('')
 }
 function defenses(x){
  const groups=new Map()
  for(const t of d.types){
   const factor=x.types.reduce((v,id)=>v*t.versus[id],1)
   if(!groups.has(factor))groups.set(factor,[])
   groups.get(factor).push(t.id)
  }
  return [4,2,1,.5,.25,0].filter(k=>groups.has(k)).map(k=>
   '<div class="defense"><strong>×'+k+'</strong><div>'+types({types:groups.get(k)})+'</div></div>').join('')
 }
 function fieldDex(x){
  const row=d.fieldClassificationById.get(x.id),skill=row?.fieldSkill
  const b2f=d.battle2AbilityFormsById?.get(x.baseId||x.id)
  const list=b2f?[...b2f.normalPool.map(a=>({...a,hidden:false})),...(b2f.hidden?[{...b2f.hidden,hidden:true}]:[])]:[]
  const abHtml=list.length?list.map(a=>{
   const b2=d.battle2AbilitiesById?.get(a.id)
   const fa=d.fieldAbilitiesById.get(a.id)
   const desc=b2?.summaryKo||(fa?.supportedBySpec?abilityBrief(fa):'효과 준비 중')
   return '<p><b>'+esc(b2?.nameKo||fa?.nameKo||a.id)+(a.hidden?' <small>(숨겨진 특성)</small>':'')+'</b><br>'+esc(desc)+'</p>'
  }).join(''):'<p>특성 없음</p>'
  if(!row&&!list.length)return ''
  return '<h3>특성</h3>'+abHtml+(skill?'<h3>필드 기술</h3><p>'+esc(skill.nameKo)+' · '+skill.typeSlot+'번 타입 '+esc(d.typesById.get(skill.qualifyingType)?.nameKo||skill.qualifyingType)+'</p><p>'+esc(skillInfo(row.fieldSkillId))+'</p>':'<h3>필드 기술</h3>없음')
 }
 function speciesMovesDex(x){
  const ls=d.battle2LearnsetsByFormId?.get(x.baseId||x.id)
  if(!ls)return ''
  const renderRow=(id,lv=null)=>{
   const mv=d.battle2MovesById?.get(id)
   if(!mv||mv.supportStatus==='excluded')return ''
   const eff=moveEffectText(mv)
   return `<div class="dex-mv-row"><span class="mv-chip t-${mv.type}">${esc(mv.nameKo)}${moveClassIcon(mv.damageClass)}</span>${lv!=null?'<small class="dex-mv-lv">Lv.'+lv+'</small>':''}<span class="dex-mv-meta">${esc(moveMetaCompact(mv))}${mv.contact?' <span class="contact-pill">접촉</span>':''}</span><small class="dex-mv-eff">${esc(eff)}</small></div>`
  }
  const lvlHtml=ls.levelUp.map(([id,lv])=>renderRow(id,lv)).join('')
  const teachHtml=ls.teachable.map(id=>renderRow(id)).join('')
  return `<details class="dex-moves-fold"><summary><span>자력기</span><small>${ls.levelUp.length}개</small></summary><div class="dex-moves">${lvlHtml||'<p>없음</p>'}</div></details><details class="dex-moves-fold"><summary><span>비자력기</span><small>${ls.teachable.length}개 · 만능 기술머신 / 기술 가르침</small></summary><div class="dex-moves">${teachHtml||'<p>없음</p>'}</div></details>`
 }
 function speciesInfo(x){
  const isMega=!!d.megasById?.has(x.id)
  const stone=isMega&&x.stoneId&&it(x.stoneId)
  const megaAb=isMega&&d.battle2MegaAbilitiesByFormId?.get(x.id)
  const edges=isMega?[]:d.evolutions.filter(e=>e.from===x.id||e.to===x.id)
  const megaForms=isMega?[x]:(d.megasByBaseId?.get(x.id)||[])
  const label=isMega?(x.requiresMove==='dragon-ascent'?'메가진화 폼 · 화룡점정 보유 시 즉시 변신':'메가진화 폼 · '+(stone?.nameKo||'메가스톤')+' 장착 시 즉시 변신'):x.spawnSource==='ordinary'?'Lv.'+x.minWildLevel+' 이상 · '+x.minSpawnElapsedMs/60000+'분부터':'특수 출현 후보'
  const placeIds=isMega?(stone?.dropRegionIds||[]):(x.habitatIds||[])
  const places=placeIds.map(id=>'<span>'+img(g.zone.get(id).battleBackground)+regionName(id)+'</span>').join('')+(isMega?(x.requiresMove==='dragon-ascent'?'<p class="mega-place-note">레쿠쟈가 화룡점정을 보유하면 메가스톤 없이 메가진화 · 기술 삭제 시 해제</p>':'<p class="mega-place-note">보유 진화 계열 메가스톤 스마트 드랍 · 연구소 플라타느 박사</p>'):'')
  const megaAbDesc=megaAb&&d.battle2AbilitiesById?.get(megaAb.abilityId)?.summaryKo
  const megaAbHtml=megaAb?`<h3>메가진화 전용 특성</h3><p><b>${esc(megaAb.nameKo)}</b>${megaAbDesc?'<br>'+esc(megaAbDesc):''}</p>`:''
  const evoHtml=evolutionRows(edges)+megaRows(megaForms)
  return '<div class="bio"><div>'+(isMega?'<span class="mega-badge">MEGA</span>':'')+img(x.assets.front)+'<div>'+types(x)+'</div><b>종족값 합계 '+x.bst+'</b></div>'+statsRadar({stat:x.baseStats})+'</div>'+
   '<p class="gender-ratio">'+(x.femaleChance==null?'성별 없음':'♂ '+Math.round((1-x.femaleChance)*1000)/10+'% · ♀ '+Math.round(x.femaleChance*1000)/10+'%')+'</p><h3>서식지 <small>'+label+'</small></h3><div class="places">'+places+'</div>'+
   megaAbHtml+fieldDex(x)+speciesMovesDex(x)+'<h3>진화 관계</h3>'+(evoHtml||'진화 관계 없음')+
   '<h3>방어 상성 <small>공격받는 타입별 피해 배율</small></h3>'+defenses(x)
 }
 function toolInfo(x){
  const edges=routes.get(x.id)||[]
  const megaTarget=x.category==='megaStone'?d.megasByStoneId?.get(x.id):null
  const gate=d.regions.flatMap(r=>r.drops.rare).find(e=>e.itemId===x.id)?.minElapsedMs
  const cost=(x.shopStage||x.dropRegionIds.length?'구매 '+x.price+' P · ':'')+'판매 '+x.sell+' P'
  return '<div class="tool-head">'+img(x.icon)+'<div><b>'+describe(x)+'</b><p>'+cost+(x.manualUseMs?' · 사용 '+x.manualUseMs/1000+'초':'')+'</p></div></div>'+
   '<h3>획득처</h3>'+itemSources(x)+(gate?' · 탐색 '+gate/60000+'분부터':'')+
   (edges.length?'<h3>진화 대상 · '+edges.length+'</h3>'+evolutionRows(edges):'')+
   (megaTarget?'<h3>메가진화 대상</h3>'+megaRows([megaTarget]):'')
 }
 function details(kind,id){
  const panel=document.createElement('dialog')
  panel.className='dex-detail'
  document.body.append(panel)
  const history=[]
  function show(action,key){
   const pokemon=action==='species'
   const entry=pokemon?mon(key):it(key)
   const title=pokemon?'No.'+entry.dex+' '+pretty(entry):entry.nameKo
   const cryBtn=pokemon&&entry?.dex?btn('cry:'+entry.id,'🔊',false,false,'cry-btn'):''
   panel.innerHTML='<div class="detail-title">'+(history.length?btn('back','← 이전'):'')+'<b>'+esc(title)+'</b>'+cryBtn+btn('exit','닫기')+'</div><div class="detail-content">'+(pokemon?speciesInfo(entry):toolInfo(entry))+'</div>'
   if(pokemon&&entry?.dex)playCry(entry)
   panel.scrollTop=0
   kind=action
   id=key
  }
  panel.onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   const [a,key]=b.dataset.a.split(':')
   if(a==='cry'){playCry(mon(key));return}
   if(a==='exit')return panel.close()
   if(a==='back')return show(...history.pop())
   history.push([kind,id])
   show(a,key)
  }
  panel.onclose=()=>panel.remove()
  show(kind,id)
  panel.showModal()
 }
 const itemSources=t=>{
  const events=d.legendaryEvents.filter(e=>e.rewardItemId===t.id).map(e=>pretty(mon(e.pokemonId)))
  const wild=d.wildHeld.filter(w=>w.itemId===t.id).map(w=>d.pokemon.find(m=>m.dex===w.species&&m.isDefault).nameKo)
  return [habitats(t.dropRegionIds),t.shopStage?'상점 '+t.shopStage+'페이즈':'',t.category==='megaStone'?'소유 포켓몬 우선 스마트 드랍 · 연구소 플라타느 박사':'',t.category==='badge'?'해당 타입 체육관 관장 최초 격파 보상 (1인 1배지 · 판매/폐기 불가)':'',wild.length?'야생 소지 · '+wild.join(', '):'',events.length?'특수 보상 · '+events.join(', '):''].filter(Boolean).join(' / ')
 }
 function results(){
  const z=g.zone.get(zone)
  const isMon=mode==='dex'
  const list=(isMon?d.pokemon:d.items).filter(x=>{
   if(!isMon&&g.isStaminaDrink(x.id)&&(room||p&&!g.soloStage1()||!p&&level==='tutorial'))return false
   if(z&&!(isMon?x.habitatIds:x.dropRegionIds).includes(zone))return false
   if(isMon){
    if(genFilter!=='all'&&x.generation!==+genFilter)return false
    if(typeFilter!=='all'&&!x.types.includes(typeFilter))return false
    if(tierFilter==='ordinary'&&(x.eventCategory||x.legendary||x.mythical))return false
    if(tierFilter==='legendary'&&x.eventCategory!=='legendary')return false
    if(tierFilter==='subLegendary'&&x.eventCategory!=='subLegendary')return false
    if(tierFilter==='mythical'&&x.eventCategory!=='mythical')return false
    if(tierFilter==='mega'&&!d.megasByBaseId?.get(x.id)?.length)return false
    if(tierFilter==='regional'&&(x.isDefault||!/(alola|galar|hisui|paldea)/.test(x.id)))return false
   }
   const words=isMon?[...(fieldIndex.get(x.id)||[]),pretty(x),x.nameKo,x.id,String(x.dex),...x.types.map(t=>d.typesById.get(t).nameKo),...(d.megasByBaseId?.get(x.id)||[]).flatMap(mg=>[pretty(mg),mg.id])]:[x.nameKo,x.id]
   if(!isMon)for(const edge of routes.get(x.id)||[])words.push(pretty(mon(edge.from)),pretty(mon(edge.to)))
   return words.join(' ').toLowerCase().includes(filter.toLowerCase())
  })
  dialog.querySelector('.amount').textContent=list.length+'개'
  dialog.querySelector('.entries').innerHTML=list.map(x=>{
   if(isMon){
    const matched=filter&&(fieldIndex.get(x.id)||[]).find(t=>String(t).toLowerCase().includes(filter.toLowerCase()))
    const hasMega=!!d.megasByBaseId?.get(x.id)?.length
    return btn('species:'+x.id,'<img loading="lazy" src="'+x.assets.front+'"><small>No.'+x.dex+(hasMega?' <span class="mega-badge dex-mega-pill">MEGA</span>':'')+'</small><b>'+esc(pretty(x))+'</b>'+(matched?'<small>'+esc(String(matched))+'</small>':'')+'<span>'+types(x)+'</span>',false,false,'dex-tile')
   }
   return btn('tool:'+x.id,img(x.icon)+'<b>'+esc(x.nameKo)+'</b>',false,false,'dex-tile tool-tile')
  }).join('')||'<p>일치하는 항목이 없어요.</p>'
  dialog.querySelector('.entries').scrollTop=0
 }
 function paint(){
  const z=g.zone.get(zone)
  const hasFilter=zone!=='all'||filter||genFilter!=='all'||tierFilter!=='all'||typeFilter!=='all'
  const filterBar=mode==='dex'?'<div class="dex-filters">'+
   '<select data-filter="gen" aria-label="세대 필터"><option value="all">전체 세대</option>'+Array.from({length:9},(_,i)=>'<option value="'+(i+1)+'"'+(genFilter===String(i+1)?' selected':'')+'>'+(i+1)+'세대</option>').join('')+'</select>'+
   '<select data-filter="tier" aria-label="분류 필터">'+[['all','전체 분류'],['ordinary','일반 포켓몬'],['legendary','전설 포켓몬'],['subLegendary','준전설 포켓몬'],['mythical','환상 포켓몬'],['mega','메가진화 가능'],['regional','리전 폼']].map(([k,l])=>'<option value="'+k+'"'+(tierFilter===k?' selected':'')+'>'+l+'</option>').join('')+'</select>'+
   '<select data-filter="type" aria-label="타입 필터"><option value="all">전체 타입</option>'+d.types.map(t=>'<option value="'+t.id+'"'+(typeFilter===t.id?' selected':'')+'>'+t.nameKo+'</option>').join('')+'</select>'+
   (hasFilter?btn('dex-reset','필터 초기화'):'')+'</div>':''
  dialog.innerHTML='<div class="guidehead"><div class="guidebar">'+btn('dex','포켓몬 도감',mode==='dex')+btn('itemsDex','도구 도감',mode==='itemsDex')+'<input placeholder="이름 · 타입 · 번호 · 특성 · 기술" aria-label="도감 검색" value="'+esc(filter)+'"><b class="amount"></b>'+btn('exit','닫기')+'</div>'+filterBar+'</div><div class="guidebody"><div class="guidearea">'+btn('all','모든 지역',!z)+'<div class="atlas">'+mapPins(g,null,false,zone)+'</div>'+(z?'<img class="guidebg" src="'+z.battleBackground+'"><h2>'+z.nameKo+'</h2><div>첫 타입 '+types({types:z.primaryTypes})+'</div>':'')+'</div><div class="entries"></div></div>'
  results()
 }
 dialog.onchange=e=>{
  const f=e.target.dataset?.filter
  if(!f)return
  if(f==='gen')genFilter=e.target.value
  if(f==='tier')tierFilter=e.target.value
  if(f==='type')typeFilter=e.target.value
  paint()
 }
 dialog.oninput=e=>{
  if(e.target.dataset?.filter)return
  filter=e.target.value.trim();results()
 }
 dialog.onclick=e=>{
  const button=e.target.closest('button')
  if(!button)return
  const [a,id]=button.dataset.a.split(':')
  if(a==='species'||a==='tool')return details(a,id)
  if(a==='exit')return dialog.close()
  if(a==='landing')zone=g.zones[+id].id
  if(a==='all')zone='all'
  if(a==='dex-reset'){zone='all';filter='';genFilter='all';tierFilter='all';typeFilter='all';return paint()}
  if(a==='dex'||a==='itemsDex'){mode=a;filter='';genFilter='all';tierFilter='all';typeFilter='all'}
  paint()
 }
 dialog.onclose=()=>{dialog.remove();book=null}
 paint()
 dialog.showModal()
}

let bagScrollDrag=null,bagScrollMoved=false
root.addEventListener?.('pointerdown',e=>{
 if(e.button!==0&&e.pointerType==='mouse')return
 const box=e.target.closest?.('#bag .bag-scroll-area')
 if(!box)return
 if(e.target.closest?.('button[draggable=true][data-item]'))return
 if(box.scrollHeight<=box.clientHeight+1)return
 bagScrollDrag={box,id:e.pointerId,startY:e.clientY,startTop:box.scrollTop}
 bagScrollMoved=false
})
window.addEventListener?.('pointermove',e=>{
 if(!bagScrollDrag||e.pointerId!==bagScrollDrag.id)return
 const dy=e.clientY-bagScrollDrag.startY
 if(!bagScrollMoved&&Math.abs(dy)>6){bagScrollMoved=true;bagScrollDrag.box.classList.add('is-dragging')}
 if(bagScrollMoved)bagScrollDrag.box.scrollTop=bagScrollDrag.startTop-dy
})
const endBagScrollDrag=e=>{
 if(!bagScrollDrag||e?.pointerId!=null&&e.pointerId!==bagScrollDrag.id)return
 bagScrollDrag.box.classList.remove('is-dragging')
 bagScrollDrag=null
 if(bagScrollMoved)setTimeout(()=>{bagScrollMoved=false},0)
}
window.addEventListener?.('pointerup',endBagScrollDrag)
window.addEventListener?.('pointercancel',endBagScrollDrag)
root.addEventListener?.('click',e=>{
 if(bagScrollMoved){e.preventDefault();e.stopPropagation();bagScrollMoved=false}
},true)
document.addEventListener('contextmenu',e=>e.preventDefault())
document.addEventListener('dragstart',e=>{
 if(!e.target.matches?.('button[draggable=true][data-item],button[draggable=true][data-slot]'))e.preventDefault()
},true)
document.addEventListener('drop',e=>e.preventDefault())
