import { createContext,useContext,useEffect,useRef,useState } from 'react';
import { Link,useLocation,useParams } from 'react-router-dom';
import { useAuth } from '../App.jsx';
import { MenetVege, useMenet } from '../games/Menet.jsx';
import { szovegBej } from '../games/tudas.js';
import { GAMES,ROLES,SKILLS,normalize,emptyProgress,applyMastery,xpOf,gameFor } from './model.js';
import { allas } from './fejlodes.js';
import { TOPICS,selectQuestions } from './questions.js';
import './world.css';
import './hos.css';

const Ctx=createContext(null);
const KEY='korter-jatekvilag-v1:';
const load=scope=>{try{return normalize(JSON.parse(localStorage.getItem(KEY+scope)||'null'));}catch{return emptyProgress();}};
export function GameWorldProvider({children}){
 const {student,profile,isTeacher}=useAuth();
 const scope=student?.memberId?'student:'+student.memberId:profile?.id?'profile:'+profile.id:isTeacher?'teacher':'guest';
 const [stored,setStored]=useState(()=>({scope,p:load(scope)}));
 const p=stored.scope===scope?stored.p:load(scope);
 const latest=useRef({scope,p});latest.current={scope,p};
 useEffect(()=>{setStored({scope,p:load(scope)});},[scope]);
 useEffect(()=>{const update=e=>{if(e.key===KEY+scope)setStored({scope,p:load(scope)});};window.addEventListener('storage',update);return()=>window.removeEventListener('storage',update);},[scope]);
 const write=next=>{
   latest.current={scope,p:next};setStored(latest.current);
   try{localStorage.setItem(KEY+scope,JSON.stringify(next));}catch{/* használható marad az aktuális munkamenetben */}
 };
 const change=part=>write(normalize({...latest.current.p,...part}));
 const award=review=>{const r=applyMastery(latest.current.p,review);if(r.xp)write(r.progress);return r;};
 return <Ctx.Provider value={{p,change,award,scope}}>{children}</Ctx.Provider>;
}
export const useWorld=()=>useContext(Ctx);
export const arcKep=role=>'./assets/gameworld/hos2/'+(ROLES[role]?role:'kronikas')+'-arc.webp';
export function RolePortrait({role,small=false}){
 const r=ROLES[role]||ROLES.kronikas;
 return <span aria-hidden="true" className={'tf-role-art'+(small?' small-art':'')} style={{'--tf-role':r.color,backgroundImage:`url(${arcKep(role)})`,backgroundSize:'cover',backgroundPosition:'center'}}><span>{r.symbol}</span></span>;
}
export function GameFrame({children}){
 const loc=useLocation(),id=gameFor(loc.pathname),meta=id&&GAMES[id];
 const hub=loc.pathname==='/jatek';
 // A hős a kilépősávban áll (games/HosTars.jsx), ezért itt nincs külön sáv a játék fölött.
 return <main className={meta||hub?'tf-game-world':''} data-tf-theme={meta?meta[1]:hub?'adventure':undefined}>
   {children}
 </main>;
}
export function GameHubLead(){
 const {p}=useWorld();const a=allas(xpOf(p),p.floor);
 return <section className="tf-hub-hero">
   <div className="tf-hub-copy"><p className="tf-kicker">KorTér Játékvilág</p><h2>Válassz történelmi küldetést!</h2><p>Rövid kihívások, kalandok és osztályjátékok. A megoldott feladatokkal a hősöd is fejlődik.</p><div className="tf-hub-actions"><Link className="tf-primary" to="/jatek/villam">⚡ Villámküldetés</Link><Link className="tf-secondary" to="/jatek/gyors/hos">Témapróba</Link><Link className="tf-secondary" to="/jatek/tanora">▣ Tanórai mód</Link></div></div>
   <Link to="/hos" className="tf-hub-hero-card h2-kartya"><img src={arcKep(p.role)} alt="" width="400" height="400"/><div><span className="tf-kicker">Saját hős</span><h3>{ROLES[p.role].name}</h3><p>{a.szint}. szint · {a.rang.nev} · {a.xp} XP</p><div className="h2-csik" aria-hidden="true"><i style={{width:a.arany*100+'%'}}/></div><span className="h2-tovabb">Karakterem</span></div></Link>
 </section>;
}
function useResultAward(review,enabled){
 const w=useWorld(),done=useRef(false),[xp,setXp]=useState(null);
 useEffect(()=>{if(done.current||!enabled)return;done.current=true;setXp(w.award(review).xp);},[enabled,review,w]);
 return xp;
}
export function ResultPanel({title='Küldetés lezárva',score,review=[],correct,total,again,lesson,children,award=true,back='/jatek',note}){
 const list=review.filter(Boolean);
 const xp=useResultAward(list,award);
 const lessons=[...new Map([...list.map(r=>r.lesson),lesson].filter(Boolean).map(l=>[l.to,l])).values()];
 return <section className="tf-result" aria-label="Küldetés eredménye">
    <div className="tf-result-heading"><span className="tf-medal" aria-hidden>✦</span><div><p className="tf-kicker">Küldetés összegzése</p><h2>{title}</h2></div></div>
    <div className="tf-result-stats">{score!=null&&<div><b>{score}</b><span>pont</span></div>}{total!=null&&<div><b>{correct??list.filter(r=>r.ok).length}/{total}</b><span>teljesítve</span></div>}<div><b>{award?(xp==null?'…':'+'+xp):'–'}</b><span>{award?'küldetés-XP':'külön XP nincs'}</span></div></div>
    {award&&<p className="tf-muted">{xp===0?'A már elsajátított tudáselemek nem adnak ismét küldetés-XP-t.':'A küldetés-XP helyes, új tudáselemekért jár, ezen az eszközön.'}</p>}
    {note&&<p>{note}</p>}{children}
    {list.length>0&&<details className="tf-review" open={list.length<=5||undefined}><summary>Megoldások és magyarázatok ({list.length})</summary>{list.map((r,i)=><div className="tf-review-row" key={i}><span className={r.ok?'tf-correct':'tf-incorrect'}>{r.ok===true?'✓':r.ok===false?'↺':'•'}</span><div><b>{r.prompt}</b>{r.chosen!=null&&r.chosen!==r.answer&&<small>Válaszod: {r.chosen}</small>}{r.answer!=null&&<strong>Helyes: {r.answer}</strong>}{r.explain&&<p>{r.explain}</p>}</div></div>)}</details>}
    <div className="tf-result-links"><h3>Kapcsolódó tananyag</h3>{lessons.length?lessons.map(l=><Link className="tf-lesson" key={l.to} to={l.to}>📖 {l.title} →</Link>):<Link className="tf-lesson" to="/tanulok">📚 Leckék és tananyagok →</Link>}</div>
    <div className="tf-actions">{again&&<button type="button" className="tf-primary" onClick={again}>↻ Újrajátszás</button>}<Link className="tf-secondary" to={back}>↪ Vissza {back==='/jatek'?'a Játékokhoz':'a játékhoz'}</Link></div>
 </section>;
}
function Clock({seconds}){return <span className="tf-clock" aria-label="Hátralévő idő">{Math.floor(seconds/60)}:{String(seconds%60).padStart(2,'0')}</span>;}
const reviewOf=(q,choice)=>({...q,id:q.id,prompt:q.prompt,answer:q.options[q.correct],chosen:choice==null?null:q.options[choice],ok:choice===q.correct});
export function QuickChallenge(){
 const {game}=useParams(),meta=GAMES[game]||GAMES.porgeto;
 const w=useWorld();
 const [topic,setTopic]=useState(meta[4]),[round,setRound]=useState(null),[offset,setOffset]=useState(0),[choice,setChoice]=useState(null),[hint,setHint]=useState(false),[now,setNow]=useState(Date.now());
 const [result,setResult]=useState(null);const lock=useRef(false);const menet=useMenet('temaproba');
 useEffect(()=>{if(!round||result)return;const id=setInterval(()=>setNow(Date.now()),500);return()=>clearInterval(id);},[round?.deadline,result]);
 const start=()=>{const qs=selectQuestions(topic,5,offset);setOffset(x=>x+5);setRound({qs,i:0,log:[],deadline:Date.now()+meta[3]*60000});setNow(Date.now());setChoice(null);setHint(false);setResult(null);lock.current=false;menet.uj();};
 const finish=log=>{if(lock.current)return;lock.current=true;setResult(log);};
 const q=round?.qs[round.i],left=round?Math.max(0,Math.ceil((round.deadline-now)/1000)):0;
 useEffect(()=>{if(round&&!result&&left<=0){finish(round.log);}},[left,round,result]);
 const answer=i=>{if(choice!==null||!q||result||left<=0)return;const row=reviewOf(q,i);menet.valasz(row.ok,{...szovegBej('temaproba',q.prompt,q.options,row.answer,row.chosen,q.explain),skill:q.skill,xpId:q.id},'jatek',q.skill==='erveles'?'ismeret':q.skill);setChoice(i);setRound(r=>({...r,log:[...r.log,row]}));};
 const next=()=>{if(round.i+1>=round.qs.length){finish(round.log);return;}setRound(r=>({...r,i:r.i+1}));setChoice(null);setHint(false);};
 // A fiók meglévő jutalma csak új, helyes próbaválasznál kérhető; a készségkövetés külön helyi napló.
 const r=ROLES[w.p.role];
 if(result)return <div className="container page tf-challenge"><h1>{left===0?'Letelt az idő':'Teljesítetted a próbát'}</h1><MenetVege menet={menet} onUj={start} ujCim="▶ Új kérdések" lesson={round.qs[0]?.lesson}/><Link className="tf-secondary" to={'/'+(GAMES[game]?game:'porgeto')}>A teljes játék megnyitása</Link></div>;
 if(!round)return <div className="container page tf-challenge"><div className="tf-splash"><div><p className="tf-kicker">{meta[2]} · {meta[3]} perc</p><h1>{meta[0]} – rövid próba</h1><p>Legfeljebb öt történelmi feladat. A megoldások után ismétlőkártya és új tudáselemekért küldetés-XP.</p><label htmlFor="tf-topic">Téma</label><select id="tf-topic" value={topic} onChange={e=>setTopic(e.target.value)}>{Object.entries(TOPICS).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select><div className="tf-actions"><button type="button" className="tf-primary" onClick={start}>▶ Indítás</button><Link className="tf-secondary" to={'/'+(GAMES[game]?game:'porgeto')}>Teljes játék</Link></div></div>{!w.p.hidden&&<div className="tf-splash-art"><RolePortrait role={w.p.role}/><b>{r.name}</b><span>{r.ability}</span></div>}</div></div>;
 return <div className="container page tf-challenge"><div className="tf-round-top"><span>{meta[2]} · {round.i+1}/{round.qs.length}</span><Clock seconds={left}/><span>{round.log.filter(x=>x.ok).length*10} pont</span></div><progress value={round.i+(choice!==null?1:0)} max={round.qs.length} aria-label="Küldetés haladása"/><div className="tf-question"><p className="tf-kicker">{SKILLS[q.skill]} · {TOPICS[q.topic]}</p><h1>{q.prompt}</h1><div className="tf-answers">{q.options.map((o,i)=><button type="button" key={i} disabled={choice!==null} className={choice!==null?(i===q.correct?'correct':i===choice?'wrong':''):''} onClick={()=>answer(i)}><span>{'ABCD'[i]}</span>{o}</button>)}</div>
 {choice===null&&!w.p.hidden&&<div className="tf-help"><RolePortrait role={w.p.role} small/><div><b>{r.name} · {r.ability}</b>{hint?<p>{q.hint} {r.help}</p>:<button className="tf-secondary" type="button" onClick={()=>setHint(true)}>Gondolkodási segítség</button>}</div><button className="tf-icon" aria-label="Hős elrejtése" onClick={()=>w.change({hidden:true})}>×</button></div>}
 {choice===null&&w.p.hidden&&<button type="button" className="tf-strip-link" onClick={()=>w.change({hidden:false})}>Hős mutatása</button>}
 {choice!==null&&<div className={'tf-feedback '+(choice===q.correct?'ok':'bad')} role="status"><b>{choice===q.correct?'Helyes!':'Érdemes átismételni.'}</b><p>{q.explain}</p><button className="tf-primary" type="button" onClick={next}>{round.i+1===round.qs.length?'Eredmény':'Következő kérdés'} →</button></div>}
 </div><button type="button" className="tf-secondary" onClick={()=>finish(round.log)}>Próba lezárása</button></div>;
}
const CLASS_MODES=[['solo','Egyéni vetélkedő','Közös kérdés, önálló válasz, tanári felfedés.'],['team','Csapatverseny','2–6 csapat, közös döntések, külön pontok.'],['coop','Kooperatív osztályküldetés','Minden csapat együtt teljesíti a közös célt.']];
export function Classroom(){
 const {isTeacher}=useAuth();
 const [mode,setMode]=useState('team'),[topic,setTopic]=useState('anjou'),[teams,setTeams]=useState(4),[game,setGame]=useState(null),[votes,setVotes]=useState({}),[shown,setShown]=useState(false),[done,setDone]=useState(false),[seconds,setSeconds]=useState(2400),[paused,setPaused]=useState(false),[project,setProject]=useState(false);
 const start=()=>{const qs=selectQuestions(topic,topic==='mixed'?10:5,0),n=mode==='solo'?1:teams;setGame({qs,i:0,log:[],scores:Array(n).fill(0),common:0});setVotes({});setShown(false);setDone(false);setSeconds(2400);setPaused(false);};
 useEffect(()=>{if(!game||paused||done)return;const id=setInterval(()=>setSeconds(s=>Math.max(0,s-1)),1000);return()=>clearInterval(id);},[!!game,paused,done]);
 useEffect(()=>{if(game&&seconds===0)setDone(true);},[game,seconds]);
 const q=game?.qs[game.i],n=game?.scores.length||0;
 const reveal=()=>{if(shown||Object.keys(votes).length!==n)return;const hits=Object.values(votes).filter(v=>v===q.correct).length;setGame(g=>({...g,scores:g.scores.map((s,i)=>s+(votes[i]===q.correct?10:0)),common:g.common+(hits>=Math.ceil(n/2)?1:0),log:[...g.log,{...reviewOf(q,null),ok:hits===n,explain:q.explain+' · '+hits+'/'+n+' helyes csoportválasz.'}]}));setShown(true);};
 const next=()=>{if(game.i+1>=game.qs.length){setDone(true);return;}setGame(g=>({...g,i:g.i+1}));setVotes({});setShown(false);};
 const fullscreen=async()=>{setProject(true);try{await document.documentElement.requestFullscreen?.();}catch{/* projektoros tördelés enélkül is működik */}};
 const opt=(m)=>CLASS_MODES.find(x=>x[0]===m)?.[1];
 return <div className={'container page tf-classroom'+(project?' tf-projector':'')}>
 <header className="tf-class-header"><div><p className="tf-kicker">Tanórai játékmód · 40 perc</p><h1>{game?opt(mode):'Tanórai irányítópult'}</h1></div><button type="button" className="tf-secondary" onClick={fullscreen}>⛶ Projektoros nézet</button>{project&&<button className="tf-secondary" onClick={()=>{setProject(false);if(document.fullscreenElement)document.exitFullscreen?.();}}>Normál nézet</button>}</header>
 {!game&&<><section className="tf-class-modes">{CLASS_MODES.map(([k,t,d])=><button className={mode===k?'chosen':''} type="button" key={k} aria-pressed={mode===k} onClick={()=>setMode(k)}><strong>{t}</strong><span>{d}</span></button>)}</section><section className="tf-class-setup"><label>Témakör<select value={topic} onChange={e=>setTopic(e.target.value)}>{Object.entries(TOPICS).filter(([k])=>k!=='chronology').map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>{mode!=='solo'&&<label>Csapatok száma<select value={teams} onChange={e=>setTeams(Number(e.target.value))}>{[2,3,4,5,6].map(n=><option key={n}>{n}</option>)}</select></label>}<p>A helyi, kivetítős módban a tanár rögzíti a szóbeli, papíros vagy kézfeltartásos válaszokat. Nem kell diákadat vagy fiók, nincs több eszköz közötti szinkronizálás.</p><button className="tf-primary" type="button" onClick={start}>▶ Helyi tanórai játék indítása</button></section>
 <section className="tf-live"><h2>Élő, játékkódos vetélkedő</h2><p>A meglévő online kvízrendszer: tanári fiók, PIN-kód, tanulói telefonok, kivetítő és eredmények.</p><div className="tf-actions"><Link className="tf-primary" to="/osztalymod">📱 40 perces óra QR-kódos belépéssel</Link><Link className="tf-secondary" to={isTeacher?'/tanar/kvizek':'/tanar'}>{isTeacher?'Tanári kvízek és indítás':'Tanári belépés'}</Link><Link className="tf-secondary" to="/feladatok">Csatlakozás meglévő PIN-kóddal</Link><Link className="tf-secondary" to="/tatar">Tatárjárás osztályverseny</Link><Link className="tf-secondary" to="/tarsas">Idővándor osztálymód</Link></div><p className="tf-muted">A helyi csapat- és kooperatív mód nem hoz létre hálózati játékkódot; az online mód változatlan.</p></section>
 <section className="tf-lesson-plan"><h2>Javasolt óramenet</h2>{[['0–4','Ráhangolódás'],['4–7','Csapatok, szabályok'],['7–15','Kérdések'],['15–23','Döntések és érvelés'],['23–30','Források és összefüggések'],['30–35','Megoldások'],['35–40','Kilépőkártya, összegzés']].map(([t,d])=><div key={t}><b>{t} perc</b><span>{d}</span></div>)}</section></>}
 {game&&!done&&<><div className="tf-round-top"><span>{game.i+1}/{game.qs.length} feladat</span><Clock seconds={seconds}/><button type="button" className="tf-secondary" onClick={()=>setPaused(x=>!x)}>{paused?'▶ Folytatás':'Ⅱ Szünet'}</button><button type="button" className="tf-secondary" onClick={()=>setDone(true)}>Lezárás</button></div>
 {mode==='coop'?<p className="tf-coop">Közös cél: {game.common}/{game.qs.length} teljesített forduló (legalább a csapatok fele helyesen válaszol)</p>:mode==='team'?<div className="tf-team-scores">{game.scores.map((s,i)=><span key={i}>{i+1}. csapat <b>{s}</b></span>)}</div>:null}
 <section className="tf-question"><p className="tf-kicker">{SKILLS[q.skill]}</p><h2>{q.prompt}</h2><div className="tf-answers tf-display">{q.options.map((o,i)=><div className={shown&&i===q.correct?'correct':''} key={i}><span>{'ABCD'[i]}</span>{o}</div>)}</div>
 {!shown?<div className="tf-votes">{Array.from({length:n},(_,i)=><div className="tf-vote" key={i}><b>{mode==='solo'?'Válasz':i+1+'. csapat'}</b><div>{q.options.map((_,j)=><button type="button" disabled={paused} className={votes[i]===j?'chosen':''} aria-pressed={votes[i]===j} aria-label={(mode==='solo'?'Válasz':i+1+'. csapat')+' '+ 'ABCD'[j]} key={j} onClick={()=>setVotes(v=>({...v,[i]:j}))}>{'ABCD'[j]}</button>)}</div></div>)}<button type="button" className="tf-primary" disabled={paused||Object.keys(votes).length!==n} onClick={reveal}>Megoldás felfedése</button></div>:<div className="tf-feedback ok"><b>Magyarázat</b><p>{q.explain}</p><button type="button" className="tf-primary" onClick={next}>{game.i+1===game.qs.length?'Eredmény':'Következő kérdés'} →</button></div>}</section></>}
 {game&&done&&<ResultPanel award={false} title="Tanórai összegzés" total={game.qs.length} correct={mode==='coop'?game.common:game.log.length} review={game.log} again={()=>{setGame(null);setDone(false);}} note="A közös eredmény nem írja felül az egyes tanulók személyes fejlődését. Beszéljétek meg a válaszokat!" >{mode==='team'&&<div className="tf-team-scores">{game.scores.map((s,i)=><span key={i}>{i+1}. csapat <b>{s} pont</b></span>)}</div>}{mode==='solo'&&<p>{game.scores[0]} pont a rögzített válaszok alapján.</p>}</ResultPanel>}
 </div>;
}
