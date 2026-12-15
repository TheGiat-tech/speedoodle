'use strict';
(function(root){
  function percentile(values,p){
    if(!values.length)return null;
    const a=values.slice().sort((x,y)=>x-y);
    return a[Math.max(0,Math.ceil(p*a.length)-1)];
  }
  function summary(samples){
    const valid=samples.filter(s=>Number.isFinite(s.ms)&&s.ms>=0);
    const v=valid.map(s=>s.ms);
    const changes=[];
    for(let i=1;i<samples.length;i++)if(Number.isFinite(samples[i].ms)&&Number.isFinite(samples[i-1].ms))changes.push(Math.abs(samples[i].ms-samples[i-1].ms));
    return {attempts:samples.length,success:v.length,failures:samples.length-v.length,median:percentile(v,.5),p95:percentile(v,.95),max:v.length?Math.max(...v):null,variation:changes.length?changes.reduce((a,b)=>a+b,0)/changes.length:null};
  }
  function audioStats(values){
    if(!values.length)return {db:null,peak:0,clipped:0};
    let sum=0,peak=0,clipped=0;
    for(const v of values){sum+=v*v;peak=Math.max(peak,Math.abs(v));if(Math.abs(v)>=.99)clipped++}
    const rms=Math.sqrt(sum/values.length);
    return {db:rms>0?20*Math.log10(rms):null,peak,clipped:clipped/values.length};
  }
  function delivery(sent,received){
    if(!Number.isInteger(sent)||sent<=0||!Number.isInteger(received)||received<0||received>sent)return null;
    return {sent,received,missing:sent-received,percent:100*(sent-received)/sent};
  }
  const api={percentile,summary,audioStats,delivery};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.SpeedoodleDiagnostics=api;
})(typeof globalThis!=='undefined'?globalThis:this);
