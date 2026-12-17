export const AI_TIER_ORDER=['youngster','easy','normal','hard','elite4','champion']

export const AI_TIERS={
 tutorial:{key:'tutorial',nameKo:'튜토리얼 (입문)',reactionMs:14000,overworldMs:9000,noise:.65,k:5,caps:{shop:false,partySwap:false,smartEquip:false,evoItems:false,mints:false,smartFlee:false,smartMove:false,eventChase:false,damageMath:false,finalTactics:false,candy:false},capPolicy:{limit:2,chance:.45}},
 youngster:{key:'youngster',nameKo:'반바지 꼬마 급',reactionMs:9500,overworldMs:6500,noise:.60,k:5,caps:{shop:false,partySwap:false,smartEquip:false,evoItems:false,mints:false,smartFlee:false,smartMove:false,eventChase:false,damageMath:false,finalTactics:false,candy:false},capPolicy:{limit:2,chance:.50}},
 easy:{key:'easy',nameKo:'조무래기 급',reactionMs:10000,overworldMs:5200,noise:.35,k:4,caps:{shop:false,partySwap:false,smartEquip:false,evoItems:false,mints:false,smartFlee:true,smartMove:false,eventChase:false,damageMath:false,finalTactics:false,candy:true},capPolicy:{limit:3,chance:.65}},
 normal:{key:'normal',nameKo:'엘리트 트레이너 급',reactionMs:8000,overworldMs:3600,noise:.20,k:3,caps:{shop:true,partySwap:true,smartEquip:false,evoItems:true,mints:false,smartFlee:true,smartMove:true,eventChase:false,damageMath:false,finalTactics:false,candy:true},capPolicy:{limit:4,chance:.78}},
 hard:{key:'hard',nameKo:'관장 급',reactionMs:5000,overworldMs:2400,noise:.10,k:2,caps:{shop:true,partySwap:true,smartEquip:true,evoItems:true,mints:false,smartFlee:true,smartMove:true,eventChase:false,damageMath:true,finalTactics:true,candy:true},capPolicy:{limit:6,chance:.88}},
 elite4:{key:'elite4',nameKo:'사천왕 급',reactionMs:2500,overworldMs:650,noise:.02,k:1,caps:{shop:true,partySwap:true,smartEquip:true,evoItems:true,mints:true,smartFlee:true,smartMove:true,eventChase:true,damageMath:true,finalTactics:true,candy:true},capPolicy:{limit:6,chance:.90}},
 champion:{key:'champion',nameKo:'챔피언 급',reactionMs:1800,overworldMs:300,noise:0,k:1,caps:{shop:true,partySwap:true,smartEquip:true,evoItems:true,mints:true,smartFlee:true,smartMove:true,eventChase:true,damageMath:true,finalTactics:true,candy:true},capPolicy:{limit:6,chance:.92}}
}

export const AI_WEIGHT_BOUNDS={
 captureTargetSize:[2,6],
 captureDesire:[.2,1],
 captureReplaceGain:[0,40],
 legendaryPriority:[.5,3],
 wildFleeHp:[.1,.55],
 wildDangerBias:[0,2.5],
 healThreshold:[.25,.8],
 candyPriority:[0,2],
 shopSpendBias:[.2,1.8],
 ballStockTarget:[1,7],
 potionStockTarget:[1,6],
 stealthDangerBias:[0,2.5],
 moveBaseChance:[.04,.45],
 moveNoiseHunt:[0,2.5],
 moveNoiseAvoid:[0,2.5],
 moveSafeCenterBias:[0,2.5],
 moveEventChase:[0,3],
 pvpDamageWeight:[.3,2.5],
 pvpSpeedWeight:[0,2],
 pvpKillBonus:[0,3],
 partyCoverageWeight:[0,2.5],
 finalSwitchBias:[0,2.5]
}
export const AI_WEIGHT_KEYS=Object.keys(AI_WEIGHT_BOUNDS)

export const DEFAULT_AI_WEIGHTS={
 captureTargetSize:4.5,
 captureDesire:.82,
 captureReplaceGain:12,
 legendaryPriority:2.1,
 wildFleeHp:.28,
 wildDangerBias:1.1,
 healThreshold:.54,
 candyPriority:1.2,
 shopSpendBias:1.05,
 ballStockTarget:3.5,
 potionStockTarget:3.0,
 stealthDangerBias:1.0,
 moveBaseChance:.16,
 moveNoiseHunt:.8,
 moveNoiseAvoid:.9,
 moveSafeCenterBias:.55,
 moveEventChase:1.8,
 pvpDamageWeight:1.35,
 pvpSpeedWeight:.8,
 pvpKillBonus:1.7,
 partyCoverageWeight:1.1,
 finalSwitchBias:1.2
}

// Learned via CEM self-play league optimization (ai-train.mjs -> ai-policy-trained.json)
export let CHAMPION_WEIGHTS={
 captureTargetSize:4.192,
 captureDesire:.552,
 captureReplaceGain:5.247,
 legendaryPriority:1.948,
 wildFleeHp:.44,
 wildDangerBias:.822,
 healThreshold:.596,
 candyPriority:1.471,
 shopSpendBias:.892,
 ballStockTarget:4.191,
 potionStockTarget:2.14,
 stealthDangerBias:.98,
 moveBaseChance:.16,
 moveNoiseHunt:1.059,
 moveNoiseAvoid:.684,
 moveSafeCenterBias:.6,
 moveEventChase:1.335,
 pvpDamageWeight:.922,
 pvpSpeedWeight:.493,
 pvpKillBonus:1.325,
 partyCoverageWeight:1.031,
 finalSwitchBias:1.334
}

export const AI_STYLES={
 collector:{key:'collector',nameKo:'포획형',delta:{captureTargetSize:1.4,captureDesire:.16,captureReplaceGain:-4,ballStockTarget:2.2,legendaryPriority:.7}},
 hypercarry:{key:'hypercarry',nameKo:'육성형',delta:{captureTargetSize:-1.6,captureDesire:-.28,candyPriority:.65,shopSpendBias:.35,healThreshold:.1}},
 hunter:{key:'hunter',nameKo:'사냥꾼형',delta:{moveNoiseHunt:.7,moveNoiseAvoid:-.35,moveBaseChance:.03,moveEventChase:.5,pvpDamageWeight:.45,pvpSpeedWeight:.45,pvpKillBonus:.75,candyPriority:.25,stealthDangerBias:-.3}},
 survivor:{key:'survivor',nameKo:'생존형',delta:{moveNoiseAvoid:.75,moveNoiseHunt:-.4,stealthDangerBias:.65,healThreshold:.10,wildFleeHp:.04,potionStockTarget:.7,moveSafeCenterBias:.25,shopSpendBias:.15}},
 balanced:{key:'balanced',nameKo:'균형형',delta:{}}
}
export const AI_STYLE_ORDER=Object.keys(AI_STYLES)

export function clampAiWeights(raw={}){
 const out={}
 for(const k of AI_WEIGHT_KEYS){
  const [lo,hi]=AI_WEIGHT_BOUNDS[k]
  const v=Number.isFinite(raw[k])?raw[k]:DEFAULT_AI_WEIGHTS[k]
  out[k]=Math.min(hi,Math.max(lo,v))
 }
 return out
}

export function normalizeDifficulty(raw){
 const aliases={grunt:'easy',ace:'normal',gym:'hard'}
 const mapped=aliases[raw]||raw
 return AI_TIERS[mapped]?mapped:'normal'
}

export function resolveBotProfile(difficulty,seatIndex,seed=1,override=null){
 const tierKey=normalizeDifficulty(override?.tier||difficulty)
 const tier=AI_TIERS[tierKey]
 let styleKey=override?.style
 if(!styleKey||!AI_STYLES[styleKey]){
  if(tierKey==='champion')styleKey=AI_STYLE_ORDER[(seatIndex+Math.abs(seed|0))%AI_STYLE_ORDER.length]
  else styleKey=AI_STYLE_ORDER[(seatIndex*3+Math.abs(seed|0))%AI_STYLE_ORDER.length]
 }
 const style=AI_STYLES[styleKey]
 const base=tierKey==='champion'
  ?CHAMPION_WEIGHTS
  :tierKey==='elite4'
   ?Object.fromEntries(AI_WEIGHT_KEYS.map(k=>[k,(DEFAULT_AI_WEIGHTS[k]+CHAMPION_WEIGHTS[k])/2]))
   :DEFAULT_AI_WEIGHTS
 const merged={}
 const blend=tierKey==='champion'?.45:1
 for(const k of AI_WEIGHT_KEYS){
  merged[k]=(override?.weights?.[k]??base[k])+(style.delta[k]||0)*blend
 }
 return {
  tier:tierKey,
  tierNameKo:tier.nameKo,
  style:styleKey,
  styleNameKo:style.nameKo,
  reactionMs:override?.reactionMs??tier.reactionMs,
  overworldMs:override?.overworldMs??tier.overworldMs??tier.reactionMs,
  noise:override?.noise??tier.noise,
  k:override?.k??tier.k,
  caps:override?.caps?{...tier.caps,...override.caps}:{...tier.caps},
  capPolicy:override?.capPolicy??tier.capPolicy,
  weights:clampAiWeights(merged)
 }
}

const aiLive=p=>p.team.filter(m=>m.hp>0)
const aiBagCount=p=>Object.values(p.bag).reduce((a,b)=>a+b,0)
const aiRatio=(m,r)=>Math.max(1,Math.floor(m.max*r))

function aiEstStat(m,key,game,exact=false){
 if(exact||m.stat?.[key])return game.stat(m,key)
 const base=m.spec.baseStats[key]
 const n=Math.floor((2*base+31)*m.level/100)
 return key==='H'?(m.spec.hpOverride??n+m.level+10):n+5
}

export function aiEstimateHit(game,atk,def,z,knowDefStats=false){
 if(!atk?.hp||!def?.hp)return 0
 const basePower=game.finalPower??game.basePower()
 const weather=game.d.rules.weather.definitions[z.weather]
 const field=game.d.rules.fields[z.field]
 const atkKey=atk.physical?'A':'C',defKey=atk.physical?'B':'D'
 const attack=aiEstStat(atk,atkKey,game,true)
 let defense=aiEstStat(def,defKey,game,knowDefStats)
 for(const t of game.activeTypes(def))defense*=weather.defense?.[t]?.[defKey]||1
 const boost=game.effect(atk),guard=knowDefStats?game.effect(def):{}
 let total=0
 const atkTypes=game.activeTypes(atk)
 for(const t of atkTypes){
  const type=game.d.typesById.get(t),v=game.versus(t,def),typeBonus=atk.badgeType===t?5:0
  let x=(Math.floor((Math.floor(.4*atk.level)+2)*((basePower+typeBonus)*type.powerMultiplier)*attack/(50*defense))+2)*1.5*v/atkTypes.length
  x*=weather.attack?.[t]??1
  if(game.grounded(atk))x*=field.groundedAttack?.[t]??1
  if(game.grounded(def))x*=field.groundedIncoming?.[t]??1
  if(t===guard.immuneTo)x=0
  if(atk.physical&&atk.status?.burn)x*=.7
  if(boost.kind==='damageAndRecoil'||boost.kind==='componentDamage'&&boost.type===t)x*=boost.multiplier
  if(guard.kind==='resistComponent'&&guard.type===t&&x>=1&&(!guard.requiresWeakness||v>1))x*=.5
  if(x>=1)total+=Math.floor(x)
 }
 if(atk.held==='expert-belt'&&game.matchup(atk,def)>=1.5)total=Math.floor(total*1.2)
 return total
}

export function aiMonScore(game,m,party,w){
 const bst=m.spec.bst||400
 const evoBonus=game.d.evolutionsByFrom.has(m.spec.id)?12:0
 const levelScore=m.level*3.2
 const bstScore=bst*0.14
 const hpFactor=m.hp?(0.55+0.45*(m.hp/m.max)):0.18
 let covBonus=0
 if(party?.length){
  const seen=new Set(party.filter(x=>x!==m).flatMap(x=>x.spec.types))
  const fresh=m.spec.types.filter(t=>!seen.has(t)).length
  covBonus=fresh*12*w.partyCoverageWeight
 }
 const atkFit=Math.abs((m.physical?m.spec.baseStats.A:m.spec.baseStats.C)-Math.max(m.spec.baseStats.A,m.spec.baseStats.C))<12?10:-6
 return (levelScore+bstScore+evoBonus+atkFit+covBonus)*hpFactor
}

export function aiBestHeldScore(game,m,itemId,w,style=null){
 const it=game.d.itemsById.get(itemId)
 if(!it||!it.held)return -1
 const e=it.effect||{}
 const survBonus=style==='survivor'
 if(it.category==='megaStone'){
  const baseId=m.baseSpec?.id||m.spec.id
  return it.effect?.baseId===baseId?(m.megaForm?70:68):0
 }
 if(e.species&&!e.species.includes(m.spec.dex))return 0
 if(e.requiresEvolutionEdge&&!game.d.evolutionsByFrom.has(m.spec.id))return 0
 if(e.kind==='componentDamage')return m.spec.types.includes(e.type)?(e.multiplier>=1.2?34:24):0
 if(e.kind==='damageAndRecoil')return 42
 if(itemId==='expert-belt')return 38
 if(itemId==='leftovers')return 44+(survBonus?10:0)
 if(itemId==='choice-band')return m.physical?42:0
 if(itemId==='choice-specs')return !m.physical?42:0
 if(itemId==='choice-scarf')return 36
 if(itemId==='assault-vest')return 32+(survBonus?10:0)
 if(itemId==='focus-sash')return 30+(survBonus?8:0)
 if(itemId==='rocky-helmet')return 26+(survBonus?8:0)
 if(itemId==='quick-claw'||itemId==='scope-lens')return 24
 if(itemId==='eviolite')return 38+(survBonus?10:0)
 if(e.species&&e.species.includes(m.spec.dex))return 46
 if(e.kind==='autoHeal')return 24
 if(itemId==='lum-berry')return 20
 if(e.kind==='autoCure')return 12
 if(e.kind==='airborne'||e.kind==='prevent')return 16
 return 8
}

function aiPick(game,p,list,score){
 if(!list.length)return null
 const sorted=[...list].sort((a,b)=>score(b)-score(a))
 const noise=p.ai?.noise??game.difficulty?.explorationProbability??0.15
 const k=p.ai?.k??game.difficulty?.reasonableCandidateLimit??3
 return game.random()<noise?game.pick(sorted.slice(0,Math.min(k,sorted.length))):sorted[0]
}

function aiStatBump(p,key){
 if(p.aiStats)p.aiStats[key]=(p.aiStats[key]||0)+1
}

function aiSafeBfsStep(game,startZone,targetSet){
 const visited=new Set([startZone])
 const queue=startZone.neighborIds.map(id=>game.zone.get(id)).filter(Boolean).map(n=>({zone:n,first:n}))
 for(const node of queue){
  if(targetSet.has(node.zone))return node.first
  if(visited.has(node.zone)||node.zone.closed)continue
  visited.add(node.zone)
  for(const id of node.zone.neighborIds){
   const next=game.zone.get(id)
   if(next&&!visited.has(next)&&!next.closed)queue.push({zone:next,first:node.first})
  }
 }
 return null
}

function aiManagePartyAndItems(game,p,caps,w){
 const live=aiLive(p)
 const front=p.team.slice(0,3).filter(m=>m.hp>0)
 // 1. Party swap: keep healthiest & strongest 3 in slots 0..2
 if(caps.partySwap&&p.team.length>1){
  const ranked=[...p.team].sort((a,b)=>(b.hp>0)-(a.hp>0)||aiMonScore(game,b,p.team,w)-aiMonScore(game,a,p.team,w))
  for(let slot=0;slot<Math.min(3,ranked.length);slot++){
   const want=ranked[slot]
   if(p.team[slot]!==want&&!p.team[slot]?.status?.trap&&!want.status?.trap){
    const from=p.team.indexOf(want)
    if(from>slot&&game.swapParty(p,from,slot)){aiStatBump(p,'swap');return true}
   }
  }
 }
 // 2. Automatic evolutions + evolution stone items
 for(const m of live){
  const autoEdge=game.evolutions(p,m)[0]
  if(autoEdge)game.evolve(p,m,autoEdge)
  if(caps.evoItems){
   for(const itemId of Object.keys(p.bag)){
    const edge=game.evolutions(p,m,itemId)[0]
    if(edge&&game.action(p,'useItem',m,itemId)){aiStatBump(p,'evoItem');return true}
   }
  }
 }
 // 3. Mints (Elite4 / Champion)
 if(caps.mints){
  for(const m of front){
   if(p.bag['attack-mint']){
    const diff=m.spec.baseStats.A-m.spec.baseStats.C
    if((m.physical&&diff<=-10)||(!m.physical&&diff>=10)){
     game.use(p,m,'attack-mint');aiStatBump(p,'mint')
    }
   }
   if(p.bag['nature-mint']){
    const atkKey=m.physical?'A':'C',unusedKey=m.physical?'C':'A'
    const cur=m.nature?.modifiers||{}
    if(!((cur[atkKey]>1||cur.S>1)&&cur[unusedKey]<1)){
     const best=game.d.natures.find(n=>n.modifiers[atkKey]>1&&n.modifiers[unusedKey]<1)||game.d.natures.find(n=>n.modifiers.S>1&&n.modifiers[unusedKey]<1)
     if(best){game.use(p,m,'nature-mint',best);aiStatBump(p,'mint')}
    }
   }
  }
 }
 // 4. Smart held equipment
 const bagEquip=Object.keys(p.bag).filter(id=>game.d.itemsById.get(id)?.held)
 if(caps.smartEquip){
  const targets=front.length?front:live.slice(0,3)
  const style=p.ai?.style
  for(const m of targets){
   if(m.status?.trap)continue
   const curScore=m.held?aiBestHeldScore(game,m,m.held,w,style):0
   let bestId=null,bestScore=curScore
   for(const itemId of bagEquip){
    if(!p.bag[itemId])continue
    const it=game.d.itemsById.get(itemId)
    if(it?.category==='megaStone'&&p.team.some(x=>x!==m&&x.megaForm))continue
    const sc=aiBestHeldScore(game,m,itemId,w,style)
    if(sc>bestScore+6){bestScore=sc;bestId=itemId}
   }
   if(bestId&&(!m.held||aiBagCount(p)<24)){
    game.equip(p,m,bestId);aiStatBump(p,'equip')
    return false
   }
  }
 }else if(bagEquip.length&&live[0]&&!live[0].held){
  game.equip(p,live[0],bagEquip[0]);aiStatBump(p,'equip')
 }
 // 5. Heal / Revive / Cure / Exp Candy
 const medicine=['full-restore','hyper-potion','super-potion','potion'].find(id=>p.bag[id])
 for(const m of front){
  if(medicine&&m.hp/m.max<w.healThreshold&&game.action(p,'useItem',m,medicine))return true
 }
 if(caps.smartEquip){
  const fainted=p.team.find(m=>!m.hp)
  const rev=['max-revive','revive'].find(id=>p.bag[id])
  if(fainted&&rev&&game.action(p,'useItem',fainted,rev))return true
  if(p.bag['full-heal']){
   const sick=front.find(m=>m.status.burn||m.status.poison||m.status.paralysis||m.status.sleep||m.status.freeze)
   if(sick&&game.action(p,'useItem',sick,'full-heal'))return true
  }
 }
 if(caps.candy){
  const candies=Object.keys(p.bag).filter(id=>id.startsWith('exp-candy')).sort((a,b)=>game.d.itemsById.get(b).effect.amount-game.d.itemsById.get(a).effect.amount)
  if(candies.length&&front[0]&&w.candyPriority>0.3){
   const target=front.slice().sort((a,b)=>a.level-b.level||aiMonScore(game,b,p.team,w)-aiMonScore(game,a,p.team,w))[0]
   const qty=p.bag[candies[0]]||1
   if(target&&target.level<55&&game.action(p,'useItem',target,candies[0],false,qty))return true
  }
 }
 // 6. Shop management
 if(caps.shop){
  for(const itemId of Object.keys(p.bag)){
   if(game.d.itemsById.get(itemId)?.category==='treasure'){
    while(p.bag[itemId]>0){game.trade(p,itemId,false);aiStatBump(p,'shopSell')}
   }
  }
  const stock=game.stock(p)
  const totalBalls=['poke-ball','great-ball','ultra-ball'].reduce((s,id)=>s+(p.bag[id]||0),0)
  const totalMeds=['potion','super-potion','hyper-potion','full-restore'].reduce((s,id)=>s+(p.bag[id]||0),0)
  // Sell junk or excess items when bag crowded or broke
  if(aiBagCount(p)>=17||p.coins<160){
   for(const itemId of Object.keys(p.bag)){
    const it=game.d.itemsById.get(itemId)
    if(!it||it.category==='badge')continue
    const isEvoUsed=it.category==='evolution'&&p.team.some(m=>game.evolutions(p,m,itemId).length)
    const junkHeld=it.held&&!p.team.some(m=>aiBestHeldScore(game,m,itemId,w,p.ai?.style)>=16)
    const excessBall=itemId==='poke-ball'&&p.bag['poke-ball']>3&&(p.bag['great-ball']||p.bag['ultra-ball'])
    const excessPotion=itemId==='potion'&&p.bag.potion>2&&(p.bag['super-potion']||p.bag['hyper-potion'])
    if((it.category==='evolution'&&!isEvoUsed&&game.time>180000)||junkHeld||excessBall||excessPotion){
     game.trade(p,itemId,false);aiStatBump(p,'shopSell');break
    }
   }
  }
  if(aiBagCount(p)<23){
   const wantCure=(!p.bag['full-heal']&&front.some(m=>m.status.burn||m.status.poison))?stock.find(t=>t.id==='full-heal'):null
   const wantRevive=p.team.some(m=>!m.hp)?stock.find(t=>t.id==='revive'||t.id==='max-revive'):null
   const wantEvo=stock.find(t=>t.category==='evolution'&&p.team.some(m=>game.evolutions(p,m,t.id).length))
   const bestBall=['ultra-ball','great-ball','poke-ball'].map(id=>stock.find(t=>t.id===id)).find(Boolean)
   const bestMed=['full-restore','hyper-potion','super-potion','potion'].map(id=>stock.find(t=>t.id===id)).find(Boolean)
   const wantHeld=stock.filter(t=>t.held&&p.coins>=t.price).map(t=>({t,sc:Math.max(...front.map(m=>aiBestHeldScore(game,m,t.id,w,p.ai?.style)))})).filter(x=>x.sc>=30).sort((a,b)=>b.sc-a.sc)[0]?.t
   const wantFly=!p.bag['fly-ticket']&&p.coins>=280?stock.find(t=>t.id==='fly-ticket'):null
   const offensiveFirst=p.ai?.style==='hunter'||p.ai?.style==='hypercarry'
   const defensiveGear=p.ai?.style==='survivor'&&totalMeds>=2&&wantHeld&&Math.max(...front.map(m=>aiBestHeldScore(game,m,wantHeld.id,w,'survivor')))>=40?wantHeld:null
   const candidate=wantRevive||wantCure||wantEvo||(offensiveFirst&&wantHeld)||defensiveGear||(totalMeds<w.potionStockTarget*w.shopSpendBias?bestMed:null)||(totalBalls<w.ballStockTarget*w.shopSpendBias?bestBall:null)||wantHeld||wantFly||(p.coins>=1100&&totalMeds<5?bestMed:null)
   const price=game.shopPrice?.(candidate)??candidate.price
   if(candidate&&p.coins>=price){
    game.trade(p,candidate.id,true);aiStatBump(p,'shopBuy')
   }
  }
 }
 return false
}

function aiDecideFinal(game,p,caps,w){
 const team=aiLive(p),lead=p.team[0]
 const foes=game.alive.filter(q=>q!==p)
 if(!team.length||!foes.length)return
 const medicine=['full-restore','hyper-potion','super-potion','potion'].find(id=>p.bag[id])
 if(!caps.finalTactics){
  const target=aiPick(game,p,foes,q=>game.matchup(lead,q.team[0])-(q.team[0].hp/q.team[0].max))
  const swap=aiPick(game,p,team.slice(1),m=>game.matchup(m,target.team[0])-game.matchup(target.team[0],m)+(m.hp/m.max))
  if(swap&&!lead.status.trap&&game.matchup(target.team[0],lead)>=2&&game.matchup(target.team[0],swap)<1&&game.random()<.55)p.choice={kind:'switch',m:swap}
  else p.choice=medicine&&lead.hp/lead.max<.35?{kind:'item',id:medicine,m:lead}:{kind:'attack',target}
  return
 }
 const rev=['max-revive','revive'].find(id=>p.bag[id])
 const faintedBest=rev?p.team.filter(m=>!m.hp).sort((a,b)=>aiMonScore(game,b,p.team,w)-aiMonScore(game,a,p.team,w))[0]:null
 const scoredFoes=foes.map(q=>{
  const ql=q.team[0]
  const outDmg=aiEstimateHit(game,lead,ql,p.region,false)
  const inDmg=aiEstimateHit(game,ql,lead,p.region,false)
  const ko=outDmg>=ql.hp?1:0
  const faster=game.speed(lead)>=aiEstStat(ql,'S',game,false)?1:0
  const danger=inDmg>=lead.hp?1:0
  const sc=outDmg/Math.max(1,ql.hp)*w.pvpDamageWeight+ko*2.2*w.pvpKillBonus+faster*0.4*w.pvpSpeedWeight-danger*0.6
  return {q,ql,outDmg,inDmg,ko,faster,sc}
 }).sort((a,b)=>b.sc-a.sc)
 const best=scoredFoes[0]
 // Kill secure or urgent heal or tactical switch
 if(best.ko&&best.faster){p.choice={kind:'attack',target:best.q};return}
 if(faintedBest&&team.length<=2){p.choice={kind:'item',id:rev,m:faintedBest};return}
 const worstIn=Math.max(...scoredFoes.map(x=>x.inDmg))
 if(team.length>1&&!lead.status.trap&&worstIn>=lead.hp*0.85){
  const bestSub=team.slice(1).map(m=>{
   const subScore=scoredFoes.reduce((s,x)=>s+aiEstimateHit(game,m,x.ql,p.region,false)/Math.max(1,x.ql.hp)-aiEstimateHit(game,x.ql,m,p.region,false)/Math.max(1,m.hp),0)
   return {m,subScore}
  }).sort((a,b)=>b.subScore-a.subScore)[0]
  const stayScore=scoredFoes.reduce((s,x)=>s+x.outDmg/Math.max(1,x.ql.hp)-x.inDmg/Math.max(1,lead.hp),0)
  if(bestSub&&bestSub.subScore>stayScore+0.4/Math.max(0.2,w.finalSwitchBias)){
   p.choice={kind:'switch',m:bestSub.m};return
  }
 }
 if(medicine&&lead.hp/lead.max<Math.min(0.65,w.healThreshold)&&!(best.ko&&best.faster)){
  p.choice={kind:'item',id:medicine,m:lead};return
 }
 p.choice={kind:'attack',target:aiPick(game,p,scoredFoes,x=>x.sc).q}
}

function aiDecideFight(game,p,caps,w){
 const f=p.fight,wild=f.wild
 const front=p.team.slice(0,3).filter(m=>m.hp>0)
 const live=aiLive(p)
 if(!front.length){if(wild)game.choose(p,{kind:'flee'});return}
 const enemies=wild?[wild]:f.league?f.league.team.slice(0,1).filter(m=>m?.hp):f.villain?aiLive(f.villain).slice(0,3):aiLive(f.players.find(q=>q!==p)).slice(0,3)
 if(!enemies.length)return

 const monScore=a=>{
  if(!caps.damageMath){
   return enemies.reduce((sum,b)=>sum+game.matchup(a,b)-0.5*game.matchup(b,a),0)+(a.hp/a.max)+a.level/30
  }
  return enemies.reduce((sum,b)=>{
   const out=aiEstimateHit(game,a,b,p.region,false)/Math.max(1,b.hp)
   const inc=aiEstimateHit(game,b,a,p.region,false)/Math.max(1,a.hp)
   const ko=out>=1?1.5*w.pvpKillBonus:0
   const faster=game.speed(a)>=aiEstStat(b,'S',game,false)?0.35*w.pvpSpeedWeight:0
   return sum+out*w.pvpDamageWeight+ko+faster-inc*w.wildDangerBias
  },0)+(a.hp/a.max)*0.5
 }
 const chosenMon=aiPick(game,p,front,monScore)

 if(f.league){
  const team=aiLive(p),lead=p.team[0],enemy=f.league.team[0]
  if(!team.length||!enemy?.hp)return
  if(!lead?.hp){const next=team[0];if(next)game.chooseLeague(p,{kind:'switch',m:next});return}
  if(team.length===1&&lead.hp/lead.max<0.28&&f.league.team.filter(m=>m.hp>0).length>=2&&f.league.role!=='champion'){game.chooseLeague(p,{kind:'surrender'});return}
  const medicine=['full-restore','hyper-potion','super-potion','potion'].find(id=>p.bag[id])
  if(caps.finalTactics){
   const rev=['max-revive','revive'].find(id=>p.bag[id])
   const faintedBest=rev?p.team.filter(m=>!m.hp).sort((a,b)=>aiMonScore(game,b,p.team,w)-aiMonScore(game,a,p.team,w))[0]:null
   if(team.length<=2&&faintedBest&&game.usable(p,faintedBest,rev)){game.chooseLeague(p,{kind:'item',id:rev,m:faintedBest});return}
   const out=aiEstimateHit(game,lead,enemy,p.region,false)
   const inc=aiEstimateHit(game,enemy,lead,p.region,false)
   const faster=game.speed(lead)>=aiEstStat(enemy,'S',game,false)
   const staySc=out/Math.max(1,enemy.hp)-inc/Math.max(1,lead.hp)
   if(team.length>1&&!lead.status?.trap&&!(out>=enemy.hp&&faster)&&(inc>=lead.hp*0.75||staySc<-0.35)){
    const bestSub=team.filter(m=>m!==lead).map(m=>({
     m,
     sc:aiEstimateHit(game,m,enemy,p.region,false)/Math.max(1,enemy.hp)-aiEstimateHit(game,enemy,m,p.region,false)/Math.max(1,m.hp)
    })).sort((a,b)=>b.sc-a.sc)[0]
    if(bestSub&&bestSub.sc>staySc+0.45){game.chooseLeague(p,{kind:'switch',m:bestSub.m});return}
   }
   if(medicine&&lead.hp/lead.max<Math.min(0.55,w.healThreshold)&&!(out>=enemy.hp&&faster)&&game.usable(p,lead,medicine)){game.chooseLeague(p,{kind:'item',id:medicine,m:lead});return}
  }else if(medicine&&lead.hp/lead.max<0.45&&game.usable(p,lead,medicine)){game.chooseLeague(p,{kind:'item',id:medicine,m:lead});return}
  game.chooseLeague(p,{kind:'attack'});return
 }
 if(f.villain){
  game.choose(p,{kind:'attack',m:chosenMon});return
 }
 if(wild){
  const bestBall=wild.noCapture?null:['ultra-ball','great-ball','poke-ball'].find(id=>p.bag[id])
  if(bestBall){
   const isEvent=!!wild.event
   const teamFull=p.team.length>=6
   const weakest=p.team.filter(x=>!x.hp||!x.status?.trap).sort((a,b)=>aiMonScore(game,a,p.team,w)-aiMonScore(game,b,p.team,w))[0]
   const wildScore=aiMonScore(game,wild,p.team,w)+(isEvent?30*w.legendaryPriority:0)
   const weakScore=weakest?aiMonScore(game,weakest,p.team,w):0
   const legacyPolicy=p.capturePolicy||p.ai?.capPolicy
   let wantCatch=false
   const teamLimit=legacyPolicy?.limit??6
   if(isEvent){
    if(caps.damageMath&&!wild.status?.trap&&!game.activeTypes(wild).includes('ghost')){
     const bugMon=front.find(m=>game.activeTypes(m).includes('bug')&&m.hp/m.max>=0.45&&aiEstimateHit(game,m,wild,p.region,false)<wild.hp*0.85)
     if(bugMon){game.choose(p,{kind:'attack',m:bugMon});return}
    }
    wantCatch=(!teamFull||!!weakest)&&game.random()<(legacyPolicy?.chance??0.92)
   }else if(p.capturePolicy){
    wantCatch=live.length<p.capturePolicy.limit&&game.random()<p.capturePolicy.chance
   }else if(live.length<teamLimit||teamFull){
    const needBody=live.length<Math.min(w.captureTargetSize,teamLimit)
    const worthReplace=teamFull&&weakest&&(wildScore-weakScore>=w.captureReplaceGain)
    const upgradeNotFull=!teamFull&&p.team.length<teamLimit&&(wildScore>=weakScore+12||needBody)
    const rate=game.rate(wild,bestBall,p)
    const capRate=legacyPolicy?.chance??0.95
    const tryChance=Math.min(capRate,Math.max(0.25,w.captureDesire*(rate>0.35?1.08:0.75)))
    wantCatch=(needBody||worthReplace||upgradeNotFull)&&(!teamFull||!!weakest)&&game.random()<tryChance
   }
   if(wantCatch&&game.choose(p,{kind:'ball',id:bestBall,replace:weakest})){
    return
   }
  }
  const bestHp=chosenMon.hp/chosenMon.max
  if(caps.smartFlee&&bestHp<=0.65){
   const danger=aiEstimateHit(game,wild,chosenMon,p.region,false)
   const out=aiEstimateHit(game,chosenMon,wild,p.region,false)
   const lethalRisk=danger>=chosenMon.hp&&out<wild.hp
   if(!wild.event&&!wild.noFlee&&(bestHp<w.wildFleeHp||(live.length===1&&lethalRisk&&bestHp<0.52))){
    aiStatBump(p,'flee')
    game.choose(p,{kind:'flee'})
    return
   }
  }else if(live.length===1&&bestHp<0.3&&!wild.event&&!wild.noFlee){
   aiStatBump(p,'flee')
   game.choose(p,{kind:'flee'})
   return
  }
 }
 game.choose(p,{kind:'attack',m:chosenMon})
}

export function decideBot(game,p){
 if(p.busy||p.choice||!p.fight?.league&&game.round&&game.time<game.finalOpens)return
 const inCombat=!!(game.round||p.fight)
 const thinkMs=inCombat?(p.ai?.reactionMs??game.decisionMs):(p.ai?.overworldMs??p.ai?.reactionMs??game.decisionMs)
 if(game.time<p.think)return
 p.think=game.time+thinkMs
 const caps=p.ai?.caps||AI_TIERS.normal.caps
 const w=p.ai?.weights||DEFAULT_AI_WEIGHTS
 const live=aiLive(p)
 if(!live.length)return

 if(p.fight?.league){aiDecideFight(game,p,caps,w);return}
 if(game.round){aiDecideFinal(game,p,caps,w);return}
 if(p.fight){aiDecideFight(game,p,caps,w);return}
 const avgHpPre=live.reduce((s,m)=>s+m.hp/m.max,0)/live.length
 if(game.isRaidZone?.(p.region)&&avgHpPre>=0.45&&game.time>=(p.raidCd||0)&&game.attackRaid?.(p))return
 const gymSlot=game.activeGyms?.find(g=>g.regionId===p.region.id&&!g.cleared)
 if(caps.smartMove&&!p.badgeType&&gymSlot&&gymSlot.lockedBy==null&&live.length>=4&&avgHpPre>=0.8&&live[0].level>=22&&p.team.slice(0,3).some(m=>m.hp>0&&game.activeTypes(m).includes(gymSlot.type))&&!game.isRaidZone?.(p.region)&&game.random()<0.25){
  if(game.challengeGym?.(p))return
 }
 const eliteSlot=game.activeElites?.find(e=>e.regionId===p.region.id&&!p.defeatedElites?.has(e.eliteId))
 if(caps.mints&&eliteSlot&&live.length>=5&&avgHpPre>=0.80&&live[0].level>=36&&!game.isRaidZone?.(p.region)&&game.random()<0.35){
  if(game.challengeElite?.(p))return
 }
 if(p.regionEvent){
  if(p.regionEvent.kind==='nurseJoy'){
   const target=p.team.filter(m=>!m.hp).sort((a,b)=>b.level-a.level)[0]||p.team.filter(m=>m.hp<m.max||Object.keys(m.status).length).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0]
   game.resolveRegionEvent(p,target?{kind:'pick',uid:target.uid}:{kind:'cancel'})
  }else if(p.regionEvent.kind==='labTerminal'){
   const mismatch=live.map(m=>{
    const diff=m.physical?(m.stat.C-m.stat.A):(m.stat.A-m.stat.C)
    return {m,diff}
   }).sort((a,b)=>b.diff-a.diff)[0]
   game.resolveRegionEvent(p,mismatch&&mismatch.diff>=15?{kind:'flip',uid:mismatch.m.uid}:{kind:'xp'})
  }else if(p.regionEvent.kind==='sycamore'){
   const healthy=live.length>=3&&live.slice(0,3).every(m=>m.hp/m.max>=0.65)
   game.resolveRegionEvent(p,healthy?{kind:'challenge'}:{kind:'cancel'})
  }else if(p.regionEvent.kind==='sycamoreAdopt'){
   const weakest=p.team.filter(m=>!m.hp||!m.status?.trap).sort((a,b)=>aiMonScore(game,a,p.team,w)-aiMonScore(game,b,p.team,w))[0]
   game.resolveRegionEvent(p,weakest?{kind:'adopt',uid:weakest.uid}:{kind:'skip'})
  }else game.resolveRegionEvent(p,null)
  return
 }

 const z=p.region
 const adjacent=z.neighborIds.map(id=>game.zone.get(id)).filter(Boolean)
 const neighbors=adjacent.filter(n=>!n.closed)
 const canFly=!!(p.bag['fly-ticket']&&!(p.bound>game.time&&!z.closed))
 const flyPool=canFly?game.zones.filter(n=>!n.closed&&n!==z):[]
 if(z.closed&&!neighbors.length){
  const first=aiSafeBfsStep(game,z,new Set(game.safe))
  if(first&&game.action(p,'move',first)){aiStatBump(p,'move');return}
  if(flyPool.length){
   const dest=aiPick(game,p,flyPool,n=>(!n.warn?50:0)+n.neighborIds.filter(id=>!game.zone.get(id)?.closed).length*3)
   if(dest&&game.action(p,'useItem',dest,'fly-ticket'))return
  }
 }
 if(z.warn||z.closed){
  const to=aiPick(game,p,neighbors,n=>(!n.warn?50:0)+n.neighborIds.filter(id=>!game.zone.get(id)?.closed).length*4-(game.noises.filter(a=>a.region===n&&a.until>game.time).length*w.moveNoiseAvoid))
  if(to&&game.action(p,'move',to)){aiStatBump(p,'move');return}
 }

 if(aiManagePartyAndItems(game,p,caps,w))return

 // Stealth in noisy danger if hurting
 const localNoise=game.noises.filter(a=>a.until>game.time&&(a.region===z||a.region.neighborIds.includes(z.id))).length
 const avgHp=live.reduce((s,m)=>s+m.hp/m.max,0)/live.length
 const totalMeds=['potion','super-potion','hyper-potion','full-restore'].reduce((s,id)=>s+(p.bag[id]||0),0)
 const healZones=new Set(['hospital','flower-field','plaza'])
 if(caps.smartMove&&localNoise>=2&&(avgHp<0.6||live.length<2)&&p.hidden<=game.time&&game.random()<Math.min(0.65,0.18*w.stealthDangerBias)){
  if(game.action(p,'stealth')){aiStatBump(p,'stealth');return}
 }

 // Smart movement / Event chasing / Fly-ticket mobility / Exploration
 const activeEvents=game.wild.filter(m=>m.event&&m.hp&&m.expiry>game.time&&!m.region.closed)
 const eventHealthy=p.ai?.tier==='elite4'?(live.length>=4&&avgHp>=0.78):(live.length>=3&&avgHp>=0.70)
 if(caps.eventChase&&activeEvents.length&&eventHealthy){
  const targetZones=new Set(activeEvents.map(m=>m.region))
  if(!targetZones.has(z)){
   if(canFly&&!neighbors.some(n=>targetZones.has(n))&&game.random()<Math.min(0.85,0.35*w.moveEventChase)){
    const dest=game.pick([...targetZones].filter(r=>!r.closed&&r!==z))
    if(dest&&game.action(p,'useItem',dest,'fly-ticket'))return
   }
   if(neighbors.length){
    const step=aiSafeBfsStep(game,z,targetZones)
    if(step&&!step.closed&&game.random()<Math.min(0.85,0.28*w.moveEventChase)){
     if(game.action(p,'move',step)){aiStatBump(p,'move');return}
    }
   }
  }
 }

 if(canFly&&caps.smartMove&&avgHp<0.55&&totalMeds<1&&!healZones.has(z.id)){
  const dest=aiPick(game,p,flyPool.filter(n=>healZones.has(n.id)&&!n.warn),n=>(n.id==='hospital'?6:4)-game.noises.filter(a=>a.region===n&&a.until>game.time).length*w.moveNoiseAvoid)
  if(dest&&game.random()<0.6&&game.action(p,'useItem',dest,'fly-ticket'))return
 }

 if(caps.smartMove&&neighbors.length){
  const moveChance=w.moveBaseChance+(healZones.has(z.id)&&avgHp>0.82&&totalMeds>=2?0.10:0)
  if(game.random()<moveChance){
   const powerRatio=live.length/4+(avgHp-0.5)
   const to=aiPick(game,p,neighbors,n=>{
    const safeDeg=n.neighborIds.filter(id=>!game.zone.get(id)?.closed&&!game.zone.get(id)?.warn).length
    const nNoise=game.noises.filter(a=>a.region===n&&a.until>game.time).length
    const hasEvent=eventHealthy&&activeEvents.some(m=>m.region===n)?12*w.moveEventChase:0
    const hospBonus=(healZones.has(n.id)&&(avgHp<0.6||totalMeds<1))?(n.id==='hospital'?9:7):0
    const coastBonus=(n.id==='coast'&&game.time<300000&&p.coins<150)?3.5:0
    const gymBonus=!p.badgeType&&live.length>=4&&avgHp>=0.78&&live[0].level>=22&&game.activeGyms?.some(g=>g.regionId===n.id&&!g.cleared&&g.lockedBy==null&&p.team.slice(0,3).some(m=>m.hp>0&&game.activeTypes(m).includes(g.type)))?8:0
    const eliteBonus=caps.mints&&live.length>=5&&avgHp>=0.80&&live[0].level>=36&&game.activeElites?.some(e=>e.regionId===n.id&&!p.defeatedElites?.has(e.eliteId))?5:0
    const raidBonus=game.isRaidZone?.(n)&&avgHp>=0.55?7:0
    const megaBonus=game.faction?.id==='flare'&&game.megaSpot?.regionId===n.id&&game.time<game.megaSpot.until?5:0
    const outerCalm=safeDeg<=2&&nNoise===0&&!n.warn?1.4:0
    const aggro=(caps.eventChase&&eventHealthy&&powerRatio>1.30?nNoise*w.moveNoiseHunt:-nNoise*w.moveNoiseAvoid)
    return (n.warn?-20:0)+safeDeg*w.moveSafeCenterBias*0.35+hasEvent+hospBonus+coastBonus+gymBonus+eliteBonus+raidBonus+megaBonus+outerCalm+aggro
   })
   if(to&&game.action(p,'move',to)){aiStatBump(p,'move');return}
  }
 }else if(game.random()<0.13){
  const to=game.pick(neighbors.filter(n=>!n.warn))||game.pick(neighbors)
  if(to&&game.action(p,'move',to)){aiStatBump(p,'move');return}
 }

 game.action(p,live.length<2&&game.random()<0.1?'stealth':'search')
}
