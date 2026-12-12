/* Strength & Ride 3.0 — catalog, immutable plan templates, personal state and deterministic coach. */
(function(root){
'use strict';
const E=[
['air-squat','Air Squat','Lower Body','body','reps','Glutes · Quadriceps','Sit down between your hips. Keep knees tracking toes; stand with control.'],
['romanian-deadlift','Romanian Deadlift','Lower Body','bar','weight','Hamstrings · Glutes','Hinge at the hips; keep the bar close and spine neutral. Stop before losing control.'],
['reverse-lunge','Reverse Lunge (Alternating)','Lower Body','db','alternating','Glutes · Quadriceps','Step back and lower with control; alternate legs. Record reps per side.'],
['single-leg-calf-raise','Single-Leg Calf Raise','Lower Body','body','sides','Calves','Use a wall for balance; rise slowly and lower fully.'],
['push-up','Push-up','Upper Body','handles','reps','Chest · Triceps','Brace your body, keep elbows angled back. Elevate hands if needed.'],
['barbell-bent-over-row','Barbell Bent-over Row','Upper Body','bar','weight','Back · Biceps','Hinge, brace, and pull toward your lower ribs without swinging.'],
['pull-up','Pull-up','Upper Body','pullup','reps','Back · Biceps','Use a secure bar; avoid swinging. Use assistance or reduce reps as needed.'],
['side-plank','Side Plank','Core','body','timedsides','Obliques · Hip stabilizers','Hold a straight line with the elbow below your shoulder. Breathe; do not dip your hips.'],
['split-squat','Split Squat','Lower Body','db','weightedSides','Glutes · Quadriceps','Keep a stable split stance. Lower vertically and drive through the front foot.'],
['single-leg-romanian-deadlift','Single-Leg Romanian Deadlift','Lower Body','db','weightedSides','Hamstrings · Glutes','Hinge over the supporting leg with a neutral back; use balance support if needed.'],
['glute-bridge','Glute Bridge','Lower Body','body','reps','Glutes · Hamstrings','Press through heels and lift hips without arching the lower back.'],
['dumbbell-shoulder-press','Dumbbell Shoulder Press','Upper Body','db','weight','Shoulders · Triceps','Brace ribs and press smoothly overhead in a comfortable range.'],
['dead-bug','Dead Bug','Core','body','alternating','Deep abdominal muscles','Lower opposite arm and leg without arching the back. Alternate sides.'],
['bird-dog','Bird Dog','Core','body','alternating','Core · Back stabilizers','Extend opposite arm and leg while keeping hips level. Alternate sides.'],
['marching-in-place','Marching in Place','Warm-up','body','time','Whole body','March with relaxed shoulders and controlled steps.'],
['arm-circles','Arm Circles','Warm-up','body','time','Shoulders','Make comfortable circles; reverse direction halfway through.'],
['hip-circles','Hip Circles','Warm-up','body','time','Hips','Move gently in both directions without forcing the range.'],
['cat-cow','Cat-Cow','Warm-up','body','time','Spine','Move gently between flexion and extension while breathing.'],
['bodyweight-good-morning','Bodyweight Good Morning','Warm-up','body','time','Hamstrings · Glutes','Practice a controlled hip hinge without weight.']
].map(([id,name,category,equipment,type,muscles,cue])=>({id,name,category,equipment,type,muscles,cue}));
const V=[
['e_HviaEIEas','10 min Toned Arms','Upper Body',10],
['GJiEUi92-xE','Selected workout — title not verified','Unverified',0],
['Fu_oExrPX68','12 min Leg Workout','Lower Body',12],
['AnYl6Nk9GOA','10 min Ab Workout','Core',10],
['1f8yoFFdkcY','10 min Beginner Ab Workout','Core',10],
['HeolReSa5ic','20 min Booty Workout','Lower Body',20],
['qpeIfg3kxpE','10 min Toned Arms — Standing','Upper Body',10]
].map(([id,name,category,duration])=>({id,name,category,duration,provider:'Pamela Reif',type:'video',cue:'Follow the video at your own pace. Pause or modify when needed.'}));
const catalog=Object.fromEntries([...E,...V].map(e=>[e.id,e]));
const categories=['Build your foundation','Strengthen your foundation','Cycling performance','Mobility & Balance','Healthy Aging','Challenges'];
const warm=[['marching-in-place',60],['arm-circles',45],['hip-circles',45],['cat-cow',60],['bodyweight-good-morning',45],['air-squat',45]].map(([id,reps])=>({id,reps,sets:1,type:'time',rest:0,kg:0,warm:true}));
const target=(id,reps,kg=0,rest=60,sets=2)=>({id,reps,kg,rest,sets,type:catalog[id].type});
const video=id=>({...target(id,catalog[id].duration,0,0,1),type:'video'});
const plans=[{id:'essential-foundation-v1',category:categories[0],name:'Essential Foundation',weeks:2,frequency:3,duration:'30–35 min',sessions:Array.from({length:6},(_,i)=>{const w=Math.floor(i/3),j=i%3;const strength=[
[target('air-squat',w?15:12),target('romanian-deadlift',w?12:10,5,90),target('reverse-lunge',w?10:8,2),target('single-leg-calf-raise',w?15:12),video('1f8yoFFdkcY')],
[target('push-up',w?10:8),target('barbell-bent-over-row',w?12:10,5,90),target('pull-up',w?4:3,0,90),target('side-plank',w?30:20),video('qpeIfg3kxpE')],
[target('split-squat',w?10:8,2),target('single-leg-romanian-deadlift',w?10:8,2),target('glute-bridge',w?15:12),target('dumbbell-shoulder-press',w?12:10,2),target('dead-bug',w?10:8),target('bird-dog',w?10:8)]
][j];return {id:'w'+(w+1)+'-'+['a','b','c'][j],week:w+1,letter:['A','B','C'][j],name:['Lower Body & Core','Upper Body & Core','Functional Strength'][j],items:[...warm,...strength]};})}];
const difficulty=['Too easy','Easy','Just right','Hard','Too hard'];
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
function empty(){return {schema:3,profile:{name:'',goals:['Strength']},equipment:{bar:false,barMass:null,plates:[],db:[],pullup:false,handles:false,band:false,gripper:false,kettlebell:[]},prefs:{autoRest:true,sound:true,units:'kg'},runs:[],active:null,favorites:[],standalone:[],individual:[],legacy:null,dismissed:[],accepted:{}}}
function valid(s){
 const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x),num=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0,txt=x=>typeof x==='string',id=x=>txt(x)&&/^[a-zA-Z0-9_-]{1,100}$/.test(x),weights=x=>Array.isArray(x)&&x.length<=12&&x.every(v=>num(v)&&v>0);
 if(!obj(s)||s.schema!==3||!obj(s.profile)||!txt(s.profile.name)||!Array.isArray(s.profile.goals)||!s.profile.goals.every(txt)||!obj(s.equipment)||!weights(s.equipment.plates)||!weights(s.equipment.db)||!weights(s.equipment.kettlebell||[])||!obj(s.prefs)||!Array.isArray(s.runs)||!Array.isArray(s.favorites)||!s.favorites.every(x=>E.some(e=>e.id===x))||!Array.isArray(s.standalone)||!s.standalone.every(v=>obj(v)&&V.some(x=>x.id===v.id)&&num(v.minutes)&&txt(v.date)&&txt(v.feedback))||!Array.isArray(s.dismissed)||!s.dismissed.every(txt)||!obj(s.accepted))return false;
 if(s.individual!==undefined&&(!Array.isArray(s.individual)||!s.individual.every(e=>obj(e)&&id(e.id)&&E.some(x=>x.id===e.exerciseId&&x.type===e.type)&&txt(e.date)&&Number.isFinite(Date.parse(e.date))&&txt(e.feedback)&&typeof e.pain==='boolean'&&txt(e.notes)&&Array.isArray(e.sets)&&e.sets.length>0&&e.sets.every(x=>obj(x)&&num(x.reps)&&num(x.other)&&num(x.kg)&&x.done===true))))return false;
 if(s.legacy!==null&&s.legacy!==undefined&&!validLegacy(s.legacy))return false;
 if(s.active!==null&&!s.runs.some(r=>r?.id===s.active))return false;
 if(new Set(s.runs.map(r=>r?.id)).size!==s.runs.length)return false;
 if(!Object.entries(s.accepted).every(([k,v])=>catalog[k]&&obj(v)&&num(v.kg)&&num(v.reps)))return false;
 return s.runs.every(r=>{const p=plans.find(x=>x.id===r?.planId);if(!obj(r)||!id(r.id)||!p||!obj(r.sessions)||!obj(r.dates))return false;return Object.entries(r.sessions).every(([k,l])=>{const w=p.sessions.find(x=>x.id===k);if(!w||!obj(l)||!obj(l.entries)||!Number.isInteger(l.cursor)||l.cursor<0||l.cursor>=w.items.length||!num(l.minutes)||typeof l.done!=='boolean')return false;return Object.entries(l.entries).every(([i,e])=>{const t=w.items[Number(i)];return /^\d+$/.test(i)&&t&&obj(e)&&e.exerciseId===t.id&&e.type===t.type&&(e.target===undefined||(obj(e.target)&&num(e.target.reps)&&num(e.target.kg)&&Number.isInteger(e.target.sets)&&e.target.sets>0))&&Array.isArray(e.sets)&&e.sets.length>0&&e.sets.every(x=>obj(x)&&num(x.reps)&&num(x.other)&&num(x.kg)&&typeof x.done==='boolean')})})})
}
function activate(s,id){const p=plans.find(x=>x.id===id);if(!p)throw Error('Unknown plan');const run={id:uid(),planId:id,startedAt:new Date().toISOString(),sessions:{},dates:{}};s.runs.push(run);s.active=run.id;return run}
function current(s){return s.runs.find(r=>r.id===s.active)||null}
function planOf(r){return plans.find(p=>p.id===r?.planId)}
function nextSession(r){return planOf(r)?.sessions.find(x=>!r.sessions[x.id]?.done)||null}
function initSession(r,id){const p=planOf(r),w=p?.sessions.find(x=>x.id===id);if(!w)throw Error('Unknown workout');return r.sessions[id]??={startedAt:new Date().toISOString(),cursor:0,entries:{},checkin:null,done:false,minutes:0,feedback:'',energy:'',pain:false,notes:''}}
function initEntry(s,r,w,l,i){const t=w.items[i];if(!t)throw Error('Unknown exercise');const key=String(i);if(!l.entries[key]){const override=s.accepted[t.id];let kg=t.kg,reps=t.reps;const last=history(s,t.id).at(-1),ready=l.checkin?.energy!=='Low'&&!['Moderate','Strong'].includes(l.checkin?.soreness)&&l.checkin?.cycling!=='Hard'&&!last?.pain&&!['Hard','Too hard'].includes(last?.feedback);if(!t.warm&&t.type!=='video'&&override&&ready){kg=override.kg??kg;reps=override.reps??reps;}l.entries[key]={exerciseId:t.id,type:t.type,warm:!!t.warm,target:{reps,kg,sets:t.sets},sets:Array.from({length:t.sets},()=>({reps,other:reps,kg,done:false})),feedback:'',pain:false,notes:''}}return l.entries[key]}
function history(s,id){const out=(s.individual||[]).filter(e=>e.exerciseId===id).map(e=>({...e,workout:'Individual exercise',runId:null,sessionId:e.id}));for(const r of s.runs){const p=planOf(r);for(const w of p.sessions){const l=r.sessions[w.id];if(!l?.done)continue;for(const e of Object.values(l.entries)){if(e.exerciseId!==id||e.warm||!e.sets.some(x=>x.done))continue;out.push({...e,date:l.completedAt||l.startedAt,workout:w.name,runId:r.id,sessionId:w.id,pain:e.pain||l.pain})}}}return out.sort((a,b)=>String(a.date).localeCompare(String(b.date)))}
function available(s,e){if(e.equipment==='db')return [0,...s.equipment.db.map(Number).filter(x=>Number.isFinite(x)&&x>0)].sort((a,b)=>a-b);if(e.equipment==='bar'&&s.equipment.bar){let values=[0];for(const plate of s.equipment.plates.map(Number).filter(x=>x>0&&Number.isFinite(x)).slice(0,12))values=[...values,...values.map(v=>Math.round((v+2*plate)*100)/100)];return [...new Set(values)].sort((a,b)=>a-b)}return [0]}
function recommendations(s){const out=[];for(const e of E){const h=history(s,e.id);if(h.length<2)continue;const last=h.slice(-2),a=last[1];if(last.some(x=>x.pain||x.feedback==='Too hard'||x.feedback==='Hard')){out.push({id:e.id+'-recovery',exercise:e.id,kind:'recovery',text:'Recent difficulty or discomfort reported. Do not increase load; review technique, volume and recovery.'});continue}if(!last.every(x=>['Easy','Too easy'].includes(x.feedback)&&x.sets.length&&x.sets.every(y=>y.done)))continue;const weights=a.sets.map(x=>Number(x.kg)||0),kg=Math.max(...weights),reps=Math.min(...a.sets.map(x=>Math.min(Number(x.reps)||0, e.type==='weightedSides'||e.type==='sides'||e.type==='timedsides'?Number(x.other)||0:Infinity)));const weighted=['bar','db'].includes(e.equipment)&&['weight','alternating','weightedSides'].includes(e.type);const next=available(s,e).find(x=>x>kg);if(weighted&&next!==undefined&&next-kg<=Math.max(2,kg*.25)){out.push({id:e.id+'-load-'+next,exercise:e.id,kind:'progress',kg:next,reps,text:'Two recent completed performances were rated Easy or Too easy. Your equipment allows a small load increase. Only progress if technique and recovery are good.'});}else if(reps<(e.type==='timedsides'?45:15)){out.push({id:e.id+'-reps-'+(reps+(e.type==='timedsides'?5:1)),exercise:e.id,kind:'progress',kg,reps:reps+(e.type==='timedsides'?5:1),text:'Two recent completed performances were rated Easy or Too easy. Increase repetitions or hold time gradually; no suitable small load increase is available (or this is a bodyweight exercise).'});}else if(weighted&&kg>0&&(e.equipment==='db'?s.equipment.db.length:s.equipment.bar)){out.push({id:e.id+'-equipment-'+kg,exercise:e.id,kind:'equipment',text:'You repeatedly completed the exercise easily at '+kg+' kg and no suitable small increase is available. Consider '+(e.equipment==='db'?'a heavier pair or adjustable dumbbells with small increments.':'compatible paired plates allowing smaller load increments.')+' Only buy if needed.'});}}
return out.filter(x=>!s.dismissed.includes(x.id))}
function validLegacy(l){return !!l&&typeof l==='object'&&!Array.isArray(l)&&!!l.logs&&typeof l.logs==='object'&&!Array.isArray(l.logs)&&Object.entries(l.logs).every(([k,v])=>/^(?:[0-9]|1[0-4])$/.test(k)&&!!v&&typeof v==='object'&&!Array.isArray(v));}
function importLegacy(s,l){if(!validLegacy(l))throw Error('Invalid legacy backup');s.legacy=JSON.parse(JSON.stringify(l));return s}
const api={E,V,catalog,categories,plans,difficulty,uid,empty,valid,activate,current,planOf,nextSession,initSession,initEntry,history,available,recommendations,importLegacy};root.SR3=api;
})(globalThis);