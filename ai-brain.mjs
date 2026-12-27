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

const AI_STAGE_MAP={A:'atk',B:'def',C:'spa',D:'spd',S:'spe',atk:'atk',def:'def',spa:'spa',spd:'spd',spe:'spe'}
const AI_OHKO_MOVES=new Set(['guillotine','horn-drill','fissure','sheer-cold'])
const AI_PUNCH_MOVES=new Set(['comet-punch','mega-punch','fire-punch','ice-punch','thunder-punch','mach-punch','focus-punch','sky-uppercut','shadow-punch','dynamic-punch','drain-punch','bullet-punch','hammer-arm','meteor-mash','power-up-punch','dizzy-punch','ice-hammer','plasma-fists','double-iron-bash','wicked-blow','surging-strikes','headlong-rush','jet-punch','rage-fist'])
const AI_BITE_MOVES=new Set(['bite','crunch','hyper-fang','poison-fang','thunder-fang','ice-fang','fire-fang','psychic-fangs','fishious-rend','jaw-lock'])
const AI_PULSE_MOVES=new Set(['aura-sphere','dark-pulse','dragon-pulse','water-pulse','origin-pulse','terrain-pulse'])
const AI_SLICE_MOVES=new Set(['aerial-ace','air-cutter','air-slash','aqua-cutter','behemoth-blade','bitter-blade','ceaseless-edge','cross-poison','cut','fury-cutter','kowtow-cleave','leaf-blade','night-slash','population-bomb','psycho-cut','razor-leaf','razor-shell','sacred-sword','secret-sword','shadow-claw','slash','solar-blade','stone-axe','tachyon-cutter','x-scissor'])
const AI_BALL_BOMB_MOVES=new Set(['acid-spray','aura-sphere','barrage','beak-blast','bullet-seed','egg-bomb','electro-ball','energy-ball','focus-blast','gyro-ball','ice-ball','magnet-bomb','mist-ball','mud-bomb','octazooka','pollen-puff','pyro-ball','rock-blast','rock-wrecker','searing-shot','seed-bomb','shadow-ball','sludge-bomb','syrup-bomb','weather-ball','zap-cannon'])
const AI_SOUND_MOVES=new Set(['alluring-voice','boomburst','bug-buzz','chatter','clanging-scales','clangorous-soul','disarming-voice','echoed-voice','eerie-spell','grass-whistle','growl','heal-bell','hyper-voice','metal-sound','noble-roar','overdrive','parting-shot','perish-song','psychic-noise','relic-song','roar','round','screech','sing','snarl','snore','sparkling-aria','supersonic','torch-song','uproar'])
const AI_WIND_MOVES=new Set(['air-cutter','bleakwind-storm','blizzard','fairy-wind','gust','heat-wave','hurricane','icy-wind','petal-blizzard','sandsear-storm','springtide-storm','tailwind','twister','whirlwind','wildbolt-storm','esper-wing','aeroblast','razor-wind','silver-wind','ominous-wind'])
const AI_EXPLOSION_MOVES=new Set(['self-destruct','explosion','mind-blown','misty-explosion'])
const AI_GROUND_HALVED_GRASSY=new Set(['earthquake','bulldoze','magnitude'])
const AI_POWDER_MOVES=new Set(['poison-powder','sleep-powder','stun-spore','spore','cotton-spore','rage-powder','magic-powder'])
const AI_MOLD_BREAKER=new Set(['mold-breaker','teravolt','turboblaze'])
const AI_MULTI_HIT_2=new Set(['bonemerang','double-kick','twineedle','double-hit','dual-chop','gear-grind','dragon-darts','dual-wingbeat','twin-beam','tachyon-cutter'])
const AI_MULTI_HIT_3=new Set(['triple-kick','triple-axel','triple-dive','surging-strikes'])
const AI_MULTI_HIT_2_5=new Set(['arm-thrust','barrage','bone-rush','bullet-seed','comet-punch','double-slap','fury-attack','fury-swipes','icicle-spear','pin-missile','rock-blast','scale-shot','spike-cannon','tail-slap','water-shuriken'])
const AI_SETUP_KEY={
 'swords-dance':'atk','dragon-dance':'atk','bulk-up':'atk','coil':'atk','shift-gear':'atk','hone-claws':'atk','belly-drum':'atk',
 'nasty-plot':'spa','tail-glow':'spa','calm-mind':'spa','quiver-dance':'spa',
 'shell-smash':'atk','work-up':'atk','growth':'atk','victory-dance':'atk','agility':'spe','rock-polish':'spe','iron-defense':'def','acid-armor':'def'
}
const AI_RECOIL_MOVES=new Set(['double-edge','flare-blitz','brave-bird','volt-tackle','wild-charge','head-smash','wood-hammer','take-down','submission','wave-crash','head-charge','light-of-ruin','high-jump-kick','jump-kick'])
const AI_HEAL_STATUS_MOVES=new Set(['recover','soft-boiled','milk-drink','slack-off','roost','synthesis','morning-sun','moonlight','shore-up','floral-healing','heal-order','life-dew','jungle-healing','lunar-blessing','rest','wish','purify','strength-sap','swallow'])

function aiStageMult(stage){
 const s=Math.max(-6,Math.min(6,stage||0))
 return s>=0?(2+s)/2:2/(2-s)
}
function aiAccMult(stage){
 const s=Math.max(-6,Math.min(6,stage||0))
 return s>=0?(3+s)/3:3/(3-s)
}
function aiSideOf(battle,key){return battle?.sides?.[key]||null}
function aiPlayerSideKey(owner){return owner?('p:'+owner.i):'foe'}
function aiKnownAbility(m,battle,know){
 if(!m)return null
 if(know)return m.battleTemp?.abilityOverride||m.abilityId||null
 return battle?.revealed?.abilities?.[m.uid]||null
}
function aiKnownHeld(m,battle,know){
 if(!m||m.heldConsumedInBattle||(m.battleTemp?.embargoTurns||0)>0)return null
 const ab=aiKnownAbility(m,battle,know)
 if(ab==='klutz')return null
 if(know){
  if(m.battleTemp&&m.battleTemp.heldOverride!==undefined)return m.battleTemp.heldOverride||null
  return m.held||null
 }
 if(m.megaForm&&m.held)return m.held
 return battle?.revealed?.held?.[m.uid]||null
}
function aiIsGrounded(game,m,defAb,defHeld,atkHasMoldBreaker=false){
 if(!m)return true
 const types=game.activeTypes?game.activeTypes(m):(m.spec?.types||[])
 if(types.includes('flying'))return false
 if(defHeld==='air-balloon')return false
 if(defAb==='levitate'&&!atkHasMoldBreaker)return false
 return true
}
function aiActiveTypes(game,m){
 if(game.activeTypes)return game.activeTypes(m)
 if(m?.battleTemp?.typeOverride)return [m.battleTemp.typeOverride]
 return m?.spec?.types||['normal']
}
function aiNormalizeTier(tier){
 if(tier==='champion')return 'champion'
 if(tier==='elite4')return 'elite4'
 if(tier==='hard')return 'hard'
 return 'base'
}

export function aiEstStat(m,key,game,exact=false,battle=null){
 if(!m)return 1
 if(exact&&game.effectiveStat)return game.effectiveStat(m,key)
 if(exact&&m.stat?.[key])return game.stat(m,key)
 const base=m.spec.baseStats[key]
 const rawBase=(key!=='H'&&m.battleTemp?.transformed?.stat?.[key])?m.battleTemp.transformed.stat[key]:null
 const n=Math.floor((2*base+31)*m.level/100)
 let v=rawBase??(key==='H'?(m.spec.hpOverride??n+m.level+10):n+5)
 if(key==='H')return Math.max(1,v)
 const held=aiKnownHeld(m,battle,false)
 const ab=aiKnownAbility(m,battle,false)
 const hasMajor=Object.keys(m.status||{}).some(k=>k!=='flinch'&&k!=='confusion')
 if(held==='choice-band'&&key==='A')v*=1.5
 else if(held==='choice-specs'&&key==='C')v*=1.5
 else if(held==='choice-scarf'&&key==='S')v*=1.5
 else if(held==='assault-vest'&&key==='D')v*=1.5
 else if(held==='eviolite'&&(key==='B'||key==='D')&&game.d?.evolutionsByFrom?.has(m.spec.id))v*=1.5
 else if(held==='light-ball'&&(key==='A'||key==='C')&&m.spec.dex===25)v*=2
 else if(held==='thick-club'&&key==='A'&&(m.spec.dex===104||m.spec.dex===105))v*=2
 else if(held==='metal-powder'&&key==='B'&&m.spec.dex===132)v*=1.5
 if(key==='A'&&(ab==='huge-power'||ab==='pure-power'))v*=2
 if(key==='A'&&ab==='hustle')v*=1.5
 if(key==='A'&&ab==='guts'&&hasMajor)v*=1.5
 if(key==='B'&&ab==='marvel-scale'&&hasMajor)v*=1.5
 const reg=game.players?.find(pl=>pl.team?.includes(m))?.region||m.region
 if(key==='A'&&ab==='orichalcum-pulse'&&reg?.weather==='sun')v*=1.33
 if(key==='C'&&ab==='hadron-engine'&&reg?.field==='electric')v*=1.33
 if(key==='B'&&ab==='fur-coat')v*=2
 if(key==='D'&&ab==='ice-scales')v*=2
 if(key==='B'&&ab==='grass-pelt'&&reg?.field==='grassy')v*=1.5
 if((key==='A'||key==='D')&&ab==='flower-gift'&&reg?.weather==='sun')v*=1.5
 if((key==='A'||key==='S')&&ab==='slow-start'&&(m.battleTemp?.slowStartTurns||0)>0)v*=0.5
 if((key==='A'||key==='C')&&ab==='defeatist'&&m.hp<=m.max*0.5)v*=0.5
 if(key==='A'&&ab==='gorilla-tactics')v*=1.5
 const stageKey=AI_STAGE_MAP[key]
 const stage=stageKey?(m.battleTemp?.stages?.[stageKey]||0):0
 v*=aiStageMult(stage)
 return Math.max(1,Math.floor(v))
}

export function aiEstSpeed(game,m,z,battle=null,exact=false,side=null){
 if(!m)return 1
 let v=aiEstStat(m,'S',game,exact,battle)
 if(!exact){
  if(m.status?.paralysis)v*=0.5
  const ab=aiKnownAbility(m,battle,false)
  const w=z?.weather||'normal',fld=z?.field||'normal'
  if(ab==='swift-swim'&&w==='rain')v*=2
  if(ab==='chlorophyll'&&w==='sun')v*=2
  if(ab==='sand-rush'&&w==='sand')v*=2
  if(ab==='slush-rush'&&(w==='snow'||w==='blizzard'))v*=2
  if(ab==='surge-surfer'&&fld==='electric')v*=2
  if(ab==='unburden'&&m.battleTemp?.unburden)v*=2
  if(side?.tailwind>0)v*=2
 }else{
  if(m.status?.paralysis&&m.abilityId!=='quick-feet')v*=0.5
  const ab=aiKnownAbility(m,battle,true)
  const w=z?.weather||'normal',fld=z?.field||'normal'
  if(ab==='swift-swim'&&w==='rain')v*=2
  if(ab==='chlorophyll'&&w==='sun')v*=2
  if(ab==='sand-rush'&&w==='sand')v*=2
  if(ab==='slush-rush'&&(w==='snow'||w==='blizzard'))v*=2
  if(ab==='surge-surfer'&&fld==='electric')v*=2
  if(ab==='unburden'&&m.battleTemp?.unburden)v*=2
  if(side?.tailwind>0)v*=2
 }
 return Math.max(1,Math.floor(v))
}

function aiMovesFirst(game,atk,def,z,battle,atkSide,defSide,prioA=0,prioD=0){
 if(prioA!==prioD)return prioA>prioD
 const abA=aiKnownAbility(atk,battle,true),abD=aiKnownAbility(def,battle,false)
 if(abA==='stall'&&abD!=='stall')return false
 if(abD==='stall'&&abA!=='stall')return true
 const sA=aiEstSpeed(game,atk,z,battle,true,atkSide)
 const sD=aiEstSpeed(game,def,z,battle,false,defSide)
 if(sA===sD)return true
 return z?.room==='trick-room'?sA<sD:sA>sD
}

function dominantAttackKey(game,m){
 const moves=(m?.moves||[]).map(s=>game.getMove?.(s.id)).filter(mv=>mv&&mv.damageClass!=='status')
 if(moves.length){
  const phys=moves.filter(mv=>mv.damageClass==='physical').length
  const spec=moves.length-phys
  if(phys>spec)return 'A'
  if(spec>phys)return 'C'
 }
 return (m?.spec?.baseStats?.A||0)>=(m?.spec?.baseStats?.C||0)?'A':'C'
}

function aiEffectivePriority(game,atk,move,battle,knowAtk){
 if(!move)return 0
 let prio=move.priority||0
 const ab=aiKnownAbility(atk,battle,knowAtk)
 if(ab==='prankster'&&move.damageClass==='status')prio+=1
 if(ab==='gale-wings'&&move.type==='flying'&&atk.hp===atk.max)prio+=1
 if(ab==='triage'&&(move.drainFraction>0||AI_HEAL_STATUS_MOVES.has(move.id)))prio+=3
 if(ab==='mycelium-might'&&move.damageClass==='status')prio-=1
 return prio
}

export function aiSimulateMove(game,atk,def,move,z,opts={}){
 const zero={rawDmg:0,minDmg:0,expectedDmg:0,reliableDmg:0,acc:1,priority:0,isKo:false,isReliableKo:false,immune:true}
 if(!atk?.hp||!def?.hp||!move||move.damageClass==='status')return zero
 const knowAtk=opts.knowAtk!==false
 const knowDef=!!opts.knowDef
 const battle=opts.battle||null
 const defSide=opts.defSide||null
 const isStruggle=move.id==='struggle'
 const atkAb=aiKnownAbility(atk,battle,knowAtk)
 const defAb=aiKnownAbility(def,battle,knowDef)
 const atkHeld=aiKnownHeld(atk,battle,knowAtk)
 const defHeld=aiKnownHeld(def,battle,knowDef)
 const bypassDefAb=!!(atkAb&&AI_MOLD_BREAKER.has(atkAb))
 const prio=aiEffectivePriority(game,atk,move,battle,knowAtk)
 const defGrounded=aiIsGrounded(game,def,defAb,defHeld,bypassDefAb)
 const atkGrounded=aiIsGrounded(game,atk,atkAb,atkHeld,false)

 // Psychic Terrain and priority-blocking abilities block positive priority moves
 if(!isStruggle&&prio>0&&(z?.field==='psychic'&&defGrounded||!bypassDefAb&&['dazzling','queenly-majesty','armor-tail'].includes(defAb)))return {...zero,priority:prio}
 // Damp / Bulletproof / Soundproof immunities (only when defender ability is known/revealed)
 if(!bypassDefAb){
  if(AI_EXPLOSION_MOVES.has(move.id)&&(defAb==='damp'||atkAb==='damp'))return {...zero,priority:prio}
  if(AI_BALL_BOMB_MOVES.has(move.id)&&defAb==='bulletproof')return {...zero,priority:prio}
  if(move.id!=='perish-song'&&AI_SOUND_MOVES.has(move.id)&&defAb==='soundproof')return {...zero,priority:prio}
  if(AI_WIND_MOVES.has(move.id)&&defAb==='wind-rider')return {...zero,priority:prio}
 }
 // Effective move type (skins / liquid-voice / normalize)
 let moveType=move.type
 let typeConvertBoost=1
 if(!isStruggle){
  if(move.id==='aura-wheel'&&atkAb==='hunger-switch')moveType=atk.battleTemp?.hangryMode?'dark':'electric'
  else if(atkAb==='normalize'){moveType='normal';typeConvertBoost=1.2}
  else if(atkAb==='liquid-voice'&&AI_SOUND_MOVES.has(move.id)){moveType='water'}
  else if(moveType==='normal'){
   if(atkAb==='aerilate'){moveType='flying';typeConvertBoost=1.2}
   else if(atkAb==='dragonize'){moveType='dragon';typeConvertBoost=1.2}
   else if(atkAb==='pixilate'){moveType='fairy';typeConvertBoost=1.2}
   else if(atkAb==='refrigerate'){moveType='ice';typeConvertBoost=1.2}
   else if(atkAb==='galvanize'){moveType='electric';typeConvertBoost=1.2}
  }
 }
 // Known/revealed type immunity & absorb abilities
 if(!isStruggle&&!bypassDefAb){
  if(moveType==='fire'&&(defAb==='flash-fire'||defAb==='well-baked-body'))return {...zero,priority:prio}
  if(moveType==='water'&&(defAb==='water-absorb'||defAb==='dry-skin'||defAb==='storm-drain'))return {...zero,priority:prio}
  if(moveType==='electric'&&(defAb==='volt-absorb'||defAb==='lightning-rod'||defAb==='motor-drive'))return {...zero,priority:prio}
  if(moveType==='ground'&&(defAb==='earth-eater'||defHeld==='air-balloon'))return {...zero,priority:prio}
  if(moveType==='grass'&&defAb==='sap-sipper')return {...zero,priority:prio}
 }
 let v=isStruggle?1:game.versus(moveType,def)
 if(!isStruggle&&(atkAb==='scrappy'||atkAb==='minds-eye')&&(moveType==='normal'||moveType==='fighting')&&aiActiveTypes(game,def).includes('ghost')){
  v=aiActiveTypes(game,def).filter(t=>t!=='ghost').reduce((acc,t)=>acc*(game.d.typesById.get(moveType)?.versus?.[t]??1),1)
 }
 if(!isStruggle&&v>1&&defAb==='delta-stream'&&aiActiveTypes(game,def).includes('flying')&&['rock','electric','ice'].includes(moveType)){
  v=Math.max(1,v/2)
 }
 if(!isStruggle&&v===0)return {...zero,priority:prio}
 if(!isStruggle&&moveType!=='typeless'&&!bypassDefAb&&defAb==='wonder-guard'&&v<=1)return {...zero,priority:prio}

 // Public Ice Face absorbs first physical hit
 const isPhys=move.damageClass==='physical'
 if(isPhys&&def.spec?.id==='eiscue-ice')return {...zero,priority:prio,immune:false}

 const noGuard=atkAb==='no-guard'||defAb==='no-guard'
 const diff=atkAb==='minds-eye'?(atk.battleTemp?.stages?.acc||0)-Math.min(0,def.battleTemp?.stages?.eva||0):(atk.battleTemp?.stages?.acc||0)-(def.battleTemp?.stages?.eva||0)
 let accBase=move.accuracy===null||isStruggle||noGuard?1:(move.accuracy/100)*aiAccMult(diff)
 if(!isStruggle&&!noGuard&&move.accuracy!==null){
  if(atkAb==='victory-star')accBase*=1.1
  if(defAb==='tangled-feet'&&!bypassDefAb&&def.status?.confusion)accBase*=0.5
 }
 const acc=move.accuracy===null||isStruggle||noGuard?1:Math.max(.1,Math.min(1,accBase))

 if(AI_OHKO_MOVES.has(move.id)){
  const valid=!isStruggle&&atk.level>=def.level&&!(defAb==='sturdy'&&!bypassDefAb)
  const raw=valid?def.hp:0
  return {rawDmg:raw,minDmg:0,expectedDmg:raw*(valid?.3:0),reliableDmg:0,acc:valid?.3:0,priority:prio,isKo:false,isReliableKo:false,immune:!valid}
 }

 const isFixed=['seismic-toss','night-shade','sonic-boom','dragon-rage','super-fang','natures-madness','ruination','endeavor','final-gambit'].includes(move.id)
 let singleDmg=0
 if(isFixed){
  if(move.id==='seismic-toss'||move.id==='night-shade')singleDmg=atk.level
  else if(move.id==='sonic-boom')singleDmg=20
  else if(move.id==='dragon-rage')singleDmg=40
  else if(move.id==='super-fang'||move.id==='natures-madness'||move.id==='ruination')singleDmg=Math.max(1,Math.floor(def.hp/2))
  else if(move.id==='endeavor')singleDmg=Math.max(0,def.hp-atk.hp)
  else if(move.id==='final-gambit')singleDmg=atk.hp
 }else{
  const effWeather=atkAb==='mega-sol'?'sun':(z?.weather||'normal')
  const weather=game.d.rules.weather.definitions[effWeather]||game.d.rules.weather.definitions.normal
  const field=game.d.rules.fields[z?.field||'normal']||game.d.rules.fields.normal
  const atkKey=isPhys?'A':'C',defKey=isPhys?'B':'D'
  let attack=aiEstStat(atk,atkKey,game,knowAtk,battle)
  let defense=aiEstStat(def,defKey,game,knowDef,battle)
  if(isPhys&&defAb==='tablets-of-ruin'&&atkAb!=='tablets-of-ruin')attack*=0.75
  if(!isPhys&&defAb==='vessel-of-ruin'&&atkAb!=='vessel-of-ruin')attack*=0.75
  if(isPhys&&atkAb==='sword-of-ruin'&&defAb!=='sword-of-ruin')defense*=0.75
  if(!isPhys&&atkAb==='beads-of-ruin'&&defAb!=='beads-of-ruin')defense*=0.75
  for(const t of aiActiveTypes(game,def))defense*=weather.defense?.[t]?.[defKey]||1
  let effPower=game.computeMoveBasePower?game.computeMoveBasePower(atk,def,move,null):(game.effectiveMovePower?game.effectiveMovePower(move):(move.power||50))
  if(atkAb==='technician'&&effPower<=60)effPower=Math.floor(effPower*1.5)
  const isStab=!isStruggle&&moveType!=='typeless'&&aiActiveTypes(game,atk).includes(moveType)
  const stab=isStab?(atkAb==='adaptability'?1.35:1.2):1
  let x=(Math.floor((Math.floor(.4*atk.level)+2)*effPower*attack/(50*Math.max(1,defense)))+2)*stab*v
  x*=typeConvertBoost
  if(!isStruggle){
   x*=weather.attack?.[moveType]??1
   if(atkGrounded)x*=field.groundedAttack?.[moveType]??1
   if(defGrounded)x*=field.groundedIncoming?.[moveType]??1
   if(z?.field==='grassy'&&AI_GROUND_HALVED_GRASSY.has(move.id))x*=0.5
  }
  if(moveType==='fire'&&atk.battleTemp?.flashFire)x*=1.5
  if(atk.hp<=Math.floor(atk.max/3)){
   if((atkAb==='overgrow'&&moveType==='grass')||(atkAb==='blaze'&&moveType==='fire')||(atkAb==='torrent'&&moveType==='water')||(atkAb==='swarm'&&moveType==='bug'))x*=1.5
  }
  if(atkAb==='reckless'&&!isStruggle&&AI_RECOIL_MOVES.has(move.id))x*=1.2
  if(isPhys&&atk.status?.burn&&atkAb!=='guts')x*=0.7
  const isContact=!!move.contact&&atkAb!=='long-reach'
  if(isContact&&atkAb==='tough-claws')x*=1.3
  if(atkAb==='iron-fist'&&AI_PUNCH_MOVES.has(move.id))x*=1.2
  if(atkAb==='strong-jaw'&&AI_BITE_MOVES.has(move.id))x*=1.5
  if(atkAb==='mega-launcher'&&AI_PULSE_MOVES.has(move.id))x*=1.5
  if(atkAb==='sharpness'&&AI_SLICE_MOVES.has(move.id))x*=1.5
  if(atkAb==='sheer-force'&&move.secondary?.length)x*=1.3
  if(atkAb==='tinted-lens'&&v<1)x*=2
  if(atkAb==='sand-force'&&effWeather==='sand'&&['rock','ground','steel'].includes(moveType))x*=1.3
  if((atkAb==='steelworker'||atkAb==='steely-spirit')&&moveType==='steel')x*=1.5
  if(atkAb==='rocky-payload'&&moveType==='rock')x*=1.5
  if(atkAb==='dragons-maw'&&moveType==='dragon')x*=1.5
  if(atkAb==='transistor'&&moveType==='electric')x*=1.3
  if(atkAb==='water-bubble'&&moveType==='water')x*=2
  if(atkAb==='punk-rock'&&AI_SOUND_MOVES.has(move.id))x*=1.3
  if(atkAb==='neuroforce'&&v>1)x*=1.25
  if(atkAb==='toxic-boost'&&isPhys&&atk.status?.poison)x*=1.5
  if(atkAb==='flare-boost'&&!isPhys&&atk.status?.burn)x*=1.5
  if(atkAb==='supreme-overlord'&&game.faintedAllyCount){const fa=game.faintedAllyCount(atk,null,battle);if(fa>0)x*=1+0.1*fa}
  if(atkAb==='stakeout'&&def.battleTemp?.switchedInThisTurn)x*=2
  if(!isStruggle&&moveType==='electric'&&atk.battleTemp?.charged)x*=2
  if(!isStruggle){
   const auraBreak=atkAb==='aura-break'||defAb==='aura-break'
   if(moveType==='fairy'&&(atkAb==='fairy-aura'||defAb==='fairy-aura'))x*=auraBreak?0.75:1.33
   if(moveType==='dark'&&(atkAb==='dark-aura'||defAb==='dark-aura'))x*=auraBreak?0.75:1.33
  }
  if(defAb==='dry-skin'&&!bypassDefAb&&moveType==='fire')x*=1.25
  if(defAb==='thick-fat'&&!bypassDefAb&&(moveType==='fire'||moveType==='ice'))x*=0.5
  if(defAb==='fluffy'&&!bypassDefAb){
   if(isContact)x*=0.5
   if(moveType==='fire')x*=2
  }
  if(defAb==='heatproof'&&!bypassDefAb&&moveType==='fire')x*=0.5
  if(defAb==='water-bubble'&&!bypassDefAb&&moveType==='fire')x*=0.5
  if(defAb==='punk-rock'&&!bypassDefAb&&AI_SOUND_MOVES.has(move.id))x*=0.5
  if(defAb==='purifying-salt'&&!bypassDefAb&&moveType==='ghost')x*=0.5
  if(defAb==='multiscale'&&!bypassDefAb&&def.hp===def.max)x*=0.5
  if(defAb==='shadow-shield'&&def.hp===def.max)x*=0.5
  if(!bypassDefAb&&v>1&&(defAb==='filter'||defAb==='solid-rock'||defAb==='prism-armor'))x*=0.75
  if(atkAb!=='infiltrator'&&atkAb!=='piercing-drill'&&!['brick-break','psychic-fangs','raging-bull'].includes(move.id)&&defSide?.walls){
   const walled=defSide.walls.auroraVeil>0||(isPhys?defSide.walls.reflect>0:defSide.walls.lightScreen>0)
   if(walled)x*=0.5
  }
  const boost=atkHeld?game.d.itemsById.get(atkHeld)?.effect:null
  if(boost&&(boost.kind==='damageAndRecoil'||(!isStruggle&&boost.kind==='componentDamage'&&boost.type===moveType)))x*=boost.multiplier
  const guard=defHeld?game.d.itemsById.get(defHeld)?.effect:null
  if(!isStruggle&&guard?.kind==='resistComponent'&&guard.type===moveType&&x>=1&&(!guard.requiresWeakness||v>1))x*=0.5
  if(!isStruggle&&atkHeld==='expert-belt'&&v>1)x*=1.2
  singleDmg=Math.max(1,Math.floor(x))
 }

 // Multi-hit counts
 let minHits=1,expHits=1
 const mh=move.multiHit
 if(mh){
  if(mh.min===1&&mh.max===10){minHits=Math.max(1,Math.floor(10*acc));expHits=10*Math.pow(acc,2)}
  else if(mh.min===mh.max){minHits=mh.min;expHits=mh.min}
  else if(mh.min===2&&mh.max===5){
   minHits=atkAb==='skill-link'?5:2
   expHits=atkAb==='skill-link'?5:3.1
  }
 }else if(AI_MULTI_HIT_2.has(move.id)){minHits=2;expHits=2}
 else if(AI_MULTI_HIT_3.has(move.id)){minHits=3;expHits=3}
 else if(AI_MULTI_HIT_2_5.has(move.id)){minHits=atkAb==='skill-link'?5:2;expHits=atkAb==='skill-link'?5:3.1}
 else if(atkAb==='parental-bond'&&!isFixed&&!isStruggle){minHits=1.25;expHits=1.25}

 let rawDmg=Math.floor(singleDmg*expHits)
 let minDmg=Math.floor(singleDmg*minHits)

 // Known/revealed Sturdy / Focus Sash cap single-hit KO at def.hp - 1
 const singleHitOnly=minHits<=1&&expHits<=1
 if(singleHitOnly&&def.hp===def.max){
  if((defAb==='sturdy'&&!bypassDefAb)||defHeld==='focus-sash'){
   if(rawDmg>=def.hp)rawDmg=def.hp-1
   if(minDmg>=def.hp)minDmg=def.hp-1
  }
 }

 const expectedDmg=rawDmg*acc
 const isKo=rawDmg>=def.hp
 const isReliableKo=minDmg>=def.hp&&acc>=0.7
 return {rawDmg,minDmg,expectedDmg,reliableDmg:minDmg,acc,priority:prio,isKo,isReliableKo,immune:false}
}

export function aiEstimateMoveDamage(game,atk,def,move,z,knowDefStats=false,opts={}){
 return aiSimulateMove(game,atk,def,move,z,{knowAtk:opts.knowAtk!==false,knowDef:knowDefStats,battle:opts.battle||null,defSide:opts.defSide||null}).expectedDmg
}

function aiSpeciesProxyHit(game,atk,def,z,knowDefStats,battle,defSide){
 const types=aiActiveTypes(game,atk)
 const physDom=(atk.spec?.baseStats?.A||0)>=(atk.spec?.baseStats?.C||0)
 const rawPwr=Math.min(90,50+Math.floor((atk.level||1)*0.75))
 const pwr=game.effectiveMovePower?game.effectiveMovePower({power:rawPwr,powerMode:'standard'}):Math.min(50,Math.floor(rawPwr*0.6))
 let best=0
 for(const t of types){
  const proxy={id:'proxy-'+t,type:t,damageClass:physDom?'physical':'special',power:pwr,powerMode:'standard',accuracy:100,priority:0,contact:physDom,secondary:null,multiHit:null}
  const sim=aiSimulateMove(game,atk,def,proxy,z,{knowAtk:false,knowDef:knowDefStats,battle,defSide})
  if(sim.expectedDmg>best)best=sim.expectedDmg
 }
 return best
}

function aiScoreStatusMove(game,atk,def,mv,z,tier,bestAtk,iAmFaster,foeEstDmg,battle,atkSide,defSide,foeAliveCount){
 const hpRatio=atk.hp/Math.max(1,atk.max)
 const st=atk.battleTemp?.stages||{}
 const defTypes=aiActiveTypes(game,def)
 const defHasStatus=Object.keys(def.status||{}).some(k=>k!=='flinch'&&k!=='confusion')
 const defAb=aiKnownAbility(def,battle,false)
 const defHeld=aiKnownHeld(def,battle,false)
 const defGrounded=aiIsGrounded(game,def,defAb,defHeld,false)
 const mid=mv.id

 if(mid==='kings-shield'){
  const streak=atk.battleTemp?.protectStreak||0
  if(streak>0)return 1
  if(atk.spec.id==='aegislash-blade')return Math.max(bestAtk*(hpRatio<0.65?1.12:0.85),28)
  return hpRatio<0.4&&bestAtk>0?bestAtk*0.55:0
 }
 if(mid==='destiny-bond'){
  if(atk.battleTemp?.destinyBond)return 0
  if(iAmFaster&&(hpRatio<=0.45||foeEstDmg>=atk.hp*0.9))return Math.max(bestAtk*1.35,def.hp*0.95)
  return 0
 }
 if(mid==='trick-room'){
  if(z?.room==='trick-room')return 0
  if(!iAmFaster&&hpRatio>0.4){
   const mult=hpRatio>=0.55&&foeEstDmg<atk.hp*0.75?1.12:0.85
   return Math.max(bestAtk*mult,24)
  }
  return 0
 }
 if(AI_SETUP_KEY[mid]){
  const key=AI_SETUP_KEY[mid]
  const cur=st[key]||0
  if(cur>=2)return 0
  const survives=foeEstDmg<atk.hp*(tier==='champion'?0.72:0.65)
  if(hpRatio>=0.55&&survives){
   const twoHitSafe=foeEstDmg*2<atk.hp
   const mult=twoHitSafe?(tier==='champion'?1.18:1.05):0.9
   return Math.max(bestAtk*mult,26)
  }
  return 0
 }
 if(['will-o-wisp'].includes(mid)){
  if(defHasStatus||defTypes.includes('fire'))return 0
  const foePhys=(def.spec?.baseStats?.A||0)>=(def.spec?.baseStats?.C||0)
  return foePhys&&hpRatio>0.35?Math.max(bestAtk*0.92,24):Math.max(bestAtk*0.35,8)
 }
 if(['thunder-wave','glare'].includes(mid)){
  if(defHasStatus)return 0
  if(mid==='thunder-wave'&&(defTypes.includes('ground')||defTypes.includes('electric')))return 0
  return !iAmFaster&&hpRatio>0.35?Math.max(bestAtk*0.9,22):Math.max(bestAtk*0.3,6)
 }
 if(['sleep-powder','spore','hypnosis','sing','yawn'].includes(mid)){
  if(defHasStatus)return 0
  if(AI_POWDER_MOVES.has(mid)&&(defTypes.includes('grass')||defHeld==='safety-goggles'||defAb==='overcoat'))return 0
  if(defGrounded&&(z?.field==='misty'||z?.field==='electric'))return 0
  return hpRatio>0.35?Math.max(bestAtk*0.95,24):0
 }
 if(['toxic','poison-powder'].includes(mid)){
  if(defHasStatus||defTypes.includes('poison')||defTypes.includes('steel'))return 0
  if(mid==='poison-powder'&&(defTypes.includes('grass')||defHeld==='safety-goggles'||defAb==='overcoat'))return 0
  return hpRatio>0.4?Math.max(bestAtk*0.78,20):0
 }
 if(['stealth-rock','spikes','toxic-spikes','sticky-web'].includes(mid)){
  if(foeAliveCount<2)return 0
  const hz=defSide?.hazards
  const maxed=(mid==='stealth-rock'&&hz?.stealthRock)||(mid==='sticky-web'&&hz?.stickyWeb)||(mid==='spikes'&&(hz?.spikes||0)>=3)||(mid==='toxic-spikes'&&(hz?.toxicSpikes||0)>=2)
  if(maxed)return 0
  if(hpRatio>0.45){
   const mult=foeAliveCount>=3&&hpRatio>=0.65&&foeEstDmg<atk.hp*0.75?1.15:0.88
   return Math.max(bestAtk*mult,24)
  }
  return 0
 }
 if(['reflect','light-screen','aurora-veil','tailwind'].includes(mid)){
  if(mid==='aurora-veil'&&z?.weather!=='snow'&&z?.weather!=='blizzard')return 0
  const walls=atkSide?.walls
  const active=(mid==='reflect'&&walls?.reflect>0)||(mid==='light-screen'&&walls?.lightScreen>0)||(mid==='aurora-veil'&&walls?.auroraVeil>0)||(mid==='tailwind'&&atkSide?.tailwind>0)
  if(active)return 0
  return hpRatio>0.4?Math.max(bestAtk*0.82,20):0
 }
 if(['defog','tidy-up'].includes(mid)){
  const hz=atkSide?.hazards
  const hasHz=hz&&(hz.stealthRock||hz.spikes>0||hz.toxicSpikes>0||hz.stickyWeb)
  return hasHz?Math.max(bestAtk*0.9,20):0
 }
 if(['taunt','encore','disable','torment'].includes(mid)){
  return hpRatio>0.45?Math.max(bestAtk*0.5,14):0
 }
 if(mid==='haze'){
  const foeBoosted=Object.values(def.battleTemp?.stages||{}).reduce((s,v)=>s+Math.max(0,v),0)
  return foeBoosted>=2?Math.max(bestAtk*0.95,22):0
 }
 return 0
}

export function aiPickMoveSlot(game,atk,def,z,knowDefStats=false,opts={}){
 const usable=game.usableMoveSlots?game.usableMoveSlots(atk):[]
 if(!usable.length)return 'struggle'
 if(usable.length===1)return usable[0]
 const battle=opts.battle||null
 const tier=aiNormalizeTier(opts.tier)
 const atkSide=opts.atkSide||(opts.atkSideKey?aiSideOf(battle,opts.atkSideKey):null)
 const defSide=opts.defSide||(opts.defSideKey?aiSideOf(battle,opts.defSideKey):null)
 const foeAliveCount=opts.foeAliveCount??1

 const sims=[]
 let bestAtk=0
 for(const slot of usable){
  const mv=game.getMove(atk.moves[slot].id)
  if(mv.damageClass!=='status'){
   const sim=aiSimulateMove(game,atk,def,mv,z,{knowAtk:true,knowDef:knowDefStats,battle,defSide})
   sims.push({slot,mv,sim})
   if(sim.expectedDmg>bestAtk)bestAtk=sim.expectedDmg
  }else{
   sims.push({slot,mv,sim:null})
  }
 }

 // Rule 1 (ALL tiers): Always take a KO move! Priority KO > random tie-break among KOs.
 const koCandidates=sims.filter(x=>x.sim?.isReliableKo)
 if(koCandidates.length>0){
  const maxPrio=Math.max(...koCandidates.map(x=>x.sim.priority))
  const pool=maxPrio>0?koCandidates.filter(x=>x.sim.priority===maxPrio):koCandidates
  return (game.pick?game.pick(pool):pool[Math.floor(Math.random()*pool.length)]).slot
 }

 // Base tier (youngster/easy/normal/grunts): max expected damage simulation
 if(tier==='base'){
  const dmgSims=sims.filter(x=>x.sim&&x.sim.expectedDmg>0)
  if(dmgSims.length>0){
   const top=Math.max(...dmgSims.map(x=>x.sim.expectedDmg))
   const best=dmgSims.filter(x=>Math.abs(x.sim.expectedDmg-top)<=1e-6)
   return (game.pick?game.pick(best):best[0]).slot
  }
  return usable[0]
 }

 // High-tier tactical AI (hard / elite4 / champion)
 const iAmFaster=aiMovesFirst(game,atk,def,z,battle,atkSide,defSide)
 const foeEstDmg=aiEstimateHit(game,def,atk,z,true,{knowAtkMoves:false,battle,defSide:atkSide})
 let bestSlot=usable[0],bestScore=-Infinity
 for(const {slot,mv,sim} of sims){
  let score=0
  if(sim){
   score=sim.expectedDmg
   if(mv.id==='rapid-spin'){
    const hz=atkSide?.hazards
    if(hz&&(hz.stealthRock||hz.spikes>0||hz.toxicSpikes>0||hz.stickyWeb))score+=18
   }else if(['brick-break','psychic-fangs','raging-bull'].includes(mv.id)){
    const w=defSide?.walls
    if(w&&(w.reflect>0||w.lightScreen>0||w.auroraVeil>0))score+=22
   }else if((mv.id==='fake-out'||mv.id==='first-impression')&&!atk.battleTemp?.lastUsedMoveId){
    score+=Math.max(12,sim.expectedDmg*0.35)
   }else if(mv.drainFraction>0&&atk.hp/Math.max(1,atk.max)<0.75){
    score+=sim.expectedDmg*0.2
   }
   if(sim.rawDmg*2>=def.hp&&iAmFaster)score+=Math.min(18,sim.expectedDmg*0.18)
  }else{
   score=aiScoreStatusMove(game,atk,def,mv,z,tier,bestAtk,iAmFaster,foeEstDmg,battle,atkSide,defSide,foeAliveCount)
  }
  if(score>bestScore){bestScore=score;bestSlot=slot}
 }
 return bestSlot
}

function aiHazardFraction(game,mon,side){
 const hz=side?.hazards
 if(!hz||!mon)return 0
 if(mon.held==='heavy-duty-boots')return 0
 let frac=0
 if(hz.stealthRock)frac+=0.125*game.versus('rock',mon)
 if(!game.activeTypes(mon).includes('flying')&&mon.abilityId!=='levitate'&&mon.held!=='air-balloon'){
  if(hz.spikes>=3)frac+=0.25
  else if(hz.spikes===2)frac+=1/6
  else if(hz.spikes===1)frac+=0.125
 }
 return frac
}

export function aiChooseNpcAction(game,battle,lg,active,foe,z,tier='base'){
 const normTier=aiNormalizeTier(tier)
 const npcSide=aiSideOf(battle,'foe')
 const playerSideKey=battle?.players?.[0]?aiPlayerSideKey(battle.players[0]):'p:0'
 const playerSide=aiSideOf(battle,playerSideKey)
 const foeAliveCount=battle?.players?.[0]?aiLive(battle.players[0]).length:1

 if((normTier==='elite4'||normTier==='champion')&&lg?.team?.length>1&&!active.status?.trap&&battle?.npcLastSwitchTurn!==battle?.sequence-1){
  const liveBench=lg.team.slice(1).filter(m=>m?.hp>0)
  if(liveBench.length>0){
   const activeOut=aiEstimateHit(game,active,foe,z,false,{knowAtkMoves:true,battle,defSide:playerSide})
   if(activeOut<foe.hp){
    const foeIn=aiEstimateHit(game,foe,active,z,true,{knowAtkMoves:false,battle,defSide:npcSide})
    const walled=activeOut===0
    const badMatch=activeOut<foe.hp*0.28&&foeIn>=active.hp*0.62
    if(walled||badMatch){
     const stayScore=activeOut/Math.max(1,foe.hp)-foeIn/Math.max(1,active.hp)
     const threshold=walled?0.15:(normTier==='champion'?0.38:0.55)
     let bestSub=null,bestSubScore=stayScore+threshold
     for(const sub of liveBench){
      const hzDmg=Math.floor(sub.max*aiHazardFraction(game,sub,npcSide))
      const subHp=sub.hp-hzDmg
      if(subHp<=sub.max*0.25)continue
      const subOut=aiEstimateHit(game,sub,foe,z,false,{knowAtkMoves:true,battle,defSide:playerSide})
      const subIn=aiEstimateHit(game,foe,sub,z,true,{knowAtkMoves:false,battle,defSide:npcSide})
      const subScore=subOut/Math.max(1,foe.hp)-subIn/Math.max(1,subHp)
      if(subScore>bestSubScore){bestSubScore=subScore;bestSub=sub}
     }
     if(bestSub)return {kind:'switch',m:bestSub}
    }
   }
  }
 }

 return {kind:'attack',slot:aiPickMoveSlot(game,active,foe,z,false,{tier:normTier,battle,atkSide:npcSide,defSide:playerSide,foeAliveCount})}
}

export function aiEstimateHit(game,atk,def,z,knowDefStats=false,opts={}){
 if(!atk?.hp||!def?.hp)return 0
 const battle=opts.battle||null
 const defSide=opts.defSide||null
 // Strict fair information: when estimating an opponent's attack, NEVER peek at unrevealed moves!
 if(opts.knowAtkMoves===false){
  const revealed=battle?.revealed?.moves?.[atk.uid]||[]
  let best=0
  for(const mid of revealed){
   const mv=game.getMove?.(mid)
   if(!mv||mv.damageClass==='status')continue
   const sim=aiSimulateMove(game,atk,def,mv,z,{knowAtk:false,knowDef:knowDefStats,battle,defSide})
   if(sim.expectedDmg>best)best=sim.expectedDmg
  }
  if(revealed.length<2){
   best=Math.max(best,aiSpeciesProxyHit(game,atk,def,z,knowDefStats,battle,defSide))
  }
  return Math.floor(best)
 }
 const usable=game.usableMoveSlots?game.usableMoveSlots(atk):[]
 if(!usable.length){
  const struggle=game.getMove?game.getMove('struggle'):{id:'struggle',type:'typeless',damageClass:'physical',power:50,accuracy:null}
  return Math.floor(aiSimulateMove(game,atk,def,struggle,z,{knowAtk:true,knowDef:knowDefStats,battle,defSide}).expectedDmg)
 }
 let best=0
 for(const slot of usable){
  const mv=game.getMove(atk.moves[slot].id)
  if(mv.damageClass==='status')continue
  const sim=aiSimulateMove(game,atk,def,mv,z,{knowAtk:true,knowDef:knowDefStats,battle,defSide})
  best=Math.max(best,sim.expectedDmg)
 }
 return Math.floor(best)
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
 const domKey=dominantAttackKey(game,m)
 const atkFit=Math.abs(m.spec.baseStats[domKey]-Math.max(m.spec.baseStats.A,m.spec.baseStats.C))<12?10:-6
 return (levelScore+bstScore+evoBonus+atkFit+covBonus)*hpFactor
}

export function aiBestHeldScore(game,m,itemId,w,style=null){
 const it=game.d.itemsById.get(itemId)
 if(!it||!it.held)return -1
 const e=it.effect||{}
 const survBonus=style==='survivor'
 const domKey=dominantAttackKey(game,m)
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
 if(itemId==='choice-band')return domKey==='A'?42:0
 if(itemId==='choice-specs')return domKey==='C'?42:0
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


const modernField=p=>!['tutorial','youngster'].includes(p.ai?.tier)
const fieldNoise=(game,p,z=p.region)=>game.noises.filter(a=>a.region===z&&(a.recipients?.[p.i]||0)>game.time).length
const publicSpecial=(game,z)=>game.isRaidZone?.(z)||game.wild.some(m=>(m.event||m.ub)&&m.hp&&m.expiry>game.time&&!m.region.closed&&m.region===z)
const fieldSafe=(game,p)=>!p.region.closed&&!p.region.warn&&!game.finalPending
const fieldView=(p,region=p.region,lead=p.team[0],stamina2=p.stamina2)=>({...p,region,team:[lead,...p.team.filter(m=>m!==lead)],stamina2,busy:null,lure:false})
export function aiFieldBonus(game,p,m){
 if(!fieldSafe(game,p)||(game.stage||1)>=4||m.hp/m.max<.4||fieldNoise(game,p)||publicSpecial(game,p.region))return 0
 const v=fieldView(p,p.region,m),a=game.fieldAbility(v),w=p.region.weather
 if(!a)return 0
 const neutral=fieldView(p,p.region,{...m,abilityId:null})
 let bonus=0
 if(a==='pickup'&&!m.held)bonus=16
 if(a==='honey-gather'&&!m.held)bonus=Math.max(bonus,8)
 const base=game.g.actions.definitions.search.durationMs
 if(game.fieldDuration(v,'search',base)<game.fieldDuration(neutral,'search',base)||game.actionCost('search',v)<game.actionCost('search',neutral))bonus=Math.max(bonus,12)
 if(m.hp/m.max<.75&&(w==='rain'&&['rain-dish','dry-skin'].includes(a)||['snow','blizzard'].includes(w)&&a==='ice-body'))bonus=Math.max(bonus,8)
 const wild=x=>{const weight=game.fieldSearchWeights(x,game.fieldAbility(x));return weight.wildCommon+weight.wildRare}
 const n=aiLive(p).length
 if(n<3&&wild(v)>wild(neutral)||n>=5&&wild(v)<wild(neutral))bonus=Math.max(bonus,8)
 return bonus
}
export function aiFieldLead(game,p,w){
 const live=aiLive(p),lead=p.team[0]
 if(!lead?.hp||lead.status?.trap)return null
 const best=Math.max(1,...live.map(m=>aiMonScore(game,m,p.team,w)))
 const score=m=>100*aiMonScore(game,m,p.team,w)/best+aiFieldBonus(game,p,m)
 const ranked=live.filter(m=>!m.status?.trap).map(m=>({m,score:score(m)})).sort((a,b)=>b.score-a.score||Number(b.m===lead)-Number(a.m===lead)||p.team.indexOf(a.m)-p.team.indexOf(b.m))
 return ranked[0]?.score>score(lead)+6?ranked[0].m:null
}
export function aiFieldRecovery(game,p,immediate=false){
 if(p.pendingWish)return []
 return aiLive(p).flatMap(m=>{
  const id=m.fieldSkillId,s=game.d.fieldSkillsById.get(id)
  if(s?.category!=='stamina'||id==='healing-wish'||immediate&&s.delayMs||s.hpCostFraction&&m.hp-Math.ceil(m.max*s.hpCostFraction)<m.max*.5)return []
  const plan=game.fieldSkillPlan(p,m,id)
  if(!plan)return []
  const gain=Math.min(100-game.availableStamina(p)/2,s.weatherRestore?.[p.region.weather]??s.restoreStamina??0)
  const score=gain-3*(plan.castMs+(s.delayMs||0))/1000-100*(s.hpCostFraction||0)
  return score>0?[{m,id,plan,gain,score}]:[]
 }).sort((a,b)=>b.score-a.score||p.team.indexOf(a.m)-p.team.indexOf(b.m))
}
const routeOrder=(a,b)=>a.elapsed-b.elapsed||a.cost-b.cost||a.noise-b.noise||a.dest.id.localeCompare(b.dest.id)||a.slot-b.slot
// Current-weather projection. Never revisit a region; score arrival before its next decision delay.
const routeTick=ms=>Math.ceil(ms/100)*100
const routeWait=(game,p,cast)=>routeTick(Math.max(cast,p.ai?.overworldMs??p.ai?.reactionMs??game.decisionMs))
const routeClosed=(game,z,at)=>z.closed||z.warn&&game.time+at>=(game.warning?.at??game.time)
function routeClock(game,at){
 if(!at)return game
 const view=Object.create(game);view.time=game.time+at
 view.zone=new Map(game.zones.map(z=>[z.id,routeClosed(game,z,at)&&!z.closed?{...z,closed:true}:z]))
 return view
}
export function aiFieldRoute(game,p,targets,{escape=false,offset=0,stamina=game.availableStamina(p)/2,walkOnly=false}={}){
 if(!targets.size)return null
 const z=p.region,budget=p.closedBudget
 const exposure=(region,start,duration)=>region.closed?duration:region.warn?Math.max(0,game.time+start+duration-Math.max(game.time+start,game.warning?.at??game.time)):0
 const spent0=exposure(z,0,offset)
 if(spent0>=budget)return null
 const safe=(region,elapsed)=>!routeClosed(game,region,elapsed)
 const start={dest:z,elapsed:offset,ready:offset,cost:0,spent:spent0,first:null,slot:-1,noise:0,visited:new Set([z.id])}
 let best=null
 const consider=r=>{if(!best||routeOrder(r,best)<0)best=r}
 if(!walkOnly&&!game.finalPending){
  const clock=routeClock(game,offset)
  for(const m of aiLive(p)){
   const id=m.fieldSkillId;if(game.d.fieldSkillsById.get(id)?.category!=='mobility')continue
   for(const dest of targets){
    const v=fieldView(p,clock.zone.get(z.id),p.team[0],2*stamina)
    const plan=clock.fieldSkillPlan(v,m,id,dest.id)
    if(!plan||!safe(dest,offset+routeTick(plan.castMs))||spent0+exposure(z,offset,routeTick(plan.castMs))>=budget)continue
    const elapsed=offset+routeTick(plan.castMs)
    if(!escape&&stamina-plan.staminaCost<game.actionCost('search',fieldView(p,dest)))continue
    consider({dest,elapsed,cost:plan.staminaCost,spent:spent0+exposure(z,offset,routeTick(plan.castMs)),first:{kind:'skill',m,id,dest},slot:p.team.indexOf(m),noise:fieldNoise(game,p,dest)})
   }
  }
 }
 const queue=[start],labels=new Map([[z.id,[start]]])
 while(queue.length){
  queue.sort(routeOrder);const node=queue.shift()
  if(node!==start&&!labels.get(node.dest.id)?.includes(node))continue
  if(node.first&&targets.has(node.dest)&&safe(node.dest,node.elapsed)){consider(node);continue}
  if(best&&node.ready>=best.elapsed)continue
  if(![...targets].some(dest=>!node.visited.has(dest.id)&&safe(dest,node.ready+100)))continue
  if(node.spent+exposure(node.dest,node.elapsed,node.ready-node.elapsed)>=budget)continue
  for(const id of node.dest.neighborIds){
   const dest=game.zone.get(id),ready=node.ready
   if(!dest||node.visited.has(id)||!escape&&routeClosed(game,dest,ready)||game.finalPending&&routeClosed(game,dest,ready)||p.bound>game.time+ready&&!routeClosed(game,node.dest,ready))continue
   const v=fieldView(p,node.dest,p.team[0],2*(stamina-node.cost))
   const cast=routeTick(game.fieldDuration(v,'move',game.g.actions.definitions.move.durationMs)),cost=game.actionCost('move',v)
   const elapsed=ready+cast,spent=node.spent+exposure(node.dest,node.elapsed,elapsed-node.elapsed)
   if(node.cost+cost>stamina||spent>=budget||!escape&&!safe(dest,elapsed)||best&&elapsed>best.elapsed)continue
   const next={dest,elapsed,ready:ready+routeWait(game,p,cast),cost:node.cost+cost,spent,first:node.first||{kind:'move',dest},slot:-1,noise:fieldNoise(game,p,dest),visited:new Set([...node.visited,id])}
   // Equal ready time is sufficient for dominance; different ready times may change bound legality.
   const dominates=(a,b)=>a.ready===b.ready&&a.elapsed<=b.elapsed&&a.cost<=b.cost&&a.spent+exposure(dest,a.elapsed,a.ready-a.elapsed)<=b.spent+exposure(dest,b.elapsed,b.ready-b.elapsed)&&[...a.visited].every(k=>b.visited.has(k))
   const prior=labels.get(id)||[]
   if(!targets.has(dest)&&prior.some(x=>dominates(x,next)))continue
   labels.set(id,[...prior.filter(x=>targets.has(dest)||!dominates(next,x)),next]);queue.push(next)
  }
 }
 return best
}
function executeFieldRoute(game,p,route){
 if(!route)return false
 const a=route.first
 if(a.kind==='skill')return game.fieldSkill(p,a.m.uid,a.id,a.dest.id)
 if(game.action(p,'move',a.dest)){aiStatBump(p,'move');return true}
 return false
}
function routeToGoal(game,p,targets){
 const walk=aiFieldRoute(game,p,targets,{walkOnly:true})
 let best=walk
 // A shortcut qualifies against a walk to its own destination, not another goal.
 for(const dest of targets){
  const route=aiFieldRoute(game,p,new Set([dest]))
  if(route?.first.kind!=='skill'||best&&routeOrder(route,best)>=0)continue
  const same=aiFieldRoute(game,p,new Set([dest]),{walkOnly:true})
  if(!same||route.elapsed<=same.elapsed-2000)best=route
 }
 return executeFieldRoute(game,p,best)
}
function escapeField(game,p){
 const targets=new Set(game.zones.filter(z=>!z.closed&&!z.warn))
 if(executeFieldRoute(game,p,aiFieldRoute(game,p,targets,{escape:true})))return
 const warning=new Set(game.zones.filter(z=>z!==p.region&&!z.closed&&z.warn))
 if(p.region.closed&&executeFieldRoute(game,p,aiFieldRoute(game,p,warning,{escape:true})))return
 if(game.finalPending)return
 for(const r of aiFieldRecovery(game,p,true)){
  if(aiFieldRoute(game,p,targets,{escape:true,offset:routeWait(game,p,r.plan.castMs),stamina:Math.min(100,game.availableStamina(p)/2-r.plan.staminaCost+r.gain)})&&game.fieldSkill(p,r.m.uid,r.id))return
 }
 if(p.restMode==='none')game.setRest(p,'auto')
}

function aiManagePartyAndItems(game,p,caps,w){
 const live=aiLive(p)
 const front=p.team.slice(0,1).filter(m=>m.hp>0)
 // 1. Lead: keep healthiest & strongest in slot 0
 if(modernField(p)){
  if(caps.partySwap){const want=aiFieldLead(game,p,w);if(want&&game.swapParty(p,p.team.indexOf(want),0)){aiStatBump(p,'swap');return true}}
  if(aiBagCount(p)<24){const carrier=live.find(m=>m.held&&!m.harvestedBerry&&!game.d.itemsById.get(m.held)?.held);if(carrier&&game.equip(p,carrier,null))return true}
 }else if(caps.partySwap&&p.team.length>1){
  const ranked=[...p.team].sort((a,b)=>(b.hp>0)-(a.hp>0)||aiMonScore(game,b,p.team,w)-aiMonScore(game,a,p.team,w))
  for(let slot=0;slot<Math.min(1,ranked.length);slot++){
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
   if(p.bag['nature-mint']){
    const atkKey=dominantAttackKey(game,m),unusedKey=atkKey==='A'?'C':'A'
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
   if(m.status?.trap||modernField(p)&&m===p.team[0]&&!m.held&&m.abilityId==='pickup'&&aiFieldBonus(game,p,m)===16)continue
   const curScore=m.held?aiBestHeldScore(game,m,m.held,w,style):0
   let bestId=null,bestScore=curScore
   for(const itemId of bagEquip){
    if(!p.bag[itemId])continue
    if(p.team.some(x=>x!==m&&x.held===itemId))continue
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
 }else if(bagEquip.length&&live[0]&&!live[0].held&&!(modernField(p)&&live[0]===p.team[0]&&live[0].abilityId==='pickup'&&aiFieldBonus(game,p,live[0])===16)){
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
   if(p.region.id==='coast'&&itemId.endsWith('-berry')&&(p.bag[itemId]||0)<=1)continue
   const isEvoUsed=it.category==='evolution'&&p.team.some(m=>game.evolutions(p,m,itemId).length)
    const junkHeld=it.held&&!p.team.some(m=>aiBestHeldScore(game,m,itemId,w,p.ai?.style)>=16)
    const excessBall=itemId==='poke-ball'&&p.bag['poke-ball']>3&&(p.bag['great-ball']||p.bag['ultra-ball'])
    const excessPotion=itemId==='potion'&&p.bag.potion>2&&(p.bag['super-potion']||p.bag['hyper-potion'])
    if((it.category==='evolution'&&!isEvoUsed&&(game.stage||1)>=2)||junkHeld||excessBall||excessPotion){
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
   const canBuyUpgrade=game.soloStage1()&&modernField(p)&&b2Tier(p)>=3&&totalMeds>=2
   const patchItem=canBuyUpgrade&&!p.bag['ability-patch']?stock.find(t=>t.id==='ability-patch'):null
   const wantPatch=patchItem&&p.coins>=(game.shopPrice?.(patchItem)??patchItem.price)+150&&b2Ability(game,p,'patch')?patchItem:null
   const tmItem=canBuyUpgrade&&!p.bag['omni-tm']?stock.find(t=>t.id==='omni-tm'):null
   const wantTm=tmItem&&p.coins>=(game.shopPrice?.(tmItem)??tmItem.price)+150&&b2Move(game,p,'omni-tm')?tmItem:null
   const offensiveFirst=p.ai?.style==='hunter'||p.ai?.style==='hypercarry'
   const defensiveGear=p.ai?.style==='survivor'&&totalMeds>=2&&wantHeld&&Math.max(...front.map(m=>aiBestHeldScore(game,m,wantHeld.id,w,'survivor')))>=40?wantHeld:null
   const candidate=wantRevive||wantCure||wantEvo||(offensiveFirst&&wantHeld)||defensiveGear||(totalMeds<w.potionStockTarget*w.shopSpendBias?bestMed:null)||(totalBalls<w.ballStockTarget*w.shopSpendBias?bestBall:null)||wantHeld||wantPatch||wantTm||(p.coins>=1100&&totalMeds<5?bestMed:null)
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
 const battle=game.finalBattle||null
 const tier=p.ai?.tier||'normal'
 const mySide=aiSideOf(battle,aiPlayerSideKey(p))
 const medicine=['full-restore','hyper-potion','super-potion','potion'].find(id=>p.bag[id])
 if(!caps.finalTactics){
  const target=aiPick(game,p,foes,q=>game.matchup(lead,q.team[0])-(q.team[0].hp/q.team[0].max))
  const swap=aiPick(game,p,team.slice(1),m=>game.matchup(m,target.team[0])-game.matchup(target.team[0],m)+(m.hp/m.max))
  if(swap&&game.canLeave(lead,p)&&game.matchup(target.team[0],lead)>=2&&game.matchup(target.team[0],swap)<1&&game.random()<.55)p.choice={kind:'switch',m:swap}
  else p.choice=medicine&&lead.hp/lead.max<.35?{kind:'item',id:medicine,m:lead}:{kind:'attack',target,slot:aiPickMoveSlot(game,lead,target.team[0],p.region,false,{tier,battle,atkSide:mySide,defSide:aiSideOf(battle,aiPlayerSideKey(target)),foeAliveCount:aiLive(target).length})}
  return
 }
 const rev=['max-revive','revive'].find(id=>p.bag[id])
 const faintedBest=rev?p.team.filter(m=>!m.hp).sort((a,b)=>aiMonScore(game,b,p.team,w)-aiMonScore(game,a,p.team,w))[0]:null
 const scoredFoes=foes.map(q=>{
  const ql=q.team[0]
  const foeSide=aiSideOf(battle,aiPlayerSideKey(q))
  const outDmg=aiEstimateHit(game,lead,ql,p.region,false,{knowAtkMoves:true,battle,defSide:foeSide})
  const inDmg=aiEstimateHit(game,ql,lead,p.region,true,{knowAtkMoves:false,battle,defSide:mySide})
  const ko=outDmg>=ql.hp?1:0
  const faster=aiMovesFirst(game,lead,ql,p.region,battle,mySide,foeSide)?1:0
  const danger=inDmg>=lead.hp?1:0
  const sc=outDmg/Math.max(1,ql.hp)*w.pvpDamageWeight+ko*2.2*w.pvpKillBonus+faster*0.4*w.pvpSpeedWeight-danger*0.6
  return {q,ql,foeSide,outDmg,inDmg,ko,faster,sc}
 }).sort((a,b)=>b.sc-a.sc)
 const best=scoredFoes[0]
 if(best.ko&&best.faster){p.choice={kind:'attack',target:best.q,slot:aiPickMoveSlot(game,lead,best.ql,p.region,false,{tier,battle,atkSide:mySide,defSide:best.foeSide,foeAliveCount:aiLive(best.q).length})};return}
 if(faintedBest&&team.length<=2){p.choice={kind:'item',id:rev,m:faintedBest};return}
 const worstIn=Math.max(...scoredFoes.map(x=>x.inDmg))
 if(team.length>1&&game.canLeave(lead,p)&&(best.outDmg===0||worstIn>=lead.hp*0.85)){
  const bestSub=team.slice(1).map(m=>{
   const subScore=scoredFoes.reduce((s,x)=>s+aiEstimateHit(game,m,x.ql,p.region,false,{knowAtkMoves:true,battle,defSide:x.foeSide})/Math.max(1,x.ql.hp)-aiEstimateHit(game,x.ql,m,p.region,true,{knowAtkMoves:false,battle,defSide:mySide})/Math.max(1,m.hp),0)
   return {m,subScore}
  }).sort((a,b)=>b.subScore-a.subScore)[0]
  const stayScore=scoredFoes.reduce((s,x)=>s+x.outDmg/Math.max(1,x.ql.hp)-x.inDmg/Math.max(1,lead.hp),0)
  const th=best.outDmg===0?0.15:0.4/Math.max(0.2,w.finalSwitchBias)
  if(bestSub&&bestSub.subScore>stayScore+th){
   p.choice={kind:'switch',m:bestSub.m};return
  }
 }
 if((tier==='elite4'||tier==='champion')&&p.bag['full-heal']&&!(best.ko&&best.faster)&&((lead.status?.burn&&dominantAttackKey(game,lead)==='A')||(lead.status?.paralysis&&!best.faster))&&game.usable(p,lead,'full-heal')){
  p.choice={kind:'item',id:'full-heal',m:lead};return
 }
 if(medicine&&lead.hp/lead.max<Math.min(0.65,w.healThreshold)&&!(best.ko&&best.faster)){
  p.choice={kind:'item',id:medicine,m:lead};return
 }
 const chosenFoe=aiPick(game,p,scoredFoes,x=>x.sc)
 p.choice={kind:'attack',target:chosenFoe.q,slot:aiPickMoveSlot(game,lead,chosenFoe.ql,p.region,false,{tier,battle,atkSide:mySide,defSide:chosenFoe.foeSide,foeAliveCount:aiLive(chosenFoe.q).length})}
}

function aiDecideFight(game,p,caps,w){
 const f=p.fight,wild=f.wild
 const tier=p.ai?.tier||'normal'
 const mySide=aiSideOf(f,aiPlayerSideKey(p))
 const foeOwner=wild?null:f.league?null:f.players.find(q=>q!==p)
 const foeSide=aiSideOf(f,foeOwner?aiPlayerSideKey(foeOwner):'foe')
 const foeAliveCount=wild?1:f.league?aiLive(f.league).length:(foeOwner?aiLive(foeOwner).length:1)
 const front=p.team.filter(m=>m.hp>0)
 const live=aiLive(p)
 if(f.phase==='replace'){
  if(!game.activeMon(p)?.hp&&live.length)game.choose(p,{kind:'switch',m:live[0]})
  return
 }
 if(!front.length){if(wild)game.choose(p,{kind:'flee'});return}
 const enemies=wild?[wild]:f.league?f.league.team.slice(0,1).filter(m=>m?.hp):[game.activeMon(foeOwner)].filter(m=>m?.hp)
 if(!enemies.length)return

 const monScore=a=>{
  if(!caps.damageMath){
   return enemies.reduce((sum,b)=>sum+game.matchup(a,b)-0.5*game.matchup(b,a),0)+(a.hp/a.max)+a.level/30
  }
  return enemies.reduce((sum,b)=>{
   const out=aiEstimateHit(game,a,b,p.region,false,{knowAtkMoves:true,battle:f,defSide:foeSide})/Math.max(1,b.hp)
   const inc=aiEstimateHit(game,b,a,p.region,true,{knowAtkMoves:false,battle:f,defSide:mySide})/Math.max(1,a.hp)
   const ko=out>=1?1.5*w.pvpKillBonus:0
   const faster=aiMovesFirst(game,a,b,p.region,f,mySide,foeSide)?0.35*w.pvpSpeedWeight:0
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
   const out=aiEstimateHit(game,lead,enemy,p.region,false,{knowAtkMoves:true,battle:f,defSide:foeSide})
   const inc=aiEstimateHit(game,enemy,lead,p.region,true,{knowAtkMoves:false,battle:f,defSide:mySide})
   const faster=aiMovesFirst(game,lead,enemy,p.region,f,mySide,foeSide)
   const staySc=out/Math.max(1,enemy.hp)-inc/Math.max(1,lead.hp)
   if(team.length>1&&!lead.status?.trap&&!(out>=enemy.hp&&faster)&&(out===0||inc>=lead.hp*0.75||staySc<-0.35)){
    const bestSub=team.filter(m=>m!==lead).map(m=>({
     m,
     sc:aiEstimateHit(game,m,enemy,p.region,false,{knowAtkMoves:true,battle:f,defSide:foeSide})/Math.max(1,enemy.hp)-aiEstimateHit(game,enemy,m,p.region,true,{knowAtkMoves:false,battle:f,defSide:mySide})/Math.max(1,m.hp)
    })).sort((a,b)=>b.sc-a.sc)[0]
    if(bestSub&&bestSub.sc>staySc+(out===0?0.15:0.45)){game.chooseLeague(p,{kind:'switch',m:bestSub.m});return}
   }
   if((tier==='elite4'||tier==='champion')&&p.bag['full-heal']&&!(out>=enemy.hp&&faster)&&((lead.status?.burn&&dominantAttackKey(game,lead)==='A')||(lead.status?.paralysis&&!faster))&&game.usable(p,lead,'full-heal')){
    game.chooseLeague(p,{kind:'item',id:'full-heal',m:lead});return
   }
   if(medicine&&lead.hp/lead.max<Math.min(0.55,w.healThreshold)&&!(out>=enemy.hp&&faster)&&game.usable(p,lead,medicine)){game.chooseLeague(p,{kind:'item',id:medicine,m:lead});return}
  }else if(medicine&&lead.hp/lead.max<0.45&&game.usable(p,lead,medicine)){game.chooseLeague(p,{kind:'item',id:medicine,m:lead});return}
  game.chooseLeague(p,{kind:'attack',slot:aiPickMoveSlot(game,lead,enemy,p.region,false,{tier,battle:f,atkSide:mySide,defSide:foeSide,foeAliveCount})});return
 }
 if(f.villain){
  game.choose(p,{kind:'attack',m:chosenMon,slot:aiPickMoveSlot(game,chosenMon,enemies[0],p.region,false,{tier,battle:f,atkSide:mySide,defSide:foeSide,foeAliveCount})});return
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
     const bugMon=front.find(m=>game.activeTypes(m).includes('bug')&&m.hp/m.max>=0.45&&aiEstimateHit(game,m,wild,p.region,false,{knowAtkMoves:true,battle:f,defSide:foeSide})<wild.hp*0.85)
     if(bugMon&&game.choose(p,bugMon===game.activeMon(p)?{kind:'attack'}:{kind:'switch',m:bugMon}))return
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
  const lead=game.activeMon(p)
  const bestHp=lead.hp/lead.max
  if(caps.smartFlee&&bestHp<=0.65){
   const danger=aiEstimateHit(game,wild,lead,p.region,true,{knowAtkMoves:false,battle:f,defSide:mySide})
   const out=aiEstimateHit(game,lead,wild,p.region,false,{knowAtkMoves:true,battle:f,defSide:foeSide})
   const lethalRisk=danger>=lead.hp&&out<wild.hp
   if(!wild.event&&!wild.noFlee&&(bestHp<w.wildFleeHp||(live.length===1&&lethalRisk&&bestHp<0.52))){
    aiStatBump(p,'flee')
    if(game.choose(p,{kind:'flee'}))return
   }
  }else if(live.length===1&&bestHp<0.3&&!wild.event&&!wild.noFlee){
   aiStatBump(p,'flee')
   if(game.choose(p,{kind:'flee'}))return
  }
 }
 const lead=game.activeMon(p),enemy=enemies[0]
 const medicine=['full-restore','hyper-potion','super-potion','potion'].find(id=>game.usable(p,lead,id))
 if(chosenMon!==lead&&monScore(chosenMon)>monScore(lead)+.6&&game.choose(p,{kind:'switch',m:chosenMon}))return
 if(medicine&&lead.hp/lead.max<.35&&game.choose(p,{kind:'item',m:lead,id:medicine}))return
 if(!wild&&live.length===1&&lead.hp/lead.max<.25&&aiMovesFirst(game,lead,enemy,p.region,f,mySide,foeSide)&&game.choose(p,{kind:'flee'}))return
 game.choose(p,{kind:'attack',slot:aiPickMoveSlot(game,lead,enemy,p.region,false,{tier,battle:f,atkSide:mySide,defSide:foeSide,foeAliveCount})})
}


const B2_NPCS=new Set(['ansha','erika','canari','briney','lana','caraliss','kiawe','janine','moveTutor','abilityNpc','brycen','nNpc','cynthia'])
const b2Cache=new WeakMap()
const b2Tier=p=>AI_TIER_ORDER.indexOf(p.ai?.tier)
const b2Avg=p=>aiLive(p).reduce((v,m)=>v+m.hp/m.max,0)/Math.max(1,aiLive(p).length)
const b2Safe=(g,p)=>!p.region.closed&&!p.region.warn&&!g.finalPending&&!g.round&&!g.buried(p)
const b2Moves=(g,m)=>(m.moves||[]).map(s=>g.getMove(s.id)).filter(Boolean)
const b2Attack=x=>x&&x.damageClass!=='status'&&x.powerMode==='standard'&&Number.isFinite(x.power)&&x.power>0
const B2_SELF_KO_MOVES=new Set(['explosion','self-destruct','misty-explosion','final-gambit'])
const B2_GIMMICK_MOVES=new Set(['focus-punch','shell-trap','beak-blast','last-resort','dream-eater','synchronoise','steel-roller','belch','burn-up','future-sight','doom-desire'])
const B2_CHARGE_MOVES=new Set(['solar-beam','solar-blade','sky-attack','skull-bash','meteor-beam','electro-shot','freeze-shock','ice-burn','razor-wind','fly','dig','dive','bounce','phantom-force','shadow-force'])
const B2_LOCK_MOVES=new Set(['outrage','petal-dance','thrash','raging-fury'])
function b2MovePenalty(m,x){
 if(B2_SELF_KO_MOVES.has(x.id)||x.effectId===8||x.effectId===477)return .2
 let mult=1
 if(B2_GIMMICK_MOVES.has(x.id)||(x.priority??0)<=-3)mult*=.55
 if(x.effectId===81)mult*=.62
 if(B2_CHARGE_MOVES.has(x.id)&&!(m.abilityId==='drought'&&(x.id==='solar-beam'||x.id==='solar-blade'))&&!(m.abilityId==='drizzle'&&x.id==='electro-shot'))mult*=.62
 if(m.abilityId!=='magic-guard'&&m.abilityId!=='rock-head'){
  if((x.recoilMaxHpFraction||0)>=.4)mult*=.62
  else if((x.recoilFraction||0)>=.45)mult*=.76
  else if((x.recoilFraction||0)>=.25)mult*=.84
  if((x.crashRecoilFraction||0)>0)mult*=.82
 }
 if(m.abilityId!=='contrary'&&Array.isArray(x.secondary)&&x.secondary.some(s=>s.self&&((s.self.A||0)<=-2||(s.self.C||0)<=-2)))mult*=.8
 if(B2_LOCK_MOVES.has(x.id)||x.effectId===28||x.manualEffectSpec?.group==='damage-cooldown')mult*=.84
 return mult
}
function b2Combo(m,moves){
 const st=m.spec.baseStats,a=st.A??st.atk??0,c=st.C??st.spa??0
 const scores=moves.filter(b2Attack).map(x=>({type:x.type,v:x.power*(x.accuracy==null?1:x.accuracy/100)*(m.spec.types.includes(x.type)?1.2:1)*(x.damageClass==='physical'?a:c)/Math.max(1,a,c)*b2MovePenalty(m,x)})).sort((a,b)=>b.v-a.v)
 return (scores[0]?.v||0)+(scores[1]?scores[1].v*(scores[0].type===scores[1].type?.2:.5):0)
}
function b2Move(g,p,source){
 let best=null
 for(const m of aiLive(p)){
  if(source==='recall'&&!m.pendingMoveRecall)continue
  const old=b2Moves(g,m),before=b2Combo(m,old)
  for(const id of (source==='recall'?g.recallableMoves(m):g.teachableMoves(m))){
   const mv=g.getMove(id)
   if(!b2Attack(mv)||id==='struggle'||['excluded','deferred'].includes(mv.supportStatus)||old.some(x=>x.id===id))continue
   for(const slot of old.length<2?[old.length]:[0,1]){
    if(old[slot]?.damageClass==='status'&&old.some(x=>x.damageClass!=='status'))continue
    const next=[...old];next[slot]=mv
    const gain=b2Combo(m,next)-before
    if(gain>=(source==='omni-tm'?15:5)&&(!best||gain>best.gain))best={m,moveId:id,slot,gain,source}
   }
  }
 }
 return best
}
const B2_AB_TIER3=new Set(['protean','libero','magic-guard','magic-bounce','multiscale','shadow-shield','speed-boost','contrary','unaware','fur-coat','ice-scales','water-bubble','good-as-gold','purifying-salt','disguise','ice-face','prankster','sword-of-ruin','beads-of-ruin','tablets-of-ruin','vessel-of-ruin','orichalcum-pulse','hadron-engine','protosynthesis','quark-drive','supreme-overlord','beast-boost','soul-heart','moxie','grim-neigh','chilling-neigh','sand-stream','snow-warning','electric-surge','grassy-surge','psychic-surge','misty-surge'])
const B2_AB_TIER2=new Set(['intimidate','regenerator','sturdy','sheer-force','tough-claws','strong-jaw','sharpness','iron-fist','mega-launcher','guts','marvel-scale','flash-fire','water-absorb','volt-absorb','lightning-rod','storm-drain','sap-sipper','earth-eater','levitate','well-baked-body','thermal-exchange','dry-skin','motor-drive','skill-link','no-guard','serene-grace','reckless','tinted-lens','poison-heal','thick-fat','iron-barbs','rough-skin','mold-breaker','teravolt','turboblaze','pixilate','aerilate','refrigerate','galvanize','fluffy','filter','solid-rock','prism-armor','defiant','competitive','unburden','scrappy','rock-head','compound-eyes','analytic','sniper','transistor','dragons-maw','stamina','punk-rock','mirror-armor','triage','merciless','steelworker','gale-wings','natural-cure','download'])
const B2_AB_TIER1=new Set(['chlorophyll','swift-swim','sand-rush','slush-rush','flame-body','static','poison-point','effect-spore','gooey','synchronize','trace','drizzle','drought'])
function b2AbilityScore(g,m,id){
 const moves=b2Moves(g,m).filter(b2Attack)
 if(['huge-power','pure-power','gorilla-tactics'].includes(id)&&moves.some(x=>x.damageClass==='physical')||id==='technician'&&moves.some(x=>x.power<=60)||id==='adaptability'&&moves.some(x=>m.spec.types.includes(x.type))||id==='drizzle'&&moves.some(x=>x.type==='water')||id==='drought'&&moves.some(x=>x.type==='fire')||B2_AB_TIER3.has(id))return 3
 if(B2_AB_TIER2.has(id))return 2
 return B2_AB_TIER1.has(id)?1:0
}
function b2Ability(g,p,source){
 let best=null
 for(const m of aiLive(p)){
  if(m.megaForm||m.abilityId==='illusion'||source==='npc'&&m.abilitySlot===3)continue
  for(const a of g.availableAbilities(m,source==='patch')){
   const gain=b2AbilityScore(g,m,a.id)-b2AbilityScore(g,m,m.abilityId)
   if(a.id!=='illusion'&&a.id!==m.abilityId&&gain>=(source==='patch'?2:1)&&(!best||gain>best.gain))best={m,abilityId:a.id,gain}
  }
 }
 return best
}
function b2Train(g,p){
 if(b2Tier(p)<2||!b2Safe(g,p)||p.regionEvent)return false
 const sig=JSON.stringify([p.team.map(m=>[m.uid,m.spec.id,m.level,!!m.hp,m.abilityId,m.abilitySlot,m.megaForm,m.pendingMoveRecall,m.moves?.map(x=>x.id)]),Object.entries(p.bag).sort()])
 const last=b2Cache.get(p)
 if(last?.sig===sig&&g.time-last.time<5000)return false
 b2Cache.set(p,{sig,time:g.time})
 const r=b2Move(g,p,'recall'),t=b2Tier(p)>=3&&p.bag['omni-tm']>0?b2Move(g,p,'omni-tm'):null
 const a=t&&(!r||t.gain>r.gain)?t:r
 if(a&&g.teachMove(p,a.m,a.moveId,a.slot,a.source))return true
 const b=b2Tier(p)>=3&&p.bag['ability-patch']>0?b2Ability(g,p,'patch'):null
 return !!(b&&g.changeAbility(p,b.m,b.abilityId,'patch'))
}
function b2Distance(g,from,to){
 const queue=[[from,0]],seen=new Set([from.id])
 for(const [z,d] of queue){if(z===to)return d;for(const id of z.neighborIds){const n=g.zone.get(id);if(n&&!n.closed&&!n.warn&&!seen.has(id)){seen.add(id);queue.push([n,d+1])}}}
 return Infinity
}
function b2Quiz(g,q){
 const types=new Map([...g.d.typesById.values()].map(t=>[t.nameKo,t.id]))
 const matchup=q.match(/^전기 타입 기술은 (.+?) 타입(?: 포켓몬)?에게 효과가 굉장하다/)
 if(matchup&&types.has(matchup[1]))return g.d.typesById.get('electric').versus[types.get(matchup[1])]>1
 const species=q.match(/^(.+?)(?:은|는) (.+?) 타입(?: 전설의)? 포켓몬이다/)
 if(species){const m=g.d.pokemon.find(m=>m.nameKo===species[1]),ids=species[2].replace(' 단일','').split('/').map(t=>types.get(t));if(m&&ids.every(Boolean))return m.types.length===ids.length&&ids.every(t=>m.types.includes(t))}
 return g.random()<.5
}
function b2Npc(g,p,ev,caps,w){
 const reject=reason=>({kind:'cancel',reason}),cancel=reject('noImprovement'),live=aiLive(p),avg=b2Avg(p)
 const min={ansha:1,erika:1,canari:1,briney:2,lana:2,caraliss:2,kiawe:2,janine:2,moveTutor:2,abilityNpc:3,brycen:3,nNpc:3,cynthia:2}
 if(!b2Safe(g,p))return {kind:'cancel',reason:'unsafe'}
 if(g.balance2NpcEnabled===false)return {kind:'cancel',reason:'disabled'}
 if(b2Tier(p)<min[ev.kind])return {kind:'cancel',reason:'tier'}
 const cheap=ids=>ids.sort((a,b)=>(g.d.itemsById.get(a)?.price||0)-(g.d.itemsById.get(b)?.price||0)||a.localeCompare(b))[0]
 const protect=id=>{const it=g.d.itemsById.get(id);return ['omni-tm','ability-patch','master-ball'].includes(id)||/evol|mega.?stone/i.test(it?.category||'')||!!it?.alternateUse||it?.effect?.kind==='evolve'}
 switch(ev.kind){
 case 'ansha':{const itemId=g.anshaBerries(p).sort((a,b)=>p.bag[b]-p.bag[a]||(g.d.itemsById.get(a)?.price||0)-(g.d.itemsById.get(b)?.price||0)||a.localeCompare(b))[0];return p.donutBuff?.endsAt>g.time?reject('active'):itemId?{kind:'give',itemId}:reject('resource')}
 case 'erika':return !(p.scentBuff?.endsAt>g.time)?{kind:'scent',scent:p.ai.style==='survivor'||avg<.5?'gentle':p.ai.style==='hunter'?'passionate':'fragrant'}:reject('active')
 case 'canari':return ev.deadline<=g.time?reject('expired'):ev.started?{kind:'answer',val:b2Quiz(g,ev.questions[ev.index].q)}:{kind:'start'}
 case 'briney':{let best=null;for(const id of g.brineyTargets(p)){const z=g.zone.get(id);if(z.warn)continue;for(const goal of g.zones.filter(n=>!n.closed&&!n.warn&&(caps.eventChase&&publicSpecial(g,n)||avg<.55&&n.id==='hospital'))){const gain=b2Distance(g,p.region,goal)-1-b2Distance(g,z,goal),priority=publicSpecial(g,goal)?2:1;if(Number.isFinite(gain)&&gain>0&&(!best||priority>best.priority||priority===best.priority&&(gain>best.gain||gain===best.gain&&id.localeCompare(best.id)<0)))best={id,gain,priority}}}if(!best){const readyNpc=(id,ok)=>ok&&!((p.eventCd?.[id]||0)>g.time),harborNoisy=fieldNoise(g,p)>=1,lowStam=p.stamina2<140;for(const id of g.brineyTargets(p)){const z=g.zone.get(id);if(!z||z.closed||z.warn||p.region.neighborIds.includes(id))continue;const calm=fieldNoise(g,p,z)===0;const npcBonus=(id==='coast'&&readyNpc('ansha',g.anshaBerries(p).length>0&&!(p.donutBuff?.endsAt>g.time))||id==='meadow'&&readyNpc('elm',!p.pendingEgg)||id==='ruins'&&b2Tier(p)>=4&&g.ruinsMural&&g.ruinsMural.revealedCount<9||id==='volcano'&&readyNpc('kiawe',p.stamina2>=60&&Math.max(...p.team.map(m=>m.level))-Math.min(...live.map(m=>m.level))>=5))?2:0;if(!(npcBonus>0||calm&&(harborNoisy||lowStam)))continue;const gain=npcBonus+(calm?1:0);if(!best||gain>best.gain||gain===best.gain&&id.localeCompare(best.id)<0)best={id,gain,priority:0}}}return best?{kind:'sail',regionId:best.id}:cancel}
 case 'lana':{const itemId=cheap(g.baitItems(p).filter(id=>p.bag[id]>=2&&Object.entries(p.bag).reduce((n,[k,v])=>n+(g.d.itemsById.get(k)?.category==='ball'?v-Number(k===id):0),0)>=1&&g.d.itemsById.get(id).consumed&&!protect(id)&&(g.d.itemsById.get(id).price||0)<350));return avg>=(p.team.length<6?.6:.65)&&itemId?{kind:'fish',itemId}:reject(!itemId?'resource':'target')}
 case 'caraliss':{const itemId=cheap(g.caralissItems(p).filter(id=>g.d.itemsById.get(id)?.held===true&&!protect(id)&&(p.bag[id]>1||(g.d.itemsById.get(id)?.price||0)<=240&&live.every(m=>aiBestHeldScore(g,m,id,w,p.ai.style)<=Math.max(0,aiBestHeldScore(g,m,m.held,w,p.ai.style))))));return itemId?{kind:'put',itemId}:cancel}
 case 'kiawe':{const max=Math.max(...p.team.map(m=>m.level)),m=live.filter(m=>max-m.level>=5&&m.hp>m.max*.35).sort((a,b)=>a.level-b.level)[0];return ev.canDance&&p.stamina2>=60&&m?{kind:'dance',uid:m.uid}:reject(p.stamina2<60?'resource':'target')}
 case 'janine':return p.coins>=(ev.price||150)&&!g.isSpecialHidden(p)&&(p.ai.style==='survivor'||avg<.65||fieldNoise(g,p)>=1)?{kind:'buy'}:reject(p.coins<(ev.price||150)?'resource':g.isSpecialHidden(p)?'active':'target')
 case 'moveTutor':{const a=b2Move(g,p,'npc');return a?{kind:'teach',uid:a.m.uid,moveId:a.moveId,slot:a.slot}:cancel}
 case 'abilityNpc':{const a=b2Ability(g,p,'npc');return a?{kind:'change',uid:a.m.uid,abilityId:a.abilityId}:cancel}
 case 'brycen':return live.length>=3&&avg>=.75&&live.some(m=>b2Moves(g,m).some(x=>b2Attack(x)&&g.d.typesById.get(x.type)?.versus.ice>1))?{kind:'challenge'}:cancel
 case 'nNpc':{const power=m=>(m.spec.bst||Object.values(m.spec.baseStats).reduce((a,b)=>a+b,0))*m.level;const strongest=live.slice().sort((a,b)=>power(b)-power(a))[0];let best=null;for(const m of p.team){if(m===strongest||m.hp&&live.length<=1||m.megaForm||m.status?.trap)continue;for(const offerId of ev.offers||[]){const spec=g.d.pokemonById.get(offerId);if(!spec)continue;const gain=power({spec,level:ev.offerLevel||10})/power(m);if(gain>=1.15&&(!best||gain>best.gain))best={gain,giveUid:m.uid,offerId}}}return best?{kind:'trade',giveUid:best.giveUid,offerId:best.offerId}:live.length>=4&&avg>=.8?{kind:'refuse'}:cancel}
 case 'cynthia':return ev.restoring?null:(g.ruinsMural&&g.ruinsMural.revealedCount<9?{kind:'start'}:cancel)
 default:return cancel
 }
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
 const modern=modernField(p)
 const b2=!!game.soloStage1()&&modern
 if(modern&&!p.regionEvent){
  if(game.buried(p)){if(p.region.closed||p.region.warn)game.emerge(p);return}
  if(p.region.closed||p.region.warn){escapeField(game,p);return}
  if(game.finalPending)return
 }
 const avgHpPre=live.reduce((s,m)=>s+m.hp/m.max,0)/live.length
 if((!modern||!p.regionEvent)&&game.isRaidZone?.(p.region)&&avgHpPre>=0.45&&game.time>=(p.raidCd||0)&&game.attackRaid?.(p))return
 if(game.isRaidZone?.(p.region)&&!p.region.warn&&avgHpPre>=0.45&&live.length>=3&&(p.raidCd||0)>game.time)return
 const gymSlot=game.activeGyms?.find(g=>g.regionId===p.region.id&&!g.cleared)
 if((!modern||!p.regionEvent)&&caps.smartMove&&!p.badgeType&&gymSlot&&gymSlot.lockedBy==null&&live.length>=4&&avgHpPre>=0.8&&live[0].level>=22&&p.team.slice(0,3).some(m=>m.hp>0&&game.activeTypes(m).includes(gymSlot.type))&&!game.isRaidZone?.(p.region)&&game.random()<0.25){
  if(game.challengeGym?.(p))return
 }
 const eliteSlot=game.activeElites?.find(e=>e.regionId===p.region.id&&!p.defeatedElites?.has(e.eliteId))
 if((!modern||!p.regionEvent)&&caps.mints&&eliteSlot&&live.length>=5&&avgHpPre>=0.80&&live[0].level>=36&&!game.isRaidZone?.(p.region)&&game.random()<0.35){
  if(game.challengeElite?.(p))return
 }
 if(p.regionEvent){
  const ev=p.regionEvent
  if(b2&&B2_NPCS.has(ev.kind)){
   const choice=b2Npc(game,p,ev,caps,w)
   if(choice){const {reason,...action}=choice;game.balance2Decision?.(p,ev,action,reason??'selected');game.resolveRegionEvent(p,action)}
   return
  }
  if(p.regionEvent.kind==='nurseJoy'){
   const target=p.team.filter(m=>!m.hp).sort((a,b)=>b.level-a.level)[0]||p.team.filter(m=>m.hp<m.max||Object.keys(m.status).length).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0]
   game.resolveRegionEvent(p,target?{kind:'pick',uid:target.uid}:{kind:'cancel'})
  }else if(p.regionEvent.kind==='labTerminal'){
   game.resolveRegionEvent(p,{kind:'xp'})
  }else if(p.regionEvent.kind==='moveTutor'||p.regionEvent.kind==='abilityNpc'){
   game.resolveRegionEvent(p,{kind:'cancel'})
  }else if(p.regionEvent.kind==='steven'){
   game.resolveRegionEvent(p,(p.regionEvent.hasStone||p.regionEvent.giftItemId)?{kind:'take'}:{kind:'cancel'})
  }else if(p.regionEvent.kind==='cheryl'){
   game.resolveRegionEvent(p,{kind:'rest'})
  }else if(p.regionEvent.kind==='ballguy'){
   game.resolveRegionEvent(p,{kind:'take'})
  }else if(p.regionEvent.kind==='elm'){
   game.resolveRegionEvent(p,{kind:'take'})
  }else if(p.regionEvent.kind==='hexManiac'){
   game.resolveRegionEvent(p,p.coins>=(p.regionEvent.price||100)&&(p.stamina2<160||avgHpPre<0.85||p.regionEvent.itemId==='full-restore')?{kind:'buy'}:{kind:'cancel'})
  }else if(p.regionEvent.kind==='ansha'||p.regionEvent.kind==='briney'||p.regionEvent.kind==='lana'||p.regionEvent.kind==='caraliss'||p.regionEvent.kind==='canari'||p.regionEvent.kind==='erika'||p.regionEvent.kind==='kiawe'||p.regionEvent.kind==='brycen'||p.regionEvent.kind==='janine'||p.regionEvent.kind==='nNpc'||p.regionEvent.kind==='cynthia'){
   game.resolveRegionEvent(p,{kind:'cancel'})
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
 if(game.buried(p)){if(z.closed||z.warn)game.emerge(p);return}
 if(modern){
  const recovery=p.stamina2<30?aiFieldRecovery(game,p)[0]:null
  if(recovery&&game.fieldSkill(p,recovery.m.uid,recovery.id))return
  if(caps.smartMove&&p.stamina2<=50&&fieldNoise(game,p)&&!aiFieldRecovery(game,p,true).length){const m=live.find(m=>m.fieldSkillId==='dig'&&game.fieldSkillPlan(p,m,'dig'));if(m&&game.fieldSkill(p,m.uid,'dig'))return}
 }else if(p.stamina2<30&&!z.closed&&!z.warn){const recovery=live.find(m=>game.d.fieldSkillsById.get(m.fieldSkillId)?.category==='stamina'&&m.fieldSkillId!=='healing-wish'&&game.fieldSkillPlan(p,m,m.fieldSkillId));if(recovery&&game.fieldSkill(p,recovery.uid,recovery.fieldSkillId))return}
 if(game.soloStage1()&&p.stamina2<30&&!z.closed&&!z.warn){
  const drink=game.soloStage1().drinkIds.map(id=>game.d.itemsById.get(id)).filter(t=>game.drinkAvailable(p,t.id)&&2*t.effect.amount<=game.maxStamina2(p)-p.stamina2).sort((a,b)=>b.effect.amount-a.effect.amount)[0]
  if(drink&&game.action(p,'useItem',p.team[0],drink.id))return
 }
 if(p.restMode!=='none'&&!z.closed&&!z.warn)return
 const adjacent=z.neighborIds.map(id=>game.zone.get(id)).filter(Boolean)
 const neighbors=adjacent.filter(n=>!n.closed)
 const flyMon=!modern&&live.find(m=>m.fieldSkillId==='fly'&&game.zones.some(n=>game.fieldSkillPlan(p,m,'fly',n.id)))
 const canFly=!!flyMon
 const flyPool=canFly?game.zones.filter(n=>!n.closed&&n!==z):[]
 if(z.closed&&!neighbors.length){
  const first=aiSafeBfsStep(game,z,new Set(game.safe))
  if(first&&game.action(p,'move',first)){aiStatBump(p,'move');return}
  if(flyPool.length){
   const dest=aiPick(game,p,flyPool,n=>(!n.warn?50:0)+n.neighborIds.filter(id=>!game.zone.get(id)?.closed).length*3)
   if(dest&&game.fieldSkill(p,flyMon.uid,'fly',dest.id))return
  }
 }
 if(z.warn||z.closed){
  const to=aiPick(game,p,neighbors,n=>(!n.warn?50:0)+n.neighborIds.filter(id=>!game.zone.get(id)?.closed).length*4-(game.noises.filter(a=>a.region===n&&(a.recipients?.[p.i]||0)>game.time).length*w.moveNoiseAvoid))
  if(to&&game.action(p,'move',to)){aiStatBump(p,'move');return}
  const alternatives=live.flatMap(m=>game.d.fieldSkillsById.get(m.fieldSkillId)?.category==='mobility'?game.zones.flatMap(n=>{const plan=!n.closed&&game.fieldSkillPlan(p,m,m.fieldSkillId,n.id);return plan?[{m,n,plan}]:[]}):[]).filter(x=>!z.closed||x.plan.castMs<p.closedBudget).sort((a,b)=>Number(a.n.warn)-Number(b.n.warn)||a.plan.castMs-b.plan.castMs||a.plan.staminaCost-b.plan.staminaCost)
  const route=alternatives[0];if(route&&game.fieldSkill(p,route.m.uid,route.m.fieldSkillId,route.n.id))return
  if(z.closed&&p.stamina2<30){const recovery=live.find(m=>game.d.fieldSkillsById.get(m.fieldSkillId)?.category==='stamina'&&m.fieldSkillId!=='healing-wish'&&game.fieldSkillPlan(p,m,m.fieldSkillId));if(recovery&&game.fieldSkill(p,recovery.uid,recovery.fieldSkillId))return}
 }

 if(aiManagePartyAndItems(game,p,caps,w))return
 if(b2&&b2Train(game,p))return
 if(b2&&b2Tier(p)>=4&&p.cynthiaProphecy?.length&&b2Safe(game,p)){
  const targets=p.cynthiaProphecy.filter(x=>x.atMs-game.time<=30000&&x.atMs>=game.time-30000).map(x=>game.zone.get(x.regionId)).filter(n=>n&&!n.closed&&!n.warn&&n!==p.region)
  if(targets.length&&routeToGoal(game,p,new Set(targets)))return
 }
 if(modern&&live.length<3&&(game.stage||1)<=3&&!p.lure&&!fieldNoise(game,p)&&!publicSpecial(game,z)&&game.availableStamina(p)>=2*game.actionCost('search',p)){
  if(game.usable(p,p.team[0],'honey')&&game.action(p,'useItem',p.team[0],'honey'))return
  const scent=live.find(m=>{const plan=m.fieldSkillId==='sweet-scent'&&game.fieldSkillPlan(p,m,'sweet-scent');return plan&&game.availableStamina(p)>=2*(plan.staminaCost+game.actionCost('search',p))});if(scent&&game.fieldSkill(p,scent.uid,'sweet-scent'))return
 }
 if(modern&&p.pendingWish){game.action(p,'search');return}

 // Stealth in noisy danger if hurting
 const localNoise=modern?fieldNoise(game,p):game.noises.filter(a=>a.player!==p.i&&(a.recipients?.[p.i]||0)>game.time).length
 const avgHp=live.reduce((s,m)=>s+m.hp/m.max,0)/live.length
 const totalMeds=['potion','super-potion','hyper-potion','full-restore'].reduce((s,id)=>s+(p.bag[id]||0),0)
 const healZones=new Set(['hospital','flower-field','plaza'])
 if(caps.smartMove&&localNoise>=2&&(avgHp<0.6||live.length<2)&&p.hidden<=game.time&&game.random()<Math.min(0.65,0.18*w.stealthDangerBias)){
  if(game.action(p,'stealth')){aiStatBump(p,'stealth');return}
 }

 // Smart movement / Event chasing / Field skill mobility / Exploration
 const activeEvents=game.wild.filter(m=>m.event&&m.hp&&m.expiry>game.time&&!m.region.closed)
 const raidActive=game.gmaxRaid?.mon?.hp>0&&game.gmaxRaid.region&&!game.gmaxRaid.region.closed&&!game.gmaxRaid.region.warn
 const eventHealthy=p.ai?.tier==='elite4'?(live.length>=4&&avgHp>=0.78):(live.length>=3&&avgHp>=0.70)
 if(caps.eventChase&&(activeEvents.length||raidActive)&&eventHealthy){
  const targetZones=new Set(activeEvents.map(m=>m.region))
  if(raidActive&&avgHp>=0.60&&live.length>=3)targetZones.add(game.gmaxRaid.region)
  if(!targetZones.has(z)){
   if(modern&&game.random()<Math.min(0.85,0.28*w.moveEventChase)){if(routeToGoal(game,p,new Set([...targetZones].filter(n=>!n.warn))))return}
   if(canFly&&!neighbors.some(n=>targetZones.has(n))&&game.random()<Math.min(0.85,0.35*w.moveEventChase)){
    const dest=game.pick([...targetZones].filter(r=>!r.closed&&r!==z))
    if(dest&&game.fieldSkill(p,flyMon.uid,'fly',dest.id))return
   }
   if(!modern&&neighbors.length){
    const step=aiSafeBfsStep(game,z,targetZones)
    if(step&&!step.closed&&game.random()<Math.min(0.85,0.28*w.moveEventChase)){
     if(game.action(p,'move',step)){aiStatBump(p,'move');return}
    }
   }
  }
 }

 if(modern&&caps.smartMove&&avgHp<0.55&&totalMeds<1&&!healZones.has(z.id)&&game.random()<0.6){if(routeToGoal(game,p,new Set(game.zones.filter(n=>healZones.has(n.id)&&!n.closed&&!n.warn))))return}
 if(canFly&&caps.smartMove&&avgHp<0.55&&totalMeds<1&&!healZones.has(z.id)){
  const dest=aiPick(game,p,flyPool.filter(n=>healZones.has(n.id)&&!n.warn),n=>(n.id==='hospital'?6:4)-game.noises.filter(a=>a.region===n&&(a.recipients?.[p.i]||0)>game.time).length*w.moveNoiseAvoid)
  if(dest&&game.random()<0.6&&game.fieldSkill(p,flyMon.uid,'fly',dest.id))return
 }

 if(caps.smartMove&&neighbors.length){
  const ph=game.stage||1
  if(p._lastAiPhase==null)p._lastAiPhase=ph
  const curDepleted=(p.depletedRegions?.[z.id]===ph)&&!publicSpecial(game,z)
  const phaseChanged=p._lastAiPhase!==ph
  if(phaseChanged)p._lastAiPhase=ph
  const phaseMoveBonus=curDepleted?0.55:(phaseChanged?0.35:0)+(ph<=2?0.06:ph<=4?0.04:0.0)
  const moveChance=Math.min(0.95,w.moveBaseChance+(healZones.has(z.id)&&avgHp>0.82&&totalMeds>=2?0.10:0)+phaseMoveBonus)
  if(game.random()<moveChance){
   const powerRatio=live.length/4+(avgHp-0.5)
   const discoveryWeight=ph<=2?3.8:ph<=4?2.8:1.5
   const to=aiPick(game,p,neighbors,n=>{
    const safeDeg=n.neighborIds.filter(id=>!game.zone.get(id)?.closed&&!game.zone.get(id)?.warn).length
    const nNoise=game.noises.filter(a=>a.region===n&&(a.recipients?.[p.i]||0)>game.time).length
    const nKnownDepleted=(p.depletedRegions?.[n.id]===ph)
    const wildBonus=curDepleted?(nKnownDepleted?-3.5:4.5):(nKnownDepleted?-2.0:0.4)
    const discoveryBonus=p.visitedRegions&&!p.visitedRegions.has(n.id)?discoveryWeight:0
    const hasEvent=eventHealthy&&activeEvents.some(m=>m.region===n)?(ph>=5?14:12)*w.moveEventChase:0
    const hospBonus=(healZones.has(n.id)&&(avgHp<0.6||totalMeds<1))?(n.id==='hospital'?9:7):0
    const coastBonus=(n.id==='coast'&&ph<=2&&p.coins<150)?3.5:0
    const gymBonus=!p.badgeType&&live.length>=4&&avgHp>=0.78&&live[0].level>=22&&game.activeGyms?.some(g=>g.regionId===n.id&&!g.cleared&&g.lockedBy==null&&p.team.slice(0,3).some(m=>m.hp>0&&game.activeTypes(m).includes(g.type)))?(ph>=3&&ph<=4?10:8):0
    const eliteBonus=caps.mints&&live.length>=5&&avgHp>=0.80&&live[0].level>=36&&game.activeElites?.some(e=>e.regionId===n.id&&!p.defeatedElites?.has(e.eliteId))?(ph>=5?8:5):0
    const raidBonus=game.isRaidZone?.(n)&&avgHp>=0.55&&live.length>=3?12:0
    const megaBonus=game.faction?.id==='flare'&&game.megaSpot?.regionId===n.id&&game.time<game.megaSpot.until?5:0
    const outerCalm=safeDeg<=2&&nNoise===0&&!n.warn?1.4:0
    const canHunt=caps.eventChase&&eventHealthy&&(p.ai?.style==='hunter'?(ph>=2&&powerRatio>1.30):(ph>=3&&powerRatio>1.45))
    const aggro=(canHunt?0.65*nNoise*w.moveNoiseHunt:-nNoise*w.moveNoiseAvoid)
    return (n.warn?-20:0)+safeDeg*w.moveSafeCenterBias*0.35+wildBonus+discoveryBonus+hasEvent+hospBonus+coastBonus+gymBonus+eliteBonus+raidBonus+megaBonus+outerCalm+aggro
   })
   if(to&&(modern?routeToGoal(game,p,new Set([to])):game.action(p,'move',to))){if(!modern)aiStatBump(p,'move');return}
  }
 }else if(game.random()<0.13){
  const to=game.pick(neighbors.filter(n=>!n.warn))||game.pick(neighbors)
  if(to&&game.action(p,'move',to)){aiStatBump(p,'move');return}
 }

 game.action(p,live.length<2&&game.random()<0.1?'stealth':'search')
}
