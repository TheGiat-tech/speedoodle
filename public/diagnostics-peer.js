'use strict';
(function(){
 const $=id=>document.getElementById(id);let pc=null,ch=null,generation=0,active=null;
 const COUNT=100;
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 function update(){ $('run').disabled=!(ch&&ch.readyState==='open')||!!active; }
 function status(s){$('status').textContent=s;}
 function stop(){generation++;if(ch)ch.close();if(pc)pc.close();ch=null;pc=null;active=null;$('out').value='';$('in').value='';$('offer').disabled=false;$('answer').disabled=false;$('apply').disabled=true;update();status('Disconnected.');}
 function attach(channel){
  ch=channel;
  channel.onopen=()=>{if(ch!==channel)return;status('Direct peer connected. Either participant can run the test.');update();};
  channel.onclose=()=>{if(ch!==channel)return;active=null;status('Peer disconnected; no new result is available.');update();};
  channel.onmessage=e=>{
   if(ch!==channel||typeof e.data!=='string'||e.data.length>160)return;
   let m;try{m=JSON.parse(e.data)}catch{return}
   if(!m||typeof m.id!=='string'||m.id.length>48||!Number.isInteger(m.n)||m.n<0||m.n>=COUNT)return;
   if(m.t==='probe'&&channel.readyState==='open'){try{channel.send(JSON.stringify({t:'echo',id:m.id,n:m.n}))}catch{}}
   else if(m.t==='echo'&&active&&m.id===active.id&&m.n<active.sent)active.received.add(m.n);
  };
  update();
 }
 function setup(){
  if(!window.RTCPeerConnection)throw Error('WebRTC unavailable');
  pc=new RTCPeerConnection({iceServers:[]});
  const peer=pc;peer.ondatachannel=e=>{if(pc===peer&&e.channel.label==='speedoodle-probe'&&!ch)attach(e.channel);else e.channel.close();};
  peer.onconnectionstatechange=()=>{if(pc!==peer)return;if(['failed','closed','disconnected'].includes(peer.connectionState)){status('Direct connection failed or disconnected. NAT/firewall may block it. No loss estimate.');active=null;update();}};
  $('offer').disabled=true;$('answer').disabled=true;
  return peer;
 }
 async function gather(peer){
  const end=performance.now()+10000;
  while(pc===peer&&peer.iceGatheringState!=='complete'&&performance.now()<end)await wait(100);
  if(pc!==peer)throw Error('Stopped');
  if(peer.iceGatheringState!=='complete')throw Error('ICE gathering timed out');
  $('out').value=JSON.stringify(peer.localDescription.toJSON());
 }
 function read(type){
  if($('in').value.length>65536)throw Error('Description too large');
  const value=JSON.parse($('in').value);if(value.type!==type||typeof value.sdp!=='string')throw Error('Expected '+type+' description');
  return {type:value.type,sdp:value.sdp};
 }
 async function negotiate(kind){
  let peer;const id=generation;
  try{
   if(kind==='offer'){
    peer=setup();attach(peer.createDataChannel('speedoodle-probe',{ordered:false,maxRetransmits:0}));await peer.setLocalDescription(await peer.createOffer());await gather(peer);
    if(pc!==peer)return;$('apply').disabled=false;status('Offer ready. Send it to your trusted peer, then paste their answer.');
   }else if(kind==='answer'){
    const offer=read('offer');peer=setup();await peer.setRemoteDescription(offer);await peer.setLocalDescription(await peer.createAnswer());await gather(peer);
    if(pc===peer)status('Answer ready. Send it to the offer creator and wait for connection.');
   }else{
    if(!pc)throw Error('Create offer first');peer=pc;await peer.setRemoteDescription(read('answer'));if(pc===peer){$('apply').disabled=true;status('Connecting directly…');}
   }
  }catch(e){if(id!==generation)return;stop();status('Could not negotiate: '+e.message);}
 }
 async function run(){
  if(!ch||ch.readyState!=='open'||active)return;
  const channel=ch, id=crypto.getRandomValues(new Uint32Array(4)).join('-');
  const current={id,sent:0,received:new Set()};active=current;update();$('result').textContent='';status('Sending 100 synthetic messages over the direct peer path…');
  try{
   for(let n=0;n<COUNT;n++){
    if(active!==current||channel.readyState!=='open')throw Error('Interrupted');
    if(channel.bufferedAmount>65536)throw Error('Send queue congested');
    channel.send(JSON.stringify({t:'probe',id,n}));current.sent++;
    await wait(100);
   }
   await wait(2000);
   if(active!==current||channel.readyState!=='open')throw Error('Interrupted');
   const r=SpeedoodleDiagnostics.delivery(current.sent,current.received.size);
   $('result').textContent='Sent '+r.sent+' | Echoes received '+r.received+' | Missing echoes '+r.missing+' ('+r.percent.toFixed(1)+'%)\nThis is round-trip application-message non-delivery within the test window, not raw IP packet loss. Delay, peer scheduling and either direction may contribute.';
   status('Test completed.');
  }catch(e){if(active===current){$('result').textContent='Incomplete run — no loss percentage.';status(e.message);}}
  finally{if(active===current)active=null;update();}
 }
 $('offer').onclick=()=>negotiate('offer');$('answer').onclick=()=>negotiate('answer');$('apply').onclick=()=>negotiate('apply');$('run').onclick=run;$('stop').onclick=stop;
 window.addEventListener('pagehide',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&active){active=null;status('Test stopped because the tab was hidden.');update();}});
})();
