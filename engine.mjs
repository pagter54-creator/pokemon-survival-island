import {resolveBotProfile,decideBot,normalizeDifficulty,aiPickMoveSlot,aiChooseNpcAction} from './ai-brain.mjs?v=150'
const HIGH_CRIT_MOVES=new Set(['karate-chop','razor-leaf','crabhammer','slash','aeroblast','cross-chop','blaze-kick','air-cutter','poison-tail','leaf-blade','night-slash','shadow-claw','psycho-cut','cross-poison','stone-edge','attack-order','spacial-rend','drill-run','snipe-shot','dire-claw','stone-axe','triple-arrows','ceaseless-edge','esper-wing','aqua-cutter','ivy-cudgel'])
const ALWAYS_CRIT_MOVES=new Set(['flower-trick','frost-breath','storm-throw','wicked-blow','surging-strikes'])
const FIXED_DAMAGE_MOVES=new Set(['seismic-toss','night-shade','sonic-boom','dragon-rage','super-fang','natures-madness','ruination','endeavor','final-gambit'])
const MULTI_HIT_2=new Set(['bonemerang','double-kick','twineedle','double-hit','dual-chop','gear-grind','dragon-darts','dual-wingbeat','twin-beam','tachyon-cutter'])
const MULTI_HIT_3=new Set(['triple-kick','triple-axel','triple-dive','surging-strikes'])
const MULTI_HIT_2_5=new Set(['arm-thrust','barrage','bone-rush','bullet-seed','comet-punch','double-slap','fury-attack','fury-swipes','icicle-spear','pin-missile','rock-blast','scale-shot','spike-cannon','tail-slap','water-shuriken'])
const UNSUPPRESSABLE_ABILITIES=new Set(['neutralizing-gas','stance-change','multitype','disguise','ice-face','schooling','shields-down','power-construct','zero-to-hero','tera-shift','zen-mode','rks-system','comatose','as-one-glastrier','as-one-spectrier'])
const UNOVERWRITABLE_ABILITIES=new Set(['stance-change','multitype','disguise','ice-face','schooling','shields-down','power-construct','zero-to-hero','tera-shift','zen-mode','battle-bond','rks-system','comatose','as-one','as-one-glastrier','as-one-spectrier','mummy'])
const HEAL_STATUS_MOVES=new Set(['recover','soft-boiled','milk-drink','slack-off','roost','synthesis','morning-sun','moonlight','shore-up','floral-healing','heal-order','life-dew','jungle-healing','lunar-blessing','rest','wish','purify','strength-sap','swallow'])
const UNTRACEABLE_ABILITIES=new Set(['trace','illusion','disguise','ice-face','stance-change','zero-to-hero','protosynthesis','quark-drive','neutralizing-gas','imposter','wonder-guard','zen-mode','shields-down','power-construct','tera-shift','multitype','rks-system','as-one-glastrier','as-one-spectrier','orichalcum-pulse','hadron-engine','battle-bond','hunger-switch','gulp-missile'])
const RECOVERABLE_HELD=new Set(['focus-sash','sitrus-berry','air-balloon','pecha-berry','rawst-berry','cheri-berry','aspear-berry','chesto-berry','persim-berry','lum-berry'])
const CHOICE_ITEMS=new Set(['choice-band','choice-specs','choice-scarf'])
const OHKO_MOVES=new Set(['guillotine','horn-drill','fissure','sheer-cold'])
const PUNCH_MOVES=new Set(['comet-punch','mega-punch','fire-punch','ice-punch','thunder-punch','mach-punch','focus-punch','sky-uppercut','shadow-punch','dynamic-punch','drain-punch','bullet-punch','hammer-arm','meteor-mash','power-up-punch','dizzy-punch','ice-hammer','plasma-fists','double-iron-bash','wicked-blow','surging-strikes','headlong-rush','jet-punch','rage-fist'])
const BITE_MOVES=new Set(['bite','crunch','fire-fang','ice-fang','thunder-fang','poison-fang','hyper-fang','psychic-fangs','fishious-rend','jaw-lock'])
const PULSE_MOVES=new Set(['water-pulse','aura-sphere','dark-pulse','dragon-pulse','heal-pulse','origin-pulse','terrain-pulse'])
const SLICE_MOVES=new Set(['cut','razor-leaf','slash','fury-cutter','aerial-ace','leaf-blade','night-slash','x-scissor','psycho-cut','cross-poison','air-slash','razor-shell','sacred-sword','solar-blade','behemoth-blade','ceaseless-edge','stone-axe','aqua-cutter','bitter-blade','kowtow-cleave','mighty-cleave','population-bomb','tachyon-cutter'])
const POWDER_MOVES=new Set(['poison-powder','stun-spore','sleep-powder','spore','cotton-spore','rage-powder','magic-powder'])
const SOUND_MOVES=new Set(['growl','roar','sing','supersonic','screech','snore','perish-song','heal-bell','uproar','hyper-voice','metal-sound','grass-whistle','howl','bug-buzz','chatter','round','echoed-voice','relic-song','snarl','noble-roar','disarming-voice','boomburst','confide','parting-shot','sparkling-aria','clanging-scales','clangorous-soul','overdrive','eerie-spell','torch-song','alluring-voice','psychic-noise'])
const WIND_MOVES=new Set(['air-cutter','bleakwind-storm','blizzard','fairy-wind','gust','heat-wave','hurricane','icy-wind','petal-blizzard','sandsear-storm','springtide-storm','tailwind','twister','whirlwind','wildbolt-storm','esper-wing','aeroblast','razor-wind','silver-wind','ominous-wind'])
const DANCE_MOVES=new Set(['swords-dance','dragon-dance','quiver-dance','feather-dance','fiery-dance','petal-dance','revelation-dance','teeter-dance','victory-dance','aqua-step','clangorous-soul','lunar-dance'])
const MOLD_BREAKER_ABILITIES=new Set(['mold-breaker','teravolt','turboblaze'])
const STAT_DROP_IMMUNE_ABILITIES=new Set(['clear-body','white-smoke','full-metal-body'])
const GROUND_HALVED_ON_GRASSY=new Set(['earthquake','bulldoze','magnitude'])
const BALL_BOMB_MOVES=new Set(['acid-spray','aura-sphere','barrage','beak-blast','bullet-seed','egg-bomb','electro-ball','energy-ball','focus-blast','gyro-ball','ice-ball','magnet-bomb','mist-ball','mud-bomb','octazooka','pollen-puff','pyro-ball','rock-blast','rock-wrecker','searing-shot','seed-bomb','shadow-ball','sludge-bomb','syrup-bomb','weather-ball','zap-cannon'])
const EXPLOSION_MOVES=new Set(['self-destruct','explosion','mind-blown','misty-explosion'])
const STAGE_STAT_LABELS={atk:'공',def:'방',spa:'특공',spd:'특방',spe:'스피드',acc:'명중',eva:'회피'}
const NPC_COOLDOWN_MS=600000
export const CANARI_QUIZZES=[
 {tier:'하',q:'피카츄는 전기 단일 타입 포켓몬이다.',a:true},
 {tier:'하',q:'썬더는 전기/비행 타입 전설의 포켓몬이다.',a:true},
 {tier:'하',q:'찌리리공의 자폭은 전기 타입 기술이다.',a:false},
 {tier:'하',q:'전기 타입 기술은 풀 타입 포켓몬에게 효과가 굉장하다.',a:false},
 {tier:'하',q:'전기 타입 기술은 드래곤 타입에게 효과가 굉장하다.',a:false},
 {tier:'하',q:'번개 기술은 비가 내리는 날씨에서 필중이 된다.',a:true},
 {tier:'하',q:'제크로무는 전기/드래곤 타입 전설의 포켓몬이다.',a:true},
 {tier:'중',q:'전룡은 메가진화하면 전기/드래곤 타입이 된다.',a:true},
 {tier:'중',q:'에몽가는 비행 타입 덕분에 땅 타입 기술을 받지 않는다.',a:true},
 {tier:'중',q:'라이츄의 알로라 리전폼은 전기/에스퍼 타입이다.',a:true},
 {tier:'중',q:'렌트라는 전기/악 타입 포켓몬이다.',a:false},
 {tier:'중',q:'랜턴은 전기/물 타입 포켓몬이다.',a:true},
 {tier:'중',q:'데덴네는 전기/페어리 타입 포켓몬이다.',a:true},
 {tier:'중',q:'축전 특성을 가진 포켓몬은 전기 타입 기술을 받으면 체력을 회복한다.',a:true},
 {tier:'상',q:'로토무는 모든 폼에서 전기/고스트 타입을 유지한다.',a:false},
 {tier:'상',q:'파치리스는 전기/페어리 타입 포켓몬이다.',a:false},
 {tier:'상',q:'전기 타입 포켓몬은 마비 상태에 걸리지 않는다.',a:true},
 {tier:'상',q:'피뢰침 특성은 전기 기술을 받으면 특수공격이 오른다.',a:true},
 {tier:'상',q:'코일은 1세대에서도 전기/강철 타입이었다.',a:false},
 {tier:'상',q:'저리더프는 부유 특성 덕분에 땅 타입 기술을 기본적으로 받지 않는다.',a:true}
]
const STATUS_MOVE_EFFECTS={
 // Self boosts
 meditate:{self:{A:1}},sharpen:{self:{A:1}},howl:{self:{A:1}},
 harden:{self:{B:1}},withdraw:{self:{B:1}},'defense-curl':{self:{B:1}},
 'swords-dance':{self:{A:2}},barrier:{self:{B:2}},'acid-armor':{self:{B:2}},'iron-defense':{self:{B:2}},
 agility:{self:{S:2}},'rock-polish':{self:{S:2}},'nasty-plot':{self:{C:2}},amnesia:{self:{D:2}},
 'cosmic-power':{self:{B:1,D:1}},'defend-order':{self:{B:1,D:1}},'bulk-up':{self:{A:1,B:1}},
 'calm-mind':{self:{C:1,D:1}},'dragon-dance':{self:{A:1,S:1}},'hone-claws':{self:{A:1,acc:1}},
 autotomize:{self:{S:2}},'quiver-dance':{self:{C:1,D:1,S:1}},'shell-smash':{self:{A:2,C:2,S:2,B:-1,D:-1}},
 'shift-gear':{self:{A:1,S:2}},growth:{self:{A:1,C:1}},'tail-glow':{self:{C:3}},
 coil:{self:{A:1,B:1,acc:1}},'work-up':{self:{A:1,C:1}},'cotton-guard':{self:{B:3}},
 geomancy:{self:{C:2,D:2,S:2}},'clangorous-soul':{self:{A:1,B:1,C:1,D:1,S:1},hpCost:.33},
 'no-retreat':{self:{A:1,B:1,C:1,D:1,S:1}},'victory-dance':{self:{A:1,B:1,S:1}},
 'take-heart':{self:{C:1,D:1},cureSelf:true},'tidy-up':{self:{A:1,S:1}},
 'belly-drum':{self:{A:6},hpCost:.5},'focus-energy':{crit:2},'laser-focus':{crit:3},
 // Opponent drops
 growl:{target:{A:-1}},'tail-whip':{target:{B:-1}},leer:{target:{B:-1}},screech:{target:{B:-2}},
 charm:{target:{A:-2}},'feather-dance':{target:{A:-2}},'fake-tears':{target:{D:-2}},'metal-sound':{target:{D:-2}},
 'string-shot':{target:{S:-2}},'cotton-spore':{target:{S:-2}},'scary-face':{target:{S:-2}},'eerie-impulse':{target:{C:-2}},
 'sand-attack':{target:{acc:-1}},smokescreen:{target:{acc:-1}},kinesis:{target:{acc:-1}},flash:{target:{acc:-1}},
 'sweet-scent':{target:{eva:-2}},tickle:{target:{A:-1,B:-1}},'noble-roar':{target:{A:-1,C:-1}},
 'play-nice':{target:{A:-1}},confide:{target:{C:-1}},'baby-doll-eyes':{target:{A:-1}},'tearful-look':{target:{A:-1,C:-1}},
 'spicy-extract':{target:{A:2,B:-2}},memento:{target:{A:-2,C:-2},selfKo:true},'parting-shot':{target:{A:-1,C:-1}},
 // Status & confusion
 sing:{status:'sleep'},'sleep-powder':{status:'sleep'},hypnosis:{status:'sleep'},'lovely-kiss':{status:'sleep'},
 spore:{status:'sleep'},'grass-whistle':{status:'sleep'},'dark-void':{status:'sleep'},yawn:{status:'drowsy'},
 toxic:{status:'poison'},'poison-powder':{status:'poison'},'poison-gas':{status:'poison'},
 'toxic-thread':{status:'poison',target:{S:-1}},
 'stun-spore':{status:'paralysis'},'thunder-wave':{status:'paralysis'},glare:{status:'paralysis'},
 'will-o-wisp':{status:'burn'},
 supersonic:{status:'confusion'},'confuse-ray':{status:'confusion'},'sweet-kiss':{status:'confusion'},
 'teeter-dance':{status:'confusion'},swagger:{status:'confusion',target:{A:2}},flatter:{status:'confusion',target:{C:1}},
 refresh:{cureSelf:true},'heal-bell':{cureSelf:true},aromatherapy:{cureSelf:true}
}
const DRAIN_MOVES=new Set(['absorb','mega-drain','giga-drain','drain-punch','leech-life','horn-leech','draining-kiss','oblivion-wing','parabolic-charge','bouncy-bubble','bitter-blade','matcha-gotcha'])
const RECOIL_FRACTION={'take-down':.25,'double-edge':.33,'brave-bird':.33,'flare-blitz':.33,'wood-hammer':.33,'wild-charge':.25,'head-smash':.5,'volt-tackle':.33,'submission':.25,'wave-crash':.33,'chloroblast':.5,'struggle':.25}
const MOVE_SECONDARY={
 'ember':{status:'burn',chance:.1},'flamethrower':{status:'burn',chance:.1},'fire-blast':{status:'burn',chance:.1},'fire-punch':{status:'burn',chance:.1},'fire-fang':{status:'burn',chance:.1},'lava-plume':{status:'burn',chance:.3},scald:{status:'burn',chance:.3},'sacred-fire':{status:'burn',chance:.5},inferno:{status:'burn',chance:1},'matcha-gotcha':{status:'burn',chance:.2},'sandsear-storm':{status:'burn',chance:.2},'infernal-parade':{status:'burn',chance:.3},
 'thunder-shock':{status:'paralysis',chance:.1},thunderbolt:{status:'paralysis',chance:.1},thunder:{status:'paralysis',chance:.3},spark:{status:'paralysis',chance:.3},discharge:{status:'paralysis',chance:.3},'body-slam':{status:'paralysis',chance:.3},nuzzle:{status:'paralysis',chance:1},'thunder-punch':{status:'paralysis',chance:.1},'thunder-fang':{status:'paralysis',chance:.1},'force-palm':{status:'paralysis',chance:.3},'wildbolt-storm':{status:'paralysis',chance:.2},'zap-cannon':{status:'paralysis',chance:1},
 'ice-beam':{status:'freeze',chance:.1},blizzard:{status:'freeze',chance:.1},'powder-snow':{status:'freeze',chance:.1},'ice-punch':{status:'freeze',chance:.1},'ice-fang':{status:'freeze',chance:.1},
 'poison-sting':{status:'poison',chance:.3},sludge:{status:'poison',chance:.3},'sludge-bomb':{status:'poison',chance:.3},'sludge-wave':{status:'poison',chance:.1},'poison-jab':{status:'poison',chance:.3},'gunk-shot':{status:'poison',chance:.3},'poison-fang':{status:'poison',chance:.5},'cross-poison':{status:'poison',chance:.1},'barb-barrage':{status:'poison',chance:.5},'malignant-chain':{status:'poison',chance:.5},'mortal-spin':{status:'poison',chance:1},
 bite:{status:'flinch',chance:.3},'headbutt':{status:'flinch',chance:.3},'air-slash':{status:'flinch',chance:.3},'iron-head':{status:'flinch',chance:.3},'rock-slide':{status:'flinch',chance:.3},'zen-headbutt':{status:'flinch',chance:.2},'dark-pulse':{status:'flinch',chance:.2},'icicle-crash':{status:'flinch',chance:.3},astonish:{status:'flinch',chance:.3},'waterfall':{status:'flinch',chance:.2},'fake-out':{status:'flinch',chance:1},'mountain-gale':{status:'flinch',chance:.3},
 'water-pulse':{status:'confusion',chance:.2},'confusion':{status:'confusion',chance:.1},'psybeam':{status:'confusion',chance:.1},'signal-beam':{status:'confusion',chance:.1},'hurricane':{status:'confusion',chance:.3},'dynamic-punch':{status:'confusion',chance:1},'axe-kick':{status:'confusion',chance:.3},
 'flame-charge':{self:{S:1},chance:1},'trailblaze':{self:{S:1},chance:1},'aqua-step':{self:{S:1},chance:1},'power-up-punch':{self:{A:1},chance:1},'charge-beam':{self:{C:1},chance:.7},'fiery-dance':{self:{C:1},chance:.5},'torch-song':{self:{C:1},chance:1},'mystical-power':{self:{C:1},chance:1},'esper-wing':{self:{S:1},chance:1},'psyshield-bash':{self:{B:1},chance:1},'metal-claw':{self:{A:1},chance:.1},'ancient-power':{self:{A:1,B:1,C:1,D:1,S:1},chance:.1},'silver-wind':{self:{A:1,B:1,C:1,D:1,S:1},chance:.1},'ominous-wind':{self:{A:1,B:1,C:1,D:1,S:1},chance:.1},
 'close-combat':{self:{B:-1,D:-1},chance:1},superpower:{self:{A:-1,B:-1},chance:1},'headlong-rush':{self:{B:-1,D:-1},chance:1},'armor-cannon':{self:{B:-1,D:-1},chance:1},'dragon-ascent':{self:{B:-1,D:-1},chance:1},overheat:{self:{C:-2},chance:1},'leaf-storm':{self:{C:-2},chance:1},'draco-meteor':{self:{C:-2},chance:1},'make-it-rain':{self:{C:-1},chance:1},'spin-out':{self:{S:-2},chance:1},
 'icy-wind':{target:{S:-1},chance:1},'mud-shot':{target:{S:-1},chance:1},'rock-tomb':{target:{S:-1},chance:1},bulldoze:{target:{S:-1},chance:1},electroweb:{target:{S:-1},chance:1},pounce:{target:{S:-1},chance:1},'struggle-bug':{target:{C:-1},chance:1},snarl:{target:{C:-1},chance:1},'chilling-water':{target:{A:-1},chance:1},'bitter-malice':{target:{A:-1},chance:1},'mystical-fire':{target:{C:-1},chance:1},'acid-spray':{target:{D:-2},chance:1},'lumina-crash':{target:{D:-2},chance:1},psychic:{target:{D:-1},chance:.1},'shadow-ball':{target:{D:-1},chance:.2},'energy-ball':{target:{D:-1},chance:.1},'flash-cannon':{target:{D:-1},chance:.1},'earth-power':{target:{D:-1},chance:.1},moonblast:{target:{C:-1},chance:.3},crunch:{target:{B:-1},chance:.2},'liquidation':{target:{B:-1},chance:.2},'play-rough':{target:{A:-1},chance:.1},'springtide-storm':{target:{A:-1},chance:.3},'bleakwind-storm':{target:{S:-1},chance:.3},'mud-slap':{target:{acc:-1},chance:1}
}
const STAGE_KEYS={A:'atk',B:'def',C:'spa',D:'spd',S:'spe',acc:'acc',eva:'eva'}
const STAGE_LABELS={A:'공격',B:'방어',C:'특공',D:'특방',S:'스피드',acc:'명중률',eva:'회피율'}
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
export function battleCueDuration(c,count){if(c.kind==='throw'&&c.soloThrow)return 1700+500*c.shakes;return ({vs:500,sendout:650,switch:750,heal:650,wild:700,throw:1500,hit:count>2?750:count===1?2000:1250,flee:900,statusBlock:1100,finalIntro:2400})[c.kind]||0}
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
export function trainerDisplayName(avatar,seatIndex){
 const profile=heroProfiles[avatar]
 return typeof profile==='string'&&profile.split('·').at(-1).trim()||'트레이너 '+(seatIndex+1)
}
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
  let s=((seed>>>0)+0x9e3779b9)|0
  s=Math.imul(s^(s>>>16),0x85ebca6b)
  s=Math.imul(s^(s>>>13),0xc2b2ae35)
  this.seed=(s^(s>>>16))>>>0
  this.time=0
  this.zones=structuredClone(data.regions)
  for(const z of this.zones){z.baseField=z.field;z.room='normal'}
  this.zone=new Map(this.zones.map(z=>[z.id,z]))
  this.safe=[...this.zones]
  this.players=[]
  this.wild=[]
  this.events=[]
  this.predecidedEvents=[]
  this.ruinsMural=null
  this.zoneRespawnAt={}
  this.regionHeat={}
  this.finalBattle=null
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
  this.localCapturePresentation=false
  this.captureAttemptSerial=0
 }
 soloStage1(){return !this.networked&&!this.isTutorial&&!this.tutorialScripted?this.g.soloStage1:null}
 maxStamina(p){return this.g.stamina.max+(p?.maxStaminaBonus||0)}
 maxStamina2(p){return this.maxStamina(p)*2}
 activeScent(p){const s=p?.scentBuff;return s&&s.endsAt>this.time?s:null}
 isSpecialHidden(p){return (p?.specialHidden||0)>this.time}
 isStaminaDrink(id){return this.d.itemsById.get(id)?.effect?.kind==='restoreStamina'}
 drinkAvailable(p,id){return !!(this.soloStage1()&&this.isStaminaDrink(id)&&p.bag[id]>0&&living(p).length&&!p.out&&!this.done&&!this.round&&!this.finalPending&&!p.fight&&!p.regionEvent&&!this.buried(p)&&!this.inPresentation(p)&&p.stamina2<this.maxStamina2(p))}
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
   const ai=resolveBotProfile(tierKey,i,this.seed,seat?.ai)
   const human=seats?!!seat:!i
   const playerAvatar=seat?.avatar||avatars[i]
   const inputName=seats?seat?.name:name
   const playerName=human?(typeof inputName==='string'&&inputName.trim()?inputName:'지우'):trainerDisplayName(playerAvatar,i)
   this.players.push({i,human,name:playerName,avatar:playerAvatar,region:z,team:[m],bag:{...this.d.rules.match.starter.items},pending:[],hidden:0,bound:0,ai,think:this.time+ai.reactionMs,caught:0,kills:0,regionEvent:null,eventCd:{},donutBuff:null,scentBuff:null,specialHidden:0,maxStaminaBonus:0,pendingEgg:null,cynthiaProphecy:null,badgeType:null,defeatedElites:new Set(),megaSpotClaimed:false,raidCd:0,outAt:null,outCause:'',rank:null,championAttempted:false,history:[],stats:{dealt:0,taken:0,pvpKo:0,wildKo:0,villainKo:0,gmaxKo:0,gmaxDmg:0,legendKo:0,gyms:0,elites:0,evolutions:0,itemsUsed:0,coinsEarned:0,coinsSpent:0,moves:0,searches:0},...(this.isTutorial&&i?{capturePolicy:{limit:2,chance:.45}}:{})})
  }
  const refAi=this.players[1]?.ai||resolveBotProfile(tierKey,1,this.seed)
  this.difficulty=this.g.bots.difficulties[tierKey]||{reactionMs:[refAi.reactionMs,refAi.reactionMs],reasonableCandidateLimit:refAi.k,explorationProbability:refAi.noise}
  this.decisionMs=refAi.reactionMs
  this.networked=!!seats;this.me=this.players[0];for(const p of this.players){p.coins=0;p.traces=new Set();p.visitedRegions=new Set(p.region?[p.region.id]:[]);p.depletedRegions={};p.closedBudget=this.g.zone.closedBudgetMs;p.log=[];p.message=null;p.sounds=[];p.stamina2=this.g.stamina.initial*2;p.restMode='none';p.restEpoch=0;p.presentationUntil=0;this.syncBadges(p)}
  for(const z of this.safe)this.weather(z)
  this.fieldEntries(this.players)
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
  let resolvedHeld=typeof held==='object'&&held? (this.random()<held.chance?held.itemId:null) : held
  if(baseSpec&&resolvedHeld==null&&spec.stoneId)resolvedHeld=spec.stoneId
  const inherentMega=!!(baseSpec&&!spec.stoneId)
  const mon={uid:this.nextId++,spec,baseSpec,megaForm:baseSpec?(spec.form||'mega'):null,inherentMega,formBaseSpec:null,mightyUntil:null,teraType:opts.teraType||null,
   level,nature,ev,stat,max:stat.H,hp:stat.H,xp:0,faintedAt:null,
   moves:opts.moves?opts.moves.map(mv=>typeof mv==='string'?{id:mv,pp:this.getMove(mv).pp??1,maxPp:this.getMove(mv).pp??1}:{...mv}):this.initMoves(spec,level),
   pendingMoveRecall:false,
   heldConsumedInBattle:false,
   battleTemp:this.freshBattleTemp(),
   gender:spec.femaleChance===null?null:this.random()<spec.femaleChance?'female':'male',
   status:{},held:resolvedHeld??null,badgeType:null}
  this.assignFieldIdentity(mon)
  this.applyMegaState(null,mon,true)
  this.syncHpForms(mon)
  return mon
 }
 freshSide(){return {hazards:{stealthRock:false,spikes:0,toxicSpikes:0,stickyWeb:false},walls:{reflect:0,lightScreen:0,auroraVeil:0},tailwind:0,safeguard:0,mist:0,luckyChant:0}}
 freshRevealed(){return {moves:{},abilities:{},held:{}}}
 revealMove(battle,mon,moveId){
  if(!battle||!mon?.uid||!moveId||moveId==='struggle')return
  battle.revealed??=this.freshRevealed()
  const list=(battle.revealed.moves[mon.uid]??=[])
  if(!list.includes(moveId))list.push(moveId)
 }
 revealAbility(battle,mon,abilityId){
  if(!battle||!mon?.uid||!abilityId)return
  battle.revealed??=this.freshRevealed()
  battle.revealed.abilities[mon.uid]=abilityId
 }
 revealHeld(battle,mon,itemId){
  if(!battle||!mon?.uid||!itemId)return
  battle.revealed??=this.freshRevealed()
  battle.revealed.held[mon.uid]=itemId
 }
 npcAiTier(lg){
  if(!lg)return 'base'
  if(lg.role==='champion')return 'champion'
  if(lg.role==='elite')return 'elite4'
  if(lg.role==='villain')return lg.rank==='boss'?'elite4':lg.rank==='admin'?'hard':'base'
  if(lg.role==='gym'||lg.role==='npcBattle')return 'hard'
  return 'base'
 }
 freshBattleTemp(){return {stages:{atk:0,def:0,spa:0,spd:0,spe:0,acc:0,eva:0},critStage:0,kingsShield:false,protectStreak:0,abilityOverride:null,choiceLockedMoveId:null,lastUsedMoveId:null,tauntTurns:0,disabledMoveId:null,disableTurns:0,encoreMoveId:null,encoreTurns:0,torment:false,embargoTurns:0,healBlockTurns:0,perishCount:null,destinyBond:false,flashFire:false,unburden:false,proteanUsed:false,typeOverride:null,charged:false,infatuatedBy:null,heldOverride:undefined,cudChewBerry:null,cudChewPending:0,switchedInThisTurn:false,truantLoaf:false,slowStartTurns:0,gulpForm:null,hangryMode:false,transformed:null}}
 resetBattleTemp(m){if(m)m.battleTemp=this.freshBattleTemp()}
 effectiveHeld(m){
  if(!m||m.heldConsumedInBattle||(m.battleTemp?.embargoTurns||0)>0||this.combatAbility(m)==='klutz')return null
  if(m.battleTemp&&m.battleTemp.heldOverride!==undefined)return m.battleTemp.heldOverride||null
  return m.held
 }
 isUnstealableHeld(itemId){
  if(!itemId)return true
  const meta=this.d.itemsById.get(itemId)
  if(meta?.kind==='megaStone'||meta?.effect?.kind==='megaStone')return true
  return !!(this.d.megas?.some(mg=>mg.stoneId===itemId))
 }
 stealHeldInBattle(thief,victim,abId,{battle,thiefOwner=null,victimOwner=null,visible=false,aud=null,noteAud=null}={}){
  const itemId=this.effectiveHeld(victim)
  if(!itemId||this.effectiveHeld(thief)||this.isUnstealableHeld(itemId))return false
  if(this.combatAbility(victim,thief)==='sticky-hold'){
   this.revealAbility(battle,victim,'sticky-hold')
   if(visible){
    this.emitCallout({mon:victim,owner:victimOwner,label:'점착',category:'ability',scope:'battle',audience:aud})
    this.note(victim.spec.nameKo+'의 점착으로 도구를 빼앗기지 않았다!',null,noteAud)
   }
   return false
  }
  victim.battleTemp??=this.freshBattleTemp()
  thief.battleTemp??=this.freshBattleTemp()
  victim.battleTemp.heldOverride=false
  victim.battleTemp.unburden=true
  thief.battleTemp.heldOverride=itemId
  this.revealAbility(battle,thief,abId)
  this.revealHeld(battle,thief,itemId)
  if(visible){
   this.emitCallout({mon:thief,owner:thiefOwner,label:this.abilityLabel(abId),category:'ability',scope:'battle',audience:aud})
   this.note(thief.spec.nameKo+'은(는) '+this.abilityLabel(abId)+'으로 '+victim.spec.nameKo+'의 '+(this.d.itemsById.get(itemId)?.nameKo||itemId)+'을(를) 빼앗았다!',null,noteAud)
  }
  return true
 }
 consumeHeldInCombat(m,inCombat=true){
  const cur=this.effectiveHeld(m)
  if(!cur)return
  if(inCombat){
   const b=this.round?this.finalBattle:this.players.find(u=>u.fight&&(u.fight.wild===m||u.team.includes(m)||u.fight.league?.team?.includes(m)))?.fight
   if(b)this.revealHeld(b,m,cur)
   m.battleTemp??=this.freshBattleTemp()
   m.battleTemp.unburden=true
  }
  if(m.battleTemp?.heldOverride&&typeof m.battleTemp.heldOverride==='string'){
   m.battleTemp.heldOverride=false
   return
  }
  if(inCombat&&RECOVERABLE_HELD.has(m.held))m.heldConsumedInBattle=true
  else m.held=null
 }
 highestCombatStat(m){
  const keys=['A','B','C','D','S']
  let best='A',bestVal=-1
  for(const k of keys){
   const v=m.stat?.[k]??0
   if(v>bestVal){bestVal=v;best=k}
  }
  return best
 }
 onSwitchOut(m,owner=null,visible=false,audience=null,battleAud=null){
  if(!m||!m.hp)return
  const ab=this.combatAbility(m)
  if(ab==='regenerator'&&m.hp<m.max){
   const heal=Math.max(1,Math.floor(m.max/3))
   m.hp=Math.min(m.max,m.hp+heal)
   this.syncHpForms(m,owner,false)
   if(visible){
    this.emitCallout({mon:m,owner,label:'재생력',category:'ability',sfx:'heal',scope:'battle',audience:battleAud})
    this.note(m.spec.nameKo+'은(는) 재생력으로 체력을 회복했다!','heal',audience)
   }
  }
  if(ab==='natural-cure'&&Object.keys(m.status||{}).length){
   m.status={}
   if(visible){
    this.emitCallout({mon:m,owner,label:'자연회복',category:'ability',sfx:'heal',scope:'battle',audience:battleAud})
    this.note(m.spec.nameKo+'은(는) 자연회복으로 상태이상을 회복했다!','heal',audience)
   }
  }
 }
 hasMoldBreaker(m){const ab=this.combatAbility(m);return !!(ab&&MOLD_BREAKER_ABILITIES.has(ab))}
 battleContext(owner){return this.round?this.finalBattle:(owner?.fight||this.players.find(u=>u.fight)?.fight||null)}
 sideKey(owner){return owner?('p:'+owner.i):'foe'}
 getSide(battle,key){
  if(!battle)return null
  battle.sides??={}
  battle.sides[key]??=this.freshSide()
  return battle.sides[key]
 }
 abilityLabel(id){return this.d.battle2AbilitiesById?.get(id)?.nameKo||this.d.fieldAbilitiesById?.get(id)?.nameKo||id||''}
 itemIcon(id){return this.d.itemsById.get(id)?.icon||null}
 emitCallout({mon,owner=null,label,category='ability',icon=null,sfx=null,scope='battle',audience=null}){
  if(!mon||!label)return
  if(scope==='battle'){
   const b=this.battleContext(owner)||this.players.find(u=>u.fight&&(u.fight.wild===mon||u.team.includes(mon)||u.fight.league?.team?.includes(mon)))?.fight||null
   if(b){
    if(category==='ability'){const ab=this.combatAbility(mon);if(ab)this.revealAbility(b,mon,ab)}
    else if(category==='item'&&mon.held)this.revealHeld(b,mon,mon.held)
   }
  }
  if(Array.isArray(audience)&&!audience.length)return
  const seat=owner&&this.players.includes(owner)?owner.i:-1
  this.scenes.push({kind:'callout',scope,category,monName:mon.spec.nameKo,label,icon:icon||null,seat,sfx:sfx||(category==='item'?'itemTrigger':category==='skill'?'fieldSkill':'ability'),audience})
 }
 battleAudienceFor(owner=null,other=null,battle=null){
  if(this.round)return this.players.map(x=>x.i)
  const b=battle||(owner?.fight||other?.fight||null)
  if(b?.players?.length)return b.players.map(x=>x.i)
  return [owner?.i,other?.i].filter(x=>x!=null)
 }
 setRegionField(z,kind,sourceUid=null,durationMs=90000,forceRefresh=false){
  if(!z||!kind||!this.d.rules.fields[kind])return false
  if(!forceRefresh&&z.field===kind&&z.fieldOverride?.endsAt>this.time)return false
  z.fieldOverride={kind,endsAt:this.time+durationMs,sourceUid}
  z.field=kind
  return true
 }
 setRegionRoom(z,kind,sourceUid=null,durationMs=90000){
  if(!z)return null
  if(kind==='trick-room'&&z.room==='trick-room'){
   z.room='normal';delete z.roomOverride
   return 'cleared'
  }
  z.room=kind
  z.roomOverride={kind,endsAt:this.time+durationMs,sourceUid}
  return 'set'
 }
 entryTerrain(m,z,id,owner=null,battleAud=null){
  if(!z||this.tutorialScripted||this.gas(z))return false
  const kind=({'electric-surge':'electric','hadron-engine':'electric','grassy-surge':'grassy','psychic-surge':'psychic','misty-surge':'misty'})[id]
  if(kind&&kind!==z.field){
   this.setRegionField(z,kind,m.uid,90000)
   const aud=battleAud??(owner&&this.observed(owner)?[owner.i]:[])
   if(aud.length)this.emitCallout({mon:m,owner,label:this.abilityLabel(id),category:'ability',scope:battleAud?'battle':'field',audience:aud})
   return true
  }
  return false
 }
 effectiveMovePriority(m,move,owner=null){
  if(!move)return 0
  let prio=move.priority||0
  const ab=this.combatAbility(m)
  if(ab==='prankster'&&move.damageClass==='status')prio+=1
  if(ab==='gale-wings'&&move.type==='flying'&&m.hp===m.max)prio+=1
  if(ab==='triage'&&((move.drainFraction||0)>0||DRAIN_MOVES.has(move.id)||HEAL_STATUS_MOVES.has(move.id)))prio+=3
  if(ab==='mycelium-might'&&move.damageClass==='status')prio-=1
  return prio
 }
 applyEntryHazards(battle,owner,m,visible=false){
  if(!battle||!m?.hp)return
  const side=this.getSide(battle,this.sideKey(owner))
  const hz=side?.hazards
  if(!hz)return
  const noteAud=this.round?null:(owner&&this.observed(owner)?[owner]:null)
  if(this.effectiveHeld(m)==='heavy-duty-boots')return
  const ab=this.combatAbility(m)
  const isGrounded=this.grounded(m)
  if(hz.stealthRock&&ab!=='magic-guard'&&m.hp>0){
   const dmg=Math.max(1,Math.floor(m.max*0.125*this.versus('rock',m)))
   this.damage(m,dmg)
   if(visible&&noteAud)this.note(m.spec.nameKo+'은(는) 뾰족한 바위에 −'+dmg+' 피해를 입었다!',null,noteAud)
  }
  if(hz.spikes>0&&isGrounded&&ab!=='magic-guard'&&m.hp>0){
   const frac=hz.spikes>=3?0.25:hz.spikes===2?1/6:0.125
   const dmg=Math.max(1,Math.floor(m.max*frac))
   this.damage(m,dmg)
   if(visible&&noteAud)this.note(m.spec.nameKo+'은(는) 압정뿌리기에 −'+dmg+' 피해를 입었다!',null,noteAud)
  }
  if(hz.toxicSpikes>0&&isGrounded&&m.hp>0){
   if(this.activeTypes(m).includes('poison')){
    hz.toxicSpikes=0
    if(visible&&noteAud)this.note(m.spec.nameKo+'이(가) 독압정을 흡수해 제거했다!',null,noteAud)
   }else if(ab!=='magic-guard'){
    this.applyStatus(m,'poison',owner?.region||this.safe[0],owner,null)
   }
  }
  if(hz.stickyWeb&&isGrounded&&m.hp>0){
   this.modifyStage(m,'S',-1,visible,noteAud,{fromFoe:true,battle,targetOwner:owner})
  }
 }
 combatAbility(m,foe=null){
  const raw=m?.battleTemp?.abilityOverride??m?.abilityId??null
  if(!raw)return null
  const foes=this.round
   ?this.alive.map(u=>u.team[0]).filter(x=>x&&x!==m&&x.hp)
   :(foe?[foe]:[])
  const gas=foes.some(x=>(x.battleTemp?.abilityOverride??x.abilityId)==='neutralizing-gas')
  if(gas&&!UNSUPPRESSABLE_ABILITIES.has(raw))return null
  return raw
 }
 restoreBattlePp(m){
  if(!m?.moves)return
  for(const s of m.moves)s.pp=s.maxPp
 }
 getMove(id){
  return this.d.battle2MovesById?.get(id)||this.d.battle2MovesById?.get('struggle')||{id:'struggle',nameKo:'발버둥',type:'typeless',damageClass:'physical',damageClassId:2,power:50,powerMode:'struggle',accuracy:null,accuracyMode:'always-hit-or-self',pp:null,priority:0,targetId:8,rules:{fixedPower:50,bypassTimeCurve:true,ignoreTypeChart:true,stab:false,recoilMaxHpFraction:.25,unlimitedPp:true},special:true}
 }
 initMoves(spec,level){
  const lsMap=this.d.battle2LearnsetsByFormId
  if(!lsMap||!spec)return []
  const rawId=spec.baseId||spec.id
  const formId=lsMap.has(rawId)?rawId:(rawId?.replace(/-gmax$/,'')||rawId)
  const entry=lsMap.get(formId)
  if(!entry?.levelUp?.length)return []
  const eligible=entry.levelUp.filter(([,lv])=>lv<=level)
  return eligible.slice(-2).map(([id])=>{
   const mv=this.getMove(id)
   const pp=mv.pp??10
   return {id,pp,maxPp:pp}
  })
 }
 buildNpcTeam(team,sets,lv){
  return team.map((s,idx)=>{
   const set=sets?.[idx]
   const opts={held:set?.held??null}
   if(set?.moves?.length)opts.moves=set.moves
   return this.create(s,lv,opts)
  })
 }
 ensureDamagingMove(mon){
  if(!mon?.moves?.length)return mon
  if(mon.moves.some(m=>this.getMove(m.id)?.damageClass!=='status'))return mon
  const lsMap=this.d.battle2LearnsetsByFormId
  const rawId=mon.spec?.baseId||mon.spec?.id
  const formId=lsMap?.has(rawId)?rawId:(rawId?.replace(/-gmax$/,'')||rawId)
  const entry=lsMap?.get(formId)
  if(!entry)return mon
  const eligible=entry.levelUp.filter(([,lv])=>lv<=mon.level).map(([id])=>id)
  const pool=eligible.length?eligible:entry.teachable
  const score=id=>{
   const mv=this.getMove(id)
   if(!mv||mv.damageClass==='status')return -1
   const stab=mon.spec?.types?.includes(mv.type)?1.5:1
   const pwr=mv.power??40
   return pwr*stab
  }
  let bestId=null,bestScore=-1
  for(const id of pool){
   const sc=score(id)
   if(sc>bestScore){bestScore=sc;bestId=id}
  }
  if(!bestId&&entry.teachable?.length){
   for(const id of entry.teachable){
    const sc=score(id)
    if(sc>bestScore){bestScore=sc;bestId=id}
   }
  }
  if(bestId){
   const mv=this.getMove(bestId)
   const pp=mv.pp??10
   mon.moves[0]={id:bestId,pp,maxPp:pp}
  }
  return mon
 }
 usableMoveSlots(m){
  const out=[]
  const moveList=m?.battleTemp?.transformed?.moves||m?.moves
  if(!moveList?.length)return out
  const held=this.effectiveHeld(m)
  const bt=m.battleTemp||{}
  const choiceLocked=CHOICE_ITEMS.has(held)||this.combatAbility(m)==='gorilla-tactics'
  for(let i=0;i<moveList.length;i++){
   if((moveList[i]?.pp||0)<=0)continue
   const mv=this.getMove(moveList[i].id)
   if(choiceLocked&&bt.choiceLockedMoveId&&mv.id!==bt.choiceLockedMoveId)continue
   if((held==='assault-vest'||(bt.tauntTurns||0)>0)&&mv.damageClass==='status')continue
   if(bt.disabledMoveId&&(bt.disableTurns||0)>0&&mv.id===bt.disabledMoveId)continue
   if((bt.encoreTurns||0)>0&&bt.encoreMoveId&&mv.id!==bt.encoreMoveId)continue
   if(bt.torment&&bt.lastUsedMoveId&&mv.id===bt.lastUsedMoveId)continue
   out.push(i)
  }
  return out
 }
 resolveAttackMove(m,slot){
  const struggle=this.getMove('struggle')
  const moveList=m?.battleTemp?.transformed?.moves||m?.moves
  if(slot==='struggle')return {slot:'struggle',slotObj:null,move:struggle}
  const usable=this.usableMoveSlots(m)
  if(typeof slot==='number'&&usable.includes(slot)&&moveList?.[slot]){
   return {slot,slotObj:moveList[slot],move:this.getMove(moveList[slot].id)}
  }
  if(!usable.length)return {slot:'struggle',slotObj:null,move:struggle}
  const atkIdx=usable.find(i=>this.getMove(moveList[i].id).damageClass!=='status')
  const chosen=atkIdx!==undefined?atkIdx:usable[0]
  return {slot:chosen,slotObj:moveList[chosen],move:this.getMove(moveList[chosen].id)}
 }
 stageMult(s){
  const n=clamp(Math.trunc(s||0),-6,6)
  return n>=0?(2+n)/2:2/(2-n)
 }
 accStageMult(diff){
  const n=clamp(Math.trunc(diff||0),-6,6)
  return n>=0?(3+n)/3:3/(3-n)
 }
 effectiveStat(m,key,{ignorePos=false,ignoreNeg=false}={}){
  const base=this.stat(m,key)
  const sk=STAGE_KEYS[key]
  let st=sk?(m.battleTemp?.stages?.[sk]||0):0
  if(ignorePos&&st>0)st=0
  if(ignoreNeg&&st<0)st=0
  return Math.max(1,Math.floor(base*this.stageMult(st)))
 }
 faintedAllyCount(m,owner=null,battle=null){
  const team=(owner&&this.players.includes(owner))?owner.team:(battle?.league?.team?.includes(m)?battle.league.team:this.players.find(p=>p.team.includes(m))?.team||[])
  return Math.min(5,team.filter(x=>x&&x!==m&&!x.hp).length)
 }
 activeBattleFoes(m,battle=null){
  if(this.round)return this.alive.map(p=>({owner:p,m:p.team[0]})).filter(x=>x.m&&x.m!==m&&x.m.hp>0)
  const f=battle||this.players.find(p=>p.fight&&(p.team.includes(m)||p.fight.wild===m||p.fight.league?.team?.includes(m)||p.fight.villain?.team?.includes(m)))?.fight||null
  if(!f)return []
  const actors=f.players.map(u=>({owner:u,m:this.activeMon(u)}))
  if(f.wild)actors.push({owner:null,m:f.wild})
  if(f.league?.team?.[0])actors.push({owner:f.league,m:f.league.team[0]})
  if(f.villain?.team?.[0])actors.push({owner:f.villain,m:f.villain.team[0]})
  const selfActor=actors.find(x=>x.m===m)
  return actors.filter(x=>x.m&&x.m!==m&&x.m.hp>0&&(!selfActor||x.owner!==selfActor.owner))
 }
 modifyStage(m,key,delta,visible=false,audience=null,opts={}){
  const sk=STAGE_KEYS[key]
  if(!m||!sk||!delta)return 0
  const ab=this.combatAbility(m,opts.attacker)
  const bypass=this.hasMoldBreaker(opts.attacker)||!!opts.bypassAb
  const callAud=opts.battleAud||(Array.isArray(audience)?audience.map(u=>typeof u==='number'?u:u?.i).filter(x=>x!=null):null)
  if(ab==='contrary'&&!(opts.fromFoe&&bypass)&&!opts.contraryDone){
   if(visible)this.emitCallout({mon:m,owner:opts.targetOwner||null,label:'심술꾸러기',category:'ability',scope:'battle',audience:callAud})
   return this.modifyStage(m,key,-delta,visible,audience,{...opts,contraryDone:true})
  }
  if(ab==='simple'&&!(opts.fromFoe&&bypass)&&!opts.simpleDone){
   delta*=2
   opts={...opts,simpleDone:true}
  }
  if(delta<0&&opts.fromFoe){
   if(!bypass&&opts.intimidate&&key==='A'&&ab==='guard-dog'){
    if(visible){
     this.emitCallout({mon:m,owner:opts.targetOwner||null,label:'파수견',category:'ability',scope:'battle',audience:callAud})
     this.note(m.spec.nameKo+'의 파수견으로 공격이 오히려 올라갔다!',null,audience)
    }
    this.modifyStage(m,'A',1,visible,audience)
    return 0
   }
   if(!bypass&&!opts.mirrored&&ab==='mirror-armor'){
    if(visible){
     this.emitCallout({mon:m,owner:opts.targetOwner||null,label:'미러아머',category:'ability',scope:'battle',audience:callAud})
     this.note(m.spec.nameKo+'의 미러아머가 능력 하락을 반사했다!',null,audience)
    }
    if(opts.attacker?.hp>0)this.modifyStage(opts.attacker,key,delta,visible,audience,{fromFoe:true,attacker:m,battle:opts.battle,battleAud:callAud,mirrored:true})
    return 0
   }
   if(!bypass&&(STAT_DROP_IMMUNE_ABILITIES.has(ab)||ab==='flower-veil')){
    if(visible){
     this.emitCallout({mon:m,owner:opts.targetOwner||null,label:this.abilityLabel(ab),category:'ability',scope:'battle',audience:callAud})
     this.note(m.spec.nameKo+'의 특성으로 능력이 떨어지지 않았다!',null,audience)
    }
    return 0
   }
   if(!bypass&&key==='acc'&&(ab==='keen-eye'||ab==='minds-eye')){
    if(visible){
     this.emitCallout({mon:m,owner:opts.targetOwner||null,label:this.abilityLabel(ab),category:'ability',scope:'battle',audience:callAud})
     this.note(m.spec.nameKo+'의 특성으로 명중률이 떨어지지 않았다!',null,audience)
    }
    return 0
   }
   if(!bypass&&key==='B'&&ab==='big-pecks'){
    if(visible){
     this.emitCallout({mon:m,owner:opts.targetOwner||null,label:'부풀린가슴',category:'ability',scope:'battle',audience:callAud})
     this.note(m.spec.nameKo+'의 부풀린가슴으로 방어가 떨어지지 않았다!',null,audience)
    }
    return 0
   }
   if(!bypass&&key==='A'&&(ab==='hyper-cutter'||opts.intimidate&&['inner-focus','oblivious','own-tempo','scrappy'].includes(ab))){
    if(visible){
     this.emitCallout({mon:m,owner:opts.targetOwner||null,label:this.abilityLabel(ab),category:'ability',scope:'battle',audience:callAud})
     this.note(m.spec.nameKo+'의 특성으로 공격이 떨어지지 않았다!',null,audience)
    }
    return 0
   }
   const tSide=opts.battle&&this.getSide(opts.battle,this.sideKey(opts.targetOwner))
   if(tSide?.mist>0&&!opts.infiltrator){
    if(visible)this.note(m.spec.nameKo+'은(는) 흰안개로 보호되어 능력이 떨어지지 않았다!',null,audience)
    return 0
   }
  }
  m.battleTemp??=this.freshBattleTemp()
  const prev=m.battleTemp.stages[sk]||0
  const next=clamp(prev+delta,-6,6)
  const actual=next-prev
  m.battleTemp.stages[sk]=next
  if(visible){
   const txt=actual===0?m.spec.nameKo+'의 '+STAGE_LABELS[key]+'은(는) 더 이상 '+(delta>0?'오르지':'떨어지지')+' 않는다!':m.spec.nameKo+'의 '+STAGE_LABELS[key]+'이(가) '+(Math.abs(actual)>=2?'크게 ':'')+(actual>0?'올라갔다!':'떨어졌다!')
   this.note(txt,actual>0?'stat_up':'stat_down',audience)
  }
  if(actual<0&&opts.fromFoe){
   if(ab==='defiant'){
    if(visible)this.emitCallout({mon:m,owner:opts.targetOwner||null,label:'오기',category:'ability',scope:'battle',audience:callAud})
    this.modifyStage(m,'A',2,visible,audience)
   }else if(ab==='competitive'){
    if(visible)this.emitCallout({mon:m,owner:opts.targetOwner||null,label:'승기',category:'ability',scope:'battle',audience:callAud})
    this.modifyStage(m,'C',2,visible,audience)
   }else if(ab==='rattled'&&opts.intimidate){
    if(visible)this.emitCallout({mon:m,owner:opts.targetOwner||null,label:'주눅',category:'ability',scope:'battle',audience:callAud})
    this.modifyStage(m,'S',1,visible,audience)
   }
  }
  if(actual>0&&!opts.opportunist){
   for(const foe of this.activeBattleFoes(m,opts.battle)){
    if(this.combatAbility(foe.m)==='opportunist'){
     if(visible)this.emitCallout({mon:foe.m,owner:foe.owner,label:'편승',category:'ability',scope:'battle',audience:callAud})
     this.modifyStage(foe.m,key,actual,visible,audience,{opportunist:true,battle:opts.battle,battleAud:callAud})
    }
   }
  }
  return actual
 }
 movePriority(m,choice,owner=null){
  if(choice?.kind!=='attack')return 0
  return this.effectiveMovePriority(m,this.resolveAttackMove(m,choice.slot).move,owner)
 }
 timePowerRatio(atTime=this.time){
  const endMs=this.g.zone.schedule.at(-1)[0]||1200000
  return 0.5+0.5*clamp(atTime/endMs,0,1)
 }
 effectiveMovePower(move,atTime=this.time){
  if(!move)return 0
  if(move.powerMode==='struggle')return 50
  if(move.powerMode==='status')return 0
  if(move.powerMode==='standard'&&move.power!=null){
   return Math.min(move.power,Math.max(50,Math.floor(move.power*this.timePowerRatio(atTime))))
  }
  return move.power||0
 }
 critStage(m,move){
  return (m.battleTemp?.critStage||0)+(this.effectiveHeld(m)==='scope-lens'?1:0)+((move?.highCrit||HIGH_CRIT_MOVES.has(move?.id))?1:0)+(this.combatAbility(m)==='super-luck'?1:0)
 }
 critChance(m,n,move,defenderOwner=null,battle=null){
  const ab=this.combatAbility(n,m)
  if((ab==='shell-armor'||ab==='battle-armor')&&!this.hasMoldBreaker(m))return 0
  const defSide=battle&&this.getSide(battle,this.sideKey(defenderOwner))
  if(defSide?.luckyChant>0)return 0
  if(this.combatAbility(m)==='merciless'&&n?.status?.poison)return 1
  if(move?.alwaysCrit||ALWAYS_CRIT_MOVES.has(move?.id))return 1
  const st=this.critStage(m,move)
  return st>=3?1:st===2?.5:st===1?1/8:1/24
 }
 moveEffectiveness(move,n){
  if(!move||move.type==='typeless'||move.damageClass==='status')return 1
  return this.versus(move.type,n)
 }
 weightFactor(mon,foe=null){
  const ab=this.combatAbility(mon,foe)
  if(foe&&this.hasMoldBreaker(foe))return 1
  if(ab==='heavy-metal')return 2
  if(ab==='light-metal')return 0.5
  return 1
 }
 computeMoveBasePower(m,n,move,owner){
  if(move.powerMode==='struggle')return 50
  if(move.powerMode==='standard'){
   const bonus=(owner?.badgeType||m.badgeType)===move.type?5:0
   return this.effectiveMovePower(move)+bonus
  }
  const id=move.id
  if(id==='flail'||id==='reversal'){
   const r=m.hp/Math.max(1,m.max)
   return r<.0417?200:r<.1042?150:r<.2083?100:r<.3542?80:r<.6875?40:20
  }
  if(id==='eruption'||id==='water-spout'||id==='dragon-energy')return Math.max(1,Math.floor(150*m.hp/Math.max(1,m.max)))
  if(id==='wring-out'||id==='crush-grip'||id==='hard-press')return Math.max(1,Math.floor(120*n.hp/Math.max(1,n.max)))
  if(id==='gyro-ball'){const ms=Math.max(1,this.effectiveStat(m,'S')),ns=Math.max(1,this.effectiveStat(n,'S'));return Math.min(150,Math.floor(25*ns/ms)+1)}
  if(id==='electro-ball'){const r=this.effectiveStat(m,'S')/Math.max(1,this.effectiveStat(n,'S'));return r>=4?150:r>=3?120:r>=2?80:r>=1?60:40}
  if(id==='low-kick'||id==='grass-knot'){
   const wf=this.weightFactor(n,m)
   return wf>=2?120:wf<=0.5?40:80
  }
  if(id==='heavy-slam'||id==='heat-crash'){
   const r=this.weightFactor(m,null)/this.weightFactor(n,m)
   return r>=4?120:r>=2?100:r<=0.25?40:r<=0.5?60:80
  }
  if(id==='return'||id==='frustration')return 80
  if(id==='magnitude')return 70
  if(id==='trump-card')return 60
  if(id==='punishment')return 60
  if(id==='beat-up')return 40
  if(id==='present')return 60
  if(id==='natural-gift'||id==='fling')return 60
  if(id==='spit-up')return 100
  if(id==='bide'||id==='counter'||id==='mirror-coat'||id==='metal-burst'||id==='comeuppance')return 60
  if(id==='psywave')return 60
  return move.power||60
 }
 assignFieldIdentity(m,slot=null){
  const baseId=(m.baseSpec||m.spec).id
  const b2Entry=this.d.battle2AbilityFormsById?.get(baseId)||this.d.battle2AbilityFormsById?.get(m.spec.baseId)
  const row=this.d.fieldClassificationById.get(baseId)||this.d.fieldClassificationById.get(m.spec.baseId)
  if(b2Entry?.normalPool?.length){
   let picked
   if(slot!=null){
    if(slot===3)picked=b2Entry.hidden||b2Entry.normalPool[0]
    else picked=b2Entry.normalPool.find(a=>a.slot===slot)||b2Entry.normalPool[0]
   }else{
    picked=b2Entry.normalPool.length>1?this.pick(b2Entry.normalPool):b2Entry.normalPool[0]
   }
   m.abilityId=picked?.id==='illusion'?null:(picked?.id??null)
   m.abilitySlot=picked?.slot??null
   m.fieldSkillId=row?.fieldSkillId??null
   return
  }
  const pool=row?.abilityRollPool||[]
  const ability=slot!=null?(row?.originalAbilities.find(a=>a.slot===slot)||pool[0]):pool.length>1?this.pick(pool):pool[0]
  m.abilityId=ability?.id??null;m.abilitySlot=ability?.slot??null;m.fieldSkillId=row?.fieldSkillId??null
 }
 baseLearnsetEntry(m){
  if(!m||!this.d.battle2LearnsetsByFormId)return null
  const rawId=(m.baseSpec||m.formBaseSpec||m.spec).id
  const formId=this.d.battle2LearnsetsByFormId.has(rawId)?rawId:rawId?.replace(/-gmax$/,'')
  return this.d.battle2LearnsetsByFormId.get(formId)||null
 }
 recallableMoves(m){
  const entry=this.baseLearnsetEntry(m)
  if(!entry)return []
  const known=new Set((m.moves||[]).map(s=>s.id))
  return entry.levelUp.filter(([id,lv])=>lv<=m.level&&!known.has(id)).map(([id])=>id)
 }
 teachableMoves(m){
  const entry=this.baseLearnsetEntry(m)
  if(!entry)return []
  const known=new Set((m.moves||[]).map(s=>s.id))
  return entry.teachable.filter(id=>!known.has(id))
 }
 teachMove(p,m,moveId,slotIndex=0,source='recall'){
  if(!p||!m||!p.team.includes(m)||!m.hp||p.fight||this.round)return false
  const mv=this.d.battle2MovesById?.get(moveId)
  if(!mv||mv.supportStatus==='excluded'||mv.supportStatus==='deferred')return false
  if(source==='recall'){
   if(!m.pendingMoveRecall||!this.recallableMoves(m).includes(moveId))return false
  }else if(source==='omni-tm'){
   if(!(p.bag['omni-tm']>0)||!this.teachableMoves(m).includes(moveId))return false
  }else if(source==='npc'){
   if(p.regionEvent?.kind!=='moveTutor'||!this.teachableMoves(m).includes(moveId))return false
  }else return false
  m.moves??=[]
  const pp=mv.pp??10
  const nextObj={id:moveId,pp,maxPp:pp}
  let replacedName=null
  if(m.moves.length<2){
   m.moves.push(nextObj)
  }else{
   const idx=slotIndex===1?1:0
   replacedName=this.getMove(m.moves[idx].id)?.nameKo||m.moves[idx].id
   m.moves[idx]=nextObj
  }
  if(source==='recall')m.pendingMoveRecall=false
  else if(source==='omni-tm')this.consume(p,'omni-tm')
  else if(source==='npc'){p.regionEvent=null;p.eventCd??={};p.eventCd.moveTutor=this.time+NPC_COOLDOWN_MS}
  if(this.observed(p))this.note(m.spec.nameKo+'은(는) '+mv.nameKo+'을(를) 배웠다!'+(replacedName?' ('+replacedName+' 교체)':''),'ready',p)
  this.applyMegaState(p,m)
  return true
 }
 availableAbilities(m,includeHidden=false){
  if(!m||m.megaForm)return []
  const baseId=(m.baseSpec||m.formBaseSpec||m.spec).id
  const entry=this.d.battle2AbilityFormsById?.get(baseId)
  if(!entry)return []
  const list=[...entry.normalPool]
  if(includeHidden&&entry.hidden)list.push(entry.hidden)
  return list.filter(a=>a&&a.id!=='illusion').map(a=>({
   id:a.id,
   slot:a.slot,
   hidden:a.slot===3,
   nameKo:this.d.battle2AbilitiesById?.get(a.id)?.nameKo||this.d.fieldAbilitiesById.get(a.id)?.nameKo||a.id
  }))
 }
 changeAbility(p,m,abilityId,source='patch'){
  if(!p||!m||!p.team.includes(m)||!m.hp||m.megaForm||p.fight||this.round)return false
  if(m.abilityId===abilityId)return false
  if(source==='patch'){
   if(!(p.bag['ability-patch']>0))return false
   const list=this.availableAbilities(m,true)
   const target=list.find(a=>a.id===abilityId)
   if(!target)return false
   this.consume(p,'ability-patch')
   m.abilityId=target.id;m.abilitySlot=target.slot
   if(this.observed(p))this.note(m.spec.nameKo+'의 특성이 '+target.nameKo+'(으)로 변경되었다!','ready',p)
  }else if(source==='npc'){
   if(p.regionEvent?.kind!=='abilityNpc')return false
   const list=this.availableAbilities(m,false)
   const target=list.find(a=>a.id===abilityId)
   if(!target)return false
   p.regionEvent=null;p.eventCd??={};p.eventCd.abilityNpc=this.time+NPC_COOLDOWN_MS
   m.abilityId=target.id;m.abilitySlot=target.slot
   if(this.observed(p))this.note(m.spec.nameKo+'의 특성이 '+target.nameKo+'(으)로 변경되었다!','ready',p)
  }else return false
  if(p.team[0]===m&&!p.fight&&!this.round)this.fieldEntry(p)
  return true
 }
 weather(z){
  const boost=this.faction?.id==='aqua_magma'
  const wPick=()=>{
   if(!boost)return this.key(z.weatherWeights)
   const boosted=Object.fromEntries(Object.entries(z.weatherWeights).map(([k,v])=>[k,(k==='sun'||k==='rain')?Math.round(v*2.5):v]))
   return this.key(boosted)
  }
  z.naturalWeather=z.nextWeather||wPick()
  z.weather=z.weatherOverride?.endsAt>this.time?z.weatherOverride.kind:z.naturalWeather
  z.nextWeather=wPick()
  const span=60000+Math.floor(this.random()*7)*10000
  z.change=this.time+(boost?Math.round(span*1.4):span)
 }
 gas(z){return (z?.fieldEffects?.['neutralizing-gas']?.endsAt||0)>this.time}
 fieldAbility(p){const m=p?.team?.[0];return !this.round&&m?.hp>0&&(!this.gas(p.region)||m.abilityId==='neutralizing-gas')?m.abilityId:null}
 completedAbility(p,a){const id=this.fieldAbility(p);return !a?id:a.fieldOwnerUid===p.team[0]?.uid&&a.fieldAbilityId===id?id:null}
 fieldEntry(p,force=false){
  if(this.entryBatch){this.entryBatch.set(p,force||this.entryBatch.get(p));return}
  const m=p?.team?.[0],z=p?.region
  if(!m?.hp||!z||p.fight||this.round||this.finalPending||this.tutorialScripted)return
  const key=[z.id,m.uid,m.abilityId].join('/')
  if(!force&&p.fieldEntryKey===key)return
  p.fieldEntryKey=key
  const id=this.fieldAbility(p)
  if(id==='neutralizing-gas'){
   if(!this.gas(z)){
    z.fieldEffects??={};z.fieldEffects['neutralizing-gas']={endsAt:this.time+this.g.field.gasMs,sourceUid:m.uid}
    if(this.observed(p))this.emitCallout({mon:m,owner:p,label:'화학변화가스',category:'ability',scope:'field',audience:[p.i]})
   }
   return
  }
  this.entryWeather(m,z,id,p,null)
  this.entryTerrain(m,z,id,p,null)
 }
 speedOrder(values,score){
  const rows=values.map(value=>({value,s:score(value)})).sort((a,b)=>b.s-a.s)
  for(let i=0,j;i<rows.length;i=j){
   j=i+1
   while(j<rows.length&&rows[j].s===rows[i].s)j++
   for(let k=j-1;k>i;k--){
    const other=i+Math.floor(this.random()*(k-i+1))
    ;[rows[k],rows[other]]=[rows[other],rows[k]]
   }
  }
  return rows.map(row=>row.value)
 }
 fieldEntries(players){
  const entries=players.filter(p=>p.team[0]?.hp&&p.region)
  for(const p of this.speedOrder(entries,p=>this.speed(p.team[0])))this.fieldEntry(p)
 }
 entryWeather(m,z,id,owner=null,battleAud=null){
  if(!z||this.tutorialScripted||this.gas(z))return
  const kind=({'drizzle':'rain','drought':'sun','orichalcum-pulse':'sun','sand-stream':'sand','snow-warning':'snow'})[id]
  if(kind&&kind!==z.weather&&!(kind==='snow'&&z.weather==='blizzard')){
   z.weatherOverride={kind,endsAt:this.time+this.g.field.weatherMs,sourceUid:m.uid};z.weather=kind
   const aud=battleAud??(owner&&this.observed(owner)?[owner.i]:[])
   if(aud.length)this.emitCallout({mon:m,owner,label:this.abilityLabel(id),category:'ability',scope:battleAud?'battle':'field',audience:aud})
  }
 }
 activeDonut(p){
  const dn=p?.donutBuff
  return dn&&dn.endsAt>this.time?dn:null
 }
 anshaBerries(p){
  return Object.keys(p?.bag||{}).filter(id=>p.bag[id]>0&&id.endsWith('-berry')&&this.d.itemsById.has(id))
 }
 baitItems(p){
  return Object.keys(p?.bag||{}).filter(id=>p.bag[id]>0&&this.d.itemsById.has(id)&&this.d.itemsById.get(id).category!=='badge')
 }
 caralissItems(p){
  return Object.keys(p?.bag||{}).filter(id=>{
   if(!(p.bag[id]>0))return false
   const it=this.d.itemsById.get(id)
   return !!it&&!it.consumed&&it.category!=='badge'&&it.price>0
  })
 }
 allowedLegendPool(){
  const matchesFactionLegend=e=>{
   if(!this.faction)return true
   if(this.faction.excludeHisui&&e.pokemonId.startsWith('enamorus'))return false
   if(this.faction.includeHisui&&/^(dialga-origin|palkia-origin|giratina-origin|enamorus|arceus)/.test(e.pokemonId))return true
   const m=this.d.pokemonById.get(e.pokemonId)
   return this.faction.legendaryGens.includes(m?.generation)
  }
  const factionLegPool=this.d.legendaryEvents.filter(matchesFactionLegend)
  return factionLegPool.length?factionLegPool:this.d.legendaryEvents
 }
 undecidedLegendWaves(){
  return (this.g.events?.waves||[]).filter(w=>w.atMs-30000>this.time&&!this.events.some(ev=>ev.wave===w)&&!this.predecidedEvents.some(ev=>ev.wave===w))
 }
 pickLegendForWave(wave,usedDex=new Set(),usedZones=new Set()){
  const allowedLegends=this.allowedLegendPool()
  const category=this.key(wave.categoryWeights)
  const zones=this.safe.filter(z=>!z.warn&&!usedZones.has(z)&&!this.isRaidZone(z)&&!this.activeGyms?.some(g=>!g.cleared&&g.regionId===z.id)&&!this.wild.some(m=>m.region===z&&m.event&&m.hp&&m.expiry>this.time))
  const candidates=allowedLegends.filter(x=>!usedDex.has(x.dex)&&!this.events.some(y=>y.e.dex===x.dex)&&!this.predecidedEvents.some(y=>y.e.dex===x.dex)&&zones.some(z=>x.candidateRegionIds.includes(z.id)))
  if(!candidates.length)return null
  const e=this.pick(candidates.filter(x=>x.category===category))||this.pick(candidates)
  const eligible=zones.filter(r=>e.candidateRegionIds.includes(r.id))
  const separated=eligible.filter(r=>![...usedZones].some(u=>r.neighborIds.includes(u.id)))
  const z=this.pickColdZone(separated.length?separated:eligible)
  if(!z)return null
  usedDex.add(e.dex);usedZones.add(z)
  return {e,z,wave}
 }
 ensureRuinsMural(){
  const waves=this.g.events?.waves||[]
  if(!waves.length)return null
  const activeIdx=waves.findIndex(w=>this.time<w.atMs)
  if(activeIdx<0){
   if(this.ruinsMural&&this.time>=this.ruinsMural.atMs)this.ruinsMural=null
   return null
  }
  const wave=waves[activeIdx]
  if(this.ruinsMural&&this.ruinsMural.waveIndex===activeIdx){
   this.syncRuinsMural()
   return this.ruinsMural
  }
  let planned=this.predecidedEvents.find(x=>x.wave===wave)
  if(!planned){
   const evMatch=this.events.find(x=>x.wave===wave)
   if(evMatch){
    planned={e:evMatch.e,z:evMatch.z,wave}
   }else{
    planned=this.pickLegendForWave(wave)
    if(planned)this.predecidedEvents.push(planned)
   }
  }
  if(!planned)return null
  const startMs=activeIdx===0?0:waves[activeIdx-1].atMs
  const fullAtMs=Math.max(startMs+1000,wave.atMs-30000)
  const tileOrder=[0,1,2,3,4,5,6,7,8]
  for(let i=tileOrder.length-1;i>0;i--){
   const j=Math.floor(this.random()*(i+1))
   ;[tileOrder[i],tileOrder[j]]=[tileOrder[j],tileOrder[i]]
  }
  const spec=this.d.pokemonById.get(planned.e.pokemonId)
  this.ruinsMural={
   waveIndex:activeIdx,
   pokemonId:planned.e.pokemonId,
   dex:planned.e.dex,
   nameKo:spec?.nameKo||planned.e.pokemonId,
   regionId:planned.z.id,
   regionKo:planned.z.nameKo,
   startMs,
   fullAtMs,
   atMs:wave.atMs,
   tileOrder,
   autoTiles:0,
   manualTiles:0,
   revealedCount:0,
   revealed:[],
   sprite:spec?.assets?.front||('sprites/gen5/'+planned.e.pokemonId+'.png')
  }
  this.syncRuinsMural()
  return this.ruinsMural
 }
 syncRuinsMural(){
  const m=this.ruinsMural
  if(!m)return null
  const span=Math.max(1,m.fullAtMs-m.startMs)
  m.autoTiles=this.time>=m.fullAtMs?9:clamp(Math.floor(((this.time-m.startMs)/span)*9),0,9)
  m.revealedCount=clamp(m.autoTiles+(m.manualTiles||0),0,9)
  m.revealed=m.tileOrder.slice(0,m.revealedCount)
  return m
 }
 advanceRuinsMural(player){
  const m=this.ensureRuinsMural()
  if(!m)return null
  if(m.revealedCount<9){
   m.manualTiles=(m.manualTiles||0)+1
   this.syncRuinsMural()
   this.note('고대 벽화 복원 +1 ('+m.revealedCount+'/9)'+(player?.name?' · '+player.name:''),'ready')
   if(m.revealedCount===9)this.note('고대 벽화 복원 완료! 곧 전설의 실루엣이 드러난 장소에 나타난다.','zoneWarning')
  }
  return m
 }
 brineyTargets(p){
  const ring=this.g.field?.coastalRing||[]
  return ring.filter(id=>id!==p?.region?.id&&this.zone.has(id)&&!this.zone.get(id).closed)
 }
 fieldDuration(p,kind,base){
  const a=this.fieldAbility(p),w=p.region.weather,snow=['snow','blizzard'].includes(w)
  let out=base
  if(!(['cloud-nine','air-lock'].includes(a)||a==='overcoat'&&(w==='sand'||snow))){
   let f=1
   if(kind==='move'){
    if(w==='rain')f=a==='swift-swim'?.85:1.25
    if(snow)f=a==='slush-rush'?.85:1.25
   }
   if(kind==='search'){
    if(w==='rain')f=a==='swift-swim'?.85:1.1
    if(w==='sun'&&a==='chlorophyll')f=.85
    if(w==='sand')f=a==='sand-rush'?.85:1.2
   }
   out=Math.ceil(base*f/100-1e-9)*100
  }
  if((kind==='move'||kind==='search')&&this.activeDonut(p)?.kind==='swift')out=Math.max(100,Math.floor(out*.75))
  return out
 }
 fieldSearchWeights(p,a,ordinary=true){
  const base=ordinary&&this.soloStage1()?.weights||this.g.exploration.weights
  const w={...base},weather=p.region.weather
  if(!ordinary)return w
  let f=1
  if(['illuminate','no-guard','arena-trap'].includes(a))f*=1.5
  if(['stench','white-smoke','quick-feet','infiltrator'].includes(a)||a==='sand-veil'&&weather==='sand'||a==='snow-cloak'&&['snow','blizzard'].includes(weather))f*=.5
  if(['snow','blizzard'].includes(weather)&&!['slush-rush','overcoat','cloud-nine','air-lock'].includes(a)){
   const moved=w.lootCommon*.2;w.lootCommon-=moved;w.wildCommon+=moved*base.wildCommon/(base.wildCommon+base.wildRare);w.wildRare+=moved*base.wildRare/(base.wildCommon+base.wildRare)
  }
  if(f<1)w.lootCommon+=(w.wildCommon+w.wildRare)*(1-f)
  w.wildCommon*=f;w.wildRare*=f
  if(this.activeDonut(p)?.kind==='keen'){
   const tot=w.lootCommon+w.lootRare+w.wildCommon+w.wildRare
   const dWild=Math.min(w.wildCommon,tot*.1)
   w.lootRare*=1.1
   w.wildCommon-=dWild;w.wildRare+=dWild
  }
  const scent=this.activeScent(p)?.kind
  if(scent==='fragrant'){w.wildCommon*=1.5;w.wildRare*=1.5}
  else if(scent==='gentle'){w.lootCommon+=(w.wildCommon+w.wildRare)*.5;w.wildCommon*=.5;w.wildRare*=.5}
  const rareMults=this.g.exploration?.rareLootMultByPhase
  if(rareMults?.length){
   const rm=rareMults[clamp((this.stage||1)-1,0,rareMults.length-1)]??1
   if(rm>1){
    const delta=Math.min(w.lootCommon,w.lootRare*(rm-1))
    w.lootRare+=delta;w.lootCommon-=delta
   }
  }
  if(p.lure){w.wildCommon*=2;w.wildRare*=2;p.lure=false}
  return w
 }
 soloDropFactor(elapsed=this.time){
  const cfg=this.soloStage1()
  return cfg?Math.max(0,Math.min(1,(elapsed-cfg.restrictionStartMs)/(cfg.restrictionEndMs-cfg.restrictionStartMs))):1
 }
 restrictedDrop(id){return !!this.soloStage1()?.restrictedItems.includes(id)}
 allowSoloDrop(id,elapsed=this.time){
  if(!this.restrictedDrop(id))return true
  const k=this.soloDropFactor(elapsed)
  return k===1||k>0&&this.random()<k
 }
 regionDropRows(z,tier,elapsed=this.time){
  return (z.drops[tier]||[]).filter(e=>e.minElapsedMs<=elapsed&&e.weight>0)
 }
 regionalItemId(id,elapsed=this.time){
  if(elapsed===this.time){
   if(id==='potion')return this.potionDrop()
   if(id==='poke-ball')return this.potionDrop(['poke-ball','great-ball','ultra-ball'])
   if(id==='exp-candy-xs'||id==='exp-candy-s')return this.candyDrop()
  }else if(id==='potion'||id==='poke-ball'){
   const [,normal,superChance]=phase(this.g.exploration.potions,elapsed),roll=this.random()*100
   const ids=id==='potion'?['potion','super-potion','hyper-potion']:['poke-ball','great-ball','ultra-ball']
   return ids[roll<normal?0:roll<normal+superChance?1:2]
  }else if(id==='exp-candy-xs'||id==='exp-candy-s'){
   const [,xs,s,m]=phase(this.g.exploration.candies,elapsed),roll=this.random()*100
   return ['exp-candy-xs','exp-candy-s','exp-candy-m','exp-candy-l'][roll<xs?0:roll<xs+s?1:roll<xs+s+m?2:3]
  }
  return id
 }
 regionalDrop(z,tier,elapsed=this.time,{direct=false,unrestricted=false}={}){
  const cfg=this.soloStage1()
  let rows=this.regionDropRows(z,tier,elapsed),actual=tier
  if(!rows.length&&tier==='rare'){actual='common';rows=this.regionDropRows(z,actual,elapsed)}
  const eligible=list=>list.filter(e=>!this.restrictedDrop(e.itemId))
  if(unrestricted){rows=eligible(rows);if(!rows.length&&actual==='rare'){actual='common';rows=eligible(this.regionDropRows(z,actual,elapsed))}}
  if(!rows.length){if(unrestricted)this.note('지역 보상 대체 품목 없음 · '+z.id);return null}
  let id
  if(cfg&&actual==='common'&&!unrestricted&&this.random()<cfg.drinkChance){
   const band=phase(cfg.drinkBands,elapsed)
   id=this.weighted(cfg.drinkIds.map((itemId,i)=>({itemId,weight:band[i+1]})))?.itemId
  }else id=this.weighted(rows)?.itemId
  if(!id)return null
  id=this.regionalItemId(id,elapsed)
  if(direct&&this.faction?.id==='plasma'&&!['poke-ball','great-ball','ultra-ball'].includes(id)&&!id.startsWith('exp-candy')&&this.random()<.12)id=this.regionalItemId('poke-ball',elapsed)
  if(!unrestricted&&!this.allowSoloDrop(id,elapsed)){
   let alternatives=eligible(rows)
   if(!alternatives.length&&actual==='rare')alternatives=eligible(this.regionDropRows(z,'common',elapsed))
   const substitute=alternatives.length?this.weighted(alternatives)?.itemId:null
   if(!substitute){this.note('지역 보상 대체 품목 없음 · '+z.id);return null}
   id=this.regionalItemId(substitute,elapsed)
  }
  return id
 }
 prepareSoloWildReward(p,w){
  if(!this.soloStage1()||!this.ordinaryWild(w)||w.soloLootRolled)return
  w.soloLootRolled=true
  if(!w.fished&&!this.allowSoloDrop(w.held))w.held=null
  if(w.noReward)return
  const weights=this.soloStage1().rewardWeights
  const tier=this.random()*(weights.lootCommon+weights.lootRare)<weights.lootCommon?'common':'rare'
  w.soloLoot=this.regionalDrop(p.region,tier)
 }
 takeSoloWildReward(w){
  if(!this.soloStage1()||!this.ordinaryWild(w)||w.noReward||w.soloLootPaid)return null
  w.soloLootPaid=true
  const id=w.soloLoot||null
  delete w.soloLoot
  return id
 }
 grantSoloWildReward(p,id,mon=null){
  if(!id)return
  const item=this.d.itemsById.get(id),mega=this.d.megasByStoneId?.get(id)
  const dupHeld=item?.held&&p.team.some(x=>x!==mon&&x.held===id)
  if(mon&&!mon.held&&item?.held&&!dupHeld&&!mon.harvestedBerry&&(!mega||mega.baseId!==(mon.baseSpec?.id||mon.spec.id)||!p.team.some(x=>x!==mon&&x.megaForm))){
   mon.held=id;mon.harvestedBerry=false;mon.healAt=this.time+15000
   if(id==='shed-shell')delete mon.status.trap
   this.applyMegaState(p,mon)
   if(this.observed(p))this.note(mon.spec.nameKo+' · '+item.nameKo+' 획득 및 장착','loot',p)
  }else this.add(p,id,true)
 }
 ordinaryWild(w){return !!w&&!w.event&&!w.ub&&!w.sycamore&&w.spec.spawnSource==='ordinary'}
 selectFieldWild(p,pool,a){
  if(!pool.length)return null
  if(pool.some(w=>!this.ordinaryWild(w)))return this.pick(pool)
  const type=({'static':'electric','lightning-rod':'electric','magnet-pull':'steel','storm-drain':'water','flash-fire':'fire','harvest':'grass'})[a]
  if(['hustle','vital-spirit','pressure'].includes(a)&&this.random()<.5){
   const max=Math.max(...pool.map(m=>m.level));pool=pool.filter(m=>m.level===max)
  }
  return this.weighted(pool.map(m=>({m,weight:type&&m.spec.types.includes(type)?3:1})))?.m
 }
 prepareWild(p,w,a){
  if(!this.ordinaryWild(w)||w.fieldEncountered)return
  w.fieldEncountered=true
  if(a==='synchronize'&&this.random()<.5){w.nature=p.team[0].nature;const lost=w.max-w.hp;this.refresh(w);w.hp=Math.max(1,w.max-lost)}
  if(['compound-eyes','super-luck'].includes(a)&&!w.held){
   const h=this.d.wildHeld.find(h=>h.species===w.spec.dex),chance=h?.chance||0
   if(chance>0&&chance<1&&this.random()<(Math.min(.8,2*chance)-chance)/(1-chance))w.held=h.itemId
  }
 }
 pickupRoll(p,m,chance){
  if(!m||m.held||this.random()>=chance)return false
  const [,xs,small]=phase(this.g.exploration.candies,this.time)
  const rows=p.region.drops.common.filter(e=>e.minElapsedMs<=this.time&&(['poke-ball','potion'].includes(e.itemId)||xs+small>0&&['exp-candy-xs','exp-candy-s'].includes(e.itemId)||e.itemId.endsWith('-berry')))
  let id=this.weighted(rows)?.itemId||'potion'
  if(id==='potion')id=this.potionDrop()
  if(id==='poke-ball')id=this.potionDrop(['poke-ball','great-ball','ultra-ball'])
  if(id==='exp-candy-xs'||id==='exp-candy-s')id=this.random()*(xs+small)<xs?'exp-candy-xs':'exp-candy-s'
  if(!this.d.itemsById.has(id))return false
  m.held=id;m.harvestedBerry=false
  if(this.observed(p)){
   this.emitCallout({mon:m,owner:p,label:'픽업 · '+this.d.itemsById.get(id).nameKo,category:'ability',icon:this.itemIcon(id),scope:'field',audience:[p.i]})
   this.note(m.spec.nameKo+'의 픽업 · '+this.d.itemsById.get(id).nameKo,'loot',p)
  }
  return true
 }
 honeyRoll(p,m,chance){
  if(!m||m.held||this.random()>=chance)return false
  m.held='honey';m.harvestedBerry=false
  if(this.observed(p)){
   this.emitCallout({mon:m,owner:p,label:'꿀모으기 · 달콤한꿀',category:'ability',icon:this.itemIcon('honey'),scope:'field',audience:[p.i]})
   this.note(m.spec.nameKo+'의 꿀모으기 · 달콤한꿀','loot',p)
  }
  return true
 }
 resolvePickup(f){
  if(this.done||this.round||this.finalPending||f.forcedExit||f.league?.role==='champion'||!f.enteredUids)return
  for(const p of f.players){
   const foe=f.players.find(q=>q!==p)
   const key=f.wild?'wild:'+f.wild.uid:foe?'pvp:'+foe.i:'npc:'+f.league?.id
   p.pickupHistory??={}
   if(f.wild?Object.hasOwn(p.pickupHistory,key):(p.pickupHistory[key]??-Infinity)+this.g.field.pickupRepeatMs>this.time)continue
   p.pickupHistory[key]=this.time
   for(const m of p.team.filter(m=>f.enteredUids[p.i]?.includes(m.uid))){
    if(m.abilityId==='pickup'&&(!f.activeUid||f.wild?.event||f.wild?.ub||f.wild?.sycamore||f.eligibleFieldBattleUids?.includes(m.uid)))this.pickupRoll(p,m,this.g.field.pickupBattle)
    if(m.abilityId==='honey-gather'&&(!f.activeUid||f.eligibleFieldBattleUids?.includes(m.uid))&&this.ordinaryWild(f.wild)&&!f.wild.hp)this.honeyRoll(p,m,.25)
   }
  }
 }
 regenerateFieldRest(p){
  const a=this.buried(p)?null:this.fieldAbility(p),w=p.region.weather,weatherHeal=(w==='rain'&&['rain-dish','dry-skin'].includes(a)||['snow','blizzard'].includes(w)&&a==='ice-body')
  const key=[p.restEpoch,p.team[0]?.uid,a,w].join('/')
  if(key!==p.restFieldKey){p.restFieldKey=key;p.restFieldTicks=0;p.restFraction=0}
  p.restFieldTicks++
  p.restFraction+=(a==='dry-skin'&&w==='sun'?4:5)
  const n=Math.floor(p.restFraction/5);p.restFraction%=5
  p.stamina2=Math.min(this.maxStamina2(p),p.stamina2+n)
  const m=p.team[0]
  if(weatherHeal&&p.restFieldTicks%50===0)m.hp=Math.min(m.max,m.hp+ratio(m,.05))
 }
 buried(p){return !!p?.buriedUntil&&p.buriedUntil>=this.time}
 graphDistance(from,to,max=2){
  const visited=new Set([from]);let frontier=[from]
  for(let dist=1;dist<=max;dist++){
   frontier=frontier.flatMap(id=>this.zone.get(id)?.neighborIds||[]).filter(id=>!visited.has(id)&&!this.zone.get(id)?.closed)
   if(frontier.includes(to))return dist
   frontier.forEach(id=>visited.add(id))
  }
  return Infinity
 }
 skillRoute(p,id,target){
  const skill=this.d.fieldSkillsById.get(id),to=this.zone.get(target),from=p.region.id
  if(!skill||!to||to.closed||from===target||p.bound>this.time&&!p.region.closed)return null
  if(id==='fly'||id==='teleport')return id==='fly'||this.graphDistance(from,target)<=2?{castMs:skill.castMs,staminaCost:skill.staminaCost}:null
  const route=this.g.field.fieldRoutes.find(r=>r.skillId===id&&(r.from===from&&r.to===target||r.to===from&&r.from===target))
  if(route)return {...route,path:[from,target]}
  if(id==='surf'){
   const ring=this.g.field.coastalRing,a=ring.indexOf(from),b=ring.indexOf(target)
   if(a<0||b<0)return null
   const n=Math.min(Math.abs(a-b),ring.length-Math.abs(a-b))
   if(n<=4){const cw=(b-a+ring.length)%ring.length,step=cw<=ring.length-cw?1:-1;return {castMs:n*3000,staminaCost:n*6,path:Array.from({length:n+1},(_,i)=>ring[(a+step*i+ring.length)%ring.length]),direction:step===1?'clockwise':'counterclockwise'}}
  }
  return null
 }
 fieldSkillPlan(p,m,id,target=null,completion=false){
  const s=this.d.fieldSkillsById.get(id)
  if(!s||id==='sweet-scent'&&p.lure||!m?.hp||!p.team.includes(m)||m.fieldSkillId!==id||this.done||this.round||this.finalPending||p.fight||p.regionEvent||this.inPresentation(p)||this.buried(p)||(!completion&&p.busy&&p.busy.kind!=='search'))return null
  if((m.fieldCooldowns?.[id]||0)>this.time||(p.sharedSkillCooldowns?.[s.category==='mobility'&&['fly','teleport'].includes(id)?'space-travel':s.sharedCooldownGroup]||0)>this.time||id==='healing-wish'&&p.healingWishUsed)return null
  if(s.category==='stamina'&&(p.stamina2>=this.maxStamina2(p)||s.hpCostFraction&&m.hp<=Math.ceil(m.max*s.hpCostFraction)||id==='healing-wish'&&living(p).length<=1))return null
  if(completion&&p.busy.origin!==p.region.id)return null
  const rawPlan=s.category==='mobility'?this.skillRoute(p,id,target):target==null?{castMs:s.castMs,staminaCost:s.staminaCost}:null
  if(!rawPlan)return null
  const sw=this.activeDonut(p)
  const staminaCost=rawPlan.staminaCost>0&&sw?.kind==='sturdy'?Math.floor(rawPlan.staminaCost*.75):rawPlan.staminaCost>0&&sw?.kind==='swift'?Math.floor(rawPlan.staminaCost*1.25):rawPlan.staminaCost
  const plan=staminaCost===rawPlan.staminaCost?rawPlan:{...rawPlan,staminaCost}
  if(!completion&&this.availableStamina(p)<plan.staminaCost*2)return null
  return plan
 }
 fieldSkill(p,uid,id,target=null){
  const m=p.team.find(m=>m.uid===uid),plan=this.fieldSkillPlan(p,m,id,target)
  if(!plan)return false
  this.cancelAction(p);p.restEpoch++
  const priorRestMode=p.restMode
  if(plan.staminaCost)p.restMode='none'
  p.busy={kind:'fieldSkill',priorRestMode,uid:m.uid,skillId:id,targetRegionId:target,origin:p.region.id,start:this.time,end:this.time+plan.castMs,cost:plan.staminaCost,settled:false}
  if(id==='surf')this.noise(p,'moveArrival')
  return true
 }
 completeFieldSkill(p,a){
  const m=p.team.find(m=>m.uid===a.uid),s=this.d.fieldSkillsById.get(a.skillId),id=a.skillId
  if(!m||!s)return
  m.fieldCooldowns??={};p.sharedSkillCooldowns??={}
  if(s.cooldownMs){m.fieldCooldowns[id]=this.time+s.cooldownMs;if(s.sharedCooldownGroup)p.sharedSkillCooldowns[['fly','teleport'].includes(id)?'space-travel':s.sharedCooldownGroup]=this.time+s.cooldownMs}
  p.restMode=a.priorRestMode||'none'
  if(id==='healing-wish')p.sharedSkillCooldowns['stamina-recovery']=this.time+60000
  if(s.category==='mobility'){
   p.traces.clear();for(const q of this.players)q.traces.delete(p)
   p.region=this.zone.get(a.targetRegionId);if(p.stats)p.stats.moves++
   this.onRegionEnter(p,p.region);this.noise(p,'moveArrival')
  }else if(id==='dig'){
   p.buriedUntil=this.time+s.durationMs;p.buriedRestMode=a.priorRestMode;p.restMode='manual';this.noise(p,'moveArrival')
  }else if(id==='sweet-scent')p.lure=true
  else if(id==='wish')p.pendingWish={at:this.time+s.delayMs,uid:m.uid,regionId:p.region.id}
  else{
   if(s.hpCostFraction)m.hp-=Math.ceil(m.max*s.hpCostFraction)
   if(id==='healing-wish'){p.healingWishUsed=true;m.hp=0;this.promoteLiving(p)}
   p.stamina2=Math.min(this.maxStamina2(p),p.stamina2+2*(s.weatherRestore?.[p.region.weather]??s.restoreStamina))
  }
  if(this.observed(p)){
   this.emitCallout({mon:m,owner:p,label:s.nameKo,category:'skill',sfx:'fieldSkill',scope:'field',audience:[p.i]})
   this.note(m.spec.nameKo+' · '+s.nameKo+' 사용',null,p)
  }
 }
 emerge(p){
  if(!this.buried(p))return false
  p.buriedUntil=0;p.restMode=p.buriedRestMode||'none';p.restEpoch++
  return true
 }
 tickFieldState(p){
  if(p.buriedUntil&&(!this.buried(p)||this.finalPending)){p.buriedUntil=0;p.restMode=p.buriedRestMode||'none';p.restEpoch++}
  if(p.pendingWish){
   const w=p.pendingWish
   if(p.fight||this.round||this.finalPending||p.region.id!==w.regionId||!p.team.some(m=>m.uid===w.uid&&m.hp))delete p.pendingWish
   else if(w.at<=this.time&&!this.inPresentation(p)){
    p.stamina2=Math.min(this.maxStamina2(p),p.stamina2+80)
    const wm=p.team.find(m=>m.uid===w.uid)
    if(wm&&this.observed(p)){
     this.emitCallout({mon:wm,owner:p,label:'희망사항',category:'skill',sfx:'heal',scope:'field',audience:[p.i]})
     this.note(wm.spec.nameKo+'의 희망사항 · 스태미너 회복!','heal',p)
    }
    delete p.pendingWish
   }
  }
  for(const m of p.team)if(m.berryRegeneration&&m.berryRegeneration.at<=this.time&&!p.fight&&!this.inPresentation(p)){
   const b=m.berryRegeneration;delete m.berryRegeneration
   if(m.hp&&!m.held&&m===p.team[0]&&this.fieldAbility(p)==='harvest'&&!p.fight&&!this.round&&this.random()<(p.region.weather==='sun'?1:.5)){
    m.held=b.id;m.harvestedBerry=true
    if(this.observed(p)){
     this.emitCallout({mon:m,owner:p,label:'수확 · '+(this.d.itemsById.get(b.id)?.nameKo||b.id),category:'ability',icon:this.itemIcon(b.id),scope:'field',audience:[p.i]})
     this.note(m.spec.nameKo+'의 수확으로 '+(this.d.itemsById.get(b.id)?.nameKo||b.id)+' 재생!','loot',p)
    }
   }
  }
 }
 berryConsumed(m,id){
  const p=this.players.find(p=>p.team.includes(m))
  if(!p||!id?.endsWith('-berry'))return
  const f=p.fight,foe=f&&(f.wild||this.activeMon(f.players.find(q=>q!==p)))
  const ability=f?this.battleAbility(m):m===p.team[0]?this.fieldAbility(p):null
  if(ability==='harvest'&&!m.harvestedBerry)m.berryRegeneration={id,at:this.time+30000}
  if(ability==='cheek-pouch'){
   if(!p.fight&&!this.round&&m===p.team[0]){
    p.stamina2=Math.min(this.maxStamina2(p),p.stamina2+20)
    if(this.observed(p)){
     this.emitCallout({mon:m,owner:p,label:'볼주머니',category:'ability',sfx:'heal',scope:'field',audience:[p.i]})
     this.note(m.spec.nameKo+'의 볼주머니 · 스태미너 +10!','heal',p)
    }
   }
  }
  m.harvestedBerry=false
 }
 eatHeld(p,uid){
  const m=p.team.find(x=>x.uid===uid),id=m?.held,e=this.d.itemsById.get(id)?.effect
  if(!m?.hp||!id?.endsWith('-berry')||!e||this.buried(p)||p.fight||this.round||this.finalPending||this.inPresentation(p)||p.regionEvent||p.busy&&p.busy.kind!=='search')return false
  const heal=e.kind==='autoHeal',cure=e.kind==='autoCure'
  if(heal&&m.hp>=m.max||cure&&!Object.keys(m.status).some(s=>e.cures.includes(s)||e.cures.includes(this.d.rules.statuses[s]?.slot)))return false
  this.cancelAction(p)
  p.busy={kind:'eatHeld',uid,item:id,start:this.time,end:this.time+(this.d.itemsById.get(id).berryUseMs||4000),cost:0,settled:false};return true
 }
 consumeHeldBerry(p,uid,id){
  const m=p.team.find(m=>m.uid===uid),e=this.d.itemsById.get(id)?.effect
  if(!m?.hp||m.held!==id||!e)return false
  const heal=e.kind==='autoHeal',cure=e.kind==='autoCure'
  if(heal&&m.hp>=m.max||cure&&!Object.keys(m.status).some(s=>e.cures.includes(s)||e.cures.includes(this.d.rules.statuses[s]?.slot)))return false
  if(heal)m.hp=Math.min(m.max,m.hp+(e.hp||ratio(m,e.hpRatio)))
  if(cure)this.cure(m,e.cures)
  m.held=null;this.berryConsumed(m,id)
  return true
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
  const bugBoost=(this.stage||1)<=2?2.5:1
  const candidates=t=>z.encounters[t]
   .filter(e=>e.minElapsedMs<=this.time&&e.minLevel<=max&&this.d.pokemonById.get(e.pokemonId)?.spawnSource==='ordinary')
   .map(e=>bugBoost>1&&this.d.pokemonById.get(e.pokemonId)?.types.includes('bug')?{...e,weight:e.weight*bugBoost}:e)
  let row=this.weighted(candidates(this.random()<.2?'rare':'common'))||this.weighted(candidates('common'))||this.weighted(candidates('rare'))
  if(!row)return null
  let pokemonId=row.pokemonId
  let level=Math.max(min,row.minLevel)+Math.floor(this.random()*(max-Math.max(min,row.minLevel)+1))
  if((this.stage||1)>=2&&this.faction?.id==='galactic'&&this.d.phase4?.paradoxIds?.length&&this.random()<.16){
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
 wildRespawnMs(){
  const list=this.g.wild.population.respawnByPhaseMs||[70000,65000,60000,55000,50000,45000,40000]
  return list[clamp((this.stage||1)-1,0,list.length-1)]??70000
 }
 scheduleWildRespawn(z){
  if(!z||z.closed)return
  this.zoneRespawnAt??={}
  const q=this.zoneRespawnAt[z.id]??=[]
  q.push(this.time+this.wildRespawnMs())
 }
 pickColdZone(zones,alpha=0.85){
  if(!zones?.length)return null
  if(zones.length===1)return zones[0]
  const heatMap=this.regionHeat||{}
  const total=zones.reduce((s,z)=>s+(heatMap[z.id]||0),0)
  const avg=Math.max(1,total/zones.length)
  return this.weighted(zones.map(z=>({z,weight:1/(1+alpha*((heatMap[z.id]||0)/avg))})))?.z||zones[0]
 }
 bulkRespawnAllSafe(){
  this.zoneRespawnAt={}
  for(const pl of this.players)pl.depletedRegions={}
  const [,min,max]=phase(this.g.wild.levelBands,this.time)
  const target=this.g.wild.population.targetPerSafeRegion??3
  for(const z of this.zones){
   if(z.closed)continue
   let slots=target-this.wild.filter(m=>m.region===z&&!m.event&&!m.ub&&!m.sycamore).length
   while(slots-->0)if(!this.spawnWildInRegion(z,min,max))break
  }
 }
 refill(force=false){
  const idleMs=this.g.wild.population.idleDespawnMs??120000
  this.wild=this.wild.filter(m=>m.lock||m.event||m.ub||m.sycamore?(m.lock||m.hp&&m.expiry>this.time):(m.hp&&m.expiry>this.time&&(this.time-(m.lastEncounterAt??m.spawnedAt??0))<idleMs))
  const [,min,max]=phase(this.g.wild.levelBands,this.time)
  const target=this.g.wild.population.targetPerSafeRegion??3
  this.zoneRespawnAt??={}
  for(const z of this.zones){
   if(z.closed){delete this.zoneRespawnAt[z.id];continue}
   const active=this.wild.filter(m=>m.region===z&&!m.event&&!m.ub&&!m.sycamore).length
   const need=Math.max(0,target-active)
   if(force||this.time===0){
    delete this.zoneRespawnAt[z.id]
    let slots=need
    while(slots-->0)if(!this.spawnWildInRegion(z,min,max))break
    continue
   }
   const q=this.zoneRespawnAt[z.id]||[]
   const ready=[],pending=[]
   for(const at of q)(at<=this.time?ready:pending).push(at)
   const unscheduled=Math.max(0,need-(ready.length+pending.length))
   let toSpawn=Math.min(need,ready.length+unscheduled)
   if(pending.length)this.zoneRespawnAt[z.id]=pending
   else delete this.zoneRespawnAt[z.id]
   while(toSpawn-->0)if(!this.spawnWildInRegion(z,min,max))break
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
  if(i>0){[p.team[0],p.team[i]]=[p.team[i],p.team[0]];if(p.fight?.league){const entered=p.fight.enteredUids[p.i];if(!entered.includes(p.team[0].uid))entered.push(p.team[0].uid)}else if(this.round){if(this.promotions)this.promotions.push(p);else this.finalEntryEffects([p])}else if(!p.fight)this.fieldEntry(p)}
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
  if(m.level>prevLv){
   const ls=this.baseLearnsetEntry(m)
   if(ls?.levelUp?.some(([,lv])=>lv>prevLv&&lv<=m.level))m.pendingMoveRecall=true
   this.syncHpForms(m)
  }
 }
 refresh(m){
  m.stat=stats(m.spec,m.level,m.nature,m.ev)
  if(m.hp>0)m.hp=Math.min(m.stat.H,m.hp+Math.max(0,m.stat.H-m.max))
  m.max=m.stat.H
 }
 formSpec(base,key){
  if(key==='zygarde-complete'||key.startsWith('castform-'))return this.d.pokemonById.get(key)||base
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
 syncForecast(m,z,owner=null,battle=null,visible=false,battleAud=null,noteAud=null){
  if(!m?.hp||this.combatAbility(m)!=='forecast')return false
  const baseId=(m.formBaseSpec||m.spec).id
  if(!baseId.startsWith('castform'))return false
  const w=z?.weather
  const targetId=w==='sun'?'castform-sunny':w==='rain'?'castform-rainy':(w==='snow'||w==='blizzard')?'castform-snowy':baseId
  if(m.spec.id===targetId)return false
  this.setBattleForm(m,targetId,owner,'')
  this.revealAbility(battle,m,'forecast')
  if(visible){
   this.emitCallout({mon:m,owner,label:'기분파',category:'ability',scope:'battle',audience:battleAud})
   this.note(m.spec.nameKo+'의 모습이 기분파로 변했다!',null,noteAud)
  }
  return true
 }
 syncMimicry(m,z,owner=null,battle=null,visible=false,battleAud=null,noteAud=null){
  if(!m?.hp||this.combatAbility(m)!=='mimicry'||m.teraType)return false
  const f=z?.field
  const next=f==='electric'?['electric']:f==='grassy'?['grass']:f==='psychic'?['psychic']:f==='misty'?['fairy']:null
  const cur=m.battleTemp?.typeOverride?.[0]||null
  if((next?.[0]||null)===cur)return false
  m.battleTemp??=this.freshBattleTemp()
  m.battleTemp.typeOverride=next
  this.revealAbility(battle,m,'mimicry')
  if(visible){
   this.emitCallout({mon:m,owner,label:'의태',category:'ability',scope:'battle',audience:battleAud})
   this.note(m.spec.nameKo+'의 타입이 의태로 변했다!',null,noteAud)
  }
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
   const baseId=(m.formBaseSpec||m.spec).id
   if(!isLeagueOrFinal&&baseId==='palafin-zero'&&m.spec.id==='palafin-zero'&&m.hp>0){
    m.mightyUntil=this.time+30000
    this.setBattleForm(m,'palafin-hero',owner,'마이티 체인지')
   }
  }
 }
 onRegionEnter(p,z,field=true){
  if(!p||!z)return
  if(field&&!p.out&&!this.round&&!this.tutorialScripted&&this.time>0){
   p.visitedRegions??=new Set()
   if(!p.visitedRegions.has(z.id)){
    p.visitedRegions.add(z.id)
    const mult=this.g.exploration?.discoveryXpMult??1.5
    const bonus=Math.round(phase(this.g.exploration.xp.baseByElapsed,this.time)[1]*mult)
    this.xp(p,bonus)
    if(this.observed(p))this.note('✨ 새로운 지역 발견! '+z.nameKo+' (+'+bonus+' XP)','ready',p)
   }
  }
  if(field&&!this.round&&!this.finalPending)this.fieldEntry(p,true)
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
 defeatXp(victim){const base=Math.round(victim.level*(4+(victim.spec.originalBaseExperience||0)/14));return victim.fished?Math.round(base*1.35):base}
 rewardDefeat(p,victim,finisher,evMult,xpMult=1){
  const xp=Math.round(this.defeatXp(victim)*xpMult)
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
  const previousAbility=m.abilityId
  this.assignFieldIdentity(m,m.abilitySlot)
  m.pendingMoveRecall=true
  if(previousAbility!==m.abilityId&&p.team[0]===m&&!p.fight&&!this.round)this.fieldEntry(p)
  this.refresh(m)
  if(p.stats)p.stats.evolutions++
  if(this.observed(p)){p.evolution={species:m.spec,until:this.time+1400};this.scenes.push({kind:'cry',spec:m.spec,audience:[p.i]});this.note(m.spec.nameKo+' 진화!','evolve',p)}
  this.applyMegaState(p,m)
 }
 applyMegaState(p,m,quiet=false){
  if(!m||!this.d.megasById)return false
  if(m.inherentMega&&m.baseSpec){
   const megaAb=this.d.battle2MegaAbilitiesByFormId?.get(m.spec.id)
   if(megaAb&&m.abilityId!==megaAb.abilityId){
    if(!('baseAbilityId' in m)){m.baseAbilityId=m.abilityId;m.baseAbilitySlot=m.abilitySlot}
    m.abilityId=megaAb.abilityId;m.abilitySlot=null
   }
   return false
  }
  const base=m.baseSpec||m.spec
  const isRayMoveMega=base.id==='rayquaza'&&!!m.moves?.some(s=>s.id==='dragon-ascent')
  const mega=isRayMoveMega?this.d.megasById.get('rayquaza-mega'):(m.held&&this.d.megasByStoneId?.get(m.held))
  const teamHasOtherMega=p?p.team.some(x=>x!==m&&x.megaForm):false
  const canMega=mega&&mega.baseId===base.id&&!teamHasOtherMega
  if(canMega){
   const megaAb=this.d.battle2MegaAbilitiesByFormId?.get(mega.id)
   if(m.spec.id===mega.id&&m.megaForm){
    if(megaAb&&m.abilityId!==megaAb.abilityId){
     if(!('baseAbilityId' in m)){m.baseAbilityId=m.abilityId;m.baseAbilitySlot=m.abilitySlot}
     m.abilityId=megaAb.abilityId;m.abilitySlot=null
    }
    return false
   }
   if(!m.baseSpec){m.baseAbilityId=m.abilityId;m.baseAbilitySlot=m.abilitySlot}
   m.baseSpec=base
   m.spec=mega
   m.megaForm=mega.form||'mega'
   if(megaAb){m.abilityId=megaAb.abilityId;m.abilitySlot=null}
   this.refresh(m)
   if(!quiet&&p&&this.observed(p)){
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
   if('baseAbilityId' in m){
    m.abilityId=m.baseAbilityId??null
    m.abilitySlot=m.baseAbilitySlot??null
    delete m.baseAbilityId
    delete m.baseAbilitySlot
   }
   this.refresh(m)
   if(!quiet&&p&&this.observed(p))this.note(prevName+' → '+m.spec.nameKo+' 폼 복원',null,p)
   return true
  }
  return false
 }
 pickSmartMegaStone(p,z){
  const ready=[...new Set(p.team.flatMap(m=>(this.d.megasByBaseId?.get(m.baseSpec?.id||m.spec.id)||[]).map(mg=>mg.stoneId).filter(Boolean)))]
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
  return this.d.items.filter(t=>!this.isStaminaDrink(t.id)&&t.category!=='growth'&&!['treasure','badge'].includes(t.category)&&(t.shopStage?this.stage>=t.shopStage:local.some(e=>e.itemId===t.id&&e.minElapsedMs<=this.time)))
 }
 trade(p,id,buy){
  const t=this.d.itemsById.get(id)
  if(!t||this.isStaminaDrink(id)&&!this.soloStage1()||t.category==='badge'||this.round||this.done||p.fight||this.inPresentation(p)||p.regionEvent||p.busy&&p.busy.kind!=='search')return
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
  if(this.round||this.done||p.fight||this.inPresentation(p)||p.regionEvent||p.busy&&p.busy.kind!=='search')return 0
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
  if(this.isStaminaDrink(id))return this.drinkAvailable(p,id)
  if(it.effect?.kind==='wildLure')return !p.fight&&!this.round&&!p.lure&&p.team.includes(m)&&m.hp>0
  if(!p.team.includes(m)||['treasure','badge'].includes(it.category))return false
  if(it.effect.kind==="revive")return !m.hp
  if(!m.hp)return false
  if(it.effect?.kind==='teachMove'||it.effect?.kind==='abilityPatch')return false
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
  if(this.isStaminaDrink(id))return
  if(this.buried(p)||!this.usable(p,m,id))return
  const e=this.d.itemsById.get(id).effect
  if(e.kind==='nature'&&!this.d.natures.includes(nature))return
  if(!p.fight&&!this.round&&p.busy?.kind==='search')this.cancelAction(p)
  const before=m.hp
  const edge=this.evolutions(p,m,id)[0]
  if(e.kind==='nature'){
   if(!this.d.natures.includes(nature))return
   m.nature=nature
   this.refresh(m)
  }else if(e.kind==='wildLure')p.lure=true
  else if(e.kind==='attackMode')m.physical=!m.physical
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
   const scene={kind:'heal',uid:m.uid,seat:p.i,owner:p.name,itemName:itemObj.nameKo,itemIcon:itemObj.icon,spec:m.spec,before,after:m.hp,max:m.max,audience:this.round?this.players.map(x=>x.i):p.fight.players.map(x=>x.i)}
   this.scenes.push(scene)
  }else if(m.hp>before){
   this.scenes.push({kind:'heal',uid:m.uid,audience:p.fight?p.fight.players.map(member=>member.i):[p.i]})
  }
  this.noise(p,'manualItemCompleted')
  if(this.observed(p)&&m.hp<=before)this.note(this.d.itemsById.get(id).nameKo+' 사용',null,p)
 }
 equip(p,m,id,interruptSearch=false){
  if(p.busy&&p.busy.kind!=='search'||p.fight||this.inPresentation(p)||p.regionEvent||this.round||!p.team.includes(m))return false
  if(id&&(!p.bag[id]||!this.d.itemsById.get(id)?.held))return false
  if(m.harvestedBerry){if(id)return false;m.held=null;m.harvestedBerry=false;return true}
  if((!id||m.held)&&count(p)>=(id?25:24))return false
  const mega=id&&this.d.megasByStoneId?.get(id)
  if(mega&&mega.baseId===(m.baseSpec?.id||m.spec.id)&&p.team.some(x=>x!==m&&x.megaForm)){
   if(this.observed(p))this.note('한 파티에는 메가진화 포켓몬을 최대 1마리만 둘 수 있다!','error',p)
   return false
  }
  if(id&&p.team.some(x=>x!==m&&x.held===id)){
   if(this.observed(p))this.note('같은 파티에는 동일한 지닌물건을 중복 장착할 수 없다!','error',p)
   return false
  }
  if(interruptSearch&&p.busy?.kind==='search')this.cancelAction(p)
  if(id)this.consume(p,id)
  if(m.held)this.add(p,m.held)
  m.held=id
  m.harvestedBerry=false
  m.healAt=this.time+15000
  if(id==='shed-shell')delete m.status.trap
  this.applyMegaState(p,m)
  return true
 }
 noise(p,kind){
  if(this.isSpecialHidden(p))return
  const chance=this.g.noise.chance[kind]??1
  const a=this.fieldAbility(p),w=p.region.weather
  const quiet=(a==='sand-veil'&&w==='sand'||a==='snow-cloak'&&['snow','blizzard'].includes(w))?.5:1
  if(chance<1&&this.random()>=chance*(p.hidden>this.time?.2:1)*quiet)return
  let active=this.noises.find(n=>n.player===p.i&&n.region===p.region)
  if(!active){active={player:p.i,region:p.region,recipients:{},until:this.time};this.noises.push(active)}
  for(const q of this.alive){
   const radius=q.region.weather==='sand'&&!['sand-rush','overcoat','cloud-nine','air-lock'].includes(this.fieldAbility(q))?0:1
   if(q.region===p.region||radius&&p.region.neighborIds.includes(q.region.id))
    active.recipients[q.i]=this.time+(this.fieldAbility(q)==='keen-eye'?15000:10000)
  }
  active.until=Math.max(this.time,...Object.values(active.recipients))
 }
 order(p,kind,target,item,amount=1){
  if(kind==='give')return this.equip(p,target,item,true)
  const previous=p.message
  const ok=this.action(p,kind,target,item,true,amount)
  if(!ok&&p.message===previous)this.note('지금은 실행할 수 없다.',null,p)
  return ok
 }
 swapParty(p,from,to){
  if(this.done||this.round||p.fight||this.inPresentation(p)||p.regionEvent||this.buried(p)||p.busy&&p.busy.kind!=='search'||from===to)return false
  if(!p.team[from]||to<0||to>=6||p.team[from].status.trap||p.team[to]?.status.trap)return false
  if(from===0||to===0){
   const target=p.team[from===0?to:from]
   if(!target?.hp)return false
   return this.action(p,'leadSwap',target,null,true)
  }
  if(to>=p.team.length)p.team.push(p.team.splice(from,1)[0])
  else [p.team[from],p.team[to]]=[p.team[to],p.team[from]]
  return true
 }
 actionCost(kind,p=null){
  const base=(({search:this.g.stamina.searchCost,move:this.g.stamina.walkCost,stealth:this.g.stamina.stealthCost})[kind]||0)+(p&&kind==='search'&&p.region.weather==='sun'&&!['chlorophyll','cloud-nine','air-lock'].includes(this.fieldAbility(p))?2:0)
  if(!p||!base)return base
  const sw=this.activeDonut(p)
  if(sw?.kind==='sturdy')return Math.floor(base*.75)
  if(sw?.kind==='swift')return Math.floor(base*1.25)
  return base
 }
 actionCharge(a,completed=false){
  if(!a||a.settled)return 0
  return completed?(a.cost||0)*2:0
 }
 cancelAction(p,completed=false){
  const a=p.busy
  if(!a)return null
  p.stamina2=Math.max(0,p.stamina2-this.actionCharge(a,completed))
  if(a.kind==='fieldSkill'&&a.priorRestMode)p.restMode=a.priorRestMode
  a.settled=true;p.busy=null;p.restEpoch++
  return a
 }
 setRest(p,mode='manual'){
  if(this.done||this.round||p.fight||this.inPresentation(p)||p.regionEvent||!living(p).length||p.busy&&p.busy.kind!=='search'||!['auto','manual'].includes(mode))return false
  this.cancelAction(p);p.restMode=mode;p.restEpoch++
  return true
 }
 resume(p){return this.action(p,'search',null,null,true)}
 inPresentation(p){return (p?.presentationUntil||0)>this.time}
  availableStamina(p){return Math.max(0,p.stamina2)}
 staminaWait(p,cost){const dry=!this.buried(p)&&this.fieldAbility(p)==='dry-skin'&&p.region.weather==='sun';const needed=cost*2-this.availableStamina(p);const key=[p.restEpoch,p.team[0]?.uid,this.buried(p)?null:this.fieldAbility(p),p.region.weather].join('/');return Math.max(0,Math.ceil((needed*5-(dry&&p.restFieldKey===key?p.restFraction||0:0))/(dry?4:5)))*this.g.clock.stepMs}
 resting(p){return !!(p.restMode&&p.restMode!=='none'&&!p.busy&&!p.fight&&!this.inPresentation(p)&&!p.regionEvent&&!this.round&&!this.done&&living(p).length)}
 action(p,kind,target,item,interruptSearch=false,amount=1){
  if(this.finalPending&&!this.round&&!(kind==='move'&&target&&!target.closed))return false
  if(this.buried(p))return false
  if(this.done||this.round||p.regionEvent||p.busy&&!(interruptSearch&&p.busy.kind==='search')||p.fight||this.inPresentation(p)||!total(p))return false
  let duration=this.g.actions.definitions[kind]?.durationMs
  if(kind==='move'&&(!target||!p.region.neighborIds.includes(target.id)||p.bound>this.time&&!p.region.closed))return false
  if(kind==='leadSwap'&&(!p.team.includes(target)||!target.hp||target===p.team[0]||p.team[0]?.status.trap||target.status.trap))return false
  if(kind==='useItem'){
   if(!this.usable(p,target,item))return false
   const it=this.d.itemsById.get(item)
   duration=it.manualUseMs||it.alternateUse?.manualUseMs||it.berryUseMs
  }
  if(!duration)return false
  const drink=kind==='useItem'&&this.isStaminaDrink(item)
  if(drink&&(amount!==1||target!=null&&target!==p.team[0]))return false
  if(!this.tutorialScripted&&!drink)duration=this.fieldDuration(p,kind,duration)
  const cost=this.actionCost(kind,this.tutorialScripted?null:p)
  if(this.availableStamina(p)<cost*2){
   if(kind==='search'&&!p.busy&&p.restMode==='none')this.setRest(p,'auto')
   if(this.observed(p))this.note('스태미너 부족 · '+cost+' 필요 · 휴식 '+(this.staminaWait(p,cost)/1000).toFixed(1)+'초',null,p)
   return false
  }
  this.cancelAction(p)
  if(cost||drink)p.restMode='none'
  p.restEpoch++
  p.busy={kind,target,item,amount:Math.max(1,Math.floor(amount||1)),start:this.time,end:this.time+duration,cost,settled:false,fieldOwnerUid:p.team[0]?.uid,fieldAbilityId:this.fieldAbility(p),startWeather:p.region.weather}
  return true
 }
 complete(p){
  const a=p.busy
  if(a?.kind==='useItem'&&this.isStaminaDrink(a.item)){
   if(a.settled||this.time<a.end)return
   const valid=this.drinkAvailable(p,a.item)&&a.amount===1
   this.cancelAction(p,valid)
   if(valid&&this.consume(p,a.item)){
    const item=this.d.itemsById.get(a.item)
    p.stamina2=Math.min(this.maxStamina2(p),p.stamina2+2*item.effect.amount)
    if(p.stats)p.stats.itemsUsed++
    this.noise(p,'manualItemCompleted')
    if(this.observed(p))this.note(item.nameKo+' 사용 · 스태미너 회복',null,p)
   }
   return
  }
  if(a?.kind==='eatHeld'){this.cancelAction(p,true);this.consumeHeldBerry(p,a.uid,a.item);return}
  if(a?.kind==='fieldSkill'&&!this.fieldSkillPlan(p,p.team.find(m=>m.uid===a.uid),a.skillId,a.targetRegionId,true)){this.cancelAction(p);return}
  this.cancelAction(p,true)
  if(!a)return
  if(a.kind==='fieldSkill'){this.completeFieldSkill(p,a);return}
  if(a.kind==='move'){
   if(p.stats)p.stats.moves++
   {p.traces.clear();for(const u of this.players)u.traces.delete(p);p.region=a.target;if(a.briney)p.stamina2=Math.min(this.maxStamina2(p),p.stamina2+50);this.onRegionEnter(p,a.target);this.noise(p,'moveArrival');if(this.observed(p))this.note(p.region.nameKo+(a.briney?'에 도착했다! (바닷바람 휴식 · 스태미너 +25)':'에 도착했다!'),null,p)}
  }else if(a.kind==='leadSwap'){
   const i=p.team.indexOf(a.target)
   if(i>0&&a.target.hp&&!a.target.status.trap&&!p.team[0]?.status.trap){[p.team[0],p.team[i]]=[p.team[i],p.team[0]];this.fieldEntry(p)}
  }else{
   if(a.kind==='useItem')this.use(p,a.target,a.item,undefined,a.amount||1)
   else if(a.kind==='stealth'){p.hidden=this.time+30000;if(this.observed(p))this.note('몸을 숨겼다! 30초 동안 발견 확률이 낮아진다.',null,p)}
   else{
    if(p.stats)p.stats.searches++
    this.search(p,a)
   }
  }
 }
 isRaidZone(z){return !!(this.gmaxRaid&&this.gmaxRaid.mon?.hp>0&&this.gmaxRaid.region===z)}
 search(p,action=null){
  if(this.tutorialScripted&&typeof this.tutorialSearchHook==='function'){this.tutorialSearchHook(p);return}
  if(this.finalPending)return
  if(this.buried(p))return
  const ability=this.completedAbility(p,action)
  if(ability==='pickup')this.pickupRoll(p,p.team[0],this.g.field.pickupSearch)
  if(ability==='honey-gather')this.honeyRoll(p,p.team[0],.05)
  this.xp(p,phase(this.g.exploration.xp.baseByElapsed,this.time)[1])
  const z=p.region
  if(this.isRaidZone(z)){
   if(this.observed(p))this.note('폭주 거다이맥스 레이드 진행 중! 거다이맥스 보스에게 도전하세요.',null,p)
   return
  }
  const pvpGrace=this.g.actions?.initialPvpProtectionMs??90000
  if(!(p.rest>this.time)&&this.time>=pvpGrace&&p.hidden<=this.time&&!this.isSpecialHidden(p)){
   const hit=this.alive.filter(q=>{
    if(p===q||q.rest>this.time||q.fight||this.inPresentation(q)||q.regionEvent?.kind==='captureSwap'||this.buried(q)||q.region!==z)return false
    const baseDiscover=this.g.pvp?.discovery?.chanceByElapsed?phase(this.g.pvp.discovery.chanceByElapsed,this.time)[1]:(this.g.pvp?.discovery?.chancePerCandidate??.25)
    const chance=p.traces.has(q)?(q.traces.has(p)?.9:.65):baseDiscover
    let detect=chance
    if(this.isSpecialHidden(q))detect*=(ability==='infiltrator'?.25:.08)
    else if(q.hidden>this.time)detect*=(ability==='infiltrator'?.6:.2)
    if(this.activeScent(p)?.kind==='passionate')detect*=1.6
    if(this.activeScent(q)?.kind==='passionate')detect*=1.6
    if(this.activeScent(q)?.kind==='gentle')detect*=.4
    return this.random()<detect
   })
   if(hit.length){const seen=hit.filter(q=>p.traces.has(q));return this.encounter(p,this.pick(seen.length?seen:hit))}
  }
  const pool=this.wild.filter(m=>m.region===z&&m.hp&&!m.lock&&m.expiry>this.time)
  const event=pool.find(m=>m.event)
  const eventPresent=this.wild.some(m=>m.event&&m.region===z&&m.hp&&m.expiry>this.time)
  if(this.time>=30000&&!eventPresent&&!p.regionEvent&&this.tryRegionEvent(p,z))return
  const localVillains=(this.villains||[]).filter(v=>v.region===z&&!v.lock&&!(v.fleeCd?.[p.i]>this.time)&&living(v).length)
  if(this.time>=45000&&!eventPresent&&localVillains.length&&this.random()<.35)return this.encounterVillain(p,this.pick(localVillains))
  const known=eventPresent?[]:pool.filter(m=>p.traces.has(m)&&!m.event);if(known.length&&this.random()<.65){const w=this.pick(known);this.prepareWild(p,w,ability);return this.encounter(p,null,w)}
  let result=this.key(this.fieldSearchWeights(p,ability,!eventPresent))
  if(eventPresent&&!event&&result.startsWith('wild'))result=result.replace('wild','loot')
  const rare=result.endsWith('Rare')
  if(result.startsWith('wild')){
   const ordinary=eventPresent?[]:pool.filter(m=>!m.event)
   const tier=ordinary.filter(m=>['rare','apex'].includes(m.spec.rarity)===rare)
   const wild=event||this.selectFieldWild(p,tier.length?tier:ordinary,ability)
   if(!wild)result='empty'
   if(wild&&(!event&&['intimidate','keen-eye'].includes(ability)&&wild.level<=p.team[0].level-5&&this.random()<.5)){result='lootCommon'}
   else if(wild){if(!wild.event&&!wild.ub&&!wild.sycamore&&p.depletedRegions)delete p.depletedRegions[z.id];this.prepareWild(p,wild,ability);return this.encounter(p,null,wild)}
  }
  if(result.startsWith('loot')){
   const inMegaSpot=this.faction?.id==='flare'&&this.megaSpot&&this.time<this.megaSpot.until&&this.megaSpot.regionId===z.id
   const stoneChance=(this.megaDropChance??.025)*(inMegaSpot?3:1)
   if(this.time>=60000&&count(p)<24&&this.random()<stoneChance){
    const stone=this.pickSmartMegaStone(p,z)
    if(stone){
     this.noise(p,'itemFound')
     this.add(p,stone)
     if(this.observed(p))this.scenes.push({kind:'loot',id:stone,audience:[p.i]})
     return
    }
   }
   if(this.soloStage1()){
    const id=this.regionalDrop(z,result==='lootRare'?'rare':'common',this.time,{direct:true})
    if(id){
     this.noise(p,'itemFound')
     const fits=count(p)<24
     this.add(p,id)
     if(this.observed(p)&&fits)this.scenes.push({kind:'loot',id,audience:[p.i]})
     return
    }
   }
   const drop=this.soloStage1()?null:(this.weighted(z.drops[result==='lootRare'?'rare':'common'].filter(e=>e.minElapsedMs<=this.time))||this.weighted(z.drops.common.filter(e=>e.minElapsedMs<=this.time)))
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
  const hasOrdinaryWild=pool.some(m=>!m.event)
  if(result==='empty'&&!eventPresent&&!hasOrdinaryWild){
   p.depletedRegions??={}
   p.depletedRegions[z.id]=this.stage||1
   if(this.observed(p))this.note('이 지역에서는 더 이상 야생 포켓몬의 기척이 느껴지지 않는다…',null,p)
  }else if(this.observed(p))this.note('흔적을 찾지 못했다',null,p)
 }
 partyEvolutionStones(p){
  const out=[]
  for(const m of p?.team||[]){
   if(!m||m.megaForm)continue
   const edges=this.d.evolutionsByFrom.get(m.spec.id)||[]
   for(const e of edges){
    const id=e.itemId
    if(!id||!id.endsWith('-stone'))continue
    const stone=this.d.itemsById.get(id)
    if(!stone||stone.category!=='evolution')continue
    if(e.condition?.gender&&e.condition.gender!==m.gender)continue
    if(e.minLevel!=null&&e.minLevel>m.level)continue
    out.push({mon:m,stoneId:id,stone})
   }
  }
  return out
 }
 tryRegionEvent(p,z){
  p.eventCd??={}
  const ready=k=>(p.eventCd[k]||0)<=this.time
  if(z.id==='hospital'&&ready('nurseJoy')&&p.team.some(m=>!m.hp||m.hp<m.max||Object.keys(m.status).length)&&this.random()<.22){
   p.regionEvent={
    kind:'nurseJoy',regionId:z.id,deadline:this.time+12000,
    npcName:'간호순',npcSprite:'sprites/trainers/nurse-joy.png',
    companionSprite:'sprites/gen5ani/audino.webp',companionFallback:'sprites/gen5/audino.png',
    title:'폐병원의 간호순',
    quote:'“어머, 포켓몬들이 많이 지쳤네요! 낡은 회복장치지만 한 마리쯤은 치료해 드릴 수 있어요.”',
    text:'간호순과 낡은 포켓몬 회복장치를 발견했다. 상태가 나빠 한 마리의 포켓몬만 사용할 수 있을 것 같다.'
   }
   this.cancelAction(p);p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
   if(this.observed(p))this.note('폐병원 · 간호순과 다부니를 만났다!','menu',p)
   return true
  }
  if(z.id==='laboratory'&&ready('sycamore')&&!p.sycamoreDone&&living(p).length&&this.time>=120000&&this.random()<.22){
   p.regionEvent={
    kind:'sycamore',regionId:z.id,deadline:this.time+12000,
    npcName:'플라타느 박사',npcSprite:'sprites/trainers/sycamore.png',
    title:'플라타느 박사의 시험',
    quote:'“봉주르! 메가진화의 신비를 시험해 볼 생각 없나? 내 메가진화 포켓몬과 승부해 이기면 메가스톤을 주지!”',
    text:'플라타느 박사가 메가진화 포켓몬으로 배틀을 신청해 왔다! 승리 시 메가스톤(없다면 박사의 메가진화 포켓몬+스톤)을 획득한다.'
   }
   this.cancelAction(p);p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
   if(this.observed(p))this.note('연구소 · 플라타느 박사를 만났다!','menu',p)
   return true
  }
  if(z.id==='mine'&&ready('steven')&&living(p).length&&this.random()<.16){
   const matches=this.partyEvolutionStones(p)
   const preferred=matches.filter(x=>!(p.bag[x.stoneId]>0))
   const match=preferred.length?this.pick(preferred):matches.length?this.pick(matches):null
   if(match){
    p.regionEvent={
     kind:'steven',regionId:z.id,deadline:this.time+15000,
     npcName:'성호',npcSprite:'sprites/trainers/steven.png',
     title:'광산의 성호',hasStone:true,stoneId:match.stoneId,targetMonName:match.mon.spec.nameKo,
     quote:`“안녕? 이 광산에서 희귀한 돌을 찾고 있었거든. 어라, ${match.mon.spec.nameKo}에게 딱 맞는 ${match.stone.nameKo}이(가) 있는데 받아줄래?”`,
     text:`성호가 ${match.mon.spec.nameKo}의 진화에 필요한 ${match.stone.nameKo}을(를) 건네려 한다.`
    }
   }else{
    p.regionEvent={
     kind:'steven',regionId:z.id,deadline:this.time+12000,
     npcName:'성호',npcSprite:'sprites/trainers/steven.png',
     title:'광산의 성호',hasStone:false,stoneId:null,giftItemId:'nugget',targetMonName:null,
     quote:'“안녕? 네 파티엔 돌로 진화하는 포켓몬이 없구나. 대신 광산에서 주운 금구슬 하나라도 받아 둘래?”',
     text:'돌 진화 포켓몬이 없어 성호가 대신 금구슬(200 P 환금)을 건네려 한다.'
    }
   }
   this.cancelAction(p);p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
   if(this.observed(p))this.note('광산 · 성호를 만났다!','menu',p)
   return true
  }
  if(z.id==='laboratory'&&ready('labTerminal')&&living(p).length&&this.random()<.14){
   p.regionEvent={kind:'labTerminal',regionId:z.id,deadline:this.time+10000,title:'연구 실험 단말기',text:'미완성 실험 단말기를 발견했다! 파티 경험치를 획득할 수 있다.'}
   this.cancelAction(p);p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
   if(this.observed(p))this.note('연구소 · 실험 단말기를 발견했다!','menu',p)
   return true
  }
  if(z.id==='temple'&&ready('abilityNpc')&&living(p).length&&this.random()<.16){
   p.regionEvent={
    kind:'abilityNpc',regionId:z.id,deadline:this.time+15000,
    npcName:'월로',npcSprite:'sprites/trainers/volo.png',
    title:'고대 신전의 월로',
    quote:'“고대의 신전에서 만나다니 기묘한 인연이군요. 원하신다면 포켓몬이 잠재운 본래의 특성을 깨워 드릴까요?”',
    text:'포켓몬 1마리의 일반 특성을 변경할 수 있다. (숨겨진 특성·메가 상태 불가)'
   }
   this.cancelAction(p);p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
   if(this.observed(p))this.note('고대 신전 · 월로를 만났다!','menu',p)
   return true
  }
  if(z.id==='cemetery'&&ready('hexManiac')&&this.random()<.18){
   const isSolo=!!this.soloStage1()
   p.regionEvent={
    kind:'hexManiac',regionId:z.id,deadline:this.time+15000,price:100,itemId:isSolo?'moomoo-milk':'full-restore',soloHeal:isSolo,
    npcName:'오컬트 마니아',npcSprite:'sprites/trainers/hexmaniac-gen6.png',
    title:'공동묘지의 오컬트 마니아',
    quote:isSolo?'“후후후… 갓 짜낸 신선한 튼튼밀크인데… 하나 사지 않을래?”':'“후후후… 갓 짜낸 신선한 특제 회복약인데… 하나 사지 않을래?”',
    text:isSolo?'튼튼밀크(스태미너 +80) 1개 + 생존 파티 전원 HP 20% 즉시 회복 (100 P).':'풀회복약 1개를 100 P라는 저렴한 가격에 판매하고 있다.'
   }
   this.cancelAction(p);p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
   if(this.observed(p))this.note('공동묘지 · 오컬트 마니아를 만났다!','menu',p)
   return true
  }
  if(z.id==='coast'&&ready('ansha')&&living(p).length&&this.anshaBerries(p).length&&this.random()<.18){
   p.regionEvent={
    kind:'ansha',regionId:z.id,deadline:this.time+15000,
    npcName:'안샤',npcSprite:'sprites/trainers/ansha-cook.png',
    title:'해안의 안샤',
    quote:'“안녕하세요! 저는 안샤예요. 나무열매 하나만 나눠 주시면 달콤하고 특별한 도넛을 구워 드릴게요!”',
    text:'나무열매 1개를 건네면 5분간 버프를 주는 도넛 3종(강인·신속·눈썰미) 중 하나를 랜덤하게 먹는다.'
   }
   this.cancelAction(p);p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
   if(this.observed(p))this.note('해안 · 안샤를 만났다!','menu',p)
   return true
  }
  if(z.id==='harbor'&&ready('briney')&&this.brineyTargets(p).length&&this.random()<.18){
   p.regionEvent={
    kind:'briney',regionId:z.id,deadline:this.time+15000,
    npcName:'하기 노인',npcSprite:'sprites/trainers/mrbriney.png',
    companionSprite:'sprites/gen5ani/wingull.gif',companionFallback:'sprites/gen5/wingull.png',companionSize:'flying',
    title:'항구의 하기 노인과 피코',
    quote:'“피코와 함께라면 바다 건너 어느 곳이든 금방이지! 어디로 태워다 줄까?”',
    text:'바다와 맞닿은 열린 지역 한 곳으로 빠르게(1.5초, 스태미너 0) 이동하며 도착 시 스태미너 +25를 회복한다.'
   }
   this.cancelAction(p);p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
   if(this.observed(p))this.note('항구 · 하기 노인과 갈모매 피코를 만났다!','menu',p)
   return true
  }
  if(z.id==='lake'&&ready('lana')&&living(p).length&&this.baitItems(p).length&&this.random()<.18){
   p.regionEvent={
    kind:'lana',regionId:z.id,deadline:this.time+15000,
    npcName:'수련',npcSprite:'sprites/trainers/lana.png',
    title:'호수의 수련',
    quote:'“안녕, 호수가 참 잔잔하지? 나랑 같이 낚시하지 않을래? 미끼가 좋을수록 희귀한 물타입 포켓몬이 낚일 거야.”',
    text:'도구 1개를 미끼로 낚시한다. 낚은 개체는 도주 불가·포획률 +20%·경험치 1.35배이며 미끼 등급에 따라 고종족값 물타입과 지닌 도구가 등장한다.'
   }
   this.cancelAction(p);p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
   if(this.observed(p))this.note('호수 · 수련을 만났다!','menu',p)
   return true
  }
  if(z.id==='power-plant'&&ready('canari')&&this.random()<.18){
   p.regionEvent={
    kind:'canari',regionId:z.id,deadline:this.time+15000,started:false,
    npcName:'카나리',npcSprite:'sprites/trainers/canari.png',
    title:'발전소의 카나리',
    quote:'“하~이! 전기 타입 스트리머 카나리야! 내 전기 포켓몬 O/X 퀴즈 3문제에 도전해 볼래? 맞힌 개수만큼 카나리 인형을 줄게!”',
    text:'전기 타입 포켓몬 O/X 퀴즈(하→중→상 순, 각 10초 제한). 틀리면 즉시 종료되며 맞힌 개수만큼 카나리 인형(150 P) 지급.'
   }
   this.cancelAction(p);p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
   if(this.observed(p))this.note('발전소 · 카나리를 만났다!','menu',p)
   return true
  }
  if(z.id==='desert'&&ready('caraliss')&&this.caralissItems(p).length&&this.random()<.18){
   p.regionEvent={
    kind:'caraliss',regionId:z.id,deadline:this.time+15000,
    npcName:'모젤란',npcSprite:'sprites/trainers/caraliss.png',
    title:'사막의 모젤란',
    quote:'“어머, 화석 복원 장치 개조가 대성공했지 뭐예요! 소모품 말고 진귀한 도구를 하나 맡겨 보시면 깜짝 놀랄 도구로 복원해 드릴게요!”',
    text:'소모품이 아닌 도구 1개를 맡기면 50% 동 가치, 20% 고 가치, 20% 저 가치 랜덤 도구로 복원되며 10% 확률로 소멸한다.'
   }
   this.cancelAction(p);p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
   if(this.observed(p))this.note('사막 · 모젤란을 만났다!','menu',p)
   return true
  }
  if(z.id==='volcano'&&ready('kiawe')&&living(p).length&&this.random()<.18){
   const maxLv=Math.max(...p.team.map(m=>m.level))
   const canDance=p.team.some(m=>m.hp>0&&m.level<maxLv)
   p.regionEvent={
    kind:'kiawe',regionId:z.id,deadline:this.time+15000,canDance,maxLv,
    npcName:'키아웨',npcSprite:'sprites/trainers/kiawe.png',
    title:'화산의 키아웨',
    quote:canDance?`“화산의 열기가 느껴지시나요? 저와 함께 열정의 춤을 출 포켓몬을 골라 주세요! 체력 35%와 스태미너 30이 소모되지만, Lv.${maxLv}까지 끌어올리고 주력 노력치도 +40 키워 드리겠습니다!”`:'“오오, 이미 모든 포켓몬이 정점의 열기를 품고 계시군요! 다음 기회에 함께 춤춰요!”',
    text:canDance?`고른 포켓몬을 파티 최고 레벨(Lv.${maxLv})까지 성장시키고 주력 노력치를 +40 부여한다. (대상 최대 HP 35% · 스태미너 30 소모)`:'모든 생존 포켓몬이 이미 최고 레벨이라 춤을 출 수 없다.'
   }
   this.cancelAction(p);p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
   if(this.observed(p))this.note('화산 · 키아웨를 만났다!','menu',p)
   return true
  }
  if(z.id==='ruins'&&this.random()<.09){
   const mural=this.ensureRuinsMural()
   if(mural&&mural.revealedCount<9){
    p.regionEvent={
     kind:'cynthia',regionId:z.id,deadline:this.time+15000,restoring:false,progress:0,elapsed:0,
     npcName:'난천',npcSprite:'sprites/trainers/cynthia.png',
     title:'고대 유적의 난천',
     quote:'“이 벽화, 곧 섬에 나타날 전설의 포켓몬을 새겨 둔 것 같아. 지금 '+mural.revealedCount+'/9조각이 드러났어… 잠시만 함께 복원해 볼래?”',
     text:'고대 벽화 복원 돕기(3초, 중간 취소 가능). 완료 시 공유 벽화 +1칸 + 개인 보상(탐색 XP 2배·60P, 9/9 완성 시 +120P 및 등장지 선행 확인).'
    }
    this.cancelAction(p);p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
    if(this.observed(p))this.note('고대 유적 · 난천을 만났다!','menu',p)
    return true
   }
  }
  if(z.id==='plaza'&&ready('ballguy')&&this.random()<.16){
   const balls=this.stage>=5?['ultra-ball','ultra-ball','ultra-ball']:this.stage>=3?['great-ball','great-ball','ultra-ball']:['poke-ball','poke-ball','great-ball']
   p.regionEvent={
    kind:'ballguy',regionId:z.id,deadline:this.time+15000,balls,
    npcName:'볼가이',npcSprite:'sprites/trainers/ballguy.png',
    title:'중앙 광장의 볼가이',
    quote:'“볼~가이! 열심히 모험하는 트레이너에게 이 특제 볼 세트를 선물할게볼!”',
    text:'볼가이가 몬스터볼 세트를 무료로 건네려 한다. ('+balls.map(id=>this.d.itemsById.get(id)?.nameKo||id).join(', ')+')'
   }
   this.cancelAction(p);p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
   if(this.observed(p))this.note('중앙 광장 · 볼가이를 만났다!','menu',p)
   return true
  }
  if(z.id==='forest'&&ready('cheryl')&&living(p).length&&this.random()<.16){
   p.regionEvent={
    kind:'cheryl',regionId:z.id,deadline:this.time+15000,
    npcName:'모미',npcSprite:'sprites/trainers/cheryl.png',
    companionSprite:'sprites/gen5ani/blissey.webp',companionFallback:'sprites/gen5/blissey.png',companionSize:'large',
    title:'깊은 숲의 모미와 해피너스',
    quote:'“어머, 다친 포켓몬이 있네요. 저희 해피너스가 잠깐 쉬어갈 수 있게 돌봐 드릴게요.”',
    text:'생존 파티 전원의 HP를 25% 회복하고 경험치 +40을 얻는다.'
   }
   this.cancelAction(p);p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
   if(this.observed(p))this.note('깊은 숲 · 모미와 해피너스를 만났다!','menu',p)
   return true
  }
  if(z.id==='meadow'&&ready('elm')&&!p.pendingEgg&&living(p).length&&this.random()<.16){
   p.regionEvent={
    kind:'elm',regionId:z.id,deadline:this.time+15000,
    npcName:'공박사',npcSprite:'sprites/trainers/elm.png',
    companionSprite:'sprites/gen5/egg.png',companionFallback:'sprites/itemicons/mystery-egg.png',companionSize:'small',
    title:'초원의 공박사',
    quote:'“아, 마침 잘 왔네! 연구 중 발견한 귀한 알인데, 2분 정도 데리고 다니면 분명 멋진 포켓몬이 태어날 거야.”',
    text:'희귀 등급 확정 포켓몬 알을 1개 받는다. (2분 뒤 Lv.1로 부화)'
   }
   this.cancelAction(p);p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
   if(this.observed(p))this.note('초원 · 공박사를 만났다!','menu',p)
   return true
  }
  if(z.id==='flower-field'&&ready('erika')&&living(p).length&&this.random()<.18){
   const hasGrass=p.team.some(m=>this.activeTypes(m).includes('grass')||m.spec.types.includes('grass'))
   const durationMs=hasGrass?300000:150000
   p.regionEvent={
    kind:'erika',regionId:z.id,deadline:this.time+15000,hasGrass,durationMs,
    npcName:'민화',npcSprite:'sprites/trainers/erika.png',
    title:'꽃밭의 민화',
    quote:hasGrass?'“어머, 싱그러운 풀타입 포켓몬과 함께 계시군요. 꽃향기로 만든 향수 하나를 골라 보시겠어요?”':'“어머, 풀타입 포켓몬은 없으시네요. 그래도 가볍게 즐기실 수 있게 향수를 조금만 나눠 드릴게요.”',
    text:hasGrass?'향기로운(야생 경험치 +20%)·정열적인·부드러운 향기 중 하나를 선택해 5분간 버프를 받는다.':'풀타입이 없어 절반 지속시간(2분 30초)으로 향기 버프를 받는다.'
   }
   this.cancelAction(p);p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
   if(this.observed(p))this.note('꽃밭 · 민화를 만났다!','menu',p)
   return true
  }

  if(z.id==='snowfield'&&ready('brycen')&&living(p).length&&this.random()<.18){
   p.regionEvent={
    kind:'brycen',regionId:z.id,deadline:this.time+15000,
    npcName:'담죽',npcSprite:'sprites/trainers/brycen.png',
    title:'설산의 담죽',
    quote:'“눈보라 속에서도 흔들리지 않는 마음을 지녔는가? 내 얼음 타입 포켓몬들과 겨뤄 보겠나.”',
    text:'평균 레벨 스케일링된 담죽의 얼음 파티와 배틀한다. 승리 시 +220 P 및 최대 스태미너 +20, 즉시 스태미너 +20 회복.'
   }
   this.cancelAction(p);p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
   if(this.observed(p))this.note('설산 · 담죽을 만났다!','menu',p)
   return true
  }
  if(z.id==='swamp'&&ready('janine')&&this.random()<.18){
   p.regionEvent={
    kind:'janine',regionId:z.id,deadline:this.time+15000,price:150,
    npcName:'도희',npcSprite:'sprites/trainers/janine.png',
    title:'독안개 늪의 도희',
    quote:'“후훗, 닌자의 비술이 필요하신가요? 150 P만 주시면 90초 동안 기척과 소음을 감춰 드릴게요.”',
    text:'150 P를 내면 90초간 특별 은신 상태에 돌입한다. (트레이너 조우 대폭 감소, 행동 소음 0, 탐색·야생 조우로 미해제)'
   }
   this.cancelAction(p);p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
   if(this.observed(p))this.note('독안개 늪 · 도희를 만났다!','menu',p)
   return true
  }
  if(z.id==='hideout'&&ready('nNpc')&&living(p).length&&this.random()<.18){
   const rarePool=this.d.pokemon.filter(m=>m.spawnSource==='ordinary'&&m.rarity==='rare'&&!m.legendary&&!m.mythical)
   const shuffled=[...rarePool]
   const offers=[]
   while(offers.length<3&&shuffled.length){
    const idx=Math.floor(this.random()*shuffled.length)
    offers.push(shuffled.splice(idx,1)[0].id)
   }
   const offerLevel=clamp(Math.round(p.team.reduce((s,m)=>s+m.level,0)/p.team.length),10,this.g.levelCurve.cap)
   p.regionEvent={
    kind:'nNpc',regionId:z.id,deadline:this.time+15000,offers,offerLevel,
    npcName:'N',npcSprite:'sprites/trainers/n.png',
    title:'비밀 아지트의 N',
    quote:'“여기 있는 세 친구는 내가 보호하던 소중한 포켓몬들이야. 네 동료 하나와 교환해 줄래? 거절한다면… 내 친구들과 함께 승부할게.”',
    text:'희귀 포켓몬 3종 중 1마리와 파티 포켓몬을 교환한다. 거절 시 이 3마리와 레벨 스케일링 배틀을 한다.'
   }
   this.cancelAction(p);p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
   if(this.observed(p))this.note('비밀 아지트 · N을 만났다!','menu',p)
   return true
  }
  if(z.id==='dojo'&&ready('moveTutor')&&living(p).length&&this.random()<.14){
   p.regionEvent={
    kind:'moveTutor',regionId:z.id,deadline:this.time+15000,
    npcName:'마스터드',npcSprite:'sprites/trainers/mustard-master.png',
    title:'격투 도장의 사범 마스터드',
    quote:'“오호, 패기가 넘치는 트레이너로군! 자네 포켓몬의 잠재력을 끌어낼 비전 기술 하나를 전수해 주지.”',
    text:'포켓몬 1마리에게 비자력기 1개를 가르칠 수 있다. (떠올림 미소비)'
   }
   this.cancelAction(p);p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
   if(this.observed(p))this.note('격투 도장 · 사범 마스터드를 만났다!','menu',p)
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
    if(this.observed(p))this.note('간호순의 회복장치 사용을 취소했다.',null,p)
    return true
   }
   const eligible=p.team.filter(m=>!m.hp||m.hp<m.max||Object.keys(m.status).length)
   let target=choice?.uid!=null?p.team.find(m=>m.uid===choice.uid):null
   if(target&&!eligible.includes(target))target=null
   if(!target){
    target=[...eligible].sort((a,b)=>Number(!b.hp)-Number(!a.hp)||a.hp/a.max-b.hp/b.max||b.level-a.level)[0]
   }
   if(!target)return false
   p.eventCd.nurseJoy=this.time+NPC_COOLDOWN_MS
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
    p.eventCd.labTerminal=this.time+30000
    if(this.observed(p))this.note('실험 단말기 조작을 취소했다.',null,p)
    return true
   }
   p.eventCd.labTerminal=this.time+120000
   this.xp(p,350)
   if(this.observed(p))this.note('실험 단말기 가동! 생존 파티 전원 +350 XP','ready',p)
   return true
  }
  if(ev.kind==='moveTutor'){
   if(choice?.kind==='cancel'||choice?.moveId==null){
    if(this.observed(p))this.note('기술 사범의 가르침을 보류했다.',null,p)
    return true
   }
   const m=p.team.find(x=>x.uid===choice.uid&&x.hp>0)
   p.regionEvent=ev
   const ok=m&&this.teachMove(p,m,choice.moveId,choice.slot??0,'npc')
   if(!ok)p.regionEvent=null
   return !!ok
  }
  if(ev.kind==='abilityNpc'){
   if(choice?.kind==='cancel'||!choice?.abilityId){
    if(this.observed(p))this.note('특성 도사의 의식을 보류했다.',null,p)
    return true
   }
   const m=p.team.find(x=>x.uid===choice.uid&&x.hp>0&&!x.megaForm)
   p.regionEvent=ev
   const ok=m&&this.changeAbility(p,m,choice.abilityId,'npc')
   if(!ok)p.regionEvent=null
   return !!ok
  }
  if(ev.kind==='hexManiac'){
   const price=ev.price||100,itemId=ev.itemId||'moomoo-milk'
   if(choice?.kind!=='buy'){
    if(this.observed(p))this.note('오컬트 마니아의 제안에서 조용히 물러났다.',null,p)
    return true
   }
   const itemObj=this.d.itemsById.get(itemId)
   const itemName=itemObj?.nameKo||itemId
   if(p.coins<price){
    if(this.observed(p))this.note('포인트가 부족해 '+itemName+'을(를) 사지 못했다. ('+price+' P 필요)',null,p)
    return false
   }
   p.eventCd.hexManiac=this.time+NPC_COOLDOWN_MS
   p.coins-=price
   if(p.stats)p.stats.coinsSpent+=price
   this.add(p,itemId,true)
   if(ev.soloHeal){
    for(const m of p.team)if(m.hp>0){
     m.hp=Math.min(m.max,m.hp+Math.max(1,Math.floor(m.max*.2)))
     this.syncHpForms(m,p)
    }
    const lead=p.team.find(m=>m.hp>0)
    if(lead&&this.observed(p))this.scenes.push({kind:'heal',uid:lead.uid,audience:[p.i]})
   }
   if(this.observed(p)){
    this.scenes.push({kind:'loot',id:itemId,audience:[p.i]})
    this.note('공동묘지 · 오컬트 마니아에게서 '+itemName+'을(를) '+price+' P에 구입했다!'+(ev.soloHeal?' (파티 HP 20% 회복)':''),'loot',p)
   }
   return true
  }
  if(ev.kind==='ansha'){
   const itemId=choice?.kind==='give'?choice.itemId:null
   if(!itemId||!this.anshaBerries(p).includes(itemId)){
    if(this.observed(p))this.note('안샤에게 나무열매를 건네지 않고 떠났다.',null,p)
    return true
   }
   p.eventCd.ansha=this.time+NPC_COOLDOWN_MS
   const given=this.d.itemsById.get(itemId)
   this.consume(p,itemId)
   const defs=[
    {kind:'sturdy',nameKo:'강인 도넛',desc:'5분간 스태미너 소모 -25%'},
    {kind:'swift',nameKo:'신속 도넛',desc:'5분간 이동·탐색 -25% · 소모 +25%'},
    {kind:'keen',nameKo:'눈썰미 도넛',desc:'5분간 희귀 도구 1.1배 · 희귀 야생 +10%'}
   ]
   const picked=this.pick(defs)
   p.donutBuff={...picked,endsAt:this.time+300000}
   if(picked.kind==='sturdy'){
    p.stamina2=Math.min(this.maxStamina2(p),p.stamina2+60)
   }
   if(this.observed(p)){
    this.note('해안 · '+given.nameKo+'을(를) 건넸다! '+picked.nameKo+' 완성! ('+picked.desc+(picked.kind==='sturdy'?' · 스태미너 +30':'')+')','ready',p)
   }
   return true
  }
  if(ev.kind==='briney'){
   const destId=choice?.kind==='sail'?choice.regionId:null
   const dest=destId&&this.brineyTargets(p).includes(destId)?this.zone.get(destId):null
   if(!dest){
    if(this.observed(p))this.note('하기 노인에게 인사를 남기고 항구에 머물렀다.',null,p)
    return true
   }
   p.eventCd.briney=this.time+NPC_COOLDOWN_MS
   p.restMode='none';p.restEpoch++
   p.busy={kind:'move',target:dest,item:null,amount:1,start:this.time,end:this.time+1500,cost:0,settled:false,briney:true}
   if(this.observed(p))this.note('항구 · 하기 노인의 배를 타고 '+dest.nameKo+'(으)로 출발! (1.5초)','move',p)
   return true
  }
  if(ev.kind==='lana'){
   const itemId=choice?.kind==='fish'?choice.itemId:null
   if(!itemId||!this.baitItems(p).includes(itemId)){
    if(this.observed(p))this.note('수련과의 낚시를 다음으로 미뤘다.',null,p)
    return true
   }
   p.eventCd.lana=this.time+NPC_COOLDOWN_MS
   const bait=this.d.itemsById.get(itemId),price=bait?.price||0
   this.consume(p,itemId)
   const [,min,max]=phase(this.g.wild.levelBands,this.time)
   const waterPool=this.d.pokemon.filter(m=>m.spawnSource==='ordinary'&&m.types.includes('water')&&!m.legendary&&!m.mythical)
   const bstOf=m=>m.bst||Object.values(m.baseStats||{}).reduce((a,b)=>a+b,0)
   let tierPool,heldPool,heldChance,bonusLv
   if(price>=400){
    tierPool=waterPool.filter(m=>bstOf(m)>=500)
    if(!tierPool.length)tierPool=waterPool.filter(m=>bstOf(m)>=450)
    heldPool=['leftovers','assault-vest','choice-band','choice-specs','choice-scarf','life-orb','focus-sash','rocky-helmet']
    heldChance=1;bonusLv=4
   }else if(price>=150){
    tierPool=waterPool.filter(m=>m.rarity==='rare'||bstOf(m)>=450)
    heldPool=['mystic-water','sitrus-berry','lum-berry','rocky-helmet','expert-belt','leftovers']
    heldChance=.8;bonusLv=3
   }else{
    tierPool=waterPool.filter(m=>m.stage<=1)
    heldPool=['mystic-water','sitrus-berry','lum-berry']
    heldChance=.5;bonusLv=2
   }
   heldPool=heldPool.filter(id=>this.d.itemsById.has(id))
   const fishHeld=heldPool.length&&this.random()<heldChance?this.pick(heldPool):null
   const chosen=this.pick(tierPool.length?tierPool:waterPool)
   if(!chosen)return false
   const lv=clamp(Math.max(min,Math.round((min+max)/2))+bonusLv,min,this.g.levelCurve.cap)
   const wildMon=Object.assign(this.create(chosen.id,lv,{held:fishHeld}),{region:p.region,expiry:this.time+180000,fished:true,wildNoFlee:true})
   if(this.observed(p))this.note('호수 · '+bait.nameKo+' 미끼로 '+chosen.nameKo+' (Lv.'+lv+')을(를) 낚아올렸다!'+(fishHeld?' ('+this.d.itemsById.get(fishHeld).nameKo+' 소지)':''),'battle',p)
   this.encounter(p,null,wildMon)
   return true
  }
  if(ev.kind==='caraliss'){
   const itemId=choice?.kind==='put'?choice.itemId:null
   if(!itemId||!this.caralissItems(p).includes(itemId)){
    if(this.observed(p))this.note('모젤란의 화석 복원 장치 사용을 보류했다.',null,p)
    return true
   }
   p.eventCd.caraliss=this.time+NPC_COOLDOWN_MS
   const input=this.d.itemsById.get(itemId),inPrice=input?.price||150
   this.consume(p,itemId)
   const candidates=this.d.items.filter(t=>t.id!==itemId&&!t.consumed&&t.category!=='badge'&&t.price>0)
   const roll=this.random()
   if(roll>=0.90){
    if(this.observed(p))this.note('사막 · 모젤란의 복원 장치가 오작동했다! '+input.nameKo+'이(가) 소멸했다…',null,p)
    return true
   }
   let tierLabel,pool
   if(roll<0.50){
    tierLabel='동 가치'
    pool=candidates.filter(t=>t.price>=inPrice*.6&&t.price<=inPrice*1.4)
    if(!pool.length)pool=[...candidates].sort((a,b)=>Math.abs(a.price-inPrice)-Math.abs(b.price-inPrice)).slice(0,8)
   }else if(roll<0.70){
    tierLabel='고 가치'
    pool=candidates.filter(t=>t.price>inPrice*1.25)
    if(!pool.length)pool=candidates.filter(t=>t.price>inPrice)
    if(!pool.length)pool=[...candidates].sort((a,b)=>b.price-a.price).slice(0,8)
   }else{
    tierLabel='저 가치'
    pool=candidates.filter(t=>t.price<inPrice*.75)
    if(!pool.length)pool=candidates.filter(t=>t.price<inPrice)
    if(!pool.length)pool=[...candidates].sort((a,b)=>a.price-b.price).slice(0,8)
   }
   const out=this.pick(pool.length?pool:candidates)
   if(!out)return false
   this.add(p,out.id,true)
   if(this.observed(p)){
    this.scenes.push({kind:'loot',id:out.id,audience:[p.i]})
    this.note('사막 · 복원 성공('+tierLabel+')! '+input.nameKo+' → '+out.nameKo,'loot',p)
   }
   return true
  }
  if(ev.kind==='canari'){
   if(choice?.kind==='start'&&!ev.started){
    p.eventCd.canari=this.time+NPC_COOLDOWN_MS
    const questions=['하','중','상'].map(t=>this.pick(CANARI_QUIZZES.filter(x=>x.tier===t)))
    p.regionEvent={...ev,started:true,questions,index:0,correct:0,deadline:this.time+10000,feedback:'',quote:`[Q1/3 · ${questions[0].tier}] ${questions[0].q}`}
    if(this.observed(p))this.note('발전소 · 카나리의 전기 포켓몬 O/X 퀴즈 시작! (하→중→상 순 · 문제당 10초 · 오답 시 즉시 종료)','menu',p)
    return true
   }
   if(choice?.kind==='answer'&&ev.started){
    const cur=ev.questions[ev.index]
    const isRight=choice.val===cur.a
    const correct=ev.correct+(isRight?1:0)
    const nextIdx=ev.index+1
    if(isRight&&nextIdx<ev.questions.length){
     const nextQ=ev.questions[nextIdx]
     p.regionEvent={...ev,index:nextIdx,correct,deadline:this.time+10000,feedback:'정답~!',quote:`정답~! [Q${nextIdx+1}/3 · ${nextQ.tier}] ${nextQ.q}`}
     if(this.observed(p))this.note('카나리: 정답~! 다음 문제! ('+(nextIdx+1)+'/3 · 난이도 '+nextQ.tier+')','ready',p)
     return true
    }
    if(correct===0){
     if(this.observed(p))this.note('발전소 · '+(choice.val===null?'시간 초과! ':'땡~! ')+'0개 정답으로 퀴즈 종료! 카나리는 아쉬워하며 떠났다.',null,p)
    }else{
     for(let i=0;i<correct;i++)this.add(p,'canari-doll',true)
     if(this.observed(p)){
      this.scenes.push({kind:'loot',id:'canari-doll',audience:[p.i]})
      if(isRight)this.note('발전소 · 전 문제(하·중·상) 올클리어! 카나리 인형 '+correct+'개 획득! (상점가 각 150 P)','loot',p)
      else this.note('발전소 · '+(choice.val===null?'시간 초과':'오답')+'으로 종료! 맞힌 '+correct+'문제 보상 카나리 인형 '+correct+'개 획득! (상점가 각 150 P)','loot',p)
     }
    }
    return true
   }
   if(this.observed(p))this.note('카나리의 퀴즈를 사양하고 발전소를 떠났다.',null,p)
   return true
  }
  if(ev.kind==='cheryl'){
   if(choice?.kind!=='rest'){
    if(this.observed(p))this.note('모미의 호의를 사양하고 떠났다.',null,p)
    return true
   }
   p.eventCd.cheryl=this.time+NPC_COOLDOWN_MS
   for(const m of p.team)if(m.hp>0){
    m.hp=Math.min(m.max,m.hp+Math.max(1,Math.floor(m.max*.25)))
    this.syncHpForms(m,p)
   }
   this.xp(p,40)
   const lead=p.team.find(m=>m.hp>0)
   if(this.observed(p)){
    if(lead)this.scenes.push({kind:'heal',uid:lead.uid,audience:[p.i]})
    this.note('깊은 숲 · 모미와 해피너스의 돌봄으로 파티 전원 체력 25% 회복 · +40 XP!','heal',p)
   }
   return true
  }
  if(ev.kind==='ballguy'){
   if(choice?.kind!=='take'){
    if(this.observed(p))this.note('볼가이에게 인사를 남기고 떠났다.',null,p)
    return true
   }
   p.eventCd.ballguy=this.time+NPC_COOLDOWN_MS
   const balls=ev.balls||['poke-ball','poke-ball','great-ball']
   let overflowCoins=0
   for(const bId of balls){
    if(count(p)<24)this.add(p,bId,true)
    else{
     const sell=this.d.itemsById.get(bId)?.sell||25
     p.coins+=sell;if(p.stats)p.stats.coinsEarned+=sell;overflowCoins+=sell
    }
   }
   this.noise(p,'itemFound')
   if(this.observed(p)){
    this.scenes.push({kind:'loot',id:balls[balls.length-1],audience:[p.i]})
    this.note('중앙 광장 · 볼가이에게서 볼 '+balls.length+'개를 선물받았다! ('+balls.map(id=>this.d.itemsById.get(id)?.nameKo||id).join(', ')+')'+(overflowCoins>0?' · 가방 초과분 +'+overflowCoins+' P 환산':''),'loot',p)
   }
   return true
  }
  if(ev.kind==='elm'){
   if(choice?.kind!=='take'||p.pendingEgg){
    if(this.observed(p))this.note('공박사의 알을 정중히 사양했다.',null,p)
    return true
   }
   const s0Pool=this.d.pokemon.filter(m=>m.spawnSource==='ordinary'&&m.rarity==='rare'&&m.stage===0&&!m.legendary&&!m.mythical)
   const fallbackPool=this.d.pokemon.filter(m=>m.spawnSource==='ordinary'&&m.rarity==='rare'&&!m.legendary&&!m.mythical)
   const chosen=this.pick(s0Pool.length?s0Pool:fallbackPool)
   if(!chosen)return false
   p.eventCd.elm=this.time+NPC_COOLDOWN_MS
   p.pendingEgg={speciesId:chosen.id,hatchAt:this.time+120000}
   if(this.observed(p))this.note('초원 · 공박사에게서 희귀 포켓몬 알을 받았다! (2분 뒤 Lv.1로 부화)','ready',p)
   return true
  }
  if(ev.kind==='erika'){
   const defs={
    fragrant:{kind:'fragrant',nameKo:'향기로운 향기',desc:'포켓몬 조우 확률 상승 · 야생 경험치 +20%'},
    passionate:{kind:'passionate',nameKo:'정열적인 향기',desc:'5분간 트레이너 탐색·발견 확률 상승'},
    gentle:{kind:'gentle',nameKo:'부드러운 향기',desc:'5분간 포켓몬·트레이너 조우 확률 하락'}
   }
   const picked=choice?.kind==='scent'?defs[choice.scent]:null
   if(!picked){
    if(this.observed(p))this.note('민화에게 인사를 남기고 꽃밭을 떠났다.',null,p)
    return true
   }
   const dur=ev.durationMs||(ev.hasGrass?300000:150000)
   p.eventCd.erika=this.time+NPC_COOLDOWN_MS
   p.scentBuff={...picked,endsAt:this.time+dur}
   if(this.observed(p))this.note('꽃밭 · 민화의 '+picked.nameKo+' 버프 획득! ('+(dur/1000)+'초 · '+picked.desc+')','ready',p)
   return true
  }
  if(ev.kind==='kiawe'){
   if(choice?.kind!=='dance'||!ev.canDance){
    if(this.observed(p))this.note('키아웨의 춤을 사양하고 화산을 떠났다.',null,p)
    return true
   }
   const maxLv=Math.max(...p.team.map(m=>m.level))
   const target=p.team.find(m=>m.uid===choice.uid&&m.hp>0&&m.level<maxLv)
   if(!target){
    if(this.observed(p))this.note('열정의 춤을 출 대상을 고르지 않고 떠났다.',null,p)
    return false
   }
   p.eventCd.kiawe=this.time+NPC_COOLDOWN_MS
   const prevLv=target.level
   target.level=maxLv;target.xp=0
   const ls=this.baseLearnsetEntry(target)
   if(ls?.levelUp?.some(([,lv])=>lv>prevLv&&lv<=maxLv))target.pendingMoveRecall=true
   target.ev??={H:0,A:0,B:0,C:0,D:0,S:0}
   const evTotal=Object.values(target.ev).reduce((a,b)=>a+b,0)
   const bestEv=['A','C','S'].sort((x,y)=>(target.spec.baseStats[y]||0)-(target.spec.baseStats[x]||0))[0]
   const evGain=Math.min(40,Math.max(0,252-(target.ev[bestEv]||0)),Math.max(0,510-evTotal))
   if(evGain>0)target.ev[bestEv]=(target.ev[bestEv]||0)+evGain
   this.refresh(target)
   target.hp=Math.max(1,target.hp-Math.floor(target.max*.35))
   this.syncHpForms(target,p)
   p.stamina2=Math.max(0,p.stamina2-60)
   for(let i=0;i<3;i++){const edge=this.evolutions(p,target)[0];if(!edge)break;this.evolve(p,target,edge)}
   if(this.observed(p))this.note('화산 · 키아웨와 열정의 춤 완료! '+target.spec.nameKo+' Lv.'+prevLv+'→Lv.'+target.level+(evGain>0?' · '+evStatLabels[bestEv]+'+'+evGain:'')+' (HP 35% · 스태미너 30 소모)','ready',p)
   return true
  }
  if(ev.kind==='cynthia'){
   if(choice?.kind==='start'&&!ev.restoring){
    p.regionEvent={...ev,restoring:true,progress:0,elapsed:0,deadline:this.time+5000,quote:'“고마워! 조심스럽게 먼지를 털어내면… 곧 실루엣이 드러날 거야.”'}
    if(this.observed(p))this.note('고대 유적 · 난천과 고대 벽화 복원 시작! (3초)','menu',p)
    return true
   }
   if(this.observed(p))this.note('벽화 복원을 멈추고 고대 유적을 떠났다.',null,p)
   return true
  }
  if(ev.kind==='brycen'){
   if(choice?.kind!=='challenge'){
    if(this.observed(p))this.note('담죽의 승부를 정중히 사양했다.',null,p)
    return true
   }
   p.eventCd.brycen=this.time+NPC_COOLDOWN_MS
   const avgLv=clamp(Math.round(p.team.reduce((s,m)=>s+m.level,0)/p.team.length),10,this.g.levelCurve.cap)
   const team=[
    [avgLv>=47?'vanilluxe':'vanillish',['ice-beam','flash-cannon'],null],
    ['cryogonal',['ice-beam','flash-cannon'],null],
    ['beartic',['icicle-crash','superpower'],'sitrus-berry'],
    ['weavile',['ice-punch','night-slash'],null],
   ].map(([id,moves,held])=>this.create(id,avgLv,{moves,held}))
   if(this.observed(p))this.note('설산 · 담죽과 승부 개시! (평균 Lv.'+avgLv+')','battle',p)
   this.startLeagueFight(p,{role:'npcBattle',npcKind:'brycen',id:'brycen',bgmId:'candice',nameKo:'설산의 담죽',avatar:'brycen',gen:5,regionId:p.region.id,team})
   return true
  }
  if(ev.kind==='janine'){
   const price=ev.price||150
   if(choice?.kind!=='buy'){
    if(this.observed(p))this.note('도희의 비술을 사양하고 떠났다.',null,p)
    return true
   }
   if(p.coins<price){
    if(this.observed(p))this.note('포인트가 부족해 특별 은신을 배우지 못했다. ('+price+' P 필요)',null,p)
    return false
   }
   p.eventCd.janine=this.time+NPC_COOLDOWN_MS
   p.coins-=price
   if(p.stats)p.stats.coinsSpent+=price
   p.specialHidden=this.time+90000
   if(this.observed(p))this.note('독안개 늪 · 도희의 특별 은신 발동! (90초간 소음 0 · 탐색·야생 조우로 미해제)','ready',p)
   return true
  }
  if(ev.kind==='nNpc'){
   if(choice?.kind==='trade'){
    const offers=ev.offers||[]
    const idx=p.team.findIndex(m=>m.uid===choice.giveUid)
    const out=idx>=0?p.team[idx]:null
    if(!offers.includes(choice.offerId)||!out||(out.hp>0&&out.status?.trap)){
     if(this.observed(p))this.note('N과의 교환이 성사되지 않았다.',null,p)
     return false
    }
    p.eventCd.nNpc=this.time+NPC_COOLDOWN_MS
    if(out.held)this.add(p,out.held,true)
    const incoming=this.create(choice.offerId,ev.offerLevel||10)
    p.team[idx]=incoming
    this.promoteLiving(p)
    if(this.observed(p))this.note('비밀 아지트 · '+out.spec.nameKo+'와(과) N의 '+incoming.spec.nameKo+' (Lv.'+incoming.level+')을(를) 교환했다!','ready',p)
    return true
   }
   if(choice?.kind==='refuse'){
    p.eventCd.nNpc=this.time+NPC_COOLDOWN_MS
    const offers=ev.offers||[]
    const lv=ev.offerLevel||clamp(Math.round(p.team.reduce((s,m)=>s+m.level,0)/p.team.length),10,this.g.levelCurve.cap)
    const team=offers.map(id=>this.create(id,lv,{held:null}))
    if(this.observed(p))this.note('비밀 아지트 · N과의 승부 개시! (희귀 3마리 · Lv.'+lv+')','battle',p)
    this.startLeagueFight(p,{role:'npcBattle',npcKind:'n',id:'n',bgmId:'n',nameKo:'비밀 아지트의 N',avatar:'n',gen:5,regionId:p.region.id,team})
    return true
   }
   if(this.observed(p))this.note('N에게 인사를 남기고 비밀 아지트를 떠났다.',null,p)
   return true
  }
  if(ev.kind==='steven'){
   const giftId=(ev.hasStone&&ev.stoneId)||ev.giftItemId
   if(!giftId||choice?.kind==='cancel'||choice?.kind!=='take'){
    if(this.observed(p))this.note(giftId?'성호의 호의를 정중히 사양했다.':'성호는 돌 진화 포켓몬이 없어 아쉬워하며 광산 너머로 떠났다.',null,p)
    return true
   }
   const gift=this.d.itemsById.get(giftId)
   if(!gift)return false
   p.eventCd.steven=this.time+NPC_COOLDOWN_MS
   this.add(p,giftId,true)
   if(this.observed(p)){
    this.scenes.push({kind:'loot',id:giftId,audience:[p.i]})
    this.note('광산 · 성호에게서 '+gift.nameKo+'을(를) 받았다! 성호는 흡족한 미소를 지으며 떠났다.','loot',p)
   }
   return true
  }
  if(ev.kind==='sycamore'){
   if(choice?.kind!=='challenge'){
    if(this.observed(p))this.note('플라타느 박사의 시험을 정중히 사양했다.',null,p)
    return true
   }
   const pool=(this.d.megas||[]).filter(m=>!m.legendary&&!m.mythical)
   const chosen=this.pick(pool)
   if(!chosen)return false
   p.eventCd.sycamore=this.time+NPC_COOLDOWN_MS
   p.sycamoreDone=true
   const [,min,max]=phase(this.g.wild.levelBands,this.time)
   const lv=Math.max(24,Math.min(this.g.levelCurve.cap,Math.round((min+max)/2)+4))
   const sycWild=Object.assign(this.create(chosen.id,lv,{held:chosen.stoneId??null}),{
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
    if(out.held&&!out.harvestedBerry){
     const hName=this.d.itemsById.get(out.held)?.nameKo||'도구'
     if(count(p)<24){this.add(p,out.held,true);heldNote=' ('+hName+' 회수)'}
     else heldNote=' ('+hName+' 소실)'
    }
    p.team[idx]=ev.captured
    if(ev.soloReward){this.grantSoloWildReward(p,ev.soloReward,ev.captured);delete ev.soloReward}
    this.syncBadges(p);if(idx===0)this.fieldEntry(p)
    if(this.observed(p))this.note(out.spec.nameKo+' 대신 '+ev.captured.spec.nameKo+'이(가) 파티에 합류했다!'+heldNote,'capture',p)
    return true
   }
   if(ev.soloReward){this.grantSoloWildReward(p,ev.soloReward);delete ev.soloReward}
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
     this.syncBadges(p);if(idx===0)this.fieldEntry(p)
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
  const players=q?[p,q]:[p]
  if(this.finalPending||this.done||players.some(u=>u.fight||this.inPresentation(u)||this.buried(u)||!living(u).length||this.soloStage1()&&u.regionEvent?.kind==='captureSwap')||this.soloStage1()&&wild?.lock)return
  const interrupted=new Set(players.filter(u=>u.busy))
  for(const u of players){this.cancelAction(u);delete u.pendingWish;this.promoteLiving(u);u.restEpoch++}
  const f={id:this.nextId++,players,wild,trickRoomTurns:0,sides:{},revealed:this.freshRevealed(),deadline:this.time+(this.tutorialScripted?999999:10000),start:this.time,sequence:0,phase:'turn',basePower:this.basePower(),activeUid:Object.fromEntries(players.map(u=>[u.i,u.team[0].uid])),enteredUids:Object.fromEntries(players.map(u=>[u.i,[u.team[0].uid]]))}
  if(wild){
   if(!this.tutorialScripted)this.prepareWild(p,wild,this.fieldAbility(p))
   wild.lock=f
   this.prepareSoloWildReward(p,wild)
   if(!wild.event&&!wild.ub&&!wild.sycamore&&!this.tutorialScripted){
    const idleMs=this.g.wild.population.idleDespawnMs??120000
    wild.lastEncounterAt=this.time;wild.expiry=this.time+idleMs
   }
  }
  this.noise(p,wild?'wildStart':'pvpStart')
  for(const u of f.players){
   for(const mon of u.team){this.restoreBattlePp(mon);this.resetBattleTemp(mon)}
   if(this.observed(u))this.note((interrupted.has(u)?'시전 중단 · ':'')+(wild?wild.spec.nameKo:q===u?p.name:q.name)+' 조우!','encounter',u)
   Object.assign(u,{fight:f,busy:null,regionEvent:null,hidden:0,...(q?{specialHidden:0}:{}),next:null,choice:null,think:this.time+(this.tutorialScripted&&!u.human?0:(u.ai?.reactionMs??this.decisionMs))})
  }
  if(wild){this.restoreBattlePp(wild);this.resetBattleTemp(wild)}
  this.battleEntryEffects(f)
  for(const u of f.players.filter(x=>this.observed(x))){
   const foe=f.players.find(x=>x!==u)
   if(wild)this.scenes.push({kind:'wild',wild,audience:[u.i]})
   else if(foe){
    const farSpec=this.activeMon(foe).spec,nearSpec=this.activeMon(u).spec
    this.scenes.push({kind:'vs',foe:{i:foe.i,name:foe.name,avatar:foe.avatar},foeSpec:farSpec,audience:[u.i]})
    this.scenes.push({kind:'sendout',nearSpec,farSpec,nearSeat:u.i,farSeat:foe.i,nearName:u.name,farName:foe.name,audience:[u.i]})
   }
  }
  this.openFightTurn(f)
 }
 // The server keeps each participant frozen through the same blocking cues as the client.
 // Local play already suspends the simulation clock while its movie is running.
 battlePresentation(players){
  if(!this.networked)return this.time
  this.scheduledBattleScenes??=new WeakSet()
  const fresh=this.scenes.filter(c=>!this.scheduledBattleScenes.has(c)&&players.some(p=>c.audience?.includes(p.i)))
  let until=this.time
  for(const p of players){
   const own=fresh.filter(c=>c.audience?.includes(p.i))
   const hits=own.filter(c=>c.kind==='hit').length
   let end=Math.max(this.time,p.presentationUntil||0)
   for(const c of own){
    const ms=Math.ceil(battleCueDuration(c,hits)/100)*100
    if(!ms)continue
    end+=ms
    c.presentationEnds??={}
    c.presentationEnds[p.i]=end
   }
   until=Math.max(until,end)
  }
  for(const c of fresh)this.scheduledBattleScenes.add(c)
  for(const p of players)p.presentationUntil=until
  return until
 }
 openFightTurn(f){
  f.opens=this.battlePresentation(f.players)
  f.deadline=f.opens+(this.tutorialScripted?999999:10000)
  for(const p of f.players)p.think=f.opens+(this.tutorialScripted&&!p.human?0:(p.ai?.reactionMs??this.decisionMs))
 }
 endFight(f,track=false){
  if(!f||f.ended)return
  f.ended=true
  delete f.pendingCapture
  this.resolvePickup(f)
  this.battlePresentation(f.players)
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
   p.restEpoch++
   p.fight=null;p.choice=null;p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
   this.promoteLiving(p);this.fieldEntry(p)
   if(!f.wild&&!f.league)p.rest=Math.max(this.time,p.presentationUntil||0)+(this.g.pvp?.postExchangeProtectionMs??5000)
   const seen=f.wild||f.players.find(q=>q!==p)
   if(seen&&!seen.event&&(f.wild?this.wild.includes(seen):total(seen)))p.traces.add(seen)
  }
  for(const m of [...f.players.flatMap(u=>u.team),...(f.wild?[f.wild]:[]),...(f.league?.team||[]),...(f.villain?.team||[])]){
   if(m.hp>0&&m.abilityId==='natural-cure'&&Object.keys(m.status||{}).length)m.status={}
   this.restoreBattlePp(m);this.resetBattleTemp(m);m.heldConsumedInBattle=false
   if(m.spec.id==='aegislash-blade'||m.spec.id.startsWith('castform-')||m.spec.id==='zygarde-complete'||m.spec.id==='terapagos-terastal'||m.spec.id==='terapagos-stellar'||(f.league&&m.spec.id==='palafin-hero')){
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
  const equipment=other.team.reduce((sum,m)=>sum+(m.harvestedBerry?0:price(m.held)),0)
  const base=bag+equipment+other.pending.reduce((sum,id)=>sum+price(id),0)
  const reward=Math.round(base*(this.faction?.id==='rocket'?1.4:1))
  owner.coins+=reward
  if(owner?.stats){owner.stats.pvpKo++;owner.stats.coinsEarned+=reward}
  other.outCause=owner.name+'에게 패배'
  this.note(owner.name+' · '+other.name+' 탈락 보상 +'+reward+' P')
 }
 rate(m,id,p=this.me){
  if(this.tutorialScripted&&m.tutorialGuaranteedCatch)return 1
  const active=p?.fight?this.activeMon(p):p?.team.find(x=>x.hp)
  const bonus=1+clamp(((active?.level??m.level)-m.level)*.02,0,.3)
  const base=this.d.itemsById.get(id).effect.chanceByRarity[m.spec.rarity]
  const plasma=this.faction?.id==='plasma'?1.2:1
  const eventMult=this.g.wild.capture.rate.eventMultiplier??.45
  const ubBonus=m.ub?1.25:1
  const fishBonus=m.fished?.20:0
  return clamp(base*plasma*ubBonus*clamp((m.spec.originalCaptureRate/120)**.25,.55,1.15)*(1+.35*(1-m.hp/m.max))*(m.event?eventMult:1)*bonus+fishBonus,.03,.98)
 }
 activeMon(p){return p?.fight?.activeUid?p.team.find(m=>m.uid===p.fight.activeUid[p.i]):p?.team[0]}
 canLeave(m,p=null,kind='switch'){
  if(!m)return false
  if(kind==='flee'&&p?.fight?.wild?.noFlee)return false
  if(p?.battleLeave&&(p.fight&&p.battleLeave.sequence===p.fight.sequence||this.round&&p.battleLeave.round===this.round))return p.battleLeave[kind]
  if(this.round&&kind==='flee')return false
  const held=this.effectiveHeld(m)
  if(!m.hp||held==='shed-shell'||this.activeTypes(m).includes('ghost'))return true
  const f=p?.fight
  if(this.round)return kind!=='flee'&&!m.status?.trap&&!this.alive.filter(q=>q!==p).some(q=>this.trappedBy(m,q.team[0]))
  if(!f||f.league||f.villain||f.wild?.event||f.wild?.ub||f.wild?.sycamore)return !m.status?.trap
  const foe=f.wild||this.activeMon(f.players.find(q=>q!==p))
  return !m.status?.trap&&!this.trappedBy(m,foe)
 }
 battleLeaveReason(p,kind='switch'){
  if(this.canLeave(this.activeMon(p),p,kind))return ''
  if(kind==='flee'&&(this.round||p.fight?.wild?.noFlee))return '이 전투에서는 도주할 수 없습니다.'
  return p.battleLeave?.[kind+'Reason']||'구속 효과로 '+(kind==='switch'?'교체':'도주')+'할 수 없습니다.'
 }
 trappedBy(m,foe){
  if(!foe?.hp||m.abilityId==='neutralizing-gas'||foe.abilityId==='neutralizing-gas'||this.activeTypes(m).includes('ghost')||m.held==='shed-shell')return false
  let gas=this.round&&this.alive.some(p=>p.team[0]?.abilityId==='neutralizing-gas'&&p.team[0].hp)
  if(gas)return false
  const types=this.activeTypes(m)
  return foe.abilityId==='shadow-tag'&&m.abilityId!=='shadow-tag'||foe.abilityId==='magnet-pull'&&types.includes('steel')||foe.abilityId==='arena-trap'&&!types.includes('flying')&&m.abilityId!=='levitate'&&this.effectiveHeld(m)!=='air-balloon'
 }
 canLeaveWild(w,p){
  if(!this.ordinaryWild(w))return !w.status?.trap
  return this.effectiveHeld(w)==='shed-shell'||this.activeTypes(w).includes('ghost')||!w.status?.trap&&!this.trappedBy(w,this.activeMon(p))
 }
 prepareSwitchedForm(p,m){
  if((m.formBaseSpec||m.spec).id==='palafin-zero'&&m.spec.id!=='palafin-hero'){m.mightyUntil=null;this.setBattleForm(m,'palafin-hero',p,'마이티 체인지')}
 }
 setActive(p,m){return this.setActives([[p,m]])}
 setActives(changes){
  const entries=changes.filter(([p,m])=>p.fight?.activeUid&&p.team.includes(m)&&m.hp).map(([p,m])=>({p,m,prev:this.activeMon(p)}))
  if(!entries.length)return false
  const f=entries[0].p.fight
  for(const {p,m,prev} of entries){
   if(prev&&prev!==m){
    this.onSwitchOut(prev,p,f.players.some(x=>this.observed(x)),f.players.filter(x=>this.observed(x)),f.players.map(x=>x.i))
    this.resetBattleTemp(prev)
    if(prev.spec.id==='aegislash-blade'||prev.spec.id.startsWith('castform-'))this.revertBattleForm(prev)
    m.battleTemp??=this.freshBattleTemp()
    m.battleTemp.switchedInThisTurn=true
   }
   const i=p.team.indexOf(m)
   ;[p.team[0],p.team[i]]=[m,p.team[0]]
   f.activeUid[p.i]=m.uid
   if(!f.enteredUids[p.i].includes(m.uid))f.enteredUids[p.i].push(m.uid)
  }
  for(const {p,m} of entries)this.prepareSwitchedForm(p,m)
  for(const {p,m} of entries)this.applyEntryHazards(f,p,m,f.players.some(x=>this.observed(x)))
  this.battleEntryEffects(f,entries.map(e=>e.p))
  for(const {p,m,prev} of entries)for(const u of f.players.filter(x=>this.observed(x)))this.scenes.push({kind:'switch',seat:p.i,side:'near',name:p.name,fromSpec:prev?.spec,species:m.spec,foeSpec:(f.wild||this.activeMon(f.players.find(x=>x!==p)))?.spec,audience:[u.i]})
  return true
 }
 battleEntries(actors,entered,otherEffects){
  const active=actors.filter(x=>x.m?.hp)
  const gas=active.some(x=>x.m.abilityId==='neutralizing-gas')
  const candidates=active.filter(x=>x.owner&&(entered.includes(x.owner)||x.m.abilityId==='frisk'))
  const battleAud=this.round?this.players.map(x=>x.i):actors.map(a=>a.owner).filter(u=>u&&this.players.includes(u)).map(u=>u.i)
  const obsAud=this.round?null:actors.map(a=>a.owner).filter(u=>u&&this.players.includes(u)&&this.observed(u))
  for(const {owner,m,z} of this.speedOrder(candidates,x=>this.speed(x.m,x.z,x.owner))){
   if(!m.hp)continue
   if(entered.includes(owner)&&owner){
    const rawAb=m.abilityId
    const ab=gas&&!UNSUPPRESSABLE_ABILITIES.has(rawAb)?null:rawAb
    if(m.megaForm&&m.held){
     const b=this.round?this.finalBattle:(owner.fight||this.players.find(u=>u.fight)?.fight||null)
     this.revealHeld(b,m,m.held)
    }
    if(ab==='neutralizing-gas'){
     const b=this.round?this.finalBattle:(owner.fight||this.players.find(u=>u.fight)?.fight||null)
     this.revealAbility(b,m,ab)
     this.emitCallout({mon:m,owner,label:'화학변화가스',category:'ability',scope:'battle',audience:battleAud})
     this.note(m.spec.nameKo+'의 화학변화가스가 퍼져나갔다!',null,obsAud)
    }
    if(ab==='pressure'){
     const b=this.round?this.finalBattle:(owner.fight||this.players.find(u=>u.fight)?.fight||null)
     this.revealAbility(b,m,ab)
     this.emitCallout({mon:m,owner,label:'프레셔',category:'ability',scope:'battle',audience:battleAud})
     this.note(m.spec.nameKo+'은(는) 프레셔를 뿜고 있다!',null,obsAud)
    }
    if(ab==='unnerve'){
     const b=this.round?this.finalBattle:(owner.fight||this.players.find(u=>u.fight)?.fight||null)
     this.revealAbility(b,m,ab)
     this.emitCallout({mon:m,owner,label:'긴장감',category:'ability',scope:'battle',audience:battleAud})
     this.note(m.spec.nameKo+'의 긴장감으로 나무열매를 먹을 수 없게 되었다!',null,obsAud)
    }
    if(ab==='protosynthesis'&&z?.weather==='sun'){
     const b=this.round?this.finalBattle:(owner.fight||this.players.find(u=>u.fight)?.fight||null)
     this.revealAbility(b,m,ab)
     this.emitCallout({mon:m,owner,label:'고대활성',category:'ability',scope:'battle',audience:battleAud})
     this.note(m.spec.nameKo+'의 고대활성 발동!',null,obsAud)
    }
    if(ab==='quark-drive'&&z?.field==='electric'){
     const b=this.round?this.finalBattle:(owner.fight||this.players.find(u=>u.fight)?.fight||null)
     this.revealAbility(b,m,ab)
     this.emitCallout({mon:m,owner,label:'쿼크차지',category:'ability',scope:'battle',audience:battleAud})
     this.note(m.spec.nameKo+'의 쿼크차지 발동!',null,obsAud)
    }
    if(MOLD_BREAKER_ABILITIES.has(ab)){
     const b=this.round?this.finalBattle:(owner.fight||this.players.find(u=>u.fight)?.fight||null)
     this.revealAbility(b,m,ab)
     const lb=this.abilityLabel(ab)
     this.emitCallout({mon:m,owner,label:lb,category:'ability',scope:'battle',audience:battleAud})
     this.note(m.spec.nameKo+'은(는) '+lb+'을(를) 뿜고 있다!',null,obsAud)
    }
    if(['drizzle','drought','snow-warning','sand-stream','orichalcum-pulse'].includes(ab)){
     const b=this.round?this.finalBattle:(owner.fight||this.players.find(u=>u.fight)?.fight||null)
     this.revealAbility(b,m,ab)
     if(this.players.includes(owner))owner.fieldEntryKey=[z.id,m.uid,ab].join('/')
     this.entryWeather(m,z,ab,owner,battleAud)
    }
    if(['electric-surge','grassy-surge','psychic-surge','misty-surge','hadron-engine'].includes(ab)){
     const b=this.round?this.finalBattle:(owner.fight||this.players.find(u=>u.fight)?.fight||null)
     this.revealAbility(b,m,ab)
     this.entryTerrain(m,z,ab,owner,battleAud)
    }
    if(['sword-of-ruin','beads-of-ruin','tablets-of-ruin','vessel-of-ruin','fairy-aura','dark-aura','aura-break'].includes(ab)){
     const b=this.round?this.finalBattle:(owner.fight||this.players.find(u=>u.fight)?.fight||null)
     this.revealAbility(b,m,ab)
     const lb=this.abilityLabel(ab)
     this.emitCallout({mon:m,owner,label:lb,category:'ability',scope:'battle',audience:battleAud})
     this.note(m.spec.nameKo+'의 '+lb+' 발동!',null,obsAud)
    }
    const entryBattle=this.round?this.finalBattle:(owner.fight||this.players.find(u=>u.fight)?.fight||null)
    const entryFoes=active.filter(x=>x.m!==m&&x.owner!==owner&&x.m?.hp)
    if(ab==='as-one-glastrier'||ab==='as-one-spectrier'){
     this.revealAbility(entryBattle,m,ab)
     this.emitCallout({mon:m,owner,label:'혼연일체',category:'ability',scope:'battle',audience:battleAud})
     this.note(m.spec.nameKo+'은(는) 두 개의 특성을 지닌 혼연일체를 뿜고 있다!',null,obsAud)
    }
    if(ab==='pastel-veil'&&m.status?.poison){
     delete m.status.poison
     this.revealAbility(entryBattle,m,ab)
     this.emitCallout({mon:m,owner,label:'파스텔베일',category:'ability',sfx:'heal',scope:'battle',audience:battleAud})
     this.note(m.spec.nameKo+'은(는) 파스텔베일로 독을 회복했다!','heal',obsAud)
    }
    if(ab==='intrepid-sword'){
     entryBattle&&(entryBattle.onceUsed??=new Set())
     const k=m.uid+':intrepid-sword'
     if(!entryBattle?.onceUsed?.has(k)){
      entryBattle?.onceUsed?.add(k)
      this.revealAbility(entryBattle,m,ab)
      this.emitCallout({mon:m,owner,label:'불요의검',category:'ability',scope:'battle',audience:battleAud})
      this.modifyStage(m,'A',1,true,obsAud,{battle:entryBattle,battleAud})
     }
    }
    if(ab==='dauntless-shield'){
     entryBattle&&(entryBattle.onceUsed??=new Set())
     const k=m.uid+':dauntless-shield'
     if(!entryBattle?.onceUsed?.has(k)){
      entryBattle?.onceUsed?.add(k)
      this.revealAbility(entryBattle,m,ab)
      this.emitCallout({mon:m,owner,label:'불굴의방패',category:'ability',scope:'battle',audience:battleAud})
      this.modifyStage(m,'B',1,true,obsAud,{battle:entryBattle,battleAud})
     }
    }
    if(ab==='download'&&entryFoes.length){
     const f0=entryFoes[0].m
     const boostKey=this.effectiveStat(f0,'B')<this.effectiveStat(f0,'D')?'A':'C'
     this.revealAbility(entryBattle,m,ab)
     this.emitCallout({mon:m,owner,label:'다운로드',category:'ability',scope:'battle',audience:battleAud})
     this.modifyStage(m,boostKey,1,true,obsAud,{battle:entryBattle,battleAud})
    }
    if(ab==='screen-cleaner'&&entryBattle?.sides){
     let cleared=false
     for(const side of Object.values(entryBattle.sides))if(side.walls){
      if(side.walls.reflect||side.walls.lightScreen||side.walls.auroraVeil){cleared=true;side.walls.reflect=0;side.walls.lightScreen=0;side.walls.auroraVeil=0}
     }
     if(cleared){
      this.revealAbility(entryBattle,m,ab)
      this.emitCallout({mon:m,owner,label:'배리어프리',category:'ability',scope:'battle',audience:battleAud})
      this.note(m.spec.nameKo+'의 배리어프리로 양 진영의 벽이 사라졌다!',null,obsAud)
     }
    }
    if(ab==='supersweet-syrup'){
     entryBattle&&(entryBattle.onceUsed??=new Set())
     const k=m.uid+':supersweet-syrup'
     if(!entryBattle?.onceUsed?.has(k)){
      entryBattle?.onceUsed?.add(k)
      this.revealAbility(entryBattle,m,ab)
      this.emitCallout({mon:m,owner,label:'감미로운꿀',category:'ability',scope:'battle',audience:battleAud})
      for(const foeActor of entryFoes)this.modifyStage(foeActor.m,'eva',-1,true,obsAud,{fromFoe:true,attacker:m,battle:entryBattle,battleAud,targetOwner:foeActor.owner})
     }
    }
    if(ab==='curious-medicine'){
     for(const x of active)if(x.m?.battleTemp)x.m.battleTemp.stages={atk:0,def:0,spa:0,spd:0,spe:0,acc:0,eva:0}
     this.revealAbility(entryBattle,m,ab)
     this.emitCallout({mon:m,owner,label:'기묘한약',category:'ability',scope:'battle',audience:battleAud})
     this.note(m.spec.nameKo+'의 기묘한약으로 모든 능력 변화가 초기화되었다!',null,obsAud)
    }
    if(ab==='anticipation'&&entryFoes.length){
     const danger=entryFoes.some(fa=>(fa.m.moves||[]).some(mv=>{const md=this.getMove(mv.id);return md&&(OHKO_MOVES.has(md.id)||(md.damageClass!=='status'&&this.versus(md.type,m)>1))}))
     if(danger){
      this.revealAbility(entryBattle,m,ab)
      this.emitCallout({mon:m,owner,label:'위험예지',category:'ability',scope:'battle',audience:battleAud})
      this.note(m.spec.nameKo+'은(는) 위험을 예지하고 몸을 떨었다!',null,obsAud)
     }
    }
    if(ab==='forewarn'&&entryFoes.length){
     let bestMove=null,bestPow=-1
     for(const fa of entryFoes)for(const mv of fa.m.moves||[]){
      const md=this.getMove(mv.id);if(!md)continue
      const pwr=OHKO_MOVES.has(md.id)?160:md.damageClass==='status'?0:(md.power||80)
      if(pwr>bestPow){bestPow=pwr;bestMove=md}
     }
     if(bestMove){
      this.revealAbility(entryBattle,m,ab)
      this.emitCallout({mon:m,owner,label:'예지몽',category:'ability',scope:'battle',audience:battleAud})
      this.note(m.spec.nameKo+'의 예지몽! 상대의 '+bestMove.nameKo+'을(를) 읽어냈다!',null,obsAud)
     }
    }
    if(ab==='trace'&&entryFoes.length){
     const target=entryFoes.find(fa=>{const ta=this.combatAbility(fa.m);return ta&&!UNTRACEABLE_ABILITIES.has(ta)})
     if(target){
      const ta=this.combatAbility(target.m)
      m.battleTemp??=this.freshBattleTemp()
      m.battleTemp.abilityOverride=ta
      this.revealAbility(entryBattle,m,ab)
      this.emitCallout({mon:m,owner,label:'트레이스',category:'ability',scope:'battle',audience:battleAud})
      this.note(m.spec.nameKo+'은(는) '+this.abilityLabel(ta)+'을(를) 트레이스했다!',null,obsAud)
     }
    }
    if(ab==='supreme-overlord'){
     const fa=this.faintedAllyCount(m,owner,entryBattle)
     if(fa>0){
      this.revealAbility(entryBattle,m,ab)
      this.emitCallout({mon:m,owner,label:'총대장',category:'ability',scope:'battle',audience:battleAud})
      this.note(m.spec.nameKo+'은(는) 쓰러진 동료 '+fa+'마리의 힘을 물려받았다!',null,obsAud)
     }
    }
    if(ab==='slow-start'){
     m.battleTemp??=this.freshBattleTemp()
     m.battleTemp.slowStartTurns=5
     this.revealAbility(entryBattle,m,ab)
     this.emitCallout({mon:m,owner,label:'슬로스타트',category:'ability',scope:'battle',audience:battleAud})
     this.note(m.spec.nameKo+'은(는) 상태가 좋지 않아 보인다! (5턴 공·스피드 반감)',null,obsAud)
    }
    if(ab==='imposter'&&entryFoes.length){
     const target=entryFoes.find(fa=>fa.m?.hp&&!fa.m.battleTemp?.transformed)
     if(target){
      const t=target.m
      const tAb=this.combatAbility(t)
      m.battleTemp??=this.freshBattleTemp()
      m.battleTemp.transformed={
       spec:t.spec,
       stat:{H:m.stat.H,A:t.stat.A,B:t.stat.B,C:t.stat.C,D:t.stat.D,S:t.stat.S},
       types:[...this.activeTypes(t)],
       moves:(t.moves||[]).map(s=>({id:s.id,pp:5,maxPp:5})),
       abilityId:tAb
      }
      m.battleTemp.stages={...(t.battleTemp?.stages||{atk:0,def:0,spa:0,spd:0,spe:0,acc:0,eva:0})}
      if(tAb&&tAb!=='imposter')m.battleTemp.abilityOverride=tAb
      this.revealAbility(entryBattle,m,ab)
      this.emitCallout({mon:m,owner,label:'괴짜',category:'ability',scope:'battle',audience:battleAud})
      this.note(m.spec.nameKo+'은(는) '+t.spec.nameKo+'(으)로 변신했다!',null,obsAud)
     }
    }
    if(ab==='forecast')this.syncForecast(m,z,owner,entryBattle,true,battleAud,obsAud)
    if(ab==='mimicry')this.syncMimicry(m,z,owner,entryBattle,true,battleAud,obsAud)
    if(ab==='intimidate'){
     const battle=entryBattle
     this.revealAbility(battle,m,ab)
     this.emitCallout({mon:m,owner,label:'위협',category:'ability',scope:'battle',audience:battleAud})
     for(const foeActor of active){
      if(foeActor.owner===owner||!foeActor.m?.hp)continue
      this.modifyStage(foeActor.m,'A',-1,true,obsAud,{fromFoe:true,intimidate:true,attacker:m,battle,battleAud,targetOwner:foeActor.owner})
     }
    }
    if(this.effectiveHeld(m)==='air-balloon'){
     const b=this.round?this.finalBattle:(owner.fight||this.players.find(u=>u.fight)?.fight||null)
     this.revealHeld(b,m,'air-balloon')
     this.emitCallout({mon:m,owner,label:'풍선',category:'item',icon:this.itemIcon('air-balloon'),scope:'battle',audience:battleAud})
     this.note(m.spec.nameKo+'은(는) 풍선으로 떠 있다!',null,obsAud)
    }
   }
   if(owner&&this.players.includes(owner))otherEffects?.(owner)
  }
 }
 leagueEntries(p,lg,entered){
  this.battleEntries([p,lg].map(owner=>({owner,m:owner.team[0],z:p.region})),entered)
 }
 battleEntryEffects(f,entered=f.players){
  const actors=f.players.map(owner=>({owner,m:this.activeMon(owner),z:owner.region}))
  if(f.wild)actors.push({owner:null,m:f.wild,z:f.players[0].region})
  this.battleEntries(actors,entered,p=>{
   if(f.league||f.villain||f.wild?.event||f.wild?.ub||f.wild?.sycamore)return

   const m=this.activeMon(p),foe=f.wild||this.activeMon(f.players.find(q=>q!==p))
   const a=this.battleAbility(m)
   if(a==='frisk'&&foe?.held&&(entered.includes(p)||entered.some(q=>q!==p))){
    this.revealAbility(f,m,'frisk')
    this.revealHeld(f,foe,foe.held)
    if(this.observed(p))this.emitCallout({mon:m,owner:p,label:'통찰 · '+this.d.itemsById.get(foe.held)?.nameKo,category:'ability',icon:this.itemIcon(foe.held),scope:'battle',audience:[p.i]})
    this.note(m.spec.nameKo+'의 통찰 · 상대 도구: '+this.d.itemsById.get(foe.held)?.nameKo,null,p)
   }
   if(entered.includes(p)&&(a==='pickup'||a==='honey-gather')){f.eligibleFieldBattleUids??=[];if(!f.eligibleFieldBattleUids.includes(m.uid))f.eligibleFieldBattleUids.push(m.uid)}
  })
 }
 nextFightTurn(f){
  if(this.finalPending||f.players.some(p=>!living(p).length)){if(this.finalPending)f.forcedExit=true;this.endFight(f);return}
  f.phase=f.players.some(p=>!this.activeMon(p)?.hp)?'replace':'turn'
  f.sequence++
  this.openFightTurn(f)
  for(const p of f.players)p.choice=null
 }
 validBattleChoice(p,choice){
  const f=p.fight,m=this.activeMon(p)
  if(!f||!choice||f.ended||f.pendingCapture||p.choice||this.done||this.time<(f.opens||0)||this.time>f.deadline||p.human&&this.time===f.deadline)return false
  if(choice.battleId!=null&&choice.battleId!==f.id||choice.sequence!=null&&choice.sequence!==f.sequence||choice.actorUid!=null&&choice.actorUid!==m?.uid)return false
  if(f.phase==='replace')return !m?.hp&&choice.kind==='switch'&&p.team.includes(choice.m)&&choice.m.hp>0
  if(!m?.hp)return false
  if(choice.kind==='attack'){
   if(choice.m&&choice.m!==m)return false
   if(choice.slot===undefined||choice.slot===null)return true
   const usable=this.usableMoveSlots(m)
   if(choice.slot==='struggle')return usable.length===0
   return typeof choice.slot==='number'&&usable.includes(choice.slot)
  }
  if(choice.kind==='switch')return this.canLeave(m,p)&&choice.m!==m&&p.team.includes(choice.m)&&choice.m.hp>0
  if(choice.kind==='flee')return this.canLeave(m,p,'flee')&&!f.wild?.noFlee
  if(choice.kind==='item')return p.team.includes(choice.m)&&this.usable(p,choice.m,choice.id)&&(choice.id!=='nature-mint'||this.d.natures.includes(choice.nature))
  if(choice.kind==='ball')return !!(f.wild&&!f.wild.noCapture&&p.bag[choice.id]&&this.d.itemsById.get(choice.id)?.category==='ball'&&(this.deferCapture(p)||p.team.length<6||p.team.includes(choice.replace)&&(!choice.replace.hp||!choice.replace.status.trap)))
  return false
 }
 choose(p,choice){
  const f=p.fight
  if(f?.league)return this.chooseLeague(p,choice)
  if(!this.validBattleChoice(p,choice))return false
  p.choice=choice
  if(f.players.every(u=>u.choice||f.phase==='replace'&&this.activeMon(u)?.hp))this.resolve(f)
  return true
 }
 deferCapture(p){return !this.networked&&this.localCapturePresentation&&p===this.me&&p.human}
 finishCapturePresentation(f,token){
  const pending=f?.pendingCapture
  if(!pending||pending.token!==token||f.ended||pending.actor.fight!==f||f.wild?.lock!==f||f.id!==pending.fightId||f.sequence!==pending.sequence||f.wild.uid!==pending.wildUid||!this.players.includes(pending.actor)||this.done)return false
  delete f.pendingCapture
  this.finishExchange(f,pending.choices,pending.caught,true)
  return true
 }
 resolve(f){
  if(f.pendingCapture)return
  if(f.league)return this.resolveLeague(f)
  if(f.villain)return this.resolveVillain(f)
  if(f.ended)return
  const [p,q]=f.players,w=f.wild
  if(f.players.some(u=>!living(u).length))return this.endFight(f)
  if(f.phase==='replace'){
   this.setActives(f.players.filter(u=>!this.activeMon(u)?.hp).map(u=>[u,u.choice?.m?.hp?u.choice.m:living(u)[0]]))
   this.nextFightTurn(f);return
  }
  if(f.players.some(u=>!this.activeMon(u)?.hp)){this.nextFightTurn(f);return}
  const choices=new Map(f.players.map(u=>[u,u.choice||{kind:'attack'}]))
  const a=choices.get(p)
  const switches=f.players.filter(u=>choices.get(u).kind==='switch'&&this.canLeave(this.activeMon(u),u))
  this.setActives(switches.map(u=>[u,choices.get(u).m]))
  for(const u of f.players){const c=choices.get(u);if(c.kind==='item')this.use(u,c.m,c.id,c.nature)}
  let caught=false,didThrow=false
  if(w&&a.kind==='ball'){
   const defer=this.deferCapture(p)
   if((defer||p.team.length<6||p.team.includes(a.replace)&&(!a.replace.hp||!a.replace.status.trap))&&this.consume(p,a.id)){
    didThrow=true
    const guaranteed=this.tutorialScripted&&w.tutorialGuaranteedCatch
    const u=guaranteed?0:this.random(),r=guaranteed?1:this.rate(w,a.id,p)
    caught=!!guaranteed||u<r
    if(defer){
     choices.set(p,{...a,replace:undefined})
     const shakes=caught?3:Math.max(0,Math.min(3,Math.floor(4*(u-r)/(1-r))))
     const token=++this.captureAttemptSerial
     f.pendingCapture={token,actor:p,choices,caught,fightId:f.id,sequence:f.sequence,wildUid:w.uid}
     this.scenes.push({kind:'throw',wild:{uid:w.uid,spec:w.spec},ball:a.id,caught,shakes,soloThrow:true,token,fightId:f.id,sequence:f.sequence,wildUid:w.uid,thrower:{uid:this.activeMon(p).uid,spec:this.activeMon(p).spec},audience:[p.i]})
     return
    }
    if(this.observed(p))this.scenes.push({kind:'throw',wild:w,ball:a.id,caught,thrower:this.activeMon(p),audience:[p.i]})
   }
  }
  this.finishExchange(f,choices,caught,didThrow)
 }
 finishExchange(f,choices,caught,didThrow=false){
  const [p,q]=f.players,w=f.wild,a=choices.get(p)
  let finisher=null
  if(w&&didThrow&&!caught&&this.observed(p))this.note('볼에서 빠져나왔다!','cancel',p)
  if(w&&didThrow&&!caught&&!f.ballFetched&&a?.id){
   const lead=this.activeMon(p)
   if(lead?.hp>0&&this.combatAbility(lead,w)==='ball-fetch'&&!this.effectiveHeld(lead)){
    f.ballFetched=true
    this.add(p,a.id,true)
    this.revealAbility(f,lead,'ball-fetch')
    if(this.observed(p)){
     this.emitCallout({mon:lead,owner:p,label:'볼줍기',category:'ability',scope:'battle',audience:[p.i]})
     this.note(lead.spec.nameKo+'이(가) 볼줍기로 '+(this.d.itemsById.get(a.id)?.nameKo||a.id)+'을(를) 주워왔다!','loot',p)
    }
   }
  }
  if(!caught){
   const left=this.activeMon(p),right=w||this.activeMon(q)
   const pairs=[[left,p],[right,q]],pair=[[left,right,p,q,a],[right,left,q,p,q?choices.get(q):{kind:'attack'}]]
   if(q&&a.kind==='flee'&&choices.get(q).kind==='flee'&&this.canLeave(left,p,'flee')&&this.canLeave(right,q,'flee')){
    if(f.players.some(u=>this.observed(u)))this.note('서로 물러났다!','flee',f.players)
    this.endFight(f,true);return
   }
   this.prepareExchangeForms(pairs,false)
   for(const [mon] of pairs)if(mon?.battleTemp)mon.battleTemp.kingsShield=false
   const pickSlot=(attacker,defender,actor,c)=>{
    if(c.kind!=='attack')return undefined
    if(c.slot!==undefined&&c.slot!==null)return c.slot
    if(actor?.human)return this.resolveAttackMove(attacker,undefined).slot
    if(!actor&&attacker===w){
     if(w?.sycamore){
      return aiPickMoveSlot(this,attacker,defender,p.region,false,{tier:'hard',battle:f,atkSideKey:'foe',defSideKey:this.sideKey(p),foeAliveCount:living(p).length})
     }
     const usable=this.usableMoveSlots(attacker)
     return usable.length?this.pick(usable):'struggle'
    }
    return aiPickMoveSlot(this,attacker,defender,p.region,false,{tier:actor?.ai?.tier||'base',battle:f,atkSideKey:this.sideKey(actor),defSideKey:this.sideKey(q&&actor===p?q:p),foeAliveCount:(q&&actor===p?living(q).length:living(p).length)})
   }
   const resolvedPairs=pair.map(([m,n,owner,other,c])=>({m,n,owner,other,c,slot:pickSlot(m,n,owner,c),prio:this.movePriority(m,c.kind==='attack'?{kind:'attack',slot:c.slot}:c,owner),init:this.initiative(m,p.region,owner)}))
   for(const rp of resolvedPairs)if(rp.c.kind==='attack')rp.prio=this.effectiveMovePriority(rp.m,this.resolveAttackMove(rp.m,rp.slot).move,rp.owner)
   const tr=p.region?.room==='trick-room'
   resolvedPairs.sort((x,y)=>{
    if(x.prio!==y.prio)return y.prio-x.prio
    if(x.init!==y.init)return tr?(x.init-y.init):(y.init-x.init)
    return this.random()<.5?-1:1
   })
   if(w&&a.kind==='flee'&&left.abilityId==='run-away'&&w.abilityId!=='neutralizing-gas'&&!w.noFlee&&!w.event&&!w.ub&&!w.sycamore)resolvedPairs.sort((x,y)=>Number(y.owner===p)-Number(x.owner===p))
   if(!w)this.noise(p,'pvpExchange')
   for(const [i,{m,n,owner,other,c,slot}] of resolvedPairs.entries()){
    if(!m.hp||!n.hp)continue
    if(c.kind==='flee'&&this.canLeave(m,owner,'flee')){
     if(f.players.some(u=>this.observed(u))){
      this.note(owner.name+'이(가) 무사히 도망쳤다!','flee',f.players)
      this.scenes.push({kind:'flee',wild:{uid:m.uid,spec:m.spec},seat:owner.i,owner:owner.name,audience:f.players.map(u=>u.i)})
     }
     this.finishExchangeForms(pairs,false);this.endFight(f,true);return
    }
    if(c.kind!=='attack')continue
    const directKO=this.hit(m,n,p.region,owner,other,i===0,f.players.some(u=>this.observed(u)),f.basePower,slot)
    if(w&&directKO&&n===w)finisher=m
   }
   this.chip([left,right],p.region,f)
   this.finishExchangeForms(pairs,false)
  }
  if(!w){
   if(!living(p).length||!living(q).length)this.endFight(f,true)
   else this.nextFightTurn(f)
   return
  }
  if(caught||!w.hp){
   const scentMult=this.activeScent(p)?.kind==='fragrant'?1.2:1
   const xp=Math.round(this.defeatXp(w)*scentMult)
   const catchXp=this.faction?.id==='plasma'?Math.round(xp*1.25):xp
   const evCfg=this.d.rules.growth?.effortValues?.multipliers||{wild:4,trainer:8,boss:12}
   if(caught)this.xp(p,catchXp,a.replace);else this.rewardDefeat(p,w,finisher,(w.event||w.sycamore)?evCfg.boss:evCfg.wild,scentMult)
   if(!p.megaSpotClaimed&&this.faction?.id==='flare'&&this.megaSpot&&this.time<this.megaSpot.until&&this.megaSpot.regionId===p.region.id){
    p.megaSpotClaimed=true
    const spotReward=this.pickSmartMegaStone(p,p.region)||'omni-tm'
    this.add(p,spotReward,true)
    if(this.observed(p)){
     this.scenes.push({kind:'loot',id:spotReward,audience:[p.i]})
     this.note('메가 스팟 첫 토벌/포획 보너스! '+(this.d.itemsById.get(spotReward)?.nameKo||spotReward)+' 획득!','loot',p)
    }
   }
   this.wild=this.wild.filter(x=>x!==w)
   if(!w.event&&!w.ub&&!w.sycamore)this.scheduleWildRespawn(w.region)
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
     if(w.event.rewardItemId){
      const id=(w.ub||this.allowSoloDrop(w.event.rewardItemId))?w.event.rewardItemId:this.regionalDrop(p.region,'common',this.time,{unrestricted:true})
      if(id)this.add(p,id,true)
     }
     const coinReward=w.ub?250:200
     p.coins+=coinReward
     if(p.stats)p.stats.coinsEarned+=coinReward
     this.xp(p,Math.round(xp*.35))
    }
    const result=caught?'포획':'토벌'
    this.note(p.region.nameKo+' · '+w.spec.nameKo+' '+result+'!','legend')
    this.scenes.push({kind:'legend',region:p.region,species:w.spec,result})
   }
   const soloReward=this.takeSoloWildReward(w)
   if(caught){
    w.hp=w.max;w.status={};w.ev={H:0,A:0,B:0,C:0,D:0,S:0};w.faintedAt=null;p.caught++
    if(w.ub){
     const bb=this.highestCombatStat(w)
     if(bb){w.ev[bb]=Math.min(252,(w.ev[bb]||0)+40);this.refresh(w);w.hp=w.max}
     if(this.observed(p))this.note('울트라비스트 합류! 비스트부스트 노력치 보너스 ('+(evStatLabels[bb]||bb)+'+40)!','ready',p)
    }
    if(p.team.length<6){p.team.push(w);this.grantSoloWildReward(p,soloReward,w);this.syncBadges(p)}
    else if(a.replace&&p.team.includes(a.replace)){
     if(a.replace.held&&!a.replace.harvestedBerry&&count(p)<24)this.add(p,a.replace.held)
     p.team[p.team.indexOf(a.replace)]=w;this.grantSoloWildReward(p,soloReward,w);this.syncBadges(p)
    }
    else{
     p.regionEvent={
      kind:'captureSwap',regionId:p.region.id,deadline:this.time+10000,
      title:'포획 성공 · 파티 교체',
      text:w.spec.nameKo+'을(를) 포획했다! 10초 안에 교체할 포켓몬을 선택하거나 놓아주자.',
      captured:w,...(soloReward?{soloReward}:{})
     }
     p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
    }
   }else{
    if(w.fished&&w.held&&this.d.itemsById.has(w.held)){
     this.add(p,w.held,true)
     if(this.observed(p))this.note('낚시 보상! '+this.d.itemsById.get(w.held).nameKo+' 획득!','loot',p)
    }
    this.grantSoloWildReward(p,soloReward);p.kills++;if(p.stats){p.stats.wildKo++;if(w.event)p.stats.legendKo++}
   }
   if(this.observed(p)&&caught)this.note(w.spec.nameKo+' 포획!'+' +'+catchXp+' XP','capture',p)
   this.endFight(f)
  }else if(!living(p).length){this.endFight(f)}else{
   const fleeChance=a.kind==='ball'?(this.g.wild.wildFleeChanceAfterFailedThrow??.45):(this.g.wild.wildFleeChanceAfterExchange??.12)
   const expired=this.time-f.start>=90000||w.expiry<=this.time
   const wantsFlee=!w.noFlee&&!w.wildNoFlee&&!this.tutorialScripted&&this.random()<fleeChance
   if(!w.noFlee&&!w.wildNoFlee&&(expired||wantsFlee)&&this.canLeaveWild(w,p)){
    if(this.observed(p)){this.note(w.spec.nameKo+'이(가) 도망쳤다!','flee',p);this.scenes.push({kind:'flee',wild:w,audience:[p.i]})}
    this.endFight(f,true)
   }else{
    if(wantsFlee&&w.status?.trap&&this.observed(p))this.note(w.spec.nameKo+'은(는) 구속 상태라 도망칠 수 없었다!','status_trap',p)
    this.nextFightTurn(f)
   }
  }
 }
 effect(m){return this.d.itemsById.get(this.effectiveHeld(m))?.effect||{}}
 activeTypes(m){if(m.teraType)return [m.teraType];if(m.battleTemp?.typeOverride?.length)return m.battleTemp.typeOverride;if(m.battleTemp?.transformed?.types?.length)return m.battleTemp.transformed.types;return m.spec.types}
 initiative(m,z=null,owner=null){
  const ab=this.combatAbility(m)
  const tr=z?.room==='trick-room'
  if(ab==='stall')return tr?1e7:-1e7
  const quick=(this.effectiveHeld(m)==='quick-claw'&&this.random()<.2)||(ab==='quick-draw'&&this.random()<.3)
  return this.speed(m,z,owner)+(quick?(tr?-100000:100000):0)
 }
 speed(m,z=null,owner=null){
  let s=this.stat(m,'S')*(m.status.paralysis?.5:1)*this.stageMult(m.battleTemp?.stages?.spe||0)
  const ab=this.combatAbility(m)
  const reg=z||owner?.region||this.players.find(p=>p.team.includes(m))?.region
  if(reg){
   const w=reg.weather,f=reg.field
   if(w==='rain'&&ab==='swift-swim')s*=2
   if(w==='sun'&&ab==='chlorophyll')s*=2
   if(w==='sand'&&ab==='sand-rush')s*=2
   if((w==='snow'||w==='blizzard')&&ab==='slush-rush')s*=2
   if(f==='electric'&&ab==='surge-surfer')s*=2
   if(((ab==='protosynthesis'&&w==='sun')||(ab==='quark-drive'&&f==='electric'))&&this.highestCombatStat(m)==='S')s*=1.5
  }
  if(ab==='unburden'&&m.battleTemp?.unburden&&!this.effectiveHeld(m))s*=2
  if(ab==='quick-feet'&&Object.keys(m.status||{}).some(k=>k!=='flinch'&&k!=='confusion')){
   s=this.stat(m,'S')*this.stageMult(m.battleTemp?.stages?.spe||0)*1.5
  }
  const battle=this.round?this.finalBattle:(owner?.fight||null)
  if(battle&&owner&&this.getSide(battle,this.sideKey(owner))?.tailwind>0)s*=2
  return Math.max(1,Math.floor(s))
 }
 versus(type,n){return this.activeTypes(n).reduce((v,t)=>v*this.d.typesById.get(type).versus[t],1)}
 matchup(m,n){return this.activeTypes(m).reduce((v,t)=>v+this.versus(t,n),0)/this.activeTypes(m).length}
 stat(m,key){
  const e=this.effect(m)
  const boost=e.stats?.includes(key)&&(!e.species||e.species.includes(m.spec.dex))&&(!e.requiresEvolutionEdge||this.d.evolutionsByFrom.has(m.spec.id))
  const rawStat=(key!=='H'&&m.battleTemp?.transformed?.stat?.[key])?m.battleTemp.transformed.stat[key]:m.stat[key]
  let v=rawStat*(boost?e.multiplier:1)
  const ab=this.combatAbility(m)
  const hasMajor=Object.keys(m.status||{}).some(k=>k!=='flinch'&&k!=='confusion')
  if(key==='A'&&(ab==='huge-power'||ab==='pure-power'))v*=2
  if(key==='A'&&ab==='hustle')v*=1.5
  if(key==='A'&&ab==='guts'&&hasMajor)v*=1.5
  if(key==='B'&&ab==='marvel-scale'&&hasMajor)v*=1.5
  const reg=this.players.find(p=>p.team.includes(m))?.region||m.region
  if(key==='A'&&ab==='orichalcum-pulse'&&reg?.weather==='sun')v*=1.33
  if(key==='C'&&ab==='hadron-engine'&&reg?.field==='electric')v*=1.33
  if(key==='C'&&ab==='solar-power'&&reg?.weather==='sun')v*=1.5
  if(key==='B'&&ab==='grass-pelt'&&reg?.field==='grassy')v*=1.5
  if((key==='A'||key==='D')&&ab==='flower-gift'&&reg?.weather==='sun')v*=1.5
  if((key==='A'||key==='S')&&ab==='slow-start'&&(m.battleTemp?.slowStartTurns||0)>0)v*=0.5
  if((key==='A'||key==='C')&&ab==='defeatist'&&m.hp<=m.max*0.5)v*=0.5
  if(key==='A'&&ab==='gorilla-tactics')v*=1.5
  if(key!=='S'&&((ab==='protosynthesis'&&reg?.weather==='sun')||(ab==='quark-drive'&&reg?.field==='electric'))&&this.highestCombatStat(m)===key)v*=1.3
  return v
 }
 spawnVillain(forceRank=null){
  const fData=this.faction
  if(!fData||!this.safe.length)return null
  const zones=this.safe.filter(z=>!this.isRaidZone(z))
  const z=this.pick(zones)
  if(!z)return null
  const rank=forceRank||(this.villainDefeats>=16&&(this.stage||1)>=3&&!this.villains.some(v=>v.rank==='boss')?'boss':this.villainDefeats>=8&&(this.stage||1)>=2&&!this.villains.some(v=>v.rank==='admin')?'admin':'grunt')
  const [,min,max]=phase(this.g.wild.levelBands,this.time),mid=Math.round((min+max)/2)
  let id,nameKo,avatar,bgmTeam=fData.bgmTeam,bgmId='',speciesIds,teamSets=null,lv
  if(rank==='grunt'){
   const n=(this.stage||1)<2?1:(this.stage||1)<4?2:3
   id='grunt-'+this.nextId;nameKo=fData.nameKo+' 조무래기';avatar=this.pick(fData.gruntAvatars)
   speciesIds=Array.from({length:n},()=>this.pick(fData.gruntPool))
   lv=clamp(mid-1,8,this.g.levelCurve.cap)
  }else{
   const pool=rank==='boss'?fData.bosses:fData.admins
   const tmpl=this.pick(pool)
   id=tmpl.id;nameKo=tmpl.nameKo;avatar=tmpl.avatar;bgmTeam=tmpl.bgmTeam||fData.bgmTeam;bgmId=tmpl.bgmId||''
   speciesIds=tmpl.team;teamSets=tmpl.sets||null;lv=clamp(mid+(rank==='boss'?4:2),rank==='boss'?24:16,this.g.levelCurve.cap)
  }
  const team=rank==='grunt'?speciesIds.map(s=>this.ensureDamagingMove(this.create(s,lv,{held:null}))):this.buildNpcTeam(speciesIds,teamSets,lv)
  const v={id,rank,nameKo,avatar,bgmTeam,bgmId,region:z,team,lock:null,spawnedAt:this.time}
  this.villains.push(v)
  return v
 }
 encounterVillain(p,v){
  if(this.finalPending||p.fight||this.buried(p)||this.inPresentation(p)||!living(v).length)return false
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
  const z=region||this.pickColdZone(this.safe.filter(r=>!this.isRaidZone(r)))
  if(!pool.length||!z)return null
  const id=this.pick(pool),[,min,max]=phase(this.g.wild.levelBands,this.time),lv=clamp(Math.round((min+max)/2)+4,26,this.g.levelCurve.cap)
  const rewards=['omni-tm','ability-patch','choice-band','choice-specs','choice-scarf','life-orb','assault-vest','leftovers','focus-sash'].filter(r=>this.d.itemsById.has(r))
  const rewardItemId=rewards.length?this.pick(rewards):null
  const mon=Object.assign(this.create(id,lv,{held:null}),{region:z,expiry:this.time+240000,ub:true,event:{pokemonId:id,category:'ultraBeast',rewardItemId}})
  this.wild.push(mon)
  this.note(z.nameKo+' · 울트라비스트 '+mon.spec.nameKo+' 출현!','legend')
  this.scenes.push({kind:'legend',region:z,species:mon.spec})
  return mon
 }
 spawnGmaxRaid(region=null,bossId=null){
  const bosses=this.d.phase4?.gmaxBosses||[]
  const z=region||this.pickColdZone(this.safe.filter(r=>!this.wild.some(m=>m.event&&m.region===r)))
  const boss=bossId?this.d.gmaxById?.get(bossId):this.pick(bosses)
  if(!z||!boss)return null
  const [,min,max]=phase(this.g.wild.levelBands,this.time),lv=clamp(Math.round((min+max)/2)+5,26,this.g.levelCurve.cap)
  const mon=Object.assign(this.create(boss.id,lv,{held:null}),{gmax:true,physical:this.random()<.5})
  mon.max=Math.max(220,Math.round(mon.max*2.2));mon.hp=mon.max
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
  if(this.done||this.round||this.finalPending||this.buried(p)||p.fight||this.inPresentation(p)||p.regionEvent||p.busy&&p.busy.kind!=='search'||!raid||raid.mon.hp<=0||raid.region!==p.region||this.time<(p.raidCd||0))return false
  const lead=living(p)[0]
  if(!lead)return false
  this.cancelAction(p);delete p.pendingWish;p.restEpoch++
  p.raidCd=this.time+5000
  if(raid.mon.battleTemp)raid.mon.battleTemp.kingsShield=false
  if(lead.battleTemp)lead.battleTemp.kingsShield=false
  const before=raid.mon.hp
  this.prepareExchangeForms([[lead,p],[raid.mon,null]],false)
  const raidPlayerSlot=aiPickMoveSlot(this,lead,raid.mon,p.region,false)
  this.hit(lead,raid.mon,p.region,p,null,true,this.observed(p),this.basePower(),raidPlayerSlot)
  const dealt=Math.max(0,before-raid.mon.hp)
  if(p.stats)p.stats.gmaxDmg+=dealt
  raid.damageByPlayer[p.i]=(raid.damageByPlayer[p.i]||0)+dealt
  if(dealt>0){
   const hitXp=Math.max(15,Math.round(dealt*.6))
   const hitCoins=Math.max(10,Math.round(dealt*.25))
   this.xp(p,hitXp)
   p.coins+=hitCoins
   if(p.stats)p.stats.coinsEarned+=hitCoins
   if(this.observed(p))this.note('거다이맥스 타격 보상! +'+hitCoins+' P · +'+hitXp+' XP','loot',p)
  }
  if(raid.mon.hp>0){
   const raidBossSlot=aiPickMoveSlot(this,raid.mon,lead,p.region,false)
   this.hit(raid.mon,lead,p.region,null,p,false,this.observed(p),Math.max(20,Math.round(this.basePower()*.7)),raidBossSlot)
  }
  this.restoreBattlePp(lead);this.resetBattleTemp(lead);lead.heldConsumedInBattle=false;this.restoreBattlePp(raid.mon);this.resetBattleTemp(raid.mon);raid.mon.heldConsumedInBattle=false
  if(lead.spec.id==='aegislash-blade'||lead.spec.id.startsWith('castform-'))this.revertBattleForm(lead)
  if(raid.mon.spec.id==='aegislash-blade'||raid.mon.spec.id.startsWith('castform-'))this.revertBattleForm(raid.mon)
  this.finishExchangeForms([[lead,p],[raid.mon,null]],false)
  if(raid.mon.hp<=0){
   const evCfg=this.d.rules.growth?.effortValues?.multipliers||{wild:4,trainer:8,boss:12}
   let mvpPlayer=p,mvpDmg=-1
   for(const [idx,dmg] of Object.entries(raid.damageByPlayer)){
    const q=this.players[+idx]
    if(!q||q.out)continue
    if(dmg>mvpDmg||(dmg===mvpDmg&&q===p)){mvpDmg=dmg;mvpPlayer=q}
   }
   p.coins+=250;this.xp(p,400);this.awardEv(p,raid.mon,evCfg.boss)
   if(p.stats){p.stats.gmaxKo++;p.stats.coinsEarned+=250}
   this.add(p,'full-restore',true)
   this.add(p,'exp-candy-l',true)
   if(this.observed(p))this.note('거다이맥스 막타 보상! +250 P · +400 XP · 회복약 · 경험사탕L','loot',p)
   mvpPlayer.coins+=400;this.xp(mvpPlayer,700)
   if(mvpPlayer.stats)mvpPlayer.stats.coinsEarned+=400
   if(mvpPlayer!==p)this.awardEv(mvpPlayer,raid.mon,evCfg.boss)
   const mvpReward=this.pickSmartMegaStone(mvpPlayer,p.region)||'omni-tm'
   if(mvpReward)this.add(mvpPlayer,mvpReward,true)
   if(this.observed(mvpPlayer))this.note('거다이맥스 최다 딜(MVP) 보상! +400 P · +700 XP · '+(this.d.itemsById.get(mvpReward)?.nameKo||mvpReward),'loot',mvpPlayer)
   const thresh=raid.mon.max*0.10
   for(const [idx,dmg] of Object.entries(raid.damageByPlayer)){
    const q=this.players[+idx]
    if(q&&q!==p&&q!==mvpPlayer&&!q.out&&dmg>=thresh){
     q.coins+=200;this.xp(q,400);this.awardEv(q,raid.mon,evCfg.trainer)
     if(q.stats)q.stats.coinsEarned+=200
     this.add(q,'exp-candy-m',true)
     if(this.observed(q))this.note('거다이맥스 기여 보상! +200 P · +400 XP · 경험사탕M','loot',q)
    }
   }
   this.note(p.region.nameKo+' · '+raid.mon.spec.nameKo+' 토벌! 막타: '+p.name+(mvpPlayer!==p?' (최다 딜: '+mvpPlayer.name+')':''),'legend')
   this.gmaxRaid=null
  }
  this.battlePresentation([p])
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
   const region=this.pickColdZone(pref.length?pref:open.length?open:fallback)
   if(!region)break
   usedRegions.add(region.id)
   picked.push({regionId:region.id,gymId:gym.id,type:gym.type,typeKo:gym.typeKo,badgeId:gym.badgeId,nameKo:gym.nameKo,avatar:gym.avatar,gen:gym.gen,cleared:false,clearedBy:null,lockedBy:null})
  }
  this.activeGyms=picked
  if(picked.length)this.note('체육관 4곳 개관! '+picked.map(g=>this.zone.get(g.regionId).nameKo+'('+g.typeKo+')').join(', '),'zoneWarning')
  return picked
 }
 challengeGym(p){
  if(this.done||this.round||p.fight||this.inPresentation(p)||p.regionEvent||this.finalPending||this.buried(p)||p.busy&&p.busy.kind!=='search'||this.isRaidZone(p.region))return false
  if(!living(p).length)return false
  if(p.badgeType){if(this.observed(p))this.note('이미 배지를 보유 중이라 추가 관장 도전은 불가능하다!','error',p);return false}
  const slot=this.activeGyms?.find(g=>g.regionId===p.region.id&&!g.cleared)
  if(!slot)return false
  if(slot.lockedBy!=null){if(this.observed(p))this.note('다른 트레이너가 관장에게 도전 중이다!','error',p);return false}
  const gym=this.d.gymLeadersById?.get(slot.gymId)
  if(!gym)return false
  slot.lockedBy=p.i
  const [,min,max]=phase(this.g.wild.levelBands,this.time),lv=clamp(Math.round((min+max)/2)+3,18,this.g.levelCurve.cap)
  const monTeam=(this.tutorialScripted&&slot.tutorialTeam)?slot.tutorialTeam.map(s=>{const m=this.create(s,slot.tutorialLevel||10,{held:null});if(slot.tutorialMaxHp){m.max=Math.min(m.max,slot.tutorialMaxHp);m.hp=m.max}return m}):this.buildNpcTeam(gym.team,gym.sets,lv)
  return this.startLeagueFight(p,{role:'gym',id:gym.id,bgmId:gym.id,nameKo:gym.nameKo,avatar:gym.avatar,gen:gym.gen,type:gym.type,typeKo:gym.typeKo,badgeId:gym.badgeId,regionId:p.region.id,team:monTeam})
 }
 challengeElite(p){
  if(this.done||this.round||p.fight||this.inPresentation(p)||p.regionEvent||this.finalPending||this.buried(p)||p.busy&&p.busy.kind!=='search'||this.isRaidZone(p.region))return false
  if(!living(p).length)return false
  const slot=this.activeElites?.find(e=>e.regionId===p.region.id)
  const elite=slot&&this.d.eliteFourById?.get(slot.eliteId)
  if(!elite||p.defeatedElites?.has(elite.id))return false
  const [,min,max]=phase(this.g.wild.levelBands,this.time),lv=clamp(Math.round((min+max)/2)+5,36,this.g.levelCurve.cap)
  return this.startLeagueFight(p,{role:'elite',id:elite.id,bgmId:elite.id,nameKo:elite.nameKo,avatar:elite.avatar,gen:elite.gen,regionId:p.region.id,team:this.buildNpcTeam(elite.team,elite.sets,lv)})
 }
 peekChampion(){const gens=this.faction?.generations||[4];const gen=gens[Math.abs(this.seed)%gens.length]||4;return this.d.championsByGen?.get(gen)||this.d.championsByGen?.get(4)||null}
 startChampion(p,fixedGen=null){
  if(!this.done||this.winner!==p||this.championDone||p.fight||this.inPresentation(p)||!p.team.length)return false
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
  return this.startLeagueFight(p,{role:'champion',id:champ.id,bgmId:champ.bgmId||champ.id,nameKo:champ.nameKo,avatar:champ.avatar,gen:champ.gen,regionId:p.region.id,team:this.buildNpcTeam(champ.team,champ.sets,lv)})
 }
 startLeagueFight(p,league){
  if(p.fight||this.buried(p)||this.inPresentation(p))return false
  this.cancelAction(p);delete p.pendingWish;p.restEpoch++
  this.promoteLiving(p)
  const npc=league.role==='villain'?{role:'villain',team:league.bgmTeam,rank:league.rank,id:league.bgmId}:{role:league.role,gen:league.gen,id:league.bgmId||league.id}
  const f={id:this.nextId++,enteredUids:{[p.i]:[p.team[0].uid]},players:[p],league,villain:league.villain||null,npc,trickRoomTurns:0,sides:{},revealed:this.freshRevealed(),deadline:this.time+(this.tutorialScripted?999999:10000),start:this.time,sequence:0,basePower:this.basePower()}
  const foeSpec=(league.team.find(m=>m.hp)||league.team[0])?.spec
  if(this.observed(p)){
   this.scenes.push({kind:'vs',foe:{name:league.nameKo,avatar:league.avatar},foeSpec,audience:[p.i]})
   this.scenes.push({kind:'sendout',nearSpec:p.team[0]?.spec,farSpec:foeSpec,nearSeat:p.i,farSeat:-1,nearName:p.name,farName:league.nameKo,audience:[p.i]})
  }
  Object.assign(p,{fight:f,busy:null,regionEvent:null,hidden:0,next:null,choice:null,think:this.time+(p.ai?.reactionMs??this.decisionMs)})
  for(const mon of [...p.team,...(league.team||[])]){this.restoreBattlePp(mon);this.resetBattleTemp(mon)}
  this.leagueEntries(p,league,[p,league])
  this.openFightTurn(f)
  if(this.observed(p))this.note(league.nameKo+(league.role==='villain'?' 조우!':' 승부 개시!'),'encounter',p)
  return true
 }
 chooseLeague(p,choice){
  const f=p.fight
  if(!f?.league||p.choice||this.time<(f.opens||0)||this.time>f.deadline||p.human&&this.time===f.deadline)return false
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
  else if(choice.slot!==undefined&&choice.slot!==null){
   const m=p.team[0]
   const usable=this.usableMoveSlots(m)
   if(choice.slot==='struggle'){if(usable.length)return false}
   else if(typeof choice.slot!=='number'||!usable.includes(choice.slot))return false
  }
  p.choice=choice
  this.resolveLeague(f)
  return true
 }
 resolveLeague(f){
  const p=f.players[0],lg=f.league,c=p.choice||{kind:'attack'}
  const preLeft=p.team[0],preRight=lg.team[0]
  if(!preLeft?.hp||!preRight?.hp)return this.endFight(f)
  // Fair simultaneous turn: NPC commits move or tactical switch BEFORE reading player's choice
  const npcTier=this.npcAiTier(lg)
  const npcDecision=aiChooseNpcAction(this,f,lg,preRight,preLeft,p.region,npcTier)
  if(npcDecision.kind==='switch'&&npcDecision.m?.hp&&lg.team.includes(npcDecision.m)&&npcDecision.m!==lg.team[0]&&!preRight.status?.trap){
   const nIdx=lg.team.indexOf(npcDecision.m),prevNpcSpec=preRight?.spec
   this.onSwitchOut(preRight,null,this.observed(p),[p],[p.i])
   this.resetBattleTemp(preRight)
   if(preRight.spec.id==='aegislash-blade'||preRight.spec.id.startsWith('castform-'))this.revertBattleForm(preRight)
   ;[lg.team[0],lg.team[nIdx]]=[lg.team[nIdx],lg.team[0]]
   lg.team[0].battleTemp??=this.freshBattleTemp()
   lg.team[0].battleTemp.switchedInThisTurn=true
   f.npcLastSwitchTurn=f.sequence
   this.applyEntryHazards(f,null,lg.team[0],this.observed(p))
   this.leagueEntries(p,lg,[lg])
   if(this.observed(p)){
    this.scenes.push({kind:'switch',seat:-1,side:'far',name:lg.nameKo,fromSpec:prevNpcSpec,species:lg.team[0].spec,nearSpec:p.team[0]?.spec,audience:[p.i]})
    this.note(lg.nameKo+'은(는) '+lg.team[0].spec.nameKo+'(으)로 교체했다!',null,p)
   }
  }
  if(c.kind==='switch'&&c.m?.hp&&p.team.includes(c.m)&&c.m!==p.team[0]&&!p.team[0]?.status?.trap){
   const idx=p.team.indexOf(c.m),prevMon=p.team[0],prevSpec=prevMon?.spec
   if(prevMon){this.onSwitchOut(prevMon,p,this.observed(p),[p],[p.i]);this.resetBattleTemp(prevMon);if(prevMon.spec.id==='aegislash-blade'||prevMon.spec.id.startsWith('castform-'))this.revertBattleForm(prevMon)}
   ;[p.team[0],p.team[idx]]=[p.team[idx],p.team[0]]
   c.m.battleTemp??=this.freshBattleTemp()
   c.m.battleTemp.switchedInThisTurn=true
   this.prepareSwitchedForm(p,c.m)
   this.applyEntryHazards(f,p,c.m,this.observed(p))
   this.leagueEntries(p,lg,[p])
   if(!f.enteredUids[p.i].includes(c.m.uid))f.enteredUids[p.i].push(c.m.uid)
   if(this.observed(p))this.scenes.push({kind:'switch',seat:p.i,side:'near',name:p.name,fromSpec:prevSpec,species:c.m.spec,foeSpec:lg.team[0]?.spec,audience:[p.i]})
  }else if(c.kind==='item'){
   this.use(p,c.m,c.id,c.nature)
  }
  const left=p.team[0],right=lg.team[0]
  if(!left?.hp||!right?.hp)return this.endFight(f)
  const evCfg=this.d.rules.growth?.effortValues?.multipliers||{wild:4,trainer:8,boss:12}
  const npcActor={name:lg.nameKo,i:-1}
  this.prepareExchangeForms([[left,p],[right,null]],lg.role==='champion')
  if(left?.battleTemp)left.battleTemp.kingsShield=false
  if(right?.battleTemp)right.battleTemp.kingsShield=false
  const npcAttacking=npcDecision.kind==='attack'
  const playerAttacking=c.kind==='attack'
  if(playerAttacking&&npcAttacking){
   const pSlot=(c.slot!==undefined&&c.slot!==null)?c.slot:(p.human?this.resolveAttackMove(left,undefined).slot:aiPickMoveSlot(this,left,right,p.region,false,{tier:p.ai?.tier||'normal',battle:f,atkSideKey:this.sideKey(p),defSideKey:'foe',foeAliveCount:living(lg).length}))
   const eSlot=npcDecision.slot
   const pair=[
    {m:left,n:right,owner:p,other:npcActor,slot:pSlot,prio:this.effectiveMovePriority(left,this.resolveAttackMove(left,pSlot).move,p),init:this.initiative(left,p.region,p)},
    {m:right,n:left,owner:npcActor,other:p,slot:eSlot,prio:this.effectiveMovePriority(right,this.resolveAttackMove(right,eSlot).move,null),init:this.initiative(right,p.region,null)}
   ]
   const tr=p.region?.room==='trick-room'
   pair.sort((x,y)=>x.prio!==y.prio?y.prio-x.prio:x.init!==y.init?(tr?x.init-y.init:y.init-x.init):(this.random()<.5?-1:1))
   for(const [i,{m,n,owner,slot}] of pair.entries()){
    const isPlayer=owner===p
    this.hit(m,n,p.region,isPlayer?p:null,isPlayer?null:p,i===0,this.observed(p),f.basePower,slot)
    const evMult=lg.role==='gym'?evCfg.trainer:lg.role==='villain'?(lg.rank==='grunt'?evCfg.trainer:evCfg.boss):evCfg.boss
    if(isPlayer&&!n.hp)this.rewardDefeat(p,n,m,evMult)
   }
  }else if(npcAttacking){
   const eSlot=npcDecision.slot
   this.hit(right,left,p.region,null,p,true,this.observed(p),f.basePower,eSlot)
  }else if(playerAttacking){
   const pSlot=(c.slot!==undefined&&c.slot!==null)?c.slot:(p.human?this.resolveAttackMove(left,undefined).slot:aiPickMoveSlot(this,left,right,p.region,false,{tier:p.ai?.tier||'normal',battle:f,atkSideKey:this.sideKey(p),defSideKey:'foe',foeAliveCount:living(lg).length}))
   this.hit(left,right,p.region,p,null,true,this.observed(p),f.basePower,pSlot)
   const evMult=lg.role==='gym'?evCfg.trainer:lg.role==='villain'?(lg.rank==='grunt'?evCfg.trainer:evCfg.boss):evCfg.boss
   if(!right.hp)this.rewardDefeat(p,right,left,evMult)
  }
  this.chip([left,right],p.region,f)
  this.finishExchangeForms([[left,p],[right,null]],true)
  const prevEnemy=lg.team[0]
  const promotePlayer=!p.team[0]?.hp&&living(p).length&&living(lg).length
  this.promoteLiving(lg)
  if(promotePlayer){this.promoteLiving(p);if(p.team[0]?.hp)this.applyEntryHazards(f,p,p.team[0],this.observed(p))}
  const entrants=[...(promotePlayer?[p]:[]),...(lg.team[0]!==prevEnemy?[lg]:[])]
  if(entrants.length)this.leagueEntries(p,lg,entrants)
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
    this.add(p,'nature-mint',true);this.add(p,'omni-tm',true)
    for(const m of p.team)if(m.hp>0){m.hp=m.max;m.status={};this.syncHpForms(m,p)}
    this.note(lg.nameKo+' 격파! 성격 민트·만능 기술머신 및 파티 완전 회복!','ready',p)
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
   }else if(lg.role==='npcBattle'){
    if(lg.npcKind==='brycen'){
     p.coins+=220
     if(p.stats)p.stats.coinsEarned+=220
     p.maxStaminaBonus=(p.maxStaminaBonus||0)+20
     p.stamina2=Math.min(this.maxStamina2(p),p.stamina2+40)
     this.note('설산 · 담죽 격파! +220 P · 최대 스태미너 +20 · 스태미너 +20 회복!','ready',p)
    }else if(lg.npcKind==='n'){
     p.coins+=200
     if(p.stats)p.stats.coinsEarned+=200
     this.note('비밀 아지트 · N 격파! +200 P','ready',p)
    }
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

   if(this.finalPending){this.endFight(f);return}
   f.sequence++;p.choice=null;this.openFightTurn(f)
  }
 }
 battleAbility(m){
  const p=this.players.find(p=>p.team.includes(m)),f=p?.fight||this.players.find(p=>p.fight?.wild===m)?.fight
  if(this.round){const active=this.alive.map(p=>p.team[0]).filter(m=>m?.hp);return active.includes(m)&&(!active.some(x=>x!==m&&x.abilityId==='neutralizing-gas')||m.abilityId==='neutralizing-gas')?m.abilityId:null}
  if(!f||f.league||f.villain||f.wild?.event||f.wild?.ub||f.wild?.sycamore)return null
  const active=f.players.map(u=>this.activeMon(u)).concat(f.wild||[]).filter(x=>x?.hp)
  return active.includes(m)&&(!active.some(x=>x!==m&&x.abilityId==="neutralizing-gas")||m.abilityId==="neutralizing-gas")?m.abilityId:null
 }
 berry(m){
  if(!m.hp)return
  const e=this.effect(m),id=this.effectiveHeld(m)
  if(!id)return
  const owner=this.players.find(p=>p.team.includes(m))||null
  const inCombat=!!(this.round||owner?.fight||(!owner&&this.players.some(p=>p.fight&&(p.fight.wild===m||p.fight.league?.team.includes(m)||p.fight.villain?.team.includes(m)))))
  if(inCombat&&id.endsWith('-berry')){
   const foes=this.round
    ?this.alive.map(u=>u.team[0]).filter(x=>x&&x!==m&&x.hp)
    :owner?.fight
     ?(owner.fight.wild?[owner.fight.wild]:owner.fight.league?.team?.[0]?[owner.fight.league.team[0]]:owner.fight.players.filter(q=>q!==owner).map(q=>this.activeMon(q)).filter(Boolean))
     :this.players.filter(p=>p.fight&&(p.fight.wild===m||p.fight.league?.team.includes(m))).map(p=>this.activeMon(p)).filter(Boolean)
   if(foes.some(f=>['unnerve','as-one-glastrier','as-one-spectrier'].includes(this.combatAbility(f))))return
  }
  const itemMeta=this.d.itemsById.get(id)
  const healThresh=id.endsWith('-berry')&&this.combatAbility(m)==='gluttony'?Math.max(e.threshold||0,.5):(e.threshold||0)
  if(e.kind==='autoHeal'&&m.hp<=m.max*healThresh){
   m.hp=Math.min(m.max,m.hp+Math.floor((e.hp||ratio(m,e.hpRatio))*(this.battleAbility(m)==='ripen'?1.5:1)));this.consumeHeldInCombat(m,inCombat);if(inCombat&&id.endsWith('-berry')&&this.combatAbility(m)==='cud-chew'){m.battleTemp??=this.freshBattleTemp();m.battleTemp.cudChewBerry=id;m.battleTemp.cudChewPending=2};if(!inCombat)this.berryConsumed(m,id)
   if(inCombat&&itemMeta){
    const aud=this.battleAudienceFor(owner,null)
    this.emitCallout({mon:m,owner,label:itemMeta.nameKo,category:'item',icon:itemMeta.icon,sfx:'heal',scope:'battle',audience:aud})
    this.note(m.spec.nameKo+'은(는) '+itemMeta.nameKo+'(으)로 체력을 회복했다!','heal',this.round?null:owner?.fight?.players?.filter(u=>this.observed(u)))
   }
   this.syncHpForms(m)
  }
  if(e.kind==='autoCure'&&Object.keys(m.status).some(s=>e.cures.includes(s)||e.cures.includes(this.d.rules.statuses[s].slot))){
   this.cure(m,e.cures);this.consumeHeldInCombat(m,inCombat);if(inCombat&&id.endsWith('-berry')&&this.combatAbility(m)==='cud-chew'){m.battleTemp??=this.freshBattleTemp();m.battleTemp.cudChewBerry=id;m.battleTemp.cudChewPending=2};if(!inCombat)this.berryConsumed(m,id)
   if(inCombat&&itemMeta){
    const aud=this.battleAudienceFor(owner,null)
    this.emitCallout({mon:m,owner,label:itemMeta.nameKo,category:'item',icon:itemMeta.icon,sfx:'heal',scope:'battle',audience:aud})
    this.note(m.spec.nameKo+'은(는) '+itemMeta.nameKo+'(으)로 상태이상을 회복했다!','heal',this.round?null:owner?.fight?.players?.filter(u=>this.observed(u)))
   }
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
  if(wasAlive&&!m.hp){m.faintedAt=this.time;this.resetBattleTemp(m)}
  this.berry(m)
  if(m.hp>0)m.faintedAt=null
  const owner=this.players.find(p=>p.team.includes(m))||null
  const inCombat=!!(this.round||owner?.fight||(!owner&&this.players.some(p=>p.fight&&(p.fight.wild===m||p.fight.league?.team.includes(m)||p.fight.villain?.team.includes(m))))||(this.gmaxRaid?.mon===m))
  this.syncHpForms(m,owner,inCombat)
  if(wasAlive&&!m.hp&&inCombat){
   for(const foe of this.activeBattleFoes(m,null)){
    if(this.combatAbility(foe.m)==='soul-heart'){
     const aud=this.battleAudienceFor(foe.owner,owner)
     const noteAud=this.round?null:(foe.owner&&this.players.includes(foe.owner)&&this.observed(foe.owner)?[foe.owner]:null)
     this.emitCallout({mon:foe.m,owner:foe.owner,label:'소울하트',category:'ability',scope:'battle',audience:aud})
     this.modifyStage(foe.m,'C',1,!!noteAud,noteAud)
    }
   }
  }
 }
 grounded(m,foe=null){
  const ab=this.combatAbility(m,foe)
  return !this.activeTypes(m).includes('flying')&&this.effectiveHeld(m)!=='air-balloon'&&(ab!=='levitate'||this.hasMoldBreaker(foe))
 }
 hit(m,n,z,owner,other,first,visible,basePower=this.finalPower??this.basePower(),slot=undefined,hitOpts={}){
  if(!m.hp||!n.hp)return
  const battle=this.round?this.finalBattle:(owner?.fight||other?.fight||null)
  const ownerIsReal=!!(owner&&this.players.includes(owner))
  const otherIsReal=!!(other&&this.players.includes(other))
  const atkKey=this.sideKey(ownerIsReal?owner:null)
  const defKey=this.sideKey(otherIsReal?other:null)
  const aSide=battle?this.getSide(battle,atkKey):null
  const dSide=battle?this.getSide(battle,defKey):null
  m.battleTemp??=this.freshBattleTemp()
  n.battleTemp??=this.freshBattleTemp()
  const wasDestinyBond=!!m.battleTemp.destinyBond
  if(!hitOpts.bounced)m.battleTemp.destinyBond=false
  if(!hitOpts.bounced&&(m.status.sleep||m.status.freeze||m.status.flinch)){
   const st=m.status.sleep?'sleep':m.status.freeze?'freeze':'flinch'
   const text=m.spec.nameKo+'은(는) '+statusNames[st]+' 상태이므로 행동이 제한되었다!'
   if(visible){
    this.scenes.push({kind:'statusBlock',status:st,text,uid:m.uid,spec:m.spec,near:owner===this.me||other!==this.me&&owner?.i<other?.i,audience:this.round?this.players.map(x=>x.i):[owner?.i,other?.i].filter(x=>x!=null)})
    this.note(text,null,this.round?null:[owner,other].filter(u=>this.observed(u)))
   }
   if(st==='flinch'&&this.combatAbility(m)==='steadfast'){
    const aud=this.round?this.players.map(x=>x.i):[owner?.i,other?.i].filter(x=>x!=null)
    const noteAud=this.round?null:[owner,other].filter(u=>this.observed(u))
    if(visible)this.emitCallout({mon:m,owner:ownerIsReal?owner:null,label:'불굴의마음',category:'ability',scope:'battle',audience:aud})
    this.modifyStage(m,'S',1,visible,noteAud)
   }
   this.balance2Hit?.('blocked',m,n,owner,other,m.moves?.[slot]?.id??null,null,0,0,false,st)
   return
  }
  if(!hitOpts.bounced&&m.status.confusion&&this.random()<.25){
   this.damage(m,Math.floor((Math.floor(.4*m.level)+2)*40*this.effectiveStat(m,'A')/50/this.effectiveStat(m,'B'))+2)
   const text=m.spec.nameKo+'은(는) 혼란 상태이므로 자신을 공격했다!'
   if(visible){
    this.scenes.push({kind:'statusBlock',status:'confusion',text,uid:m.uid,spec:m.spec,fainted:!m.hp,near:owner===this.me||other!==this.me&&owner?.i<other?.i,audience:this.round?this.players.map(x=>x.i):[owner?.i,other?.i].filter(x=>x!=null)})
    this.note(text,null,this.round?null:[owner,other].filter(u=>this.observed(u)))
   }
   this.balance2Hit?.('blocked',m,n,owner,other,m.moves?.[slot]?.id??null,null,0,0,false,'confusion')
   return
  }
  if(!hitOpts.bounced&&m.battleTemp.infatuatedBy===n.uid&&this.combatAbility(m)!=='oblivious'&&this.random()<.5){
   const text=m.spec.nameKo+'은(는) 헤롱헤롱해서 기술을 쓰지 못했다!'
   if(visible){
    this.scenes.push({kind:'statusBlock',status:'infatuation',text,uid:m.uid,spec:m.spec,near:owner===this.me||other!==this.me&&owner?.i<other?.i,audience:this.round?this.players.map(x=>x.i):[owner?.i,other?.i].filter(x=>x!=null)})
    this.note(text,null,this.round?null:[owner,other].filter(u=>this.observed(u)))
   }
   this.balance2Hit?.('blocked',m,n,owner,other,m.moves?.[slot]?.id??null,null,0,0,false,'infatuation')
   return
  }
  if(!hitOpts.bounced&&!hitOpts.danced&&this.combatAbility(m,n)==='truant'){
   if(m.battleTemp.truantLoaf){
    m.battleTemp.truantLoaf=false
    const text=m.spec.nameKo+'은(는) 게으름을 피우고 있다!'
    if(visible){
     const tAud=this.round?this.players.map(x=>x.i):[owner?.i,other?.i].filter(x=>x!=null)
     this.emitCallout({mon:m,owner:ownerIsReal?owner:null,label:'게으름',category:'ability',scope:'battle',audience:tAud})
     this.scenes.push({kind:'statusBlock',status:'truant',text,uid:m.uid,spec:m.spec,near:owner===this.me||other!==this.me&&owner?.i<other?.i,audience:tAud})
     this.note(text,null,this.round?null:[owner,other].filter(u=>this.observed(u)))
    }
    this.balance2Hit?.('blocked',m,n,owner,other,m.moves?.[slot]?.id??null,null,0,0,false,'truant')
    return
   }
   m.battleTemp.truantLoaf=true
  }
  const resolvedMove=hitOpts.bouncedMove?{slotObj:null,move:hitOpts.bouncedMove}:this.resolveAttackMove(m,slot)
  const {slotObj,move}=resolvedMove
  this.balance2Hit?.('attempt',m,n,owner,other,move.id,move.type,0,0,false,hitOpts.bounced?'bounce':null)
  if(!hitOpts.bounced&&battle)this.revealMove(battle,m,move.id)
  const atkAbInit=this.combatAbility(m,n)
  let atkAb=atkAbInit
  let defAb=this.combatAbility(n,m)
  const isStatus=move.damageClass==='status'
  const myceliumBypass=isStatus&&atkAb==='mycelium-might'
  const bypassDefAb=this.hasMoldBreaker(m)||myceliumBypass
  const ppCost=(!hitOpts.bounced&&defAb==='pressure'&&move.targetId!==7&&move.id!=='struggle')?2:1
  if(slotObj)slotObj.pp=Math.max(0,(slotObj.pp||0)-ppCost)
  const isPhys=move.damageClass==='physical'
  const isStruggle=move.id==='struggle'
  const isOhko=OHKO_MOVES.has(move.id)
  const atkHeld=this.effectiveHeld(m)
  const defHeld=this.effectiveHeld(n)
  const inCombat=!!(battle||this.gmaxRaid?.mon===n||this.gmaxRaid?.mon===m)
  if(!hitOpts.bounced&&!hitOpts.danced){
   m.battleTemp.lastUsedMoveId=move.id
   if((CHOICE_ITEMS.has(atkHeld)||atkAb==='gorilla-tactics')&&!isStruggle&&!m.battleTemp.choiceLockedMoveId){
    m.battleTemp.choiceLockedMoveId=move.id
   }
  }
  const triggerDancer=()=>{
   if(!hitOpts.danced&&!hitOpts.bounced&&DANCE_MOVES.has(move.id)&&n.hp>0&&defAb==='dancer'){
    this.revealAbility(battle,n,'dancer')
    if(visible){
     this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'무희',category:'ability',scope:'battle',audience:aud})
     this.note(n.spec.nameKo+'의 무희 발동! '+move.nameKo+'을(를) 따라 췄다!',null,noteAud)
    }
    this.hit(n,m,z,other,owner,false,visible,basePower,undefined,{danced:true,bouncedMove:move})
   }
  }
  const aud=this.round?this.players.map(x=>x.i):[owner?.i,other?.i].filter(x=>x!=null)
  const noteAud=this.round?null:[owner,other].filter(u=>this.observed(u))
  const near=owner===this.me||other!==this.me&&owner?.i<other?.i
  if(move.id!=='kings-shield')m.battleTemp.protectStreak=0
  const isContact=!isStatus&&!!move.contact&&atkAb!=='long-reach'
  const emitStatusScene=(missed=false)=>{
   if(!visible)return
   const moveSeed=((this.time/100|0)*31+(m.uid||0)*17+(n.uid||0)*13)>>>0
   this.scenes.push({kind:'hit',statusMove:true,basePower:0,moveId:move.id,moveName:move.nameKo,moveType:move.type,moveClass:'status',missed,isCrit:false,effectiveness:1,hits:0,from:m,to:n,activeTypes:[move.type==='typeless'?'normal':move.type],moveSeed,near,fromHp:m.hp,before:n.hp,after:n.hp,attacker:owner?.name,defender:other?.name,attackingSeat:owner?.i,audience:aud})
  }
  const emitFail=(msg)=>{
   this.balance2Hit?.('failed',m,n,owner,other,move.id,move.type)
   emitStatusScene(false)
   if(visible)this.note(msg,null,noteAud)
  }
  // Aegislash Stance Change: BEFORE action execution
  const aegiBaseId=(m.formBaseSpec||m.spec).id
  if(aegiBaseId==='aegislash-shield'&&atkAb==='stance-change'){
   if(!isStatus&&m.spec.id==='aegislash-shield'){
    if(visible)this.emitCallout({mon:m,owner:ownerIsReal?owner:null,label:'배틀스위치',category:'ability',scope:'battle',audience:aud})
    this.setBattleForm(m,'aegislash-blade',owner,'배틀스위치')
   }else if(move.id==='kings-shield'&&m.spec.id==='aegislash-blade'){
    const fromName=m.spec.nameKo
    if(visible)this.emitCallout({mon:m,owner:ownerIsReal?owner:null,label:'배틀스위치',category:'ability',scope:'battle',audience:aud})
    this.revertBattleForm(m)
    if(owner&&this.observed(owner)){
     this.scenes.push({kind:'cry',spec:m.spec,audience:[owner.i]})
     this.note(fromName+' · 배틀스위치 → '+m.spec.nameKo+'!',null,owner)
    }
   }
  }
  // Effective move type (Aerilate / Dragonize)
  let moveType=move.type
  let typeConvertBoost=1
  if(!isStatus&&!isStruggle){
   if(move.id==='aura-wheel'&&atkAb==='hunger-switch'){moveType=m.battleTemp?.hangryMode?'dark':'electric'}
   else if(atkAb==='normalize'){moveType='normal';typeConvertBoost=1.2}
   else if(atkAb==='liquid-voice'&&SOUND_MOVES.has(move.id)){moveType='water'}
   else if(moveType==='normal'){
    if(atkAb==='aerilate'){moveType='flying';typeConvertBoost=1.2}
    else if(atkAb==='dragonize'){moveType='dragon';typeConvertBoost=1.2}
    else if(atkAb==='pixilate'){moveType='fairy';typeConvertBoost=1.2}
    else if(atkAb==='refrigerate'){moveType='ice';typeConvertBoost=1.2}
    else if(atkAb==='galvanize'){moveType='electric';typeConvertBoost=1.2}
   }
  }
  const effPrio=this.effectiveMovePriority(m,move,ownerIsReal?owner:null)
  const isSelfTarget=move.targetId===7||move.targetId===4||move.targetId===13||move.targetId===15
  // Psychic Terrain blocks priority attacks against grounded target
  if(!isStatus&&!isSelfTarget&&effPrio>0&&z.field==='psychic'&&this.grounded(n,m)){
   if(visible){
    const moveSeed=((this.time/100|0)*31+(m.uid||0)*17+(n.uid||0)*13)>>>0
    this.scenes.push({kind:'hit',basePower:this.effectiveMovePower(move),moveId:move.id,moveName:move.nameKo,moveType,moveClass:move.damageClass,missed:false,isCrit:false,effectiveness:0,hits:0,from:m,to:n,activeTypes:[moveType==='typeless'?'normal':moveType],moveSeed,near,fromHp:m.hp,before:n.hp,after:n.hp,attacker:owner?.name,defender:other?.name,attackingSeat:owner?.i,audience:aud})
    this.note(n.spec.nameKo+'은(는) 사이코필드로 선제공격('+move.nameKo+')을 막았다!',null,noteAud)
   }
   this.balance2Hit?.('immune',m,n,owner,other,move.id,moveType)
   return
  }
  // Dazzling / Queenly Majesty / Armor Tail block positive-priority attacks
  if(!isStatus&&!isSelfTarget&&effPrio>0&&!bypassDefAb&&['dazzling','queenly-majesty','armor-tail'].includes(defAb)){
   this.revealAbility(battle,n,defAb)
   const lb=this.abilityLabel(defAb)
   if(visible){
    const moveSeed=((this.time/100|0)*31+(m.uid||0)*17+(n.uid||0)*13)>>>0
    this.scenes.push({kind:'hit',basePower:this.effectiveMovePower(move),moveId:move.id,moveName:move.nameKo,moveType,moveClass:move.damageClass,missed:false,isCrit:false,effectiveness:0,hits:0,from:m,to:n,activeTypes:[moveType==='typeless'?'normal':moveType],moveSeed,near,fromHp:m.hp,before:n.hp,after:n.hp,attacker:owner?.name,defender:other?.name,attackingSeat:owner?.i,audience:aud})
    this.emitCallout({mon:n,owner:otherIsReal?other:null,label:lb,category:'ability',scope:'battle',audience:aud})
    this.note(n.spec.nameKo+'은(는) '+lb+'으로 선제공격('+move.nameKo+')을 막았다!',null,noteAud)
   }
   this.balance2Hit?.('immune',m,n,owner,other,move.id,moveType)
   return
  }
  // Prankster status moves fail against Dark-type targets
  if(isStatus&&!isSelfTarget&&atkAb==='prankster'&&this.activeTypes(n).includes('dark')){
   emitFail(m.spec.nameKo+'의 '+move.nameKo+'! 악 타입에게는 효과가 없었다!')
   return
  }
  // Protean / Libero: change user type to move type once per switch-in
  if(!hitOpts.bounced&&(atkAb==='protean'||atkAb==='libero')&&!m.battleTemp.proteanUsed&&!isStruggle&&moveType!=='typeless'&&!m.teraType){
   m.battleTemp.proteanUsed=true
   m.battleTemp.typeOverride=[moveType]
   if(visible)this.emitCallout({mon:m,owner:ownerIsReal?owner:null,label:this.abilityLabel(atkAb),category:'ability',scope:'battle',audience:aud})
  }
  // Damp / Bulletproof immunities
  if(EXPLOSION_MOVES.has(move.id)&&((defAb==='damp'&&!bypassDefAb)||atkAb==='damp')){
   const dampMon=(defAb==='damp'&&!bypassDefAb)?n:m
   const dampOwner=(defAb==='damp'&&!bypassDefAb)?(otherIsReal?other:null):(ownerIsReal?owner:null)
   if(dampMon)this.revealAbility(battle,dampMon,'damp')
   if(visible)this.emitCallout({mon:dampMon,owner:dampOwner,label:'습기',category:'ability',scope:'battle',audience:aud})
   emitFail(dampMon.spec.nameKo+'의 습기 특성으로 '+move.nameKo+'이(가) 불발되었다!')
   return
  }
  if(!isSelfTarget&&BALL_BOMB_MOVES.has(move.id)&&defAb==='bulletproof'&&!bypassDefAb){
   this.revealAbility(battle,n,'bulletproof')
   if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'방탄',category:'ability',scope:'battle',audience:aud})
   emitFail(n.spec.nameKo+'은(는) 방탄 특성으로 '+move.nameKo+'을(를) 막았다!')
   return
  }
  // Magic Bounce: reflect opponent-targeted status moves
  if(isStatus&&!isSelfTarget&&!hitOpts.bounced&&defAb==='magic-bounce'&&!bypassDefAb){
   const effBounce=STATUS_MOVE_EFFECTS[move.id]
   const reflectable=['stealth-rock','spikes','toxic-spikes','sticky-web','taunt','encore','disable','torment','embargo','heal-block','whirlwind','roar','captivate','venom-drench'].includes(move.id)||!!(effBounce&&(effBounce.target||effBounce.status))
   if(reflectable){
    this.revealAbility(battle,n,'magic-bounce')
    if(visible){
     this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'매직미러',category:'ability',scope:'battle',audience:aud})
     this.note(n.spec.nameKo+'의 매직미러가 '+move.nameKo+'을(를) 되받아쳤다!',null,noteAud)
    }
    this.balance2Hit?.('reflected',m,n,owner,other,move.id,moveType)
    return this.hit(n,m,z,other,owner,first,visible,basePower,undefined,{bounced:true,bouncedMove:move})
   }
  }
  // Soundproof / Wind Rider / Powder immunities
  if(!isSelfTarget&&move.id!=='perish-song'&&SOUND_MOVES.has(move.id)&&defAb==='soundproof'&&!bypassDefAb){
   this.revealAbility(battle,n,'soundproof')
   if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'방음',category:'ability',scope:'battle',audience:aud})
   emitFail(n.spec.nameKo+'은(는) 방음 특성으로 '+move.nameKo+'을(를) 막았다!')
   return
  }
  if(!isSelfTarget&&WIND_MOVES.has(move.id)&&defAb==='wind-rider'&&!bypassDefAb){
   this.revealAbility(battle,n,'wind-rider')
   this.balance2Hit?.('immune',m,n,owner,other,move.id,moveType)
   if(visible){
    this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'바람타기',category:'ability',scope:'battle',audience:aud})
    emitStatusScene(false)
    this.note(n.spec.nameKo+'은(는) 바람타기로 '+move.nameKo+'을(를) 무효화했다!',null,noteAud)
   }
   this.modifyStage(n,'A',1,visible,noteAud)
   return
  }
  if(!isSelfTarget&&POWDER_MOVES.has(move.id)&&(this.activeTypes(n).includes('grass')||defHeld==='safety-goggles'||(defAb==='overcoat'&&!bypassDefAb))){
   if(visible){
    if(defHeld==='safety-goggles')this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'방진고글',category:'item',icon:this.itemIcon('safety-goggles'),scope:'battle',audience:aud})
    else if(defAb==='overcoat'&&!bypassDefAb)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'방진',category:'ability',scope:'battle',audience:aud})
   }
   emitFail(n.spec.nameKo+'에게는 '+move.nameKo+'이(가) 통하지 않았다!')
   return
  }
  // Accuracy check (OHKO uses special formula; No Guard bypasses accuracy)
  const noGuard=atkAb==='no-guard'||defAb==='no-guard'
  if(isOhko){
   const isBoss=!!(n.event||n.ub||n.gmax||n.sycamore)
   const immuneType=move.id==='sheer-cold'&&this.activeTypes(n).includes('ice')
   const vOhko=this.versus(moveType,n)
   if(isBoss||m.level<n.level||immuneType||vOhko===0||(defAb==='sturdy'&&!bypassDefAb)){
    if(visible){
     const moveSeed=((this.time/100|0)*31+(m.uid||0)*17+(n.uid||0)*13)>>>0
     this.scenes.push({kind:'hit',basePower:0,moveId:move.id,moveName:move.nameKo,moveType,moveClass:move.damageClass,missed:false,isCrit:false,effectiveness:0,hits:0,from:m,to:n,activeTypes:[moveType],moveSeed,near,fromHp:m.hp,before:n.hp,after:n.hp,attacker:owner?.name,defender:other?.name,attackingSeat:owner?.i,audience:aud})
     this.note(m.spec.nameKo+'의 '+move.nameKo+'! 하지만 효과가 없었다!',null,noteAud)
    }
    this.balance2Hit?.('immune',m,n,owner,other,move.id,moveType)
    return
   }
   const ohkoAcc=noGuard?1:clamp((30+m.level-n.level)/100,.3,1)
   if(this.random()>=ohkoAcc){
    if(visible){
     const moveSeed=((this.time/100|0)*31+(m.uid||0)*17+(n.uid||0)*13)>>>0
     this.scenes.push({kind:'hit',basePower:0,moveId:move.id,moveName:move.nameKo,moveType,moveClass:move.damageClass,missed:true,isCrit:false,effectiveness:1,hits:0,from:m,to:n,activeTypes:[moveType],moveSeed,near,fromHp:m.hp,before:n.hp,after:n.hp,attacker:owner?.name,defender:other?.name,attackingSeat:owner?.i,audience:aud})
     this.note(m.spec.nameKo+'의 '+move.nameKo+'! 하지만 빗나갔다!',null,noteAud)
    }
    this.balance2Hit?.('miss',m,n,owner,other,move.id,moveType)
    return
   }
   const beforeOhko=n.hp
   const targetDestinyBondOhko=!!n.battleTemp?.destinyBond
   this.damage(n,n.hp)
   this.balance2Hit?.('ohko',m,n,owner,other,move.id,moveType,beforeOhko-n.hp,1,false,!n.hp)
   this.balance2Hit?.('damage',m,n,owner,other,move.id,moveType,beforeOhko-n.hp,1,false,!n.hp)
   if(visible){
    const moveSeed=((this.time/100|0)*31+(m.uid||0)*17+(n.uid||0)*13+beforeOhko)>>>0
    this.scenes.push({kind:'hit',basePower:150,moveId:move.id,moveName:move.nameKo,moveType,moveClass:move.damageClass,missed:false,isCrit:false,effectiveness:1,hits:1,from:m,to:n,activeTypes:[moveType],moveSeed,near,fromHp:m.hp,before:beforeOhko,after:n.hp,attacker:owner?.name,defender:other?.name,attackingSeat:owner?.i,audience:aud})
    this.note(m.spec.nameKo+'의 '+move.nameKo+'! 일격필살!',null,noteAud)
   }
   if(!n.hp&&targetDestinyBondOhko&&m.hp>0){
    this.damage(m,m.hp)
    if(visible)this.note(n.spec.nameKo+'의 길동무! '+m.spec.nameKo+'도 함께 쓰러졌다!',null,noteAud)
   }
   if(!n.hp&&owner&&other){
    const trainerMult=this.d.rules.growth?.effortValues?.multipliers?.trainer??8
    this.rewardDefeat(owner,n,m,trainerMult)
    this.rewardElimination(owner,other)
   }
   return !n.hp
  }
  if(!isStruggle&&!isSelfTarget&&!noGuard&&move.accuracy!==null){
   const diff=atkAb==='minds-eye'?(m.battleTemp?.stages?.acc||0)-Math.min(0,n.battleTemp?.stages?.eva||0):(m.battleTemp?.stages?.acc||0)-(n.battleTemp?.stages?.eva||0)
   let hitChance=(move.accuracy/100)*this.accStageMult(diff)
   if(atkAb==='compound-eyes')hitChance*=1.3
   if(atkAb==='victory-star')hitChance*=1.1
   if(atkAb==='hustle'&&isPhys)hitChance*=0.8
   if(!isSelfTarget&&defAb==='tangled-feet'&&!bypassDefAb&&n.status?.confusion)hitChance*=0.5
   if(isStatus&&!isSelfTarget&&defAb==='wonder-skin'&&!bypassDefAb)hitChance=Math.min(hitChance,0.5)
   hitChance=clamp(hitChance,.01,1)
   if(this.random()>=hitChance){
    if(visible){
     const moveSeed=((this.time/100|0)*31+(m.uid||0)*17+(n.uid||0)*13+Math.round(move.power||0))>>>0
     this.scenes.push({kind:'hit',basePower:this.effectiveMovePower(move),moveId:move.id,moveName:move.nameKo,moveType,moveClass:move.damageClass,missed:true,isCrit:false,effectiveness:1,hits:0,from:m,to:n,activeTypes:[moveType==='typeless'?'normal':moveType],moveSeed,near,fromHp:m.hp,before:n.hp,after:n.hp,attacker:owner?.name,defender:other?.name,attackingSeat:owner?.i,audience:aud})
     this.note(m.spec.nameKo+'의 '+move.nameKo+'! 하지만 빗나갔다!',null,noteAud)
    }
    if((move.crashRecoilFraction||0)>0&&m.hp>0){
     const cDmg=ratio(m,move.crashRecoilFraction)
     this.damage(m,cDmg)
     if(visible)this.note(m.spec.nameKo+'은(는) 반동으로 −'+cDmg+' 피해를 입었다!',null,noteAud)
    }
    this.balance2Hit?.('miss',m,n,owner,other,move.id,moveType)
    return
   }
  }
  // King's Shield (status protect move)
  if(move.id==='kings-shield'){
   this.balance2Hit?.('status',m,n,owner,other,move.id,moveType)
   emitStatusScene(false)
   const chance=1/Math.pow(2,m.battleTemp.protectStreak||0)
   if(this.random()<chance){
    m.battleTemp.kingsShield=true
    m.battleTemp.protectStreak=(m.battleTemp.protectStreak||0)+1
    if(visible)this.note(m.spec.nameKo+'은(는) 킹실드로 몸을 지킬 태세를 갖췄다!',null,noteAud)
   }else{
    m.battleTemp.protectStreak=0
    if(visible)this.note(m.spec.nameKo+'의 '+move.nameKo+'! 하지만 실패하고 말았다!',null,noteAud)
   }
   return
  }
  // Status moves (Stage 3 + Stage 5 tactical moves)
  if(isStatus){
   if((move.targetId===9||move.targetId===10||move.targetId===11)&&defAb==='good-as-gold'&&!bypassDefAb){
    this.revealAbility(battle,n,'good-as-gold')
    if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'황금몸',category:'ability',scope:'battle',audience:aud})
    emitFail(n.spec.nameKo+'의 황금몸으로 '+move.nameKo+'이(가) 효과가 없었다!')
    return
   }
   this.balance2Hit?.('status',m,n,owner,other,move.id,moveType)
   emitStatusScene(false)
   if(visible)this.note(m.spec.nameKo+'의 '+move.nameKo+'!',null,noteAud)
   const mid=move.id
   const weatherMap={'sunny-day':'sun','rain-dance':'rain','sandstorm':'sand',hail:'snow',snowscape:'snow'}
   const terrainMap={'electric-terrain':'electric','grassy-terrain':'grassy','psychic-terrain':'psychic','misty-terrain':'misty'}
   if(weatherMap[mid]){
    const kind=weatherMap[mid]
    z.weatherOverride={kind,endsAt:this.time+90000,sourceUid:m.uid}
    z.weather=kind
    if(visible)this.note('주변 날씨가 '+({sun:'쾌청',rain:'비',sand:'모래바람',snow:'설경'})[kind]+'(으)로 변했다! (90초)',null,noteAud)
    return
   }
   if(terrainMap[mid]){
    const kind=terrainMap[mid]
    this.setRegionField(z,kind,m.uid,90000,true)
    if(visible)this.note('발밑이 '+({electric:'일렉트릭',grassy:'그래스',psychic:'사이코',misty:'미스트'})[kind]+'필드로 변했다! (90초)',null,noteAud)
    return
   }
   if(mid==='trick-room'){
    const res=this.setRegionRoom(z,'trick-room',m.uid,90000)
    if(visible)this.note(res==='set'?'지역의 시공간이 뒤틀렸다! (트릭룸 90초)':'뒤틀렸던 시공간이 원래대로 돌아왔다!',null,noteAud)
    return
   }
   if(mid==='reflect'||mid==='light-screen'||mid==='aurora-veil'){
    if(mid==='aurora-veil'&&z.weather!=='snow'&&z.weather!=='blizzard'){
     if(visible)this.note('눈이 내리지 않아 오로라베일에 실패했다!',null,noteAud)
     return
    }
    if(aSide){
     const turns=atkHeld==='light-clay'?8:5
     const key=mid==='reflect'?'reflect':mid==='light-screen'?'lightScreen':'auroraVeil'
     aSide.walls[key]=turns
     if(visible)this.note(m.spec.nameKo+' 진영에 '+move.nameKo+' 전개! ('+turns+'턴)',null,noteAud)
    }
    return
   }
   if(mid==='tailwind'){
    if(aSide){aSide.tailwind=4;if(visible)this.note(m.spec.nameKo+' 진영에 순풍이 불기 시작했다! (4턴)',null,noteAud)}
    if(atkAb==='wind-rider'){
     this.revealAbility(battle,m,'wind-rider')
     if(visible)this.emitCallout({mon:m,owner:ownerIsReal?owner:null,label:'바람타기',category:'ability',scope:'battle',audience:aud})
     this.modifyStage(m,'A',1,visible,noteAud)
    }else if(atkAb==='wind-power'){
     m.battleTemp.charged=true
     this.revealAbility(battle,m,'wind-power')
     if(visible){
      this.emitCallout({mon:m,owner:ownerIsReal?owner:null,label:'풍력발전',category:'ability',scope:'battle',audience:aud})
      this.note(m.spec.nameKo+'은(는) 충전 상태가 되었다!',null,noteAud)
     }
    }
    return
   }
   if(mid==='safeguard'||mid==='mist'||mid==='lucky-chant'){
    if(aSide){
     const key=mid==='safeguard'?'safeguard':mid==='mist'?'mist':'luckyChant'
     aSide[key]=5
     if(visible)this.note(m.spec.nameKo+' 진영에 '+move.nameKo+' 전개! (5턴)',null,noteAud)
    }
    return
   }
   if(mid==='haze'){
    m.battleTemp.stages={atk:0,def:0,spa:0,spd:0,spe:0,acc:0,eva:0}
    n.battleTemp.stages={atk:0,def:0,spa:0,spd:0,spe:0,acc:0,eva:0}
    if(visible)this.note('모든 능력 변화가 원래대로 돌아왔다!',null,noteAud)
    return
   }
   if(mid==='captivate'){
    if(m.gender&&n.gender&&m.gender!==n.gender){
     this.modifyStage(n,'C',-2,visible,noteAud,{fromFoe:true,attacker:m,battle,targetOwner:otherIsReal?other:null,infiltrator:atkAb==='infiltrator'})
    }else if(visible)this.note('성별이 맞지 않아 효과가 없었다!',null,noteAud)
    return
   }
   if(mid==='venom-drench'){
    if(n.status?.poison){
     for(const k of ['A','C','S'])this.modifyStage(n,k,-1,visible,noteAud,{fromFoe:true,attacker:m,battle,targetOwner:otherIsReal?other:null,infiltrator:atkAb==='infiltrator'})
    }else if(visible)this.note('상대가 독 상태가 아니라 효과가 없었다!',null,noteAud)
    return
   }
   if(mid==='stealth-rock'||mid==='spikes'||mid==='toxic-spikes'||mid==='sticky-web'){
    if(dSide){
     if(mid==='stealth-rock')dSide.hazards.stealthRock=true
     else if(mid==='spikes')dSide.hazards.spikes=Math.min(3,(dSide.hazards.spikes||0)+1)
     else if(mid==='toxic-spikes')dSide.hazards.toxicSpikes=Math.min(2,(dSide.hazards.toxicSpikes||0)+1)
     else if(mid==='sticky-web')dSide.hazards.stickyWeb=true
     if(visible)this.note('상대 진영에 '+move.nameKo+' 설치!',null,noteAud)
    }
    return
   }
   if(mid==='defog'){
    if(dSide){dSide.walls.reflect=0;dSide.walls.lightScreen=0;dSide.walls.auroraVeil=0;dSide.safeguard=0;dSide.mist=0;dSide.hazards.stealthRock=false;dSide.hazards.spikes=0;dSide.hazards.toxicSpikes=0;dSide.hazards.stickyWeb=false}
    if(aSide){aSide.hazards.stealthRock=false;aSide.hazards.spikes=0;aSide.hazards.toxicSpikes=0;aSide.hazards.stickyWeb=false}
    if(n.hp)this.modifyStage(n,'eva',-1,visible,noteAud,{fromFoe:true,attacker:m,battle,targetOwner:otherIsReal?other:null,infiltrator:atkAb==='infiltrator'})
    if(visible)this.note('안개제거로 양 진영의 함정과 벽이 사라졌다!',null,noteAud)
    return
   }
   if(mid==='tidy-up'){
    if(aSide){aSide.hazards.stealthRock=false;aSide.hazards.spikes=0;aSide.hazards.toxicSpikes=0;aSide.hazards.stickyWeb=false}
    if(dSide){dSide.hazards.stealthRock=false;dSide.hazards.spikes=0;dSide.hazards.toxicSpikes=0;dSide.hazards.stickyWeb=false}
    this.modifyStage(m,'A',1,visible,noteAud)
    this.modifyStage(m,'S',1,visible,noteAud)
    if(visible)this.note('정리정돈으로 양 진영의 설치물이 제거되었다!',null,noteAud)
    return
   }
   if(mid==='whirlwind'||mid==='roar'){
    if(!bypassDefAb&&(defAb==='guard-dog'||defAb==='suction-cups')){
     const lb=this.abilityLabel(defAb)
     if(visible){this.emitCallout({mon:n,owner:otherIsReal?other:null,label:lb,category:'ability',scope:'battle',audience:aud});this.note(n.spec.nameKo+'은(는) '+lb+'으로 버텨냈다!',null,noteAud)}
     return
    }
    if(this.round||battle?.wild?.event||battle?.wild?.ub||battle?.wild?.sycamore||this.gmaxRaid?.mon===n){
     if(visible)this.note('이 상대는 날려보낼 수 없다!',null,noteAud)
     return
    }
    if(otherIsReal&&battle){
     const pool=other.team.filter(x=>x!==n&&x.hp>0)
     if(pool.length){
      const next=this.pick(pool)
      if(battle.activeUid)this.setActive(other,next)
      else{
       const idx=other.team.indexOf(next)
       ;[other.team[0],other.team[idx]]=[other.team[idx],other.team[0]]
       next.battleTemp??=this.freshBattleTemp()
       next.battleTemp.switchedInThisTurn=true
       this.applyEntryHazards(battle,other,next,visible)
      }
      if(visible)this.note(n.spec.nameKo+'은(는) '+move.nameKo+'에 밀려 강제 교체되었다!',null,noteAud)
     }else if(visible)this.note('교체할 포켓몬이 없어 효과가 없었다!',null,noteAud)
     return
    }
    if(battle?.league){
     const pool=battle.league.team.filter(x=>x!==n&&x.hp>0)
     if(pool.length){
      const next=this.pick(pool)
      const idx=battle.league.team.indexOf(next)
      ;[battle.league.team[0],battle.league.team[idx]]=[battle.league.team[idx],battle.league.team[0]]
      next.battleTemp??=this.freshBattleTemp()
      next.battleTemp.switchedInThisTurn=true
      this.applyEntryHazards(battle,null,next,visible)
      if(visible)this.note(n.spec.nameKo+'은(는) '+move.nameKo+'에 밀려 강제 교체되었다!',null,noteAud)
     }else if(visible)this.note('교체할 포켓몬이 없어 효과가 없었다!',null,noteAud)
     return
    }
    if(battle?.wild&&!battle.wild.noFlee){
     if(visible)this.note(n.spec.nameKo+'은(는) '+move.nameKo+'에 날아가 도망쳤다!','flee',noteAud)
     this.endFight(battle,true)
    }
    return
   }
   if(mid==='taunt'){
    if(!bypassDefAb&&(defAb==='oblivious'||defAb==='aroma-veil')){
     if(visible){this.emitCallout({mon:n,owner:otherIsReal?other:null,label:this.abilityLabel(defAb),category:'ability',scope:'battle',audience:aud});this.note(n.spec.nameKo+'은(는) '+this.abilityLabel(defAb)+' 특성으로 도발에 걸리지 않았다!',null,noteAud)}
     return
    }
    n.battleTemp.tauntTurns=3
    if(visible)this.note(n.spec.nameKo+'은(는) 도발에 걸렸다! (3턴)',null,noteAud)
    return
   }
   if(mid==='encore'){
    if(!bypassDefAb&&defAb==='aroma-veil'){
     if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'아로마베일',category:'ability',scope:'battle',audience:aud})
     return
    }
    const last=n.battleTemp.lastUsedMoveId
    if(!last||last==='struggle'){if(visible)this.note('하지만 실패했다!',null,noteAud);return}
    n.battleTemp.encoreMoveId=last;n.battleTemp.encoreTurns=3
    if(visible)this.note(n.spec.nameKo+'은(는) 앵콜 상태가 되었다! (3턴)',null,noteAud)
    return
   }
   if(mid==='disable'){
    if(!bypassDefAb&&defAb==='aroma-veil'){
     if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'아로마베일',category:'ability',scope:'battle',audience:aud})
     return
    }
    const last=n.battleTemp.lastUsedMoveId
    if(!last||last==='struggle'||n.battleTemp.disableTurns>0){if(visible)this.note('하지만 실패했다!',null,noteAud);return}
    n.battleTemp.disabledMoveId=last;n.battleTemp.disableTurns=4
    if(visible)this.note(n.spec.nameKo+'의 '+this.getMove(last).nameKo+'이(가) 사슬묶기에 봉인되었다! (4턴)',null,noteAud)
    return
   }
   if(mid==='torment'){
    if(!bypassDefAb&&defAb==='aroma-veil'){
     if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'아로마베일',category:'ability',scope:'battle',audience:aud})
     return
    }
    n.battleTemp.torment=true
    if(visible)this.note(n.spec.nameKo+'은(는) 트집에 걸렸다!',null,noteAud)
    return
   }
   if(mid==='embargo'){
    n.battleTemp.embargoTurns=5
    if(visible)this.note(n.spec.nameKo+'의 도구가 봉인되었다! (5턴)',null,noteAud)
    return
   }
   if(mid==='heal-block'){
    if(!bypassDefAb&&defAb==='aroma-veil'){
     if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'아로마베일',category:'ability',scope:'battle',audience:aud})
     return
    }
    n.battleTemp.healBlockTurns=5
    if(visible)this.note(n.spec.nameKo+'의 회복이 봉인되었다! (5턴)',null,noteAud)
    return
   }
   if(mid==='perish-song'){
    if(atkAb!=='soundproof'&&m.battleTemp.perishCount==null)m.battleTemp.perishCount=3
    if((defAb!=='soundproof'||bypassDefAb)&&n.battleTemp.perishCount==null)n.battleTemp.perishCount=3
    if(visible)this.note('멸망의 노래가 울려 퍼졌다! (3턴 뒤 기절)',null,noteAud)
    return
   }
   if(mid==='destiny-bond'){
    if(wasDestinyBond){
     if(visible)this.note('연속으로 길동무를 쓸 수 없어 실패했다!',null,noteAud)
     return
    }
    m.battleTemp.destinyBond=true
    if(visible)this.note(m.spec.nameKo+'은(는) 길동무를 걸었다!',null,noteAud)
    return
   }
   const eff=STATUS_MOVE_EFFECTS[mid]
   if(eff){
    if(eff.hpCost){const cost=Math.max(1,Math.floor(m.max*eff.hpCost));if(m.hp>cost)this.damage(m,cost);else{if(visible)this.note('체력이 부족해 실패했다!',null,noteAud);return}}
    if(eff.cureSelf)m.status={}
    if(eff.crit){m.battleTemp.critStage=Math.min(3,(m.battleTemp.critStage||0)+eff.crit);if(visible)this.note(m.spec.nameKo+'의 급소율이 올라갔다!','stat_up',noteAud)}
    if(eff.self)for(const [k,d] of Object.entries(eff.self))this.modifyStage(m,k,d,visible,noteAud)
    if(eff.target&&n.hp)for(const [k,d] of Object.entries(eff.target))this.modifyStage(n,k,d,visible,noteAud,{fromFoe:true,attacker:m,battle,targetOwner:otherIsReal?other:null,infiltrator:atkAb==='infiltrator',bypassAb:myceliumBypass})
    if(eff.status&&n.hp)this.applyStatus(n,eff.status,z,otherIsReal?other:null,ownerIsReal?owner:null,{fromFoe:true,attacker:m,battle,infiltrator:atkAb==='infiltrator',bypassAb:myceliumBypass})
    if(eff.selfKo)this.damage(m,m.hp)
   }else if(visible){
    this.note(move.nameKo+'의 효과는 준비 중이다.',null,noteAud)
   }
   triggerDancer()
   return
  }
  // Attacking moves blocked by King's Shield
  if(n.battleTemp?.kingsShield&&!isStruggle&&!move.bypassProtect&&atkAb!=='unseen-fist'&&atkAb!=='piercing-drill'){
   if(visible){
    const moveSeed=((this.time/100|0)*31+(m.uid||0)*17+(n.uid||0)*13+n.hp*7)>>>0
    this.scenes.push({kind:'hit',basePower:this.effectiveMovePower(move),moveId:move.id,moveName:move.nameKo,moveType,moveClass:move.damageClass,missed:false,isCrit:false,effectiveness:0,hits:0,from:m,to:n,activeTypes:[moveType==='typeless'?'normal':moveType],moveSeed,near,fromHp:m.hp,before:n.hp,after:n.hp,attacker:owner?.name,defender:other?.name,attackingSeat:owner?.i,audience:aud})
    this.note(n.spec.nameKo+'은(는) 킹실드로 '+move.nameKo+'을(를) 막았다!',null,noteAud)
   }
   if(isContact&&m.hp>0)this.modifyStage(m,'A',-1,visible,noteAud,{fromFoe:true,attacker:n,battle,targetOwner:ownerIsReal?owner:null})
   this.balance2Hit?.('blocked-move',m,n,owner,other,move.id,moveType)
   return
  }
  // Screen breaking attacks (before damage)
  if(dSide&&(move.id==='brick-break'||move.id==='psychic-fangs'||move.id==='raging-bull')){
   if(dSide.walls.reflect||dSide.walls.lightScreen||dSide.walls.auroraVeil){
    dSide.walls.reflect=0;dSide.walls.lightScreen=0;dSide.walls.auroraVeil=0
    if(visible)this.note(m.spec.nameKo+'의 '+move.nameKo+'이(가) 상대의 벽을 부쉈다!',null,noteAud)
   }
  }
  // Type immunity / absorb abilities (bypassed by Mold Breaker)
  if(!isStruggle&&!bypassDefAb){
   const healAbsorb=(frac,label)=>{
    this.balance2Hit?.('immune',m,n,owner,other,move.id,moveType)
    const heal=(n.battleTemp.healBlockTurns||0)>0?0:Math.max(1,Math.floor(n.max*frac))
    if(heal>0){n.hp=Math.min(n.max,n.hp+heal);this.syncHpForms(n,otherIsReal?other:null,inCombat)}
    if(visible){
     const moveSeed=((this.time/100|0)*31+(m.uid||0)*17+(n.uid||0)*13)>>>0
     this.scenes.push({kind:'hit',basePower:0,moveId:move.id,moveName:move.nameKo,moveType,moveClass:move.damageClass,missed:false,isCrit:false,effectiveness:0,hits:0,from:m,to:n,activeTypes:[moveType],moveSeed,near,fromHp:m.hp,before:n.hp,after:n.hp,attacker:owner?.name,defender:other?.name,attackingSeat:owner?.i,audience:aud})
     this.note(n.spec.nameKo+'의 '+label+'!'+(heal>0?' HP +'+heal:''),null,noteAud)
    }
   }
   const boostImm=(stat,delta,label)=>{
    this.balance2Hit?.('immune',m,n,owner,other,move.id,moveType)
    if(visible){
     const moveSeed=((this.time/100|0)*31+(m.uid||0)*17+(n.uid||0)*13)>>>0
     this.scenes.push({kind:'hit',basePower:0,moveId:move.id,moveName:move.nameKo,moveType,moveClass:move.damageClass,missed:false,isCrit:false,effectiveness:0,hits:0,from:m,to:n,activeTypes:[moveType],moveSeed,near,fromHp:m.hp,before:n.hp,after:n.hp,attacker:owner?.name,defender:other?.name,attackingSeat:owner?.i,audience:aud})
     this.note(n.spec.nameKo+'의 '+label+'!',null,noteAud)
    }
    this.modifyStage(n,stat,delta,visible,noteAud)
   }
   if(moveType==='fire'&&defAb==='flash-fire'){
    this.balance2Hit?.('immune',m,n,owner,other,move.id,moveType)
    this.revealAbility(battle,n,'flash-fire')
    n.battleTemp.flashFire=true
    if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'타오르는불꽃',category:'ability',scope:'battle',audience:aud})
    emitFail(n.spec.nameKo+'의 타오르는불꽃! 불꽃 기술의 위력이 올라갔다!')
    return
   }
   if(moveType==='water'&&(defAb==='water-absorb'||defAb==='dry-skin')){this.revealAbility(battle,n,defAb);if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:defAb==='water-absorb'?'저수':'건조피부',category:'ability',scope:'battle',audience:aud});healAbsorb(.25,defAb==='water-absorb'?'저수':'건조피부');return}
   if(moveType==='electric'&&defAb==='volt-absorb'){this.revealAbility(battle,n,defAb);if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'축전',category:'ability',scope:'battle',audience:aud});healAbsorb(.25,'축전');return}
   if(moveType==='ground'&&defAb==='earth-eater'){this.revealAbility(battle,n,defAb);if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'흙먹기',category:'ability',scope:'battle',audience:aud});healAbsorb(.25,'흙먹기');return}
   if(moveType==='electric'&&defAb==='lightning-rod'){this.revealAbility(battle,n,defAb);if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'피뢰침',category:'ability',scope:'battle',audience:aud});boostImm('C',1,'피뢰침');return}
   if(moveType==='water'&&defAb==='storm-drain'){this.revealAbility(battle,n,defAb);if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'마중물',category:'ability',scope:'battle',audience:aud});boostImm('C',1,'마중물');return}
   if(moveType==='electric'&&defAb==='motor-drive'){this.revealAbility(battle,n,defAb);if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'전기엔진',category:'ability',scope:'battle',audience:aud});boostImm('S',1,'전기엔진');return}
   if(moveType==='grass'&&defAb==='sap-sipper'){this.revealAbility(battle,n,defAb);if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'초식',category:'ability',scope:'battle',audience:aud});boostImm('A',1,'초식');return}
   if(moveType==='fire'&&defAb==='well-baked-body'){this.revealAbility(battle,n,defAb);if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'노릇노릇바디',category:'ability',scope:'battle',audience:aud});boostImm('B',2,'노릇노릇바디');return}
  }
  // Attacking moves: single move, NO type-split, 1.2x STAB (Adaptability 1.35x)
  let v=isStruggle?1:this.versus(moveType,n)
  if(!isStruggle&&(atkAb==='scrappy'||atkAb==='minds-eye')&&(moveType==='normal'||moveType==='fighting')&&this.activeTypes(n).includes('ghost')){
   v=this.activeTypes(n).filter(t=>t!=='ghost').reduce((acc,t)=>acc*this.d.typesById.get(moveType).versus[t],1)
  }
  // Delta Stream neutralizes Flying weaknesses while active
  if(!isStruggle&&v>1&&defAb==='delta-stream'&&this.activeTypes(n).includes('flying')&&['rock','electric','ice'].includes(moveType)){
   v=Math.max(1,v/2)
  }
  const before=n.hp
  const effectiveWeather=atkAb==='mega-sol'?'sun':z.weather
  const weather=this.d.rules.weather.definitions[effectiveWeather]
  const field=this.d.rules.fields[z.field]
  const boost=this.effect(m),guard=this.effect(n)
  if(!isStruggle&&moveType!=='typeless'&&!bypassDefAb&&defAb==='wonder-guard'&&v<=1){
   this.revealAbility(battle,n,'wonder-guard')
   if(visible){
    const moveSeed=((this.time/100|0)*31+(m.uid||0)*17+(n.uid||0)*13+before*7)>>>0
    this.scenes.push({kind:'hit',basePower:this.effectiveMovePower(move),moveId:move.id,moveName:move.nameKo,moveType,moveClass:move.damageClass,missed:false,isCrit:false,effectiveness:0,hits:0,from:m,to:n,activeTypes:[moveType],moveSeed,near,fromHp:m.hp,before,after:before,attacker:owner?.name,defender:other?.name,attackingSeat:owner?.i,audience:aud})
    this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'불가사의부적',category:'ability',scope:'battle',audience:aud})
    this.note(n.spec.nameKo+'의 불가사의부적으로 '+move.nameKo+'이(가) 효과가 없었다!',null,noteAud)
   }
   this.balance2Hit?.('immune',m,n,owner,other,move.id,moveType)
   return
  }
  if(!isStruggle&&(v===0||moveType===guard.immuneTo)){
   if(moveType===guard.immuneTo&&defHeld)this.revealHeld(battle,n,defHeld)
   if(visible){
    const moveSeed=((this.time/100|0)*31+(m.uid||0)*17+(n.uid||0)*13+before*7)>>>0
    this.scenes.push({kind:'hit',basePower:this.effectiveMovePower(move),moveId:move.id,moveName:move.nameKo,moveType,moveClass:move.damageClass,missed:false,isCrit:false,effectiveness:0,hits:0,from:m,to:n,activeTypes:[moveType==='typeless'?'normal':moveType],moveSeed,near,fromHp:m.hp,before,after:before,attacker:owner?.name,defender:other?.name,attackingSeat:owner?.i,audience:aud})
    this.note(m.spec.nameKo+'의 '+move.nameKo+'! 효과가 없는 것 같다…',null,noteAud)
   }
   this.balance2Hit?.('immune',m,n,owner,other,move.id,moveType)
   return
  }
  let isCrit=false
  let plannedHits=1
  let isParentalBond=false
  const mh=move.multiHit
  if(mh){
   if(mh.min===1&&mh.max===10)plannedHits=10
   else if(mh.min===mh.max)plannedHits=mh.min
   else if(mh.min===2&&mh.max===5){
    if(atkAb==='skill-link')plannedHits=5
    else{const r=this.random();plannedHits=r<.35?2:r<.7?3:r<.85?4:5}
   }
  }else if(MULTI_HIT_2.has(move.id))plannedHits=2
  else if(MULTI_HIT_3.has(move.id))plannedHits=3
  else if(MULTI_HIT_2_5.has(move.id)){
   if(atkAb==='skill-link')plannedHits=5
   else{const r=this.random();plannedHits=r<.35?2:r<.7?3:r<.85?4:5}
  }else if(atkAb==='parental-bond'&&!FIXED_DAMAGE_MOVES.has(move.id)&&!isStruggle){
   plannedHits=2
   isParentalBond=true
  }
  const secRaw=move.secondary??MOVE_SECONDARY[move.id]
  const secList=secRaw?(Array.isArray(secRaw)?secRaw:[secRaw]):[]
  const hasSecondary=secList.length>0
  const sheerForceActive=atkAb==='sheer-force'&&hasSecondary
  let actualHits=0
  let totalDealt=0
  let anyCrit=false
  if((move.id==='surf'||move.id==='dive')&&atkAb==='gulp-missile'&&m.hp>0&&!m.battleTemp.gulpForm){
   m.battleTemp.gulpForm=m.hp>m.max/2?'gulping':'gorging'
   this.revealAbility(battle,m,'gulp-missile')
   if(visible){
    this.emitCallout({mon:m,owner:ownerIsReal?owner:null,label:'그대로꿀꺽미사일',category:'ability',scope:'battle',audience:aud})
    this.note(m.spec.nameKo+'은(는) '+(m.battleTemp.gulpForm==='gulping'?'찌로코다를':'피카츄를')+' 물었다!',null,noteAud)
   }
  }
  const targetDestinyBond=!!n.battleTemp?.destinyBond
  for(let hitIdx=0;hitIdx<plannedHits&&m.hp>0&&n.hp>0;hitIdx++){
   if(hitIdx>0&&mh?.min===1&&mh?.max===10&&!noGuard&&move.accuracy!==null){
    const diff=(m.battleTemp?.stages?.acc||0)-(n.battleTemp?.stages?.eva||0)
    const hitChance=clamp((move.accuracy/100)*this.accStageMult(diff),.01,1)
    if(this.random()>=hitChance)break
   }
   let hitDmg=0
   let hitCrit=false
   if(FIXED_DAMAGE_MOVES.has(move.id)){
    if(move.id==='seismic-toss'||move.id==='night-shade')hitDmg=m.level
    else if(move.id==='sonic-boom')hitDmg=20
    else if(move.id==='dragon-rage')hitDmg=40
    else if(move.id==='super-fang'||move.id==='natures-madness'||move.id==='ruination')hitDmg=Math.max(1,Math.floor(n.hp/2))
    else if(move.id==='endeavor')hitDmg=Math.max(0,n.hp-m.hp)
    else if(move.id==='final-gambit')hitDmg=m.hp
   }else{
    hitCrit=this.random()<this.critChance(m,n,move,otherIsReal?other:null,battle)
    if(hitCrit)anyCrit=true
    const atkKey=isPhys?'A':'C',defKey=isPhys?'B':'D'
    let attack=this.effectiveStat(m,atkKey,{ignoreNeg:hitCrit||(defAb==='unaware'&&!bypassDefAb),ignorePos:defAb==='unaware'&&!bypassDefAb})
    let defense=this.effectiveStat(n,defKey,{ignorePos:hitCrit||atkAb==='unaware',ignoreNeg:atkAb==='unaware'})
    if(isPhys&&defAb==='tablets-of-ruin'&&atkAb!=='tablets-of-ruin')attack*=0.75
    if(!isPhys&&defAb==='vessel-of-ruin'&&atkAb!=='vessel-of-ruin')attack*=0.75
    if(isPhys&&atkAb==='sword-of-ruin'&&defAb!=='sword-of-ruin')defense*=0.75
    if(!isPhys&&atkAb==='beads-of-ruin'&&defAb!=='beads-of-ruin')defense*=0.75
    for(const t of this.activeTypes(n))defense*=weather.defense?.[t]?.[defKey]||1
    let effPower=this.computeMoveBasePower(m,n,move,owner)
    if(atkAb==='technician'&&effPower<=60)effPower=Math.floor(effPower*1.5)
    if(isParentalBond&&hitIdx===1)effPower=Math.max(1,Math.floor(effPower*0.25))
    const isStab=!isStruggle&&moveType!=='typeless'&&this.activeTypes(m).includes(moveType)
    const stab=isStab?(atkAb==='adaptability'?1.35:1.2):1
    let single=(Math.floor((Math.floor(.4*m.level)+2)*effPower*attack/(50*Math.max(1,defense)))+2)*stab*v
    single*=typeConvertBoost
    if(!isStruggle){
     single*=weather.attack?.[moveType]??1
     if(this.grounded(m,n))single*=field.groundedAttack?.[moveType]??1
     if(this.grounded(n,m))single*=field.groundedIncoming?.[moveType]??1
     if(z.field==='grassy'&&GROUND_HALVED_ON_GRASSY.has(move.id))single*=0.5
    }
    if(moveType==='fire'&&m.battleTemp.flashFire)single*=1.5
    if(m.hp<=Math.floor(m.max/3)){
     if((atkAb==='overgrow'&&moveType==='grass')||(atkAb==='blaze'&&moveType==='fire')||(atkAb==='torrent'&&moveType==='water')||(atkAb==='swarm'&&moveType==='bug'))single*=1.5
    }
    if(atkAb==='reckless'&&!isStruggle&&((move.recoilFraction||RECOIL_FRACTION[move.id]||0)>0||(move.crashRecoilFraction||0)>0))single*=1.2
    if(atkAb==='analytic'&&!first)single*=1.3
    if(atkAb==='rivalry'&&m.gender&&n.gender)single*=m.gender===n.gender?1.25:0.75
    if(isPhys&&m.status.burn&&atkAb!=='guts')single*=.7
    if(isContact&&atkAb==='tough-claws')single*=1.3
    if(atkAb==='iron-fist'&&PUNCH_MOVES.has(move.id))single*=1.2
    if(atkAb==='strong-jaw'&&BITE_MOVES.has(move.id))single*=1.5
    if(atkAb==='mega-launcher'&&PULSE_MOVES.has(move.id))single*=1.5
    if(atkAb==='sharpness'&&SLICE_MOVES.has(move.id))single*=1.5
    if(sheerForceActive)single*=1.3
    if(atkAb==='tinted-lens'&&v<1)single*=2
    if(atkAb==='sand-force'&&effectiveWeather==='sand'&&['rock','ground','steel'].includes(moveType))single*=1.3
    if((atkAb==='steelworker'||atkAb==='steely-spirit')&&moveType==='steel')single*=1.5
    if(atkAb==='rocky-payload'&&moveType==='rock')single*=1.5
    if(atkAb==='dragons-maw'&&moveType==='dragon')single*=1.5
    if(atkAb==='transistor'&&moveType==='electric')single*=1.3
    if(atkAb==='water-bubble'&&moveType==='water')single*=2
    if(atkAb==='punk-rock'&&SOUND_MOVES.has(move.id))single*=1.3
    if(atkAb==='neuroforce'&&v>1)single*=1.25
    if(atkAb==='toxic-boost'&&isPhys&&m.status.poison)single*=1.5
    if(atkAb==='flare-boost'&&!isPhys&&m.status.burn)single*=1.5
    if(atkAb==='supreme-overlord'){const fa=this.faintedAllyCount(m,owner,battle);if(fa>0)single*=1+0.1*fa}
    if(atkAb==='stakeout'&&n.battleTemp?.switchedInThisTurn)single*=2
    if(!isStruggle&&moveType==='electric'&&m.battleTemp?.charged)single*=2
    if(!isStruggle){
     const auraBreak=atkAb==='aura-break'||defAb==='aura-break'
     if(moveType==='fairy'&&(atkAb==='fairy-aura'||defAb==='fairy-aura'))single*=auraBreak?0.75:1.33
     if(moveType==='dark'&&(atkAb==='dark-aura'||defAb==='dark-aura'))single*=auraBreak?0.75:1.33
    }
    if(defAb==='dry-skin'&&!bypassDefAb&&moveType==='fire')single*=1.25
    if(defAb==='thick-fat'&&!bypassDefAb&&(moveType==='fire'||moveType==='ice'))single*=0.5
    if(defAb==='fur-coat'&&!bypassDefAb&&isPhys)single*=0.5
    if(defAb==='ice-scales'&&!bypassDefAb&&!isPhys)single*=0.5
    if(defAb==='fluffy'&&!bypassDefAb){
     if(isContact)single*=0.5
     if(moveType==='fire')single*=2
    }
    if(defAb==='heatproof'&&!bypassDefAb&&moveType==='fire')single*=0.5
    if(defAb==='water-bubble'&&!bypassDefAb&&moveType==='fire')single*=0.5
    if(defAb==='punk-rock'&&!bypassDefAb&&SOUND_MOVES.has(move.id))single*=0.5
    if(defAb==='purifying-salt'&&!bypassDefAb&&moveType==='ghost')single*=0.5
    if(defAb==='multiscale'&&!bypassDefAb&&n.hp===n.max)single*=0.5
    if(defAb==='shadow-shield'&&n.hp===n.max)single*=0.5
    if(!bypassDefAb&&v>1&&(defAb==='filter'||defAb==='solid-rock'||defAb==='prism-armor'))single*=0.75
    if(!hitCrit&&atkAb!=='infiltrator'&&atkAb!=='piercing-drill'&&dSide){
     const walled=dSide.walls.auroraVeil>0||(isPhys?dSide.walls.reflect>0:dSide.walls.lightScreen>0)
     if(walled)single*=0.5
    }
    if(boost.kind==='damageAndRecoil'||(!isStruggle&&boost.kind==='componentDamage'&&boost.type===moveType))single*=boost.multiplier
    if(!isStruggle&&guard.kind==='resistComponent'&&guard.type===moveType&&single>=1&&(!guard.requiresWeakness||v>1)){
     single*=.5
     const bId=this.effectiveHeld(n)
     this.consumeHeldInCombat(n,inCombat)
     if(visible&&bId)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:this.d.itemsById.get(bId)?.nameKo||bId,category:'item',icon:this.itemIcon(bId),scope:'battle',audience:aud})
    }
    if(!isStruggle&&atkHeld==='expert-belt'&&v>1)single*=1.2
    if(hitCrit)single*=atkAb==='sniper'?2.25:1.5
    hitDmg=Math.max(1,Math.floor(single))
   }
   if(!isStruggle&&moveType==='fire')delete n.status.freeze
   if(hitDmg>0&&isPhys&&n.spec.id==='eiscue-ice'){
    hitDmg=0
    this.revealAbility(battle,n,'ice-face')
    if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'아이스페이스',category:'ability',scope:'battle',audience:aud})
    this.setBattleForm(n,'eiscue-noice',other,'아이스페이스')
    this.balance2Hit?.('direct-hit',m,n,owner,other,move.id,moveType,0,1,hitCrit,false)
    if(visible)this.note(n.spec.nameKo+'의 아이스페이스가 물리 공격을 막았다!',null,noteAud)
    actualHits++
    break
   }
   if(hitDmg>0&&defAb==='sturdy'&&!bypassDefAb&&n.hp===n.max&&hitDmg>=n.hp){
    hitDmg=n.hp-1
    this.revealAbility(battle,n,'sturdy')
    this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'옹골참',category:'ability',scope:'battle',audience:aud})
    if(visible)this.note(n.spec.nameKo+'은(는) 옹골참으로 버텼다!',null,noteAud)
   }
   if(hitDmg&&this.effectiveHeld(n)==='focus-sash'&&n.hp===n.max&&hitDmg>=n.hp){
    hitDmg=n.hp-1
    this.revealHeld(battle,n,'focus-sash')
    this.consumeHeldInCombat(n,inCombat)
    this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'기합의띠',category:'item',icon:this.itemIcon('focus-sash'),scope:'battle',audience:aud})
    if(visible)this.note(n.spec.nameKo+'은(는) 기합의띠로 버텼다!',null,noteAud)
   }
   const hpBeforeHit=n.hp
   const postRawHp=Math.max(0,hpBeforeHit-hitDmg)
   this.damage(n,hitDmg)
   const hitDealt=hpBeforeHit-n.hp
   if(hitDealt>0&&!n.hp&&hpBeforeHit>0&&defAb==='innards-out'&&m.hp>0&&atkAb!=='magic-guard'){
    this.damage(m,hpBeforeHit)
    this.revealAbility(battle,n,'innards-out')
    if(visible){
     this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'내용물분출',category:'ability',scope:'battle',audience:aud})
     this.note(m.spec.nameKo+'은(는) 내용물분출로 −'+hpBeforeHit+' 피해를 입었다!',null,noteAud)
    }
   }
   this.balance2Hit?.('direct-hit',m,n,owner,other,move.id,moveType,hitDealt,1,hitCrit,!n.hp)
   totalDealt+=hitDealt
   actualHits++
   if(hitDealt>0&&this.effectiveHeld(n)==='air-balloon'){
    this.consumeHeldInCombat(n,inCombat)
    this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'풍선 터짐',category:'item',icon:this.itemIcon('air-balloon'),scope:'battle',audience:aud})
    if(visible)this.note(n.spec.nameKo+'의 풍선이 터져버렸다!',null,noteAud)
   }
   if(hitDealt>0&&isContact&&m.hp>0){
    if(this.effectiveHeld(n)==='rocky-helmet'){
     const rDmg=ratio(m,.125);this.damage(m,rDmg)
     this.revealHeld(battle,n,'rocky-helmet')
     if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'울퉁불퉁멧',category:'item',icon:this.itemIcon('rocky-helmet'),scope:'battle',audience:aud})
     if(visible)this.note(m.spec.nameKo+'은(는) 울퉁불퉁멧으로 −'+rDmg+' 피해를 입었다!',null,noteAud)
    }
    if((defAb==='rough-skin'||defAb==='iron-barbs')&&m.hp>0){
     const rDmg=ratio(m,.125);this.damage(m,rDmg)
     this.revealAbility(battle,n,defAb)
     const lb=defAb==='rough-skin'?'까칠한피부':'철가시'
     if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:lb,category:'ability',scope:'battle',audience:aud})
     if(visible)this.note(m.spec.nameKo+'은(는) '+lb+'로 −'+rDmg+' 피해를 입었다!',null,noteAud)
    }
    if(defAb==='mummy'&&m.hp>0&&!UNOVERWRITABLE_ABILITIES.has(atkAb)){
     this.revealAbility(battle,n,'mummy')
     m.battleTemp??=this.freshBattleTemp()
     m.battleTemp.abilityOverride='mummy'
     atkAb='mummy'
     if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'미라',category:'ability',scope:'battle',audience:aud})
     if(visible)this.note(m.spec.nameKo+'의 특성이 미라가 되었다!',null,noteAud)
    }
    if(defAb==='lingering-aroma'&&m.hp>0&&!UNOVERWRITABLE_ABILITIES.has(atkAb)&&atkAb!=='lingering-aroma'){
     this.revealAbility(battle,n,'lingering-aroma')
     m.battleTemp??=this.freshBattleTemp()
     m.battleTemp.abilityOverride='lingering-aroma'
     atkAb='lingering-aroma'
     if(visible){
      this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'가시지않는향기',category:'ability',scope:'battle',audience:aud})
      this.note(m.spec.nameKo+'의 특성이 가시지않는향기가 되었다!',null,noteAud)
     }
    }
    if(defAb==='wandering-spirit'&&m.hp>0&&atkAb&&!UNOVERWRITABLE_ABILITIES.has(atkAb)&&atkAb!=='wandering-spirit'){
     this.revealAbility(battle,n,'wandering-spirit')
     const swapped=atkAb
     m.battleTemp??=this.freshBattleTemp()
     n.battleTemp??=this.freshBattleTemp()
     m.battleTemp.abilityOverride='wandering-spirit'
     n.battleTemp.abilityOverride=swapped
     atkAb='wandering-spirit'
     defAb=swapped
     if(visible){
      this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'떠도는영혼',category:'ability',scope:'battle',audience:aud})
      this.note(m.spec.nameKo+'과(와) '+n.spec.nameKo+'의 특성이 바뀌었다!',null,noteAud)
     }
    }
    if(defAb==='perish-body'&&n.hp>0&&(m.battleTemp.perishCount==null||n.battleTemp.perishCount==null)){
     if(m.battleTemp.perishCount==null)m.battleTemp.perishCount=3
     if(n.battleTemp.perishCount==null)n.battleTemp.perishCount=3
     this.revealAbility(battle,n,'perish-body')
     if(visible){
      this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'멸망의바디',category:'ability',scope:'battle',audience:aud})
      this.note('양측 모두 3턴 뒤 쓰러지는 멸망의바디가 발동했다!',null,noteAud)
     }
    }
    if(defAb==='cute-charm'&&n.hp>0&&m.gender&&n.gender&&m.gender!==n.gender&&m.battleTemp.infatuatedBy!==n.uid&&atkAb!=='oblivious'&&atkAb!=='aroma-veil'&&this.random()<.3){
     m.battleTemp.infatuatedBy=n.uid
     this.revealAbility(battle,n,'cute-charm')
     if(visible){
      this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'헤롱헤롱바디',category:'ability',scope:'battle',audience:aud})
      this.note(m.spec.nameKo+'은(는) 헤롱헤롱 상태가 되었다!',null,noteAud)
     }
    }
    if(defAb==='pickpocket'&&n.hp>0&&!sheerForceActive&&!this.effectiveHeld(n)&&this.effectiveHeld(m)){
     this.stealHeldInBattle(n,m,'pickpocket',{battle,thiefOwner:otherIsReal?other:null,victimOwner:ownerIsReal?owner:null,visible,aud,noteAud})
    }
    if((defAb==='gooey'||defAb==='tangling-hair')&&m.hp>0){
     if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:this.abilityLabel(defAb),category:'ability',scope:'battle',audience:aud})
     this.modifyStage(m,'S',-1,visible,noteAud,{fromFoe:true,attacker:n,battle,battleAud:aud,targetOwner:ownerIsReal?owner:null})
    }
    if(m.hp>0&&defAb==='static'&&this.random()<.3){if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'정전기',category:'ability',scope:'battle',audience:aud});this.applyStatus(m,'paralysis',z,ownerIsReal?owner:null,otherIsReal?other:null,{fromFoe:true,attacker:n,battle})}
    if(m.hp>0&&defAb==='flame-body'&&this.random()<.3){if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'불꽃몸',category:'ability',scope:'battle',audience:aud});this.applyStatus(m,'burn',z,ownerIsReal?owner:null,otherIsReal?other:null,{fromFoe:true,attacker:n,battle})}
    if(m.hp>0&&defAb==='poison-point'&&this.random()<.3){if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'독가시',category:'ability',scope:'battle',audience:aud});this.applyStatus(m,'poison',z,ownerIsReal?owner:null,otherIsReal?other:null,{fromFoe:true,attacker:n,battle})}
    if(m.hp>0&&defAb==='effect-spore'&&!this.activeTypes(m).includes('grass')&&this.effectiveHeld(m)!=='safety-goggles'&&this.random()<.3){
     if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'포자',category:'ability',scope:'battle',audience:aud})
     this.applyStatus(m,this.pick(['sleep','poison','paralysis']),z,ownerIsReal?owner:null,otherIsReal?other:null,{fromFoe:true,attacker:n,battle})
    }
    if(n.hp>0&&atkAb==='poison-touch'&&this.effectiveHeld(n)!=='covert-cloak'&&this.random()<.3)this.applyStatus(n,'poison',z,otherIsReal?other:null,ownerIsReal?owner:null,{fromFoe:true,attacker:m,battle})
   }
   if(hitDealt>0){
    if(m.hp>0&&defAb==='cotton-down'){
     this.revealAbility(battle,n,'cotton-down')
     if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'솜털',category:'ability',scope:'battle',audience:aud})
     this.modifyStage(m,'S',-1,visible,noteAud,{fromFoe:true,attacker:n,battle,battleAud:aud,targetOwner:ownerIsReal?owner:null})
    }
    if(defAb==='sand-spit'&&z.weather!=='sand'){
     z.weatherOverride={kind:'sand',endsAt:this.time+90000,sourceUid:n.uid}
     z.weather='sand'
     this.revealAbility(battle,n,'sand-spit')
     if(visible){
      this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'모래뿜기',category:'ability',scope:'battle',audience:aud})
      this.note('모래뿜기로 모래바람이 불기 시작했다! (90초)',null,noteAud)
     }
    }
    if(defAb==='seed-sower'&&z.field!=='grassy'){
     this.setRegionField(z,'grassy',n.uid,90000,true)
     this.revealAbility(battle,n,'seed-sower')
     if(visible){
      this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'넘치는씨',category:'ability',scope:'battle',audience:aud})
      this.note('넘치는씨로 발밑이 그래스필드로 변했다! (90초)',null,noteAud)
     }
    }
    if(isPhys&&defAb==='toxic-debris'&&aSide&&(aSide.hazards.toxicSpikes||0)<2){
     aSide.hazards.toxicSpikes=Math.min(2,(aSide.hazards.toxicSpikes||0)+1)
     this.revealAbility(battle,n,'toxic-debris')
     if(visible){
      this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'독치장',category:'ability',scope:'battle',audience:aud})
      this.note('독치장으로 상대 진영에 독압정이 뿌려졌다!',null,noteAud)
     }
    }
   }
   if(hitDealt>0&&defAb==='gulp-missile'&&n.battleTemp?.gulpForm&&m.hp>0){
    const gf=n.battleTemp.gulpForm
    n.battleTemp.gulpForm=null
    this.revealAbility(battle,n,'gulp-missile')
    if(visible){
     this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'그대로꿀꺽미사일',category:'ability',scope:'battle',audience:aud})
     this.note(n.spec.nameKo+'이(가) 물고 있던 사냥감을 뱉어 반격했다!',null,noteAud)
    }
    if(atkAb!=='magic-guard')this.damage(m,Math.max(1,Math.floor(m.max/4)))
    if(m.hp>0){
     if(gf==='gulping')this.modifyStage(m,'B',-1,visible,noteAud,{fromFoe:true,attacker:n,battle,battleAud:aud,targetOwner:ownerIsReal?owner:null})
     else if(gf==='gorging')this.applyStatus(m,'paralysis',z,ownerIsReal?owner:null,otherIsReal?other:null,{fromFoe:true,attacker:n,battle})
    }
   }
   if(hitDealt>0&&n.hp>0&&defAb==='color-change'&&!isStruggle&&moveType!=='typeless'&&!n.teraType&&!this.activeTypes(n).includes(moveType)){
    n.battleTemp.typeOverride=[moveType]
    this.revealAbility(battle,n,'color-change')
    if(visible){
     this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'변색',category:'ability',scope:'battle',audience:aud})
     this.note(n.spec.nameKo+'의 타입이 '+(this.d.typesById.get(moveType)?.nameKo||moveType)+'(으)로 변했다!',null,noteAud)
    }
   }
   if(hitDealt>0&&n.hp>0){
    if(defAb==='berserk'&&!sheerForceActive&&hpBeforeHit>n.max/2&&postRawHp<=n.max/2){
     this.revealAbility(battle,n,'berserk')
     if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'발끈',category:'ability',scope:'battle',audience:aud})
     this.modifyStage(n,'C',1,visible,noteAud)
    }
    if(defAb==='anger-shell'&&!sheerForceActive&&hpBeforeHit>n.max/2&&postRawHp<=n.max/2){
     this.revealAbility(battle,n,'anger-shell')
     if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'분노의껍질',category:'ability',scope:'battle',audience:aud})
     this.modifyStage(n,'B',-1,visible,noteAud)
     this.modifyStage(n,'D',-1,visible,noteAud)
     this.modifyStage(n,'A',1,visible,noteAud)
     this.modifyStage(n,'C',1,visible,noteAud)
     this.modifyStage(n,'S',1,visible,noteAud)
    }
    if(defAb==='steam-engine'&&(moveType==='fire'||moveType==='water')){
     this.revealAbility(battle,n,'steam-engine')
     if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'증기기관',category:'ability',scope:'battle',audience:aud})
     this.modifyStage(n,'S',6,visible,noteAud)
    }
    if(defAb==='thermal-exchange'&&moveType==='fire'){
     this.revealAbility(battle,n,'thermal-exchange')
     if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'열교환',category:'ability',scope:'battle',audience:aud})
     this.modifyStage(n,'A',1,visible,noteAud)
    }
    if(defAb==='water-compaction'&&moveType==='water'){
     this.revealAbility(battle,n,'water-compaction')
     if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'꾸덕꾸덕굳기',category:'ability',scope:'battle',audience:aud})
     this.modifyStage(n,'B',2,visible,noteAud)
    }
    if(defAb==='electromorphosis'){
     n.battleTemp.charged=true
     this.revealAbility(battle,n,'electromorphosis')
     if(visible){
      this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'전기로바꾸기',category:'ability',scope:'battle',audience:aud})
      this.note(n.spec.nameKo+'은(는) 충전 상태가 되었다!',null,noteAud)
     }
    }
    if(defAb==='wind-power'&&WIND_MOVES.has(move.id)){
     n.battleTemp.charged=true
     this.revealAbility(battle,n,'wind-power')
     if(visible){
      this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'풍력발전',category:'ability',scope:'battle',audience:aud})
      this.note(n.spec.nameKo+'은(는) 충전 상태가 되었다!',null,noteAud)
     }
    }
    if(isPhys&&defAb==='weak-armor'){
     this.revealAbility(battle,n,'weak-armor')
     if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'깨어진갑옷',category:'ability',scope:'battle',audience:aud})
     this.modifyStage(n,'B',-1,visible,noteAud)
     this.modifyStage(n,'S',2,visible,noteAud)
    }
    if(defAb==='rattled'&&['bug','dark','ghost'].includes(moveType)){
     this.revealAbility(battle,n,'rattled')
     if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'주눅',category:'ability',scope:'battle',audience:aud})
     this.modifyStage(n,'S',1,visible,noteAud)
    }
    if(defAb==='justified'&&moveType==='dark'){
     if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'정의의마음',category:'ability',scope:'battle',audience:aud})
     this.modifyStage(n,'A',1,visible,noteAud)
    }
    if(defAb==='anger-point'&&hitCrit){
     n.battleTemp.stages.atk=6
     if(visible){this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'분노의경혈',category:'ability',scope:'battle',audience:aud});this.note(n.spec.nameKo+'의 공격이 최대치까지 올라갔다!','stat_up',noteAud)}
    }
    if(defAb==='cursed-body'&&m.hp>0&&!m.battleTemp.disableTurns&&!isStruggle&&this.random()<.3){
     m.battleTemp.disabledMoveId=move.id;m.battleTemp.disableTurns=4
     if(visible){this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'저주받은바디',category:'ability',scope:'battle',audience:aud});this.note(m.spec.nameKo+'의 '+move.nameKo+'이(가) 저주받은바디로 봉인되었다! (4턴)',null,noteAud)}
    }
   }
  }
  if(actualHits>0&&!isStruggle&&moveType==='electric'&&m.battleTemp?.charged)m.battleTemp.charged=false
  isCrit=anyCrit
  const damage=totalDealt
  const dealt=before-n.hp
  const hits=actualHits
  this.balance2Hit?.('damage',m,n,owner,other,move.id,moveType,totalDealt,hits,isCrit,!n.hp)
  if(owner?.stats)owner.stats.dealt+=dealt
  if(other?.stats)other.stats.taken+=dealt
  if(visible){
   const moveSeed=((this.time/100|0)*31+(m.uid||0)*17+(n.uid||0)*13+before*7+n.hp*3+Math.round(move.power||50))>>>0
   this.scenes.push({kind:'hit',basePower:this.effectiveMovePower(move),moveId:move.id,moveName:move.nameKo,moveType,moveClass:move.damageClass,missed:false,isCrit,effectiveness:v,hits,from:m,to:n,activeTypes:[moveType==='typeless'?'normal':moveType],moveSeed,near,fromHp:m.hp,before,after:n.hp,attacker:owner?.name,defender:other?.name,attackingSeat:owner?.i,audience:aud})
   const tag=(isCrit?' (급소!)':'')+(hits>1?' ('+hits+'회)':'')
   this.note(m.spec.nameKo+' · '+move.nameKo+' → '+n.spec.nameKo+'  −'+dealt+tag,null,noteAud)
  }
  // Attacking hazard/clearer side effects
  if((move.id==='rapid-spin'||move.id==='mortal-spin')&&m.hp>0){
   if(aSide){aSide.hazards.stealthRock=false;aSide.hazards.spikes=0;aSide.hazards.toxicSpikes=0;aSide.hazards.stickyWeb=false}
   if(visible)this.note(m.spec.nameKo+'의 '+move.nameKo+'으로 진영의 설치물이 제거되었다!',null,noteAud)
  }
  if(move.id==='stone-axe'&&dSide){dSide.hazards.stealthRock=true;if(visible)this.note('상대 진영에 스텔스록 설치!',null,noteAud)}
  if(move.id==='ceaseless-edge'&&dSide){dSide.hazards.spikes=Math.min(3,(dSide.hazards.spikes||0)+1);if(visible)this.note('상대 진영에 압정뿌리기 설치!',null,noteAud)}
  if(move.id==='final-gambit')this.damage(m,m.hp)
  if(!damage)return
  const drainFrac=move.drainFraction||(DRAIN_MOVES.has(move.id)?.5:0)
  if(drainFrac>0&&dealt>0&&m.hp>0){
   if(defAb==='liquid-ooze'){
    this.revealAbility(battle,n,'liquid-ooze')
    if(atkAb!=='magic-guard'){
     const oDmg=Math.max(1,Math.floor(dealt*drainFrac))
     this.damage(m,oDmg)
     if(visible){
      this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'해감액',category:'ability',scope:'battle',audience:aud})
      this.note(m.spec.nameKo+'은(는) 해감액으로 −'+oDmg+' 피해를 입었다!',null,noteAud)
     }
    }
   }else if((m.battleTemp.healBlockTurns||0)<=0){
    const heal=Math.max(1,Math.floor(dealt*drainFrac))
    m.hp=Math.min(m.max,m.hp+heal)
    this.syncHpForms(m,ownerIsReal?owner:null,inCombat)
   }
  }
  const recoilFrac=move.recoilFraction||RECOIL_FRACTION[move.id]||0
  if(recoilFrac>0&&m.hp>0&&atkAb!=='magic-guard'&&(isStruggle||atkAb!=='rock-head')){
   const rDmg=isStruggle?ratio(m,.25):Math.max(1,Math.floor(dealt*recoilFrac))
   this.damage(m,rDmg)
  }
  if((move.recoilMaxHpFraction||0)>0&&m.hp>0&&atkAb!=='magic-guard'&&atkAb!=='rock-head'){
   const rDmg=ratio(m,move.recoilMaxHpFraction)
   this.damage(m,rDmg)
  }
  if(atkHeld==='life-orb'&&!isStruggle&&!sheerForceActive&&atkAb!=='magic-guard'&&m.hp>0){
   this.damage(m,ratio(m,.125))
   this.revealHeld(battle,m,'life-orb')
   if(visible)this.emitCallout({mon:m,owner:ownerIsReal?owner:null,label:'생명의구슬',category:'item',icon:this.itemIcon('life-orb'),scope:'battle',audience:aud})
  }
  if(m.hp>0&&!sheerForceActive){
   for(const sec of secList){
    if(sec.self&&this.random()<(sec.chance??1)){
     for(const [k,d] of Object.entries(sec.self))this.modifyStage(m,k,d,visible,noteAud)
    }
   }
  }
  if(!n.hp){
   if(defAb==='aftermath'&&isContact&&m.hp>0&&atkAb!=='damp'&&atkAb!=='magic-guard'){
    const aDmg=Math.max(1,Math.floor(m.max/4))
    this.damage(m,aDmg)
    if(visible){this.emitCallout({mon:n,owner:otherIsReal?other:null,label:'유폭',category:'ability',scope:'battle',audience:aud});this.note(m.spec.nameKo+'은(는) 유폭으로 −'+aDmg+' 피해를 입었다!',null,noteAud)}
   }
   if(m.hp>0&&(atkAb==='moxie'||atkAb==='chilling-neigh'||atkAb==='as-one-glastrier')){
    if(visible)this.emitCallout({mon:m,owner:ownerIsReal?owner:null,label:this.abilityLabel(atkAb),category:'ability',scope:'battle',audience:aud})
    this.modifyStage(m,'A',1,visible,noteAud)
   }
   if(m.hp>0&&(atkAb==='grim-neigh'||atkAb==='as-one-spectrier')){
    if(visible)this.emitCallout({mon:m,owner:ownerIsReal?owner:null,label:this.abilityLabel(atkAb),category:'ability',scope:'battle',audience:aud})
    this.modifyStage(m,'C',1,visible,noteAud)
   }
   if(m.hp>0&&atkAb==='beast-boost'){
    if(visible)this.emitCallout({mon:m,owner:ownerIsReal?owner:null,label:'비스트부스트',category:'ability',scope:'battle',audience:aud})
    this.modifyStage(m,this.highestCombatStat(m),1,visible,noteAud)
   }
   if(targetDestinyBond&&m.hp>0){
    this.damage(m,m.hp)
    if(visible)this.note(n.spec.nameKo+'의 길동무! '+m.spec.nameKo+'도 함께 쓰러졌다!',null,noteAud)
   }
   if(owner&&other){
    const trainerMult=this.d.rules.growth?.effortValues?.multipliers?.trainer??8
    this.rewardDefeat(owner,n,m,trainerMult)
    this.rewardElimination(owner,other)
   }
   return true
  }
  if(atkAb==='spicy-spray'&&n.hp>0&&this.random()<.2){
   this.applyStatus(n,'burn',z,otherIsReal?other:null,ownerIsReal?owner:null,{fromFoe:true,attacker:m,battle})
  }
  if(atkAb==='toxic-chain'&&n.hp>0&&this.effectiveHeld(n)!=='covert-cloak'&&this.random()<.3){
   this.revealAbility(battle,m,'toxic-chain')
   if(visible)this.emitCallout({mon:m,owner:ownerIsReal?owner:null,label:'독사슬',category:'ability',scope:'battle',audience:aud})
   this.applyStatus(n,'poison',z,otherIsReal?other:null,ownerIsReal?owner:null,{fromFoe:true,attacker:m,battle})
  }
  if(damage>0&&m.hp>0&&n.hp>0&&atkAb==='magician'&&!this.effectiveHeld(m)&&this.effectiveHeld(n)){
   this.stealHeldInBattle(m,n,'magician',{battle,thiefOwner:ownerIsReal?owner:null,victimOwner:otherIsReal?other:null,visible,aud,noteAud})
  }
  if(!sheerForceActive&&this.effectiveHeld(n)!=='covert-cloak'&&(defAb!=='shield-dust'||bypassDefAb)){
   for(const sec of secList){
    const secChance=Math.min(1,(sec.chance??1)*(atkAb==='serene-grace'?2:1))
    if((sec.status||sec.randomStatus||sec.target)&&this.random()<secChance){
     if(sec.status&&n.hp)this.applyStatus(n,sec.status,z,otherIsReal?other:null,ownerIsReal?owner:null,{fromFoe:true,attacker:m,battle,infiltrator:atkAb==='infiltrator'})
     if(sec.randomStatus&&n.hp)this.applyStatus(n,this.pick(sec.randomStatus),z,otherIsReal?other:null,ownerIsReal?owner:null,{fromFoe:true,attacker:m,battle,infiltrator:atkAb==='infiltrator'})
     if(sec.target&&n.hp)for(const [k,d] of Object.entries(sec.target))this.modifyStage(n,k,d,visible,noteAud,{fromFoe:true,attacker:m,battle,targetOwner:otherIsReal?other:null,infiltrator:atkAb==='infiltrator'})
    }
   }
  }
  if(dealt>0&&n.hp>0&&!sheerForceActive&&before>n.max/2&&n.hp<=n.max/2&&(defAb==='emergency-exit'||defAb==='wimp-out')){
   const lb=this.abilityLabel(defAb)
   this.revealAbility(battle,n,defAb)
   if(visible)this.emitCallout({mon:n,owner:otherIsReal?other:null,label:lb,category:'ability',scope:'battle',audience:aud})
   if(battle?.wild===n&&!n.event&&!n.ub&&!n.sycamore&&!n.noFlee){
    if(visible)this.note(n.spec.nameKo+'은(는) '+lb+'(으)로 도망쳤다!','flee',noteAud)
    this.endFight(battle,true)
    return
   }
   if(otherIsReal){
    const pool=other.team.filter(x=>x!==n&&x.hp>0).sort((a,b)=>b.hp-a.hp)
    if(pool.length){
     const next=pool[0]
     if(battle?.activeUid)this.setActive(other,next)
     else{
      this.onSwitchOut(n,other,visible,noteAud,aud)
      this.resetBattleTemp(n)
      if(n.spec.id==='aegislash-blade'||n.spec.id.startsWith('castform-'))this.revertBattleForm(n)
      const idx=other.team.indexOf(next)
      ;[other.team[0],other.team[idx]]=[other.team[idx],other.team[0]]
      next.battleTemp??=this.freshBattleTemp()
      next.battleTemp.switchedInThisTurn=true
      if(battle)this.applyEntryHazards(battle,other,next,visible)
     }
     if(visible)this.note(n.spec.nameKo+'은(는) '+lb+'(으)로 교체되었다!',null,noteAud)
     return
    }
    if(!this.round&&battle?.wild&&!battle.wild.noFlee){
     if(visible)this.note(n.spec.nameKo+'은(는) '+lb+'(으)로 전투에서 이탈했다!','flee',noteAud)
     this.endFight(battle,true)
     return
    }
   }else if(battle?.league?.team?.includes(n)){
    const pool=battle.league.team.filter(x=>x!==n&&x.hp>0).sort((a,b)=>b.hp-a.hp)
    if(pool.length){
     const next=pool[0]
     this.onSwitchOut(n,null,visible,noteAud,aud)
     this.resetBattleTemp(n)
     if(n.spec.id==='aegislash-blade'||n.spec.id.startsWith('castform-'))this.revertBattleForm(n)
     const idx=battle.league.team.indexOf(next)
     ;[battle.league.team[0],battle.league.team[idx]]=[battle.league.team[idx],battle.league.team[0]]
     next.battleTemp??=this.freshBattleTemp()
     next.battleTemp.switchedInThisTurn=true
     this.applyEntryHazards(battle,null,next,visible)
     if(visible)this.note(n.spec.nameKo+'은(는) '+lb+'(으)로 교체되었다!',null,noteAud)
     return
    }
   }
  }
  triggerDancer()
 }
 applyStatus(m,s,z,owner=null,attacker=null,opts={}){
  const rule=this.d.rules.statuses[s]
  const canCorrode=s==='poison'&&this.combatAbility(opts.attacker)==='corrosion'
  if(!rule||m.status[s]||(!canCorrode&&rule.immuneTypes?.some(t=>this.activeTypes(m).includes(t))))return
  if(m.spec.id==='minior-red-meteor')return
  const defHeld=this.effectiveHeld(m)
  if((s==='freeze'&&z.weather==='sun')||(s==='trap'&&defHeld==='shed-shell'))return
  if(['drowsy','sleep'].includes(s)&&(defHeld==='safety-goggles'||this.activeTypes(m).includes('grass')))return
  const exclusive=k=>k!=='flinch'&&k!=='confusion'
  if(exclusive(s)&&Object.keys(m.status).some(exclusive))return
  const ab=this.combatAbility(m,opts.attacker)
  const bypass=this.hasMoldBreaker(opts.attacker)||!!opts.bypassAb
  if(!bypass){
   const blockAb=(exclusive(s)&&(ab==='purifying-salt'||ab==='flower-veil'))||(s==='paralysis'&&ab==='limber')||(s==='sleep'||s==='drowsy')&&(ab==='insomnia'||ab==='vital-spirit'||ab==='sweet-veil')||(s==='poison'&&(ab==='immunity'||ab==='pastel-veil'))||(s==='burn'&&(ab==='water-veil'||ab==='water-bubble'||ab==='thermal-exchange'))||(s==='freeze'&&ab==='magma-armor')||(s==='confusion'&&ab==='own-tempo')||(s==='flinch'&&ab==='inner-focus')||(exclusive(s)&&ab==='leaf-guard'&&z.weather==='sun')
   if(blockAb){
    const aud=this.battleAudienceFor(owner,attacker,opts.battle)
    this.emitCallout({mon:m,owner,label:this.abilityLabel(ab),category:'ability',scope:'battle',audience:aud})
    return
   }
  }
  const battle=opts.battle||this.battleContext(owner)
  if(opts.fromFoe&&!opts.infiltrator&&battle&&this.getSide(battle,this.sideKey(owner))?.safeguard>0)return
  const immune=this.d.rules.fields[z.field].groundedImmunities||[]
  if(this.grounded(m,opts.attacker)&&(immune.includes(s)||immune.includes(rule.slot)))return
  m.status[s]={at:this.time,ticks:0}
  this.berry(m)
  if(s==='poison'&&m.status.poison&&!opts.puppeteered&&opts.attacker&&this.combatAbility(opts.attacker)==='poison-puppeteer'&&!m.status.confusion){
   this.emitCallout({mon:opts.attacker,owner:attacker,label:'독조종',category:'ability',scope:'battle',audience:this.battleAudienceFor(owner,attacker,battle)})
   this.applyStatus(m,'confusion',z,owner,attacker,{...opts,puppeteered:true})
  }
  const viewer=owner||attacker
  if(viewer&&this.observed(viewer)){
   const soundMap={burn:'status_burn',poison:'status_poison',paralysis:'status_paralyze',freeze:'status_freeze',sleep:'status_sleep',drowsy:'status_sleep',confusion:'status_confuse',trap:'status_trap'}
   const trapTag=!owner?' (도망 불가)':' (교체 제한)'
   if(m.status[s])this.note(m.spec.nameKo+'은(는) '+statusNames[s]+' 상태가 되었다!'+(s==='paralysis'?' (스피드 감소)':s==='trap'?trapTag:''),soundMap[s],viewer)
   else this.note(m.spec.nameKo+'의 열매로 '+statusNames[s]+' 회복!','heal',viewer)
  }
  if(!opts.synced&&ab==='synchronize'&&opts.attacker&&opts.attacker!==m&&opts.attacker.hp>0&&['burn','poison','paralysis'].includes(s)){
   this.emitCallout({mon:m,owner,label:'싱크로',category:'ability',scope:'battle',audience:this.battleAudienceFor(owner,attacker,battle)})
   this.applyStatus(opts.attacker,s,z,attacker,owner,{fromFoe:true,attacker:m,battle,synced:true})
  }
 }
 chip(mons,z,battle=null){
  const chip=this.d.rules.weather.definitions[z.weather].chip
  const battleAud=this.round?this.players.map(x=>x.i):(battle?.players||[]).map(x=>x.i)
  const noteAud=this.round?null:(battle?.players||[]).filter(u=>this.observed(u))
  if(battle){
   for(const side of Object.values(battle.sides||{})){
    if(side.walls){
     for(const k of ['reflect','lightScreen','auroraVeil'])if(side.walls[k]>0)side.walls[k]--
    }
    for(const k of ['tailwind','safeguard','mist','luckyChant'])if(side[k]>0)side[k]--
   }
  }
  for(const m of mons){
   if(!m)continue
   delete m.status.flinch
   const bt=m.battleTemp
   const mOwner=this.players.find(p=>p.team.includes(m))||null
   if(bt){
    bt.switchedInThisTurn=false
    if(bt.slowStartTurns>0&&--bt.slowStartTurns===0&&m.hp>0)this.note(m.spec.nameKo+'의 슬로스타트가 풀렸다!',null,noteAud)
    if(bt.tauntTurns>0)bt.tauntTurns--
    if(bt.disableTurns>0&&--bt.disableTurns===0)bt.disabledMoveId=null
    if(bt.encoreTurns>0&&--bt.encoreTurns===0)bt.encoreMoveId=null
    if(bt.embargoTurns>0)bt.embargoTurns--
    if(bt.healBlockTurns>0)bt.healBlockTurns--
    if(bt.perishCount!=null&&m.hp>0){
     bt.perishCount--
     if(bt.perishCount<=0){
      bt.perishCount=null
      this.note(m.spec.nameKo+'은(는) 멸망의 노래로 쓰러졌다!','faint',noteAud)
      this.damage(m,m.hp)
     }else{
      this.note(m.spec.nameKo+'의 멸망 카운트가 '+bt.perishCount+'이(가) 되었다!',null,noteAud)
     }
    }
   }
   if(!m.hp)continue
   if(bt?.cudChewBerry&&bt.cudChewPending>0){
    bt.cudChewPending--
    if(bt.cudChewPending===0){
     const cid=bt.cudChewBerry
     bt.cudChewBerry=null
     const foes=mons.filter(x=>x&&x!==m&&x.hp>0)
     const unnerved=foes.some(f=>['unnerve','as-one-glastrier','as-one-spectrier'].includes(this.combatAbility(f)))
     const ce=this.d.itemsById.get(cid)?.effect
     const cMeta=this.d.itemsById.get(cid)
     if(!unnerved&&ce){
      if(ce.kind==='autoHeal'&&(bt.healBlockTurns||0)<=0&&m.hp<m.max){
       const h=Math.floor((ce.hp||ratio(m,ce.hpRatio))*(this.battleAbility(m)==='ripen'?1.5:1))
       m.hp=Math.min(m.max,m.hp+h)
       this.syncHpForms(m,mOwner,true)
       this.emitCallout({mon:m,owner:mOwner,label:'되새김질',category:'ability',sfx:'heal',scope:'battle',audience:battleAud})
       this.note(m.spec.nameKo+'은(는) 되새김질로 '+(cMeta?.nameKo||cid)+'을(를) 다시 먹어 HP를 회복했다!','heal',noteAud)
      }else if(ce.kind==='autoCure'&&Object.keys(m.status).some(s=>ce.cures.includes(s)||ce.cures.includes(this.d.rules.statuses[s]?.slot))){
       this.cure(m,ce.cures)
       this.emitCallout({mon:m,owner:mOwner,label:'되새김질',category:'ability',sfx:'heal',scope:'battle',audience:battleAud})
       this.note(m.spec.nameKo+'은(는) 되새김질로 '+(cMeta?.nameKo||cid)+'을(를) 다시 먹어 상태이상을 회복했다!','heal',noteAud)
      }
     }
    }
   }
   const ab=this.combatAbility(m)
   if(ab==='hunger-switch'&&m.hp>0){
    m.battleTemp??=this.freshBattleTemp()
    m.battleTemp.hangryMode=!m.battleTemp.hangryMode
    this.emitCallout({mon:m,owner:mOwner,label:'꼬르륵스위치',category:'ability',scope:'battle',audience:battleAud})
    this.note(m.spec.nameKo+'은(는) '+(m.battleTemp.hangryMode?'배고픈 모습(악)':'만복 모습(전기)')+'(으)로 변했다!',null,noteAud)
   }
   if(ab==='forecast')this.syncForecast(m,z,mOwner,battle,!!(this.round||noteAud?.length),battleAud,noteAud)
   if(ab==='mimicry')this.syncMimicry(m,z,mOwner,battle,!!(this.round||noteAud?.length),battleAud,noteAud)
   if(ab==='speed-boost'){
    this.emitCallout({mon:m,owner:mOwner,label:'가속',category:'ability',scope:'battle',audience:battleAud})
    this.modifyStage(m,'S',1,!!(this.round||noteAud?.length),noteAud)
   }
   if(ab==='solar-power'&&z.weather==='sun'&&ab!=='magic-guard'){
    const sDmg=ratio(m,.125)
    this.emitCallout({mon:m,owner:mOwner,label:'선파워',category:'ability',scope:'battle',audience:battleAud})
    this.note(m.spec.nameKo+'은(는) 선파워로 −'+sDmg+' 피해를 입었다!',null,noteAud)
    this.damage(m,sDmg)
   }
   if(ab==='hydration'&&z.weather==='rain'&&Object.keys(m.status||{}).some(k=>k!=='flinch'&&k!=='confusion')){
    for(const k of Object.keys(m.status))if(k!=='flinch'&&k!=='confusion')delete m.status[k]
    this.emitCallout({mon:m,owner:mOwner,label:'촉촉바디',category:'ability',sfx:'heal',scope:'battle',audience:battleAud})
    this.note(m.spec.nameKo+'은(는) 촉촉바디로 상태이상을 회복했다!','heal',noteAud)
   }
   if(ab==='shed-skin'&&Object.keys(m.status||{}).some(k=>k!=='flinch'&&k!=='confusion')&&this.random()<1/3){
    for(const k of Object.keys(m.status))if(k!=='flinch'&&k!=='confusion')delete m.status[k]
    this.emitCallout({mon:m,owner:mOwner,label:'탈피',category:'ability',sfx:'heal',scope:'battle',audience:battleAud})
    this.note(m.spec.nameKo+'은(는) 탈피로 상태이상을 회복했다!','heal',noteAud)
   }
   if(ab==='poison-heal'&&m.status?.poison&&(bt?.healBlockTurns||0)<=0&&m.hp>0&&m.hp<m.max){
    const h=Math.max(1,Math.floor(m.max/8))
    m.hp=Math.min(m.max,m.hp+h)
    this.syncHpForms(m,mOwner,true)
    this.emitCallout({mon:m,owner:mOwner,label:'포이즌힐',category:'ability',sfx:'heal',scope:'battle',audience:battleAud})
    this.note(m.spec.nameKo+'은(는) 포이즌힐로 체력을 회복했다! (+'+h+')','heal',noteAud)
   }
   if(ab==='bad-dreams'&&m.hp>0){
    for(const foe of mons)if(foe&&foe!==m&&foe.hp>0&&foe.status?.sleep&&this.combatAbility(foe)!=='magic-guard'){
     const bdDmg=ratio(foe,.125)
     this.emitCallout({mon:m,owner:mOwner,label:'나이트메어',category:'ability',scope:'battle',audience:battleAud})
     this.note(foe.spec.nameKo+'은(는) 나이트메어로 −'+bdDmg+' 피해를 입었다!',null,noteAud)
     this.damage(foe,bdDmg)
    }
   }
   if(ab==='moody'&&m.hp>0){
    const keys=['A','B','C','D','S']
    const upPool=keys.filter(k=>(m.battleTemp?.stages?.[STAGE_KEYS[k]]||0)<6)
    const upKey=upPool.length?this.pick(upPool):null
    const dnPool=keys.filter(k=>k!==upKey&&(m.battleTemp?.stages?.[STAGE_KEYS[k]]||0)>-6)
    const dnKey=dnPool.length?this.pick(dnPool):null
    if(upKey||dnKey){
     this.emitCallout({mon:m,owner:mOwner,label:'변덕쟁이',category:'ability',scope:'battle',audience:battleAud})
     if(upKey)this.modifyStage(m,upKey,2,!!(this.round||noteAud?.length),noteAud)
     if(dnKey)this.modifyStage(m,dnKey,-1,!!(this.round||noteAud?.length),noteAud)
    }
   }
   if(z.field==='grassy'&&this.grounded(m)&&(bt?.healBlockTurns||0)<=0&&m.hp<m.max){
    m.hp=Math.min(m.max,m.hp+Math.max(1,Math.floor(m.max/16)))
    this.syncHpForms(m)
   }
   if(chip&&ab!=='magic-guard'&&ab!=='overcoat'&&this.effectiveHeld(m)!=='safety-goggles'&&!this.activeTypes(m).some(t=>chip.immuneTypes.includes(t)))this.damage(m,ratio(m,chip.ratio))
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
      const mAb=this.combatAbility(m)
      if(s==='poison'&&mAb==='poison-heal'){
       if((m.battleTemp?.healBlockTurns||0)<=0&&m.hp<m.max){
        const h=Math.max(1,Math.floor(m.max/8))
        m.hp=Math.min(m.max,m.hp+h)
        this.syncHpForms(m,p,false)
       }
      }else{
       const rawDmg=ratio(m,rule.tickHpRatio)
       const dmg=s==='burn'&&mAb==='heatproof'?Math.max(1,Math.floor(rawDmg*.5)):rawDmg
       this.damage(m,dmg)
       if(this.observed(p))this.scenes.push({kind:'dot',status:s,uid:m.uid,name:m.spec.nameKo,dmg,fainted:!m.hp,spec:m.spec,audience:[p.i]})
      }
     }
     const canHeal=rule.healChance>0
     const bonus=canHeal&&this.activeTypes(m).includes('fairy')?.15/this.activeTypes(m).length:0
     if(s==='sleep'&&this.combatAbility(m)==='early-bird')state.ticks++
     if((rule.maxTicks&&++state.ticks>=rule.maxTicks)||(canHeal&&this.random()<rule.healChance+bonus))delete m.status[s]
    }
    if(!this.round&&this.safe.length===2&&this.time>=this.g.zone.lastClosure.overtimeAtMs)this.damage(m,ratio(m,.03))
    if(!this.round&&!p.region.closed&&p.region.weather==='sun'&&this.activeTypes(m).includes('grass')&&m.hp&&p.team.indexOf(m)===0){
     m.sun=(m.sun||0)+.03*m.max/this.activeTypes(m).length
     m.hp=Math.min(m.max,m.hp+Math.floor(m.sun));m.sun%=1
    }
   }
  }
 }
 world(){
  for(const m of this.wild.filter(w=>w.event&&w.hp&&w.expiry<=this.time)){
   const p=this.players.find(p=>p.fight?.wild===m)
   if(p){p.fight.forcedExit=true;this.endFight(p.fight)}
   this.note(m.spec.nameKo+"이(가) 떠났다.","legend")
   this.scenes.push({kind:"legend",region:m.region,species:m.spec,result:"퇴장"})
   m.hp=0
  }
  this.wild=this.wild.filter(m=>!m.event||m.hp)
  if(this.gmaxRaid&&this.time>=this.gmaxRaid.expiry){
   this.note(this.gmaxRaid.region.nameKo+' · 거다이맥스 폭주가 가라앉았다.','legend')
   this.gmaxRaid=null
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
   this.regionHeat??={}
   for(const k of Object.keys(this.regionHeat))this.regionHeat[k]=Math.floor(this.regionHeat[k]*0.96*100)/100
   this.bulkRespawnAllSafe()
   this.note('페이즈 '+this.stage+' 시작! 금지구역 확대 · 전 지역 야생 포켓몬 일괄 리스폰!','zoneWarning')
  }
  if(this.faction?.id==='yell_macro'&&!this.round){
   for(const ph of [2,4,6])if(this.stage>=ph&&!this.gmaxSpawnsDone.has(ph)){
    this.gmaxSpawnsDone.add(ph);this.spawnGmaxRaid()
   }
  }
  if(this.faction?.id==='flare'&&!this.round&&this.time>=this.nextMegaSpotAt&&this.safe.length){
   const zSpot=this.pickColdZone(this.safe.filter(z=>!this.isRaidZone(z)))
   if(zSpot){
    this.megaSpot={regionId:zSpot.id,until:this.time+120000}
    this.nextMegaSpotAt=this.time+150000
    if(this.zoneRespawnAt)delete this.zoneRespawnAt[zSpot.id]
    const victimWilds=this.wild.filter(m=>m.region===zSpot&&!m.event&&!m.ub&&!m.sycamore&&!m.lock).slice(0,2)
    if(victimWilds.length){
     const vs=new Set(victimWilds)
     this.wild=this.wild.filter(m=>!vs.has(m))
    }
    const target=this.g.wild.population.targetPerSafeRegion??3
    const [,min,max]=phase(this.g.wild.levelBands,this.time)
    let slots=Math.max(0,target-this.wild.filter(m=>m.region===zSpot&&!m.event&&!m.ub&&!m.sycamore).length)
    while(slots-->0)if(!this.spawnWildInRegion(zSpot,min,max))break
    this.note(zSpot.nameKo+' · 메가 스팟 발현! (메가 계열 야생 리스폰 · 스톤 드롭 3배)','legend')
   }
  }
  if(this.faction?.id==='skull_aether'&&!this.ubSpawned&&this.time>=120000){
   this.ubSpawned=true;this.spawnUb()
  }
  if(!this.round&&!this.gymsSpawned&&this.stage>=2)this.spawnGyms()
  if(!this.elitesSpawned&&this.stage>=4&&this.d.phase4?.eliteFour?.length&&this.safe.length>=3){
   this.elitesSpawned=true
   const poolZones=[...this.safe],chosenZones=[]
   while(chosenZones.length<3&&poolZones.length){
    const z=this.pickColdZone(poolZones)
    if(!z)break
    chosenZones.push(z)
    poolZones.splice(poolZones.indexOf(z),1)
   }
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
  const matchesFactionLegend=e=>{
   if(!this.faction)return true
   if(this.faction.excludeHisui&&e.pokemonId.startsWith('enamorus'))return false
   if(this.faction.includeHisui&&/^(dialga-origin|palkia-origin|giratina-origin|enamorus|arceus)/.test(e.pokemonId))return true
   const m=this.d.pokemonById.get(e.pokemonId)
   return this.faction.legendaryGens.includes(m?.generation)
  }
  const factionLegPool=this.d.legendaryEvents.filter(matchesFactionLegend)
  const allowedLegends=factionLegPool.length?factionLegPool:this.d.legendaryEvents
  if(!this.done&&!this.round&&!this.tutorialScripted&&this.time>=100)this.ensureRuinsMural()
  for(const wave of this.g.events.waves){
   if(this.time===wave.atMs-30000){
    const planned=this.predecidedEvents.filter(x=>x.wave===wave)
    const used=new Set()
    if(planned.length){
     this.predecidedEvents=this.predecidedEvents.filter(x=>x.wave!==wave)
     for(const item of planned){
      const z=(!item.z.closed&&!item.z.warn&&!used.has(item.z))?item.z:(this.pickColdZone(this.safe.filter(r=>!r.closed&&!r.warn&&!used.has(r)&&item.e.candidateRegionIds.includes(r.id)))||this.pickColdZone(this.safe.filter(r=>!r.closed&&!r.warn&&!used.has(r)))||this.pickColdZone(this.safe.filter(r=>!r.closed&&!used.has(r)))||item.z)
      used.add(z)
      this.events.push({e:item.e,z,wave})
      this.note(z.nameKo+' · 30초 후 특별 출현','zoneWarning');this.scenes.push({kind:'legend',region:z,forecast:true})
     }
    }
    const amount=Math.max(planned.length,this.random()<.22?2:1)
    for(let i=planned.length;i<amount;i++){
     const category=this.key(wave.categoryWeights)
     const zones=this.safe.filter(z=>!z.warn&&!used.has(z)&&!this.isRaidZone(z)&&!this.activeGyms.some(g=>!g.cleared&&g.regionId===z.id)&&!this.wild.some(m=>m.region===z&&m.event&&m.hp&&m.expiry>this.time))
     const candidates=allowedLegends.filter(x=>!this.events.some(y=>y.e.dex===x.dex)&&zones.some(z=>x.candidateRegionIds.includes(z.id)))
     if(!candidates.length)break
     const e=this.pick(candidates.filter(x=>x.category===category))||this.pick(candidates)
     const eligible=zones.filter(r=>e.candidateRegionIds.includes(r.id))
     const separated=eligible.filter(r=>![...used].some(u=>r.neighborIds.includes(u.id)))
     const z=this.pickColdZone(separated.length?separated:eligible)
     used.add(z)
     this.events.push({e,z,wave})
     this.note(z.nameKo+' · 30초 후 특별 출현','zoneWarning');this.scenes.push({kind:'legend',region:z,forecast:true})
    }
   }
  }
  for(const {e,z,wave} of this.events)if(this.time===wave.atMs){
   const noGym=r=>!this.activeGyms.some(g=>!g.cleared&&g.regionId===r.id)
   const region=(z.closed||this.isRaidZone(z)||!noGym(z))?(this.pickColdZone(this.safe.filter(r=>!this.isRaidZone(r)&&noGym(r)&&e.candidateRegionIds.includes(r.id)&&!this.wild.some(m=>m.region===r&&m.event&&m.hp&&m.expiry>this.time)))||this.pickColdZone(this.safe.filter(r=>!this.isRaidZone(r)&&e.candidateRegionIds.includes(r.id)))||this.pickColdZone(this.safe.filter(r=>!this.isRaidZone(r)&&noGym(r)))||this.pickColdZone(this.safe)):z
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
  if(this.time%1000===0)this.refill()
  if(this.time>=this.g.zone.schedule.at(-1)[0]&&this.alive.length>=2&&this.alive.length<=4){
   if(!this.finalPending){
    this.finalPending=true
    this.finalPendingAt=this.time
    this.note('최종 결전 진입 준비! 진행 중인 교전을 정리합니다…','zoneWarning')
   }
   if(this.alive.some(p=>p.fight||this.inPresentation(p)))return
   this.finalPendingAt=null
   this.gmaxRaid=null;this.megaSpot=null;this.villains=[];this.activeGyms=[];this.activeElites=[]
   const arena=this.warning?.remain[0]||this.safe[0]
   this.safe=[arena];this.warning=null
   for(const z of this.zones){z.closed=z!==arena;z.warn=false}
   for(const p of this.alive){
    const moved=p.region!==arena
    if(p.fight)this.endFight(p.fight)
    if(p.regionEvent?.kind==='captureSwap'&&p.regionEvent.soloReward)this.resolveRegionEvent(p,null)
    p.region=arena;p.buriedUntil=0;delete p.pendingWish
    if(moved)this.onRegionEnter(p,arena,false)
    for(const m of p.team){this.restoreBattlePp(m);this.resetBattleTemp(m);if(m.spec.id==='palafin-hero'||m.spec.id==='aegislash-blade'||m.spec.id.startsWith('castform-')||m.spec.id==='zygarde-complete'||m.spec.id==='terapagos-terastal'||m.spec.id==='terapagos-stellar'){m.mightyUntil=null;this.revertBattleForm(m)}}
    this.promoteLiving(p)
    this.cancelAction(p);p.restEpoch++;p.regionEvent=null;p.next=null;p.choice=null;p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
   }
   this.finalPending=false;this.finalPower=this.basePower();this.round=1;this.finalBattle={trickRoomTurns:0,sides:{},revealed:this.freshRevealed()};this.finalEntryEffects(this.alive)
   this.finalOpens=this.time+(this.networked?3100:0)
   this.deadline=this.finalOpens+10000
   this.scenes.push({kind:"finalIntro"})
   for(const u of this.alive.filter(x=>this.observed(x)))this.scenes.push({kind:'sendout',nearSpec:u.team[0]?.spec,nearSeat:u.i,nearName:u.name,farSpec:null,audience:[u.i]})
   this.note('최종 결전 시작!','ready')
  }
 }
 finalEntryEffects(entered){
  const active=this.alive
  this.battleEntries(active.map(owner=>({owner,m:owner.team[0],z:owner.region})),entered,p=>{
   const m=p.team[0],a=this.battleAbility(m)
   if(a==='frisk')for(const q of active)if(q!==p&&(entered.includes(p)||entered.includes(q))&&q.team[0]?.held){this.revealAbility(this.finalBattle,m,'frisk');this.revealHeld(this.finalBattle,q.team[0],q.team[0].held);this.note(m.spec.nameKo+'의 통찰 · '+q.name+' 도구: '+this.d.itemsById.get(q.team[0].held)?.nameKo,null,p)}
  })
 }
 finalTurn(){
  const players=this.alive
  const legalSwitches=new Set(players.filter(p=>this.canLeave(p.team[0],p))),switched=[]
  for(const p of players){
   const c=p.choice
   if(c?.kind==='switch'&&c.m.hp&&p.team.includes(c.m)&&c.m!==p.team[0]&&legalSwitches.has(p)){
    const i=p.team.indexOf(c.m),prevMon=p.team[0],prevSpec=prevMon?.spec
    if(prevMon){this.onSwitchOut(prevMon,p,true,[p],[p.i]);this.resetBattleTemp(prevMon);if(prevMon.spec.id==='aegislash-blade'||prevMon.spec.id.startsWith('castform-'))this.revertBattleForm(prevMon)}
    ;[p.team[0],p.team[i]]=[p.team[i],p.team[0]]
    c.m.battleTemp??=this.freshBattleTemp()
    c.m.battleTemp.switchedInThisTurn=true
    this.prepareSwitchedForm(p,c.m)
    switched.push({p,m:c.m,prevSpec})
   }
   if(!c){const foe=players.filter(q=>q!==p).sort((a,b)=>a.team[0].hp-b.team[0].hp)[0];p.choice={kind:'attack',target:foe,slot:aiPickMoveSlot(this,p.team[0],foe?.team[0],p.region,false,{tier:p.ai?.tier||'normal',battle:this.finalBattle,atkSideKey:this.sideKey(p),defSideKey:this.sideKey(foe),foeAliveCount:foe?living(foe).length:1})}}
  }
  if(switched.length){for(const x of switched)this.applyEntryHazards(this.finalBattle,x.p,x.m,true);this.finalEntryEffects(switched.map(x=>x.p));for(const x of switched)for(const u of players.filter(p=>this.observed(p)))this.scenes.push({kind:'switch',seat:x.p.i,side:'near',name:x.p.name,fromSpec:x.prevSpec,species:x.m.spec,audience:[u.i]})}
  for(const p of players)if(p.choice.kind==='item')this.use(p,p.choice.m,p.choice.id,p.choice.nature)
  const resolvedSlots=new Map(players.map(p=>{
   if(p.choice.kind!=='attack')return [p,undefined]
   if(p.choice.slot!==undefined&&p.choice.slot!==null)return [p,p.choice.slot]
   const q=p.choice.target
   return [p,p.human?this.resolveAttackMove(p.team[0],undefined).slot:aiPickMoveSlot(this,p.team[0],q?.team?.[0],p.region,false,{tier:p.ai?.tier||'normal',battle:this.finalBattle,atkSideKey:this.sideKey(p),defSideKey:this.sideKey(q),foeAliveCount:q?living(q).length:1})]
  }))
  const tr=players[0]?.region?.room==='trick-room'
  const order=players.map(p=>({p,slot:resolvedSlots.get(p),prio:p.choice.kind==='attack'?this.effectiveMovePriority(p.team[0],this.resolveAttackMove(p.team[0],resolvedSlots.get(p)).move,p):0,init:this.initiative(p.team[0],p.region,p),tie:this.random()})).sort((a,b)=>a.prio!==b.prio?b.prio-a.prio:a.init!==b.init?(tr?a.init-b.init:b.init-a.init):a.tie-b.tie)
  const rank=new Map(order.map(({p},i)=>[p,i]))
  const activePairs=players.filter(p=>p.team[0]?.hp).map(p=>[p.team[0],p])
  if(order.some(({p})=>p.choice.kind==='attack'&&p.choice.target&&p.choice.target!==p))this.prepareExchangeForms(activePairs,true)
  for(const [mon] of activePairs)if(mon?.battleTemp)mon.battleTemp.kingsShield=false
  for(const {p,slot} of order){
   const q=p.choice.target
   if(p.choice.kind==='attack'&&q&&q!==p)this.hit(p.team[0],q.team[0],p.region,p,q,rank.get(p)<rank.get(q),true,this.finalPower??this.basePower(),slot)
  }
  this.chip(players.map(p=>p.team[0]),players[0].region,this.finalBattle)
  this.finishExchangeForms(activePairs,true)
  const dmg=this.g.final.damageByRound[Math.min(6,this.round-1)]
  for(const p of players){
   if(dmg)for(const m of living(p))this.damage(m,ratio(m,dmg))
   p.choice=null;p.think=this.time+(p.ai?.reactionMs??this.decisionMs)
  }
  const presentation=Math.max(0,...players.map(p=>{const own=this.scenes.filter(c=>!c.audience||c.audience.includes(p.i)),hits=own.filter(c=>c.kind==="hit").length;return own.reduce((ms,c)=>ms+Math.ceil(battleCueDuration(c,hits)/100)*100,0)}))
  const newlyOut=players.filter(p=>!living(p).length&&!p.out).length*1600
  this.round++;this.finalOpens=this.time+(this.networked?presentation+newlyOut:0);this.deadline=this.finalOpens+10000
 }
 bot(p){
  if(!this.inPresentation(p)&&(!p.fight||this.time>=(p.fight.opens||0)))decideBot(this,p)
 }
 tick(auto=false){
  if(!this.networked&&this.localCapturePresentation&&this.players.some(p=>p.fight?.pendingCapture))return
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
  const restAtStart=new Map(this.players.filter(p=>this.resting(p)).map(p=>[p,p.restEpoch]))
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
    if(p.fight){p.fight.forcedExit=true;this.endFight(p.fight)}
    this.cancelAction(p)
    p.outCause='금지구역 체류 시간 소진'
    for(const m of p.team)m.hp=0
    this.note(p.name+' · 금지구역 체류 시간 소진','zoneWarning')
   }
  }
  this.noises=this.noises.filter(n=>n.until>this.time)
  if(!this.tutorialScripted)for(const z of this.zones){if(z.change<=this.time)this.weather(z);if(z.weatherOverride&&z.weatherOverride.endsAt<=this.time){delete z.weatherOverride;z.weather=z.naturalWeather}if(z.fieldOverride&&z.fieldOverride.endsAt<=this.time){delete z.fieldOverride;z.field=z.baseField}if(z.roomOverride&&z.roomOverride.endsAt<=this.time){delete z.roomOverride;z.room='normal'}if(z.fieldEffects?.['neutralizing-gas']?.endsAt<=this.time)delete z.fieldEffects['neutralizing-gas']}
  for(const p of this.alive){this.tickFieldState(p);if(p.busy?.kind==='fieldSkill'&&!this.fieldSkillPlan(p,p.team.find(m=>m.uid===p.busy.uid),p.busy.skillId,p.busy.targetRegionId,true))this.cancelAction(p)}
  if(!this.round&&!this.tutorialScripted)this.world()
  const queue=this.alive.filter(p=>p.busy?.end<=this.time).map(p=>({p,priority:({move:0,stealth:1,useItem:1})[p.busy.kind]??2,tie:this.random()}))
  this.entryBatch=new Map()
  try{
   for(const {p} of queue.sort((a,b)=>a.priority-b.priority||a.tie-b.tie))if(p.busy)this.complete(p)
  }finally{
   const batch=this.entryBatch
   delete this.entryBatch
   for(const p of this.speedOrder([...batch.keys()],p=>this.speed(p.team[0])))this.fieldEntry(p,batch.get(p))
  }
  // Give a bot due at exactly 10 seconds its decision before timeout resolution.
  for(const p of this.alive){
   if((auto||!p.human)&&(p.fight||this.round))this.bot(p)
  }
  for(const p of this.alive){
   for(const t of p.traces)if(t.region!==p.region||(t.team?!total(t):!t.hp||!this.wild.includes(t)||t.expiry<=this.time))p.traces.delete(t)
   if(p.pending.length&&count(p)<24)this.add(p,p.pending.shift())
   if(p.regionEvent?.kind==='cynthia'&&p.regionEvent.restoring){
    const ev=p.regionEvent
    const step=this.g.clock.stepMs||100
    ev.elapsed=(ev.elapsed||0)+step
    ev.progress=Math.min(100,(ev.elapsed/3000)*100)
    if(ev.elapsed>=3000){
     p.regionEvent=null
     const prevRevealed=this.ruinsMural?.revealedCount??0
     const m=this.advanceRuinsMural(p)
     const muralXp=Math.round(phase(this.g.exploration.xp.baseByElapsed,this.time)[1]*2.0)
     const muralCoins=60
     this.xp(p,muralXp);p.coins+=muralCoins
     if(p.stats)p.stats.coinsEarned+=muralCoins
     if(m&&prevRevealed<9&&m.revealedCount===9){
      p.coins+=120
      if(p.stats)p.stats.coinsEarned+=120
      p.cynthiaProphecy=[{pokemonId:m.pokemonId,nameKo:m.nameKo,regionId:m.regionId,regionKo:m.regionKo,atMs:m.atMs}]
      if(this.observed(p))this.note('고대 유적 · 벽화 9/9 완성! +'+(muralCoins+120)+' P · +'+muralXp+' XP · 다음 전설('+m.nameKo+')은 '+m.regionKo+'에 출현 예정!','ready',p)
     }else if(this.observed(p))this.note('고대 유적 · 벽화 복원 보상! +'+muralCoins+' P · +'+muralXp+' XP ('+(m?.revealedCount??9)+'/9)','ready',p)
    }
   }
   if(p.regionEvent&&this.time>=p.regionEvent.deadline){
    if(p.regionEvent.kind==='canari'&&p.regionEvent.started)this.resolveRegionEvent(p,{kind:'answer',val:null})
    else this.resolveRegionEvent(p,null)
   }
   if(!this.done&&!this.round&&p.pendingEgg&&this.time>=p.pendingEgg.hatchAt&&!p.fight&&!p.regionEvent&&!this.inPresentation(p)){
    const egg=p.pendingEgg;p.pendingEgg=null
    const baby=this.create(egg.speciesId,1)
    if(p.team.length<6){
     p.team.push(baby)
     if(this.observed(p)){this.scenes.push({kind:'cry',spec:baby.spec,audience:[p.i]});this.note('🥚 알이 부화했다! Lv.1 '+baby.spec.nameKo+'이(가) 파티에 합류했다!','ready',p)}
    }else{
     p.regionEvent={kind:'captureSwap',regionId:p.region.id,deadline:this.time+15000,captured:baby,title:'알 부화 · 파티 교체',text:'파티가 가득 차서 새로 태어난 Lv.1 '+baby.spec.nameKo+'과(와) 교체할 포켓몬을 선택하세요.'}
     if(this.observed(p))this.note('🥚 알이 부화했다! 교체할 포켓몬을 선택하세요.','menu',p)
    }
   }
   if(p.fight?.deadline<=this.time)this.resolve(p.fight)
  }
  if(this.round&&this.time>=this.deadline)this.finalTurn()
  if(this.time%10000===0){this.regionHeat??={};for(const pl of this.alive)if(pl.region)this.regionHeat[pl.region.id]=(this.regionHeat[pl.region.id]||0)+1;this.pulse()}
  for(const f of new Set(this.alive.map(p=>p.fight).filter(f=>f?.activeUid&&!f.ended)))if(f.phase==='turn'&&f.players.some(p=>!this.activeMon(p)?.hp))this.nextFightTurn(f)
  this.promotions=[]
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
   if(live.length&&!p.team[0]?.hp&&!p.fight)this.promoteLiving(p)
   if(!this.done&&live.length&&!this.round)for(const m of live){
    const edge=this.evolutions(p,m)[0]
    if(edge)this.evolve(p,m,edge)
   }
   if(p.region.weather==='sun')for(const m of live)delete m.status.freeze
  }
  const er=this.d.rules.growth?.earlyRevive||{untilMs:480000,delayMs:45000,hpRatio:.35}
  if(!this.round&&!this.done&&this.time===er.untilMs)this.note('페이즈 3 진입 · 초반 자동 응급 소생이 종료되었습니다.','zoneWarning')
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
  const promoted=this.promotions;delete this.promotions
  if(promoted.length)this.finalEntryEffects(promoted)
  if(this.alive.length<=1||!this.networked&&!total(this.me)&&!auto||this.time>=(this.g.clock.hardLimitMs??1620000)){
   this.done=true
   this.winner=this.alive.sort((a,b)=>total(b)-total(a))[0]||before.sort((a,b)=>b.hp-a.hp||b.n-a.n)[0]?.p
   for(const fight of new Set(this.players.map(p=>p.fight).filter(Boolean)))this.endFight(fight)
   for(const p of this.players)for(const m of p.team){m.heldConsumedInBattle=false;if(m.spec.id==='aegislash-blade'||m.spec.id.startsWith('castform-'))this.revertBattleForm(m)}
    for(const p of this.players){if(p.regionEvent?.kind==='captureSwap'&&p.regionEvent.soloReward)this.resolveRegionEvent(p,null);this.cancelAction(p);p.choice=null;p.next=null;p.regionEvent=null;p.presentationUntil=this.time}
   this.assignFinalRanks()
   this.cueSound('matchEnd')
   return
  }
  const finalAt=this.g.zone.schedule.at(-1)[0]
  if(!this.round&&this.time>=finalAt&&this.alive.length<=4)this.world()
  for(const [p,epoch] of restAtStart)if(this.resting(p)&&p.restEpoch===epoch){
   this.regenerateFieldRest(p)
   if(p.restMode==='auto'&&p.stamina2>=this.maxStamina2(p))this.resume(p)
  }
  for(const p of this.alive)if(p.buriedUntil===this.time){this.emerge(p);if(p.restMode==='auto'&&p.stamina2>=this.maxStamina2(p))this.resume(p)}
  if(!auto&&!this.round&&!this.tutorialScripted)for(const me of this.alive)if(me.human&&!me.busy&&!me.fight&&!me.regionEvent&&me.restMode==='none'&&!this.buried(me)&&!this.inPresentation(me)&&!(me.rest>this.time))this.action(me,"search")
  if(!this.tutorialScripted)for(const p of this.alive)if((auto||!p.human)&&!p.fight&&!this.round)this.bot(p)
 }
 assignFinalRanks(){
  const win=this.winner
  const rest=this.players.filter(u=>u!==win).sort((a,b)=>(a.out?1:0)-(b.out?1:0)||(a.out?((b.outAt??0)-(a.outAt??0)):(total(b)-total(a)))||((b.stats?.pvpKo||0)+(b.kills||0))-((a.stats?.pvpKo||0)+(a.kills||0)))
  if(win)win.rank=1
  rest.forEach((u,i)=>{u.rank=i+(win?2:1)})
 }
}

