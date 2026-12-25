// Preserve shared references such as a fight's participants and each player's region.
export function encodeMatch(game, seat, notices=[], sounds=[], viewSeat=null){
 const refs=new Map(),nodes=[]
 const me=game.players[seat]
 const isSpectator=!!(me?.out&&!game.done)
 let resolvedView=seat
 if(isSpectator){
  const chosen=viewSeat!=null?game.players[viewSeat]:null
  resolvedView=(chosen&&!chosen.out&&chosen.team?.some(m=>m.hp>0))?viewSeat:(game.alive[0]?.i??seat)
 }
 const view=game.players[resolvedView]||me
 const viewMons=new Set([...(me?.team||[]),...(view?.team||[]),me?.regionEvent?.captured,view?.regionEvent?.captured].filter(Boolean))
 const spectating=!!(me?.out||game.done)
 const inFinal=game.round>0
 const isOpponent=value=>game.players.includes(value)&&value.i!==seat&&value.i!==resolvedView
 const isPokemon=value=>value&&typeof value==='object'&&'uid' in value&&'spec' in value&&'stat' in value
 const inFightWith=opp=>!!(view?.fight&&view.fight.players.includes(opp))
 const canSeeRegion=opp=>spectating||inFinal||inFightWith(opp)
 const visibleTeam=opp=>{
  if(game.done)return opp.team
  if(inFinal)return opp.team[0]?.hp>0?[opp.team[0]]:[]
  if(inFightWith(opp)){const active=game.activeMon(opp);return active?[active]:[]}
  if(spectating){const lead=opp.team.find(m=>m.hp>0);return lead?[lead]:[]}
  return opp.team.some(m=>m.hp>0)?[{hp:1,max:1}]:[]
 }
 const oppPrivate=new Set(['bag','choice','coins','busy','next','pending','hidden','think','fight','log','message','sounds','traces','visitedRegions','depletedRegions','_lastAiPhase','evolution','capturePolicy','regionEvent','eventCd','donutBuff','scentBuff','specialHidden','maxStaminaBonus','pendingEgg','cynthiaProphecy','defeatedElites','history','stats','stamina2','restMode','restEpoch','presentationUntil','fieldEntryKey','pickupHistory','sharedSkillCooldowns','healingWishUsed','buriedUntil','buriedRestMode','pendingWish','lure','deferredStamina','restFieldKey','restFieldTicks','restFraction'])
 const oppDoneVisible=new Set(['coins','stats'])
 const mePrivate=new Set(['traces','depletedRegions','_lastAiPhase','log','message','sounds','history'])
 const monHidden=new Set(['nature','held','stat','xp','ev','faintedAt','sun','healAt','lock','baseSpec','formBaseSpec','abilityId','abilitySlot','fieldSkillId','fieldCooldowns','berryRegeneration','harvestedBerry','fieldEncountered','illusionSpec'])
 function pack(value){
  if(!value||typeof value!=='object')return value
  if(refs.has(value))return {ref:refs.get(value)}
  const ref=nodes.length
  refs.set(value,ref)
  nodes.push(null)
  if(Array.isArray(value))nodes[ref]=['array',value.map(pack)]
  else if(value instanceof Set)nodes[ref]=['set',[...value].map(pack)]
  else {
   const opponent=isOpponent(value)
   const hideRegion=opponent&&!canSeeRegion(value)
   const self=value===me||value===view
   const foreignMon=isPokemon(value)&&!viewMons.has(value)
   const entries=Object.entries(value).filter(([key])=>{
    if(key==='encounters'||key==='traces'||key==='sourceUid'||key==='pickupHistory'||key==='fieldEntryKey'||key==='illusionSpec'||key==='illusionSeen'||key==='suppressedUids'||key==='eligibleFieldBattleUids')return false
    if(opponent&&(!game.done||!oppDoneVisible.has(key))&&(oppPrivate.has(key)||hideRegion&&key==='region'))return false
    if(self&&mePrivate.has(key))return false
    if(foreignMon&&monHidden.has(key))return false
    return true
   })
   const specKeys=new Set(['spec','baseSpec','species','nearSpec','farSpec','fromSpec','foeSpec'])
   nodes[ref]=['object',Object.fromEntries(entries.map(([key,val])=>[key,specKeys.has(key)?(val?{species:val.id,formBase:value.formBaseSpec?.id||null}:null):opponent&&key==='team'?pack(visibleTeam(value)):key==='enteredUids'?pack({[resolvedView]:val[resolvedView]}):pack(val)]))]
  }
  return {ref}
 }
 const fields=['matchId','time','zones','safe','round','stage','warning','deadline','finalOpens','finalPending','finalPower','finalBattle','done','winner','players','faction','megaSpot','gmaxRaid','hallOfFame','championDone','championInfo','activeGyms','activeElites','villainDefeats','ruinsMural']
 const state=Object.fromEntries(fields.map(key=>[key,game[key]]))
 state.villains=(game.villains||[]).map(v=>({id:v.id,nameKo:v.nameKo,rank:v.rank,avatar:v.avatar,regionId:v.region?.id}))
 state.me=me
 state.battleLeave=view?.fight?{sequence:view.fight.sequence,switch:game.canLeave(game.activeMon(view),view),flee:game.canLeave(game.activeMon(view),view,'flee'),switchReason:game.battleLeaveReason(view),fleeReason:game.battleLeaveReason(view,'flee')}:game.round?{round:game.round,switch:game.canLeave(view.team[0],view),flee:false,switchReason:game.battleLeaveReason(view),fleeReason:game.battleLeaveReason(view,'flee')}:null
 state.protocol='field-v2'
 state.watchedSeat=isSpectator?resolvedView:null
 if(isSpectator){
  state.spectatorRoster=game.players.map((pl,idx)=>({
   i:idx,
   regionId:pl.region?.id??null,
   aliveMons:(pl.team||[]).filter(m=>m?.hp>0).length,
   totalMons:(pl.team||[]).length,
   fighting:!!pl.fight,
   inRaid:!!(pl.region&&game.isRaidZone?.(pl.region)),
   badgeType:pl.badgeType??null
  }))
 }
 state.log=view?.log??game.log
 if(game.done)state.history=me?.history||game.history||[]
 state.message=view?.message??null
 state.sounds=sounds
 state.traceCount=view?.traces?.size??0
 state.noises=view?.region?game.noises.filter(n=>(n.recipients?.[view.i]||0)>game.time).map(n=>({region:n.region,until:n.recipients[view.i]})):[]
 state.wild=game.wild.filter(m=>m.event).map(m=>({event:true,region:m.region,hp:m.hp,expiry:m.expiry}))
 const root=pack({...state,scenes:notices.filter(c=>(c.kind!=='heal'||!c.itemName)&&c.kind!=='callout'||!c.audience||c.audience.includes(resolvedView))})
 return {root,nodes}
}
export function decodeMatch(game,{root,nodes}){
 const values=nodes.map(([kind])=>kind==='array'?[]:kind==='set'?new Set():{})
 const unpack=value=>value&&typeof value==='object'?
  value.species?(game.d.pokemonById.get(value.species)||game.d.megasById?.get(value.species)||game.d.gmaxById?.get(value.species)||(value.formBase&&game.formSpec?game.formSpec(game.d.pokemonById.get(value.formBase),value.species):null)):values[value.ref]:value
 nodes.forEach(([kind,data],i)=>{
  if(kind==='array')values[i].push(...data.map(unpack))
  else if(kind==='set')for(const item of data)values[i].add(unpack(item))
  if(kind==='object')for(const [key,value] of Object.entries(data))values[i][key]=unpack(value)
 })
 Object.assign(game,unpack(root))
 game.me.battleLeave=game.battleLeave
 game.me.traces??=new Set()
 game.me.visitedRegions=game.me.visitedRegions instanceof Set?game.me.visitedRegions:new Set(Array.isArray(game.me.visitedRegions)?game.me.visitedRegions:[])
 game.me.defeatedElites=game.me.defeatedElites instanceof Set?game.me.defeatedElites:new Set(Array.isArray(game.me.defeatedElites)?game.me.defeatedElites:[])
 game.sounds??=[]
 game.history??=[]
 game.zone=new Map(game.zones.map(z=>[z.id,z]))
 return game
}

const SOLO_SPEC_KEYS=new Set(['spec','baseSpec','formBaseSpec','species','nearSpec','farSpec','fromSpec','foeSpec','illusionSpec'])
const SOLO_FIELDS=['matchId','seed','time','zones','safe','players','wild','villains','villainDefeats','events','predecidedEvents','ruinsMural','zoneRespawnAt','regionHeat','finalBattle','noises','log','history','round','stage','warning','deadline','finalOpens','finalPending','finalPendingAt','finalPower','done','winner','nextId','options','faction','megaSpot','nextMegaSpotAt','gmaxRaid','gmaxSpawnsDone','activeGyms','gymsSpawned','activeElites','elitesSpawned','ubSpawned','hallOfFame','championDone','championActive','championInfo','teraSpawnChance','difficultyKey','isTutorial','localCapturePresentation','captureAttemptSerial','watchedSeats']

export function encodeSoloSave(game){
 const refs=new Map(),nodes=[]
 const natureSet=new Set(game.d?.natures||[])
 const factionMap=game.d?.factionsById
 function resolveSpec(val,parent){
  if(!val||typeof val!=='object'||!val.id)return null
  return {__specId:val.id,__formBase:parent?.formBaseSpec?.id||null}
 }
 function pack(value){
  if(value===undefined)return undefined
  if(!value||typeof value!=='object')return value
  if(natureSet.has(value))return {__natureIdx:game.d.natures.indexOf(value)}
  if(factionMap&&value===game.faction&&value.id)return {__factionId:value.id}
  if(refs.has(value))return {__ref:refs.get(value)}
  const ref=nodes.length
  refs.set(value,ref)
  nodes.push(null)
  if(Array.isArray(value))nodes[ref]=['array',value.map(v=>v===undefined?{__undef:1}:pack(v))]
  else if(value instanceof Set)nodes[ref]=['set',[...value].map(pack)]
  else if(value instanceof Map)nodes[ref]=['map',[...value].map(([k,v])=>[pack(k),pack(v)])]
  else {
   const out={}
   for(const [k,v] of Object.entries(value)){
    if(v===undefined)continue
    if(SOLO_SPEC_KEYS.has(k)){out[k]=resolveSpec(v,value);continue}
    out[k]=pack(v)
   }
   nodes[ref]=['object',out]
  }
  return {__ref:ref}
 }
 const state={}
 for(const k of SOLO_FIELDS)if(game[k]!==undefined)state[k]=game[k]
 state.me=game.me??game.players[0]??null
 return {version:1,root:pack(state),nodes}
}

export function decodeSoloSave(game,{root,nodes}){
 const values=nodes.map(([kind])=>kind==='array'?[]:kind==='set'?new Set():kind==='map'?new Map():{})
 const lookupSpec=(id,formBase)=>{
  const d=game.d
  return d.pokemonById.get(id)||d.megasById?.get(id)||d.gmaxById?.get(id)||(formBase&&game.formSpec?game.formSpec(d.pokemonById.get(formBase),id):null)
 }
 const unpack=value=>{
  if(!value||typeof value!=='object')return value
  if(value.__undef)return undefined
  if(value.__specId)return lookupSpec(value.__specId,value.__formBase)
  if(value.__natureIdx!=null)return game.d.natures[value.__natureIdx]??null
  if(value.__factionId!=null)return game.d.factionsById?.get(value.__factionId)??(game.d.phase4?.factions||[]).find(f=>f.id===value.__factionId)??null
  if(value.__ref!=null)return values[value.__ref]
  return value
 }
 nodes.forEach(([kind,data],i)=>{
  if(kind==='array')for(const item of data)values[i].push(unpack(item))
  else if(kind==='set')for(const item of data)values[i].add(unpack(item))
  else if(kind==='map')for(const [k,v] of data)values[i].set(unpack(k),unpack(v))
  else if(kind==='object')for(const [k,v] of Object.entries(data))values[i][k]=unpack(v)
 })
 Object.assign(game,unpack(root))
 game.zone=new Map(game.zones.map(z=>[z.id,z]))
 game.scenes=[]
 game.sounds=[]
 game.watchedSeats=new Set(game.watchedSeats||[])
 game.gmaxSpawnsDone=new Set(game.gmaxSpawnsDone||[])
 game.history??=[]
 for(const pl of game.players||[]){
  pl.traces=new Set(pl.traces||[])
  pl.visitedRegions=new Set(pl.visitedRegions||(pl.region?[pl.region.id]:[]))
  pl.depletedRegions=pl.depletedRegions&&typeof pl.depletedRegions==='object'?pl.depletedRegions:{}
  pl.defeatedElites=new Set(pl.defeatedElites||[])
 }
 return game
}
