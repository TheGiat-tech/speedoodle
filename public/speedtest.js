'use strict';
(function(){
  if (window.__speedoodle && window.__speedoodle.initialized) return;
  window.__speedoodle = { initialized: true };
  const $ = (id)=>document.getElementById(id);
  const clamp = (v,a,b)=> Math.min(b,Math.max(a,v));
  const bitsToMbps = (bits)=> bits/1e6;

  // slot-machine style counter animation
  function animateCounter(el, target, duration=1000){
    if(!el) return;
    let finalValue = Number(target);
    if(!Number.isFinite(finalValue)) finalValue = 0;
    const prev = el.dataset && el.dataset.final;
    let start = prev!=null ? parseFloat(prev) : parseFloat(el.textContent);
    if(!Number.isFinite(start)) start = 0;
    const t0 = performance.now();
    el.dataset.final = String(finalValue);
    (function raf(now){
      const progress = Math.min(1,(now-t0)/duration);
      const value = start + (finalValue-start)*progress;
      el.textContent = value.toFixed(2);
      if(progress<1) requestAnimationFrame(raf);
    })(t0);
  }

  function resetMetric(id){
    const el=$(id);
    if(!el) return;
    if(el.dataset) delete el.dataset.final;
    el.textContent='—';
  }

  // ===== CSV builder =====
  const csvData = { results:[] };
  function addResult(label,val){ csvData.results.push([label,val]); }
  function buildCSV(){
    const rows=[['Metric','Value']];
    rows.push(...csvData.results);
    return rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
  }

  // ===== Canvas chart (line with interactive tooltips) =====
  class Line{
    constructor(canvas){
      this.c=canvas; if(!canvas) return;
      this.ctx=canvas.getContext('2d');
      this.data=[]; this.times=[];
      this._coords=[]; this._hover=-1; this._autoIdx=null; this._startT=null; this.maxY=5;
      this.tipEl=document.getElementById('speedTip');
      canvas.addEventListener('pointermove',e=>{
        const rect=this.c.getBoundingClientRect();
        const x=e.clientX-rect.left, y=e.clientY-rect.top;
        let best=-1, bestD=99999;
        for(let i=0;i<this._coords.length;i++){
          const p=this._coords[i]; const d=Math.hypot(p.x-x,p.y-y);
          if(d<bestD){ bestD=d; best=i; }
        }
        if(bestD<40){ this._hover=best; this._autoIdx=null; this.redraw(); } else { this._hover=-1; this._autoIdx=this.data.length-1; this.redraw(); }
      });
      canvas.addEventListener('pointerleave',()=>{ this._hover=-1; this._autoIdx=this.data.length-1; this.redraw(); });
      window.addEventListener('resize',()=>this.resize());
      this.resize();
    }
    resize(){ const dpr=window.devicePixelRatio||1; this.c.width=this.c.clientWidth*dpr; this.c.height=this.c.clientHeight*dpr; this.ctx.setTransform(1,0,0,1,0,0); this.ctx.scale(dpr,dpr); this.redraw(); }
    clear(){ this.data.length=0; this.times.length=0; this._coords=[]; this._hover=-1; this._autoIdx=null; this._startT=null; this.hideTip(); this.redraw(); }
    push(y){ if(this._startT==null) this._startT=performance.now(); this.data.push(y); const tSec=(performance.now()-this._startT)/1000; this.times.push(tSec); this.maxY=Math.max(this.maxY,y*1.1); if(this.data.length>400){ this.data.shift(); this.times.shift(); } this.redraw(); this._autoIdx=this.data.length-1; this.positionTip(this._autoIdx,true); }
    positionTip(idx,show){ if(!this.tipEl) return; if(!show){ this.tipEl.style.display='none'; return; } const p=this._coords[idx]; if(!p) return; const val=this.data[idx]; this.tipEl.style.display='block'; this.tipEl.textContent=`${val.toFixed(2)} Mbps`; this.tipEl.style.left=`${p.x}px`; this.tipEl.style.top=`${p.y}px`; }
    hideTip(){ this.positionTip(0,false); }
    redraw(){ const ctx=this.ctx,W=this.c.clientWidth,H=this.c.clientHeight; ctx.clearRect(0,0,W,H); ctx.strokeStyle='rgba(255,255,255,0.06)'; for(let i=0;i<=4;i++){ const y=H-(H*i/4); ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); ctx.fillStyle='rgba(200,220,255,0.6)'; ctx.font='12px system-ui,-apple-system,Segoe UI,Roboto,sans-serif'; ctx.fillText(((this.maxY*(i/4))|0)+'',4,y-2);} ctx.fillText('Mbps',4,12); ctx.textAlign='right'; ctx.fillText('sec',W-4,H-6);
      this._coords=[]; if(this.data.length<2) return; const step=W/Math.max(this.data.length-1,1); ctx.beginPath(); let x0=0,y0=H-(this.data[0]/this.maxY)*H; this._coords.push({x:0,y:y0}); ctx.moveTo(x0,y0); for(let j=1;j<this.data.length;j++){ const x=j*step,y=H-(this.data[j]/this.maxY)*H; this._coords.push({x,y}); const mx=(x0+x)/2, my=(y0+y)/2; ctx.quadraticCurveTo(x0,y0,mx,my); x0=x; y0=y; } ctx.quadraticCurveTo(x0,y0,W,H-(this.data[this.data.length-1]/this.maxY)*H); ctx.strokeStyle='rgba(33,208,195,1)'; ctx.lineWidth=2; ctx.stroke(); ctx.lineTo(W,H); ctx.lineTo(0,H); ctx.closePath(); ctx.fillStyle='rgba(33,208,195,0.08)'; ctx.fill();
      const tipIdx=this._hover>=0?this._hover:this._autoIdx; if(tipIdx>=0) this.positionTip(tipIdx,true); else this.hideTip(); }
  }
  const line = new Line($('speedCanvas'));

  // ===== Gauge (spring animation) =====
  const gauge = $('scoreCanvas');
  let scorePos=0, scoreVel=0, scoreTarget=0, running=false, lastT=0;
  function drawGauge(score){ if(!gauge) return; const g=gauge.getContext('2d'), dpr=window.devicePixelRatio||1; const W=gauge.clientWidth,H=gauge.clientHeight; gauge.width=W*dpr; gauge.height=H*dpr; g.setTransform(1,0,0,1,0,0); g.scale(dpr,dpr); const cx=W/2, cy=H*0.95, r=Math.min(cx,cy)-12; g.clearRect(0,0,W,H); g.lineWidth=16; g.lineCap='round'; g.strokeStyle='#243044'; g.beginPath(); g.arc(cx,cy,r,Math.PI,0); g.stroke(); const s=clamp(score,0,100); const grad=g.createLinearGradient(0,0,W,0); grad.addColorStop(0,'#ff5470'); grad.addColorStop(0.5,'#f2c94c'); grad.addColorStop(1,'#21d6c7'); g.strokeStyle=grad; g.beginPath(); g.arc(cx,cy,r,Math.PI, Math.PI+Math.PI*(s/100)); g.stroke(); g.save(); g.translate(cx,cy); g.rotate(Math.PI); for(let i=0;i<=10;i++){ const t=i/10, a=Math.PI*t, len=(i%5===0)?12:6; const x1=(r-8)*Math.cos(a), y1=(r-8)*Math.sin(a), x2=(r-8-len)*Math.cos(a), y2=(r-8-len)*Math.sin(a); g.strokeStyle='rgba(255,255,255,0.2)'; g.lineWidth=2; g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.stroke(); } g.restore(); const ang=Math.PI+Math.PI*(s/100), nx=cx+(r-18)*Math.cos(ang), ny=cy+(r-18)*Math.sin(ang); g.strokeStyle='#cde8ff'; g.lineWidth=3; g.beginPath(); g.moveTo(cx,cy); g.lineTo(nx,ny); g.stroke(); }
  function setScoreTarget(t){ scoreTarget=clamp(+t||0,0,100); if(!running){ running=true; lastT=performance.now(); requestAnimationFrame(step); } }
  function step(now){ const dt=Math.min(0.05,(now-lastT)/1000); lastT=now; const k=14, c=8; const a=k*(scoreTarget-scorePos)-c*scoreVel; scoreVel+=a*dt; scorePos+=scoreVel*dt; if(Math.abs(scoreVel)<0.01 && Math.abs(scoreTarget-scorePos)<0.2){ scorePos=scoreTarget; scoreVel=0; running=false; } $('scoreCenter').textContent=String(Math.round(scorePos)); drawGauge(scorePos); if(running) requestAnimationFrame(step); }

  // ===== scoring & verdict =====
  function scoreConnection(o){ const down=Math.min(o.downMbps/100,1)*35; const up=Math.min(o.upMbps/20,1)*35; const ping=Math.min(15/Math.max(o.pingMs,1),1)*20; const jit=Math.min(5/Math.max(o.jitterMs,1),1)*10; return Math.round(down+up+ping+jit); }
  function qualityLabel(o){ if(o.downMbps>=3&&o.upMbps>=3.8&&o.pingMs<=60&&o.jitterMs<=20) return 'Excellent for 1080p'; if(o.downMbps>=1.2&&o.upMbps>=1.2&&o.pingMs<=100&&o.jitterMs<=30) return 'Good for 720p'; if(o.downMbps>=0.6&&o.upMbps>=0.6) return 'Okay for basic video'; return 'Poor - audio only'; }
  function verdictText(o){ const parts=[]; if(o.downMbps<1.2||o.upMbps<1.2) parts.push('Low bandwidth'); if(o.pingMs>80) parts.push('High latency'); if(o.jitterMs>20) parts.push('High jitter'); return parts.length?('• '+parts.join('\n• ')):'Looks great for video calls.'; }

  // ===== endpoints & measurement helpers =====
  // Keep the existing destinations; changing the measurement path changes the result.
  const CF_DOWN='https://speed.cloudflare.com/__down?bytes=';
  const CF_UP='/api/upload';
  const MiB=1024*1024;
  const LIMITS={download:128*MiB,upload:32*MiB};
  const settings={download:{initial:256*1024,max:8*MiB,parallel:4},upload:{initial:64*1024,max:4*MiB,parallel:3}};
  let activeTest=null;
  function assertActive(signal){if(signal.aborted)throw new Error('Test interrupted');}
  async function request(url,opts,signal,timeoutMs,expectedBytes){
    assertActive(signal);
    const ctl=new AbortController();
    const abort=()=>ctl.abort();
    signal.addEventListener('abort',abort,{once:true});
    const timer=setTimeout(abort,timeoutMs);
    try{
      // Vercel's protected preview needs its existing same-origin auth cookie.
      // Public custom domains and every external request remain credential-free.
      const previewUpload=url===CF_UP&&/(^|\.)vercel\.app$/i.test(window.location?.hostname||'');
      const response=await fetch(url,{...opts,cache:'no-store',credentials:previewUpload?'same-origin':'omit',referrerPolicy:'no-referrer',redirect:'error',signal:ctl.signal});
      if(!response.ok){const error=new Error('HTTP '+response.status);error.status=response.status;throw error;}
      if(url===CF_UP&&response.headers.get('X-Speedoodle-Received-Bytes')!==String(opts.body.byteLength))throw new Error('Upload acknowledgement missing or incorrect');
      let bytes=0;
      if(response.body&&response.body.getReader){
        const reader=response.body.getReader();
        try{while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(expectedBytes!==null&&bytes>expectedBytes){await reader.cancel();throw new Error('Unexpected response size');}}}
        finally{reader.releaseLock();}
      }else{bytes=(await response.arrayBuffer()).byteLength;}
      if(expectedBytes!==null&&bytes!==expectedBytes)throw new Error('Incomplete download');
      assertActive(signal);assertActive(ctl.signal);
      return bytes;
    }catch(error){if(ctl.signal.aborted&&!signal.aborted)throw new Error('Request timed out');throw error;}
    finally{clearTimeout(timer);signal.removeEventListener('abort',abort);}
  }
  function randomPayload(size){
    const payload=new Uint8Array(size);
    for(let offset=0;offset<size;offset+=65536)crypto.getRandomValues(payload.subarray(offset,Math.min(size,offset+65536)));
    return payload;
  }
  function median(values){
    const a=values.slice().sort((x,y)=>x-y),mid=Math.floor(a.length/2);
    return a.length%2?a[mid]:(a[mid-1]+a[mid])/2;
  }
  function latencyStats(samples){
    const valid=samples.filter(x=>Number.isFinite(x)&&x>=0);
    if(valid.length<16)throw new Error('Insufficient successful latency samples');
    const differences=[];
    for(let i=1;i<samples.length;i++)if(Number.isFinite(samples[i])&&Number.isFinite(samples[i-1]))differences.push(Math.abs(samples[i]-samples[i-1]));
    if(differences.length<12)throw new Error('Insufficient adjacent latency samples');
    return {pingMs:median(valid),jitterMs:differences.reduce((a,b)=>a+b,0)/differences.length,pingFailures:samples.length-valid.length,pingSamples:valid.length};
  }
  async function testPing(signal,onProgress){
    // Warm DNS/TLS/HTTP connection; never mix these setup requests into idle latency.
    const probe=async()=>{const t=performance.now();await request(CF_DOWN+'1',{mode:'cors'},signal,3500,1);return performance.now()-t;};
    for(let i=0;i<3;i++){assertActive(signal);try{await probe();}catch(e){if(signal.aborted)throw e;}}
    const samples=[];
    for(let i=0;i<20;i++){
      assertActive(signal);
      try{samples.push(await probe());}catch(e){if(signal.aborted)throw e;samples.push(null);}
      const valid=samples.filter(x=>Number.isFinite(x));
      if(onProgress)onProgress(valid.length?median(valid):null,samples.length,valid.length);
      if(samples.filter(x=>x===null).length>4)throw new Error('Too many failed latency probes');
    }
    return latencyStats(samples);
  }
  function nextSize(size,elapsed,max){
    // Aim for ~0.9s per parallel batch; grow at most 4x, shrink at most 2x.
    return Math.max(64*1024,Math.min(max,Math.round(size*Math.max(.5,Math.min(4,900/Math.max(1,elapsed)))/(64*1024))*64*1024));
  }
  async function transfer(direction,signal,onProgress){
    const cfg=settings[direction],limit=LIMITS[direction];
    let reserved=0,measured=0,measuredMs=0,size=cfg.initial,batches=0,warm=true,payload=null,retries=0,maxSize=cfg.max;
    if(direction==='upload')payload=randomPayload(cfg.max);
    const phaseStart=performance.now();
    // Reserve payload before each request. Cap includes the calibration batch.
    while(reserved<limit&&performance.now()-phaseStart<18000){
      assertActive(signal);
      const count=Math.min(warm?1:cfg.parallel,Math.floor((limit-reserved)/size));
      if(count<1)break;
      reserved+=size*count;
      const t=performance.now();
      const wave=await Promise.allSettled(Array.from({length:count},()=>direction==='download'
        ?request(CF_DOWN+size,{mode:'cors'},signal,12000,size)
        :request(CF_UP,{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:payload.subarray(0,size)},signal,12000,null)));
      assertActive(signal);
      const elapsed=performance.now()-t;
      const failure=wave.find(x=>x.status==='rejected');
      if(failure){
        // Recover once from an oversized upload or a timeout with a smaller request.
        // The failed batch is not counted as successful throughput; its traffic remains budgeted.
        if(direction==='upload'&&retries===0&&size>64*1024&&wave.filter(x=>x.status==='rejected').every(x=>x.reason.status===413||x.reason.message==='Request timed out')){
          retries++;maxSize=Math.max(64*1024,Math.floor(size/2/(64*1024))*64*1024);size=maxSize;continue;
        }
        throw failure.reason;
      }
      if(!(elapsed>0))throw new Error('Invalid measurement duration');
      const completed=size*count;
      if(warm){warm=false;}else{measured+=completed;measuredMs+=elapsed;batches++;if(onProgress)onProgress(measured*8/measuredMs/1000);}
      size=nextSize(size,elapsed,maxSize);
      if(batches>=2&&measuredMs>=6500)break;
      // Last batch can use the remaining budget without exceeding the hard cap.
      size=Math.min(size,Math.floor((limit-reserved)/Math.max(1,cfg.parallel)/(64*1024))*64*1024||size);
    }
    if(batches<1||measuredMs<=0)throw new Error('Not enough completed transfer samples');
    return {mbps:measured*8/measuredMs/1000,bytes:measured,durationMs:measuredMs,batches,trafficBytes:reserved,retries,capped:reserved>=limit-4*MiB};
  }
  // Sustained upload: keep independent workers busy instead of waiting at
  // a barrier for the slowest request in every wave. Count only exact receipts.
  async function sustainedUpload(signal,onProgress){
    const cfg=settings.upload,limit=LIMITS.upload,payload=randomPayload(cfg.max),step=64*1024;
    let reserved=0,measured=0,completed=0,retries=0,maxSize=cfg.max,failed=null;
    const send=async size=>{
      assertActive(signal);
      reserved+=size;
      const started=performance.now();
      await request(CF_UP,{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:payload.subarray(0,size)},signal,12000,null);
      return Math.max(1,performance.now()-started);
    };
    // Warm the existing route using one small request. No calibration bytes in result.
    let calibration=256*1024,calibrationMs;
    try{calibrationMs=await send(calibration);}
    catch(e){
      if(signal.aborted||!(e.status===413||e.message==='Request timed out'))throw e;
      retries++;calibration=step;maxSize=128*1024;calibrationMs=await send(calibration);
    }
    // Aim for a substantial payload per request to reduce HTTP acknowledgement overhead.
    const fit=n=>Math.max(step,Math.min(maxSize,Math.round(n/step)*step));
    const initial=fit(calibration*Math.max(1,Math.min(8,1600/calibrationMs)));
    const started=performance.now(),deadline=started+12000;
    let lastReceipt=started;
    const worker=async()=>{
      let size=initial;
      while(!failed&&!signal.aborted&&performance.now()<deadline&&reserved<limit){
        size=Math.min(size,maxSize,Math.floor((limit-reserved)/step)*step);
        if(size<step)break;
        try{
          const elapsed=await send(size);
          assertActive(signal);
          measured+=size;completed++;lastReceipt=performance.now();
          if(onProgress)onProgress(measured*8/Math.max(1,lastReceipt-started)/1000);
          size=fit(size*Math.max(.5,Math.min(2,1800/elapsed)));
        }catch(e){
          if(signal.aborted){failed=e;break;}
          if((e.status===413||e.message==='Request timed out')&&size>step){
            // Concurrent requests already in flight may fail at the old size.
            // Reduce the shared ceiling, never reschedule bytes beyond the cap.
            const reduced=Math.max(step,Math.floor(size/2/step)*step);
            if(reduced<maxSize){maxSize=reduced;retries++;}
            size=Math.min(size,maxSize);continue;
          }
          failed=e;break;
        }
      }
    };
    await Promise.all(Array.from({length:cfg.parallel},worker));
    assertActive(signal);
    if(failed)throw failed;
    const durationMs=lastReceipt-started;
    if(completed<2||durationMs<=0)throw new Error('Not enough confirmed upload samples');
    return {mbps:measured*8/durationMs/1000,bytes:measured,durationMs,batches:completed,trafficBytes:reserved,retries,capped:reserved>=limit-step};
  }
  window.__speedoodle.measurement={latencyStats,nextSize,limits:LIMITS};

  function showRecommendation(result){
    const el=$('resultRecommendation'); if(!el) return;
    let href, text;
    if(result.downMbps<1.2 || result.upMbps<1.2){
      href='/blog/how-much-bandwidth-zoom.html'; text='Your bandwidth may be too low for video calls. See the bandwidth guide.';
    }else if(result.pingMs>80 || result.jitterMs>20){
      href='/blog/lowering-latency-hybrid-teams.html'; text='Your latency or jitter is elevated. Learn how to improve connection stability.';
    }else{
      href='/bandwidth-calculator.html'; text='Planning multiple calls? Estimate the bandwidth your household needs.';
    }
    el.href=href; el.textContent=text; el.hidden=false;
  }


  // ===== CPU & memory =====
  function setBadge(id,pct){ const el=$(id); if(!el) return; el.classList.remove('status-ok','status-warn','status-bad'); if(pct<60){ el.textContent='OK'; el.classList.add('status-ok'); } else if(pct<85){ el.textContent='High'; el.classList.add('status-warn'); } else { el.textContent='Very High'; el.classList.add('status-bad'); } }
  let longTaskMs=0, lastTick=performance.now(), longTaskSupported=false;
  try{ if('PerformanceObserver' in window){ const po=new PerformanceObserver((list)=>{ const es=list.getEntries(); for(let i=0;i<es.length;i++) longTaskMs += es[i].duration||0; }); if(PerformanceObserver.supportedEntryTypes?.includes('longtask')){po.observe({type:'longtask', buffered:false});longTaskSupported=true;} } }catch(_){ }
  const frameDur=[]; (function rafSampler(){ let prev=performance.now(); function s(t){ frameDur.push(t-prev); if(frameDur.length>60) frameDur.shift(); prev=t; requestAnimationFrame(s);} requestAnimationFrame(s);} )();
  setInterval(()=>{
    const now=performance.now(), dt=(now-lastTick)/1000; lastTick=now; const cpuPct=clamp(100*(longTaskMs/(dt*1000)),0,100); longTaskMs=0; if(longTaskSupported){const v=$('cpuVal');if(v)v.textContent=cpuPct.toFixed(1)+'%';setBadge('cpuBadge',cpuPct);const c=$('cpuBar');if(c)c.style.width=cpuPct+'%';}
    try{ if(performance.memory){ const u=performance.memory.usedJSHeapSize, t=performance.memory.jsHeapSizeLimit; const pct=(u/t)*100; $('memVal').textContent=(u/1e6).toFixed(1)+' MB / '+(t/1e6).toFixed(0)+' MB'; setBadge('memBadge',pct); const b=$('memBar'); if(b) b.style.width=pct+'%'; } }catch(_){ }
  },1500);

  // ===== GO button & orchestration =====
  const btn=$('startBtn'), busyEl=$('busy');
  function setBusy(b){ if(busyEl){ b?busyEl.classList.add('show'):busyEl.classList.remove('show'); } if(btn){ btn.disabled=b; if(b){ btn.style.opacity='0.5'; btn.style.cursor='not-allowed'; } else { btn.style.opacity='1'; btn.style.cursor='pointer'; } } }

  // ===== Live instrument: reads only completed measurement samples =====
  const liveMeter=$('liveMeter'), liveGo=$('sdGoWrap'), liveCancel=$('liveCancel');
  const meterScales={
    latency:[0,10,20,40,60,100,150,250,500],
    download:[0,1,5,10,25,100,250,500,1000],
    upload:[0,1,2,5,10,20,50,100,250],
    complete:[0,12.5,25,37.5,50,62.5,75,87.5,100]
  };
  const meterStages=['latency','download','upload','complete'];
  let livePhase='latency',restoreGoFocus=false;
  function meterPosition(value,ticks){
    if(!Number.isFinite(value)||value<0)return null;
    if(value>=ticks[ticks.length-1])return 100;
    for(let i=1;i<ticks.length;i++){
      if(value<=ticks[i])return (i-1+(value-ticks[i-1])/(ticks[i]-ticks[i-1]))*100/(ticks.length-1);
    }
    return 0;
  }
  function meterReading(value,detail){
    if(!liveMeter)return;
    const scale=meterScales[livePhase],pos=scale?meterPosition(value,scale):null;
    const unit=livePhase==='latency'?'ms':livePhase==='complete'?'/ 100':'Mbps';
    $('liveValue').textContent=pos===null?'—':value.toFixed(livePhase==='complete'?0:1);
    $('liveUnit').textContent=pos===null&&!scale?'':unit;
    $('liveArc').style.strokeDashoffset=String(100-(pos??0));
    $('liveArc').setAttribute('visibility',pos!==null&&pos>0?'visible':'hidden');
    $('liveDetail').textContent=(pos===null?'':$('liveValue').textContent+' '+unit+' · ')+detail;
  }
  function meterPhase(phase,failedStage){
    if(!liveMeter)return;
    livePhase=phase;liveMeter.hidden=false;liveMeter.dataset.phase=phase;
    const index=meterStages.indexOf(phase),failedIndex=meterStages.indexOf((failedStage||'').toLowerCase());
    const terminal=index<0||phase==='complete';
    const labels={latency:'Measuring latency',download:'Testing download speed',upload:'Testing upload speed',complete:'Test complete — Call Quality Score',failed:'Test incomplete',cancelled:'Test cancelled'};
    $('liveStatus').textContent=labels[phase];
    const scale=meterScales[phase];
    for(let i=0;i<9;i++)$('liveTick'+i).textContent=scale?String(scale[i])+(i===8&&phase!=='complete'?'+':''):'';
    for(let i=0;i<4;i++){
      const step=$('liveStep'+i);
      step.dataset.state=(phase==='complete'||i<(index<0?failedIndex:index))?'done':i===index?'active':'pending';
      if(step.dataset.state==='active')step.setAttribute('aria-current','step');
      else step.removeAttribute('aria-current');
    }
    if(liveGo)liveGo.hidden=!terminal;
    if(liveCancel){const restore=terminal&&document.activeElement===liveCancel;liveCancel.hidden=terminal;liveCancel.disabled=terminal;
      if(restore)restoreGoFocus=true;
      else if(phase==='latency'&&document.activeElement===btn)liveCancel.focus?.({preventScroll:true});}
    if(busyEl)busyEl.hidden=true;
    meterReading(null,terminal?'':'Waiting for measured samples…');
  }
  window.__speedoodle.liveMeter={meterPosition,scales:meterScales};

  async function runFullTest(){
    if(activeTest)return;
    const controller=new AbortController();activeTest=controller;
    const signal=controller.signal;
    setBusy(true);
    meterPhase('latency');
    ['dlVal','ulVal','pingVal','jitterVal'].forEach(id=>resetMetric(id));
    line.clear(); csvData.results=[];
    const ver=$('verdict'); if(ver) ver.textContent='—';
    const method=$('measurementDetails');if(method)method.textContent='Measuring…';
    const badge=$('scoreBadge'); if(badge) badge.textContent='—';
    const recommendation=$('resultRecommendation'); if(recommendation) recommendation.hidden=true;
    setScoreTarget(0);
    let stage='Latency';
    try{
      if(busyEl)busyEl.textContent='Measuring idle HTTP latency…';
      const p=await testPing(signal,(value,count,valid)=>meterReading(value,valid+' successful probes · '+count+'/20 measured'));
      animateCounter($('pingVal'), p.pingMs, 500);
      animateCounter($('jitterVal'), p.jitterMs, 500);
      stage='Download';meterPhase('download');if(busyEl)busyEl.textContent='Measuring download…';
      const down=await transfer('download',signal,v=>{line.push(v);meterReading(v,'Measured download average');});
      const d={downMbps:down.mbps};
      animateCounter($('dlVal'), d.downMbps, 900);
      stage='Upload';meterPhase('upload');if(busyEl)busyEl.textContent='Measuring upload…';
      const up=await sustainedUpload(signal,v=>meterReading(v,'Confirmed upload average'));
      const u={upMbps:up.mbps};
      animateCounter($('ulVal'), u.upMbps, 900);
      const all={downMbps:d.downMbps,upMbps:u.upMbps,pingMs:p.pingMs,jitterMs:p.jitterMs};
      const score=scoreConnection(all);
      setScoreTarget(score);
      meterPhase('complete');meterReading(score,d.downMbps.toFixed(2)+' Mbps download · '+u.upMbps.toFixed(2)+' Mbps upload');
      if(badge) badge.textContent=qualityLabel(all);
      if(ver) ver.textContent=verdictText(all)+(p.pingFailures?' • '+p.pingFailures+' of 20 HTTP latency probes failed.':'');
      const method=$('measurementDetails');if(method)method.textContent='Cloudflare: download and idle HTTP latency. Speedoodle hosting: upload. '+p.pingSamples+'/20 latency samples; download '+down.batches+' measured batches, upload '+up.batches+' confirmed requests using continuous parallel transfer. Bounded test; results are path-specific.'+(up.retries?' Upload retried with smaller payloads.':'')+(down.capped||up.capped?' Data budget reached; faster links may be underestimated.':'');
      showRecommendation(all);
      addResult('Download (Mbps)',d.downMbps.toFixed(2));
      addResult('Upload (Mbps)',u.upMbps.toFixed(2));
      addResult('Ping (ms)',p.pingMs.toFixed(2));
      addResult('Jitter (ms)',p.jitterMs.toFixed(2));
      addResult('Latency successful probes',p.pingSamples);
      addResult('Latency failed probes',p.pingFailures);
      addResult('Download measured bytes',down.bytes);
      addResult('Download measured milliseconds',down.durationMs.toFixed(1));
      addResult('Upload measured bytes',up.bytes);
      addResult('Upload reduced-size retries',up.retries);
      addResult('Upload confirmed requests',up.batches);
      addResult('Upload method','Continuous parallel HTTPS, exact receipts / elapsed wall time');
      addResult('Upload measured milliseconds',up.durationMs.toFixed(1));
      addResult('Download/latency endpoint','speed.cloudflare.com');
      addResult('Upload endpoint','Speedoodle /api/upload');
      addResult('Quality',qualityLabel(all));
      addResult('Score',scoreConnection(all));
    }catch(e){ meterPhase(signal.aborted?'cancelled':'failed',stage);meterReading(null,stage+' stopped · No completed quality score'); if(ver) ver.textContent='Test failed. Try again.'; if(badge)badge.textContent='Incomplete'; const method=$('measurementDetails');if(method)method.textContent=stage+' failed: '+(signal.aborted?'page hidden or test interrupted':(e instanceof Error?e.message:'measurement unavailable'))+'. No completed score.'; console.error(e); }
    finally{activeTest=null;setBusy(false);if(restoreGoFocus){restoreGoFocus=false;btn?.focus?.({preventScroll:true});}if(busyEl)busyEl.textContent='Testing…';}
  }

  if(btn){ btn.addEventListener('click',runFullTest); }
  if(liveCancel){liveCancel.addEventListener('click',()=>activeTest?.abort());}
  window.addEventListener('pagehide',()=>activeTest?.abort());
  if(document.addEventListener)document.addEventListener('visibilitychange',()=>{if(document.hidden)activeTest?.abort();});
  const csvBtn=$('metricsCsv');
  if(csvBtn){ csvBtn.addEventListener('click',()=>{ const txt=buildCSV(); const blob=new Blob([txt],{type:'text/csv'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='speedoodle-metrics.csv'; a.click(); URL.revokeObjectURL(url); }); }

  // ===== browser, OS =====
  const ua=navigator.userAgent||'';
  const browser=(()=>{ if(ua.includes('Edg/')) return 'Edge'; if(ua.includes('Chrome/')) return 'Chrome'; if(ua.includes('Safari/')&&!ua.includes('Chrome')) return 'Safari'; if(ua.includes('Firefox/')) return 'Firefox'; return 'Unknown'; })();
  const os=(()=>{ if(ua.includes('Win')) return 'Windows'; if(ua.includes('Mac')) return 'macOS'; if(ua.includes('Linux')) return 'Linux'; if(ua.includes('Android')) return 'Android'; if(ua.includes('iPhone')||ua.includes('iPad')) return 'iOS'; return 'Unknown'; })();
  const browserEl=$('browserVal'), osEl=$('osVal');
  if(browserEl) browserEl.textContent=browser;
  if(osEl) osEl.textContent=os;

  // ===== tests for correctness (do not remove) =====
  try{
    console.assert(scoreConnection({downMbps:0,upMbps:0,pingMs:999,jitterMs:999})>=0,'score lo bound');
    console.assert(scoreConnection({downMbps:200,upMbps:100,pingMs:1,jitterMs:1})<=100,'score hi bound');
    console.assert(typeof line !== 'undefined','line instance');
  }catch(_){ }
})();
