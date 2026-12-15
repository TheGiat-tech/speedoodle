'use strict';
(function(){
 const $=id=>document.getElementById(id), stability=document.body.dataset.tool==='stability', D=SpeedoodleDiagnostics;
 let run=null, samples=[], phases=[], lastDownload=null, phase='stability';
 const delay=(ms,signal)=>new Promise(resolve=>{if(signal.aborted)return resolve();const done=()=>{clearTimeout(t);signal.removeEventListener('abort',done);resolve()};const t=setTimeout(done,ms);signal.addEventListener('abort',done,{once:true});});
 async function request(path,opts,signal,timeout=4000){
  if(signal.aborted)throw Error('Stopped');const ctl=new AbortController(),abort=()=>ctl.abort();
  signal.addEventListener('abort',abort,{once:true});const timer=setTimeout(abort,timeout);
  try{const response=await fetch(path,{...opts,signal:ctl.signal,cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'});
   if(!response.ok)throw Error('HTTP '+response.status);return await response.arrayBuffer();
  }finally{clearTimeout(timer);signal.removeEventListener('abort',abort);}
 }
 async function probe(signal,started){
  const t=performance.now();let ms=null;
  try{const bytes=await request('/api/diagnostic-probe',{},signal,3500);if(bytes.byteLength===16)ms=performance.now()-t;}catch{}
  if(signal.aborted)return null;return {time:(t-started)/1000,ms,phase};
 }
 const fmt=v=>v===null?'—':v.toFixed(1)+' ms';
 function draw(data){
  const canvas=$('chart'),c=canvas.getContext('2d');if(!c)return;const w=canvas.width,h=canvas.height;
  c.clearRect(0,0,w,h);const top=12,bottom=h-25,left=55,right=w-12,max=Math.max(50,...data.filter(x=>x.ms!==null).map(x=>x.ms)),end=Math.max(1,stability?Number($('duration').value):data.at(-1)?.time||1);
  c.font='12px system-ui';c.strokeStyle='#475569';c.fillStyle='#d1d9e6';
  for(let i=0;i<=4;i++){const y=bottom-(bottom-top)*i/4;c.beginPath();c.moveTo(left,y);c.lineTo(right,y);c.stroke();c.fillText(Math.round(max*i/4)+' ms',1,y);}
  c.fillText('0 s',left,h-6);c.fillText(Math.round(end)+' s',right-40,h-6);
  let prev=null;
  for(const x of data){const px=left+(right-left)*Math.min(1,x.time/end);if(x.ms===null){c.fillStyle='#ff738a';c.fillRect(px-2,top,4,10);prev=null;continue;}
   const py=bottom-(bottom-top)*x.ms/max;c.strokeStyle='#5ce3d4';c.fillStyle='#5ce3d4';
   if(prev){c.beginPath();c.moveTo(prev[0],prev[1]);c.lineTo(px,py);c.stroke()}c.fillRect(px-1,py-1,3,3);prev=[px,py];}
 }
 function display(){const s=D.summary(samples);$('results').textContent='Completed requests: '+s.attempts+' | Successful: '+s.success+' | Failed/timeouts: '+s.failures+'\nMedian: '+fmt(s.median)+' | p95: '+fmt(s.p95)+' | Max: '+fmt(s.max)+'\nMean adjacent HTTP delay variation: '+fmt(s.variation);draw(samples);}
 async function collect(signal,started,until,target,interval){
  while(!signal.aborted&&performance.now()<until){
   const t=performance.now(),sample=await probe(signal,started);if(!sample)break;target.push(sample);display();
   await delay(Math.max(0,Math.min(interval-(performance.now()-t),until-performance.now())),signal);
  }
 }
 async function load(signal,kind,until){
  let bytes=0,errors=0,issued=0;const chunk=1024*1024,body=new Uint8Array(chunk);
  const start=performance.now();
  await Promise.all(Array.from({length:4},async()=>{while(!signal.aborted&&performance.now()<until&&issued<24){
   issued++;try{
    const data=kind==='download'?await request('/api/diagnostic-probe?load=1',{},signal):await request('/api/upload',{method:'POST',headers:{'Content-Type':'application/octet-stream'},body},signal);
    if(kind==='download'&&data.byteLength!==chunk)throw Error('Unexpected length');
    bytes+=chunk;
   }catch{if(!signal.aborted)errors++;}
  }}));
  return {bytes,errors,issued,mbps:bytes*8/Math.max(1,performance.now()-start)/1000};
 }
 async function loadedPhase(signal,started,kind){
  // End the sampling phase when traffic stops, not after a fixed idle tail.
  const phaseCtl=new AbortController(),abort=()=>phaseCtl.abort();signal.addEventListener('abort',abort,{once:true});const begin=samples.length;phase=kind;
  $('status').textContent='Measuring '+kind+' load…';let loadResult;
  try{const end=performance.now()+8000;const sampling=collect(phaseCtl.signal,started,end,samples,300);
   loadResult=await load(phaseCtl.signal,kind,end);phaseCtl.abort();await sampling;
  }finally{phaseCtl.abort();signal.removeEventListener('abort',abort);}
  return {kind,stats:D.summary(samples.slice(begin)),...loadResult};
 }
 async function start(){
  if(run)return;const ctl=new AbortController();run=ctl;samples=[];phases=[];phase=stability?'stability':'idle';if(stability)$('duration').disabled=true;$('start').disabled=true;$('stop').disabled=false;$('export').disabled=true;$('phaseResults').textContent='';display();
  const began=performance.now();
  try{
   if(stability){$('status').textContent='Running HTTP stability test; keep this tab visible.';
    await collect(ctl.signal,began,began+Number($('duration').value)*1000,samples,2000);
   }else{
    $('status').textContent='Measuring idle latency…';await collect(ctl.signal,began,began+6000,samples,350);const idle=D.summary(samples);phases.push({kind:'idle',stats:idle});
    for(const kind of ['download','upload']){if(ctl.signal.aborted)break;await delay(1000,ctl.signal);if(ctl.signal.aborted)break;phases.push(await loadedPhase(ctl.signal,began,kind));}
    $('phaseResults').textContent=phases.map(p=>p.kind+': median '+fmt(p.stats.median)+' | p95 '+fmt(p.stats.p95)+' | samples '+p.stats.success+(p.kind==='idle'?'': ' | observed '+p.mbps.toFixed(2)+' Mbps | added median '+(p.stats.median===null||idle.median===null?'Unavailable':(p.stats.median-idle.median).toFixed(1)+' ms')+' | load errors '+p.errors)).join('\n')+'\nLimited synthetic load, not proof of link saturation. Treat phases with fewer than 3 successful probes or load errors as inconclusive.';
   }
   $('status').textContent=ctl.signal.aborted?'Stopped; partial results only.':'Finished. Results describe this HTTPS endpoint, not the whole internet.';
  }catch(e){$('status').textContent='Test could not finish. Partial results only.';}
  finally{run=null;if(stability)$('duration').disabled=false;$('start').disabled=false;$('stop').disabled=true;$('export').disabled=!samples.length;display();}
 }
 $('start').addEventListener('click',start);$('stop').addEventListener('click',()=>run?.abort());
 $('export').addEventListener('click',()=>{if(lastDownload)URL.revokeObjectURL(lastDownload);const text='phase,elapsed_seconds,http_round_trip_ms,status\n'+samples.map(s=>s.phase+','+s.time.toFixed(3)+','+(s.ms===null?'':s.ms.toFixed(3))+','+(s.ms===null?'failed':'ok')).join('\n');lastDownload=URL.createObjectURL(new Blob([text],{type:'text/csv'}));const a=document.createElement('a');a.href=lastDownload;a.download='speedoodle-http-diagnostics.csv';a.click();});
 window.addEventListener('pagehide',()=>{run?.abort();if(lastDownload)URL.revokeObjectURL(lastDownload)});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)run?.abort()});
})();
