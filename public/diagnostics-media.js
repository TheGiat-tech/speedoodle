'use strict';
(function(){
 const $=id=>document.getElementById(id), camera=document.body.dataset.tool==='camera';
 let stream=null,ctx=null,frame=0,epoch=0,rec=null,clip=null,clipTimer=0,recording=null;
 function clearClip(){if(clip)URL.revokeObjectURL(clip);clip=null;if($('playback')){$('playback').pause();$('playback').removeAttribute('src');$('playback').hidden=true;}}
 function stop(){
  epoch++;cancelAnimationFrame(frame);clearTimeout(clipTimer);
  if(rec&&rec.state!=='inactive')rec.stop();rec=null;recording=null;
  if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;
  if(ctx){ctx.close().catch(()=>{});ctx=null;}
  if(camera){$('preview').srcObject=null;$('preview').hidden=true;}
  else {$('level').value=0;$('record').disabled=true;clearClip();}
  $('start').disabled=false;$('stop').disabled=true;$('status').textContent='Stopped. Device access released.';
 }
 async function start(){
  if(!navigator.mediaDevices?.getUserMedia){$('status').textContent='Camera/microphone access requires HTTPS and a supported browser.';return;}
  const id=++epoch;$('start').disabled=true;$('stop').disabled=false;$('status').textContent='Waiting for permission…';
  try{
   const acquired=await navigator.mediaDevices.getUserMedia(camera?{video:true,audio:false}:{audio:true,video:false});
   if(id!==epoch){acquired.getTracks().forEach(t=>t.stop());return;}
   stream=acquired;
   stream.getTracks().forEach(t=>t.addEventListener('ended',()=>{if(id===epoch)stop();}));
   if(camera){
    const video=$('preview');video.srcObject=stream;video.hidden=false;await video.play();
    if(id!==epoch)return;
    const track=stream.getVideoTracks()[0];
    const update=()=>{if(id!==epoch)return;const s=track.getSettings();
     $('details').textContent='Resolution: '+(video.videoWidth||s.width||'Unknown')+' × '+(video.videoHeight||s.height||'Unknown')+' | Configured frame rate: '+(s.frameRate?Number(s.frameRate).toFixed(1)+' fps':'Not reported')+' (not measured delivered FPS)';
     frame=requestAnimationFrame(update);};update();
   }else{
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('Web Audio unavailable');
    ctx=new AC();await ctx.resume();if(id!==epoch)return;
    const source=ctx.createMediaStreamSource(stream),analyser=ctx.createAnalyser();analyser.fftSize=2048;source.connect(analyser);
    const values=new Float32Array(analyser.fftSize);
    const update=()=>{if(id!==epoch)return;analyser.getFloatTimeDomainData(values);const s=SpeedoodleDiagnostics.audioStats(values);$('level').value=s.peak;
     $('details').textContent='RMS: '+(s.db===null?'Silence':s.db.toFixed(1)+' dBFS')+' | Peak: '+(s.peak*100).toFixed(0)+'% | Near clipping: '+(s.clipped*100).toFixed(1)+'% of current samples';frame=requestAnimationFrame(update);};update();
    $('record').disabled=typeof MediaRecorder==='undefined';
   }
   $('status').textContent='Device active. Media stays in this tab.';
  }catch(e){if(id!==epoch)return;stop();$('status').textContent='Could not access device: '+(e.name||'Error')+'. Check permission, device connection and browser support.';}
 }
 $('start').addEventListener('click',start);$('stop').addEventListener('click',stop);
 if(!camera){
  $('record').addEventListener('click',()=>{
   if(!stream||rec)return;clearClip();const id=epoch;let chunks=[];
   try{const local=new MediaRecorder(stream);rec=local;recording=local;$('record').disabled=true;
    local.ondataavailable=e=>{if(id===epoch&&recording===local&&e.data.size)chunks.push(e.data)};
    local.onstop=()=>{if(id!==epoch||recording!==local)return;rec=null;recording=null;if(chunks.length){clip=URL.createObjectURL(new Blob(chunks,{type:local.mimeType||chunks[0].type}));$('playback').src=clip;$('playback').hidden=false;}$('record').disabled=false;$('status').textContent='Local recording ready. Listen with headphones.';};
    local.onerror=()=>{if(id===epoch)stop();};local.start();$('status').textContent='Recording locally for up to five seconds…';
    clipTimer=setTimeout(()=>{if(local.state!=='inactive')local.stop()},5000);
   }catch(e){rec=null;recording=null;$('record').disabled=false;$('status').textContent='Recording not supported.';}
  });
 }
 window.addEventListener('pagehide',stop);document.addEventListener('visibilitychange',()=>{if(document.hidden&&(!$('stop').disabled))stop();});
})();
