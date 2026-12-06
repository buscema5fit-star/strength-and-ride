const cloud = (()=>{
 let busy=false,timer,generation=0,conflict=null;
 const copy=x=>JSON.parse(JSON.stringify(x));
 const metaKey=()=>storageKey+'-sync';
 const conflictText='Conflict · local and cloud data retained';
 const read=()=>{try{return JSON.parse(localStorage.getItem(metaKey()))||{revision:null,dirty:false}}catch{return {revision:null,dirty:false}}};
 function write(m){localStorage.setItem(metaKey(),JSON.stringify(m))}
 const serial=()=>read().serial||0;
 const valid=(g,k,u)=>g===generation&&k===storageKey&&u===activeUser?.id;
 function summary(s){const logs=Object.values(s.logs||{});return `Start: ${s.start||'Not set'} · ${logs.filter(l=>l.done).length}/15 completed · ${logs.reduce((n,l)=>n+Object.values(l.sets||{}).reduce((a,b)=>a+b.length,0),0)} recorded sets`}
 function panel(){
  const el=document.getElementById('sync-conflict');if(!el)return;
  el.hidden=!conflict;if(!conflict)return;
  document.getElementById('sync-local-summary').textContent=summary(data);
  document.getElementById('sync-cloud-summary').textContent=summary(conflict.state)+' · revision '+conflict.revision;
  for(const b of el.querySelectorAll('button'))b.disabled=busy||(!navigator.onLine&&b.dataset.resolve==='yes');
 }
 function status(s){const el=document.getElementById('sync-status');if(el)el.textContent=s;panel()}
 function mark(remote){conflict=copy(remote);status(conflictText)}
 function changed(){if(!activeUser)return;try{let m=read();m.dirty=true;m.serial=(m.serial||0)+1;write(m);status(conflict?conflictText:'Changes saved locally · pending sync');queue()}catch(e){status('Sync metadata unavailable · export backup')}}
 function queue(){clearTimeout(timer);timer=setTimeout(run,800)}
 function accountChanged(){generation++;conflict=null;queue()}
 async function call(args){const {data:result,error}=await client.rpc('sr_sync',args);if(error)throw error;if(!result||!Number.isSafeInteger(result.revision)||!result.state||!result.state.logs||!result.state.dates)throw Error('Invalid cloud response');return result}
 function apply(remote){
  const state=copy(remote.state),m=read();
  // Store data first. A failure to write metadata leaves the previous revision, not a false success.
  localStorage.setItem(storageKey,JSON.stringify(state));
  write({...m,revision:remote.revision,dirty:false});
  data=state;selected=next();ex=0;render();
 }
 function download(s,filename){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(s,null,2)],{type:'application/json'}));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
 function exportLocal(){download(copy(data),'strength-ride-local-backup.json')}
 function exportCloud(){if(conflict)download(copy(conflict.state),'strength-ride-cloud-backup.json')}
 function backup(local,remote){
  const b={createdAt:new Date().toISOString(),local:copy(local),cloud:copy(remote.state),cloudRevision:remote.revision,localMeta:read()};
  localStorage.setItem(storageKey+'-conflict-backup',JSON.stringify(b));
  if(!localStorage.getItem(storageKey+'-conflict-backup'))throw Error('Backup unavailable');
 }
 function exportRecovery(){const raw=localStorage.getItem(storageKey+'-conflict-backup');if(!raw){alert('No saved conflict backup on this device.');return}download(JSON.parse(raw),'strength-ride-conflict-backup.json')}
 async function resolve(choice){
  if(!activeUser||!client||!conflict||busy||!navigator.onLine)return;
  if(choice!=='cloud'&&choice!=='local')return;
  const reviewed=copy(conflict),g=generation,k=storageKey,u=activeUser.id,atSerial=serial(),local=copy(data);
  if(!confirm(choice==='cloud'?'Keep the entire cloud version? Local changes will be replaced. A recovery backup of both versions will be saved on this device.':'Keep the entire local version? This replaces cloud data for this plan, including workout results. A recovery backup of both versions will be saved on this device.'))return;
  busy=true;status('Checking conflict…');
  try{
   let remote=await call({});if(!valid(g,k,u))return;
   if(remote.revision!==reviewed.revision||serial()!==atSerial){mark(remote);alert('Data changed since review. Please review the conflict again.');return}
   backup(local,remote);
   if(choice==='local'){
    const snapshot=copy(local);snapshot.exerciseNames=names;
    remote=await call({p_expected:remote.revision,p_state:snapshot});if(!valid(g,k,u))return;
    if(!remote.accepted){mark(remote);return}
    const m=read();write({...m,revision:remote.revision,dirty:serial()!==atSerial});
    conflict=null;
    if(read().dirty){status('Changes saved locally · pending sync');queue();return}
   }else{
    if(serial()!==atSerial){mark(remote);return}
    apply(remote);conflict=null;
   }
   status('All data synchronized');
  }catch(e){if(valid(g,k,u))status('Resolution error · '+e.message)}finally{busy=false;panel()}
 }
 function exportResetBackup(){const raw=localStorage.getItem(storageKey+'-reset-backup');if(!raw){alert('No reset backup on this device.');return}download(JSON.parse(raw),'strength-ride-reset-backup.json')}
 async function resetProgress(){
  if(!activeUser||!client||!navigator.onLine||busy||conflict||read().dirty||read().revision===null){alert('Sign in and synchronize online before resetting. Resolve any conflicts first.');return}
  if(!confirm('Reset all recorded training results for this plan on all devices? Your account and scheduled dates will remain. A recovery backup will be saved first.'))return;
  const g=generation,k=storageKey,u=activeUser.id,atSerial=serial(),local=copy(data);busy=true;status('Checking reset…');
  try{
   let remote=await call({});if(!valid(g,k,u))return;
   if(remote.revision!==read().revision||serial()!==atSerial||read().dirty){mark(remote);return}
   localStorage.setItem(k+'-reset-backup',JSON.stringify(local));
   if(localStorage.getItem(k+'-reset-backup')!==JSON.stringify(local))throw Error('Reset backup unavailable');
   const snapshot={start:local.start,dates:copy(local.dates||{}),logs:{},exerciseNames:names};
   status('Resetting training progress…');
   remote=await call({p_expected:remote.revision,p_state:snapshot});if(!valid(g,k,u))return;
   if(!remote.accepted||serial()!==atSerial){mark(remote);return}
   apply(remote);conflict=null;deadline=0;go('Today');status('All data synchronized');
  }catch(e){if(valid(g,k,u))status('Reset error · '+e.message+' · check cloud before retrying')}finally{busy=false;panel()}
 }
 async function run(){
  if(!activeUser||!client)return;if(!navigator.onLine){status('Offline · changes saved locally');return}if(busy){queue();return}
  const g=generation,k=storageKey,u=activeUser.id;let m=read();busy=true;
  try{
   status(conflict?conflictText:'Synchronizing…');
   let remote=await call({});if(!valid(g,k,u))return;
   m=read();
   if(m.revision===null){
    const localHas=!!data.start||Object.values(data.dates||{}).some(Boolean)||Object.values(data.logs||{}).some(l=>l.done||l.minutes||l.notes||Object.keys(l.sets||{}).length);
    if(localHas&&remote.revision>0){mark(remote);return}
    m.revision=localHas?remote.revision:null;m.dirty=localHas;write(m);
   }
   if(m.dirty){
    if(m.revision!==remote.revision){mark(remote);return}
    const sentSerial=serial(),snapshot=copy(data);snapshot.exerciseNames=names;
    remote=await call({p_expected:m.revision,p_state:snapshot});if(!valid(g,k,u))return;
    if(!remote.accepted){mark(remote);return}
    const latest=read();latest.revision=remote.revision;latest.dirty=serial()!==sentSerial;write(latest);
    if(latest.dirty){queue();return}
   }else if(m.revision!==remote.revision||m.revision===0||!localStorage.getItem(k)){
    if(document.activeElement?.matches('input,textarea,select')){queue();return}
    apply(remote);
   }
   conflict=null;status('All data synchronized');
  }catch(e){if(valid(g,k,u))status('Sync error · '+e.message)}finally{busy=false;panel()}
 }
 window.addEventListener('online',queue);window.addEventListener('offline',()=>status('Offline · changes saved locally'));setInterval(()=>{if(activeUser)run()},30000);
 return {version:'2.1.3',changed,accountChanged,run,resetProgress,exportResetBackup,resolve,exportLocal,exportCloud,exportRecovery,panel};
})();
