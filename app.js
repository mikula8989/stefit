'use strict';
const $=s=>document.querySelector(s), KEY='stefit.app.v1', LEGACY_KEY='flow.app.v1';
const dateKey=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const fromKey=k=>new Date(k+'T12:00:00');
const plus=(d,n)=>{let x=new Date(d);x.setDate(x.getDate()+n);return x};
const weekday=d=>(d.getDay()+6)%7;
const monday=d=>plus(d,-weekday(d));
const dayDiff=(a,b)=>Math.round((Date.UTC(a.getFullYear(),a.getMonth(),a.getDate())-Date.UTC(b.getFullYear(),b.getMonth(),b.getDate()))/86400000);
const fmt=(d,opts={weekday:'long',month:'long',day:'numeric'})=>d.toLocaleDateString('lt-LT',opts);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY)||localStorage.getItem(LEGACY_KEY))||{}}catch{return {}}};
let state={start:dateKey(new Date()),records:[],prefs:{sound:true,phase:'ramp',food:true},session:null,restDates:[],foodOffsets:{},scheduleOverrides:{},gymIntent:{},...read()};
state.prefs={sound:true,voice:true,phase:'ramp',food:true,...state.prefs};
state.scheduleOverrides=state.scheduleOverrides&&typeof state.scheduleOverrides==='object'&&!Array.isArray(state.scheduleOverrides)?state.scheduleOverrides:{};
let tab='today', selected=dateKey(new Date()), tick=null,wake=null,audio=null,storageError=false;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state));localStorage.removeItem(LEGACY_KEY);storageError=false}catch{storageError=true;console.warn('Storage unavailable')}};
function phase(d){let w=Math.max(0,Math.floor(dayDiff(d,fromKey(state.start))/7));if(state.prefs.phase==='full')return {goal:200,label:'Pilna programa',w};return {goal:w<2?90:w<4?150:200,label:w<2?'Sugrįžimas':w<4?'Įpročio stiprinimas':'Pilna programa',w}}
const rec=(date,type)=>state.records.filter(r=>r.date===date&&(!type||r.type===type));
const gymDone=(date)=>rec(date,'gym').some(r=>r.complete);
const dayCardio=date=>rec(date,'cardio').reduce((s,r)=>s+(r.minutes||0),0);
const isRest=date=>state.restDates.includes(date);
function weekStats(d){let a=dateKey(monday(d)),b=dateKey(plus(monday(d),6)),rr=state.records.filter(r=>r.date>=a&&r.date<=b);return {cardio:rr.filter(r=>r.type==='cardio').reduce((s,r)=>s+(r.minutes||0),0),gym:new Set(rr.filter(r=>r.type==='gym'&&r.complete).map(r=>r.date)).size,mobility:new Set(rr.filter(r=>r.mobility&&r.mobility>=60).map(r=>r.date)).size,core:new Set(rr.filter(r=>r.core&&r.core>=60).map(r=>r.date)).size}}
const homeFor=d=>({1:'C',2:'D',4:'P',5:'S',6:'R'})[weekday(d)]||'R';
const defaultFor=d=>({0:'A',1:'C',2:'D',3:'B',4:'P',5:'S',6:'R'})[weekday(d)];
// The projected week is simulated chronologically; projected visits never become activity records.
function planFor(d,now=new Date()){
  const k=dateKey(d), today=dateKey(now), start=monday(d), startKey=dateKey(start);
  const completed=rec(k,'gym').find(r=>r.complete);
  if(completed)return completed.plan;
  const loggedHome=rec(k,'home').find(r=>r.complete&&PLANS[r.plan]);
  if(loggedHome)return loggedHome.plan;
  if(isRest(k))return 'R';
  if(PLANS[state.scheduleOverrides?.[k]])return state.scheduleOverrides[k];
  if(k<today||k<state.start)return defaultFor(d);
  const earliest=today>startKey?today:startKey;
  const first=earliest>state.start?earliest:state.start;
  const prior=state.records.filter(r=>r.type==='gym'&&r.complete&&r.date<first).sort((a,b)=>a.date.localeCompare(b.date));
  let last=prior[prior.length-1], count=new Set(prior.filter(r=>r.date>=startKey).map(r=>r.date)).size;
  for(let i=0;i<7;i++){
    const x=plus(start,i),q=dateKey(x);
    if(q<first)continue;
    const actual=rec(q,'gym').find(r=>r.complete);
    let p=homeFor(x);
    if(actual){p=actual.plan;last=actual;count++}
    else if(isRest(q))p='R';
    else if(rec(q,'home').some(r=>r.complete&&PLANS[r.plan]))p=rec(q,'home').find(r=>r.complete&&PLANS[r.plan]).plan;
    else if(i!==6&&count<2&&(count===0||i>=3)&&(!last||dayDiff(x,fromKey(last.date))>=2)){
      p=last?.plan==='A'?'B':'A';last={date:q,plan:p};count++;
    }
    if(q===k)return p;
  }
  return defaultFor(d);
}
// Manual swaps preserve the projected week's exercise programmes, real logs and gym recovery.
const dayNames=['Pirmadienis','Antradienis','Trečiadienis','Ketvirtadienis','Penktadienis','Šeštadienis','Sekmadienis'];
const gymPlan=p=>PLANS[p]?.type==='gym';
const workoutLogged=k=>rec(k).some(r=>(r.type==='gym'||r.type==='home')&&(r.complete||r.blocks?.length||r.mobility||r.core));
const changeable=(k,now=new Date())=>k>=dateKey(now)&&k>=state.start&&dateKey(monday(fromKey(k)))===dateKey(monday(now))&&!workoutLogged(k)&&!isRest(k)&&!(state.session&&state.session.date===k);
const dayPlanLabel=p=>(gymPlan(p)?'GYM':'HOME')+' · '+PLANS[p].title;
function scheduleSnapshot(now=new Date()){
 const start=monday(now);
 return Array.from({length:7},(_,i)=>{const d=plus(start,i),k=dateKey(d);return {k,d,p:planFor(d,now),editable:changeable(k,now)}});
}
function swapCandidate(rows,from,to,now=new Date()){
 const a=rows.find(x=>x.k===from),b=rows.find(x=>x.k===to);
 if(!a?.editable||!b?.editable||from===to||a.p===b.p)return null;
 const movable=rows.filter(x=>x.editable),want=movable.map(x=>x.p),today=dateKey(now);
 const sequence=want.filter(gymPlan).join(',');
 // Any real strength session (even a partial session) reserves recovery time.
 const actualGym=state.records.filter(r=>r.type==='gym'&&(r.complete||r.blocks?.some(x=>x.kind==='strength'))).map(r=>r.date);
 const lockedGym=[...new Set(actualGym)];
 let best=null,bestScore=Infinity;
 function evaluate(candidate){
   if(candidate.filter(gymPlan).join(',')!==sequence)return;
   const projected=movable.filter((_,i)=>gymPlan(candidate[i])).map(x=>x.k);
   const gymDates=[...new Set([...lockedGym,...projected])].sort();
   // Existing historic spacing cannot be changed; prevent introducing new consecutive-day gym sessions.
   for(const k of projected)if(gymDates.some(q=>q!==k&&Math.abs(dayDiff(fromKey(k),fromKey(q)))<2))return;
   const result=Object.fromEntries(movable.map((x,i)=>[x.k,candidate[i]]));
   const changed=movable.filter(x=>result[x.k]!==x.p);
   // Prefer exact swaps. If that would create consecutive gym days, find the smallest additional rearrangement.
   const score=changed.length*100+movable.reduce((n,x,i)=>n+(x.p===candidate[i]?0:Math.min(...movable.map((y,j)=>y.p===candidate[i]?Math.abs(j-i):99))),0);
   if(score<bestScore){bestScore=score;best={result,changed:changed.map(x=>({k:x.k,old:x.p,p:result[x.k]}))}}
 }
 function visit(i,left,out){
  if(i===movable.length){evaluate(out);return}
  const k=movable[i].k,required=k===from?b.p:k===to?a.p:null;
  for(const p of new Set(left)){if(required&&p!==required)continue;const ix=left.indexOf(p);visit(i+1,left.slice(0,ix).concat(left.slice(ix+1)),out.concat(p))}
 }
 visit(0,want,[]);return best;
}
function scheduleOptions(k,now=new Date()){
 const rows=scheduleSnapshot(now),current=rows.find(x=>x.k===k);
 if(!current?.editable)return [];
 return rows.filter(x=>x.editable&&x.k!==k&&x.p!==current.p).map(x=>({target:x,...(swapCandidate(rows,k,x.k,now)||{})})).filter(x=>x.result);
}
function scheduleButton(k,now=new Date()){
 if(!changeable(k,now))return '';
 return '<button class="outline wide change-plan" data-act="changeplan" data-date="'+k+'">⇄ Keisti planą</button>';
}
function changePlanModal(k,now=new Date()){
 const d=fromKey(k),p=planFor(d,now),opts=scheduleOptions(k,now);
 if(!changeable(k,now)){modal('<h2>Plano keisti negalima</h2><p>Praėjusios dienos ir jau užregistruotos treniruotės nekeičiamos.</p>');return}
 const options=opts.map(o=>'<button class="outline swap-option" data-act="previewswap" data-date="'+k+'" data-target="'+o.target.k+'"><b>'+esc(dayNames[weekday(o.target.d)])+' · '+esc(fmt(o.target.d,{month:'numeric',day:'numeric'}))+'</b><small>'+esc(dayPlanLabel(o.target.p))+' · ≈ '+durationLabel(workoutMinutes(o.target.p))+'</small>'+(o.changed.length>2?'<small>Persidėlios ir kitos savaitės dienos</small>':'')+'</button>').join('');
 const custom=scheduleSnapshot(now).some(x=>x.editable&&PLANS[state.scheduleOverrides?.[x.k]]);
 modal('<h2>Keisti planą</h2><p class="sub">'+esc(dayNames[weekday(d)])+' · '+esc(dayPlanLabel(p))+'</p><p>'+ (gymPlan(p)?'Negali į GYM? Pasirink dieną, į kurią perkelsi šią treniruotę. Jos HOME programą atliksi vietoje GYM.':'Pasirink, su kurios dienos treniruote nori sukeisti.')+'</p><div class="swap-options">'+(options||'<p class="sub">Šią savaitę nėra tinkamos laisvos dienos su pakankamu poilsiu tarp GYM treniruočių.</p>')+'</div>'+(custom?'<button class="link wide" data-act="resetschedule">Atkurti automatinį savaitės planą</button>':''));
}
function previewSwap(k,target,now=new Date()){
 const choice=scheduleOptions(k,now).find(x=>x.target.k===target);
 if(!choice){changePlanModal(k,now);return}
 const rows=scheduleSnapshot(now);
 modal('<h2>Atnaujinta savaitė</h2><p class="sub">Pakeitimai įsigalios tik patvirtinus. Atliktos treniruotės ir įrašytas kardio liks nepakeisti.</p><div class="swap-preview">'+rows.map(x=>{const p=choice.result[x.k]||x.p;return '<div class="row '+(p!==x.p?'swap-changed':'')+'"><div><b>'+dayNames[weekday(x.d)]+'</b><small>'+esc(dayPlanLabel(p))+'</small></div><b>'+ (p!==x.p?'⇄':'')+'</b></div>'}).join('')+'</div><button class="wide" data-act="confirmswap" data-date="'+k+'" data-target="'+target+'">Patvirtinti pakeitimą</button><button class="link wide" data-act="changeplan" data-date="'+k+'">Grįžti</button>');
}
function confirmSwap(k,target,now=new Date()){
 const choice=scheduleOptions(k,now).find(x=>x.target.k===target);
 if(!choice)return false;
 state.scheduleOverrides={...state.scheduleOverrides,...choice.result};save();return true;
}
function resetSchedule(now=new Date()){for(const x of scheduleSnapshot(now))if(x.editable)delete state.scheduleOverrides[x.k];save()}

function plannedWalk(d){return [1,2,4].includes(weekday(d))}
function addRecord(r){state.records.push({...r,id:r.id||Math.random().toString(36).slice(2),created:new Date().toISOString()});save()}
function cardioLog(date,source,minutes){let id=`${date}:${source}`;let existing=state.records.find(r=>r.id===id);if(existing){existing.minutes=minutes;save()}else addRecord({id,date,type:'cardio',source,minutes});}
function workoutDone(date,plan){return rec(date).some(r=>r.plan===plan&&r.complete)}
function cardioTarget(d){let p=phase(d),s=weekStats(d),wd=weekday(d);if(wd===5){let missing=Math.max(0,p.goal-s.cardio);return Math.min(p.w<2&&state.prefs.phase!=='full'?30:60,missing)}return 20}
function remainingWalk(d){return 40}
function stepEstimate(e){return e.duration||(e.side?90:45)}
function gymHistory(plan){return state.records.filter(r=>r.type==='gym'&&r.plan===plan&&(plan!=='B'||r.planRevision===2)&&r.complete&&r.timingMode==='manual'&&Number.isFinite(r.totalSeconds)&&r.totalSeconds>0).sort((a,b)=>(b.created||b.date).localeCompare(a.created||a.date)).slice(0,3)}
function gymAverage(plan,name){const rr=gymHistory(plan);const values=rr.map(r=>name?r.blocks?.find(b=>b.name===name||(name==='Assisted Pull-ups'&&b.name==='Assisted Pull-ups / Lat Pulldown'))?.seconds:r.totalSeconds).filter(x=>Number.isFinite(x)&&x>0);return values.length?Math.round(values.reduce((n,x)=>n+x,0)/values.length):null}
function gymEstimate(e){return (e.seconds?e.seconds*(e.side?2:1):45*(e.side?2:1))*e.sets+(e.kind==='strength'?75*(e.sets-1):0)+100}
function workoutMinutes(plan,quick=false){const gym=PLANS[plan].type==='gym';if(gym){const secs=gymAverage(plan)??PLANS[plan].items.reduce((n,e)=>n+gymEstimate(e),0);return Math.max(1,Math.ceil(secs/60))}return Math.max(1,Math.ceil(buildSteps(plan,quick).reduce((n,e)=>n+stepEstimate(e),0)/60))}
function durationLabel(n){return n>=60?Math.floor(n/60)+' val.'+(n%60?' '+n%60+' min.':''):n+' min.'}
function cardioForDay(d,plan,now=new Date()){const k=dateKey(d),wd=weekday(d),gym=PLANS[plan].type==='gym';if(isRest(k))return [];let activities=[];
if(gym)activities.push({name:'Kardio po jėgos',source:'gym-cardio',minutes:plan==='B'?25:20,desc:plan==='B'?'Elipsinis treniruoklis arba bėgtakis · vidutinis intensyvumas.':'Dviratis, elipsinis, bėgtakis arba kitas treniruoklis.'});
if(plannedWalk(d))activities.push({name:'Pėsčiomis į darbą',source:'walk',minutes:40,desc:'Spartus ėjimas · 35–40 min.'});
if(wd===5){const loggedWeekend=rec(k,'cardio').find(r=>r.source===(gym?'gym-cardio':'weekend'));const target=loggedWeekend?.minutes??(k===dateKey(now)?cardioTarget(d):k<dateKey(now)?45:weekStats(d).cardio>=phase(d).goal?0:45);
if(gym){activities[0].minutes=Math.max(plan==='B'?25:20,target);activities[0].desc='Savaitgalio kardio po jėgos.'}else activities.push({name:'Savaitgalio kardio',source:'weekend',minutes:target,desc:'Plaukimas, bėgimas, dviratis arba spartus ėjimas.'})}
return activities.map(x=>({...x,logged:rec(k,'cardio').find(r=>r.source===x.source)}))}
function dayEstimate(d,now=new Date()){const plan=planFor(d,now),cardio=cardioForDay(d,plan,now),rest=isRest(dateKey(d));const full=rest?0:workoutMinutes(plan),quick=rest||!QUICK[plan]?null:workoutMinutes(plan,true);const extra=cardio.reduce((n,x)=>n+x.minutes,0);return {plan,cardio,full,quick,extra,total:full+extra,rest}}
function durationLine(p){return '≈ '+durationLabel(p.full)+(p.quick!==null?' · trumpa ≈ '+durationLabel(p.quick):'')}
function dayActivitiesHTML(p){return p.cardio.map(x=>`<div class="exercise planned-activity"><div><b>${esc(x.name)}</b><small>${esc(x.desc)}</small></div><span>${x.logged?'✓ '+x.logged.minutes+' min.':x.minutes?x.minutes+' min.':'Pasirinktinai'}</span></div>`).join('')}

function header(){return `<header><div class="logo">stefit.</div><button class="icon" aria-label="Nustatymai" data-act="settings">⚙</button></header>`}
function bar(label,v,target,unit=''){return `<div class="row"><b>${label}</b><small>${v} / ${target} ${unit}</small></div><div class="bar"><i style="width:${Math.min(100,v/target*100)}%"></i></div>`}
function render(){clearInterval(tick);tick=null;if(state.session){renderSession();return}document.body.classList.remove('playing');$('#nav').classList.remove('hidden');document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x.dataset.tab===tab));$('#app').innerHTML=header()+(tab==='today'?todayHTML():tab==='week'?weekHTML():foodHTML())+(storageError?'<p class="notice">Nepavyko išsaugoti duomenų. Patikrink naršyklės saugyklą.</p>':'');}
function exerciseMedia(name){const x=EXERCISE_MEDIA[name];if(!x)return '';const frames=x.images.map((u,i)=>'<figure><img src="'+esc(u)+'" alt="'+esc(name)+(x.labels?.[i]?' – '+esc(x.labels[i]):x.images.length>1?' – '+(i+1):'')+'" width="480" height="360" decoding="async" referrerpolicy="no-referrer" data-fallback="'+esc(JSON.stringify(i===0?x.fallback||[]:[]))+'"><div class="picture-unavailable" hidden><a href="'+esc(x.ref)+'" target="_blank" rel="noopener noreferrer">Atidaryti pratimo pavyzdį</a></div>'+(x.labels?.[i]?'<figcaption>'+esc(x.labels[i])+'</figcaption>':'')+'</figure>').join('');return '<div class="exercise-media photo-media'+(x.images.length>1?' two-frames':'')+(x.labels?' phase-media':'')+(x.images.length===3?' three-frames':'')+'">'+frames+'</div>'}
function exerciseSource(name){const x=EXERCISE_MEDIA[name];if(!x)return '';const refs=x.refs||[x.ref];return '<p class="media-source">'+esc(x.source==='RepDB'?'Exercise data by RepDB (repdb.co)':x.source)+' · '+refs.map((u,i)=>'<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">Šaltinis '+(i+1)+'</a>').join(' · ')+(x.extra?' · <a href="'+esc(x.extra)+'" target="_blank" rel="noopener noreferrer">Abi judesio fazės</a>':'')+(x.note?'<br>'+esc(x.note):'')+'</p>'}
document.addEventListener('error',e=>{const img=e.target;if(img?.tagName!=='IMG'||!img.closest('.photo-media'))return;let fallback=[];try{fallback=JSON.parse(img.dataset.fallback||'[]')}catch{}if(fallback.length){img.src=fallback.shift();img.dataset.fallback=JSON.stringify(fallback);return}img.hidden=true;const link=img.parentElement.querySelector('.picture-unavailable');if(link)link.hidden=false},true);

function exerciseList(p,expanded=false){const key=Object.keys(PLANS).find(k=>PLANS[k]===p);const work=buildSteps(key).filter(x=>!x.rest);const rows=p.items.map((original,i)=>{const blocks=work.filter(x=>x.i===i),gym=p.type==='gym',e={...original,sets:gym?original.sets:blocks.length};const sec=gym?(gymAverage(key,e.name)??gymEstimate(e)):blocks.reduce((n,x)=>n+stepEstimate(x),0);return `<button class="exercise exercise-link" data-act="exerciseinfo" data-plan="${key}" data-index="${i}"><b>${esc(e.name)}</b><span>${e.sets} × ${esc(e.reps)}${e.side?' / pusei':''}<small>≈ ${sec<60?sec+' s':durationLabel(Math.ceil(sec/60))} ›</small></span></button>`}).join('');return expanded?`<div class="week-exercises">${rows}</div>`:`<details><summary>Visi pratimai (${p.items.length}) · ≈ ${durationLabel(workoutMinutes(key))}</summary>${rows}</details>`}
function showExercise(plan,index){if(plan==='M'&&!PLANS.M.items.length)prepareMorning(dateKey(new Date()));const original=PLANS[plan]?.items[index];if(!original)return;const gym=gymPlan(plan),blocks=buildSteps(plan).filter(x=>!x.rest&&x.i===index),e={...original,sets:gym?original.sets:blocks.length};const seconds=gym?(gymAverage(plan,e.name)??gymEstimate(e)):blocks.reduce((n,x)=>n+stepEstimate(x),0);modal(`<h2>${esc(e.name)}</h2><p>${e.sets} × ${esc(e.reps)}${e.side?' / pusei':''} · ≈ ${durationLabel(Math.ceil(seconds/60))}</p>${exerciseMedia(e.name)}<p>${esc(e.cue)}</p>${e.name==='Push-ups'?'<h3>Lengvesnė versija: nuo kelių</h3>'+exerciseMedia('Knee Push-ups'):''}${exerciseSource(e.name)}${GYM_ALTERNATIVES[plan]?.[e.name]?'<div class="gym-preview-alts"><h3>Alternatyvos</h3>'+GYM_ALTERNATIVES[plan][e.name].map(x=>'<div class="exercise"><b>'+esc(x.name)+'</b><span>'+x.sets+' × '+esc(x.reps)+(x.side?' / pusei':'')+'</span></div>').join('')+'</div>':''}`)}

// V33: morning routine is independent of gym A/B. Coverage is inferred from completed blocks, not scheduled workouts.
const STRENGTH_GROUPS={quads:'Šlaunų priekis',posterior:'Sėdmenys ir užpakalinės šlaunys',chest:'Krūtinė ir tricepsai',back:'Nugara ir bicepsai',shoulders:'Pečiai',core:'Core ir stabilumas'};
const MOBILITY_GROUPS={ankle:'Čiurnos',hip:'Klubai',ham:'Užpakalinė grandinė',thoracic:'Krūtininė stuburo dalis',shoulder:'Pečiai ir krūtinė'};
const TARGETS={quads:4,posterior:4,chest:4,back:4,shoulders:4,core:4,ankle:3,hip:3,ham:3,thoracic:3,shoulder:3};
const GROUP_MAP={};
function tag(names,groups){for(const name of names.split('|'))GROUP_MAP[name]=groups}
tag('Leg Press|Hack Squat|Goblet Squat|Bodyweight Squats|Step-ups|Dumbbell Step-ups|Dumbbell Reverse Lunges|Dynamic Reverse Lunges|Supported Split Squat',{quads:1,posterior:.5});
tag('Dumbbell Romanian Deadlift|Barbell / Dumbbell Romanian Deadlift|Cable Pull-through|Supported Single-Leg RDL|Glute Bridge|45° Back Extensions|Back Extensions',{posterior:1});
tag('Seated Leg Curl|Lying Leg Curl|Swiss Ball Leg Curl|Hip Abduction',{posterior:1});
tag('Machine Chest Press|Smith Machine Bench Press|Dumbbell Bench Press|Push-ups|Knee Push-ups|Wall Push-ups',{chest:1,shoulders:.5});
tag('Assisted Pull-ups|Assisted Pull-ups / Lat Pulldown|Lat Pulldown|Single-Arm Cable Pulldown|Seated Cable Row|Chest-Supported Dumbbell Row|Single-Arm Dumbbell Row|Dumbbell Bent-over Row',{back:1});
tag('Machine Shoulder Press|Seated Dumbbell Shoulder Press|Standing Dumbbell Shoulder Press|Reverse Pec Deck',{shoulders:1});
tag('Rotary Torso Machine|Cable Torso Rotation|Dumbbell Woodchop|Captain’s Chair Knee Raises|Lying Knee Raises|Reverse Crunch|Dead Bug|Bird Dog|Side Plank|Bear Plank Shoulder Taps|Supported Hip Airplane|Pilates Swimming|Single Leg Balance & Reach|Pallof Press|Plank Dumbbell Drag',{core:1});
tag('Knee-to-Wall Ankle Mobilization|Standing Calf Stretch',{ankle:1});
tag('90/90 Hip Switches|Quadruped Hip CARs|Half-Kneeling Hip Flexor Stretch|Butterfly Stretch|Supported Cossack Squats|Adductor Rockbacks|Pigeon Stretch|Supine Figure Four Stretch|Happy Baby Pose|Supine Windshield Wipers|Standing Quad Stretch',{hip:1});
tag('Hamstring Sweeps|Active Hamstring Stretch|Supine Hamstring Stretch|Standing Elevated Hamstring Stretch|Seated Single Leg Hamstring Stretch|Half Split Stretch',{ham:1});
tag('Prone Thoracic Extension|Open Book Rotations|Thread the Needle|Cat-Cow|Sphinx Pose|Child’s Pose with Side Reach|Standing Side Bend Stretch',{thoracic:1});
tag('Doorway Chest Stretch|Wall Slides|Shoulder CARs|Puppy Pose|Arm Circles',{shoulder:1});
tag('Downward Dog|Downward Dog to Upward Dog Flow',{ham:1,shoulder:.5});
tag('Downward Dog to Warrior II|World’s Greatest Stretch',{hip:1,ham:.5,thoracic:.5});
tag('Standing Leg Swings',{hip:.5,ham:.5});
tag('Bodyweight Good Mornings',{ham:.5});
const groupsFor=b=>GROUP_MAP[b.name]||GROUP_MAP[b.plannedName]||{};
function recordedBlocks(r){
 if(Array.isArray(r.blocks)&&r.blocks.length)return r.blocks.map(b=>({...b,units:r.type==='gym'?Math.max(1,Number(b.sets)||PLANS[r.plan]?.items.find(e=>e.name===b.plannedName||e.name===b.name)?.sets||1):1}));
 // Older self-reported whole gym sessions lack exercise-level data; only count the planned strength work.
 if(r.complete&&r.type==='gym'&&!Array.isArray(r.blocks)){
  const items=r.plan==='B'&&r.planRevision===1?GYM_B_LEGACY_ITEMS:PLANS[r.plan]?.items||[];
  return items.filter(e=>e.kind==='strength').map(e=>({...e,units:e.sets,estimated:true}));
 }
 return [];
}
function activityHistory(k){
 const first=dateKey(plus(fromKey(k),-6)),records=state.records.filter(r=>r.date>=first&&r.date<=k&&(r.type==='home'||r.type==='gym'));
 const counts=Object.fromEntries(Object.keys(TARGETS).map(g=>[g,0])),last={},names={},heavyDates=new Set(),mobDays=new Set(),coreDays=new Set();
 for(const r of records){
  for(const b of recordedBlocks(r)){
   if(!b.name)continue;
   if(!names[b.name]||r.date>names[b.name])names[b.name]=r.date;
   if(b.kind==='strength')heavyDates.add(r.date);
   const tags=groupsFor(b);
   for(const [g,w] of Object.entries(tags)){
    const strength=Object.hasOwn(STRENGTH_GROUPS,g);
    if(strength&&b.kind!=='strength'&&b.kind!=='core')continue;
    if(!strength&&b.kind!=='mobility'&&b.kind!=='warmup')continue;
    counts[g]+=w*(b.units||1);
    if(!last[g]||r.date>last[g])last[g]=r.date;
    if(g==='core')coreDays.add(r.date);if(!strength)mobDays.add(r.date);
   }
  }
 }
 return {counts,last,names,heavyDates,mobDays,coreDays};
}
function actualGym(r){return r.type==='gym'&&['A','B'].includes(r.plan)&&(r.complete||recordedBlocks(r).some(b=>b.kind==='strength'))}
function gymForDay(k){
 const today=rec(k,'gym').filter(actualGym).at(-1);
 const earlier=state.records.filter(r=>r.date<k&&actualGym(r)).sort((a,b)=>a.date.localeCompare(b.date)||(a.created||'').localeCompare(b.created||''));
 const last=earlier.at(-1),plan=today?.plan||(last?.plan==='A'?'B':'A');
 const start=dateKey(monday(fromKey(k))),visits=new Set(earlier.filter(r=>r.date>=start).map(r=>r.date)).size;
 const history=activityHistory(k),y=dateKey(plus(fromKey(k),-1));
 const recovery=history.heavyDates.has(y)||history.heavyDates.has(k)||isRest(k);
 const due=!today&&!recovery&&visits<2;
 return {plan,today,last,visits,recovery,due};
}
function morningPool(){
 const find=(name)=>[...PLANS.H.items,...PLANS.C.items,...PLANS.D.items,...PLANS.P.items,...PLANS.S.items].find(e=>e.name===name);
 const names=['Goblet Squat','Dumbbell Reverse Lunges','Push-ups','Dumbbell Bent-over Row','Glute Bridge','Bird Dog','Side Plank','Hamstring Sweeps','Downward Dog to Warrior II','Knee-to-Wall Ankle Mobilization','Quadruped Hip CARs','Prone Thoracic Extension','Half-Kneeling Hip Flexor Stretch','Butterfly Stretch','Doorway Chest Stretch','Child’s Pose with Side Reach','Downward Dog','Standing Calf Stretch','Standing Quad Stretch','Pigeon Stretch','Half Split Stretch','Open Book Rotations','Thread the Needle','Adductor Rockbacks','Shoulder CARs','Wall Slides','Dead Bug','Reverse Crunch','Bear Plank Shoulder Taps'];
 return names.map(find).filter(Boolean).concat([
 E('Dumbbell Romanian Deadlift',2,'10–12',50,false,'strength','Minkšti keliai, dubuo atgal, nugara neutrali, hanteliai arti kojų.'),
 E('Standing Dumbbell Shoulder Press',2,'10–12',45,false,'strength','Hanteliai pečių aukštyje, spausk aukštyn nesiriečiant per juosmenį.')
 ]).filter(e=>EXERCISE_MEDIA[e.name]?.images?.length);
}
function morningSteps(items){
 const mobility=items.filter(e=>e.kind==='mobility'),work=items.filter(e=>e.kind!=='mobility');
 const out=[];
 const add=(e,set)=>{const block=workBlock(e,set,e.sets);out.push(transitionFor(block),block)};
 const prep=mobility.slice(0,2),end=mobility.slice(2);
 prep.forEach(e=>add(e,1));
 for(let set=1;set<=2;set++)for(const e of work)if(e.sets>=set)add(e,set);
 end.forEach(e=>add(e,1));
 // Repeat only the selected mobility exercises; no hidden extra sets.
 mobility.filter(e=>e.sets>1).forEach(e=>add(e,2));
 return out;
}
const itemCost=e=>e.sets*(e.seconds*(e.side?2:1)+10);
// Intent is local to the date. It does not create an activity record.
function gymIntentFor(k){const x=state.gymIntent?.[k];return ['yes','no','maybe'].includes(x)?x:null}
function setGymIntent(k,value){
 if(k!==dateKey(new Date())||!['yes','no','maybe'].includes(value)||state.session)return false;
 state.gymIntent={...(state.gymIntent||{}),[k]:value};save();return true;
}
// Same exercise and close movement variants. Mobility is not treated as a strength set.
const MOVEMENT_FAMILIES=[
 ['Bodyweight Squats','Goblet Squat','Leg Press','Hack Squat'],
 ['Dynamic Reverse Lunges','Dumbbell Reverse Lunges','Supported Split Squat','Step-ups','Dumbbell Step-ups'],
 ['Dumbbell Romanian Deadlift','Barbell / Dumbbell Romanian Deadlift','Supported Single-Leg RDL','Bodyweight Good Mornings','Cable Pull-through','45° Back Extensions','Back Extensions'],
 ['Push-ups','Knee Push-ups','Wall Push-ups','Machine Chest Press','Smith Machine Bench Press','Dumbbell Bench Press'],
 ['Seated Cable Row','Chest-Supported Dumbbell Row','Single-Arm Dumbbell Row','Dumbbell Bent-over Row'],
 ['Assisted Pull-ups','Assisted Pull-ups / Lat Pulldown','Lat Pulldown','Single-Arm Cable Pulldown'],
 ['Standing Dumbbell Shoulder Press','Seated Dumbbell Shoulder Press','Machine Shoulder Press'],
 ['Arm Circles','Shoulder CARs'],
 ['Downward Dog','Downward Dog to Warrior II','Downward Dog to Upward Dog Flow'],
 ['Hamstring Sweeps','Active Hamstring Stretch','Supine Hamstring Stretch','Standing Elevated Hamstring Stretch','Seated Single Leg Hamstring Stretch','Half Split Stretch'],
 ['Rotary Torso Machine','Cable Torso Rotation','Dumbbell Woodchop'],
 ['Captain’s Chair Knee Raises','Lying Knee Raises','Reverse Crunch']
];
function movementFamily(n){const f=MOVEMENT_FAMILIES.find(x=>x.includes(n));return f?f[0]:n}
function gymBlocksForMorning(k){
 const y=dateKey(plus(fromKey(k),-1)),intent=gymIntentFor(k),actual=state.records.filter(r=>r.type==='gym'&&(r.date===k||r.date===y));
 const todayGym=actual.some(r=>r.date===k&&actualGym(r)),yGym=actual.some(r=>r.date===y&&actualGym(r));
 const planned=!todayGym&&intent!=='no';
 const plannedBlocks=planned?PLANS[gymForDay(k).plan].items:[];
 const doneBlocks=actual.flatMap(recordedBlocks);
 const forbidden=new Set([...plannedBlocks,...doneBlocks].flatMap(b=>[b.name,b.plannedName].filter(Boolean).map(movementFamily)));
 return {intent,planned,todayGym,yGym,forbidden};
}
function morningGymConflict(k,plan){
 const gymItems=PLANS[plan]?.items||[],families=new Set(gymItems.map(e=>movementFamily(e.name)));
 const groups=new Set(gymItems.filter(e=>e.kind==='strength'||e.kind==='core').flatMap(e=>Object.keys(groupsFor(e)).filter(g=>Object.hasOwn(STRENGTH_GROUPS,g))));
 return [...new Set(rec(k,'home').flatMap(recordedBlocks).filter(b=>(b.kind==='strength'||b.kind==='core')&&(families.has(movementFamily(b.name))||Object.keys(groupsFor(b)).some(g=>groups.has(g)))).map(b=>b.name))];
}
function gymStartRequest(plan){
 const k=dateKey(new Date()),conflicts=morningGymConflict(k,plan);
 if(!conflicts.length){startSession(plan,false);return}
 modal('<h2>Šįryt jau buvo jėgos treniruotė</h2><p>Šiandienos GYM dubliuotų dalį ryte dirbusių raumenų: '+esc(conflicts.join(', '))+'. Rekomenduojama perkelti GYM į kitą dieną. Jei vis tiek sportuosi šiandien, sumažink krūvį ir neversk pavargusių raumenų dirbti per jėgą.</p><button class="wide" data-act="close">Atidėti GYM</button><button class="outline wide" data-act="gym-start-confirm" data-plan="'+esc(plan)+'">Vis tiek pradėti GYM</button>');
}
function chooseMorning(k){
 const hist=activityHistory(k),y=dateKey(plus(fromKey(k),-1));
 const context=gymBlocksForMorning(k);
 const recovering=hist.heavyDates.has(y)||hist.heavyDates.has(k)||context.yGym||context.todayGym||isRest(k);
 const mobilityOnly=context.planned||context.todayGym||context.yGym;
 const previousHome=rec(y,'home').flatMap(recordedBlocks);
 const recentHome=new Set(previousHome.map(b=>movementFamily(b.name)));
 const pool=morningPool().filter(e=>!context.forbidden.has(movementFamily(e.name))),counts={...hist.counts},picked=[],used=new Set();
 const todayFamilies=new Set(rec(k,'home').flatMap(recordedBlocks).map(b=>movementFamily(b.name)));
 const skippedPriority={};const first=dateKey(plus(fromKey(k),-6));
 for(const r of state.records.filter(r=>r.date>=first&&r.date<=k))for(const b of r.skipped||[])for(const [g,w] of Object.entries(groupsFor(b)))if(!hist.last[g]||hist.last[g]<=r.date)skippedPriority[g]=Math.max(skippedPriority[g]||0,w);
 let total=0;
 const gap=g=>hist.last[g]?Math.min(7,Math.max(0,dayDiff(fromKey(k),fromKey(hist.last[g])))):7;
 function score(e){
  const tags=groupsFor(e),values=Object.entries(tags).filter(([g])=>e.kind==='mobility'?Object.hasOwn(MOBILITY_GROUPS,g):Object.hasOwn(STRENGTH_GROUPS,g));
  const recent=hist.names[e.name]?Math.max(0,dayDiff(fromKey(k),fromKey(hist.names[e.name]))):7;
  const priority=([g,w])=>w*(9*Math.max(0,1-counts[g]/TARGETS[g])+gap(g)*.5+(skippedPriority[g]||0)*2);
  const primary=values.filter(([,w])=>w===1),secondary=values.filter(([,w])=>w!==1);
  // Highest unmet primary group first, rather than automatically favoring exercises with many tags.
  return Math.max(0,...primary.map(priority))+.22*secondary.reduce((n,x)=>n+priority(x),0)+Math.min(recent,7)*.17-(recent===0?8:recent===1?2:0);
 }
 function pick(kind,sets=1,exclude=[],allowYesterday=false){
  const options=pool.filter(e=>e.kind===kind&&!todayFamilies.has(movementFamily(e.name))&&(allowYesterday||!recentHome.has(movementFamily(e.name)))&&!used.has(e.name)&&!(e.name==='Downward Dog'&&used.has('Downward Dog to Warrior II'))&&!(e.name==='Downward Dog to Warrior II'&&used.has('Downward Dog'))&&!exclude.some(g=>groupsFor(e)[g]===1)).map(e=>({...e,sets:kind==='mobility'?1:sets})).filter(e=>total+itemCost(e)<=1170);
  options.sort((a,b)=>score(b)-score(a)||a.name.localeCompare(b.name));const e=options[0];
  if(!e)return null;used.add(e.name);picked.push(e);total+=itemCost(e);
  for(const [g,w] of Object.entries(groupsFor(e)))counts[g]+=w*e.sets;
  return e;
 }
 pick('mobility');pick('mobility');
 const active=[];
 if(!recovering&&!mobilityOnly){
  const missing=Object.keys(STRENGTH_GROUPS).filter(g=>g!=='core'&&hist.counts[g]<TARGETS[g]).length;
  const strengthCount=missing>=3?4:3;
  for(let i=0;i<strengthCount;i++){const e=pick('strength',2,active);if(e)active.push(...Object.entries(groupsFor(e)).filter(([,w])=>w===1).map(([g])=>g))}
  pick('core',2);
 }else{
  // Recovery mornings stay light. Core is included only when it was not just trained.
  if(!mobilityOnly&&hist.last.core!==y&&hist.last.core!==k)pick('core',1);
 }
 while(total<900){if(!pick('mobility'))break}
 // Prefer a different exercise than yesterday at home. If necessary, reuse light
 // mobility only, never a movement excluded by the current/previous GYM.
 while(total<900){if(!pick('mobility',1,[],true))break}
 if(total<1000)pick('mobility');
 const items=picked.map((e,i)=>({...e,i}));
 const priorities=Object.keys(STRENGTH_GROUPS).sort((a,b)=>(hist.counts[a]/TARGETS[a]-(skippedPriority[a]||0)*.15)-(hist.counts[b]/TARGETS[b]-(skippedPriority[b]||0)*.15)||gap(b)-gap(a));
 return {title:'HOME ROUTINE',type:'home',time:'15–20 min.',items,recovering,mobilityOnly,intent:context.intent,priorities:priorities.slice(0,2),seconds:morningSteps(items).reduce((n,e)=>n+e.duration,0)};
}
function morningForDay(k){
 const done=rec(k,'home').filter(r=>r.complete).at(-1);
 if(done?.plan==='M'&&Array.isArray(done.plannedItems)&&done.plannedItems.length){return {title:'HOME ROUTINE',type:'home',items:done.plannedItems,recovering:!!done.recovering,priorities:[],completed:true}}
 if(done&&PLANS[done.plan]&&done.plan!=='M')return {...PLANS[done.plan],title:'HOME ROUTINE',completed:true,priorities:[]};
 return {...chooseMorning(k),completed:!!done};
}
function prepareMorning(k){PLANS.M=morningForDay(k);return PLANS.M}
function adaptiveCardio(d,now=new Date()){
 const k=dateKey(d),wd=weekday(d),activities=[];
 if(isRest(k))return [];
 const logged=rec(k,'cardio');
 const gym=rec(k,'gym').find(actualGym);
 if(plannedWalk(d))activities.push({name:'Pėsčiomis į darbą',source:'walk',minutes:40,desc:'Spartus ėjimas · 35–40 min.'});
 if(gym||logged.some(r=>r.source==='gym-cardio'))activities.push({name:'Kardio po jėgos',source:'gym-cardio',minutes:gym?.plan==='B'?25:20,desc:'Vidutinis intensyvumas.'});
 if(wd===5&&(!gym||logged.some(r=>r.source==='weekend')))activities.push({name:'Savaitgalio kardio',source:'weekend',minutes:cardioTarget(d),desc:'Plaukimas, dviratis, bėgimas arba spartus ėjimas.'});
 return activities.map(x=>({...x,logged:logged.find(r=>r.source===x.source)}));
}
function morningCard(k,now=new Date()){
 const p=prepareMorning(k),done=p.completed,today=k===dateKey(now),rest=isRest(k),ctx=gymBlocksForMorning(k),canStart=today&&!done&&!rest&&(ctx.intent!==null||ctx.todayGym)&&p.items.length;
 const intentLabel={yes:'Taip',no:'Ne',maybe:'Dar nežinau'};
 const question=today&&!done&&!rest&&!ctx.todayGym?'<div class="gym-intent"><b>Ar šiandien eisi į GYM?</b><div class="intent-options">'+['yes','no','maybe'].map(x=>'<button class="'+(ctx.intent===x?'selected':'outline')+'" data-act="gym-intent" data-date="'+k+'" data-value="'+x+'" aria-pressed="'+(ctx.intent===x)+'">'+intentLabel[x]+'</button>').join('')+'</div><small>'+(!ctx.intent?'Pasirink prieš pradėdama. Iki tol rodoma lengva mobilumo rutina.':ctx.intent==='no'?'Jėga ir mobilumas pagal tavo savaitės balansą.':'Rytui – mobilumas, jėgą paliekame sporto salei.')+'</small></div>':'';
 const why=ctx.todayGym||ctx.yGym?'Po GYM · mobilumas, be jau atliktų salės pratimų.':p.mobilityOnly?'Mobilumas · be vakare suplanuotos jėgos treniruotės dubliavimo.':p.recovering?'Po jėgos dienos · mobilumas ir lengvas stabilumas.':p.priorities.length?'Prioritetas pagal paskutines 7 dienas: '+p.priorities.map(g=>STRENGTH_GROUPS[g]).join(' · ')+'.':'';
 return '<div class="card hero adaptive-home"><p class="eyebrow">RYTINĖ TRENIRUOTĖ</p><h2>HOME ROUTINE</h2>'+(done?'<p class="doneText">✓ Rytinė treniruotė išsaugota.</p>':rest?'<p class="sub">Poilsio diena.</p><button class="outline wide" data-act="rest">Grąžinti rutiną</button>':question+'<p class="sub">'+esc(why)+'</p>'+(canStart?'<button class="wide" data-act="start" data-plan="M">▶ Pradėti · ≈ '+durationLabel(workoutMinutes('M'))+'</button>':'')+(!p.items.length?'<p class="sub">Šiandien pakanka jau atlikto krūvio.</p>':''))+(rest&&!done||!p.items.length?'':exerciseList(p))+'</div>';
}
function gymCard(k,now=new Date()){
 const g=gymForDay(k),p=PLANS[g.plan],today=k===dateKey(now);
 const status=g.today?(g.today.complete?'✓ Treniruotė atlikta.':'✓ Dalinė treniruotė išsaugota.'):g.due?'Rekomenduojama šiandien.':'Pasirinktinai · '+(g.recovery?'po jėgos treniruotės verčiau pailsėk.':'savaitės GYM tikslas pasiektas.');
 return '<div class="card hero adaptive-gym"><p class="eyebrow">SPORTO SALĖ</p><h2>GYM · '+esc(p.title.replace(/^Gym B – /,'B · '))+'</h2><p class="sub">'+esc(status)+'</p>'+(!g.today&&today&&!isRest(k)?'<button class="wide" data-act="start" data-plan="'+g.plan+'">▶ Pradėti · ≈ '+durationLabel(workoutMinutes(g.plan))+'</button><button class="link wide" data-act="gymdone" data-plan="'+g.plan+'">Jau atlikau savarankiškai</button>':'')+(g.today?.timingMode==='manual'?'<button class="link wide" data-act="gymtiming" data-id="'+esc(g.today.id)+'">'+gymClock(g.today.totalSeconds)+' · Pratimų laikai ›</button>':'')+exerciseList(p)+'<p class="sub gym-sequence">'+(g.last?'Paskutinė GYM: '+g.last.plan+' · '+esc(fmt(fromKey(g.last.date),{month:'short',day:'numeric'})):'A/B seka pradedama nuo A.')+'</p></div>';
}
function coverageHTML(k){
 const hist=activityHistory(k);
 return '<div class="card week-balance"><h3>Raumenų balansas · paskutinės 7 dienos</h3><p class="sub">Apytikslės atliktų darbinių serijų ir mobilumo blokų apimtys. Papildomos serijos neskiriamos per poilsio dieną.</p>'+Object.entries(STRENGTH_GROUPS).map(([g,label])=>bar(label,Math.round(hist.counts[g]*10)/10,TARGETS[g])).join('')+'<h3 style="margin-top:20px">Mobilumo zonos</h3>'+Object.entries(MOBILITY_GROUPS).map(([g,label])=>bar(label,Math.round(hist.counts[g]*10)/10,TARGETS[g])).join('')+'</div>';
}

function todayHTML(){
 const now=new Date(),k=dateKey(now),yesterday=dateKey(plus(now,-1));
 const pending=plannedWalk(fromKey(yesterday))&&!rec(yesterday,'cardio').some(r=>r.source==='walk')&&!state.records.some(r=>r.id===yesterday+':walk-skip')&&yesterday>=state.start;
 return `<p class="eyebrow today-date">${fmt(now)}</p>${morningCard(k,now)}${gymCard(k,now)}${pending?`<div class="card"><b>Ar vakar ėjai į darbą pėsčiomis?</b><div class="row"><button class="secondary" data-act="quickcardio" data-source="walk" data-min="40" data-date="${yesterday}">Taip, 40 min.</button><button class="link" data-act="walk" data-date="${yesterday}">Kita trukmė</button><button class="link" data-act="walkskip" data-date="${yesterday}">Ne</button></div></div>`:''}${adaptiveCardio(now,now).map(x=>cardioCard(x.name,x.logged,x.minutes,x.source,k,x.desc)).join('')}`;
}

function cardioCard(title,logged,target,source,date,desc){return `<div class="card"><p class="eyebrow">JUDĖJIMAS</p><div class="row"><h3>${title}</h3><span class="pill">${logged?'✓ '+logged.minutes+' min.':target?target+' min.':'Pasirinktinai'}</span></div><p class="sub">${desc}</p>${!target&&!logged?'<p class="doneText">Kardio tikslas pasiektas.</p>':''}<div class="row"><button class="${logged?'outline':'secondary'}" data-act="${!logged&&target?'quickcardio':'cardio'}" data-source="${source}" data-date="${date}" data-min="${logged?.minutes||target||20}">${logged?'Keisti įrašą':target?'✓ Atlikau '+target+' min.':'Registruoti veiklą'}</button>${!logged&&source!=='walk'?`<button class="link" data-act="cardiotimer" data-source="${source}" data-min="${target||20}">▶ Laikmatis</button>`:!logged&&target?`<button class="link" data-act="cardio" data-source="${source}" data-date="${date}" data-min="${target}">Kita trukmė</button>`:''}</div></div>`}
function weekHTML(){
 const now=new Date(),base=monday(now),today=dateKey(now),weekStart=dateKey(base),weekEnd=dateKey(plus(base,6));
 if(selected<weekStart||selected>weekEnd)selected=today;
 const k=selected,d=fromKey(k),past=k<=today,items=rec(k).filter(r=>r.type==='gym'||r.type==='home'||r.type==='cardio'),stats=weekStats(now),goal=phase(now).goal;
 const names=['Pirmadienis','Antradienis','Trečiadienis','Ketvirtadienis','Penktadienis','Šeštadienis','Sekmadienis'];
 const days=Array.from({length:7},(_,i)=>{const x=plus(base,i),q=dateKey(x);return {q,done:rec(q).some(r=>r.complete||r.type==='cardio'&&r.minutes>0),label:q>today?'—':rec(q,'home').some(r=>r.complete)?'HOME':rec(q,'gym').some(actualGym)?'GYM':q===today?'Šiandien':'—'}});
 const entries=items.map(r=>`<div class="exercise log-row"><div><b>${r.type==='cardio'?esc(({walk:'Ėjimas į darbą','gym-cardio':'Kardio po jėgos',weekend:'Savaitgalio kardio',other:'Kita kardio veikla'})[r.source]||r.source)+' · '+r.minutes+' min.':esc(r.plan==='M'?'HOME ROUTINE':PLANS[r.plan]?.title||'Treniruotė')+(r.complete?' ✓':' · dalinė')+(r.timingMode==='manual'?' · '+gymClock(r.totalSeconds):'')}</b>${r.timingMode==='manual'?'<button class="link" data-act="gymtiming" data-id="'+esc(r.id)+'">Pratimų laikai ›</button>':''}</div><button class="link" data-act="delete" data-id="${esc(r.id)}" aria-label="Pašalinti įrašą">×</button></div>`).join('');
 return `<div class="card week-balance"><h3>Šios savaitės balansas</h3>${bar('GYM',stats.gym,2)}${bar('Kardio',stats.cardio,goal,'min.')}${bar('Mobilumas',stats.mobility,5,'d.')}${bar('Core ir stabilumas',activityHistory(today).coreDays.size,3,'d. per 7 d.')}</div><div class="daygrid week-tabs" role="group" aria-label="Savaitės dienos">${days.map(({q,done,label},i)=>`<button aria-label="${names[i]}" aria-pressed="${q===k}" class="${q===k?'current ':''}${done?'done':''}" data-act="selectday" data-date="${q}"><b>${['Pr','An','Tr','Kt','Pn','Št','Sk'][i]}</b><small>${label}</small></button>`).join('')}</div><div class="week-day-title"><h2>${names[weekday(d)]}</h2></div>${k===today?morningCard(k,now)+gymCard(k,now):k>today?'<div class="card"><h3>HOME ROUTINE</h3><p class="sub">Bus parinkta tos dienos rytą pagal faktiškai atliktus pratimus.</p><h3>GYM</h3><p class="sub">A arba B bus nustatyta pagal paskutinę atliktą GYM treniruotę.</p></div>': ''}${past?`<div class="card week-log"><h3>Registruoti veiklą</h3><div class="log-actions"><button class="outline" data-act="cardio" data-source="other" data-date="${k}" data-min="30">+ Kardio</button>${plannedWalk(d)?`<button class="outline" data-act="walk" data-date="${k}">+ Ėjimas į darbą</button>`:''}${!rec(k,'gym').some(actualGym)?`<button class="outline" data-act="historicgym" data-date="${k}">+ GYM</button>`:''}</div>${items.length?'<h3 class="log-title">Įrašai</h3>'+entries:'<p class="sub">Įrašų nėra.</p>'}</div>`:''}${coverageHTML(today)}`;
}

const mealNames={breakfast:'Pusryčiai',lunch:'Pietūs',snack:'Užkandis',dinner:'Vakarienė'};
function meal(k,type){let d=fromKey(k),i=(weekday(d)+Math.floor(dayDiff(d,new Date(2026,0,5))/7)+10000+(state.foodOffsets[k+type]||0))%FOODS[type].length;return FOODS[type][i]}
function mealRows(k,types){return types.map(t=>`<div class="foodrow"><div class="row"><div><p class="eyebrow">${mealNames[t]}</p><b>${esc(meal(k,t)[0])}</b></div>${tab==='food'?`<button class="link" data-act="swapfood" data-food="${t}" aria-label="Kitas patiekalas">↻</button>`:''}</div></div>`).join('')}
function foodHTML(){let k=dateKey(new Date()),types=Object.keys(mealNames),shopping=[...new Set(types.flatMap(t=>meal(k,t)[1].split('|')))];return `<div class="card">${mealRows(k,types)}</div><div class="card hero"><h3>Pirkinių idėjos</h3><p>${shopping.map(esc).join(' · ')}</p></div><div class="card"><h3>Kasdienis orientyras</h3><p>Į pagrindinius valgius įtrauk baltymų šaltinį, daržovių ar vaisių, angliavandenių ir šiek tiek riebalų. Gerk vandens. Valgyk pakankamai ir poilsio dienomis.</p><small>Rekomendacijos bendro pobūdžio; neatsižvelgia į alergijas ar medicininius poreikius. Maisto registruoti nereikia.</small></div>`}
function modal(html){$('#modal').innerHTML=`<div class="dialog" role="dialog" aria-modal="true"><section>${html}<button class="link wide" data-act="close">Uždaryti</button></section></div>`}
function closeModal(){$('#modal').innerHTML=''}
function logModal(date,source,minutes){modal(`<h2>Veiklos trukmė</h2><p class="muted">Įrašyk faktiškai atlikto vidutinio intensyvumo minutes.</p><input id="minutes" type="number" min="1" max="300" value="${Math.max(1,minutes)}" aria-label="Minutės"><button class="wide" data-act="savecardio" data-date="${date}" data-source="${source}">Išsaugoti</button>`)}
function initAudio(){if(!state.prefs.sound)return;try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();audio.resume()}catch{}}
function beep(kind='next'){if(!state.prefs.sound)return;try{initAudio();if(!audio)return;const patterns={minute:[[660,0,.085],[660,.13,.085],[660,.26,.085]],rest:[[480,0,.18]],side:[[740,0,.13],[740,.20,.13]],next:[[820,0,.13],[980,.18,.15]],done:[[880,0,.14],[980,.2,.14],[1180,.4,.22]],start:[[660,0,.13],[880,.18,.15]]};for(const [freq,delay,dur] of patterns[kind]||patterns.next){const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay;o.type='sine';o.frequency.value=freq;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.20,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+dur+.02)}if(navigator.vibrate)navigator.vibrate(kind==='done'?[100,70,100,70,160]:kind==='minute'?[40,45,40,45,40]:[70])}catch{}}
const EN_CUES={
 'Hamstring Sweeps':'Heel forward, toes up. Hinge at your hips and sweep toward your foot.',
 'Goblet Squat':'Hold one dumbbell at your chest. Squat, then stand tall.',
 'Dumbbell Reverse Lunges':'Hold the dumbbells at your sides. Step back and lower with control.',
 'Push-ups':'Keep your body straight. Lower your chest and press up. Use your knees if needed.',
 'Dumbbell Bent-over Row':'Hinge at your hips. Pull both dumbbells toward your ribs.',
 'Glute Bridge':'Lie on your back. Drive through your heels and lift your hips.',
 'Bird Dog':'Reach opposite arm and leg. Keep your hips level.',
 'Side Plank':'Elbow under shoulder. Lift your hips and hold.',
 'Downward Dog to Warrior II':'Start in downward dog.',
 'Dumbbell Romanian Deadlift':'Soft knees. Hinge at your hips. Keep dumbbells close to your legs.',
 'Standing Dumbbell Shoulder Press':'Dumbbells at shoulder height. Press overhead without arching your back.',
 'Knee-to-Wall Ankle Mobilization':'Keep your heel down. Move your knee toward the wall.',
 'Quadruped Hip CARs':'On all fours, circle your hip slowly. Keep your pelvis still.',
 'Prone Thoracic Extension':'Lie face down and gently lift your chest.',
 'Half-Kneeling Hip Flexor Stretch':'Tuck your pelvis. Gently move forward.',
 'Butterfly Stretch':'Feet together. Gently hinge forward.',
 'Doorway Chest Stretch':'Forearm against the door frame. Step forward gently.',
 'Child’s Pose with Side Reach':'Sit back on your heels. Reach both hands to one side.',
 'Downward Dog':'Lift your hips up and back. Lengthen your spine.',
 'Cat-Cow':'On all fours, gently round and extend your back.',
 'Dead Bug':'Extend opposite arm and leg. Keep your lower back stable.',
 'Reverse Crunch':'Curl your pelvis up and lower slowly.',
 'Wall Slides':'Slide your arms up and down the wall.',
 'Open Book Rotations':'Keep your knees together and open your chest.',
 '90/90 Hip Switches':'Sit tall and rotate your hips from side to side.',
 'Kardio':'Keep a steady, moderate pace.'
};
function cancelVoice(){try{window.speechSynthesis?.cancel()}catch{}}
function speakEnglish(message){
 if(!state.prefs.sound||state.prefs.voice===false||!message)return false;
 try{if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return false;
 const u=new window.SpeechSynthesisUtterance(message);u.lang='en-US';u.rate=1;u.pitch=1;u.volume=1;
 const voices=window.speechSynthesis.getVoices?.()||[];
 const v=voices.find(x=>x.lang.toLowerCase()==='en-us'&&x.localService)||voices.find(x=>x.lang.toLowerCase().startsWith('en')&&x.localService)||voices.find(x=>x.lang.toLowerCase().startsWith('en'));
 if(v)u.voice=v;cancelVoice();window.speechSynthesis.speak(u);return true;}catch{return false}
}
function spokenName(n){return ({'Kardio':'Cardio','90/90 Hip Switches':'Ninety ninety hip switches','Quadruped Hip CARs':'Quadruped hip circles','Shoulder CARs':'Shoulder circles','Downward Dog to Warrior II':'Downward dog to warrior two'})[n]||n}
function sideVoice(e,second=false){
 if(e.alternating)return second?'Keep alternating sides.':'Alternate sides.';
 if(e.name==='Arm Circles')return second?'Switch direction. Circle backward.':'Circle forward.';
 if(e.name==='Downward Dog to Warrior II')return second?'Switch sides. Downward dog. Step your right foot between your hands.':'Downward dog. Step your left foot between your hands.';
 if(e.name==='Dumbbell Reverse Lunges')return second?'Switch sides. Step back with your right leg.':'Step back with your left leg.';
 if(e.name==='Side Plank')return second?'Switch sides. Right elbow down.':'Left elbow down.';
 return second?'Switch sides. Right side.':'Start on the left side.';
}
function announceStep(e){if(!e)return;
 if(e.transition){speakEnglish('Get ready. '+spokenName(e.upcoming)+'. '+(EN_CUES[e.upcoming]||''));return}
 if(e.rest){speakEnglish('Rest.');return}
 if(e.name==='Downward Dog to Warrior II'){speakEnglish('Begin. '+sideVoice(e));return}
 speakEnglish('Start. '+spokenName(e.name)+'. '+(e.midpoint?sideVoice(e):'')+(e.sets>1?' Set '+e.set+' of '+e.sets+'.':'')+(e.kind==='cardio'?' '+EN_CUES.Kardio:''));
}
function flowVoice(e,previous,remaining){
 if(e.name!=='Downward Dog to Warrior II'||!e.midpoint)return;
 const elapsed=e.duration-remaining,prior=e.duration-previous,half=e.midpoint;
 const marks=[[8,'Turn your back heel down. Rise into warrior two. Arms out to the sides.'],[32,'Hands down. Lift your back heel. Step back into downward dog.'],[half+8,'Turn your back heel down. Rise into warrior two. Arms out to the sides.'],[half+32,'Hands down. Step back into downward dog.']];
 const hit=marks.filter(([t])=>prior<t&&elapsed>=t);if(hit.length)speakEnglish(hit[hit.length-1][1]);
}

let wakePending=false;
function screenMaySleep(s=state.session){return !!s&&(s.screenSleep??s.plan==='cardio')}
function toggleScreen(){const s=state.session;if(!s)return;s.screenSleep=!screenMaySleep(s);save();if(s.screenSleep){unlock();exitFullscreen()}else{enterFullscreen();lock()}updateScreenStatus()}
async function lock(){if(wakePending||!state.session||screenMaySleep()||document.visibilityState!=='visible'||wake&&!wake.released)return;try{if(!navigator.wakeLock)return;wakePending=true;const sentinel=await navigator.wakeLock.request('screen');if(!state.session||screenMaySleep()||document.visibilityState!=='visible'){await sentinel.release();return}wake=sentinel;sentinel.addEventListener('release',()=>{if(wake===sentinel)wake=null;updateScreenStatus()});updateScreenStatus()}catch{updateScreenStatus()}finally{wakePending=false}}
function updateScreenStatus(){const b=$('#screen-status');if(b){b.textContent=screenMaySleep()?'☾':wake&&!wake.released?'☀':'⏻';b.title=screenMaySleep()?'Ekranas gali užmigti · paliesti, kad liktų įjungtas':'Leisti ekranui užmigti';b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(!screenMaySleep()))}}
function unlock(){if(wake){wake.release().catch(()=>{});wake=null}}
function enterFullscreen(){try{const el=document.documentElement;const f=el.requestFullscreen||el.webkitRequestFullscreen;if(f&&!document.fullscreenElement&&!document.webkitFullscreenElement)Promise.resolve(f.call(el)).catch(()=>{})}catch{}}
function exitFullscreen(){try{const f=document.exitFullscreen||document.webkitExitFullscreen;if(f&&(document.fullscreenElement||document.webkitFullscreenElement))Promise.resolve(f.call(document)).catch(()=>{})}catch{}}
const ALTERNATING=new Set(['Supine Windshield Wipers','90/90 Hip Switches','Dead Bug','Bird Dog','Bear Plank Shoulder Taps','Hamstring Sweeps']);
const TRANSITION=10, HOME_LIMIT=20*60;
function stepPart(e){return e.part||''}
function nextStepLabel(current,next){if(!next)return '';return next.name}
function workBlock(e,set,sets){
 const alternating=e.side&&ALTERNATING.has(e.name), timed=e.seconds>0, two=e.side&&timed;
 const part=e.side?(alternating?'Abi pusės pakaitomis':e.name==='Arm Circles'?'Pirmyn / atgal':timed?'Kairė / dešinė':'Abi pusės'):'';
 return {...e,sets,set,part,reps:e.reps+(e.side?' / pusei':''),duration:e.seconds*(two?2:1),midpoint:two?e.seconds:0,alternating,rest:false};
}
function transitionFor(next){return {name:'Pasiruošk',duration:TRANSITION,rest:true,transition:true,upcoming:next.name,cue:'Pasiruošk kitam pratimui.',i:next.i}}
function addTransitions(blocks){
 let out=[];for(const e of blocks){
  if(!e.rest&&(!out.length||out[out.length-1].name!==e.name&&!out[out.length-1].rest))out.push(transitionFor(e));
  // After gym rest before a different exercise, still show the upcoming pose.
  else if(!e.rest&&out[out.length-1]?.rest&&!out[out.length-1]?.transition&&out[out.length-1].i!==e.i)out.push(transitionFor(e));
  out.push(e);
 }return out
}
function buildSteps(plan,quick=false){
 const p=PLANS[plan];let items=p.items.map((e,i)=>({...e,i}));
 if(quick&&QUICK[plan])items=items.filter(e=>QUICK[plan].includes(e.i)).map(e=>({...e,sets:1}));
 if(p.type==='gym')return items.map(e=>({...e,duration:0,rest:false}));
 if(plan==='M')return morningSteps(items);
 if(plan==='H'){
  const prep=items.slice(0,1).map(e=>workBlock(e,1,1));
  const circuit=items.slice(1,7);
  const end=items.slice(7).map(e=>workBlock(e,1,1));
  return addTransitions([...prep,...circuit.map(e=>workBlock(e,1,2)),...circuit.map(e=>workBlock(e,2,2)),...end]);
 }
 // Every exercise gets one full block. Optional additional sets run in a second
 // circuit, with core/stability prioritised over additional stretches.
 let blocks=items.map(e=>workBlock(e,1,1));
 const duration=b=>addTransitions(b).reduce((n,e)=>n+e.duration,0);
 const extra=items.filter(e=>e.sets>1).sort((a,b)=>(b.kind==='core')-(a.kind==='core')||a.i-b.i);
 let chosen=[];
 for(const e of extra){
  const candidate=[...chosen,e].sort((a,b)=>a.i-b.i);
  const added=candidate.map(x=>workBlock(x,2,2));
  if(blocks[blocks.length-1]?.name===added[0]?.name)continue;
  if(duration([...blocks,...added])<=HOME_LIMIT)chosen=candidate;
 }
 const repeated=new Set(chosen.map(e=>e.i));
 blocks=items.map(e=>workBlock(e,1,repeated.has(e.i)?2:1)).concat(chosen.map(e=>workBlock(e,2,2)));
 return addTransitions(blocks);
}
function phaseText(e,remaining){
 if(e.transition)return 'PASIRUOŠIMAS';
 if(!e.midpoint)return e.part||'';
 if(e.alternating)return 'Abi pusės pakaitomis';
 const second=remaining<=e.midpoint;
 return e.name==='Arm Circles'?(second?'Atgal':'Pirmyn'):(second?'Dešinė':'Kairė');
}


function isManualGym(s){return s?.mode==='gym-manual'}
function legacyGymB(s){return s?.plan==='B'&&!s.planRevision&&s.steps?.length===GYM_B_LEGACY_ITEMS.length}
function gymSessionItems(s){return legacyGymB(s)?GYM_B_LEGACY_ITEMS:PLANS[s.plan].items}
function gymSessionAlternatives(s){return legacyGymB(s)?GYM_B_LEGACY_ALTERNATIVES:GYM_ALTERNATIVES[s.plan]}
function gymTimes(s,now=Date.now()){
 const delta=s.running?Math.max(0,now-(s.last??now))/1000:0;
 return {total:(s.totalSeconds||0)+delta,block:(s.blockSeconds||0)+delta}
}
function syncGym(s,now=Date.now()){const t=gymTimes(s,now);s.totalSeconds=t.total;s.blockSeconds=t.block;s.last=now;return t}
function gymClock(sec){const n=Math.max(0,Math.floor(sec));return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
function gymBlockTime(s,now=Date.now()){const e=s.steps[s.index];return gymTimes(s,now).block+(s.deferredSeconds?.[e?.i]||0)}
function makeGymSession(plan,now=Date.now()){return {id:now.toString(36),date:dateKey(new Date(now)),plan,planRevision:plan==='B'?2:1,mode:'gym-manual',quick:false,steps:buildSteps(plan),index:0,done:[],skipped:[],deferredSeconds:{},totalSeconds:0,blockSeconds:0,running:true,started:now,last:now}}
function gymNext(s,action,now=Date.now()){
 const e=s.steps[s.index];if(!e)return false;
 if(action==='defer'&&s.index>=s.steps.length-1)return false;
 syncGym(s,now);const seconds=s.blockSeconds+(s.deferredSeconds[e.i]||0);
 if(action==='defer'){
  s.deferredSeconds[e.i]=seconds;s.steps.push(s.steps.splice(s.index,1)[0]);
 }else{
  const block={index:e.i,kind:e.kind,name:e.name,plannedName:gymSessionItems(s)[e.i]?.name||e.name,seconds:Math.round(seconds),sets:e.sets,reps:e.reps,side:!!e.side};
  if(action==='complete')s.done.push(block);else s.skipped.push(block);
  delete s.deferredSeconds[e.i];s.index++;
 }
 s.blockSeconds=0;s.last=now;return true
}
function moveGymExercise(s,slot,now=Date.now()){
 if(!isManualGym(s))return false;
 const target=s.steps.findIndex((e,i)=>i>=s.index&&e.i===slot);
 if(target<0||target===s.index)return false;
 const current=s.steps[s.index];
 syncGym(s,now);
 s.deferredSeconds=s.deferredSeconds||{};
 s.deferredSeconds[current.i]=(s.deferredSeconds[current.i]||0)+s.blockSeconds;
 const chosen=s.steps.splice(target,1)[0];
 s.steps.splice(s.index,0,chosen);
 s.blockSeconds=0;s.last=now;return true;
}
function gymOverview(){
 const s=state.session;if(!isManualGym(s))return;
 const done=new Map((s.done||[]).map(b=>[b.index,b])),skipped=new Map((s.skipped||[]).map(b=>[b.index,b]));
 const rows=s.steps.map((e,i)=>{
  const current=i===s.index,finished=done.has(e.i),omitted=skipped.has(e.i);
  const status=finished?'✓ Atlikta':omitted?'– Praleista':current?'Dabar':'Laukia';
  const original=gymSessionItems(s)[e.i]?.name;
  const detail=e.sets+' × '+esc(e.reps)+(e.side?' / pusei':'')+(original&&original!==e.name?' · '+esc(original):'');
  const content='<span><b>'+esc(e.name)+'</b><small>'+detail+'</small></span><strong>'+status+(i>s.index?' ›':'')+'</strong>';
  return i>s.index?'<button class="outline gym-overview-row" data-act="gymjump" data-slot="'+e.i+'">'+content+'</button>':'<div class="gym-overview-row '+(current?'gym-overview-current':'gym-overview-past')+'">'+content+'</div>';
 }).join('');
 modal('<h2>Visi pratimai</h2><p class="sub">'+done.size+' / '+s.steps.length+' atlikta · Pasirink bet kurį laukiantį pratimą. Dabartinis liks kitas eilėje.</p><div class="gym-overview-list">'+rows+'</div>');
}
function gymJump(slot){const s=state.session;if(moveGymExercise(s,slot)){save();closeModal();render()}}
function refreshGymPlayer(){const s=state.session;if(!isManualGym(s))return;const total=$('#gym-total'),block=$('#gym-block');if(total)total.textContent=gymClock(gymTimes(s).total);if(block)block.textContent=gymClock(gymBlockTime(s))}
function renderGymSession(){
 const s=state.session,e=s.steps[s.index];if(!e){finishGym();return}
 $('#nav').classList.add('hidden');document.body.classList.add('playing');
 const next=s.steps[s.index+1],last=!next,avg=gymAverage(s.plan,e.name),alternatives=gymOptions(s);
 $('#app').innerHTML=`<div class="session compact-session gym-session"><header><button class="icon" data-act="exit" aria-label="Baigti">×</button><div class="center"><button class="link gym-overview-trigger" data-act="gymoverview" aria-label="Visi treniruotės pratimai">☷ Visi pratimai · ${s.index+1}/${s.steps.length}</button><small>Bendras laikas</small><b id="gym-total">${gymClock(gymTimes(s).total)}</b></div><div class="player-tools"><button class="icon" data-act="screen" id="screen-status" aria-label="Ekrano budrumas">⏻</button></div></header><div class="bar"><i style="width:${s.index/s.steps.length*100}%"></i></div><div class="session-main"><h1>${esc(e.name)}</h1><p class="session-reps">${e.sets>1?e.sets+' × ':''}${esc(e.reps)}${e.side?' / pusei':''}</p>${exerciseMedia(e.name)}<p class="sub session-cue">${esc(e.cue||'')}</p><div class="gym-block-clock"><small>Šio pratimo laikas</small><div class="timer" id="gym-block">${gymClock(gymBlockTime(s))}</div>${avg?'<small>Įprastai '+gymClock(avg)+'</small>':''}</div></div><div class="session-actions">${alternatives.length>1?'<button class="outline wide gym-alt-trigger" data-act="gymalternatives">⇄ Pasirinkti alternatyvą</button>':''}<button class="wide" data-act="gymnext">${last?'✓ Baigti treniruotę':'✓ Atlikta · Kitas pratimas ›'}</button><div class="controls"><button class="outline" data-act="gympause">${s.running?'Ⅱ Pauzė':'▶ Tęsti'}</button>${!last?'<button class="outline" data-act="gymdefer">↪ Atidėti</button>':''}<button class="link" data-act="gymskip">Praleisti</button></div>${next?'<div class="session-next"><small>Toliau</small><b>'+esc(next.name)+'</b></div>':''}</div></div>`;
 refreshGymPlayer();updateScreenStatus();clearInterval(tick);tick=setInterval(refreshGymPlayer,250)
}
function gymOptions(s){if(!isManualGym(s)||!gymSessionAlternatives(s))return [];const active=s.steps[s.index],original=gymSessionItems(s)[active?.i],options=gymSessionAlternatives(s)[original?.name];if(!original||!options)return [];return [{...original,duration:0,rest:false,i:active.i},...options.map(e=>({...e,i:active.i}))]}
function chooseGymAlternative(s,name){const options=gymOptions(s),chosen=options.find(e=>e.name===name);if(!chosen)return false;s.steps[s.index]={...chosen};return true}
function gymAlternativesModal(){const s=state.session,options=gymOptions(s);if(!options.length)return;const current=s.steps[s.index];modal('<h2>Pasirink pratimą</h2><p class="sub">Rinkis laisvą treniruoklį arba kitą tinkamą pratimą. Laikmatis veikia toliau.</p><div class="gym-alt-options">'+options.map((e,i)=>{const src=EXERCISE_MEDIA[e.name]?.images?.[0];return '<button class="outline gym-alt-option'+(e.name===current.name?' selected':'')+'" data-act="gymchoose" data-name="'+esc(e.name)+'" aria-pressed="'+(e.name===current.name)+'">'+(src?'<img src="'+esc(src)+'" alt="" decoding="async">':'')+'<span><small>'+ (i===0?'Pagrindinis':'Alternatyva '+i)+'</small><b>'+esc(e.name)+'</b><small>'+e.sets+' × '+esc(e.reps)+(e.side?' / pusei':'')+'</small></span><strong aria-hidden="true">'+(e.name===current.name?'✓':'›')+'</strong></button>'}).join('')+'</div>')}
function gymChoose(name){const s=state.session;if(!chooseGymAlternative(s,name))return;save();closeModal();render()}
function gymAction(action){const s=state.session;if(!isManualGym(s))return;if(!gymNext(s,action))return;save();if(s.index>=s.steps.length)finishGym();else render()}
function gymPause(){const s=state.session;if(!isManualGym(s))return;syncGym(s);s.running=!s.running;save();render()}
function gymTimingHTML(r){const blocks=r.blocks||[];const skipped=r.skipped||[];const other=Math.max(0,(r.totalSeconds||0)-blocks.reduce((n,b)=>n+(b.seconds||0),0)-skipped.reduce((n,b)=>n+(b.seconds||0),0));return '<div class="gym-timing"><div class="row"><b>Bendras laikas</b><b>'+gymClock(r.totalSeconds||0)+'</b></div>'+blocks.map(b=>'<div class="exercise"><b>'+esc(b.name)+(b.plannedName&&b.plannedName!==b.name?' <small>↪ '+esc(b.plannedName)+'</small>':'')+'</b><span>'+gymClock(b.seconds)+'</span></div>').join('')+skipped.map(b=>'<div class="exercise"><b>'+esc(b.name)+' · praleista</b><span>'+gymClock(b.seconds)+'</span></div>').join('')+(other>1?'<div class="exercise"><b>Kitas / nebaigtas laikas</b><span>'+gymClock(other)+'</span></div>':'')+'</div>'}
function gymRecord(s,now=Date.now()){
 const t=gymTimes(s,now),required=gymSessionItems(s).map((e,i)=>({e,i})).filter(x=>x.e.kind==='strength'),complete=required.length>0&&required.every(x=>s.done.some(b=>b.index===x.i&&b.kind==='strength'));
 return {id:s.id,date:s.date,plan:s.plan,planRevision:s.plan==='B'?(legacyGymB(s)?1:2):1,type:'gym',complete,mobility:s.done.filter(b=>b.kind==='mobility'||b.kind==='warmup'&&!b.name.includes('Bike')).reduce((n,b)=>{const e=gymSessionItems(s)[b.index];return n+Math.min(b.seconds,e.seconds*(e.side?2:1)*e.sets)},0),core:complete?60:0,blocks:s.done,skipped:s.skipped,quick:false,timingMode:'manual',totalSeconds:Math.round(t.total)}
}
function finishGym(){
 const s=state.session;if(!isManualGym(s))return;clearInterval(tick);const r=gymRecord(s);const saved=r.blocks.length>0||r.totalSeconds>0;
 if(saved)addRecord(r);state.session=null;save();unlock();exitFullscreen();tab='today';render();window.scrollTo(0,0);
 modal(saved?'<h2>'+(r.complete?'Treniruotė išsaugota':'Išsaugota dalinė treniruotė')+'</h2>'+gymTimingHTML(r):'<h2>Treniruotė neįskaityta</h2>')
}
function showGymTiming(id){const r=state.records.find(r=>r.id===id&&r.timingMode==='manual');if(r)modal('<h2>'+esc(PLANS[r.plan]?.title||'GYM')+'</h2>'+gymTimingHTML(r))}

function startSession(plan,quick){if(plan==='M'){const k=dateKey(new Date()),ctx=gymBlocksForMorning(k),p=prepareMorning(k);if(p.completed||isRest(k)||!p.items.length||(!ctx.intent&&!ctx.todayGym))return;}initAudio();enterFullscreen();window.scrollTo(0,0);if(gymPlan(plan)){state.session=makeGymSession(plan);save();lock();render();return}const steps=buildSteps(plan,quick);state.session={id:Date.now().toString(36),date:dateKey(new Date()),plan,quick,steps,...(plan==='M'?{plannedItems:PLANS.M.items.map(e=>({...e})),recovering:PLANS.M.recovering}:{}),index:0,done:[],remaining:steps[0].duration,running:!!steps[0].duration,started:Date.now(),last:Date.now(),stepStarted:Date.now(),activeSeconds:0};save();lock();render();beep('start');announceStep(steps[0])}
function startCardio(source,min){initAudio();unlock();exitFullscreen();window.scrollTo(0,0);state.session={screenSleep:true,id:Date.now().toString(36),date:dateKey(new Date()),plan:'cardio',source,steps:[{name:'Kardio',duration:min*60,cue:'Vidutinis intensyvumas.',reps:min+' min.',kind:'cardio'}],index:0,done:[],remaining:min*60,running:true,last:Date.now(),stepStarted:Date.now(),activeSeconds:0};save();render();beep('start');announceStep(state.session.steps[0])}

const clock=s=>{let n=Math.ceil(Math.max(0,s));return `${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`};
function elapsedFor(s,e){return e.duration?Math.max(0,e.duration-s.remaining):Math.max(0,(Date.now()-(s.stepStarted||Date.now()))/1000)}
function minManualTime(e){return e.rest?0:e.kind==='cardio'?Math.min(60,e.duration):e.duration?e.duration*.8:8}
function canComplete(s,e){return elapsedFor(s,e)>=minManualTime(e)}
function remainingSession(s){return (s.steps[s.index]?.duration?s.remaining:Math.max(0,stepEstimate(s.steps[s.index]||{})-elapsedFor(s,s.steps[s.index]||{})))+s.steps.slice(s.index+1).reduce((n,e)=>n+stepEstimate(e),0)}
function refreshPlayer(){const s=state.session;if(!s)return;const e=s.steps[s.index];if(!e)return;const c=$('#clock'),b=$('#done-step'),r=$('#remaining-session');if(c)c.textContent=e.duration?clock(s.remaining):e.reps||'—';if(b)b.disabled=!canComplete(s,e);if(r)r.textContent=clock(remainingSession(s))+' liko';const phase=$('#step-phase');if(phase)phase.textContent=e.rest?(e.transition?'PASIRUOŠIMAS':'POILSIS'):phaseText(e,s.remaining)}
function renderSession(){const s=state.session;if(!s)return;if(isManualGym(s)){renderGymSession();return}const e=s.steps[s.index];if(!e){finishSession();return}$('#nav').classList.add('hidden');document.body.classList.add('playing');const n=s.steps.filter(x=>!x.rest).length,idx=Math.min(n,s.steps.slice(0,s.index+1).filter(x=>!x.rest).length+(e.transition?1:0)),next=s.steps.slice(s.index+1).find(x=>!x.rest);$('#app').innerHTML=`<div class="session compact-session"><header><button class="icon" data-act="exit" aria-label="Baigti">×</button><div class="center"><small>${s.plan==='cardio'?'KARDIO':idx+' / '+n}</small><small id="remaining-session"></small></div><div class="player-tools"><button class="icon" data-act="screen" id="screen-status" aria-label="Visas ekranas ir ekrano budrumas">⏻</button><button class="icon" data-act="sound" aria-label="Garsas">${state.prefs.sound?'♬':'♩'}</button></div></header><div class="bar"><i style="width:${s.index/s.steps.length*100}%"></i></div><div class="session-main"><p class="eyebrow" id="step-phase">${e.rest?(e.transition?'PASIRUOŠIMAS':'POILSIS'):esc(phaseText(e,s.remaining))}</p><h1>${esc(e.transition?e.upcoming:e.name)}</h1><p class="session-reps">${e.reps?esc(e.reps)+(e.set?' · '+e.set+' / '+e.sets+' set.':''):''}</p>${e.transition?exerciseMedia(e.upcoming):!e.rest?exerciseMedia(e.name):''}<p class="sub session-cue">${esc(e.cue||'')}</p>${s.plan==='cardio'?'<p class="sub cardio-sleep-note">Gali užrakinti telefoną šoniniu mygtuku. Laikmatis nesustos.</p>':''}<div class="timer" id="clock">${e.duration?clock(s.remaining):esc(e.reps||'—')}</div></div><div class="session-actions">${e.duration?`<button class="wide" data-act="toggle" id="toggle">${s.running?'Ⅱ Pauzė':'▶ Tęsti'}</button>`:''}<div class="controls"><button class="outline" data-act="skip">${e.transition?'Pradėti dabar':e.rest?'Praleisti poilsį':'Praleisti pratimą ›'}</button><button class="secondary" id="done-step" data-act="complete" ${canComplete(s,e)?'':'disabled'}>${e.transition?'Pradėti':e.rest?'Baigti poilsį':'✓ Atlikta'}</button></div>${next&&!e.transition?`<div class="session-next"><small>Toliau</small><b>${esc(nextStepLabel(e,next))}</b></div>`:''}</div></div>`;refreshPlayer();updateScreenStatus();clearInterval(tick);tick=setInterval(updateTimer,250)}
function updateTimer(){const s=state.session;if(!s)return;if(isManualGym(s)){refreshGymPlayer();return}const e=s.steps[s.index];if(!e)return;if(s.running&&e.duration){const now=Date.now(),delta=Math.max(0,(now-(s.last||now))/1000);s.last=now;const previous=s.remaining;s.remaining=Math.max(0,s.remaining-delta);if(e.midpoint&&!s.midpointBeep&&previous>e.midpoint&&s.remaining<=e.midpoint){s.midpointBeep=true;beep('side');speakEnglish(sideVoice(e,true));save()}flowVoice(e,previous,s.remaining);const before=s.activeSeconds||0;s.activeSeconds=before+delta;if(s.remaining<=0){advance(true,true);return}if(!e.midpoint&&!e.rest&&Math.floor(s.activeSeconds/60)>Math.floor(before/60))beep('minute');if(Math.floor(s.remaining)%5===0)save()}refreshPlayer()}
function toggle(){const s=state.session;if(!s)return;if(s.running){const index=s.index;updateTimer();if(state.session!==s||s.index!==index)return}initAudio();lock();s.running=!s.running;s.last=Date.now();save();render();if(s.running)speakEnglish('Resume.');else cancelVoice()}
function advance(done,auto=false){const s=state.session,e=s?.steps[s.index];if(!e)return;if(done&&!auto&&!canComplete(s,e))return;const wasRunning=s.running,elapsed=auto?e.duration:elapsedFor(s,e);if(done&&!e.rest){s.done.push({index:s.index,kind:e.kind,name:e.name,seconds:Math.round(e.duration?Math.min(e.duration,elapsed):Math.min(120,elapsed)),minutes:e.kind==='cardio'?Math.floor(elapsed/60):0})}s.index++;if(!done&&!e.rest){while(s.index<s.steps.length&&(s.steps[s.index].name===e.name||s.steps[s.index].rest&&s.steps[s.index].i===e.i))s.index++}if(s.index>=s.steps.length){finishSession();return}const upcoming=s.steps[s.index];beep(upcoming.rest?'rest':e.transition?'start':'next');s.midpointBeep=false;s.remaining=s.steps[s.index].duration;s.running=!!(s.steps[s.index].duration&&(wasRunning||auto||done));s.last=Date.now();s.stepStarted=s.last;save();render();if(s.running)announceStep(upcoming)}
function finishSession(){const s=state.session;if(!s)return;if(isManualGym(s)){finishGym();return}clearInterval(tick);let saved=false,complete=false;if(s.plan==='cardio'){const min=s.done.reduce((t,e)=>t+(e.minutes||0),0);if(min>0){cardioLog(s.date,s.source,min);saved=true;complete=true}}else if(s.done.length){const work=s.steps.filter(e=>!e.rest),gym=PLANS[s.plan].type==='gym',required=work.filter(e=>e.kind==='strength').length,finished=s.done.filter(e=>e.kind==='strength').length;const mobility=s.done.filter(e=>e.kind==='mobility'||e.kind==='warmup'&&!e.name.includes('Bike')).reduce((t,e)=>t+e.seconds,0),core=s.done.filter(e=>e.kind==='core').reduce((t,e)=>t+e.seconds,0);complete=gym?required>0&&finished===required:s.done.length===work.length;addRecord({id:s.id,date:s.date,plan:s.plan,type:gym?'gym':'home',complete,mobility,core:core+(gym&&complete?60:0),blocks:s.done,quick:s.quick,...(s.plan==='M'?{plannedItems:s.plannedItems,recovering:s.recovering}: {})});saved=true}state.session=null;save();unlock();exitFullscreen();if(saved)beep('done');cancelVoice();speakEnglish(saved?(complete?'Workout complete. Great job!':'Session saved.'):'Session ended.');tab='today';render();window.scrollTo(0,0);modal(saved?(complete?'<h2>Treniruotė išsaugota</h2>':'<h2>Išsaugoti atlikti pratimai</h2><p>Treniruotė dalinė.</p>'):'<h2>Treniruotė neįskaityta</h2><p>Atliktų pratimų nėra.</p>')}

function settings(){modal(`<h2>Nustatymai</h2><div class="stack"><label>Programos apimtis<select id="phase"><option value="ramp" ${state.prefs.phase==='ramp'?'selected':''}>Palaipsnis startas (12 savaičių)</option><option value="full" ${state.prefs.phase==='full'?'selected':''}>Pilna V4 programa</option></select></label><label>Garsiniai signalai<select id="sound"><option value="1" ${state.prefs.sound?'selected':''}>Įjungti</option><option value="0" ${!state.prefs.sound?'selected':''}>Išjungti</option></select></label><label>Angliškas balsinis instruktorius<select id="voice"><option value="1" ${state.prefs.voice!==false?'selected':''}>Įjungtas</option><option value="0" ${state.prefs.voice===false?'selected':''}>Išjungtas</option></select></label><button class="outline" data-act="voice-test">▶ Išbandyti balsą</button><button data-act="savesettings">Išsaugoti</button><button class="outline" data-act="export">Eksportuoti istoriją</button><label class="sub">Atkurti istoriją iš JSON<input id="importfile" type="file" accept="application/json,.json"></label><button class="outline" data-act="reset">Ištrinti visus duomenis</button><p class="muted">Duomenys saugomi tik šiame įrenginyje. Ši PWA neturi prieigos prie Apple Health ar Health Connect.</p></div>`)}
function handle(b){let a=b.dataset.act,k=b.dataset.date||dateKey(new Date());switch(a){case 'exerciseinfo':showExercise(b.dataset.plan,+b.dataset.index);break;case 'settings':settings();break;case 'close':closeModal();break;case 'gym-intent':if(setGymIntent(k,b.dataset.value))render();break;case 'gym-start-confirm':closeModal();startSession(b.dataset.plan,false);break;case 'start':if(gymPlan(b.dataset.plan))gymStartRequest(b.dataset.plan);else startSession(b.dataset.plan,b.dataset.quick==='1');break;case 'cardiotimer':startCardio(b.dataset.source,+b.dataset.min);break;case 'gymoverview':gymOverview();break;case 'gymjump':gymJump(+b.dataset.slot);break;case 'gymalternatives':gymAlternativesModal();break;case 'gymchoose':gymChoose(b.dataset.name);break;case 'gymnext':gymAction('complete');break;case 'gymdefer':gymAction('defer');break;case 'gymskip':gymAction('skip');break;case 'gympause':gymPause();break;case 'gymtiming':showGymTiming(b.dataset.id);break;case 'toggle':toggle();break;case 'complete':advance(true);break;case 'skip':advance(false);break;case 'exit':if(isManualGym(state.session)){modal('<h2>Baigti treniruotę?</h2><p>Bendras laikas ir jau atlikti pratimai bus išsaugoti.</p><button class="wide" data-act="finish">Baigti ir išsaugoti</button>');break}if(state.session.running){state.session.running=false;cancelVoice();save();render()}modal('<h2>Baigti sesiją?</h2><p>Jau atlikti blokai bus išsaugoti. Likusieji nebus įskaityti.</p><button class="wide" data-act="finish">Baigti ir išsaugoti</button>');break;case 'finish':closeModal();finishSession();break;case 'screen':toggleScreen();break;case 'sound':state.prefs.sound=!state.prefs.sound;if(!state.prefs.sound)cancelVoice();save();initAudio();render();break;case 'quickcardio':cardioLog(k,b.dataset.source,+b.dataset.min);render();break;case 'cardio':logModal(k,b.dataset.source,+b.dataset.min);break;case 'walk':logModal(k,'walk',rec(k,'cardio').find(r=>r.source==='walk')?.minutes||remainingWalk(fromKey(k)));break;case 'savecardio':{let v=Number($('#minutes').value);if(!Number.isFinite(v)||v<1||v>300){$('#minutes').reportValidity();return}cardioLog(k,b.dataset.source,Math.round(v));closeModal();render();break}case 'walkskip':addRecord({id:`${k}:walk-skip`,date:k,type:'note'});render();break;case 'gymdone':modal(`<h2>Patvirtinti treniruotę?</h2><p>Pažymėk tik jeigu atlikai visą ${PLANS[b.dataset.plan].title} jėgos dalį. Kardio įrašomas atskirai.</p><button class="wide" data-act="confirmgym" data-plan="${b.dataset.plan}" data-date="${k}">Patvirtinti</button>`);break;case 'historicgym':modal(`<h2>Kurią treniruotę atlikai?</h2><button class="wide" data-act="confirmgym" data-plan="A" data-date="${k}">Full Body A</button><button class="secondary wide" data-act="confirmgym" data-plan="B" data-date="${k}">${esc(PLANS.B.title)}</button>`);break;case 'confirmgym':if(!gymDone(k))addRecord({date:k,type:'gym',plan:b.dataset.plan,complete:true,core:60});closeModal();render();break;case 'rest':if(isRest(k))state.restDates=state.restDates.filter(x=>x!==k);else state.restDates.push(k);save();render();break;case 'changeplan':changePlanModal(k);break;case 'previewswap':previewSwap(k,b.dataset.target);break;case 'confirmswap':if(confirmSwap(k,b.dataset.target)){closeModal();render()}else changePlanModal(k);break;case 'resetschedule':resetSchedule();closeModal();render();break;case 'selectday':selected=k;render();break;case 'delete':if(confirm('Pašalinti šį įrašą?')){state.records=state.records.filter(r=>r.id!==b.dataset.id);save();render()}break;case 'swapfood':{let key=k+b.dataset.food;state.foodOffsets[key]=(state.foodOffsets[key]||0)+1;save();render();break}case 'voice-test':{const original=state.prefs;state.prefs={...original,sound:true,voice:true};const ok=speakEnglish('Get ready. Goblet squats. Start. Switch sides.');state.prefs=original;if(!ok)alert('Ši naršyklė nepalaiko balsinių instrukcijų.');break}case 'savesettings':state.prefs={...state.prefs,phase:$('#phase').value,sound:$('#sound').value==='1',voice:$('#voice').value==='1'};if(!state.prefs.sound||!state.prefs.voice)cancelVoice();save();closeModal();render();break;case 'export':{let a=document.createElement('a');let url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));a.href=url;a.download='stefit-backup-'+k+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);break}case 'reset':if(confirm('Tikrai ištrinti visą STEFIT istoriją?')){localStorage.removeItem(KEY);localStorage.removeItem(LEGACY_KEY);location.reload()}break}}
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;if(b.dataset.tab){tab=b.dataset.tab;selected=dateKey(new Date());render();window.scrollTo(0,0)}else if(b.dataset.act)handle(b)});
document.addEventListener('change',async e=>{if(e.target.id!=='importfile')return;try{let x=JSON.parse(await e.target.files[0].text());if(!Array.isArray(x.records)||typeof x.start!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x.start)||!x.records.every(r=>typeof r.date==='string'&&typeof r.type==='string'))throw Error();if(confirm('Pakeisti dabartinę istoriją atsargine kopija?')){state={...state,...x,scheduleOverrides:x.scheduleOverrides&&typeof x.scheduleOverrides==='object'&&!Array.isArray(x.scheduleOverrides)?x.scheduleOverrides:{},session:null};save();closeModal();render()}}catch{alert('Netinkamas atsarginės kopijos failas.')}});
document.addEventListener('visibilitychange',()=>{if(state.session?.plan==='cardio'){if(document.hidden){save();clearInterval(tick);tick=null}else{updateTimer();if(state.session){lock();render()}}return}if(isManualGym(state.session)){if(document.hidden){save();clearInterval(tick)}else{lock();render()}return}if(document.hidden&&state.session?.running){updateTimer();if(state.session){state.session.running=false;save();}clearInterval(tick)}else if(state.session){lock();render()}});
document.addEventListener('fullscreenchange',()=>{if(state.session)lock();});
window.addEventListener('focus',()=>{if(state.session?.plan==='cardio'&&!document.hidden)updateTimer();if(state.session)lock();});
window.addEventListener('pagehide',()=>{if(state.session?.plan==='cardio')save()});
if(state.session&&state.session.plan!=='cardio'&&!isManualGym(state.session)){state.session.running=false;state.session.stepStarted=Date.now();save()}
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(console.warn);
render();
if(state.session?.plan==='cardio')updateTimer();
