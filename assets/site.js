const el = id => document.getElementById(id);
const theme = el('theme');
function applyTheme(value) {
  document.documentElement.dataset.theme = value;
  theme.textContent = value === 'dark' ? '☀' : '☾';
  theme.setAttribute('aria-label', 'Switch to ' + (value === 'dark' ? 'light' : 'dark') + ' mode');
}
let initial = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
try { initial = localStorage.getItem('theme') || initial; } catch {}
applyTheme(initial);
theme.hidden = false;
theme.onclick = () => {
  const value = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(value);
  try { localStorage.setItem('theme', value); } catch {}
};

if (el('packets')) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let waiting, busy, stored, down, slow, timer;
  let lines=[];
  function record(message){
    lines.unshift(new Date().toTimeString().slice(0,8)+'  '+message);
    lines=lines.slice(0,8);
    el('stream').textContent=lines.join('\n');
  }
  function draw() {
    el('waiting').textContent = 'Queue · '+waiting;
    el('stored').textContent = 'DB · '+stored;
    el('worker').style.opacity = down ? '.25' : '1';
    el('wa').textContent = down ? 'Offline' : 'Worker A';
    el('kill').textContent = down ? 'Restore A' : 'Stop A';
    el('slow').textContent = slow ? 'Restore DB' : 'Slow DB';
  }
  function packet(path,duration) {
    if(reduced.matches) return;
    const ns='http://www.w3.org/2000/svg';
    const dot=document.createElementNS(ns,'circle'), motion=document.createElementNS(ns,'animateMotion');
    dot.setAttribute('r',6);dot.setAttribute('fill','#ff8428');dot.setAttribute('stroke','white');
    motion.setAttribute('path',path);motion.setAttribute('dur',duration+'ms');
    dot.dataset.worker=path.includes('297 56')?'A':'B';dot.append(motion);el('packets').append(dot);motion.beginElement();
    setTimeout(()=>dot.remove(),duration);
  }
  function tick() {
    busy.forEach((remaining,i)=>{
      if(i===0 && down)return;
      if(remaining && --busy[i]===0){
        stored++;
        record('Worker '+(i?'B':'A')+' committed · total '+stored);
      }
      if(!busy[i] && waiting){
        waiting--;busy[i]=slow?12:4;
        packet('M176 116L297 '+(i?176:56)+' 419 116',busy[i]*240);
      }
    });
    draw();
    if(!waiting && !busy.some(Boolean)){
      clearInterval(timer);timer=null;
      el('trace').textContent='Simulation · '+stored+' events saved. Queue drained.';
    }
  }
  function enqueue(n){
    if(waiting+n>100){el('trace').textContent='Queue full · Wait for a worker to free space.';return}
    record('API accepted '+n+' event(s)');waiting+=n;packet('M48 110H176',225);draw();
    el('trace').textContent='Simulation · '+n+' added. '+(down?'B is handling the queue.':'Each worker handles one event at a time.');
    timer??=setInterval(tick,250);
  }
  el('send').onclick=()=>enqueue(1);
  el('spike').onclick=()=>enqueue(10);
  el('kill').onclick=()=>{
    down=!down;
    record(down?'Worker A offline':'Worker A online');
    if(down && busy[0]){record("Requeued unfinished event");waiting++;busy[0]=0;el('packets').querySelectorAll('[data-worker=A]').forEach(dot=>dot.remove())}
    el('trace').textContent=down?'A offline · Any unfinished event returns to the queue.':'A restored · Both workers can accept work.';
    draw();
  };
  el('slow').onclick=()=>{
    slow=!slow;record('Write delay · '+(slow?3:1)+'s');draw();
    el('trace').textContent='Simulation · New writes take '+(slow?'3 seconds. Watch the backlog grow.':'1 second.');
  };
  el('clear').onclick=()=>{
    lines=[];record('Pipeline ready');
    clearInterval(timer);timer=null;waiting=stored=0;busy=[0,0];down=slow=false;
    el('packets').replaceChildren();draw();el('trace').textContent='Simulation · Send a burst, then stop worker A.';
  };
  el('clear').click();
  const destinations=[['Queue simulator','queue.html'],['FlexCredit and duplicate events','retries.html'],['Token expiry','playground.html#auth'],['Rate limiting','playground.html#limit'],['Cache expiry','playground.html#cache'],['Worker pool','playground.html#pool'],['Production work','#work'],['Career timeline','#experience'],['Technical skills','#skills'],['AI data quality assistant','quality.html'],['Résumé PDF','Vipin_Yadav_Resume.pdf'],['Contact','#contact']];
  function filter(){
    const results=el('results');results.replaceChildren();
    for(const [name,url] of destinations){
      if(!name.toLowerCase().includes(el('find').value.trim().toLowerCase()))continue;
      const a=document.createElement('a');a.href=url;a.textContent=name;a.onclick=()=>el('palette').close();results.append(a);
    }
    if(!results.children.length) results.textContent='No matching links';
  }
  if(!/Mac|iPhone|iPad/.test(navigator.platform))el('search').textContent='Ctrl K';
  el('search').hidden=el('brief').hidden=false;
  el('search').onclick=()=>{el('find').value='';filter();el('palette').showModal();el('find').focus()};
  el('find').oninput=filter;
  el('find').onkeydown=e=>{if(e.key==='Enter')el('results').querySelector('a')?.click()};
  document.addEventListener('keydown',e=>{
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){
      e.preventDefault();if(!document.querySelector('dialog[open]'))el('search').click();
    }
  });
  el('brief').onclick=()=>el('summary').showModal();
  const skills=Array.from(document.querySelectorAll('dd')).flatMap(node=>node.textContent.split(', '));
  const aliases={Go:'Golang',Kubernetes:'K8s',PostgreSQL:'Postgres'};
  el('jd').oninput=()=>{
    const input=el('jd').value;
    const found=skills.filter(k=>new RegExp('\\b('+k+'|'+(aliases[k]||k)+')\\b',k==='Go'?'':'i').test(input)||k==='Go'&&/\b(golang|go programming)\b/i.test(input));
    el('matches').textContent=!input.trim()?'':found.length?'Skills in both lists · '+found.join(', '):'No listed skills detected.';
  };
}

if(el('experiment')){
  // Each click advances a deterministic example. No network or wall clock is involved.
  function experiment(){
    const panel=el('experiment');
    const key=el('auth')?(['limit','cache','pool'].includes(location.hash.slice(1))?location.hash.slice(1):'auth'):'meter';
    document.querySelectorAll('.more a').forEach(a=>{
      if(a.id===key)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    });
    let clock=0, log=[], metric, setup, actions, code, note, intro;
    const report=message=>{log.unshift('+'+clock+'s  '+message);log.length=Math.min(log.length,6)};
    const value=()=>Number(panel.querySelector('input').value);
    if(key==='meter'){
      let totals=[17,17], receipts=new Set(), unsafe=17;
      setup=['Units per event',3,10];
      intro=['FlexCredit concept lab','Deliver event A to tenant 1. Compare the protected counter with a blind increment. The same event ID is independent for tenant 2.'];
      metric=()=>`Tenant 1 · ${totals[0]} protected / ${unsafe} blind   |   Tenant 2 · ${totals[1]} protected`;
      function deliver(tenant,worker){
        const id=tenant+':A';
        if(!tenant)unsafe+=value();
        const seen=receipts.has(id);
        if(!seen){receipts.add(id);totals[tenant]+=value()}
        report(worker+' · T'+(tenant+1)+' / A · '+(seen?'receipt found, skipped':'committed +'+value()));
        panel.querySelector('input').disabled=true;
      }
      actions={'Deliver A':()=>deliver(0,'W1'),'Race two workers':()=>{report('W2 waits for the tenant/event lock');deliver(0,'W1');deliver(0,'W2')},'Crash + retry':()=>{deliver(0,'W1');report('Crash before ACK. Broker redelivers.');deliver(0,'W2')},'Same ID, tenant 2':()=>deliver(1,'W2')};
      code='type Key struct { Tenant, Event string }\n// Within one transaction, after acquiring the lock\nif inserted { return addUsage(tx, tenant, units) }\nreturn nil';
      note='This model steps through one possible lock order. A lock serializes the workers. A durable receipt tells the next worker the event already counted. Reset to change the event payload.';
    }else if(key==='auth'){
      let expires=0, issued=false,revoked=false;
      intro=['Token expiry','Issue a synthetic token and try a request before and after expiry.'];
      setup=['Token lifetime (seconds)',5,30];
      actions={'Issue token':()=>{issued=true;revoked=false;expires=clock+value();report('Token issued')},'Request':()=>report(issued&&!revoked&&clock<expires?'200 · Access granted':'401 · '+(!issued?'No token':revoked?'Revoked':'Expired')),'+1 sec':()=>clock++,'+5 sec':()=>clock+=5,'Revoke':()=>{revoked=issued;report(issued?'Token revoked':'No active token')}};
      metric=()=>!issued?'No token':revoked?'Revoked':'Lifetime left · '+Math.max(0,expires-clock)+'s';
      code='if revoked || !now.Before(expires) { return ErrUnauthorized }';
      note='Short lifetimes limit exposure. Immediate revocation needs shared state. This illustration assumes prior signature and claim validation.';
    }else if(key==='limit'){
      let tokens=5,ok=0,no=0;
      intro=['Token bucket','The bucket holds five tokens. Each accepted request consumes one. Advance the clock to refill it.'];
      setup=['Tokens per second',2,5];
      function send(n){let used=Math.min(tokens,n);ok+=used;no+=n-used;tokens-=used;report(used+' allowed, '+(n-used)+' rate limited')}
      metric=()=>`Tokens · ${tokens}/5   Allowed · ${ok}   HTTP 429 · ${no}`;
      actions={'Send request':()=>send(1),'Burst ×10':()=>send(10),'+1 sec':()=>{clock++;tokens=Math.min(5,tokens+value());report('Refilled')}};
      code='tokens = min(capacity, tokens + elapsed * rate)\nif tokens < 1 { return false }\ntokens--\nreturn true';
      note='A bucket absorbs brief spikes. Multiple instances need coordinated updates for a global limit.';
    }else if(key==='cache'){
      let db=1, cached, until=0,reads=0;
      intro=['Cache expiry','Read once, update the database and read again. Compare the two versions before the cache expires.'];
      setup=['Cache lifetime (seconds)',5,30];
      metric=()=>`DB · v${db}   Cache · ${clock<until?'v'+cached:'empty'}   DB reads · ${reads}`;
      actions={'Read':()=>{if(clock<until)report('Hit · v'+cached+(cached===db?'':' (stale)'));else{cached=db;until=clock+value();reads++;report('Miss · loaded v'+db)}},'Update DB':()=>report('Wrote v'+(++db)),'Invalidate':()=>{until=0;report('Evicted')},'+5 sec':()=>clock+=5};
      code='if now.Before(entry.Expires) { return entry.Value }\nreturn loadAndCache(key)';
      note='Longer lifetimes can reduce reads while increasing the stale-data window. Explicit eviction brings the next read up to date.';
    }else{
      let queued=0, active=[],done=0;
      intro=['Bounded worker pool','Submit ten jobs, then advance the clock. Each job takes two seconds. Adjust concurrency to compare drain times.'];
      setup=['Concurrent workers',3,10];
      function start(){while(queued && active.length<value()){queued--;active.push(clock+2)}}
      metric=()=>`Waiting · ${queued}   Busy · ${active.length}   Done · ${done}`;
      actions={'Queue 10 jobs':()=>{queued+=10;start();report('Submitted 10 jobs')},'+1 sec':()=>{clock++;let before=active.length;active=active.filter(end=>end>clock);done+=before-active.length;report((before-active.length)+' completed');start()}};
      code='for i := 0; i < workers; i++ {\n    go func() { for job := range jobs { run(job) } }()\n}';
      note='Reducing the limit lets active jobs finish. New jobs use the new limit on the next step. More workers can overload downstream services.';
    }
    panel.innerHTML='<h2></h2><p></p><label></label><div class="console" role="status"><b></b><span></span></div><div class="actions"></div><p></p><details><summary>Illustrative Go snippet</summary><pre></pre></details>';
    panel.querySelector('h2').textContent=intro[0];
    panel.querySelector('p').textContent=intro[1];
    panel.querySelector('label').innerHTML=setup[0]+'<input type="number" min="1" max="'+setup[2]+'" value="'+setup[1]+'">';
    panel.querySelector('pre').textContent=code;
    panel.querySelectorAll('p')[1].textContent=note;
    const paint=()=>{
      panel.querySelector('b').textContent='t = '+clock+'s  ·  '+metric();
      panel.querySelector('span').textContent=log.join('\n')||'Simulation ready';
    };
    for(const [title,action] of Object.entries({...actions,Reset:experiment})){
      const button=document.createElement('button');button.textContent=title;
      button.onclick=()=>{
        if(title==='Reset'){experiment();return}
        if(!panel.querySelector('input').reportValidity())return;
        action();paint();
      };
      panel.querySelector('.actions').append(button);
    }
    panel.querySelector('input').required=true;
    paint();
  }
  experiment();window.addEventListener('hashchange',experiment);
}
