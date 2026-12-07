/* Strength & Ride – approved Exercise Library V1. Public assets only. */
window.srLibrary=(()=>{
 const catalog=[["air-squat","Air Squat"],["romanian-deadlift","Romanian Deadlift (RDL)"],["reverse-lunge","Reverse Lunge (Alternating)"],["single-leg-calf-raise","Single-Leg Calf Raise"],["push-up","Push-up"],["barbell-bent-over-row","Barbell Bent-over Row"],["pull-up","Pull-up"],["side-plank","Side Plank – Hip Dips"],["split-squat","Split Squat"],["single-leg-romanian-deadlift","Single-Leg Romanian Deadlift"],["glute-bridge","Glute Bridge"],["dumbbell-shoulder-press","Dumbbell Shoulder Press"],["dead-bug","Dead Bug"],["bird-dog","Bird Dog"],["marching-in-place","Marching in Place"],["arm-circles","Arm Circles"],["hip-circles","Hip Circles"],["cat-cow","Cat-Cow"],["bodyweight-good-morning","Bodyweight Good Morning"]];
 const asset=(slug,ext)=>'./exercise-assets-v1/'+slug+'.'+ext;
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const pair=(slug,qualifier='')=>'<div class="sr-demo-actions"><button type="button" onclick="srLibrary.open(\''+slug+'\',\'png\')">View instructions'+qualifier+'</button><button type="button" class="primary" onclick="srLibrary.open(\''+slug+'\',\'gif\')">Watch a demonstration'+qualifier+'</button></div>';
 function training(name){
   const mapping={'Air Squats':'air-squat','Push-ups':'push-up','Pull-ups / Lat Pulldown':'pull-up'};
   const slug=mapping[name];if(!slug)return '';
   return (name==='Pull-ups / Lat Pulldown'?'<p class="muted">Pull-up demonstration only; lat pulldown is a different exercise.</p>':'')+pair(slug,name==='Pull-ups / Lat Pulldown'?' (Pull-up)':'');
 }
 function render(tips){
   return '<h1>Exercise library</h1><p>19 approved exercises · V1</p><div class="card"><button type="button" onclick="srLibrary.checkOffline()">Check offline availability</button><p id="sr-offline-status" class="muted" role="status">Open the updated app online to install the exercise files.</p></div>'+catalog.map(([slug,name],i)=>'<section class="card"><small>EXERCISE '+String(i+1).padStart(2,'0')+' / 19</small><h2>'+escape(name)+'</h2>'+pair(slug)+'</section>').join('')+'<h2>Existing training-plan guidance</h2>'+Object.entries(tips).map(([a,b])=>'<section class="card"><h2>'+escape(a)+'</h2><p>'+escape(b)+'</p>'+training(a)+'</section>').join('');
 }
 let modal=null;
 function open(slug,ext){
   const item=catalog.find(x=>x[0]===slug);if(!item||!['png','gif'].includes(ext))return;
   if(!modal){
     modal=document.createElement('dialog');modal.className='sr-demo-modal';modal.setAttribute('aria-labelledby','sr-demo-title');
     modal.innerHTML='<div class="sr-demo-head"><h2 id="sr-demo-title"></h2><button type="button" aria-label="Close demonstration">Close</button></div><div class="sr-demo-content"></div>';
     modal.querySelector('button').onclick=()=>modal.close();
     modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
     modal.addEventListener('close',()=>{modal.querySelector('.sr-demo-content').replaceChildren()});
     document.body.append(modal);
   }
   modal.querySelector('h2').textContent=item[1]+(ext==='gif'?' · Demonstration':' · Instructions');
   const body=modal.querySelector('.sr-demo-content');body.replaceChildren();
   const status=document.createElement('p');status.setAttribute('role','status');status.textContent='Loading…';
   const img=document.createElement('img');img.alt=item[1]+(ext==='gif'?' animated demonstration':' exercise instructions');img.hidden=true;
   img.onload=()=>{img.hidden=false;status.remove()};
   img.onerror=()=>{status.textContent='This exercise file is unavailable. Open online and try again.'};
   body.append(status,img);img.src=asset(slug,ext);
   if(!modal.open)modal.showModal();
 }
 async function checkOffline(){
   const status=document.getElementById('sr-offline-status');if(!status)return;
   status.textContent='Checking…';
   try{
     const cacheName='sr-v220-library-v1';
     if(!window.caches||!(await caches.has(cacheName))){status.textContent='Offline library not installed yet. Open online and reload after the update.';return}
     const cache=await caches.open(cacheName);
     const paths=catalog.flatMap(([slug])=>[asset(slug,'gif'),asset(slug,'png')]);
     const hits=await Promise.all(paths.map(p=>cache.match(new URL(p,location.href).href)));
     const n=hits.filter(Boolean).length;
     status.textContent=n===paths.length?'All 19 exercises are available offline on this device.':n+'/'+paths.length+' exercise files cached. Open online and try again.';
   }catch(e){status.textContent='Offline availability could not be checked.'}
 }
 return {render,training,open,checkOffline};
})();
