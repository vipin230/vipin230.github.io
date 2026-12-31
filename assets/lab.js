'use strict';
// Fixed 10 ms simulation ticks. Rendering and the playback multiplier never affect routing.
const $ = id => document.getElementById(id);
const names = ['High','Medium','Low'];
const tones = names.map(n=>'var(--'+n.toLowerCase()+')');
const defaults = [[2,1,4,12],[3,2,6,16],[5,2,8,20]];
const params = [
 ['Parallel calls / worker',5,1,20],['Processing time (ms)',300,10,10000,10],
 ['Slow call (ms)',30000,100,120000,10],['Retry limit',3,0,6],
 ['Poll interval (s)',5,1,60],['Scale-down delay (s)',15,0,120]
];
let config=params.map(p=>p[1]), rates=defaults.map(r=>r.slice());
let queues,topics,history,log,clock,burstEnd,halt,seq,tickID;
let guided=false;
let playing=false,prev=0,carry=0;
const fmt=n=>n.toLocaleString('en-US');
const stamp=t=>[Math.floor(t/6000),Math.floor(t/100)%60].map(n=>String(n).padStart(2,'0')).join(':');
const sum=k=>queues.reduce((v,q)=>v+q[k],0);
const outstanding=()=>sum('sent')-sum('done');
const allSubs=()=>topics.flatMap(t=>t.subs);
function event(text){log.unshift([stamp(clock),text]);log.length=Math.min(log.length,12)}
function addSub(t){t.subs.push({id:++t.seq,state:0,received:0,by:[0,0,0]})}
function addTopic(num=1){
 const t={id:++seq,seq:0,subs:[],count:0};
 for(let i=0;i<num;i++)addSub(t);
 topics.push(t);
}
function setPlaying(b){
 playing=b;prev=performance.now();carry=0;
 $('play').textContent=b?'Ⅱ Pause':clock?'▶ Resume':'▶ Start';
 $('step').disabled=b;
 document.body.classList.toggle('running',b);
}
function endGuide(text){
 guided=false;
 $('guide').textContent='Run guided demo';
 $('story').textContent=text;
}
function reset(){
 if($('guide'))endGuide('Run a fresh example or use Start to experiment with your own settings.');
 clock=burstEnd=seq=tickID=0;halt=false;log=[];history=[];topics=[];
 [1,2,3,1].forEach(n=>addTopic(n));
 queues=rates.map(r=>({ready:[],head:0,active:[],delayed:[],dead:[],sent:0,done:0,received:0,expected:0,
  scaled:r[1],lowSince:null,nextPoll:config[4]*100,acc:0,waits:0,starts:0,retries:0,traffic:[-100,-100,-100]}));
 setPlaying(false);sample();event('Ready. Four topics and seven endpoints.');buildTopics();paint();
}
function scale(q,i){
 const [,min,target,max]=rates[i];
 const wanted=Math.min(max,Math.max(min,Math.ceil((q.ready.length-q.head)/target)));
 const before=q.scaled;
 if(wanted>=before){q.lowSince=null;q.scaled=wanted}
 else{
  q.lowSince??=clock;
  if(clock-q.lowSince>=config[5]*100)q.scaled=Math.max(wanted,q.active.length);
 }
 if(before!==q.scaled)event(names[i]+' pool scaled '+before+' → '+q.scaled+' workers');
 q.nextPoll=clock+config[4]*100;
}
function batch(m){
 m.calls=m.pending.splice(0,config[0]).map(s=>({s,failed:s.state===2,end:clock+(s.state===1?config[2]:config[1])/10}));
}
function finishCalls(q,i){
 for(let j=q.active.length-1;j>=0;j--){
  const m=q.active[j];
  for(let k=m.calls.length-1;k>=0;k--){
   const {s,end,failed}=m.calls[k];
   if(clock<end)continue;
   if(failed)m.failed.push(s);
   else{s.received++;s.by[i]++;q.received++;q.traffic[2]=clock}
   m.calls.splice(k,1);
  }
  if(m.calls.length)continue;
  if(m.pending.length){batch(m);continue}
  q.active.splice(j,1);
  if(!m.failed.length){q.done++;continue}
  m.pending=m.failed;m.failed=[];
  if(m.attempt>=config[3]){
   if(!q.dead.length)event(names[i]+' queue sent message #'+m.id+' to dead letters');
   q.dead.push(m);
  } else {
   m.due=clock+100*2**m.attempt++;q.delayed.push(m);q.retries++;
  }
 }
}
function tick(){
 clock++;
 queues.forEach((q,i)=>{
  const rate=halt?0:rates[i][0]*(clock<=burstEnd?5:1);
  q.acc+=Math.round(rate*10);
  while(q.acc>=1000){
   q.acc-=1000;
   const t=topics[tickID++%topics.length];
   q.ready.push({id:tickID,topic:t.id,pending:t.subs.slice(),failed:[],attempt:0,at:clock});
   q.sent++;q.expected+=t.subs.length;t.count++;q.traffic[0]=clock;
  }
  finishCalls(q,i);
  for(let j=q.delayed.length-1;j>=0;j--){
   const m=q.delayed[j];
   if(m.due<=clock){m.at=clock;q.ready.push(m);q.delayed.splice(j,1)}
  }
  if(clock>=q.nextPoll)scale(q,i);
  while(q.active.length<q.scaled && q.head<q.ready.length){
   const m=q.ready[q.head++];q.waits+=clock-m.at;q.starts++;batch(m);q.active.push(m);q.traffic[1]=clock;
  }
  if(q.head>256 && q.head*2>q.ready.length){q.ready=q.ready.slice(q.head);q.head=0}
 });
 if(clock===burstEnd)event('Burst ended. Normal arrival rates restored.');
 if(guided)advanceGuide();
 if(clock%100===0)sample();
 if(!halt && outstanding()>=20000){
  halt=true;setPlaying(false);event('Capacity limit reached. Arrivals stopped. Resume to drain.');
 }
}
function sample(){
 history.push({t:clock/100,depth:queues.map(q=>q.ready.length-q.head),workers:queues.map(q=>q.scaled),
  sent:sum('sent'),done:sum('done'),dead:queues.reduce((n,q)=>n+q.dead.length,0),received:sum('received')});
 if(history.length>3601)history.shift();
}
// The guided run uses the same scheduler, retry rules and subscriber states as manual runs.
function advanceGuide(){
 if(clock===600){
  halt=true;
  $('story').textContent='60 messages published. One subscriber is offline. Other subscribers keep receiving messages.';
 }else if(clock===1100){
  $('story').textContent='Retries are running out. Failed messages move to dead letters so healthy work can continue.';
 }else if(clock===1700){
  const parked=queues.reduce((a,q)=>a+q.dead.length,0);
  allSubs().forEach(retire);
  event('Subscriber restored');
  $('story').textContent=parked+' messages parked. The subscriber is back. Replaying only its missing deliveries…';
 }else if(clock===2000){
  requeue();
 }else if(clock>2000 && !outstanding()){
  setPlaying(false);
  endGuide('Recovered · '+sum('done')+' of '+sum('sent')+' messages delivered. '+sum('received')+' of '+sum('expected')+' subscriber calls succeeded. Arrivals stopped.');
  event('Guided run completed');
 }
}
const states=['Healthy','Slow','Offline'];
function rotate(t,s,value){
 s.state=value;event('T'+t.id+' / S'+s.id+' is '+states[value].toLowerCase());paint();
}
function retire(s){s.state=0}
function buildTopics(){
 $('topics').innerHTML=topics.map(t=>`<div class="topic"><div class="topichead"><strong>T${t.id} · <span id="tc${t.id}"></span></strong>
 <button aria-label="Remove last subscriber from T${t.id}" ${t.subs.length===1?'disabled':''}>−</button>
 <button aria-label="Add subscriber to T${t.id}" ${t.subs.length>=10?'disabled':''}>+</button>
 <button aria-label="Remove topic T${t.id}" ${topics.length===1?'disabled':''}>×</button></div>
 <div class="subs">${t.subs.map(s=>`<button class="endpoint" id="s${t.id}-${s.id}">S${s.id}<b>0</b><span>Healthy</span></button>`).join('')}</div></div>`).join('');
 document.querySelectorAll('.topic').forEach((box,i)=>{
  const t=topics[i],buttons=box.querySelectorAll('.topichead button');
  const change=fn=>()=>{fn();event('T'+t.id+' routing updated for future messages');buildTopics();paint()};
  buttons[0].onclick=change(()=>retire(t.subs.pop()));
  buttons[1].onclick=change(()=>addSub(t));
  buttons[2].onclick=change(()=>{t.subs.forEach(retire);topics.splice(i,1)});
  t.subs.forEach(s=>{$('s'+t.id+'-'+s.id).onclick=()=>rotate(t,s,(s.state+1)%3)});
 });
 $('add').disabled=topics.length>=8;
}
function graph(){
 const rows=history.slice(-61),max=Math.max(4,...rows.flatMap(r=>r.depth));
 const ceiling=Math.ceil(max/4)*4;
 let svg='';
 for(let j=0;j<=4;j++){
  const y=10+j*29;
  svg+='<path stroke="var(--border)" d="M52 '+y+'H678"/><text x="44" y="'+(y+4)+'" text-anchor="end">'+(ceiling-j*ceiling/4)+'</text>';
  svg+='<text x="'+(52+152*j)+'" text-anchor="'+(j===4?'end':'start')+'" y="148">'+(rows[0].t+j*15)+'s</text>';
 }
 names.forEach((n,i)=>{
  const points=rows.map((r,j)=>[52+j*626/60,126-r.depth[i]*116/ceiling].join(','));
  svg+='<polyline fill="none" stroke="'+tones[i]+'" stroke-width="2.6" points="'+points.join(' ')+'"/><circle fill="'+tones[i]+'" cx="'+points.at(-1).split(',')[0]+'" cy="'+points.at(-1).split(',')[1]+'" r="3"/>';
 });
 $('graph').innerHTML='<g font-size="12" font-family="monospace" fill="currentColor">'+svg+'</g>';
}
$('metrics').innerHTML=['Published','Waiting','In flight','Retry delay','Delivered','Dead letters'].map(x=>'<div class="metric">'+x+'<b class="value">0</b></div>').join('');
$('key').innerHTML=names.map((n,i)=>'<b style="color:'+tones[i]+'">● '+n+'</b>').join('');
$('lanes').innerHTML=names.map((n,i)=>`<div class="lane row" style="--tone:${tones[i]}">
<div class="node"><strong>${n}</strong><span></span><i class="dot"></i></div>
<div class="node"><strong></strong>waiting<div class="meter"><i></i></div><i class="dot"></i></div>
<div class="node"><strong></strong>busy / total<div class="pods"></div><i class="dot"></i></div>
<div class="node"><strong></strong>delivered</div></div>`).join('');
function paint(){
 const count=field=>queues.reduce((n,q)=>n+q[field].length,0);
 const waiting=count('ready')-sum('head'),dead=count('dead');
 const metrics=[sum('sent'),waiting,count('active'),count('delayed'),sum('done'),dead];
 document.querySelectorAll('.value').forEach((e,i)=>e.textContent=fmt(metrics[i]));
 $('state').textContent=playing?'● Running':clock?'Paused':'Ready';
 $('time').textContent=stamp(clock);
 $('stop').textContent=halt?'Resume arrivals':'Stop arrivals';
 $('burst').disabled=burstEnd>clock;
 $('burst').textContent=burstEnd>clock?'Burst · '+Math.ceil((burstEnd-clock)/100)+'s':'↗ 5× burst · 15s';
 document.querySelectorAll('.lane').forEach((lane,i)=>{
  const q=queues[i],cells=lane.children,depth=q.ready.length-q.head;
  cells[0].querySelector('span').textContent=+(halt?0:rates[i][0]*(burstEnd>clock?5:1)).toFixed(1)+' msg/s';
  cells[1].firstChild.textContent=fmt(depth);
  cells[1].querySelector('.meter i').style.width=Math.min(100,100*depth/(rates[i][2]*rates[i][3]))+'%';
  cells[2].firstChild.textContent=q.active.length+' / '+q.scaled;
  cells[2].querySelector('.pods').innerHTML=Array.from({length:q.scaled},(_,j)=>'<i class="'+(j<q.active.length?'busy':'')+'"></i>').join('');
  cells[3].firstChild.textContent=fmt(q.done);
  q.traffic.forEach((at,j)=>cells[j].classList.toggle('active',clock-at<90));
 });
 topics.forEach(t=>{
  $('tc'+t.id).textContent=fmt(t.count)+' sent';
  t.subs.forEach(s=>{
   const b=$('s'+t.id+'-'+s.id);b.dataset.state=s.state;
   b.style.setProperty('--status','var(--'+['ok','medium','high'][s.state]+')');
   b.querySelector('span').textContent=states[s.state];b.querySelector('b').textContent=fmt(s.received);
   b.title='High / medium / low deliveries: '+s.by.join(' / ');
  });
 });
 $('tip').textContent=dead?'Restore offline endpoints, then replay failed deliveries. Successful endpoints are skipped.':
 allSubs().some(s=>s.state===2)?'Offline calls fail. Watch retries move into dead letters after the retry limit.':
 allSubs().some(s=>s.state===1)?'Slow calls hold workers until their batch finishes. Restoring an endpoint affects new calls.':
 halt?'Arrivals stopped. Watch waiting and in-flight work drain.':
 waiting?'The meter shows waiting work relative to the pool’s maximum target depth. Filled squares are busy workers.':
 'Try a burst to trigger scaling. Select a subscriber twice to simulate an outage.';
 $('replay').disabled=!dead;
 $('dead').textContent=fmt(dead)+' parked messages · '+fmt(sum('retries'))+' retries scheduled in total.';
 $('dlq').innerHTML=queues.map((q,i)=>q.dead.length?'<div>'+names[i]+' · '+fmt(q.dead.length)+' · First #'+q.dead[0].id+' / T'+q.dead[0].topic+'</div>':'').join('');
 $('events').innerHTML=log.map(([t,s])=>'<div><time>'+t+'</time>'+s+'</div>').join('');
 const windowStart=history.at(-Math.min(history.length,6));
 $('through').textContent=((history.at(-1).done-windowStart.done)/Math.max(1,history.at(-1).t-windowStart.t)).toFixed(1)+' msg/s delivered · '+fmt(sum('received'))+' / '+fmt(sum('expected'))+' endpoint calls successful';
 $('wait').textContent='Mean queue wait '+(sum('waits')/Math.max(1,sum('starts'))/100).toFixed(2)+'s';
 graph();
}
function requeue(){
 for(const q of queues){for(const m of q.dead){m.attempt=0;m.at=clock;q.ready.push(m)}q.dead=[]}
 event('Requeued outstanding deliveries');
}
$('replay').onclick=()=>{
 requeue();setPlaying(true);paint();
};
$('play').onclick=()=>{setPlaying(!playing);paint()};
$('step').onclick=()=>{for(let j=0;j<100;j++)tick();setPlaying(false);paint()};
$('burst').onclick=()=>{halt=false;burstEnd=clock+1500;event('5× traffic burst started');setPlaying(true);paint()};
$('reset').onclick=reset;
$('stop').onclick=()=>{halt=!halt;burstEnd=0;event(halt?'Arrivals stopped':'Arrivals resumed');paint()};
$('outage').onclick=()=>{
 const pair=topics.flatMap(t=>t.subs.filter(s=>s.state===0).map(s=>[t,s]))[0];
 if(pair){rotate(...pair,2);setPlaying(true)}else event('No healthy endpoints left');
 paint();
};
$('incident').onclick=()=>{
 const options=topics.flatMap(t=>t.subs.filter(s=>!s.state).map(s=>[t,s]));
 if(options.length){rotate(...options[Math.floor(Math.random()*options.length)],1);setPlaying(true);paint()}
 else{event('No healthy endpoints left');paint()}
};
$('heal').onclick=()=>{allSubs().forEach(retire);event('All endpoints restored for new calls');paint()};
$('add').onclick=()=>{addTopic();event('Added T'+seq);buildTopics();paint()};
function form(values,rows){
 $('error').textContent='';
 $('fields').innerHTML=params.map(([label,v,min,max,step],i)=>`<label>${label}<input required type="number" min="${min}" max="${max}" step="${step||1}" value="${values[i]}"></label>`).join('');
 const cols=['Rate','Min','Target','Max'];
 $('qfields').innerHTML='<div class="qfield"><span>Priority</span>'+cols.map(c=>'<span>'+c+'</span>').join('')+'</div>'+rows.map((row,i)=>'<div class="qfield"><b>'+names[i]+'</b>'+row.map((v,j)=>`<input required aria-label="${names[i]} ${cols[j]}" type="number" min="${j<2?0:1}" max="${[100,50,500,50][j]}" step="${j?1:0.1}" value="${v}">`).join('')+'</div>').join('');
}
$('config').onclick=()=>{form(config,rates);$('settings').showModal()};
$('close').onclick=()=>$('settings').close();
$('defaults').onclick=()=>form(params.map(p=>p[1]),defaults);
$('form').onsubmit=e=>{
 e.preventDefault();
 const nums=id=>Array.from($(id).querySelectorAll('input'),x=>x.valueAsNumber);
 const vals=nums('fields'),raw=nums('qfields'),rows=names.map((_,i)=>raw.slice(4*i,4*i+4));
 if(rows.some(r=>r[1]>r[3])||vals[2]<vals[1]){
  $('error').textContent='Check that minimum ≤ maximum and slow time ≥ processing time.';return;
 }
 config=vals;rates=rows;
 queues.forEach((q,i)=>{
  q.scaled=Math.max(q.active.length,Math.min(rates[i][3],Math.max(q.scaled,rates[i][1])));
  q.lowSince=null;scale(q,i);
 });
 $('settings').close();event('Settings applied');paint();
};
$('export').onclick=()=>{
 const rows=['seconds,high_wait,medium_wait,low_wait,high_workers,medium_workers,low_workers,published,delivered,dead_letters,successful_calls',...history.map(r=>[r.t,...r.depth,...r.workers,r.sent,r.done,r.dead,r.received].join(','))];
 const a=document.createElement('a');a.download='queue-history.csv';a.href=URL.createObjectURL(new Blob([rows.join('\n')],{type:'text/csv'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
document.addEventListener('visibilitychange',()=>{if(document.hidden){setPlaying(false);paint()}});
if($('guide')){
 $('guide').onclick=()=>{
  if(guided){
   endGuide('Guided run stopped. Resume to continue manually or reset to start over.');
   setPlaying(false);paint();return;
  }
  rates=defaults.map(r=>r.slice());config=params.map(p=>p[1]);reset();
  guided=true;$('speed').value='2×';
  rotate(topics[1],topics[1].subs[0],2);
  $('guide').textContent='Stop demo';
  $('story').textContent='Subscriber T2 / S1 is offline. Watch the retry count grow as messages arrive.';
  setPlaying(true);paint();
 };
 document.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(guided && btn && !['guide','theme','export','play','step'].includes(btn.id))
   endGuide('Manual mode. Your changes now control the simulation.');
 },true);
}
let lastPaint=0;
function frame(now){
 if(playing){
  carry+=Math.min(250,Math.max(0,now-prev))*parseFloat($('speed').value);
  prev=now;
  while(carry>=10 && playing){carry-=10;tick()}
  if(now-lastPaint>130||!playing){paint();lastPaint=now}
 }
 requestAnimationFrame(frame);
}
reset();requestAnimationFrame(frame);

if ($('simulator')) {
 $('simulator').removeAttribute('inert');
 $('simulator').setAttribute('aria-busy','false');
 $('guide').disabled=false;
 $('loading').hidden=true;
}
