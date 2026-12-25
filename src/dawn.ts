import {dawnStep,dawnQuests,dawnHunting,dawnSpeaker,dawnPoint,dials,lenses} from '../shared/dawn.mjs'
import {npcs,regionAt} from '../shared/rules.mjs'
import type {Snapshot,Profile} from './interface'

const km=(a:{x:number,z:number},b:{x:number,z:number})=>Math.hypot(a.x-b.x,a.z-b.z)
export function trackDawn(f:Snapshot){
 const p=f.profile
 return !!dawnStep(p)&&(p.dawn.active||p.dawn.step>0||f.x>=31&&f.z>=-8)
}
export function objective(f:Snapshot){
 const p=f.profile,d=p.dawn,q=dawnStep(p)
 if(!q)return 'Крылья рассвета получены'
 if(!dawnHunting(p)){
   const who=npcs[dawnSpeaker(p)]
   return (d.active?'Сдать':'Говорить')+' · '+who.name+' · '+Math.round(km(f,who))+' м'
 }
 const part=d.step===2?dials[d.count]:d.step===0?lenses.find((_,i)=>!(d.mask&(1<<i))):undefined
 return (part?part.name+' · '+Math.round(km(f,part))+' м':q.hint)+' · '+d.count+' / '+q.need
}
export function trophyButton(p:Profile){
 return p.dawn?.step===dawnQuests.length?'<button data-cmd="plumes" data-arg="0">'+(p.dawn.plumes?'Снять':'Надеть')+' крылья рассвета</button>':''
}
export function dawnPanel(f:Snapshot,brief=false){
 const p=f.profile,d=p.dawn,q=dawnStep(p),npc=npcs[dawnSpeaker(p)]
 const destination=dawnPoint(p)
 const travel=km(f,destination)>3.8?'<button data-cmd="dawnTravel" data-arg="0">К '+['Ивене','мосту фонарей','садам','обсерватории'][destination.x<20?0:destination.z<0?1:destination.z<20?2:3]+'</button>':''
 const map='<button data-tab="atlas">Карта</button>'
 if(!q)return '<div class="chapter dawnCard"><h3>Свет вернулся</h3><p>Мейр закрепил перья Арктура на вашем плаще. Теперь их можно надевать в рюкзаке.</p><div class="actions">'+trophyButton(p)+travel+'</div></div>'
 const near=km(f,npc)<=4.4
 const act=near&&!dawnHunting(p)?'<button data-cmd="'+(d.active?'dawnFinish':'dawnTake')+'" data-arg="'+d.step+'">'+(d.active?'Сдать задание':'Взять задание')+'</button>':''
 const hint=dawnHunting(p)?d.step===0?'Подойдите к каждой золотой линзе на мосту.':d.step===2?'У постамента нажмите кнопку светила или T.':d.step===3?'На втором этапе прячьтесь внутри бирюзового круга.':'Белые олени бродят по обе стороны аллеи.':npc.name+' · '+regionAt(npc.x,npc.z)
 const current='<div class="chapter dawnCard"><small>УГАСШЕЕ СОЛНЦЕ　'+(d.step+1)+' / 4</small><h3>'+q.name+'</h3>'+
 '<p>'+(near||d.active?q.line:'Начало задания · '+npc.role+' '+npc.name)+'</p><strong>'+objective(f)+'</strong><p>'+hint+'</p><small>+'+q.xp+' опыта　+'+q.gold+' монет　+2 зелья　+2 руды</small>'+
 '<div class="actions">'+act+(act&&!d.active?'':travel)+map+'</div></div>'
 if(brief)return current
 return current+'<p class="fine">Награда за завершение истории — крылья рассвета. Путь открыт с первого уровня. Переход доступен вне боя.</p>'+
 dawnQuests.map((v,i)=>'<div class="history '+(d.step>i?'done':'')+'"><span>'+v.name+'</span><small>'+(i<d.step?'Готово':i===d.step?'Сейчас':npcs[v.from].name)+'</small></div>').join('')
}
