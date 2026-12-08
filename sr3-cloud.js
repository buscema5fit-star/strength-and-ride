/* Dedicated v3 revision-controlled sync. No writes to the v2 RPC or storage. */
(function(){
'use strict';
const A=window.SRApp,M=window.SR3,esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let client,user=null,busy=false,conflict=null,generation=0,timer,status='Guest · Local',error='';
const metadataKey=()=>A.getKey()+'-sync';
function meta(){try{return JSON.parse(localStorage.getItem(metadataKey()))||{revision:null,dirty:false,serial:0}}catch{return {revision:null,dirty:false,serial:0}}}
function write(m){localStorage.setItem(metadataKey(),JSON.stringify(m))}
function valid(g,k,id){return generation===g&&A.getKey()===k&&user?.id===id}
function stateSummary(s){return s?String(s.runs?.length||0)+' plans · '+(s.runs||[]).reduce((n,r)=>n+Object.values(r.sessions||{}).filter(l=>l.done).length,0)+' completed sessions':'Empty cloud state'}
function panel(){const el=document.getElementById('sync-indicator');if(el)el.textContent=status;const p=document.getElementById('cloud-panel');if(!p)return;p.innerHTML=user?'<p><strong>'+esc(user.user_metadata?.full_name||user.email)+'</strong></p><p>'+esc(status)+(error?' · '+esc(error):'')+'</p><div class="actionline"><button class="outline" onclick="SRCloud.run()">Retry sync</button><button class="quiet" onclick="SRCloud.logout()">Sign out</button></div>'+(conflict?'<div class="card peach"><h3>Synchronization conflict</h3><p>Local: '+esc(stateSummary(A.getState()))+'</p><p>Cloud: '+esc(stateSummary(conflict.state))+' · revision '+conflict.revision+'</p><p>Choose an entire version. A recovery backup is saved before replacement.</p><div class="actionline"><button class="outline" onclick="SRCloud.exportLocal()">Export local</button><button class="outline" onclick="SRCloud.exportCloud()">Export cloud</button></div><button class="primary wide" onclick="SRCloud.resolve(\'cloud\')">Keep cloud version</button><p><button class="outline wide" onclick="SRCloud.resolve(\'local\')">Keep local version</button></p></div>':'')+'<p><button class="outline" onclick="SRCloud.exportRecovery()">Export last conflict backup</button></p><p><button class="outline" onclick="SRCloud.importV2()">Archive v2 cloud history</button></p>':'<p>Guest mode · data stays on this device.</p><p class="muted">Sign in to your own account when the 3.0 cloud migration and redirect configuration are ready.</p><button class="primary" '+(!client?'disabled':'')+' onclick="SRCloud.login()">Sign in with Google</button>'}
function show(s,e=''){status=s;error=e;panel()}
function queue(){clearTimeout(timer);timer=setTimeout(run,900)}
function changed(){if(!user)return;try{const m=meta();write({...m,dirty:true,serial:(m.serial||0)+1});show(conflict?'Conflict detected':'Saved locally · pending');queue()}catch(e){show('Sync metadata unavailable',e.message)}}
async function rpc(args={}){const {data,error}=await client.rpc('sr3_sync',args);if(error)throw error;if(!data||!Number.isSafeInteger(data.revision)||data.revision<0||(data.state!==null&&!M.valid(data.state)))throw Error('Unexpected cloud response');return data}
function mark(r){conflict=JSON.parse(JSON.stringify(r));show('Conflict detected');A.note('Synchronization conflict. Open Settings → Account & synchronization to review both versions.')}
async function run(){
 if(!user||!client)return;if(!navigator.onLine){show('Offline · Local');return}if(busy){queue();return}
 const g=generation,k=A.getKey(),id=user.id;busy=true;
 try{
  show(conflict?'Conflict detected':'Synchronizing…');const remote=await rpc();if(!valid(g,k,id))return;
  let m=meta();const local=A.getState(),has=local.runs.length||local.standalone.length||local.profile.name||local.legacy||local.favorites.length||local.equipment.db.length||local.equipment.bar||m.dirty;
  if(m.revision===null){
   if(has&&remote.revision>0){mark(remote);return}
   if(remote.revision===0){m={...m,revision:0,dirty:!!has};write(m)}
  }
  if(m.dirty){
   if(m.revision!==remote.revision){mark(remote);return}
   const serial=m.serial||0,result=await rpc({p_expected:m.revision,p_state:JSON.parse(JSON.stringify(local))});if(!valid(g,k,id))return;
   if(!result.accepted){mark(result);return}
   const latest=meta();write({...latest,revision:result.revision,dirty:(latest.serial||0)!==serial});
   if(meta().dirty){queue();return}
  }else if(m.revision!==remote.revision&&remote.state){
   if(document.activeElement?.matches('input,textarea,select')){queue();return}
   A.applyRemote(remote.state);write({...m,revision:remote.revision,dirty:false})
  }
  conflict=null;show('Synchronized');
 }catch(e){if(valid(g,k,id))show('Saved locally · sync unavailable',e.message||String(e))}
 finally{busy=false;panel()}
}
function download(s,n){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(s,null,2)],{type:'application/json'}));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function exportLocal(){download(A.getState(),'sr3-local.json')}
function exportCloud(){if(conflict)download(conflict.state,'sr3-cloud.json')}
function exportRecovery(){try{const b=JSON.parse(localStorage.getItem(A.getKey()+'-conflict-backup'));if(b)download(b,'sr3-conflict-recovery.json');else alert('No recovery backup.')}catch{alert('No recovery backup.')}}
async function resolve(choice){if(!conflict||busy||!user||!navigator.onLine||!['cloud','local'].includes(choice))return;if(!confirm('Keep the entire '+choice+' version? Both versions will be backed up locally.'))return;const g=generation,k=A.getKey(),id=user.id,m=meta(),seen=conflict.revision,local=JSON.parse(JSON.stringify(A.getState()));busy=true;
 try{const r=await rpc();if(!valid(g,k,id))return;if(r.revision!==seen||meta().serial!==m.serial){mark(r);return}localStorage.setItem(k+'-conflict-backup',JSON.stringify({local,cloud:r.state,revision:r.revision,date:new Date().toISOString()}));if(choice==='cloud'){A.applyRemote(r.state||M.empty());write({...m,revision:r.revision,dirty:false})}else{const x=await rpc({p_expected:r.revision,p_state:local});if(!valid(g,k,id))return;if(!x.accepted){mark(x);return}const latest=meta();write({...latest,revision:x.revision,dirty:latest.serial!==m.serial});if(meta().dirty)queue()}conflict=null;A.note('');show('Synchronized')}catch(e){if(valid(g,k,id))show('Resolution unavailable',e.message)}finally{busy=false;panel()}}
async function importV2(){if(!user||!client||!navigator.onLine)return;if(!confirm('Read your old cloud history and archive it in 3.0? The old app will not be changed.'))return;const g=generation,k=A.getKey(),id=user.id;try{const {data,error}=await client.rpc('sr_sync',{});if(error)throw error;if(!valid(g,k,id))return;const s=JSON.parse(JSON.stringify(A.getState()));M.importLegacy(s,data.state);A.applyRemote(s);changed();A.note('Legacy history archived. It remains separate from new exercise trends.')}catch(e){A.note('Archive unavailable: '+e.message)}}
async function login(){if(!client)return;if(location.protocol!=='https:'){A.note('Google sign-in requires the hosted HTTPS release.');return}const redirect=location.origin+location.pathname;const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:redirect}});if(error)A.note(error.message)}
async function logout(){if(!client)return;if(meta().dirty&&!confirm('There are unsynchronized local changes. Sign out anyway? They remain in this account’s local storage.'))return;const {error}=await client.auth.signOut({scope:'local'});if(error)A.note(error.message)}
function account(session){const u=session?.user||null;if(u?.id!==user?.id){generation++;conflict=null;user=u;A.switchProfile(u)}else user=u;if(user){show('Checking cloud…');queue()}else show('Guest · Local')}
window.SRCloud={changed,run,panel,resolve,login,logout,exportLocal,exportCloud,exportRecovery,importV2};
window.addEventListener('online',queue);window.addEventListener('offline',()=>show(user?'Offline · Local':'Guest · Local'));setInterval(()=>{if(user)run()},30000);
(async()=>{try{if(!window.supabase)throw Error('SDK unavailable');client=window.supabase.createClient('https://yovpygbsewewnmtlblvp.supabase.co','sb_publishable_MMl8qr9t8AfZWPWf-64tQQ_5bldC4Fk');const {data,error}=await client.auth.getSession();if(error)throw error;account(data.session);client.auth.onAuthStateChange((_event,s)=>setTimeout(()=>account(s),0))}catch(e){show('Guest · Local',e.message)}})();
})();