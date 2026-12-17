import {resolveBotProfile,decideBot,normalizeDifficulty} from './ai-brain.mjs?v=100'
const BATTLE_FORMS={
 'palafin-hero':{nameKo:'돌핀맨 (마이티폼)',types:['water'],baseStats:{H:100,A:160,B:97,C:106,D:87,S:100},spriteKey:'palafin-hero',noAni:true},
 'wishiwashi-school':{nameKo:'약어리 (군집 모습)',types:['water'],baseStats:{H:45,A:140,B:130,C:140,D:135,S:30},spriteKey:'wishiwashi-school'},
 'aegislash-blade':{nameKo:'킬가르도 (블레이드폼)',types:['steel','ghost'],baseStats:{H:60,A:140,B:50,C:140,D:50,S:60},spriteKey:'aegislash-blade'},
 'darmanitan-zen':{nameKo:'불비달마 (달마모드)',types:['fire','psychic'],baseStats:{H:105,A:30,B:105,C:140,D:105,S:55},spriteKey:'darmanitan-zen'},
 'darmanitan-galar-zen':{nameKo:'불비달마 (가라르 달마모드)',types:['ice','fire'],baseStats:{H:105,A:160,B:55,C:30,D:55,S:135},spriteKey:'darmanitan-galarzen'},
 'minior-core':{nameKo:'메테노 (코어)',types:['rock','flying'],baseStats:{H:60,A:100,B:60,C:100,D:60,S:120},spriteKey:'minior'},
 'eiscue-noice':{nameKo:'빙큐보 (나이스페이스)',types:['ice'],baseStats:{H:75,A:80,B:70,C:65,D:50,S:130},spriteKey:'eiscue-noice'},
 'terapagos-terastal':{nameKo:'테라파고스 (테라스탈폼)',types:['normal'],baseStats:{H:95,A:95,B:110,C:105,D:110,S:85},spriteKey:'terapagos-terastal',noBackAni:true},
 'terapagos-stellar':{nameKo:'테라파고스 (스텔라폼)',types:['normal'],baseStats:{H:160,A:105,B:110,C:130,D:110,S:85},spriteKey:'terapagos-stellar',noBackAni:true}
}
export const heroProfiles={
 'red-gen3':'관동 · 레드','leaf-gen3':'관동 · 리프','blue-gen3':'관동 라이벌 · 그린',
 ethan:'성도 · 심향',kris:'성도 · 크리스',lyra:'성도 · 금선',silver:'성도 라이벌 · 실버',
 'brendan-e':'호연 · 휘웅','may-e':'호연 · 봄이',wally:'호연 라이벌 · 민진',
 lucas:'신오 · 광휘',dawn:'신오 · 빛나',barry:'신오 라이벌 · 용식',
 hilbert:'하나 · 투지',hilda:'하나 · 투희',nate:'하나 · 공명',rosa:'하나 · 명희',
 cheren:'하나 라이벌 · 체렌',bianca:'하나 라이벌 · 벨',hugh:'하나 라이벌 · 휴이',n:'하나 라이벌 · N',
 calem:'칼로스 · 칼름',serena:'칼로스 · 세레나',shauna:'칼로스 라이벌 · 사나',tierno:'칼로스 라이벌 · 티에르노',trevor:'칼로스 라이벌 · 트로바',
 elio:'알로라 · 영태',selene:'알로라 · 미월',hau:'알로라 라이벌 · 하우',gladion:'알로라 라이벌 · 글라디오',
 victor:'가라르 · 승재',gloria:'가라르 · 우리',hop:'가라르 라이벌 · 호브',marnie:'가라르 라이벌 · 마리',bede:'가라르 라이벌 · 비트',
 rei:'히스이 · 영빈',akari:'히스이 · 윤슬',
 'florian-s':'팔데아 · 보민','juliana-s':'팔데아 · 봄희','nemona-s':'팔데아 라이벌 · 네모','arven-s':'팔데아 라이벌 · 페퍼',penny:'팔데아 라이벌 · 모란',
 kieran:'북신 라이벌 · 카지',carmine:'북신 라이벌 · 가지'
}
export const heroGroups=[
 {label:'1세대 · 관동',start:0,end:3},
 {label:'2세대 · 성도',start:3,end:7},
 {label:'3세대 · 호연',start:7,end:10},
 {label:'4세대 · 신오',start:10,end:13},
 {label:'5세대 · 하나',start:13,end:21},
 {label:'6세대 · 칼로스',start:21,end:26},
 {label:'7세대 · 알로라',start:26,end:30},
 {label:'8세대 · 가라르',start:30,end:35},
 {label:'히스이 지방',start:35,end:37},
 {label:'9세대 · 팔데아 / 북신',start:37,end:44}
]
function lineup(avatar,seed){
 const ids=Object.keys(heroProfiles)
 if(!ids.includes(avatar))avatar=ids[0]
 const rest=ids.filter(id=>id!==avatar)
 // Keep cosmetic choices independent of the match RNG.
 for(let i=rest.length-1;i>0;i--){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const j=Math.floor(seed/4294967296*(i+1))
  ;[rest[i],rest[j]]=[rest[j],rest[i]]
 }
 const regions=new Map([avatar,...rest].map(id=>[heroProfiles[id].slice(0,2),id]))
 regions.delete(heroProfiles[avatar].slice(0,2))
 return [...new Set([avatar,...regions.values(),...rest])].slice(0,8)
}
export const statusNames={burn:'화상',poison:'독',freeze:'얼음',paralysis:'마비',sleep:'잠듦',drowsy:'졸음',trap:'구속',confusion:'혼란',flinch:'풀죽음'}
export const living=p=>p.team.filter(m=>m.hp>0)
export const total=p=>p.team.reduce((sum,m)=>sum+m.hp,0)
export const count=p=>Object.values(p.bag).reduce((a,b)=>a+b,0)
const clamp=(n,l,h)=>Math.min(h,Math.max(l,n))
const ratio=(m,r)=>Math.max(1,Math.floor(m.max*r))
const phase=(rows,t)=>rows.filter(x=>x[0]<=t).at(-1)
const evStatLabels={H:'HP',A:'공격',B:'방어',C:'특공',D:'특방',S:'스피드'}
const logCategory=t=>/특수 개체|출현|전설|거다이맥스|체육관|사천왕|챔피언|전당등록|폐쇄|금지구역|악의 조직|플라타느|간호순|응급 소생/.test(t)?'event':/포획|진화|메가진화|노력치|배지|획득|판매|일괄 판매|회복|복원/.test(t)?'growth':/→ |KO|조우|교전|격퇴|승부|패배|탈락|결전|항복|도망|상태|피해/.test(t)?'battle':/도착|이동|공중날기|은신|흔적|소리/.test(t)?'move':'event'
export function stats(spec,level,nature,ev=null){
 const out={}
 for(const [key,base] of Object.entries(spec.baseStats)){
  const n=Math.floor((2*base+31)*level/100)
  const evPts=Math.floor((ev?.[key]||0)/8)
  out[key]=key==='H'?(spec.hpOverride??n+level+10+evPts):Math.floor((n+5)*(nature?.modifiers[key]??1))+evPts
 }
 return out
}
export class Match{
 constructor(data,seed=Date.now()){
  this.d=data
  this.g=data.gameplay
  this.seed=seed>>>0
  this.time=0
  this.zones=structuredClone(data.regions)
  this.zone=new Map(this.zones.map(z=>[z.id,z]))
  this.safe=[...this.zones]
  this.players=[]
  this.wild=[]
  this.events=[]
  this.noises=[]
  this.log=[]
  this.round=0
  this.stage=1
  this.nextId=1
  this.sounds=[]
  this.options=[...data.rules.match.starter.options]
  this.scenes=[]
  this.history=[]
  this.championInfo=null
  this.watchedSeats=new Set()
  this.finalPendingAt=null
 }
 observed(p){return !!(p&&(p.human||this.watchedSeats?.has(p.i)))}
 random(){
  this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0
  return this.seed/4294967296
 }
 pick(list){return list[Math.floor(this.random()*list.length)]}
 weighted(rows){
  let n=this.random()*rows.reduce((a,r)=>a+r.weight,0)
  return rows.find(r=>(n-=r.weight)<0)
 }
 key(weights){return this.weighted(Object.entries(weights).map(([id,weight])=>({id,weight})))?.id}
 start(name,avatar,id,category,difficulty='normal',startRegion='forest',seats=null,factionId=null){
  const tierKey=normalizeDifficulty(difficulty)
  this.difficultyKey=tierKey
  this.isTutorial=tierKey==='tutorial'
  const factions=this.d.phase4?.factions||[]
  this.faction=(factionId&&this.d.factionsById?.get(factionId))||(factions.length?this.pick(factions):null)
  this.villains=[]
  this.villainDefeats=0
  this.gmaxRaid=null
  this.gmaxSpawnsDone=new Set()
  this.megaSpot=null
  this.nextMegaSpotAt=60000
  this.activeGyms=[]
  this.gymsSpawned=false
  this.activeElites=[]
  this.elitesSpawned=false
  this.ubSpawned=false
  this.hallOfFame=false
  this.championDone=false
  this.championActive=false
  this.teraSpawnChance=this.faction?.id==='star'?.32:0
  const spots=[...this.safe]
  const names=[name,'해솔','유리','민트','두리','하늘','초코','루카']
  const avatars=lineup(avatar,this.seed)
  const reserved=new Set((seats||[]).filter(Boolean).map(s=>s.region).filter(Boolean))
  for(let i=0;i<8;i++){
   const seat=seats?.[i]
   const free=spots.filter(r=>!reserved.has(r.id))
   let z
   if(seats){
    if(seat?.region&&this.zone.has(seat.region)){
     z=this.zone.get(seat.region)
     const idx=spots.indexOf(z)
     if(idx>=0)spots.splice(idx,1)
     reserved.delete(z.id)
    }else{
     z=this.pick(free.length?free:spots)
     spots.splice(spots.indexOf(z),1)
    }
   }else{
    z=i?this.pick(spots):(this.zone.get(startRegion)||this.zone.get('forest'))
    spots.splice(spots.indexOf(z),1)
   }
   const m=this.create(seat?.starter||(i?this.pick(this.options):id),10)
   if(seat||!i)m.physical=(seat?.category||category)==='physical'
   const ai=resolveBotProfile(tierKey,i,this.seed,seat?.ai)
   this.players.push({i,human:seats?!!seat:!i,name:seat?.name||names[i],avatar:seat?.avatar||avatars[i],region:z,team:[m],bag:{...this.d.rules.match.starter.items},pending:[],hidden:0,bound:0,ai,think:this.time+ai.reactionMs,caught:0,kills:0,regionEvent:null,eventCd:{},badgeType:null,defeatedElites:new Set(),megaSpotClaimed:false,raidCd:0,outAt:null,outCause:'',rank:null,championAttempted:false,history:[],stats:{dealt:0,taken:0,pvpKo:0,wildKo:0,villainKo:0,gmaxKo:0,gmaxDmg:0,legendKo:0,gyms:0,elites:0,evolutions:0,itemsUsed:0,coinsEarned:0,coinsSpent:0,moves:0,searches:0},...(this.isTutorial&&i?{capturePolicy:{limit:2,chance:.45}}:{})})
  }
  const refAi=this.players[1]?.ai||resolveBotProfile(tierKey,1,this.seed)
  this.difficulty=this.g.bots.difficulties[tierKey]||{reactionMs:[refAi.reactionMs,refAi.reactionMs],reasonableCandidateLimit:refAi.k,explorationProbability:refAi.noise}
  this.decisionMs=refAi.reactionMs
  this.networked=!!seats;this.me=this.players[0];for(const p of this.players){p.coins=0;p.traces=new Set();p.closedBudget=this.g.zone.closedBudgetMs;p.log=[];p.message=null;p.sounds=[];this.syncBadges(p)}
  for(const z of this.safe)this.weather(z)
  this.refill()
  for(const p of this.players)this.note(p.region.nameKo+'에 도착했다. 30초간 교전 보호','ready',p)
  if(this.faction)this.note('점령 악의 조직: '+this.faction.nameKo+' · '+this.faction.ruleShort)
 }
 get alive(){return this.players.filter(p=>total(p)>0)}
 note(text,sound,audience=null){
  const banner=!/소리가 들린다|탈락$| → /.test(text)
  const list=audience==null?this.players:(Array.isArray(audience)?audience:[audience]).filter(Boolean)
  const cat=logCategory(text)
  for(const u of list){
   if(banner)u.message={text,until:this.time+2600}
   u.log.unshift({text,time:this.time})
   u.log.length=Math.min(30,u.log.length)
   u.history??=[]
   u.history.push({text,time:this.time,cat})
   if(u.history.length>600)u.history.shift()
   if(sound)u.sounds.push(sound)
  }
  if(audience==null||list.includes(this.me)){
   if(banner)this.message={text,until:this.time+2600}
   this.log.unshift({text,time:this.time})
   this.log.length=Math.min(30,this.log.length)
   this.history.push({text,time:this.time,cat})
   if(this.history.length>600)this.history.shift()
   if(sound)this.sounds.push(sound)
  }
 }
 cueSound(sound,audience=null){
  const list=audience==null?this.players:(Array.isArray(audience)?audience:[audience]).filter(Boolean)
  for(const u of list)u.sounds.push(sound)
  if(audience==null||list.includes(this.me))this.sounds.push(sound)
 }
 create(id,level,opts={}){
  const spec=this.d.pokemonById.get(id)||this.d.megasById?.get(id)||this.d.gmaxById?.get(id)
  const baseSpec=(spec?.baseId&&!spec?.id?.endsWith('-gmax'))?this.d.pokemonById.get(spec.baseId):null
  const nature=this.pick(this.d.natures)
  const ev={H:0,A:0,B:0,C:0,D:0,S:0}
  const stat=stats(spec,level,nature,ev)
  const held=opts.held!==undefined?opts.held:((baseSpec||spec?.id?.endsWith('-gmax'))?null:this.d.wildHeld.find(h=>h.species===spec.dex))
  const resolvedHeld=typeof held==='object'&&held? (this.random()<held.chance?held.itemId:null) : held
  const mon={uid:this.nextId++,spec,baseSpec,megaForm:baseSpec?(spec.form||'mega'):null,formBaseSpec:null,mightyUntil:null,teraType:opts.teraType||null,
   level,nature,ev,stat,max:stat.H,hp:stat.H,xp:0,faintedAt:null,physical:this.random()<.5,
   gender:spec.femaleChance===null?null:this.random()<spec.femaleChance?'female':'male',
   status:{},held:resolvedHeld??null,badgeType:null}
  this.syncHpForms(mon)
  return mon
 }
 weather(z){
  const boost=this.faction?.id==='aqua_magma'
  const wPick=()=>{
   if(!boost)return this.key(z.weatherWeights)
   const boosted=Object.fromEntries(Object.entries(z.weatherWeights).map(([k,v])=>[k,(k==='sun'||k==='rain')?Math.round(v*2.5):v]))
   return this.key(boosted)
  }
  z.weather=z.nextWeather||wPick()
  z.nextWeather=wPick()
  const span=60000+Math.floor(this.random()*7)*10000
  z.change=this.time+(boost?Math.round(span*1.4):span)
 }
 promoteWildByLevel(pokemonId,level,z){
  let cur=pokemonId
  const visited=new Set()
  while(!visited.has(cur)){
   visited.add(cur)
   const edges=(this.d.evolutionsByFrom?.get(cur)||[]).filter(e=>e.minLevel!=null&&!e.itemId&&level>=e.minLevel&&this.d.pokemonById.get(e.to)?.spawnSource==='ordinary'&&(!e.condition?.regionIds||e.condition.regionIds.includes(z?.id)))
   if(!edges.length)break
   cur=this.pick(edges).to
  }
  return cur
 }
 spawnWildInRegion(z,min,max){
  const bugBoost=this.time<360000?2.5:1
  const candidates=t=>z.encounters[t]
   .filter(e=>e.minElapsedMs<=this.time&&e.minLevel<=max&&this.d.pokemonById.get(e.pokemonId)?.spawnSource==='ordinary')
   .map(e=>bugBoost>1&&this.d.pokemonById.get(e.pokemonId)?.types.includes('bug')?{...e,weight:e.weight*bugBoost}:e)
  let row=this.weighted(candidates(this.random()<.2?'rare':'common'))||this.weighted(candidates('common'))||this.weighted(candidates('rare'))
  if(!row)return null
  let pokemonId=row.pokemonId
  let level=Math.max(min,row.minLevel)+Math.floor(this.random()*(max-Math.max(min,row.minLevel)+1))
  if(this.time>=180000&&this.faction?.id==='galactic'&&this.d.phase4?.paradoxIds?.length&&this.random()<.16){
   const pPool=this.d.phase4.paradoxIds.filter(id=>this.d.pokemonById.get(id)?.types.some(t=>z.primaryTypes.includes(t)))
   pokemonId=this.pick(pPool.length?pPool:this.d.phase4.paradoxIds)
   level=clamp(min+Math.floor(this.random()*(max-min+1)),min,max)
  }else if(this.time>=60000&&this.faction?.id==='skull_aether'&&this.random()<.25){
   const rPool=this.d.pokemon.filter(m=>/(alola|galar|hisui|paldea)$/.test(m.id)&&m.spawnSource==='ordinary'&&m.minSpawnElapsedMs<=this.time&&m.types.some(t=>z.primaryTypes.includes(t)))
   if(rPool.length){
    const picked=this.pick(rPool)
    const rRow=z.encounters.common.find(e=>e.pokemonId===picked.id)||z.encounters.rare.find(e=>e.pokemonId===picked.id)
    const evoLv=this.d.evolutions.find(e=>e.to===picked.id&&e.minLevel!=null)?.minLevel
    const minReq=rRow?rRow.minLevel:(evoLv||(picked.stage>=2?36:picked.stage>=1?26:4))
    if(minReq<=max){
     pokemonId=picked.id
     level=Math.max(min,minReq)+Math.floor(this.random()*(max-Math.max(min,minReq)+1))
    }
   }
  }else if(this.faction?.id==='flare'&&this.megaSpot&&this.time<this.megaSpot.until&&this.megaSpot.regionId===z.id&&this.d.megasByChainId?.size&&this.random()<.5){
   const megaOrd=this.d.pokemon.filter(m=>m.spawnSource==='ordinary'&&m.minSpawnElapsedMs<=this.time&&this.d.megasByChainId.has(m.evolutionChainId))
   const reqOf=m=>{
    const rRow=z.encounters.common.find(e=>e.pokemonId===m.id)||z.encounters.rare.find(e=>e.pokemonId===m.id)
    const evoLv=this.d.evolutions.find(e=>e.to===m.id&&e.minLevel!=null)?.minLevel
    return rRow?rRow.minLevel:(evoLv||(m.stage>=2?36:m.stage>=1?26:4))
   }
   const eligible=megaOrd.filter(m=>reqOf(m)<=max)
   const typed=eligible.filter(m=>m.types.some(t=>z.primaryTypes.includes(t)))
   const pool=typed.length?typed:eligible
   if(pool.length){
    const picked=this.pick(pool)
    const minReq=reqOf(picked)
    pokemonId=picked.id
    level=Math.max(min,minReq)+Math.floor(this.random()*(max-Math.max(min,minReq)+1))
   }
  }
  pokemonId=this.promoteWildByLevel(pokemonId,level,z)
  const teraType=this.random()<(this.teraSpawnChance||0)?this.pick(this.d.types).id:null
  const idleMs=this.g.wild.population.idleDespawnMs??120000
  const wild=Object.assign(this.create(pokemonId,level,{teraType}),{region:z,spawnedAt:this.time,lastEncounterAt:this.time,expiry:this.time+idleMs})
  this.wild.push(wild)
  return wild
 }
 refill(){
  const idleMs=this.g.wild.population.idleDespawnMs??120000
  this.wild=this.wild.filter(m=>m.lock||m.event||m.ub||m.sycamore?(m.lock||m.hp&&m.expiry>this.time):(m.hp&&m.expiry>this.time&&(this.time-(m.lastEncounterAt??m.spawnedAt??0))<idleMs))
  const [,min,max]=phase(this.g.wild.levelBands,this.time)
  for(const z of this.zones){
   if(z.closed)continue
   let slots=this.g.wild.population.targetPerSafeRegion-this.wild.filter(m=>m.region===z&&!m.event).length
   while(slots-->0)if(!this.spawnWildInRegion(z,min,max))break
  }
 }
 basePower(){
  const curve=this.g.powerCurve
  const i=curve.findLastIndex(([time])=>time<=this.time)
  const [start,power]=curve[i],next=curve[i+1]
  if(!next)return power
  return Math.round(power+(next[1]-power)*(this.time-start)/(next[0]-start))
 }
 nextLevelXp(m){return this.g.levelCurve.baseXp+this.g.levelCurve.xpPerLevel*m.level}
 promoteLiving(p){
  const i=p.team.findIndex(m=>m.hp>0)
  if(i>0)[p.team[0],p.team[i]]=[p.team[i],p.team[0]]
 }
 gain(m,amount){
  if(!m.hp)return
  m.xp+=Math.floor(amount)
  const prevLv=m.level
  while(m.level<this.g.levelCurve.cap&&m.xp>=this.nextLevelXp(m)){
   m.xp-=this.nextLevelXp(m)
   m.level++
   this.refresh(m)
  }
  if(m.level>prevLv)this.syncHpForms(m)
 }
 refresh(m){
  m.stat=stats(m.spec,m.level,m.nature,m.ev)
  if(m.hp>0)m.hp=Math.min(m.stat.H,m.hp+Math.max(0,m.stat.H-m.max))
  m.max=m.stat.H
 }
 formSpec(base,key){
  if(key==='zygarde-complete')return this.d.pokemonById.get('zygarde-complete')||base
  const f=BATTLE_FORMS[key]
  if(!f)return base
  return {
   ...base,id:key,nameKo:f.nameKo||base.nameKo,types:f.types||base.types,baseStats:f.baseStats||base.baseStats,
   assets:{
    front:`sprites/gen5/${f.spriteKey}.png`,
    back:`sprites/gen5-back/${f.spriteKey}.png`,
    frontAnimated:f.noAni?`sprites/gen5/${f.spriteKey}.png`:`sprites/gen5ani/${f.spriteKey}.webp`,
    backAnimated:(f.noAni||f.noBackAni)?`sprites/gen5-back/${f.spriteKey}.png`:`sprites/gen5ani-back/${f.spriteKey}.webp`
   }
  }
 }
 setBattleForm(m,key,owner=null,label=''){
  if(!m||m.spec.id===key)return false
  const base=m.formBaseSpec||m.spec
  if(key===base.id)return this.revertBattleForm(m)
  const next=this.formSpec(base,key)
  if(!next||next===base)return false
  m.formBaseSpec=base
  m.spec=next
  this.refresh(m)
  if(owner&&this.observed(owner)){
   this.scenes.push({kind:'cry',spec:m.spec,audience:[owner.i]})
   if(label)this.note(base.nameKo+' · '+label+' → '+m.spec.nameKo+'!',null,owner)
  }
  return true
 }
 revertBattleForm(m){
  if(!m?.formBaseSpec)return false
  m.spec=m.formBaseSpec
  m.formBaseSpec=null
  this.refresh(m)
  return true
 }
 syncHpForms(m,owner=null,inCombat=false){
  if(!m)return
  const baseId=(m.formBaseSpec||m.spec).id
  if(m.hp<=0){
   m.mightyUntil=null
   if(m.spec.id!=='eiscue-noice')this.revertBattleForm(m)
   return
  }
  if(baseId==='wishiwashi-solo'){
   if(m.level>=20&&m.hp>m.max*.25)this.setBattleForm(m,'wishiwashi-school',owner,'어군')
   else this.revertBattleForm(m)
  }else if(baseId==='darmanitan-standard'){
   if(m.hp<=m.max*.5)this.setBattleForm(m,'darmanitan-zen',owner,'달마모드')
   else this.revertBattleForm(m)
  }else if(baseId==='darmanitan-galar-standard'){
   if(m.hp<=m.max*.5)this.setBattleForm(m,'darmanitan-galar-zen',owner,'달마모드')
   else this.revertBattleForm(m)
  }else if(baseId==='minior-red-meteor'){
   if(m.hp<=m.max*.5)this.setBattleForm(m,'minior-core',owner,'리밋실드 해제')
   else this.revertBattleForm(m)
  }else if((baseId==='zygarde-50'||baseId==='zygarde-10')&&inCombat&&m.hp<=m.max*.5&&m.spec.id!=='zygarde-complete'){
   this.setBattleForm(m,'zygarde-complete',owner,'스웜체인지')
  }
 }
 prepareExchangeForms(pairs,isChampionOrFinal=false){
  for(const [m,owner] of pairs){
   if(!m?.hp)continue
   const baseId=(m.formBaseSpec||m.spec).id
   if(baseId==='terapagos'){
    const target=isChampionOrFinal?'terapagos-stellar':'terapagos-terastal'
    this.setBattleForm(m,target,owner,isChampionOrFinal?'스텔라 테라스탈':'테라스탈 폼')
   }
  }
 }
 finishExchangeForms(pairs,isLeagueOrFinal=false){
  for(const [m,owner] of pairs){
   if(!m)continue
   if(m.spec.id==='aegislash-blade')this.revertBattleForm(m)
   const baseId=(m.formBaseSpec||m.spec).id
   if(!isLeagueOrFinal&&baseId==='palafin-zero'&&m.spec.id==='palafin-zero'&&m.hp>0){
    m.mightyUntil=this.time+30000
    this.setBattleForm(m,'palafin-hero',owner,'마이티 체인지')
   }
  }
 }
 onRegionEnter(p,z){
  if(!p||!z)return
  if(z.id==='snowfield'||z.weather==='snow'||z.weather==='blizzard'){
   for(const m of p.team)if(m.hp>0&&m.spec.id==='eiscue-noice'){
    this.revertBattleForm(m)
    if(this.observed(p))this.note(m.spec.nameKo+'의 아이스페이스가 복구되었다!',null,p)
   }
  }
 }
 potionDrop(ids=["potion","super-potion","hyper-potion"]){
  const [,normal,superChance]=phase(this.g.exploration.potions,this.time)
  const roll=this.random()*100
  return ids[roll<normal?0:roll<normal+superChance?1:2]
 }
 candyDrop(ids=["exp-candy-xs","exp-candy-s","exp-candy-m","exp-candy-l"]){
  const [,xs,s,m]=phase(this.g.exploration.candies,this.time)
  const roll=this.random()*100
  return ids[roll<xs?0:roll<xs+s?1:roll<xs+s+m?2:3]
 }
 awardEv(p,victim,mult){
  const yieldMap=victim?.spec?.evYield
  if(!yieldMap||!(mult>0))return ''
  const cfg=this.d.rules.growth?.effortValues||{maxPerStat:252,maxTotal:510}
  const keys=['H','A','B','C','D','S']
  let anyGained=false
  for(const m of living(p)){
   m.ev??={H:0,A:0,B:0,C:0,D:0,S:0}
   let sum=m.ev.H+m.ev.A+m.ev.B+m.ev.C+m.ev.D+m.ev.S
   let changed=false
   for(const k of keys){
    const y=yieldMap[k]||0
    if(!y)continue
    const add=Math.min(y*mult,cfg.maxPerStat-m.ev[k],cfg.maxTotal-sum)
    if(add>0){m.ev[k]+=add;sum+=add;changed=true;anyGained=true}
   }
   if(changed)this.refresh(m)
  }
  if(!anyGained)return ''
  return keys.filter(k=>yieldMap[k]>0).map(k=>evStatLabels[k]+'+'+(yieldMap[k]*mult)).join(' ')
 }
 defeatXp(victim){return Math.round(victim.level*(4+(victim.spec.originalBaseExperience||0)/14))}
 rewardDefeat(p,victim,finisher,evMult){
  const xp=this.defeatXp(victim)
  for(const m of p.team)this.gain(m,xp+(m===finisher?Math.round(xp*this.g.exploration.xp.finisherBonus):0))
  const mult=evMult??(this.d.rules.growth?.effortValues?.multipliers?.wild??4)
  const evText=this.awardEv(p,victim,mult)
  if(this.observed(p))this.note(victim.spec.nameKo+' KO  +'+xp+' XP'+(finisher?' · '+finisher.spec.nameKo+' +'+Math.round(xp*this.g.exploration.xp.finisherBonus):'')+(evText?' · 노력치 '+evText:''),null,p)
 }
 xp(p,n,exclude){
  p.team.forEach((m,i)=>{if(m!==exclude)this.gain(m,n)})
 }
 evolutions(p,m,item=null){
  if(!m?.hp||m.megaForm)return []
  return (this.d.evolutionsByFrom.get(m.spec.id)||[]).filter(e=>{
   const c=e.condition
   return e.itemId===item&&e.minLevel<=m.level&&(!c.gender||c.gender===m.gender)&&
    (!c.regionIds||c.regionIds.includes(p.region.id))&&!c.excludedRegionIds?.includes(p.region.id)&&
    (c.calculatedAttackVsDefense===undefined||Math.sign(m.stat.A-m.stat.B)===c.calculatedAttackVsDefense)
  })
 }
 evolve(p,m,edge){
  m.formBaseSpec=null;m.mightyUntil=null
  m.spec=this.d.pokemonById.get(edge.to)
  this.refresh(m)
  if(p.stats)p.stats.evolutions++
  if(this.observed(p)){p.evolution={species:m.spec,until:this.time+1400};this.scenes.push({kind:'cry',spec:m.spec,audience:[p.i]});this.note(m.spec.nameKo+' 진화!','evolve',p)}
  this.applyMegaState(p,m)
 }
 applyMegaState(p,m,quiet=false){
  if(!m||!this.d.megasByStoneId)return false
  const base=m.baseSpec||m.spec
  const mega=m.held&&this.d.megasByStoneId.get(m.held)
  const canMega=mega&&mega.baseId===base.id&&!p.team.some(x=>x!==m&&x.megaForm)
  if(canMega){
   if(m.spec.id===mega.id&&m.megaForm)return false
   m.baseSpec=base
   m.spec=mega
   m.megaForm=mega.form||'mega'
   this.refresh(m)
   if(!quiet&&this.observed(p)){
    p.evolution={species:m.spec,until:this.time+1400}
    this.scenes.push({kind:'cry',spec:m.spec,audience:[p.i]})
    this.note(base.nameKo+' → '+mega.nameKo+' 메가진화!','evolve',p)
   }
   return true
  }
  if(m.baseSpec){
   const prevName=m.spec.nameKo
   m.spec=m.baseSpec
   m.baseSpec=null
   m.megaForm=null
   this.refresh(m)
   if(!quiet&&this.observed(p))this.note(prevName+' → '+m.spec.nameKo+' 폼 복원',null,p)
   return true
  }
  return false
 }
 pickSmartMegaStone(p,z){
  const ready=[...new Set(p.team.flatMap(m=>(this.d.megasByBaseId?.get(m.baseSpec?.id||m.spec.id)||[]).map(mg=>mg.stoneId)))]
  if(ready.length){
   const fresh=ready.filter(id=>!p.bag[id]&&!p.team.some(x=>x.held===id))
   return this.pick(fresh.length?fresh:ready)
  }
  const regional=this.d.items.filter(t=>t.category==='megaStone'&&t.dropRegionIds.includes(z.id)).map(t=>t.id)
  return regional.length?this.pick(regional):null
 }
 add(p,id,reward=false){
  if(count(p)>=24){
   if(reward)p.pending.push(id)
   if(this.observed(p))this.note(reward?'가방이 비면 보상 수령':'가방이 가득 찼다',null,p)
   return
  }
  p.bag[id]=(p.bag[id]||0)+1
  if(this.observed(p))this.note(this.d.itemsById.get(id).nameKo+' 획득','loot',p)
 }
 consume(p,id,force=false){
  if(!p.bag[id])return false
  if(!force&&this.d.itemsById.get(id)?.category==='badge')return false
  if(!--p.bag[id])delete p.bag[id]
  return true
 }
 syncBadges(p){
  for(const m of p.team)m.badgeType=p.badgeType||null
 }
 shopPrice(t){
  return Math.round((t?.price||0)*(this.faction?.id==='rocket'?.8:1))
 }
 cure(m,list){
  for(const s of Object.keys(m.status))if(list.includes(s)||list.includes(this.d.rules.statuses[s].slot))delete m.status[s]
 }
 stock(p){
  const local=[...p.region.drops.common,...p.region.drops.rare]
  return this.d.items.filter(t=>!['treasure','badge'].includes(t.category)&&(t.shopStage?this.stage>=t.shopStage:local.some(e=>e.itemId===t.id&&e.minElapsedMs<=this.time)))
 }
 trade(p,id,buy){
  const t=this.d.itemsById.get(id)
  if(!t||t.category==='badge'||this.round||this.done||p.fight||p.regionEvent||p.busy&&p.busy.kind!=='search')return
  const price=this.shopPrice(t)
  if(buy){
   if(!this.stock(p).includes(t)||p.coins<price||count(p)>=24)return
   p.coins-=price
   if(p.stats)p.stats.coinsSpent+=price
   this.add(p,id)
  }else if(p.bag[id]){
   this.consume(p,id)
   p.coins+=t.sell
   if(p.stats)p.stats.coinsEarned+=t.sell
   if(this.observed(p))this.note(t.nameKo+' 판매 +'+t.sell,null,p)
  }
 }
 sellTreasures(p){
  if(this.round||this.done||p.fight||p.regionEvent||p.busy&&p.busy.kind!=='search')return 0
  let totalCoins=0,totalCount=0
  for(const [id,qty] of Object.entries(p.bag)){
   const item=this.d.itemsById.get(id)
   if(item?.category==='treasure'&&qty>0){
    totalCoins+=item.sell*qty
    totalCount+=qty
    delete p.bag[id]
   }
  }
  if(!totalCount)return 0
  p.coins+=totalCoins
  if(p.stats)p.stats.coinsEarned+=totalCoins
  if(this.observed(p))this.note('환금 아이템 '+totalCount+'개 일괄 판매 +'+totalCoins+' P','buy',p)
  return totalCoins
 }
 usable(p,m,id){
  const it=this.d.itemsById.get(id)
  if(!it||!p.bag[id])return false
  if(it.effect?.kind==='fly')return !!(m&&this.zones.includes(m)&&!m.closed&&m!==p.region&&!(p.bound>this.time&&!p.region.closed))
  if(!p.team.includes(m)||['treasure','badge'].includes(it.category))return false
  if(it.effect.kind==="revive")return !m.hp
  if(!m.hp)return false
  if(it.category==="mint")return true
  const e=it.effect
  if(it.alternateUse||e.kind==='evolve')return !!this.evolutions(p,m,id).length
  const cures=Object.keys(m.status).some(s=>[s,this.d.rules.statuses[s].slot].some(k=>(e.cures||e.clear||[]).includes(k)))
  if(e.kind==='autoHeal')return m.hp<m.max
  if(e.kind==='autoCure')return cures
  if(e.kind==='heal')return m.hp<m.max||cures
  if(e.kind==='clearStatus')return cures
  if(e.kind==='gainExperience')return m.level<this.g.levelCurve.cap
  return e.kind==='changeNatureModifiers'
 }
 use(p,m,id,nature,amount=1){
  if(!this.usable(p,m,id))return
  const e=this.d.itemsById.get(id).effect
  if(e.kind==='fly'){
   this.consume(p,id)
   if(p.stats)p.stats.itemsUsed++
   p.traces.clear();for(const u of this.players)u.traces.delete(p)
   p.region=m
   this.onRegionEnter(p,m)
   this.noise(p,'moveArrival')
   if(this.observed(p))this.note('공중날기로 '+m.nameKo+'에 도착했다!','flee',p)
   return
  }
  const before=m.hp
  const edge=this.evolutions(p,m,id)[0]
  if(e.kind==='nature'){
   if(!this.d.natures.includes(nature))return
   m.nature=nature
   this.refresh(m)
  }else if(e.kind==='attackMode')m.physical=!m.physical
  else if(e.kind==='revive'){m.hp=Math.max(1,Math.floor(m.max*e.ratio));m.status={};m.faintedAt=null}
  else if(edge)this.evolve(p,m,edge)
  else if(e.kind==='autoHeal')m.hp=Math.min(m.max,m.hp+ratio(m,e.hpRatio))
  else if(e.kind==='heal'){
   m.hp=Math.min(m.max,m.hp+(e.hp??m.max))
   this.cure(m,e.clear)
  }else if(e.cures)this.cure(m,e.cures)
  else if(e.amount){
   const n=Math.max(1,Math.min(Math.floor(amount||1),p.bag[id]||0))
   let used=0
   while(used<n&&m.level<this.g.levelCurve.cap){
    this.gain(m,e.amount);this.consume(p,id);used++
   }
   if(!used)return
   if(p.stats)p.stats.itemsUsed+=used
   if(m.hp>before)this.scenes.push({kind:'heal',uid:m.uid,audience:p.fight?p.fight.players.map(member=>member.i):[p.i]})
   this.noise(p,'manualItemCompleted')
   if(this.observed(p))this.note(this.d.itemsById.get(id).nameKo+(used>1?' ×'+used:'')+' 사용',null,p)
   return
  }else if(e.natureId){
   m.nature=this.d.natures.find(n=>n.id===e.natureId)
   this.refresh(m)
  }
  this.syncHpForms(m,p)
  this.consume(p,id)
  if(p.stats)p.stats.itemsUsed++
  if(this.round||p.fight?.league){
   const itemObj=this.d.itemsById.get(id)
   this.scenes.push({kind:'heal',uid:m.uid,seat:p.i,owner:p.name,itemName:itemObj.nameKo,itemIcon:itemObj.icon,spec:m.spec,before,after:m.hp,max:m.max,audience:this.round?this.players.map(x=>x.i):p.fight.players.map(x=>x.i)})
  }else if(m.hp>before){
   this.scenes.push({kind:'heal',uid:m.uid,audience:p.fight?p.fight.players.map(member=>member.i):[p.i]})
  }
  this.noise(p,'manualItemCompleted')
  if(this.observed(p)&&m.hp<=before)this.note(this.d.itemsById.get(id).nameKo+' 사용',null,p)
 }
 equip(p,m,id,interruptSearch=false){
  if(p.busy&&p.busy.kind!=='search'||p.fight||p.regionEvent||this.round||!p.team.includes(m))return false
  if(id&&(!p.bag[id]||!this.d.itemsById.get(id)?.held))return false
  if((!id||m.held)&&count(p)>=(id?25:24))return false
  const mega=id&&this.d.megasByStoneId?.get(id)
  if(mega&&mega.baseId===(m.baseSpec?.id||m.spec.id)&&p.team.some(x=>x!==m&&x.megaForm)){
   if(this.observed(p))this.note('한 파티에는 메가진화 포켓몬을 최대 1마리만 둘 수 있다!','error',p)
   return false
  }
  if(interruptSearch&&p.busy?.kind==='search')p.busy=null
  if(id)this.consume(p,id)
  if(m.held)this.add(p,m.held)
  m.held=id
  m.healAt=this.time+15000
  if(id==='shed-shell')delete m.status.trap
  this.applyMegaState(p,m)
  return true
 }
 noise(p,kind){
  const chance=this.g.noise.chance[kind]
  if(chance<1&&this.random()>=chance*(p.hidden>this.time?.2:1))return
  const active=this.noises.find(n=>n.player===p.i&&n.region===p.region)
  if(active)active.until=this.time+10000
  else this.noises.push({player:p.i,region:p.region,until:this.time+10000})
 }
 order(p,kind,target,item,amount=1){
  if(kind==='give')return this.equip(p,target,item,true)
  if(!this.action(p,kind,target,item,true,amount))this.note('지금은 실행할 수 없다.',null,p)
 }
 swapParty(p,from,to){
  if(this.done||this.round||p.fight||p.regionEvent||p.busy&&p.busy.kind!=='search'||from===to)return false
  if(!p.team[from]||to<0||to>=6||p.team[from].status.trap||p.team[to]?.status.trap)return false
  if(to>=p.team.length)p.team.push(p.team.splice(from,1)[0])
  else [p.team[from],p.team[to]]=[p.team[to],p.team[from]]
  return true
 }
 action(p,kind,target,item,interruptSearch=false,amount=1){
  if(this.finalPending&&!this.round&&!(kind==='move'&&target&&!target.closed))return false
  if(this.done||this.round||p.regionEvent||p.busy&&!(interruptSearch&&p.busy.kind==='search')||p.fight||!total(p))return false
  let duration=this.g.actions.definitions[kind]?.durationMs
  if(kind==='move'&&(!target||!p.region.neighborIds.includes(target.id)||p.bound>this.time&&!p.region.closed))return false
  if(kind==='useItem'){
   if(!this.usable(p,target,item))return false
   const it=this.d.itemsById.get(item)
   duration=it.manualUseMs||it.alternateUse?.manualUseMs||it.berryUseMs
  }
  if(!duration)return false
  p.busy={kind,target,item,amount:Math.max(1,Math.floor(amount||1)),start:this.time,end:this.time+duration}
  return true
 }
 complete(p){
  const a=p.busy
  p.busy=null
  if(a.kind==='move'){
   if(p.stats)p.stats.moves++
   {p.traces.clear();for(const u of this.players)u.traces.delete(p);p.region=a.target;this.onRegionEnter(p,a.target);this.noise(p,'moveArrival');if(this.observed(p))this.note(p.region.nameKo+'에 도착했다!',null,p)}
  }else{
   if(a.kind==='useItem')this.use(p,a.target,a.item,undefined,a.amount||1)
   else if(a.kind==='stealth'){p.hidden=this.time+30000;if(this.observed(p))this.note('몸을 숨겼다! 30초 동안 발견 확률이 낮아진다.',null,p)}
   else{
    if(p.stats)p.stats.searches++
    this.search(p)
   }
  }
 }
 isRaidZone(z){return !!(this.gmaxRaid&&this.gmaxRaid.mon?.hp>0&&this.gmaxRaid.region===z)}
 search(p){
  if(this.tutorialScripted&&typeof this.tutorialSearchHook==='function'){this.tutorialSearchHook(p);return}
  if(this.finalPending)return
  this.xp(p,phase(this.g.exploration.xp.baseByElapsed,this.time)[1])
  const z=p.region
  if(this.isRaidZone(z)){
   if(this.observed(p))this.note('폭주 거다이맥스 레이드 진행 중! 거다이맥스 보스에게 도전하세요.',null,p)
   return
  }
  if(!(p.rest>this.time)&&this.time>=30000&&p.hidden<=this.time){
   const hit=this.alive.filter(q=>{
    if(p===q||q.rest>this.time||q.fight||q.regionEvent?.kind==='captureSwap'||q.region!==z)return false
    const chance=p.traces.has(q)?(q.traces.has(p)?.9:.65):.25
    return this.random()<chance*(q.hidden>this.time?.2:1)
   })
   if(hit.length){const seen=hit.filter(q=>p.traces.has(q));return this.encounter(p,this.pick(seen.length?seen:hit))}
  }
  const pool=this.wild.filter(m=>m.region===z&&m.hp&&!m.lock&&m.expiry>this.time)
  const event=pool.find(m=>m.event)
  const eventPresent=this.wild.some(m=>m.event&&m.region===z&&m.hp&&m.expiry>this.time)
  if(this.time>=30000&&!eventPresent&&!p.regionEvent&&this.tryRegionEvent(p,z))return
  const localVillains=(this.villains||[]).filter(v=>v.region===z&&!v.lock&&!(v.fleeCd?.[p.i]>this.time)&&living(v).length)
  if(this.time>=45000&&!eventPresent&&localVillains.length&&this.random()<.35)return this.encounterVillain(p,this.pick(localVillains))
  const known=eventPresent?[]:pool.filter(m=>p.traces.has(m)&&!m.event);if(known.length&&this.random()<.65)return this.encounter(p,null,this.pick(known))
  let result=this.key(this.g.exploration.weights)
  if(eventPresent&&!event&&result.startsWith('wild'))result=result.replace('wild','loot')
  const rare=result.endsWith('Rare')
  if(result.startsWith('wild')){
   const ordinary=eventPresent?[]:pool.filter(m=>!m.event)
   const tier=ordinary.filter(m=>['rare','apex'].includes(m.spec.rarity)===rare)
   const wild=event||this.pick(tier.length?tier:ordinary)
   if(wild)return this.encounter(p,null,wild)
  }else if(result.startsWith('loot')){
   const stoneChance=this.megaDropChance??.025
   if(this.time>=60000&&count(p)<24&&this.random()<stoneChance){
    const stone=this.pickSmartMegaStone(p,z)
    if(stone){
     this.noise(p,'itemFound')
     this.add(p,stone)
     if(this.observed(p))this.scenes.push({kind:'loot',id:stone,audience:[p.i]})
     return
    }
   }
   const drop=this.weighted(z.drops[rare?'rare':'common'].filter(e=>e.minElapsedMs<=this.time))||this.weighted(z.drops.common.filter(e=>e.minElapsedMs<=this.time))
   if(drop){
    this.noise(p,'itemFound')
    let id=drop.itemId
    if(id==='potion')id=this.potionDrop()
    if(id==='poke-ball')id=this.potionDrop(['poke-ball','great-ball','ultra-ball'])
    if(id==='exp-candy-xs'||id==='exp-candy-s')id=this.candyDrop()
    if(this.faction?.id==='plasma'&&!['poke-ball','great-ball','ultra-ball'].includes(id)&&!id.startsWith('exp-candy')&&this.random()<.12)id=this.potionDrop(['poke-ball','great-ball','ultra-ball'])
    const fits=count(p)<24
    this.add(p,id)
    if(this.observed(p)&&fits)this.scenes.push({kind:'loot',id,audience:[p.i]})
    return
   }
  }
  if(this.observed(p))this.note('흔적을 찾지 못했다',null,p)
 }
 tryRegionEvent(p,z){
  p.eventCd??={}
  if((p.eventCd[z.id]||0)>this.time)return false
  if(z.id==='hospital'&&p.team.some(m=>!m.hp||m.hp<m.max||Object.keys(m.status).length)&&this.random()<.22){
   p.regionEvent={kind:'nurseJoy',regionId:z.id,deadline:this.time+12000,title:'폐병원의 간호순',text:'간호순과 낡은 포켓몬 회복장치를 발견했다. 상태가 나빠 한 마리의 포켓몬만 사용할 수 있을 것 같다.'}
   p.busy=null;p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
   if(this.observed(p))this.note('폐병원 · 간호순과 회복장치를 발견했다!','menu',p)
   return true
  }
  if(z.id==='laboratory'&&!p.sycamoreDone&&living(p).length&&this.time>=120000&&this.random()<.22){
   p.regionEvent={kind:'sycamore',regionId:z.id,deadline:this.time+12000,title:'플라타느 박사의 시험',text:'플라타느 박사가 메가진화 포켓몬으로 배틀을 신청해 왔다! 승리 시 메가스톤(없다면 박사의 메가진화 포켓몬+스톤)을 획득한다.'}
   p.busy=null;p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
   if(this.observed(p))this.note('연구소 · 플라타느 박사를 만났다!','menu',p)
   return true
  }
  if(z.id==='laboratory'&&living(p).length&&this.random()<.14){
   p.regionEvent={kind:'labTerminal',regionId:z.id,deadline:this.time+10000,title:'성향 실험 단말기',text:'미완성 실험 단말기를 발견했다! 1마리의 물리·특수 성향을 전환하거나 파티 경험치를 획득할 수 있다.'}
   p.busy=null;p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
   if(this.observed(p))this.note('연구소 · 미완성 실험 단말기를 발견했다!','menu',p)
   return true
  }
  if(z.id==='plaza'&&this.random()<.14){
   const coins=80+Math.floor(this.random()*41)
   p.coins+=coins
   const pool=['great-ball','super-potion','full-heal','poke-ball','potion'].filter(id=>this.d.itemsById.has(id))
   const gift=pool.length&&count(p)<24?this.pick(pool):null
   if(gift){this.add(p,gift);if(this.observed(p))this.scenes.push({kind:'loot',id:gift,audience:[p.i]})}
   this.noise(p,'itemFound')
   p.eventCd.plaza=this.time+120000
   if(this.observed(p))this.note('중앙 광장 · 분실 보급 트렁크 발견! +'+coins+' P'+(gift?' · '+this.d.itemsById.get(gift).nameKo:''),'loot',p)
   return true
  }
  if(z.id==='meadow'&&living(p).length&&this.random()<.14){
   for(const m of p.team.slice(0,3))if(m.hp>0){
    const heal=Math.max(1,Math.floor(m.max*.2))
    m.hp=Math.min(m.max,m.hp+heal)
   }
   this.xp(p,40)
   p.eventCd.meadow=this.time+120000
   const lead=p.team.find(m=>m.hp>0)
   if(this.observed(p)){if(lead)this.scenes.push({kind:'heal',uid:lead.uid,audience:[p.i]});this.note('초원 · 달콤한 쉼터에서 휴식! 선출 체력 20% 회복 · +40 XP','heal',p)}
   return true
  }
  if(z.id==='dojo'&&living(p).length&&this.random()<.14){
   this.xp(p,120)
   const evText=this.awardEv(p,{spec:{evYield:{H:0,A:1,B:0,C:0,D:0,S:1}}},4)
   this.noise(p,'moveArrival')
   p.eventCd.dojo=this.time+120000
   if(this.observed(p))this.note('격투 도장 · 수련 샌드백 특훈! +120 XP'+(evText?' · 노력치 '+evText:''),'ready',p)
   return true
  }
  return false
 }
 resolveRegionEvent(p,choice){
  const ev=p.regionEvent
  if(!ev)return false
  p.regionEvent=null
  p.eventCd??={}
  if(ev.kind==='nurseJoy'){
   if(choice?.kind==='cancel'){
    p.eventCd[ev.regionId]=this.time+30000
    if(this.observed(p))this.note('간호순의 회복장치 사용을 취소했다.',null,p)
    return true
   }
   const eligible=p.team.filter(m=>!m.hp||m.hp<m.max||Object.keys(m.status).length)
   let target=choice?.uid!=null?p.team.find(m=>m.uid===choice.uid):null
   if(target&&!eligible.includes(target))target=null
   if(!target){
    target=[...eligible].sort((a,b)=>Number(!b.hp)-Number(!a.hp)||a.hp/a.max-b.hp/b.max||b.level-a.level)[0]
   }
   p.eventCd[ev.regionId]=this.time+90000
   if(!target)return false
   const revived=!target.hp
   target.hp=revived?Math.max(1,Math.floor(target.max*.5)):target.max
   target.status={};target.faintedAt=null
   this.syncHpForms(target,p)
   this.noise(p,'manualItemCompleted')
   if(this.observed(p)){
    this.scenes.push({kind:'heal',uid:target.uid,audience:[p.i]})
    this.note(target.spec.nameKo+(revived?'이(가) 회복장치로 부활했다! (HP 50%)':'이(가) 회복장치로 완전 회복했다!'),'heal',p)
   }
   return true
  }
  if(ev.kind==='labTerminal'){
   if(choice?.kind==='cancel'){
    p.eventCd[ev.regionId]=this.time+30000
    if(this.observed(p))this.note('실험 단말기 조작을 취소했다.',null,p)
    return true
   }
   p.eventCd[ev.regionId]=this.time+120000
   if(choice?.kind==='flip'){
    const m=p.team.find(x=>x.uid===choice.uid&&x.hp>0)
    if(m){
     m.physical=!m.physical
     if(this.observed(p))this.note(m.spec.nameKo+'의 성향이 '+(m.physical?'물리':'특수')+'(으)로 변환되었다!','ready',p)
     return true
    }
   }
   this.xp(p,350)
   if(this.observed(p))this.note('실험 단말기 가동! 생존 파티 전원 +350 XP','ready',p)
   return true
  }
  if(ev.kind==='sycamore'){
   if(choice?.kind!=='challenge'){
    p.eventCd[ev.regionId]=this.time+45000
    if(this.observed(p))this.note('플라타느 박사의 시험을 정중히 사양했다.',null,p)
    return true
   }
   const pool=(this.d.megas||[]).filter(m=>!m.legendary&&!m.mythical)
   const chosen=this.pick(pool)
   if(!chosen)return false
   p.sycamoreDone=true
   p.eventCd[ev.regionId]=this.time+45000
   const [,min,max]=phase(this.g.wild.levelBands,this.time)
   const lv=Math.max(24,Math.min(this.g.levelCurve.cap,Math.round((min+max)/2)+4))
   const sycWild=Object.assign(this.create(chosen.id,lv,{held:null}),{
    region:p.region,expiry:this.time+180000,noCapture:true,noFlee:true,
    sycamore:{baseId:chosen.baseId,megaId:chosen.id,stoneId:chosen.stoneId}
   })
   if(this.observed(p))this.note('플라타느 박사의 '+chosen.nameKo+'과(와) 시합 개시!','battle',p)
   this.encounter(p,null,sycWild)
   return true
  }
  if(ev.kind==='captureSwap'){
   if(choice?.kind==='capture-swap'&&choice.uid!=null){
    const idx=p.team.findIndex(m=>m.uid===choice.uid)
    if(idx<0||(p.team[idx].hp>0&&p.team[idx].status?.trap)){p.regionEvent=ev;return false}
    const out=p.team[idx]
    let heldNote=''
    if(out.held){
     const hName=this.d.itemsById.get(out.held)?.nameKo||'도구'
     if(count(p)<24){this.add(p,out.held,true);heldNote=' ('+hName+' 회수)'}
     else heldNote=' ('+hName+' 소실)'
    }
    p.team[idx]=ev.captured
    this.syncBadges(p)
    if(this.observed(p))this.note(out.spec.nameKo+' 대신 '+ev.captured.spec.nameKo+'이(가) 파티에 합류했다!'+heldNote,'capture',p)
    return true
   }
   if(this.observed(p))this.note(ev.captured.spec.nameKo+'을(를) 자연으로 놓아주었다.',null,p)
   return true
  }
  if(ev.kind==='sycamoreAdopt'){
   const rw=ev.reward
   if(choice?.kind==='adopt'&&rw){
    const slot=choice.uid!=null?p.team.findIndex(m=>m.uid===choice.uid&&(!m.hp||!m.status?.trap)):-1
    const idx=slot>=0?slot:p.team.findIndex(m=>!m.hp||!m.status?.trap)
    if(idx>=0){
     const adopted=this.create(rw.baseId,rw.level,{held:null})
     p.team[idx]=adopted
     this.syncBadges(p)
     if(this.observed(p))this.note(adopted.spec.nameKo+'이(가) 파티에 합류했다!','capture',p)
     return true
    }
   }
   if(this.observed(p))this.note('포켓몬 합류를 포기하고 메가스톤만 보관했다.',null,p)
   return true
  }
  return false
 }
 encounter(p,q,wild){
  if(this.finalPending)return
  const f={players:q?[p,q]:[p],wild,deadline:this.time+(this.tutorialScripted?999999:10000),start:this.time,sequence:0,basePower:this.basePower()}
  if(wild){
   wild.lock=f
   if(!wild.event&&!wild.ub&&!wild.sycamore&&!this.tutorialScripted){
    const idleMs=this.g.wild.population.idleDespawnMs??120000
    wild.lastEncounterAt=this.time;wild.expiry=this.time+idleMs
   }
  }
  if(f.players.some(u=>this.observed(u))){
   this.scenes.push({kind:wild?'wild':'vs',wild,foe:f.players.find(x=>x.i),foeSpecs:wild?null:f.players.map(u=>[u.i,(u.team.find(m=>m.hp)||u.team[0])?.spec]),audience:f.players.map(x=>x.i)})
   if(!wild&&q)this.scenes.push({kind:'sendout',nearSpec:(p.team.find(m=>m.hp)||p.team[0])?.spec,farSpec:(q.team.find(m=>m.hp)||q.team[0])?.spec,nearSeat:p.i,farSeat:q.i,nearName:p.name,farName:q.name,audience:[p.i,q.i]})
  }
  this.noise(p,wild?'wildStart':'pvpStart')
  for(const u of f.players){
   if(this.observed(u))this.note((u.busy?'시전 중단 · ':'')+(wild?wild.spec.nameKo:q===u?p.name:q.name)+' 조우!','encounter',u)
   Object.assign(u,{fight:f,busy:null,regionEvent:null,hidden:0,next:null,choice:null,think:this.time+(this.tutorialScripted&&!u.human?0:(u.ai?.reactionMs??this.decisionMs))})
  }
 }
 endFight(f,track=false){
  if(f.wild){
   f.wild.lock=null
   if(f.wild.status)delete f.wild.status.trap
   if(!f.wild.event&&!f.wild.ub&&!f.wild.sycamore&&!this.tutorialScripted&&f.wild.hp>0){
    const idleMs=this.g.wild.population.idleDespawnMs??120000
    f.wild.lastEncounterAt=this.time;f.wild.expiry=this.time+idleMs
   }
  }
  if(f.villain)f.villain.lock=null
  if(f.league?.role==='champion')this.championActive=false
  if(f.league?.role==='gym'){
   const slot=this.activeGyms?.find(g=>g.gymId===f.league.id)
   if(slot&&slot.lockedBy===f.players[0]?.i)slot.lockedBy=null
  }
  for(const p of f.players){
   p.fight=null;p.choice=null;p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
   if(!f.wild&&!f.league)p.rest=this.time+5000
   const seen=f.wild||f.players.find(q=>q!==p)
   if(seen&&!seen.event&&(f.wild?this.wild.includes(seen):total(seen)))p.traces.add(seen)
  }
  for(const m of [...f.players.flatMap(u=>u.team),...(f.wild?[f.wild]:[]),...(f.league?.team||[]),...(f.villain?.team||[])]){
   if(m.spec.id==='aegislash-blade'||m.spec.id==='zygarde-complete'||m.spec.id==='terapagos-terastal'||m.spec.id==='terapagos-stellar'||(f.league&&m.spec.id==='palafin-hero')){
    if(m.spec.id==='palafin-hero')m.mightyUntil=null
    this.revertBattleForm(m)
   }
  }
 }
 rewardElimination(owner,other){
  if(other.paidOut||living(other).length)return
  other.paidOut=true
  const price=id=>this.d.itemsById.get(id)?.sell||0
  const bag=Object.entries(other.bag).reduce((sum,[id,n])=>sum+price(id)*n,0)
  const equipment=other.team.reduce((sum,m)=>sum+price(m.held),0)
  const base=bag+equipment+other.pending.reduce((sum,id)=>sum+price(id),0)
  const reward=Math.round(base*(this.faction?.id==='rocket'?1.4:1))
  owner.coins+=reward
  if(owner?.stats){owner.stats.pvpKo++;owner.stats.coinsEarned+=reward}
  other.outCause=owner.name+'에게 패배'
  this.note(owner.name+' · '+other.name+' 탈락 보상 +'+reward+' P')
 }
 rate(m,id,p=this.me){
  if(this.tutorialScripted&&m.tutorialGuaranteedCatch)return 1
  const lead=p?.fight?.lastLead
  const active=lead?.hp&&p.team.slice(0,3).includes(lead)?lead:p?.team.find(x=>x.hp)
  const bonus=1+clamp(((active?.level??m.level)-m.level)*.02,0,.3)
  const base=this.d.itemsById.get(id).effect.chanceByRarity[m.spec.rarity]
  const plasma=this.faction?.id==='plasma'?1.2:1
  const eventMult=this.g.wild.capture.rate.eventMultiplier??.45
  return clamp(base*plasma*clamp((m.spec.originalCaptureRate/120)**.25,.55,1.15)*(1+.35*(1-m.hp/m.max))*(m.event?eventMult:1)*bonus,.03,.98)
 }
 choose(p,choice){
  const f=p.fight
  if(f?.league)return this.chooseLeague(p,choice)
  if(!f||p.choice||this.done)return false
  if(choice.kind==='flee'&&f.wild){
   if(f.wild.noFlee){if(this.observed(p))this.note('도망칠 수 없는 상대다!','error',p);return false}
   if(this.observed(p))this.note('무사히 도망쳤다!',null,p);this.endFight(f);return true
  }
  if(choice.kind==='ball'){
   if(!f.wild||f.wild.noCapture||!p.bag[choice.id]||this.d.itemsById.get(choice.id)?.category!=='ball')return false
   if(p.team.length===6){
    if(choice.replace){if(!p.team.includes(choice.replace)||choice.replace.hp&&choice.replace.status.trap)return false}
    else if(!p.human)return false
   }
  }else if(!p.team.slice(0,3).includes(choice.m)||!choice.m.hp)return false
  if(f.wild&&choice.kind==="attack")f.lastLead=choice.m
  p.choice=choice
  if(f.players.every(u=>u.choice))this.resolve(f)
  return true
 }
 resolve(f){
  if(f.league)return this.resolveLeague(f)
  if(f.villain)return this.resolveVillain(f)
  const [p,q]=f.players,w=f.wild
  const a=p.choice||{}
  const selected=u=>u.choice?.m?.hp?u.choice.m:
   w&&a.kind!=='ball'&&f.lastLead?.hp&&u.team.slice(0,3).includes(f.lastLead)?f.lastLead:living(u)[0]
  if(!selected(p)||q&&!selected(q))return this.endFight(f)
  let caught=false,finisher=null
  if(w&&a.kind==='ball'){
   this.consume(p,a.id)
   caught=(this.tutorialScripted&&w.tutorialGuaranteedCatch)?true:this.random()<this.rate(w,a.id,p)
   if(this.observed(p))this.scenes.push({kind:'throw',wild:w,ball:a.id,caught,audience:[p.i]})
   if(!caught&&this.observed(p))this.note('볼에서 빠져나왔다!','cancel',p)
  }else{
   const left=selected(p),right=w||selected(q)
   this.prepareExchangeForms([[left,p],[right,q]],false)
   const pair=[[left,right,p,q],[right,left,q,p]]
   const delta=this.initiative(left)-this.initiative(right)
   if(delta<0||!delta&&this.random()<.5)pair.reverse()
   if(!w)this.noise(p,'pvpExchange')
   for(const [i,[m,n,owner,other]] of pair.entries()){
    const directKO=this.hit(m,n,p.region,owner,other,i===0,f.players.some(u=>this.observed(u)),f.basePower)
    if(w&&directKO&&n===w)finisher=m
   }
   this.chip([left,right],p.region)
   this.finishExchangeForms([[left,p],[right,q]],false)
   if(f.players.some(u=>this.observed(u))&&!this.scenes.some(s=>s.kind==='hit'))this.note('서로 공격할 수 없었다!',null,f.players.filter(u=>this.observed(u)))
  }
  if(!w){this.endFight(f,true);return}
  if(caught||!w.hp){
   const xp=this.defeatXp(w)
   const catchXp=this.faction?.id==='plasma'?Math.round(xp*1.25):xp
   const evCfg=this.d.rules.growth?.effortValues?.multipliers||{wild:4,trainer:8,boss:12}
   if(caught)this.xp(p,catchXp,a.replace);else this.rewardDefeat(p,w,finisher,(w.event||w.sycamore)?evCfg.boss:evCfg.wild)
   this.wild=this.wild.filter(x=>x!==w)
   this.noise(p,caught?'wildCapture':'wildKnockout')
   if(w.sycamore){
    p.sycamoreDone=true
    const chains=new Set(p.team.map(m=>(m.baseSpec||m.spec).evolutionChainId))
    const chainMegas=(this.d.megas||[]).filter(mg=>chains.has(mg.evolutionChainId))
    if(chainMegas.length){
     const stones=[...new Set(chainMegas.map(mg=>mg.stoneId))]
     const fresh=stones.filter(id=>!p.bag[id]&&!p.team.some(x=>x.held===id))
     const stoneId=this.pick(fresh.length?fresh:stones)
     this.add(p,stoneId,true)
     if(this.observed(p))this.note('플라타느 박사 승리! '+this.d.itemsById.get(stoneId).nameKo+' 획득!','loot',p)
    }else{
     this.add(p,w.sycamore.stoneId,true)
     if(p.team.length<6){
      const adopted=this.create(w.sycamore.baseId,w.level,{held:null})
      p.team.push(adopted)
      this.syncBadges(p)
      if(this.observed(p))this.note('플라타느 박사 승리! '+adopted.spec.nameKo+' + '+this.d.itemsById.get(w.sycamore.stoneId).nameKo+' 합류!','capture',p)
     }else{
      p.regionEvent={
       kind:'sycamoreAdopt',regionId:p.region.id,deadline:this.time+12000,
       title:'플라타느 박사의 선물',
       text:'메가진화 계열 포켓몬이 없어 박사가 '+this.d.pokemonById.get(w.sycamore.baseId).nameKo+'과(와) '+this.d.itemsById.get(w.sycamore.stoneId).nameKo+'을(를) 건네려 한다. 교체할 포켓몬을 고르자.',
       reward:{baseId:w.sycamore.baseId,megaId:w.sycamore.megaId,stoneId:w.sycamore.stoneId,level:w.level}
      }
      p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
      if(this.observed(p))this.note('플라타느 박사 승리! 영입할 자리를 선택하자.','menu',p)
     }
    }
   }
   if(w.event){
    w.held=null
    if(!caught&&!w.noReward){
     if(w.event.rewardItemId)this.add(p,w.event.rewardItemId,true)
     p.coins+=200
     if(p.stats)p.stats.coinsEarned+=200
     this.xp(p,Math.round(xp*.35))
    }
    const result=caught?'포획':'토벌'
    this.note(p.region.nameKo+' · '+w.spec.nameKo+' '+result+'!','legend')
    this.scenes.push({kind:'legend',region:p.region,species:w.spec,result})
   }
   if(caught){
    w.hp=w.max;w.status={};w.ev={H:0,A:0,B:0,C:0,D:0,S:0};w.faintedAt=null;p.caught++
    if(p.team.length<6){p.team.push(w);this.syncBadges(p)}
    else if(a.replace&&p.team.includes(a.replace)){p.team[p.team.indexOf(a.replace)]=w;this.syncBadges(p)}
    else{
     p.regionEvent={
      kind:'captureSwap',regionId:p.region.id,deadline:this.time+10000,
      title:'포획 성공 · 파티 교체',
      text:w.spec.nameKo+'을(를) 포획했다! 10초 안에 교체할 포켓몬을 선택하거나 놓아주자.',
      captured:w
     }
     p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
    }
   }else{p.kills++;if(p.stats){p.stats.wildKo++;if(w.event)p.stats.legendKo++}}
   if(this.observed(p)&&caught)this.note(w.spec.nameKo+' 포획!'+' +'+catchXp+' XP','capture',p)
   this.endFight(f)
  }else{
   const fleeChance=a.kind==='ball'?(this.g.wild.wildFleeChanceAfterFailedThrow??.45):(this.g.wild.wildFleeChanceAfterExchange??.12)
   const expired=this.time-f.start>=90000||w.expiry<=this.time
   const wantsFlee=!w.noFlee&&!this.tutorialScripted&&this.random()<fleeChance
   if(!w.noFlee&&(expired||(wantsFlee&&!w.status?.trap))){
    if(this.observed(p)){this.note(w.spec.nameKo+'이(가) 도망쳤다!','flee',p);this.scenes.push({kind:'flee',wild:w,audience:[p.i]})}
    this.endFight(f,true)
   }else{
    if(wantsFlee&&w.status?.trap&&this.observed(p))this.note(w.spec.nameKo+'은(는) 구속 상태라 도망칠 수 없었다!','status_trap',p)
    f.deadline=this.time+(this.tutorialScripted?999999:10000);f.sequence++;p.choice=null;p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
   }
  }
 }
 effect(m){return this.d.itemsById.get(m.held)?.effect||{}}
 activeTypes(m){if(m.teraType)return [m.teraType];return this.effect(m).single?m.spec.types.slice(0,1):m.spec.types}
 initiative(m){return this.speed(m)+(m.held==='quick-claw'&&this.random()<.2?100000:0)}
 speed(m){return this.stat(m,'S')*(m.status.paralysis?.5:1)}
 versus(type,n){return this.activeTypes(n).reduce((v,t)=>v*this.d.typesById.get(type).versus[t],1)}
 matchup(m,n){return this.activeTypes(m).reduce((v,t)=>v+this.versus(t,n),0)/this.activeTypes(m).length}
 stat(m,key){
  const e=this.effect(m)
  const boost=e.stats?.includes(key)&&(!e.species||e.species.includes(m.spec.dex))&&(!e.requiresEvolutionEdge||this.d.evolutionsByFrom.has(m.spec.id))
  return m.stat[key]*(boost?e.multiplier:1)
 }
 spawnVillain(forceRank=null){
  const fData=this.faction
  if(!fData||!this.safe.length)return null
  const zones=this.safe.filter(z=>!this.isRaidZone(z))
  const z=this.pick(zones)
  if(!z)return null
  const rank=forceRank||(this.villainDefeats>=16&&this.time>=480000&&!this.villains.some(v=>v.rank==='boss')?'boss':this.villainDefeats>=8&&this.time>=240000&&!this.villains.some(v=>v.rank==='admin')?'admin':'grunt')
  const [,min,max]=phase(this.g.wild.levelBands,this.time),mid=Math.round((min+max)/2)
  let id,nameKo,avatar,bgmTeam=fData.bgmTeam,bgmId='',speciesIds,lv
  if(rank==='grunt'){
   const n=this.time<240000?1:this.time<600000?2:3
   id='grunt-'+this.nextId;nameKo=fData.nameKo+' 조무래기';avatar=this.pick(fData.gruntAvatars)
   speciesIds=Array.from({length:n},()=>this.pick(fData.gruntPool))
   lv=clamp(mid-1,8,this.g.levelCurve.cap)
  }else{
   const pool=rank==='boss'?fData.bosses:fData.admins
   const tmpl=this.pick(pool)
   id=tmpl.id;nameKo=tmpl.nameKo;avatar=tmpl.avatar;bgmTeam=tmpl.bgmTeam||fData.bgmTeam;bgmId=tmpl.bgmId||''
   speciesIds=tmpl.team;lv=clamp(mid+(rank==='boss'?4:2),rank==='boss'?24:16,this.g.levelCurve.cap)
  }
  const v={id,rank,nameKo,avatar,bgmTeam,bgmId,region:z,team:speciesIds.map(s=>this.create(s,lv,{held:null})),lock:null,spawnedAt:this.time}
  this.villains.push(v)
  return v
 }
 encounterVillain(p,v){
  if(this.finalPending||!living(v).length)return false
  this.promoteLiving(v)
  this.noise(p,'pvpStart')
  const ok=this.startLeagueFight(p,{role:'villain',id:v.id,rank:v.rank,bgmTeam:v.bgmTeam,bgmId:v.bgmId,nameKo:v.nameKo,avatar:v.avatar,regionId:p.region.id,team:v.team,villain:v})
  if(ok)v.lock=p.fight
  return ok
 }
 resolveVillain(f){
  return this.resolveLeague(f)
 }
 spawnUb(region=null){
  const pool=this.d.phase4?.ultraBeastIds||[]
  const z=region||this.pick(this.safe.filter(r=>!this.isRaidZone(r)))
  if(!pool.length||!z)return null
  const id=this.pick(pool),[,min,max]=phase(this.g.wild.levelBands,this.time),lv=clamp(Math.round((min+max)/2)+4,26,this.g.levelCurve.cap)
  const mon=Object.assign(this.create(id,lv,{held:null}),{region:z,expiry:this.time+240000,ub:true,noReward:true,event:{pokemonId:id,category:'ultraBeast',rewardItemId:null}})
  this.wild.push(mon)
  this.note(z.nameKo+' · 울트라비스트 '+mon.spec.nameKo+' 출현!','legend')
  this.scenes.push({kind:'legend',region:z,species:mon.spec})
  return mon
 }
 spawnGmaxRaid(region=null,bossId=null){
  const bosses=this.d.phase4?.gmaxBosses||[]
  const z=region||this.pick(this.safe.filter(r=>!this.wild.some(m=>m.event&&m.region===r)))
  const boss=bossId?this.d.gmaxById?.get(bossId):this.pick(bosses)
  if(!z||!boss)return null
  const [,min,max]=phase(this.g.wild.levelBands,this.time),lv=clamp(Math.round((min+max)/2)+5,26,this.g.levelCurve.cap)
  const mon=Object.assign(this.create(boss.id,lv,{held:null}),{gmax:true,physical:this.random()<.5})
  mon.max=Math.max(320,Math.round(mon.max*3.5));mon.hp=mon.max
  this.gmaxRaid={region:z,mon,expiry:this.time+150000,damageByPlayer:{}}
  for(const v of this.villains)if(v.region===z&&!v.lock){
   const alt=v.region.neighborIds.map(nid=>this.zone.get(nid)).find(n=>n&&!n.closed&&!this.isRaidZone(n))
   if(alt)v.region=alt
  }
  this.note(z.nameKo+' · 폭주 '+mon.spec.nameKo+' 거다이맥스 존 개방!','legend')
  this.scenes.push({kind:'legend',region:z,species:mon.spec})
  return this.gmaxRaid
 }
 attackRaid(p){
  const raid=this.gmaxRaid
  if(this.done||this.round||p.fight||p.regionEvent||p.busy&&p.busy.kind!=='search'||!raid||raid.mon.hp<=0||raid.region!==p.region||this.time<(p.raidCd||0))return false
  const lead=p.team.slice(0,3).find(m=>m.hp>0)||living(p)[0]
  if(!lead)return false
  p.busy=null
  p.raidCd=this.time+10000
  const before=raid.mon.hp
  this.prepareExchangeForms([[lead,p],[raid.mon,null]],false)
  this.hit(lead,raid.mon,p.region,p,null,true,this.observed(p),this.basePower())
  const dealt=Math.max(0,before-raid.mon.hp)
  if(p.stats)p.stats.gmaxDmg+=dealt
  raid.damageByPlayer[p.i]=(raid.damageByPlayer[p.i]||0)+dealt
  if(raid.mon.hp>0)this.hit(raid.mon,lead,p.region,null,p,false,this.observed(p),this.basePower())
  this.finishExchangeForms([[lead,p],[raid.mon,null]],false)
  if(raid.mon.hp<=0){
   const evCfg=this.d.rules.growth?.effortValues?.multipliers||{wild:4,trainer:8,boss:12}
   p.coins+=550;this.xp(p,900);this.awardEv(p,raid.mon,evCfg.boss)
   if(p.stats){p.stats.gmaxKo++;p.stats.coinsEarned+=550}
   const reward=this.pickSmartMegaStone(p,p.region)||'max-revive'
   if(reward)this.add(p,reward,true)
   this.add(p,'full-restore',true)
   this.add(p,'exp-candy-l',true)
   const thresh=raid.mon.max*0.08
   for(const [idx,dmg] of Object.entries(raid.damageByPlayer)){
    const q=this.players[+idx]
    if(q&&q!==p&&!q.out&&dmg>=thresh){
     q.coins+=180;this.xp(q,350);this.awardEv(q,raid.mon,evCfg.trainer)
     if(q.stats)q.stats.coinsEarned+=180
     this.add(q,'exp-candy-m',true)
     if(this.observed(q))this.note('거다이맥스 기여 보상! +180 P · +350 XP · 경험사탕M','loot',q)
    }
   }
   this.note(p.region.nameKo+' · '+raid.mon.spec.nameKo+' 토벌! 막타: '+p.name,'legend')
   this.gmaxRaid=null
  }
  return true
 }
 spawnGyms(){
  if(this.gymsSpawned)return this.activeGyms
  this.gymsSpawned=true
  const pool=[...(this.d.phase4?.gymLeaders||[])]
  const picked=[],usedTypes=new Set(),usedRegions=new Set()
  while(picked.length<4&&pool.length){
   const cand=pool.filter(g=>!usedTypes.has(g.type))
   if(!cand.length)break
   const gym=this.pick(cand)
   usedTypes.add(gym.type)
   pool.splice(pool.indexOf(gym),1)
   const noLegend=z=>!this.wild.some(w=>w.event&&w.region===z)&&!this.events.some(ev=>ev.z===z)
   const open=this.safe.filter(z=>!z.closed&&!z.warn&&!usedRegions.has(z.id)&&!this.isRaidZone(z)&&noLegend(z))
   const pref=open.filter(z=>gym.preferredRegions?.includes(z.id))
   const fallback=this.safe.filter(z=>!z.closed&&!usedRegions.has(z.id)&&!this.isRaidZone(z))
   const region=this.pick(pref.length?pref:open.length?open:fallback)
   if(!region)break
   usedRegions.add(region.id)
   picked.push({regionId:region.id,gymId:gym.id,type:gym.type,typeKo:gym.typeKo,badgeId:gym.badgeId,nameKo:gym.nameKo,avatar:gym.avatar,gen:gym.gen,cleared:false,clearedBy:null,lockedBy:null})
  }
  this.activeGyms=picked
  if(picked.length)this.note('체육관 4곳 개관! '+picked.map(g=>this.zone.get(g.regionId).nameKo+'('+g.typeKo+')').join(', '),'zoneWarning')
  return picked
 }
 challengeGym(p){
  if(this.done||this.round||p.fight||p.regionEvent||this.finalPending||p.busy&&p.busy.kind!=='search'||this.isRaidZone(p.region))return false
  if(!living(p).length)return false
  if(p.badgeType){if(this.observed(p))this.note('이미 배지를 보유 중이라 추가 관장 도전은 불가능하다!','error',p);return false}
  const slot=this.activeGyms?.find(g=>g.regionId===p.region.id&&!g.cleared)
  if(!slot)return false
  if(slot.lockedBy!=null){if(this.observed(p))this.note('다른 트레이너가 관장에게 도전 중이다!','error',p);return false}
  const gym=this.d.gymLeadersById?.get(slot.gymId)
  if(!gym)return false
  slot.lockedBy=p.i
  const [,min,max]=phase(this.g.wild.levelBands,this.time),lv=clamp(Math.round((min+max)/2)+3,18,this.g.levelCurve.cap)
  const monTeam=(this.tutorialScripted&&slot.tutorialTeam)?slot.tutorialTeam.map(s=>{const m=this.create(s,slot.tutorialLevel||10,{held:null});if(slot.tutorialMaxHp){m.max=Math.min(m.max,slot.tutorialMaxHp);m.hp=m.max}return m}):gym.team.map(s=>this.create(s,lv,{held:null}))
  return this.startLeagueFight(p,{role:'gym',id:gym.id,bgmId:gym.id,nameKo:gym.nameKo,avatar:gym.avatar,gen:gym.gen,type:gym.type,typeKo:gym.typeKo,badgeId:gym.badgeId,regionId:p.region.id,team:monTeam})
 }
 challengeElite(p){
  if(this.done||this.round||p.fight||p.regionEvent||this.finalPending||p.busy&&p.busy.kind!=='search'||this.isRaidZone(p.region))return false
  if(!living(p).length)return false
  const slot=this.activeElites?.find(e=>e.regionId===p.region.id)
  const elite=slot&&this.d.eliteFourById?.get(slot.eliteId)
  if(!elite||p.defeatedElites?.has(elite.id))return false
  const [,min,max]=phase(this.g.wild.levelBands,this.time),lv=clamp(Math.round((min+max)/2)+5,36,this.g.levelCurve.cap)
  return this.startLeagueFight(p,{role:'elite',id:elite.id,bgmId:elite.id,nameKo:elite.nameKo,avatar:elite.avatar,gen:elite.gen,regionId:p.region.id,team:elite.team.map(s=>this.create(s,lv,{held:null}))})
 }
 startChampion(p){
  if(!this.done||this.winner!==p||this.championDone||p.fight||!p.team.length)return false
  const gen=this.pick(this.faction?.generations||[4])||4
  const champ=this.d.championsByGen?.get(gen)||this.d.championsByGen?.get(4)
  if(!champ)return false
  for(const m of p.team){m.hp=m.max;m.status={};m.faintedAt=null;this.syncHpForms(m,p)}
  if(this.observed(p))this.note('챔피언전 개시! 파티 전원 체력과 상태이상이 완전 회복되었다!','heal',p)
  this.championActive=true
  this.championInfo={id:champ.id,nameKo:champ.nameKo,avatar:champ.avatar,gen:champ.gen}
  p.championAttempted=true
  const avgLv=Math.round(p.team.reduce((s,m)=>s+m.level,0)/p.team.length)
  const lv=clamp(Math.max(46,avgLv+2),46,this.g.levelCurve.cap)
  return this.startLeagueFight(p,{role:'champion',id:champ.id,bgmId:champ.bgmId||champ.id,nameKo:champ.nameKo,avatar:champ.avatar,gen:champ.gen,regionId:p.region.id,team:champ.team.map(s=>this.create(s,lv,{held:null}))})
 }
 startLeagueFight(p,league){
  this.promoteLiving(p)
  const npc=league.role==='villain'?{role:'villain',team:league.bgmTeam,rank:league.rank,id:league.bgmId}:{role:league.role,gen:league.gen,id:league.bgmId||league.id}
  const f={players:[p],league,villain:league.villain||null,npc,deadline:this.time+(this.tutorialScripted?999999:10000),start:this.time,sequence:0,basePower:this.basePower()}
  const foeSpec=(league.team.find(m=>m.hp)||league.team[0])?.spec
  if(this.observed(p)){
   this.scenes.push({kind:'vs',foe:{name:league.nameKo,avatar:league.avatar},foeSpec,audience:[p.i]})
   this.scenes.push({kind:'sendout',nearSpec:p.team[0]?.spec,farSpec:foeSpec,nearSeat:p.i,farSeat:-1,nearName:p.name,farName:league.nameKo,audience:[p.i]})
  }
  Object.assign(p,{fight:f,busy:null,regionEvent:null,hidden:0,next:null,choice:null,think:this.time+(p.ai?.reactionMs??this.decisionMs)})
  if(this.observed(p))this.note(league.nameKo+(league.role==='villain'?' 조우!':' 승부 개시!'),'encounter',p)
  return true
 }
 chooseLeague(p,choice){
  const f=p.fight
  if(!f?.league||p.choice)return false
  if(choice?.kind==='surrender'||choice?.kind==='flee'){
   if(f.league.role==='villain'){
    if(f.villain){f.villain.fleeCd??={};f.villain.fleeCd[p.i]=this.time+15000}
    if(this.observed(p))this.note(f.league.nameKo+'에게서 무사히 도망쳤다!','flee',p)
   }else{
    if(f.league.role==='champion')this.championDone=true
    if(this.observed(p))this.note(f.league.nameKo+' 도전을 포기하고 물러났다.',null,p)
   }
   this.endFight(f)
   return true
  }
  if(!choice)return false
  if(choice.kind==='switch'){
   if(!choice.m?.hp||!p.team.includes(choice.m)||choice.m===p.team[0]||p.team[0]?.status?.trap)return false
  }else if(choice.kind==='item'){
   if(!choice.m||!this.usable(p,choice.m,choice.id)||(choice.id==='nature-mint'&&!this.d.natures.includes(choice.nature)))return false
  }else if(choice.kind!=='attack'||!p.team[0]?.hp)return false
  p.choice=choice
  this.resolveLeague(f)
  return true
 }
 resolveLeague(f){
  const p=f.players[0],lg=f.league,c=p.choice||{kind:'attack'}
  if(c.kind==='switch'&&c.m?.hp&&p.team.includes(c.m)&&c.m!==p.team[0]&&!p.team[0]?.status?.trap){
   const idx=p.team.indexOf(c.m),prevSpec=p.team[0]?.spec
   ;[p.team[0],p.team[idx]]=[p.team[idx],p.team[0]]
   if((c.m.formBaseSpec||c.m.spec).id==='palafin-zero'&&c.m.spec.id!=='palafin-hero'){c.m.mightyUntil=null;this.setBattleForm(c.m,'palafin-hero',p,'마이티 체인지')}
   if(this.observed(p))this.scenes.push({kind:'switch',seat:p.i,side:'near',name:p.name,fromSpec:prevSpec,species:c.m.spec,foeSpec:lg.team[0]?.spec,audience:[p.i]})
  }else if(c.kind==='item'){
   this.use(p,c.m,c.id,c.nature)
  }
  const left=p.team[0],right=lg.team[0]
  if(!left?.hp||!right?.hp)return this.endFight(f)
  const evCfg=this.d.rules.growth?.effortValues?.multipliers||{wild:4,trainer:8,boss:12}
  const npcActor={name:lg.nameKo,i:-1}
  this.prepareExchangeForms([[left,p],[right,null]],lg.role==='champion')
  if(c.kind==='attack'){
   const pair=[[left,right,p,npcActor],[right,left,npcActor,p]]
   const delta=this.initiative(left)-this.initiative(right)
   if(delta<0||!delta&&this.random()<.5)pair.reverse()
   for(const [i,[m,n,owner]] of pair.entries()){
    const isPlayer=owner===p
    this.hit(m,n,p.region,isPlayer?p:null,isPlayer?null:p,i===0,this.observed(p),f.basePower)
    const evMult=lg.role==='gym'?evCfg.trainer:lg.role==='villain'?(lg.rank==='grunt'?evCfg.trainer:evCfg.boss):evCfg.boss
    if(isPlayer&&!n.hp)this.rewardDefeat(p,n,m,evMult)
   }
  }else{
   this.hit(right,left,p.region,null,p,true,this.observed(p),f.basePower)
  }
  this.chip([left,right],p.region)
  this.finishExchangeForms([[left,p],[right,null]],true)
  const prevEnemy=lg.team[0]
  this.promoteLiving(lg)
  if(living(lg).length&&lg.team[0]!==prevEnemy&&this.observed(p)){
   this.scenes.push({kind:'switch',seat:-1,side:'far',name:lg.nameKo,fromSpec:null,species:lg.team[0].spec,nearSpec:p.team[0]?.spec,audience:[p.i]})
  }
  if(!living(lg).length){
   if(lg.role==='gym'){
    const slot=this.activeGyms?.find(g=>g.gymId===lg.id)
    if(slot){slot.cleared=true;slot.clearedBy=p.name;slot.lockedBy=null}
    const overflow=count(p)>=24
    p.badgeType=lg.type
    if(!p.bag[lg.badgeId])p.bag[lg.badgeId]=1
    this.syncBadges(p)
    p.coins+=220
    if(p.stats){p.stats.gyms++;p.stats.coinsEarned+=220}
    this.note(p.region.nameKo+' · '+p.name+'이(가) '+lg.nameKo+' 최초 격파! ('+lg.typeKo+' 배지 · 위력 +5 · 체육관 폐쇄)','ready')
    if(overflow&&this.observed(p))this.note('가방이 가득 차 배지 전용 임시 칸(25/25)에 보관되었습니다. 아이템을 1칸 비우면 24칸으로 복귀합니다.',null,p)
   }else if(lg.role==='elite'){
    p.defeatedElites??=new Set();p.defeatedElites.add(lg.id)
    if(p.stats)p.stats.elites++
    this.add(p,'nature-mint',true);this.add(p,'attack-mint',true)
    for(const m of p.team)if(m.hp>0){m.hp=m.max;m.status={};this.syncHpForms(m,p)}
    this.note(lg.nameKo+' 격파! 민트 2종 및 파티 완전 회복!','ready',p)
   }else if(lg.role==='villain'){
    const v=lg.villain||f.villain
    this.villainDefeats++
    if(v)this.villains=this.villains.filter(x=>x!==v)
    const baseCoins=lg.rank==='boss'?280:lg.rank==='admin'?160:65
    const coins=Math.round(baseCoins*(this.faction?.id==='rocket'?1.4:1))
    p.coins+=coins
    if(p.stats){p.stats.villainKo++;p.stats.coinsEarned+=coins}
    let rewardId=null
    if(lg.rank==='boss'){
     rewardId=this.pickSmartMegaStone(p,p.region)||'max-revive'
    }else if(lg.rank==='admin'){
     rewardId=this.pick(['hyper-potion','super-potion','ultra-ball','full-heal'])
    }else if(this.random()<.45){
     rewardId=this.pick(['potion','super-potion','poke-ball','great-ball'])
    }
    if(rewardId&&count(p)<24)this.add(p,rewardId,true)
    this.note(p.name+' · '+lg.nameKo+' 격퇴! +'+coins+' P'+(rewardId?' · '+this.d.itemsById.get(rewardId).nameKo:''),'ready',p)
   }else if(lg.role==='champion'){
    this.hallOfFame=true;this.championDone=true
    this.note('🏆 전당등록 달성! '+lg.nameKo+' 격파!','legend',p)
   }
   this.endFight(f)
  }else if(!living(p).length){
   if(lg.role==='champion'){
    this.championDone=true
    this.note(lg.nameKo+'에게 패배했지만 1위 우승은 유지된다!','faint',p)
   }
   this.endFight(f)
  }else{
   this.promoteLiving(p)
   f.deadline=this.time+(this.tutorialScripted?999999:10000);f.sequence++;p.choice=null;p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
  }
 }
 berry(m){
  if(!m.hp)return
  const e=this.effect(m)
  if(e.kind==='autoHeal'&&m.hp<=m.max*e.threshold){
   m.hp=Math.min(m.max,m.hp+(e.hp||ratio(m,e.hpRatio)));m.held=null
   this.syncHpForms(m)
  }
  if(e.kind==='autoCure'&&Object.keys(m.status).some(s=>e.cures.includes(s)||e.cures.includes(this.d.rules.statuses[s].slot))){
   this.cure(m,e.cures);m.held=null
  }
 }
 damage(m,amount){
  const wasAlive=m.hp>0
  let next=Math.max(0,m.hp-amount)
  if(this.tutorialScripted){
   if(this.me?.team.includes(m))next=Math.max(1,next)
   else if(m.tutorialMinHp>0)next=Math.max(m.tutorialMinHp,next)
  }
  m.hp=next
  if(wasAlive&&!m.hp)m.faintedAt=this.time
  this.berry(m)
  if(m.hp>0)m.faintedAt=null
  const owner=this.players.find(p=>p.team.includes(m))||null
  const inCombat=!!(this.round||owner?.fight||(!owner&&this.players.some(p=>p.fight&&(p.fight.wild===m||p.fight.league?.team.includes(m)||p.fight.villain?.team.includes(m))))||(this.gmaxRaid?.mon===m))
  this.syncHpForms(m,owner,inCombat)
 }
 grounded(m){return !this.activeTypes(m).includes('flying')&&m.held!=='air-balloon'}
 hit(m,n,z,owner,other,first,visible,basePower=this.finalPower??this.basePower()){
  if(!m.hp||!n.hp)return
  if(m.status.sleep||m.status.freeze||m.status.flinch){
   const st=m.status.sleep?'sleep':m.status.freeze?'freeze':'flinch'
   const text=m.spec.nameKo+'은(는) '+statusNames[st]+' 상태이므로 행동이 제한되었다!'
   if(visible){
    this.scenes.push({kind:'statusBlock',status:st,text,uid:m.uid,spec:m.spec,near:owner===this.me||other!==this.me&&owner?.i<other?.i,audience:this.round?this.players.map(x=>x.i):[owner?.i,other?.i].filter(x=>x!=null)})
    this.note(text,null,this.round?null:[owner,other].filter(u=>this.observed(u)))
   }
   return
  }
  if(m.status.confusion&&this.random()<.25){
   this.damage(m,Math.floor((Math.floor(.4*m.level)+2)*40*m.stat.A/50/m.stat.B)+2)
   const text=m.spec.nameKo+'은(는) 혼란 상태이므로 자신을 공격했다!'
   if(visible){
    this.scenes.push({kind:'statusBlock',status:'confusion',text,uid:m.uid,spec:m.spec,fainted:!m.hp,near:owner===this.me||other!==this.me&&owner?.i<other?.i,audience:this.round?this.players.map(x=>x.i):[owner?.i,other?.i].filter(x=>x!=null)})
    this.note(text,null,this.round?null:[owner,other].filter(u=>this.observed(u)))
   }
   return
  }
  if(m.spec.id==='aegislash-shield')this.setBattleForm(m,'aegislash-blade',owner,'배틀스위치')
  const weather=this.d.rules.weather.definitions[z.weather],field=this.d.rules.fields[z.field]
  const attack=this.stat(m,m.physical?'A':'C'),key=m.physical?'B':'D'
  let defense=this.stat(n,key)
  for(const t of this.activeTypes(n))defense*=weather.defense?.[t]?.[key]||1
  const boost=this.effect(m),guard=this.effect(n)
  const isWildTarget=!other&&(owner?.fight?.wild===n||this.wild.includes(n))
  let damage=0
  const statuses=[]
  for(const t of this.activeTypes(m)){
   const type=this.d.typesById.get(t),v=this.versus(t,n),typeBonus=(owner?.badgeType||m.badgeType)===t?5:0
   let x=(Math.floor((Math.floor(.4*m.level)+2)*((basePower+typeBonus)*type.powerMultiplier)*attack/(50*defense))+2)*1.5*v/this.activeTypes(m).length
   x*=weather.attack?.[t]??1
   if(this.grounded(m))x*=field.groundedAttack?.[t]??1
   if(this.grounded(n))x*=field.groundedIncoming?.[t]??1
   if(t===guard.immuneTo)x=0
   if(m.physical&&m.status.burn)x*=.7
   if(boost.kind==='damageAndRecoil'||boost.kind==='componentDamage'&&boost.type===t)x*=boost.multiplier
   if(guard.kind==='resistComponent'&&guard.type===t&&x>=1&&(!guard.requiresWeakness||v>1)){x*=.5;n.held=null}
   if(x<1)continue
   damage+=Math.floor(x)
   if(t==='fire')delete n.status.freeze
   const e=type.onDamage
   if(e&&(!e.firstStrikeOnly||first)){
    const nTypes=this.activeTypes(m).length
    const baseChance=(e.wildChance&&isWildTarget)?e.wildChance:e.chance
    if(e.instantStatus&&e.instantChance){
     const roll=this.random()
     if(roll<e.instantChance/nTypes)statuses.push(e.instantStatus)
     else if(roll<(e.instantChance+baseChance)/nTypes)statuses.push(e.status)
    }else if(this.random()<baseChance/nTypes)statuses.push(e.status)
   }
  }
  if(m.held==='expert-belt'&&this.matchup(m,n)>=1.5)damage=Math.floor(damage*1.2)
  if(m.held==='scope-lens'&&this.random()<.05)damage=Math.floor(damage*1.5)
  if(damage>0&&m.physical&&n.spec.id==='eiscue-ice'){
   damage=0
   this.setBattleForm(n,'eiscue-noice',other,'아이스페이스')
   if(visible)this.note(n.spec.nameKo+'의 아이스페이스가 물리 공격을 막았다!',null,this.round?null:[owner,other].filter(u=>this.observed(u)))
  }
  if(damage&&n.held==='focus-sash'&&n.hp>=2&&damage>=n.hp){damage=n.hp-1;n.held=null}
  const before=n.hp
  this.damage(n,damage)
  if(owner?.stats)owner.stats.dealt+=(before-n.hp)
  if(other?.stats)other.stats.taken+=(before-n.hp)
  if(visible){
   const moveSeed=((this.time/100|0)*31+(m.uid||0)*17+(n.uid||0)*13+before*7+n.hp*3+Math.round(basePower))>>>0
   this.scenes.push({kind:'hit',basePower,from:m,to:n,activeTypes:this.activeTypes(m),moveSeed,near:owner===this.me||other!==this.me&&owner?.i<other?.i,fromHp:m.hp,before,after:n.hp,attacker:owner?.name,defender:other?.name,attackingSeat:owner?.i,audience:this.round?this.players.map(x=>x.i):[owner?.i,other?.i].filter(x=>x!=null)})
   this.note(m.spec.nameKo+' → '+n.spec.nameKo+'  −'+(before-n.hp),null,this.round?null:[owner,other].filter(u=>this.observed(u)))
  }
  if(!damage)return
  if(n.held==='air-balloon')n.held=null
  if(n.held==='rocky-helmet'&&m.physical)this.damage(m,ratio(m,.125))
  if(m.held==='life-orb')this.damage(m,ratio(m,.125))
  if(!n.hp){
   if(owner&&other){
    const trainerMult=this.d.rules.growth?.effortValues?.multipliers?.trainer??8
    this.rewardDefeat(owner,n,m,trainerMult)
    this.rewardElimination(owner,other)
   }
   return true
  }
  if(n.held==='covert-cloak')return
  if(this.random()<.5)statuses.reverse()
  for(const s of statuses){
   if(s==='terrainBind'){
    if(n.spec.id==='minior-red-meteor')continue
    if(other&&!this.round){
     other.bound=this.time+10000
     if(this.observed(other))this.note('구속 상태가 되어 10초 동안 이동이 제한되었다!','status_trap',other)
    }
    continue
   }
   this.applyStatus(n,s,z,other,owner)
  }
 }
 applyStatus(m,s,z,owner=null,attacker=null){
  const rule=this.d.rules.statuses[s]
  if(!rule||m.status[s]||rule.immuneTypes?.some(t=>this.activeTypes(m).includes(t)))return
  if(m.spec.id==='minior-red-meteor')return
  if((s==='freeze'&&z.weather==='sun')||(s==='trap'&&m.held==='shed-shell'))return
  if(['drowsy','sleep'].includes(s)&&(m.held==='safety-goggles'||this.activeTypes(m).includes('grass')))return
  if((rule.slot==='major'||s==='drowsy')&&Object.keys(m.status).some(k=>this.d.rules.statuses[k].slot==='major'))return
  const immune=this.d.rules.fields[z.field].groundedImmunities||[]
  if(this.grounded(m)&&(immune.includes(s)||immune.includes(rule.slot)))return
  m.status[s]={at:this.time,ticks:0}
  this.berry(m)
  const viewer=owner||attacker
  if(viewer&&this.observed(viewer)){
   const soundMap={burn:'status_burn',poison:'status_poison',paralysis:'status_paralyze',freeze:'status_freeze',sleep:'status_sleep',drowsy:'status_sleep',confusion:'status_confuse',trap:'status_trap'}
   const trapTag=!owner?' (도망 불가)':' (교체 제한)'
   if(m.status[s])this.note(m.spec.nameKo+'은(는) '+statusNames[s]+' 상태가 되었다!'+(s==='paralysis'?' (스피드 감소)':s==='trap'?trapTag:''),soundMap[s],viewer)
   else this.note(m.spec.nameKo+'의 열매로 '+statusNames[s]+' 회복!','heal',viewer)
  }
 }
 chip(mons,z){
  const chip=this.d.rules.weather.definitions[z.weather].chip
  for(const m of mons){
   delete m.status.flinch
   if(chip&&m.held!=='safety-goggles'&&!this.activeTypes(m).some(t=>chip.immuneTypes.includes(t)))this.damage(m,ratio(m,chip.ratio))
  }
 }

 pulse(){
  for(const p of this.alive){
   for(const m of living(p)){
    for(const [s,state] of Object.entries(m.status)){
     if(state.at===this.time)continue
     const rule=this.d.rules.statuses[s]
     if(s==='drowsy'){delete m.status[s];this.applyStatus(m,'sleep',p.region,p);continue}
     if(rule.tickHpRatio){
      const dmg=ratio(m,rule.tickHpRatio)
      this.damage(m,dmg)
      if(this.observed(p))this.scenes.push({kind:'dot',status:s,uid:m.uid,name:m.spec.nameKo,dmg,fainted:!m.hp,spec:m.spec,audience:[p.i]})
     }
     const canHeal=rule.healChance>0
     const bonus=canHeal&&this.activeTypes(m).includes('fairy')?.15/this.activeTypes(m).length:0
     if((rule.maxTicks&&++state.ticks>=rule.maxTicks)||(canHeal&&this.random()<rule.healChance+bonus))delete m.status[s]
    }
    if(!this.round&&this.safe.length===2&&this.time>=this.g.zone.lastClosure.overtimeAtMs)this.damage(m,ratio(m,.03))
    if(!this.round&&!p.region.closed&&p.region.weather==='sun'&&this.activeTypes(m).includes('grass')&&m.hp&&p.team.indexOf(m)<3){
     m.sun=(m.sun||0)+.03*m.max/this.activeTypes(m).length
     m.hp=Math.min(m.max,m.hp+Math.floor(m.sun));m.sun%=1
    }
   }
  }
 }
 world(){
  for(const m of this.wild.filter(w=>w.event&&w.hp&&w.expiry<=this.time)){
   const p=this.players.find(p=>p.fight?.wild===m)
   if(p)this.endFight(p.fight)
   this.note(m.spec.nameKo+"이(가) 떠났다.","legend")
   this.scenes.push({kind:"legend",region:m.region,species:m.spec,result:"퇴장"})
   m.hp=0
  }
  this.wild=this.wild.filter(m=>!m.event||m.hp)
  if(this.gmaxRaid&&this.time>=this.gmaxRaid.expiry){
   this.note(this.gmaxRaid.region.nameKo+' · 거다이맥스 폭주가 가라앉았다.','legend')
   this.gmaxRaid=null
  }
  if(this.faction?.id==='yell_macro'&&!this.round){
   for(const t of [180000,540000,900000])if(this.time===t&&!this.gmaxSpawnsDone.has(t)){
    this.gmaxSpawnsDone.add(t);this.spawnGmaxRaid()
   }
  }
  if(this.faction?.id==='flare'&&!this.round&&this.time>=this.nextMegaSpotAt&&this.safe.length){
   const zSpot=this.pick(this.safe.filter(z=>!this.isRaidZone(z)))
   if(zSpot){
    this.megaSpot={regionId:zSpot.id,until:this.time+120000}
    this.nextMegaSpotAt=this.time+150000
    const victimWilds=this.wild.filter(m=>m.region===zSpot&&!m.event&&!m.ub&&!m.sycamore&&!m.lock).slice(0,2)
    if(victimWilds.length){
     const vs=new Set(victimWilds)
     this.wild=this.wild.filter(m=>!vs.has(m))
     const [,min,max]=phase(this.g.wild.levelBands,this.time)
     for(let i=0;i<victimWilds.length;i++)this.spawnWildInRegion(zSpot,min,max)
    }
    this.note(zSpot.nameKo+' · 메가 스팟 발현! (메가진화 계열 야생 출현율↑)','legend')
   }
  }
  if(this.faction?.id==='skull_aether'&&!this.ubSpawned&&this.time>=120000){
   this.ubSpawned=true;this.spawnUb()
  }
  if(!this.round&&!this.gymsSpawned&&this.time>=300000)this.spawnGyms()
  if(!this.elitesSpawned&&this.time>=600000&&this.d.phase4?.eliteFour?.length&&this.safe.length>=3){
   this.elitesSpawned=true
   const cores=['temple','plaza','ruins','hideout']
   const chosenZones=[...this.safe.filter(z=>cores.includes(z.id)),...this.safe.filter(z=>!cores.includes(z.id))].slice(0,3)
   const usedIds=new Set()
   this.activeElites=chosenZones.map(z=>{
    const cand=this.d.phase4.eliteFour.filter(e=>!usedIds.has(e.id))
    const e=this.pick(cand.filter(x=>x.preferredRegions.includes(z.id)))||this.pick(cand)
    if(e)usedIds.add(e.id)
    return e?{regionId:z.id,eliteId:e.id}:null
   }).filter(Boolean)
   if(this.activeElites.length)this.note('포켓몬 리그 사천왕이 주요 거점에 배치되었다!','zoneWarning')
  }
  if(!this.round&&this.time>=45000&&this.time%22000===0&&this.faction){
   for(const v of this.villains)if(!v.lock){
    const next=this.pick(v.region.neighborIds.map(id=>this.zone.get(id)).filter(n=>n&&!n.closed&&!this.isRaidZone(n)))
    if(next)v.region=next
   }
   while(this.villains.length<3)if(!this.spawnVillain())break
  }
  if(!this.round&&this.time%40000===0){
   for(const ub of this.wild)if(ub.ub&&ub.hp&&!ub.lock){
    const next=this.pick(ub.region.neighborIds.map(id=>this.zone.get(id)).filter(n=>n&&!n.closed&&!this.isRaidZone(n)))
    if(next)ub.region=next
   }
  }
  const next=this.g.zone.schedule[this.stage]
  if(next&&!this.warning&&this.time>=next[0]-30000&&(next[1]>1||this.alive.length<=4)){
   const remain=[...this.safe]
   while(remain.length>next[1]){
    const valid=remain.filter(skip=>{
     const seen=new Set([remain.find(z=>z!==skip)])
     for(const z of seen)for(const id of z.neighborIds){
      const n=this.zone.get(id)
      if(n!==skip&&remain.includes(n))seen.add(n)
     }
     return seen.size===remain.length-1
    })
    remain.splice(remain.indexOf(this.pick(valid)),1)
   }
   this.warning={remain,at:this.time+30000}
   this.safe.forEach(z=>z.warn=!remain.includes(z))
   this.note('30초 후 금지 구역 확대','zoneWarning')
  }
  if(this.warning&&this.time>=this.warning.at){
   this.safe=this.warning.remain
   for(const z of this.zones){z.closed=!this.safe.includes(z);z.warn=false}
   if(this.gmaxRaid&&this.gmaxRaid.region.closed)this.gmaxRaid=null
   this.villains=this.villains.filter(v=>!v.region.closed||v.lock)
   for(const g of this.activeGyms)if(!g.cleared&&this.zone.get(g.regionId)?.closed&&g.lockedBy==null)g.cleared=true
   this.activeElites=this.activeElites.filter(e=>!this.zone.get(e.regionId)?.closed)
   this.stage++;this.warning=null
  }
  const matchesFactionLegend=e=>{
   if(!this.faction)return true
   if(this.faction.excludeHisui&&e.pokemonId.startsWith('enamorus'))return false
   if(this.faction.includeHisui&&/^(dialga-origin|palkia-origin|giratina-origin|enamorus|arceus)/.test(e.pokemonId))return true
   const m=this.d.pokemonById.get(e.pokemonId)
   return this.faction.legendaryGens.includes(m?.generation)
  }
  const factionLegPool=this.d.legendaryEvents.filter(matchesFactionLegend)
  const allowedLegends=factionLegPool.length?factionLegPool:this.d.legendaryEvents
  for(const wave of this.g.events.waves){
   if(this.time===wave.atMs-30000){
    const amount=this.random()<.22?2:1
    const used=new Set()
    for(let i=0;i<amount;i++){
     const category=this.key(wave.categoryWeights)
     const zones=this.safe.filter(z=>!z.warn&&!used.has(z)&&!this.isRaidZone(z)&&!this.activeGyms.some(g=>!g.cleared&&g.regionId===z.id)&&!this.wild.some(m=>m.region===z&&m.event&&m.hp&&m.expiry>this.time))
     const candidates=allowedLegends.filter(x=>!this.events.some(y=>y.e.dex===x.dex)&&zones.some(z=>x.candidateRegionIds.includes(z.id)))
     if(!candidates.length)break
     const e=this.pick(candidates.filter(x=>x.category===category))||this.pick(candidates)
     const eligible=zones.filter(r=>e.candidateRegionIds.includes(r.id))
     const separated=eligible.filter(r=>![...used].some(u=>r.neighborIds.includes(u.id)))
     const z=this.pick(separated.length?separated:eligible)
     used.add(z)
     this.events.push({e,z,wave})
     this.note(z.nameKo+' · 30초 후 특별 출현','zoneWarning');this.scenes.push({kind:'legend',region:z,forecast:true})
    }
   }
  }
  for(const {e,z,wave} of this.events)if(this.time===wave.atMs){
   const noGym=r=>!this.activeGyms.some(g=>!g.cleared&&g.regionId===r.id)
   const region=(z.closed||this.isRaidZone(z)||!noGym(z))?(this.pick(this.safe.filter(r=>!this.isRaidZone(r)&&noGym(r)&&e.candidateRegionIds.includes(r.id)&&!this.wild.some(m=>m.region===r&&m.event&&m.hp&&m.expiry>this.time)))||this.pick(this.safe.filter(r=>!this.isRaidZone(r)&&e.candidateRegionIds.includes(r.id)))):z
   if(!region)continue
   this.wild.push(Object.assign(this.create(e.pokemonId,wave.level),{region,expiry:this.time+wave.lifeMs,event:e,held:e.rewardItemId,healAt:this.time+15000}))
   const species=this.d.pokemonById.get(e.pokemonId)
   this.note(region.nameKo+' · '+species.nameKo+' 출현!','legend')
   this.scenes.push({kind:'legend',region,species})
  }
  const idleMs=this.g.wild.population.idleDespawnMs??120000
  if(this.time%1000===0){
   const isStaleWild=m=>!m.event&&!m.ub&&!m.sycamore&&!m.lock&&(this.time-(m.lastEncounterAt??m.spawnedAt??0)>=idleMs||m.expiry<=this.time)
   const stale=this.wild.filter(isStaleWild)
   if(stale.length){
    const staleSet=new Set(stale)
    this.wild=this.wild.filter(m=>!staleSet.has(m))
    const [,min,max]=phase(this.g.wild.levelBands,this.time)
    for(const m of stale)if(m.region&&!m.region.closed)this.spawnWildInRegion(m.region,min,max)
   }
  }
  if(this.time%24000===0)this.refill()
  if(this.time>=this.g.zone.schedule.at(-1)[0]&&this.alive.length>=2&&this.alive.length<=4){
   if(!this.finalPending){
    this.finalPending=true
    this.finalPendingAt=this.time
    this.note('최종 결전 진입 준비! 진행 중인 교전을 정리합니다…','zoneWarning')
   }
   for(const ap of this.alive)if(ap.fight&&!ap.fight.players.some(u=>u.human))this.endFight(ap.fight)
   if(this.alive.some(p=>p.fight)){
    if(this.time-this.finalPendingAt<10000)return
    for(const ap of this.alive)if(ap.fight)this.endFight(ap.fight)
   }
   this.finalPending=false;this.finalPendingAt=null
   this.gmaxRaid=null;this.megaSpot=null;this.villains=[];this.activeGyms=[];this.activeElites=[]
   const arena=this.warning?.remain[0]||this.safe[0]
   this.safe=[arena];this.warning=null
   for(const z of this.zones){z.closed=z!==arena;z.warn=false}
   for(const p of this.alive){
    const moved=p.region!==arena
    if(p.fight)this.endFight(p.fight)
    p.region=arena
    if(moved)this.onRegionEnter(p,arena)
    for(const m of p.team)if(m.spec.id==='palafin-hero'||m.spec.id==='aegislash-blade'||m.spec.id==='zygarde-complete'||m.spec.id==='terapagos-terastal'||m.spec.id==='terapagos-stellar'){m.mightyUntil=null;this.revertBattleForm(m)}
    this.promoteLiving(p)
    p.busy=null;p.regionEvent=null;p.next=null;p.choice=null;p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
   }
   this.finalPower=this.basePower();this.round=1
   this.finalOpens=this.time+(this.networked?3050:0)
   this.deadline=this.finalOpens+10000
   this.scenes.push({kind:"finalIntro"})
   this.scenes.push({kind:'sendout',nearSpec:this.me?.team[0]?.spec,nearSeat:this.me?.i??0,nearName:this.me?.name||'',farSpec:null,audience:this.players.map(u=>u.i)})
   this.note('최종 결전 시작!','ready')
  }
 }
 finalTurn(){
  const players=this.alive
  for(const p of players){
   const c=p.choice
   if(c?.kind==='switch'&&c.m.hp&&p.team.includes(c.m)&&c.m!==p.team[0]&&!p.team[0].status.trap){
    const i=p.team.indexOf(c.m),prevSpec=p.team[0]?.spec
    ;[p.team[0],p.team[i]]=[p.team[i],p.team[0]]
    if((c.m.formBaseSpec||c.m.spec).id==='palafin-zero'&&c.m.spec.id!=='palafin-hero'){c.m.mightyUntil=null;this.setBattleForm(c.m,'palafin-hero',p,'마이티 체인지')}
    this.scenes.push({kind:"switch",seat:p.i,side:'near',name:p.name,fromSpec:prevSpec,species:c.m.spec,audience:this.players.map(u=>u.i)})
   }
   if(!c)p.choice={kind:'attack',target:players.filter(q=>q!==p).sort((a,b)=>a.team[0].hp-b.team[0].hp)[0]}
  }
  for(const p of players)if(p.choice.kind==='item')this.use(p,p.choice.m,p.choice.id,p.choice.nature)
  const order=players.map(p=>({p,s:this.initiative(p.team[0]),tie:this.random()})).sort((a,b)=>b.s-a.s||a.tie-b.tie)
  const activePairs=players.filter(p=>p.team[0]?.hp).map(p=>[p.team[0],p])
  if(order.some(({p})=>p.choice.kind==='attack'&&p.choice.target&&p.choice.target!==p))this.prepareExchangeForms(activePairs,true)
  for(const {p} of order){
   const q=p.choice.target
   if(p.choice.kind==='attack'&&q&&q!==p)this.hit(p.team[0],q.team[0],p.region,p,q,this.speed(p.team[0])>this.speed(q.team[0]),true)
  }
  this.chip(players.map(p=>p.team[0]),players[0].region)
  this.finishExchangeForms(activePairs,true)
  const dmg=this.g.final.damageByRound[Math.min(6,this.round-1)]
  for(const p of players){
   if(dmg)for(const m of living(p))this.damage(m,ratio(m,dmg))
   p.choice=null;p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
  }
  const hits=this.scenes.filter(c=>c.kind==="hit").length
  const presentation=this.scenes.reduce((ms,c)=>ms+(c.kind==="switch"?750:c.kind==="sendout"?650:c.kind==="heal"?650:c.kind==="hit"?(hits>2?750:hits===1?2000:1250):0),0)
  const newlyOut=players.filter(p=>!living(p).length&&!p.out).length*1600
  this.round++;this.finalOpens=this.time+(this.networked?presentation+newlyOut:0);this.deadline=this.finalOpens+10000
 }
 bot(p){
  decideBot(this,p)
 }
 tick(auto=false){
  if(this.done){
   this.scenes.length=0
   if(this.championActive){
    const cp=this.players.find(p=>p.fight?.league?.role==='champion')
    if(cp){
     this.time+=100
     if((auto||!cp.human)&&cp.fight)this.bot(cp)
     if(cp.fight?.deadline<=this.time)this.resolveLeague(cp.fight)
    }
   }
   return
  }
  this.scenes.length=0
  this.time+=100
  for(const p of this.players)for(const m of p.team){
   if(m.mightyUntil&&this.time>=m.mightyUntil){
    m.mightyUntil=null
    if(m.spec.id==='palafin-hero')this.revertBattleForm(m)
   }
  }
  for(const m of [...this.players.flatMap(p=>p.team),...this.wild]){
   if(m.hp&&m.held==='leftovers'&&this.time>=m.healAt){
    m.hp=Math.min(m.max,m.hp+Math.max(1,Math.floor(m.max/16)))
    m.healAt=this.time+15000
    this.syncHpForms(m)
   }
  }
  const before=this.alive.map(p=>({p,hp:total(p),n:living(p).length}))
  for(const p of this.alive)if(p.region.closed&&!this.finalPending){
   const prior=p.closedBudget
   p.closedBudget=Math.max(0,prior-100)
   if(this.observed(p)&&Math.ceil(prior/1000)!==Math.ceil(p.closedBudget/1000)&&p.closedBudget)this.cueSound('turnCountdown',p)
   if(!p.closedBudget){
    if(p.fight)this.endFight(p.fight)
    p.busy=null
    p.outCause='금지구역 체류 시간 소진'
    for(const m of p.team)m.hp=0
    this.note(p.name+' · 금지구역 체류 시간 소진','zoneWarning')
   }
  }
  if(!this.tutorialScripted)for(const z of this.zones)if(z.change<=this.time)this.weather(z)
  if(!this.round&&!this.tutorialScripted)this.world()
  const queue=this.alive.filter(p=>p.busy?.end<=this.time).map(p=>({p,priority:({move:0,stealth:1,useItem:1})[p.busy.kind]??2,tie:this.random()}))
  for(const {p} of queue.sort((a,b)=>a.priority-b.priority||a.tie-b.tie))if(p.busy)this.complete(p)
  // Give a bot due at exactly 10 seconds its decision before timeout resolution.
  for(const p of this.alive){
   if((auto||!p.human)&&(p.fight||this.round))this.bot(p)
  }
  for(const p of this.alive){
   for(const t of p.traces)if(t.region!==p.region||(t.team?!total(t):!t.hp||!this.wild.includes(t)||t.expiry<=this.time))p.traces.delete(t)
   if(p.pending.length&&count(p)<24)this.add(p,p.pending.shift())
   if(p.regionEvent&&this.time>=p.regionEvent.deadline)this.resolveRegionEvent(p,null)
   if(p.fight?.deadline<=this.time)this.resolve(p.fight)
  }
  if(this.round&&this.time>=this.deadline)this.finalTurn()
  if(this.time%10000===0)this.pulse()
  for(const p of this.players){
   const live=living(p)
   if(!live.length&&!p.out){
    p.out=true
    p.outAt=this.time
    if(!p.outCause)p.outCause=this.round?'최후의 결전 패배':'파티 전멸'
    this.scenes.push({kind:"eliminated",name:p.name,avatar:p.avatar})
    if(p.fight)this.endFight(p.fight)
    this.note(p.name+' 탈락','faint')
   }
   if(live.length&&(this.round&&!p.team[0]?.hp||!p.team.slice(0,3).some(m=>m.hp)))this.promoteLiving(p)
   if(!this.done&&live.length&&!this.round)for(const m of live){
    const edge=this.evolutions(p,m)[0]
    if(edge)this.evolve(p,m,edge)
   }
   if(p.region.weather==='sun')for(const m of live)delete m.status.freeze
  }
  const er=this.d.rules.growth?.earlyRevive||{untilMs:480000,delayMs:45000,hpRatio:.35}
  if(!this.round&&!this.done&&this.time===er.untilMs)this.note('8분 경과 · 초반 자동 응급 소생이 종료되었습니다.','zoneWarning')
  if(!this.round&&!this.done&&this.time<=er.untilMs){
   for(const p of this.alive)if(!p.out&&!p.fight){
    for(const m of p.team)if(!m.hp&&m.faintedAt!=null&&this.time-m.faintedAt>=er.delayMs){
     m.hp=Math.max(1,Math.floor(m.max*er.hpRatio));m.status={};m.faintedAt=null
     this.syncHpForms(m,p)
     if(this.observed(p)){
      this.scenes.push({kind:'heal',uid:m.uid,audience:[p.i]})
      this.note(m.spec.nameKo+'이(가) 응급 소생했다! (HP '+Math.round(er.hpRatio*100)+'%)','heal',p)
     }
    }
   }
  }
  if(this.alive.length<=1||!this.networked&&!total(this.me)&&!auto||this.time>=(this.g.clock.hardLimitMs??1620000)){
   this.done=true
   this.winner=this.alive.sort((a,b)=>total(b)-total(a))[0]||before.sort((a,b)=>b.hp-a.hp||b.n-a.n)[0]?.p
   if(this.winner?.fight)this.endFight(this.winner.fight)
   this.assignFinalRanks()
   this.cueSound('matchEnd')
   return
  }
  const finalAt=this.g.zone.schedule.at(-1)[0]
  if(!this.round&&this.time>=finalAt&&this.alive.length<=4)this.world()
  if(!auto&&!this.round&&!this.tutorialScripted)for(const me of this.alive)if(me.human&&!me.busy&&!me.fight&&!me.regionEvent&&!(me.rest>this.time))this.action(me,"search")
  if(!this.tutorialScripted)for(const p of this.alive)if((auto||!p.human)&&!p.fight&&!this.round)this.bot(p)
 }
 assignFinalRanks(){
  const win=this.winner
  const rest=this.players.filter(u=>u!==win).sort((a,b)=>(a.out?1:0)-(b.out?1:0)||(a.out?((b.outAt??0)-(a.outAt??0)):(total(b)-total(a)))||((b.stats?.pvpKo||0)+(b.kills||0))-((a.stats?.pvpKo||0)+(a.kills||0)))
  if(win)win.rank=1
  rest.forEach((u,i)=>{u.rank=i+(win?2:1)})
 }
}

