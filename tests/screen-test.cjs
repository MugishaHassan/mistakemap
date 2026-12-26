'use strict'
// The pages in a real browser, used the way a teacher would. Needs Chrome and: npm install playwright-core axe-core
// Run: node tests/screen-test.cjs   or one part: home, class, trust, saving, again, quiz, proof, offline, phones, print, file
const assert=require('assert'),http=require('http'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'..')
const {chromium}=require('playwright-core'),axe=fs.readFileSync(require.resolve('axe-core'),'utf8')
const TYPES={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',png:'image/png',webmanifest:'application/manifest+json'},PAGES=['index.html','class.html','quiz.html','proof.html']
const only=process.argv[2],problems=[],waiting=[];let stuck=false
const server=http.createServer((q,r)=>{if(stuck){waiting.push(r);return}let f=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname));if(f.endsWith(path.sep))f+='index.html';fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':TYPES[f.split('.').pop()]||'text/plain'});r.end(e?'':b)})})
// The page redraws in the pop-up's close event, a moment after the click, so wait until the pop-up is gone.
const shut=async p=>{await p.click('dialog [data-stop]');await p.waitForFunction(()=>!document.querySelector('dialog'))}
const text=(p,s)=>p.locator(s).first().innerText(),all=(p,s)=>p.$$eval(s,x=>x.map(e=>e.textContent.trim()))
async function check(p,name){
 await p.evaluate(axe);const bad=await p.evaluate(()=>axe.run(document,{resultTypes:['violations']}).then(r=>r.violations.map(v=>v.id+': '+v.nodes.slice(0,3).map(n=>n.target+' '+(n.any[0]?.message||'')).join(' | '))))
 assert(!bad.length,name+' accessibility: '+bad.join(' ; '));assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' scrolls sideways')
}
const type=async(p,word)=>{for(const c of word)await p.click(`#pad [data-l="${c}"]`)},rest=p=>p.evaluate(()=>refresh())
const words=p=>p.evaluate(()=>quizOf().words),group=async(p,name)=>{await rest(p);return p.$$eval('.group',(g,name)=>[...(g.find(x=>x.querySelector('h3')?.textContent===name)?.querySelectorAll('.who li')||[])].map(x=>x.textContent),name)}
const kept=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('mistakemap-2')||'[]')),pages=async p=>(await p.pdf({format:'A4',printBackground:true})).toString('latin1').match(/\/Type\s*\/Page[^s]/g).length
const flip=(w,i)=>w.slice(0,i)+(w[i]==='A'?'B':'A')+w.slice(i+1)
const parts={
 async home(b,base){
  const p=await b.page(1280,800);await p.goto(base);assert.equal((await all(p,'.book')).length,2);assert.equal((await all(p,'.book .why')).length,0);await check(p,'home')
  await p.click('#more');assert.match(await text(p,'.book:nth-child(1) .why'),/keeps the bigger bottom/);assert.match(await text(p,'.book:nth-child(2) .why'),/forgets to change the tops/);assert.equal(await text(p,'#more'),'Now try it yourself')
  assert.deepEqual(await p.$$eval('.book .sum.new',x=>x.map(s=>[...s.querySelectorAll('.fr')].at(-1).getAttribute('aria-label'))),['2 over 3','2 over 6'])
  // Every mistake a visitor can pick is found, and mixed answers are not forced into one.
  const plan=await p.evaluate(()=>addWays.map(w=>sums.map(q=>answerOf(w,q).key)))
  for(let i=0;i<plan.length;i++){for(const k of plan[i])await p.click(`#desk [data-k="${k}"]`);if(i)assert.equal(await p.locator('.ways li.found b').innerText(),await p.evaluate(i=>addWays[i].name,i));else assert.match(await text(p,'#desk h3'),/correctly/);if(i===2)await check(p,'found');await p.click('#desk [data-again]')}
  await p.click(`#desk [data-k="${plan[1][0]}"]`);await p.click(`#desk [data-k="${plan[4][1]}"]`);assert.match(await text(p,'#desk h3'),/No single way/);await check(p,'no single way')
  assert(await p.$$eval('#maps td.tells',x=>x.length)<20);await p.click('#q1');assert.equal(await p.$$eval('#maps td.tells',x=>x.length),25,'every answer gives its way away');await check(p,'map')
 },
 async class(b,base){
  // Adding: learners write their own answers, and the teacher taps what they wrote.
  const p=await b.page(1280,900);await p.goto(base+'class.html');await check(p,'start');await p.fill('[name=name]','<b>P6');await p.click('#new .main');assert.match(await text(p,'h1'),/^<b>P6: adding fractions$/,'names are shown as text');await check(p,'board')
  const w=await words(p);for(let i=0;i<5;i++)await type(p,w[i])
  await type(p,flip(w[1],2));await type(p,w[1].slice(0,2)+w[2].slice(2));await type(p,'XXXXX');await type(p,'A--B-');await p.click('[data-do=allright]')
  const names=await p.evaluate(()=>TOPICS.add.ways.map(w=>w.name));assert.deepEqual(await group(p,names[1]),['2','6'],'one slip still counts');for(let i=2;i<5;i++)assert.deepEqual(await group(p,names[i]),[String(i+1)])
  assert.match(await text(p,'.rest'),/Switching between two ways[\s\S]*7[\s\S]*No clear pattern[\s\S]*8[\s\S]*Too few answers[\s\S]*9[\s\S]*Already right[\s\S]*1[\s\S]*10/);assert.match(await text(p,'#groups h2'),/4 groups to teach/);await check(p,'groups')
  // The button shows what the learner wrote, in either form, for every way of thinking.
  assert(await p.evaluate(()=>quizOf().questions.every((q,k)=>quizOf().ways.every((w,i)=>q.options[Quiz.LETTERS.indexOf(quizOf().words[i][k])].key===answerOf(w,q).key))))
  // Undo opens the last learner again, with four answers left.
  await p.click('[data-do=undo]');assert.equal(await p.inputValue('#who'),'10');assert.equal((await all(p,'.slots>span')).filter(Boolean).length,4);await type(p,w[0][4]);await rest(p);assert.equal((await all(p,'.people li')).length,10)
  // A number that is already used is refused, also for the one-tap button.
  for(const go of [()=>type(p,'A'),()=>p.click('[data-do=allright]')]){await p.fill('#who','3');await go();assert.match(await text(p,'.last'),/3 already has answers/);assert.equal((await all(p,'.slots>span')).join(''),'')}
  assert.deepEqual(await group(p,names[2]),['3'],'learner 3 must not change')
  // A half-entered learner is kept while another one is changed, and after a reload.
  await p.fill('#who','14b');await type(p,w[4].slice(0,2));await p.click('.people [data-edit="8"]');assert.equal(await p.inputValue('#who'),'8');await type(p,w[3]);assert.equal(await p.inputValue('#who'),'14b');assert.equal((await all(p,'.slots>span')).filter(Boolean).length,2)
  await p.reload();assert.equal(await p.inputValue('#who'),'14b');await type(p,w[4].slice(2));assert.deepEqual(await group(p,names[4]),['5','14b']);assert.deepEqual(await group(p,names[3]),['4','8'])
  await p.click('.people [data-edit="9"]');await p.click('[data-do=remove]');assert.equal((await all(p,'.people li')).length,10)
  // A pasted list: answers written out, one of them simplified, a used number and a line that makes no sense.
  const typed=await p.evaluate(()=>{const z=quizOf(),t=z.questions.map(q=>answerOf(z.ways[2],q));return [t.map(a=>a.show).join(' '),t.map(a=>a.key).join(', ')]})
  await p.click('details summary');await p.fill('#bulk',`20 ${typed[0]}\n21, ${typed[1]}\n3 ${typed[0]}\n22 1/2 1/3\nhello`);await p.click('[data-do=bulk]');assert.deepEqual(await group(p,names[2]),['3','20','21']);assert.match(await text(p,'#bulknote'),/2 added\. 2 lines not understood.*1 number already used/);assert.equal(await p.inputValue('#bulk'),'22 1/2 1/3\nhello\n3 '+typed[0])
  // The practice questions are in neither check.
  assert(await p.evaluate(()=>{const seen=new Set([open.rounds[0].seed,otherSeed(open.topic,open.rounds[0].seed)].flatMap(s=>quizFor(open.topic,s).questions.map(looks)));return practice().length>=5&&practice().every(q=>!seen.has(looks(q)))}))
  await p.click('[data-do=full]');assert(await p.locator('dialog.full').isVisible());await check(p,'full screen');for(const [w,h] of [[1280,720],[1024,768],[1920,1080]]){await p.setViewportSize({width:w,height:h});assert(await p.evaluate(()=>{const d=document.querySelector('dialog.full');return d.scrollHeight<=d.clientHeight+1}),'the full screen board needs scrolling at '+w)}await p.setViewportSize({width:1280,height:900});await p.click('dialog .main');await p.waitForSelector('dialog',{state:'detached'})
  // Deleting needs two clicks.
  await p.click('[data-do=home]');assert.match(await text(p,'.saved li'),/<b>P6, adding fractions, .*12 learners/);await check(p,'saved');await p.click('[data-open]');assert.equal((await all(p,'.people li')).length,12);await p.click('[data-do=home]')
  await p.click('[data-drop]');assert.equal(await text(p,'[data-drop]'),'Delete for good?');await p.click('[data-drop]');assert.equal(await p.locator('.saved').count(),0);assert.equal((await kept(p)).length,0)
 },
 async trust(b,base){
  // Testing the groups on an invented class: the reading is hidden until the end, and the rule follows the count.
  const p=await b.page(1280,900);await p.goto(base+'class.html#demo');const names=await p.evaluate(()=>TOPICS.add.ways.map(w=>w.name));await p.click('[data-do=talk]');await check(p,'talk')
  for(let i=0;i<5;i++){assert.match(await text(p,'dialog'),new RegExp(`${i+1} of 5[\\s\\S]*How did you get`));assert(!/MistakeMap said|fit/.test(await text(p,'dialog')),'the reading must stay hidden');const h=await p.evaluate(()=>{const who=document.querySelector('dialog h2').textContent.replace('Talk to learner ',''),a=list().find(x=>x.who===who),r=read(quizOf(),a.word);return r.way});await p.click(`dialog [data-h="${i===4?'other':h}"]`)}
  assert.match(await text(p,'dialog h2'),/You agree on 4 of 5/);assert.equal(await p.locator('dialog tr.off').count(),1);await check(p,'talk result');await shut(p);assert.match(await text(p,'#trust'),/agree on 4 of 5[\s\S]*only a first look/)
  // Every count from 0 to 40, against the rule written on the proof page.
  const bad=await p.evaluate(()=>{const z=quizOf(),fine=list().filter(a=>{const r=read(z,a.word);return r.kind==='clear'&&r.way>0}),out=[]
   for(const n of [5,19,20,30,39,40])for(let yes=0;yes<=n;yes++){open.rounds[0].talks=Array.from({length:n},(_,i)=>{const a=fine[i%fine.length];return {who:a.who,heard:(i*7)%n<yes?read(z,a.word).way:'other'}});const t=open.rounds[0].talks.map(agreed),f=t.slice(0,20).filter(Boolean).length,all=t.filter(Boolean).length,v=verdict()
    const want=n<20?/first look/:f>=16?/Use the groups/:f<12?/Do not use/:n<40?/Go on to 40/:all>=30?/Use the groups/:/Do not use/;if(all!==yes||!want.test(v))out.push([n,yes,f,v])}open.rounds[0].talks=[];return out});assert.deepEqual(bad,[])
  assert.equal((await kept(p)).length,0,'invented classes are not saved')
  // After the groups were seen, the talk says that it is not blind.
  assert.match(await text(p,'#trust'),/not a blind test/)
  // Hidden until five learners were asked: no reading, no colour, no groups, also after a reload.
  const q=await b.page(1280,900);await q.goto(base+'class.html');await q.click('#new .main');await q.check('#blind');const w=await words(q)
  for(let i=1;i<=6;i++)await type(q,w[1+i%4]);await rest(q)
  const unseen=async()=>{assert.equal(await q.locator('#groups,.group,[data-do=jump],[data-do=plan]').count(),0);assert.equal(await q.locator('#list [class^=w],.last[class*=" w"]').count(),0);const shown=await text(q,'#work');for(const name of names.slice(1))assert(!shown.includes(name),'the reading is shown: '+name);assert.match(await text(q,'#trust'),/6 papers typed in[\s\S]*Talk to five learners[\s\S]*Show the groups now/)}
  assert.match(await text(q,'.last'),/6\. Saved/);await unseen();await check(q,'hidden');await q.reload();await unseen();assert.equal((await kept(q))[0].blind,true)
  const answer=async i=>q.click(`dialog [data-h="${await q.evaluate(()=>{const who=document.querySelector('dialog h2').textContent.replace('Talk to learner ','');return read(quizOf(),list().find(x=>x.who===who).word).way})}"]`)
  await q.click('[data-do=talk]');for(let i=0;i<5;i++)await answer();await shut(q);await rest(q);assert.equal(await q.locator('.group,#groups').count(),0,'five talks must not show the groups');assert.match(await text(q,'#trust'),/You and MistakeMap agree on 5 of 5[\s\S]*still hidden[\s\S]*Talk to more learners[\s\S]*Show the groups[\s\S]*See each answer/);assert.equal(await q.locator('[data-do=second]').count(),0,'a second check would give the groups away');await check(q,'hidden after five')
  await q.reload();assert.equal(await q.locator('.group,#groups').count(),0);await q.click('[data-do=unhide]')
  assert.match(await text(q,'#groups .titles'),/4 groups to teach[\s\S]*agreed on 5 of 5 you asked[\s\S]*one group a day, biggest first/);assert.match(await text(q,'#trust'),/first 5 talks before you saw the groups/)
  // One learner is left, and after that a small class gets a plain result.
  await q.click('#trust [data-do=talk]');await answer();await shut(q);assert.match(await text(q,'#trust'),/You agree on 6 of 6\. That is too few to be sure, so keep asking as you teach\./);assert(!/nobody left|Keep going/.test(await text(q,'#trust')))
  const r=await b.page(1280,900);await r.goto(base+'class.html');await r.click('#new .main');await r.check('#blind');await type(r,(await words(r))[1]);await rest(r);await r.click('[data-do=unhide]');assert.equal(await r.locator('.group').count(),1);assert.match(await text(r,'#trust'),/not a blind test/)
  // Ten talks in a larger class, and still nothing is shown until the button.
  const t=await b.page(1280,900);await t.goto(base+'class.html#demo');assert.equal(await t.locator('.group').count(),4);await t.click('[data-do=tryhidden]');assert.equal(await t.locator('.group,#list [class^=w]').count(),0)
  const say=async()=>t.click(`dialog [data-h="${await t.evaluate(()=>read(quizOf(),list().find(x=>x.who===document.querySelector('dialog h2').textContent.replace('Talk to learner ','')).word).way)}"]`)
  for(const n of [5,10]){await t.click('#trust [data-do=talk]');for(let i=0;i<5;i++)await say();await shut(t);await rest(t);assert.equal(await t.locator('.group,#groups').count(),0);assert.match(await text(t,'#trust'),new RegExp(`agree on ${n} of ${n}[\\s\\S]*still hidden`))}
  await check(t,'demo hidden');await t.click('[data-do=unhide]');assert.equal(await t.locator('.group').count(),4);assert.match(await text(t,'#groups .titles'),/agreed on 10 of 10 you asked/);assert.equal((await kept(t)).length,0,'the invented class is still not saved')
 },
 async saving(b,base){
  // Two tabs with two classes must not wipe out each other's work.
  const p=await b.page(1000,800);await p.goto(base+'class.html');await p.fill('[name=name]','One');await p.click('#new .main');const q=await p.context().newPage();await q.goto(base+'class.html');await q.fill('[name=name]','Two');await q.click('#new .main');await q.click('[data-do=allright]');await p.click('[data-do=allright]');await p.click('[data-do=allright]')
  assert.deepEqual((await kept(p)).map(c=>c.name+c.rounds[0].list.length).sort(),['One2','Two1'])
  // The same class in two tabs: nobody is lost, and a removed learner stays removed.
  const c=await b.page(1000,800);await c.goto(base+'class.html');await c.fill('[name=name]','Same');await c.click('#new .main');const all5=p=>p.click('[data-do=allright]'),who=async()=>(await kept(c)).find(x=>x.name==='Same').rounds[0].list.map(a=>a.who).sort()
  await all5(c);const d=await c.context().newPage();await d.goto(base+'class.html');await d.locator('.saved li',{hasText:'Same'}).locator('[data-open]').click();await all5(d);await all5(d);await c.waitForFunction(()=>list().length===3);await all5(c);assert.deepEqual(await who(),['1','2','3','4'])
  await d.waitForFunction(()=>list().length===4);await d.click('.people [data-edit="2"]');await d.click('[data-do=remove]');await c.waitForFunction(()=>list().length===3);await all5(c);assert.deepEqual(await who(),['1','3','4','5']);await c.reload();await rest(c);assert.equal(await c.locator('.people li').count(),4)
  // Also when this tab never heard of the other tab's change.
  assert.deepEqual(await c.evaluate(()=>{const s=JSON.parse(localStorage.getItem(KEY)),k=s.find(x=>x.name==='Same');k.rounds[0].list.push({who:'40',word:'AAAAA'});k.rounds[0].list=k.rounds[0].list.filter(a=>a.who!=='1');localStorage.setItem(KEY,JSON.stringify(s));list().splice(list().findIndex(a=>a.who==='3'),1);save();return list().map(a=>a.who)}),['4','5','40'])
  // Damaged saves and a full disk do not break the page.
  await p.evaluate(()=>{sessionStorage.clear();localStorage.setItem('mistakemap-2','[{"topic":"add"},null,3]')});await p.reload();assert.equal(await p.locator('.saved').count(),0);await p.evaluate(()=>localStorage.setItem('mistakemap-2','{oops'));await p.reload();assert.match(await text(p,'h1'),/how your class is thinking/)
  const n=await b.page(1000,800);await n.addInitScript(()=>{Storage.prototype.setItem=()=>{throw Error('full')}});await n.goto(base+'class.html');await n.click('#new .main');await n.click('[data-do=allright]');assert.match(await text(n,'#kept'),/not saving/)
 },
 async again(b,base){
  // The two kinds with letters, the keyboard, and a second check.
  for(const t of ['compare','decimals']){
   const p=await b.page(1280,900);await p.goto(base+'class.html');await p.check(`[value=${t}]`);await p.click('#new .main');const w=await words(p);for(const x of w.slice(0,-1))await type(p,x);await p.locator('h2').first().click();await p.keyboard.type(w.at(-1).toLowerCase())
   const names=await p.evaluate(t=>TOPICS[t].ways.map(w=>w.name),t);for(let i=1;i<w.length;i++)assert.deepEqual(await group(p,names[i]),[String(i+1)]);assert.equal(await p.locator('#pad [data-l=X]').count(),0);await check(p,t)
   await p.click('details summary');await p.fill('#bulk',`30 ${w[1]}\n31, ${[...w[1]].join(' ')}\n32 ABC`);await p.click('[data-do=bulk]');assert.deepEqual(await group(p,names[1]),['2','30','31']);for(const x of ['30','31']){await p.click(`.people [data-edit="${x}"]`);await p.click('[data-do=remove]')}
   const looks=()=>p.evaluate(()=>quizOf().questions.map(q=>[...q.parts].map(textOf).sort().join())),first=await looks();await p.click('[data-do=second]');const next=await looks();assert(!next.some(q=>first.includes(q)),'a question came back')
   assert.equal(await p.inputValue('#who'),'1');const v=await words(p);await type(p,v[0]);await type(p,v[0]);await type(p,v[2]);await type(p,v[1]);await rest(p)
   assert.deepEqual(await p.$$eval('#after section:last-child table.plain tbody tr',r=>r.slice(0,3).map(x=>[...x.children].slice(1).map(c=>c.textContent).join())),['1,1,0,0,0','1,0,1,0,0','1,0,0,1,0']);await check(p,t+' second check')
   await p.click('[data-round="0"]');await rest(p);assert.equal((await all(p,'.people li')).length,w.length);await p.close()
  }
  const p=await b.page(1280,900);await p.goto(base+'class.html#demo');assert.equal((await all(p,'.people li')).length,79);assert.match(await text(p,'#work'),/This class is invented/)
  await p.click('[data-do=jump]');assert(await p.evaluate(()=>document.activeElement.id==='groups'));await p.click('[data-do=second]');await p.click('[data-do=fill]');assert.match(await text(p,'#work'),/Who changed\?/)
 },
 async quiz(b,base){
  const p=await b.page(1280,900);await p.goto(base+'quiz.html');assert.equal(await text(p,'#found h2'),'One wrong idea gets full marks on this quiz');assert.match(await text(p,'#found'),/“Smallest gap wins” scores 4 out of 4[\s\S]*One careless answer can hide which is which/);await check(p,'quiz')
  let n=0;while(await p.locator('#addit').count()&&n++<8)await p.click('#addit');assert.equal(await text(p,'#found h2'),'This quiz gives each of these mistakes away, even after one slip');assert.equal(await p.$$eval('.fooled',x=>x.length),0);assert(n<=4,'too many extra questions: '+n);await check(p,'mended quiz')
  await p.click('[data-s=add]');assert.match(await text(p,'#found'),/but not always why[\s\S]*“Adds the tops, keeps the bigger bottom” and “Matches the bottoms, forgets the tops” give the same answer every time/)
  await p.click('[data-s=decimals]');assert.match(await text(p,'#found h2'),/full marks/)
  await p.fill('#own','1/2 + 1/3\n<img src=x onerror=alert(1)>\n3/4 or 5/6\n1/0 + 1/2');assert.match(await text(p,'#wrong'),/<img[\s\S]*another kind[\s\S]*zero[\s\S]*1 question is of another kind|<img[\s\S]*zero[\s\S]*1 question is of another kind/);assert.equal(await p.locator('#wrong img').count(),0);await check(p,'errors')
  await p.fill('#own',Array(31).fill('1/2 + 1/3').join('\n'));assert.match(await text(p,'#wrong'),/Only the first 30 questions were read/)
  await p.fill('#own','');assert.equal(await text(p,'#found h2'),'Type a question to start')
 },
 async proof(b,base){
  const p=await b.page(1280,900);await p.goto(base+'proof.html');assert.match(await text(p,'#addtext'),/592 learners did 38 sums each and got 8,103 answers wrong\. Our four mistakes explain 62 in 100/);assert.match(await text(p,'#talktext'),/52 of them.*39.*26 of 37/s)
  assert.equal(await p.locator('.dots i').count(),52);assert.equal(await p.locator('.dots .yes').count(),39);assert.equal(await text(p,'#tests'),'3,531');assert.equal(await text(p,'#follow'),'97%');assert.match(await text(p,'#cover'),/43 in 100.*1,008 of 2,331/s)
  assert.deepEqual((await all(p,'#chance td')).map(x=>x.replace(' in 100','')),['7','38','87','over 99']);assert.equal(await p.locator('#tricks tbody tr').count(),3);await check(p,'proof')
  await p.click('#slips button:nth-child(4)');assert.equal(await text(p,'.stack .found'),'73');const was=await all(p,'.stack .found');await p.click('#again');await p.waitForFunction(()=>/new learners/.test(document.getElementById('ran').textContent),null,{timeout:45000})
  const now=await all(p,'.stack .found');now.forEach((n,i)=>assert(Math.abs(n-was[i])<=5,'a rerun moved from '+was[i]+' to '+n));await check(p,'rerun')
 },
 async offline(b,base){
  const p=await b.page(390,844);await p.goto(base+'class.html');await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForFunction(()=>caches.open('mistakemap-4').then(c=>c.keys()).then(k=>k.length>=23))
  // A network that connects but never answers must not leave the teacher with a blank page.
  await p.reload();stuck=true;const t0=Date.now();await p.goto(base+'proof.html',{waitUntil:'commit'});await p.waitForSelector('h1');assert(Date.now()-t0<9000,'waited too long: '+(Date.now()-t0));stuck=false;waiting.splice(0).forEach(r=>r.destroy())
  await p.context().setOffline(true);for(const f of ['',...PAGES]){await p.goto(base+f);assert((await text(p,'h1')).length>9,f)}
 },
 async phones(b,base){
  for(const [w,h] of [[390,844],[320,640]])for(const f of [...PAGES,'class.html#demo']){const p=await b.page(w,h);await p.goto(base+f);await check(p,f+' '+w)
   const small=await p.$$eval('button,.btn,select,input:not([type=radio])',x=>x.filter(e=>e.offsetParent&&e.getBoundingClientRect().height<43).map(e=>e.textContent||e.id));assert(!small.length,f+' small buttons: '+small);await p.close()}
 },
 async print(b,base){
  const p=await b.page(900,1200);await p.goto(base+'class.html#demo');await p.evaluate(()=>{window.jobs=[];window.print=()=>{jobs.push(document.body.className)}});await p.emulateMedia({media:'print'})
  await p.click('[data-do=key]',{force:true});assert.deepEqual(await p.evaluate(()=>jobs),['print-key']);assert(await p.locator('#paper').isVisible());assert(!await p.locator('#work').isVisible());assert.equal(await p.locator('#paper .answers tbody tr').count(),5);assert.equal(await pages(p),1);await p.evaluate(()=>dispatchEvent(new Event('afterprint')))
  await p.evaluate(()=>acts.plan());assert.equal(await p.evaluate(()=>jobs[1]),'print-plan');assert(await p.locator('.group').first().isVisible());assert(!await p.locator('.board').first().isVisible());assert(!await p.locator('#pad').isVisible());assert(await pages(p)<=2,'the plan for 79 learners must fit on two pages')
 },
 async file(b){for(const f of PAGES){const p=await b.page(1280,800);await p.goto(require('url').pathToFileURL(path.join(root,f)).href);assert((await text(p,'h1')).length>9);await p.close()}}
}
server.listen(0,'127.0.0.1',async()=>{
 const browser=await chromium.launch({channel:'chrome'}),base='http://127.0.0.1:'+server.address().port+'/'
 const b={page:async(width,height)=>{const c=await browser.newContext({viewport:{width,height}}),p=await c.newPage();p.on('pageerror',e=>problems.push(e.message));p.on('console',m=>m.type()==='error'&&problems.push(m.text()));return p}}
 try{for(const name of only?[only]:Object.keys(parts)){await parts[name](b,base);assert(!problems.length,name+': '+problems.join(' | '));console.log('passed:',name)}}
 catch(e){console.error('FAILED:',e.message.slice(0,900),(e.stack||'').split('\n').find(l=>/screen-test/.test(l)));process.exitCode=1}
 await browser.close();server.close()
})
