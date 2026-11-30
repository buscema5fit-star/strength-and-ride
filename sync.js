const cloud = (()=>{
 let busy=false, timer, generation=0;
 const copy=x=>JSON.parse(JSON.stringify(x));
 const metaKey=()=>storageKey+'-sync';
 function read(){try{return JSON.parse(localStorage.getItem(metaKey()))||{revision:null,dirty:false}}catch{return {revision:null,dirty:false}}}
 function write(m){localStorage.setItem(metaKey(),JSON.stringify(m))}
 function status(s){const el=document.getElementById('sync-status');if(el)el.textContent=s}
 function changed(){if(!activeUser)return;try{let m=read();m.dirty=true;m.serial=(m.serial||0)+1;write(m);status('Changes saved locally · pending sync');queue()}catch(e){status('Sync metadata unavailable · export backup')}}
 function queue(){clearTimeout(timer);timer=setTimeout(run,800)}
 function accountChanged(){generation++;queue()}
 async function run(){
  if(!activeUser||!client)return;if(!navigator.onLine){status('Offline · changes saved locally');return}if(busy){queue();return}
  const g=generation, key=storageKey;let m=read();busy=true;
  const valid=()=>g===generation&&key===storageKey;
  try{
   status('Synchronizing…');
   const call=async(args)=>{const {data:result,error}=await client.rpc('sr_sync',args);if(error)throw error;return result};
   let remote=await call({});if(!valid())return;
   m=read();
   if(m.revision===null){
    const localHas=!!data.start||Object.values(data.dates||{}).some(Boolean)||Object.values(data.logs||{}).some(l=>l.done||l.minutes||l.notes||Object.keys(l.sets||{}).length);
    if(localHas&&remote.revision>0){status('Conflict · local and cloud data retained');return}
    m.revision=localHas?remote.revision:null;m.dirty=localHas;write(m);
   }
   if(m.dirty){
    if(m.revision!==remote.revision){status('Conflict · local and cloud data retained');return}
    const serial=m.serial||0;const snapshot=copy(data);snapshot.exerciseNames=names;
    remote=await call({p_expected:m.revision,p_state:snapshot});if(!valid())return;
    if(!remote.accepted){status('Conflict · local and cloud data retained');return}
    const latest=read();latest.revision=remote.revision;latest.dirty=(latest.serial||0)!==serial;write(latest);
    if(latest.dirty){queue();return}
   }else if(m.revision!==remote.revision||m.revision===0||!localStorage.getItem(key)){
    if(document.activeElement?.matches('input,textarea,select')){queue();return}
    data=remote.state;localStorage.setItem(key,JSON.stringify(data));m.revision=remote.revision;write(m);render();
   }
   status('All data synchronized');
  }catch(e){if(valid())status('Sync error · '+e.message)}finally{busy=false}
 }
 window.addEventListener('online',queue);window.addEventListener('offline',()=>status('Offline · changes saved locally'));setInterval(()=>{if(activeUser)run()},30000);
 return {changed,accountChanged,run};
})();
