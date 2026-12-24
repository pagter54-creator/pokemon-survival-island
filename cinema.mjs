import {movePool,moves,signatureMoves} from './moves.mjs?v=110'
import {trail} from './rogue.mjs?v=110'
import {battleCueDuration} from './engine.mjs?v=110'
export const island='SurvivalIsland-v1/assets/island/'
const points=[[20,29],[36,29],[34,61],[59,85],[70,22],[57,36],[81,41],[43,18],[84,52],[69,48],[42,70],[55,78],[64,61],[74,72],[31,86],[53,52],[41,41],[20,74],[16,49],[85,65]]
export const weatherIcons={sun:['☀️','쾌청'],rain:['🌧️','비'],sand:['🌪️','모래바람'],snow:['🌨️','싸라기눈'],blizzard:['❄️','눈보라']}
export function mapPins(g,p,locked,launch){
 const skillMode=typeof launch==='string'&&launch.startsWith('skill:')
 const skillMon=skillMode?p.team.find(m=>m.uid===Number(launch.split(':')[1])):null
 const flyMode=skillMode
 const requested=skillMode?launch.split(':')[2]:''
 const flySelected=requested&&skillMon&&g.fieldSkillPlan(p,skillMon,skillMon.fieldSkillId,requested)?requested:''
 const zIdx=new Map(g.zones.map((z,idx)=>[z.id,idx]))
 const edges=[]
 g.zones.forEach((z,i)=>{
  for(const nid of(z.neighborIds||[])){
   const j=zIdx.get(nid)
   if(j==null||i>=j)continue
   const nz=g.zones[j],[x1,y1]=points[i],[x2,y2]=points[j]
   const isShut=z.closed||nz.closed
   const isActive=(!launch||flyMode)&&p?.region&&(z===p.region||nz===p.region)&&!isShut
   edges.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="map-edge-bg ${isShut?'is-shut':''} ${isActive?'is-active':''}"/>`)
   edges.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="map-edge ${isShut?'is-shut':''} ${isActive?'is-active':''}"/>`)
  }
 })
 for(const route of g.g.field.fieldRoutes){const a=points[zIdx.get(route.from)],b=points[zIdx.get(route.to)];const target=skillMode&&(route.from===p.region.id?route.to:route.to===p.region.id?route.from:null),usable=target&&skillMon?.fieldSkillId===route.skillId&&g.fieldSkillPlan(p,skillMon,route.skillId,target);if(a&&b)edges.push('<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" class="map-field-route '+(usable?'available-route ':'')+(route.skillId==='surf'?'water':'cliff')+'"/>')}
 const coast=g.g.field.coastalRing
 for(let i=0;i<coast.length;i++){
  const a=points[zIdx.get(coast[i])],b=points[zIdx.get(coast[(i+1)%coast.length])]
  if(a&&b)edges.push('<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" class="map-field-route water"/>')
 }
 const path=skillMode&&flySelected?g.skillRoute(p,skillMon?.fieldSkillId,flySelected)?.path:null
 for(let i=1;path&&i<path.length;i++){const a=points[zIdx.get(path[i-1])],b=points[zIdx.get(path[i])];if(a&&b)edges.push('<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" class="map-field-route selected-route"/>')}
 const nodes=points.map(([x,y],i)=>{
  let z=g.zones[i],weather=weatherIcons[z.weather],n=g.noises.filter(a=>a.region===z&&a.until>g.time&&p&&(!a.recipients||a.recipients[p.i]>g.time)).length
  const special=g.wild.some(m=>m.event&&m.region===z&&m.hp&&m.expiry>g.time)
  const isRaid=!launch&&g.isRaidZone?.(z)
  const isMegaSpot=!launch&&g.faction?.id==='flare'&&g.megaSpot&&g.time<g.megaSpot.until&&g.megaSpot.regionId===z.id
  const hasVillain=!launch&&(g.villains||[]).some(v=>v.region===z||v.regionId===z.id)
  const hasElite=!launch&&(g.activeElites||[]).some(e=>e.regionId===z.id)
  const openGym=!launch&&(g.activeGyms||[]).find(ag=>!ag.cleared&&ag.regionId===z.id)
  let can=flyMode?!!g.fieldSkillPlan(p,skillMon,skillMon?.fieldSkillId,z.id):(launch||p.region.neighborIds.includes(z.id))
  const boundBlocked=!locked&&can&&(!launch||flyMode)&&p?.bound>g.time&&!p?.region.closed
  const isHere=flyMode?(z.id===flySelected):(z===p?.region||z.id===launch)
  const isCur=flyMode&&z===p?.region
  const evBadge=isRaid?['⚡','ev-raid']:openGym?[openGym.lockedBy!=null?'🔒':'🏅','ev-gym']:hasElite?['★','ev-elite']:hasVillain?['☠','ev-villain']:isMegaSpot?['✦','ev-mega']:special?['◆','ev-legend']:null
  return `<button data-a="${flyMode?'field-target':launch?'landing':'move'}:${flyMode?z.id:i}" style="left:${x}%;top:${y}%" class="town-node ${special?'special-pin ':''}${isRaid?'raid-pin ':''}${openGym?'gym-pin ':''}${isHere?'here ':''}${isCur?'cur-zone ':''}${z.closed?'shut':z.warn?'danger':can?'road':''}" ${locked||!can?'disabled':boundBlocked?'aria-disabled="true"':''}><span class="node-name">${z.closed?'× ':''}${z.nameKo}</span>${evBadge?`<span class="node-sub ${evBadge[1]}">${evBadge[0]}</span>`:''}${weather&&(!launch||flyMode)?'<span class="weather-pin" title="'+weather[1]+'">'+weather[0]+'</span>':''}${g.gas(z)?'<em title="화학변화가스">가스 '+Math.ceil((z.fieldEffects['neutralizing-gas'].endsAt-g.time)/1000)+'초</em>':''}${n?'<em>♪'+n+'</em>':''}</button>`
 }).join('')
 return `<svg class="map-edges" viewBox="0 0 100 100" preserveAspectRatio="none">${edges.join('')}</svg>${nodes}`
}
const palette={
 normal:['fff2ca','몸통박치기','소닉붐','impact'],fighting:['ff874e','연속펀치','파동탄','star'],flying:['c6f8ff','날개치기','에어슬래시','wind'],poison:['cf7bff','독찌르기','오물폭탄','bubble'],ground:['f2ad58','지진','대지의힘','rock'],rock:['d3b484','돌떨구기','원시의힘','rock'],bug:['c0eb40','시저크로스','벌레의야단법석','cross'],ghost:['9c7fff','섀도펀치','섀도볼','orb'],steel:['cde0e2','아이언헤드','러스터캐논','cross'],fire:['ff5a24','불꽃펀치','화염방사','fire'],water:['55cdff','아쿠아테일','물대포','bubble'],grass:['73ed60','잎날가르기','에너지볼','leaf'],electric:['ffec28','번개펀치','10만볼트','bolt'],psychic:['ff72bc','사이코커터','사이코키네시스','ring'],ice:['a5ffff','냉동펀치','냉동빔','ice'],dragon:['9078ff','드래곤클로','용의파동','wind'],dark:['977e9e','깨물어부수기','악의파동','orb'],fairy:['ffafd6','치근거리기','문포스','star']
}
const terrain=['grass','grass','water','sand','ash','rock','sand','snow','tile','tile','rock','wood','tile','grass','rock','tile','rock','water','tile','wood']
export function stepFile(z,i){return "SE/"+terrain[z]+(i%3)+'.m4a'}
export function rear(id,moving=false){
 return '<div class="rear">'+(moving?[1,0,2,0]:[0]).map((j,i)=>`<img src="${island+id+j}.png" style="animation-delay:-${i*.13}s">`).join('')+'</div>'
}
const ST_TINT_ORDER=['burn','poison','paralysis','freeze','sleep','drowsy','confusion','trap']
const monTypes=m=>m?.teraType?[m.teraType]:(m?.spec?.types||['normal'])
export function hudName(s,stripMega=false){
 let n=String(s?.nameKo||s?.displayNameKo||'').replace(/\s*\([^)]*\)/g,'').trim()
 if(stripMega&&n.startsWith('메가')&&n.length>2)n=n.slice(2).trim()
 return n
}
export function statusTintClass(m){
 const st=ST_TINT_ORDER.find(k=>m?.status?.[k])
 return st?'st-'+(st==='drowsy'?'sleep':st):''
}
export function teraClass(m){return m?.teraType?'tera-mon tera-'+m.teraType:''}
export function spriteTintClass(m){return [statusTintClass(m),teraClass(m)].filter(Boolean).join(' ')}
export function backMon(m){return `<img class="backMon ${spriteTintClass(m)}" data-mon="${m.uid}" src="${m.spec.assets.backAnimated}" data-alt="${m.spec.assets.back}">`}
export function narrate(t){return `<div class="narrate">${t} <span>▼</span></div>`}
function health(m,hp,to,cls){
 return `<div class="plate ${cls}"><div class="plate-head"><span class="plate-name">${hudName(m.spec)}</span><small class="plate-lv">Lv.${m.level}</small></div><div class="hp"><div style="--before:${100*hp/m.max}%;--after:${100*to/m.max}%"></div></div></div>`
}
export function film(c,p,esc,it){
 const trainer=u=>`<img src="sprites/trainers/${u.avatar}.png">`
 const front=m=>`<img class="frontMon ${spriteTintClass(m)}" src="${m.spec.assets.frontAnimated}" data-alt="${m.spec.assets.front}">`
 if(c.kind==='statusBlock')return `<div class="status-cut st-cut-${c.status}"><div class="status-actor"><img class="status-mon st-${c.status}" src="${c.spec.assets.frontAnimated||c.spec.assets.front}" alt=""><span class="status-fx-ring"></span></div>${narrate(esc(c.text))}</div>`
 if(c.kind==='vs')return `<div class="duel"><div>${trainer(p)}${esc(p.name)}</div><div>${trainer(c.foe)}${esc(c.foe.name)}</div><strong>VS</strong></div>`
 if(c.kind==='sendout'){
  if(c.farSeat===p.i&&c.nearSeat!==p.i)c={...c,nearSpec:c.farSpec,farSpec:c.nearSpec,nearName:c.farName,farName:c.nearName}
  const nearHtml=c.nearSpec?`<img class="throw-ball" src="sprites/itemicons/poke-ball.png" alt=""><span class="ball-burst"></span>${backMon({uid:0,spec:c.nearSpec,status:{},teraType:null}).replace('class="backMon','class="backMon emerge-mon')}`:''
  const farHtml=c.farSpec?`<img class="throw-ball is-far" src="sprites/itemicons/poke-ball.png" alt=""><span class="ball-burst is-far"></span>${front({spec:c.farSpec,status:{},teraType:null}).replace('class="frontMon','class="frontMon emerge-mon')}`:''
  const callText=c.nearSpec&&c.farSpec?`${esc(c.farName||'상대')}의 ${esc(hudName(c.farSpec))} 등장! 가라 ${esc(hudName(c.nearSpec))}!`:c.nearSpec?`가라! ${esc(hudName(c.nearSpec))}!`:`${esc(hudName(c.farSpec)||'포켓몬')} 등장!`
  return `<div class="ball-sendout">${nearHtml}${farHtml}</div>${narrate(callText)}`
 }
 if(c.kind==='switch'){
  const isFar=c.seat!=null?c.seat!==p.i:c.side==='far'
  const outHtml=c.fromSpec?(isFar?front({spec:c.fromSpec,status:{},teraType:null}).replace('class="frontMon','class="frontMon recall-mon'):backMon({uid:0,spec:c.fromSpec,status:{},teraType:null}).replace('class="backMon','class="backMon recall-mon')):''
  const inHtml=isFar?front({spec:c.species,status:{},teraType:null}).replace('class="frontMon','class="frontMon emerge-mon'):backMon({uid:0,spec:c.species,status:{},teraType:null}).replace('class="backMon','class="backMon emerge-mon')
  const nearSpec=c.nearSpec||c.foeSpec
  const oppStatic=isFar&&nearSpec?backMon({uid:0,spec:nearSpec,status:{},teraType:null}):(!isFar&&c.foeSpec?front({spec:c.foeSpec,status:{},teraType:null}):'')
  const msg=c.fromSpec?`${esc(c.name)}! 돌아와 ${esc(hudName(c.fromSpec))}! 가라 ${esc(hudName(c.species))}!`:`${esc(c.name)}은(는) ${esc(hudName(c.species))}을(를) 내보냈다!`
  return `<div class="ball-switch ${isFar?'is-far':''}">${oppStatic}${outHtml}<img class="throw-ball" src="sprites/itemicons/poke-ball.png" alt=""><span class="ball-burst"></span>${inHtml}</div>${narrate(msg)}`
 }
 if(c.kind==='heal'&&c.itemName){
  const monHtml=backMon({uid:c.uid||0,spec:c.spec,status:{},teraType:null}).replace('class="backMon','class="backMon heal-target')
  const iconHtml=c.itemIcon?`<img class="use-item-icon" src="${c.itemIcon}" alt="">`:''
  const barHtml=c.max?health({spec:c.spec,level:c.level||p.team[0]?.level||1,max:c.max},c.before??c.after,c.after,'low'):''
  return `<div class="item-cut"><span class="heal-aura"></span>${monHtml}${iconHtml}${barHtml}</div>${narrate(esc(c.owner)+'은(는) '+esc(hudName(c.spec))+'에게 '+esc(c.itemName)+'을(를) 사용했다!')}`
 }
 if(c.kind==='wild')return `<div class="leap">${c.wild.sycamore?'<img class="rival sycamore-cut" src="sprites/trainers/sycamore.png">':''}${backMon(p.team[0])}${front(c.wild)}<div class="blades"></div></div>${narrate(c.wild.sycamore?'플라타느 박사의 '+hudName(c.wild.spec)+' 승부!':'앗! 야생의 '+hudName(c.wild.spec)+' 등장!')}`
 if(c.kind==='throw'&&c.soloThrow)return `<div class="solo-throw" data-result="pending">${backMon(c.thrower||p.team[0])}${front(c.wild)}<img class="solo-ball" src="${it(c.ball).icon}" alt=""><div class="solo-stars" aria-hidden="true"><span>★</span><span>★</span><span>★</span></div><div class="narrate solo-throw-msg">${esc(p.name)}은(는) ${esc(it(c.ball).nameKo)}을 던졌다! <span>▼</span></div></div>`
 if(c.kind==='throw')return `<div class="throw ${c.caught?'caught':'free'}">${backMon(c.thrower||p.team[0])}${front(c.wild)}<img class="ball" src="${it(c.ball).icon}"></div>${narrate(esc(p.name)+'은(는) '+it(c.ball).nameKo+'을 던졌다!')}`
 const {from:m,to:n,near,fromHp,before,after}=c
 const [t,u]=(c.activeTypes?.length?c.activeTypes:monTypes(m)).map(k=>palette[k]||palette.normal)
 const move=moveFor(c).name,loss=before-after
 const isPhys=c.moveClass?c.moveClass==='physical':!!m.physical
 const burstText=c.missed?'빗나감!':c.statusMove?'변화!':loss?'−'+loss+(c.isCrit?' ★':''):'무효'
 return `<div class="fightfilm ${near?'outgoing':'incoming'} ${isPhys?'physical':'special'} ${loss?'struck':'miss'}" style="--fx:#${t[0]};--edge:#${u?.[0]||t[0]}">
 ${backMon(near?m:n)}${front(near?n:m)}
 ${health(m,fromHp,fromHp,near?'low':'high')}${health(n,before,after,near?'high':'low')}
 <canvas class="move-canvas" width="640" height="360"></canvas><div class="burst"><b>${burstText}</b></div>
 ${narrate((c.attacker?esc(c.attacker)+'의 ':'야생의 ')+hudName(m.spec)+'! '+move+'!'+(c.isCrit?' 급소에 맞았다!':c.missed?' 빗나갔다!':''))}</div>`
}
export function cueDuration(c,count){
 return battleCueDuration(c,count)
}

function signatureCandidates(spec){
 const id=spec?.id
 if(!id)return []
 if(signatureMoves[id])return signatureMoves[id]
 const formAlias={'palafin-hero':'palafin-zero','terapagos-terastal':'terapagos','terapagos-stellar':'terapagos','darmanitan-zen':'darmanitan-standard','darmanitan-galar-zen':'darmanitan-galar-standard','wishiwashi-school':'wishiwashi-solo','aegislash-blade':'aegislash-shield'}
 if(formAlias[id]&&signatureMoves[formAlias[id]])return signatureMoves[formAlias[id]]
 const base=id.replace(/-(mega(-[xyz])?|gmax|primal)$/,'')
 return base!==id&&signatureMoves[base]?signatureMoves[base]:[]
}
export function moveFor(c){
 if(c?._move)return c._move
 if(c?.moveId){
  const direct=movePool[c.moveId]
  const mType=c.moveType&&c.moveType!=='typeless'?c.moveType:(c.activeTypes?.[0]||'normal')
  const isPhys=c.moveClass==='physical'
  const tier=c.basePower>=66?2:c.basePower>=53?1:0
  const bucket=moves[mType]?.[(isPhys?0:3)+tier]||moves.normal[0]
  const base=direct||movePool[bucket[(c.moveSeed??0)%bucket.length]]||Object.values(movePool)[0]
  const resolved=c.moveName?{...base,name:c.moveName}:base
  if(c&&typeof c==='object')c._move=resolved
  return resolved
 }
 const active=c.activeTypes?.length?c.activeTypes:monTypes(c.from)
 const isPhys=!!c.from?.physical
 const seed=c.moveSeed??0
 const sigs=signatureCandidates(c.from?.spec).filter(s=>s.physical===isPhys&&active.includes(s.type))
 let key
 if(sigs.length){
  key=sigs[seed%sigs.length].key
 }else{
  const tier=c.basePower>=66?2:c.basePower>=53?1:0
  const bucket=moves[active[0]]?.[(isPhys?0:3)+tier]||moves.normal[0]
  key=bucket[seed%bucket.length]
 }
 const resolved=movePool[key]||Object.values(movePool)[0]
 if(c&&typeof c==='object')c._move=resolved
 return resolved
}
const sheets=new Map()
export function animateMove(c,duration,play,playAnimSe){
 const canvas=document.querySelector('.move-canvas')
 if(!canvas?.getContext)return
 const ctx=canvas.getContext('2d')
 const move=moveFor(c)
 const active=c.activeTypes?.length?c.activeTypes:monTypes(c.from)
 const type=active[0]
 const tier=c.basePower>=66?2:c.basePower>=53?1:0
 let sheet=sheets.get(move.sheet)
 if(!sheet){
  sheet=new Image()
  sheet.src='battle anims/'+encodeURIComponent(move.sheet)
  sheets.set(move.sheet,sheet)
 }
 const cut=['steel','dark','bug','flying','grass','dragon'].includes(type)
 const cast=c.from.physical?(cut?'shing':'pb_move'):({water:'water1',ice:'shine',fairy:'sparkle',rock:'rock1',ground:'rock2',ghost:'stat_down',psychic:'shine',electric:'charge'})[type]||'beam'
 const start=performance.now()
 const totalFrames=Math.max(1,move.frames.length)
 const maxSeFrame=Math.max(0,...(move.se||[]).map(r=>r[0]||0))
 const seSpan=Math.max(totalFrames,maxSeFrame+1)
 const seCues=[]
 for(const [frameIdx,file,vol=100,pitch=100] of move.se||[]){
  if(!file)continue
  const at=Math.max(0,Math.min(.78,(frameIdx/seSpan)*.78))
  if(seCues.some(x=>x.file===file&&Math.abs(at-x.at)<.06))continue
  seCues.push({at,file,vol,pitch,fired:false})
  if(seCues.length>=6)break
 }
 const useAnimSe=typeof playAnimSe==='function'&&seCues.length>0
 const cue=Math.min(.24,((move.se?.[0]?.[0])||0)/seSpan*.78)
 let sounded=false,layer=false
 ctx.imageSmoothingEnabled=false
 if(move.hue)ctx.filter='hue-rotate('+move.hue+'deg)'
 function drawFrame(now){
  if(!canvas.isConnected)return
  const progress=(now-start)/duration
  ctx.clearRect(0,0,640,360)
  if(progress>=.9)return
  if(useAnimSe){
   for(const s of seCues){
    if(!s.fired&&progress>=s.at){
     s.fired=true
     playAnimSe(s.file,s.vol,s.pitch)
    }
   }
  }else{
   if(!sounded&&progress>=cue){
    sounded=true
    play(cast,.58,1.18-tier*.13)
   }
   if(!layer&&tier>0&&progress>=Math.min(.38,Math.max(cue+.1,((move.se?.[1]?.[0])||0)/totalFrames*.8))){
    layer=true
    play(c.from.physical?'shing':'beam',.3,.99-tier*.09)
   }
  }
  const frame=move.frames[Math.floor(progress/.9*move.frames.length)]
  const columns=sheet.naturalWidth/96
  if(sheet.complete&&columns)for(const [id,x,y,zx,zy,opacity,angle,mirror] of frame||[]){
   ctx.save()
   ctx.translate(c.near?140+x*2.7:486-x*2.7,c.near?229+y*1.65:123-y*1.65)
   ctx.rotate(angle*Math.PI/180)
   const scale=1.65+.29*tier
   ctx.scale((mirror?-1:1)*(c.near?1:-1)*scale*zx/100,scale*zy/100)
   ctx.globalAlpha=opacity/255
   ctx.drawImage(sheet,id%columns*96,Math.floor(id/columns)*96,96,96,-48,-48,96,96)
   ctx.restore()
  }
  requestAnimationFrame(drawFrame)
 }
 requestAnimationFrame(drawFrame)
}
