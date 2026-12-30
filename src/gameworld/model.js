import { MAX_SZINT, regiSzint, viselheti, szintXp } from './fejlodes.js';
// A Játékvilág közös, tiszta modellje. A régi játékok állásait és a szerveres XP-t nem módosítja.
export const GAMES = {
  varfoglalo: ['Várfoglaló', 'strategy', 'Stratégiai kihívás', 8, 'mixed'],
  tatar: ['Jönnek a tatárok!', 'strategy', 'Stratégiai kihívás', 5, 'tatar'],
  hos: ['KorHős', 'adventure', 'Hőspróba', 5, 'anjou'],
  toronyostrom: ['Toronyroham', 'arena', 'Hőspróba', 5, 'ancient'],
  birodalom: ['Trónra fel!', 'strategy', 'Stratégiai kihívás', 8, 'anjou'],
  hosproba: ['A nagy hőspróba', 'adventure', 'Hőspróba', 5, 'mixed'],
  'ki-dont': ['Ki dönt a birodalomban?', 'strategy', 'Stratégiai kihívás', 8, 'ancient'],
  arena: ['TérHarc', 'strategy', 'Stratégiai kihívás', 5, 'tatar'],
  porgeto: ['Korpörgető', 'arena', 'Villámküldetés', 3, 'mixed'],
  idoutazo: ['Időzavar', 'arena', 'Villámküldetés', 3, 'chronology'],
  kivagyoken: ['Álarc mögött', 'arena', 'Rejtély', 5, 'mixed'],
  vetelkedo: ['Kvízcsata', 'arena', 'Villámküldetés', 3, 'mixed'],
  tarsas: ['Idővándor', 'adventure', 'Hőspróba', 5, 'mixed'],
  szabaduloszoba: ['Szabadulószoba', 'adventure', 'Rejtély', 7, 'reform'],
  nyomozo: ['Történelmi nyomozó', 'adventure', 'Rejtély', 7, 'reform'],
  feltaras: ['Régészeti feltárás', 'adventure', 'Rejtély', 7, 'ancient'],
  dontes: ['Döntési szimulátor', 'strategy', 'Stratégiai kihívás', 8, 'anjou'],
};
export const SKILLS = { kronologia:'Kronológia', forras:'Forráselemzés', topografia:'Topográfia', erveles:'Történelmi érvelés' };
export const ROLES = {
 hadvezer:{name:'Hadvezér', symbol:'⚔', color:'#8c3026', pos:'0% 0%', skill:'erveles', ability:'Következmények', description:'Mérlegeld egy döntés hosszú távú hatását.', help:'Keresd a döntés következményét és azt, hogy kinek változik a helyzete.'},
 kronikas:{name:'Krónikás', symbol:'✒', color:'#765329', pos:'100% 0%', skill:'kronologia', ability:'Forrás nyomában', description:'Évszám és forrás összekapcsolása.', help:'Figyelj az esemény idejére, a forrás szerzőjére és céljára.'},
 tudos:{name:'Tudós', symbol:'📜', color:'#2f5a48', pos:'100% 0%', skill:'forras', ability:'Összefüggések', description:'Kösd össze a fogalmakat, és keresd a miérteket.', help:'Keresd meg a kérdés kulcsfogalmát, és gondold át, mivel függ össze.'},
 felfedezo:{name:'Felfedező', symbol:'✥', color:'#48664c', pos:'0% 100%', skill:'topografia', ability:'Térbeli támpont', description:'Gondolkodj a helyek és útvonalak kapcsolatáról.', help:'Helyezd el a kérdés helyszínét: folyó, táj, határ vagy szomszédos térség.'},
 diplomata:{name:'Diplomata', symbol:'✉', color:'#315f70', pos:'100% 100%', skill:'forras', ability:'Érdekek feltárása', description:'Ismerd fel a szereplők eltérő céljait.', help:'Gondold át, kik az érintettek, mit nyerhetnek és mit veszíthetnek.'},
};
export const ERAS = {
 ancient:{name:'Ókor', mark:'🏛', item:'Viasztábla', color:'#8b7451', asset:'tekercs'},
 medieval:{name:'Középkor', mark:'🏰', item:'Pecsétes oklevél', color:'#8c3026', asset:'pecset'},
 early:{name:'Kora újkor', mark:'🧭', item:'Asztrolábium', color:'#48664c', asset:'asztrolabium'},
 modern:{name:'Újkor', mark:'✒', item:'Krónika', color:'#315f70', asset:'kronika'},
};
export const LESSONS = {
 ancient:{title:'A demokrácia kialakulása Athénban',to:'/tanulas/bb1e1571-0544-49b9-a0d5-9bd14348a82f/1'},
 tatar:{title:'Az Árpád-kor',to:'/tanulas/55729d7d-b862-4b90-a4de-e5c6d09e6e8b/2'},
 anjou:{title:'Károly Róbert, Nagy Lajos és Zsigmond kora',to:'/tanulas/55729d7d-b862-4b90-a4de-e5c6d09e6e8b/3'},
 reform:{title:'A reformmozgalom kibontakozása',to:'/tanulas/9928bd40-696b-442d-b06a-37073e9448c6/0'},
};
export const EARNS = [
 {at:0, name:'Küldetésnapló', image:'tekercs'},
 {at:50, name:'Forráskutató pecsétje', image:'pecset'},
 {at:100, name:'Felfedező eszköze', image:'asztrolabium'},
 {at:150, name:'Krónikás könyve', image:'kronika'},
 {at:200, name:'A tudás jelvénye', image:'medal'}
];
export const XP_PER_MASTERY = 10;
const validSkill = s => s === 'ismeret' || Object.hasOwn(SKILLS,s);
export const emptyProgress = () => ({role:'kronikas',era:'medieval',hidden:false,mastered:{},equipped:'tekercs',gear:{},v:2,floor:1});
export const normalize = raw => {
 const p=emptyProgress(), d=raw&&typeof raw==='object'?raw:{};
 const mastered=Object.fromEntries(Object.entries(d.mastered||{}).filter(([id,s])=>id.length<=180&&validSkill(s)).slice(0,6000));
 const xp=Object.keys(mastered).length*XP_PER_MASTERY;
 // első betöltéskor megjegyezzük a régi számítás szerinti szintet: az új görbén sem lehet kevesebb
 const floor=raw==null?1:d.v===2?Math.min(regiSzint(xp),Math.max(1,Number.isInteger(d.floor)?d.floor:1)):regiSzint(xp);
 const role=Object.hasOwn(ROLES,d.role)?d.role:p.role,szint=Math.min(MAX_SZINT,Math.max(floor,szintXp(xp)));
 const gear=Object.fromEntries(Object.entries(d.gear&&typeof d.gear==='object'?d.gear:{}).filter(([,id])=>viselheti(id,szint,role)));
 return {...p,v:2,floor,gear,role,era:Object.hasOwn(ERAS,d.era)?d.era:p.era,hidden:d.hidden===true,mastered,equipped:EARNS.some(x=>x.image===d.equipped&&Object.keys(mastered).length*XP_PER_MASTERY>=x.at)?d.equipped:p.equipped};
};
export const xpOf = p=>Object.keys(p.mastered).length*XP_PER_MASTERY;
// a hős szintje: az új görbe szerint, de sosem kevesebb a korábban elértnél
export const levelOf = p=>Math.max(p.floor||1,szintXp(xpOf(p)));
export const skillCounts = p=>Object.fromEntries(Object.keys(SKILLS).map(k=>[k,Object.values(p.mastered).filter(s=>s===k).length]));
export function applyMastery(progress,review){
 const p=normalize(progress); const fresh=[];
 for(const a of review||[]) if(a.ok===true&&typeof a.id==='string'&&a.id.length<=180&&validSkill(a.skill)&&!Object.hasOwn(p.mastered,a.id)){
   p.mastered[a.id]=a.skill;fresh.push(a.id);
 }
 return {progress:p,xp:fresh.length*XP_PER_MASTERY,fresh};
}
export function gameFor(path){
 const bits=path.split('/').filter(Boolean);
 if(bits[0]==='jatek'&&bits[1]==='gyors')return GAMES[bits[2]]?bits[2]:null;
 if(bits[0]==='jatek'&&bits[1]==='tanora')return 'vetelkedo';
 if((bits[0]==='jatek'&&bits[1])||(bits[0]==='tanar'&&bits[1]==='jatek'))return 'vetelkedo';
 return GAMES[bits[0]]?bits[0]:bits[0]==='aranyletra'?'toronyostrom':null;
}
export function skillFor(category){return category==='évszám'||category==='kronologia'?'kronologia':category==='topográfia'||category==='topografia'?'topografia':category==='forras'?'forras':category==='erveles'?'erveles':['fogalom','személy','ismeret'].includes(category)?'ismeret':null;}
export const hashText = value => { let h=2166136261; for(const c of value){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return (h>>>0).toString(36); };
export function lexReview(q,ok,chosen){
 const item=q.item||{};
 const skill=skillFor(item.c);
 const stableId=item.id!=null?(String(item.id).startsWith('L-')?'lesson:'+hashText([item.tk,item.t,item.e,item.x].join('|')):'lex:'+item.id):null;
 return {id:stableId,skill,ok,prompt:[q.ask,q.prompt].filter(Boolean).join(' – '),answer:q.correct,chosen,explain:[item.t,item.e,item.x].filter(Boolean).join(' – ')};
}

// A szoba ellenőrzőmotorjának tényleges megoldásai: nincs jutalom a puszta zárnyitásért.
export function escapeReview(room,row){
 const o=row.o||{}, t=o.task||{}, label=String(o.skill||'').toLowerCase();
 let answer;
 switch(t.type){
  case 'order': case 'reconstruct': answer=t.items?.join(' → ');break;
  case 'choice':answer=t.options?.[t.answer];break;
  case 'multi':answer=t.answers?.map(i=>t.options[i]).join(' · ');break;
  case 'match':answer=t.pairs?.map(([l,r])=>l+' – '+r).join(' · ');break;
  case 'sort':answer=t.items?.map(i=>i.s+' – '+t.groups[i.g]).join(' · ');break;
  case 'truefalse':answer=t.items?.map(i=>i.s+': '+(i.t?'Igaz':'Hamis')).join(' · ');break;
  case 'code':answer=t.answers?.[0];break;
 }
 const skill=/kronol|időrendi|időrend/.test(label)||t.type==='order'?'kronologia':/topográf|térkép|térbeli/.test(label)?'topografia':/forrás/.test(label)||t.type==='reconstruct'?'forras':/érvel/.test(label)?'erveles':'ismeret';
 const learnable=o.role==='alap'&&answer!=null&&t.type!=='code';
 return {id:learnable?'escape:'+hashText(JSON.stringify([room.id,o.id,t])):null,skill:learnable?skill:null,ok:row.solved===true,prompt:[o.name,t.prompt].filter(Boolean).join(' – '),answer,explain:o.explain};
}
