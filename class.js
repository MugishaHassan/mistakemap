'use strict'
// The class page: five questions for the board, each learner's answers, the groups, and a way to test the groups.
const KEY='mistakemap-2',HERE='mistakemap-open',$=(s,r=document)=>r.querySelector(s)
let checks=[],saving=true,open=null,round=0
// The learner being entered now. held keeps a half-entered learner safe while another one is changed.
let word='',who='',edit=null,held=null,done='',last='',later=0
const count=(n,one,many=one+'s')=>n+' '+(n===1?one:many),say=t=>{el('say').textContent=t}

// Saving. Classes made in another tab are read again first, so one tab never wipes out the other's work.
const sound=c=>c&&TOPICS[c.topic]&&Array.isArray(c.rounds)&&c.rounds.length&&c.rounds.every(r=>Number.isInteger(r.seed)&&Array.isArray(r.list))
function stored(){try{const s=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(s)?s.filter(sound):[]}catch(e){return null}}
// The same class may be open in two tabs. seen is what this tab last shared with the saved copy, so that
// what was changed here wins and everything else is taken from the other tab, removed learners included.
let seen={lists:[],blind:false}
const snap=c=>({blind:!!c.blind,lists:c.rounds.map(r=>new Map(r.list.map(a=>[a.who,JSON.stringify(a)])))})
function merge(){
 const s=open&&!open.demo&&(stored()||[]).find(c=>c.id===open.id);if(!s)return
 if(!!open.blind===seen.blind)open.blind=s.blind
 s.rounds.forEach((theirs,k)=>{
  const mine=open.rounds[k];if(!mine){open.rounds[k]=theirs;return}
  if(mine.seed!==theirs.seed)return
  const was=seen.lists[k]||new Map(),here=new Map(mine.list.map(a=>[a.who,a])),out=[],changed=w=>(here.has(w)?JSON.stringify(here.get(w)):undefined)!==was.get(w)
  const talks=[...(mine.talks||[]),...(theirs.talks||[]).filter(t=>!(mine.talks||[]).some(m=>m.who===t.who)&&!changed(t.who))]
  for(const a of theirs.list){if(!changed(a.who))out.push(a);else if(here.has(a.who))out.push(here.get(a.who))}
  const got=new Set(theirs.list.map(a=>a.who))
  for(const a of mine.list)if(!got.has(a.who)&&changed(a.who))out.push(a)
  mine.list=out;if(talks.length)mine.talks=talks;if(theirs.shown){mine.shown=true;mine.unseen=mine.unseen??theirs.unseen}
 })
 seen=snap(s)
}
function save(dropped){
 if(open&&open.id!==dropped)merge()
 const all=(stored()||checks).filter(c=>c.id!==dropped)
 if(open&&!open.demo){const i=all.findIndex(c=>c.id===open.id);if(i<0)all.unshift(open);else all[i]=open}
 checks=all
 try{localStorage.setItem(KEY,JSON.stringify(all));saving=true;if(open&&!open.demo)seen=snap(open)}catch(e){saving=false}
 el('kept').textContent=saving?'Answers stay on this device. Use numbers, not names.':'This browser is not saving. Keep this page open, or print the plan, before you leave.'
}
// The same tab opens the same class again after a reload.
const stay=()=>{try{if(open&&!open.demo)sessionStorage.setItem(HERE,open.id);else sessionStorage.removeItem(HERE)}catch(e){}}

const made={},quizFor=(topic,seed)=>made[topic+seed]||(made[topic+seed]=Quiz.make(topic,seed)),quizOf=(k=round)=>quizFor(open.topic,open.rounds[k].seed)
const list=(k=round)=>open.rounds[k].list,newSeed=()=>Math.floor(Math.random()*1e9)
const read=(z,letters)=>(z.known=z.known||{})[letters]||(z.known[letters]=Quiz.read(z,letters))
// New numbers for the second check: none of the first five questions may come back.
const looks=q=>q.parts.map(textOf).sort().join(),others={},drills={}
function otherSeed(topic,seed){
 if(others[topic+seed])return others[topic+seed]
 const old=new Set(quizFor(topic,seed).questions.map(looks));let best=seed+1,least=9
 for(let s=seed+1;s<seed+400&&least;s++){const n=Quiz.make(topic,s).questions.filter(q=>old.has(looks(q))).length;if(n<least){least=n;best=s}}
 return others[topic+seed]=best
}
// Practice questions come from neither check, or the second check would only show what was practised.
function practice(){
 const first=open.rounds[0].seed,second=open.rounds[1]?.seed??otherSeed(open.topic,first),id=open.topic+first+'/'+second;if(drills[id])return drills[id]
 const used=new Set([first,second].flatMap(s=>quizFor(open.topic,s).questions.map(looks))),out=[]
 for(let s=second+7;out.length<5&&s<second+207;s++)for(const q of Quiz.make(open.topic,s).questions)if(!used.has(looks(q))){used.add(looks(q));out.push(q)}
 return drills[id]=out
}
const sortKey=a=>String(a.who).replace(/\d+/g,n=>n.padStart(6,'0')),inOrder=l=>[...l].sort((a,b)=>sortKey(a)<sortKey(b)?-1:1)
// The next paper in the pile belongs to the learner after the last one, even if somebody was absent.
function nextWho(){
 const used=new Set(list().map(a=>a.who)),before=list().at(-1)?.who
 if(round){const all=list(0).map(a=>a.who),from=all.indexOf(before)+1;return [...all.slice(from),...all.slice(0,from)].find(x=>!used.has(x))||''}
 let n=/^\d+$/.test(before)?+before+1:1;while(used.has(String(n)))n++;return String(n)
}
// Testing MistakeMap: the teacher may ask to see nothing of what it thinks until they press the button to show it.
const hidden=()=>!!open.blind&&!round&&!open.rounds[0].shown
const name=()=>edit??(who||nextWho()||String(list().length+1))

// Start page
const samples={add:'1/2 + 1/3',compare:'7/10, 9/24, 1/4, 3/5, 2/15',decimals:'0.61, 0.5, 0.342'}
function start(){
 el('top').innerHTML=`<div class="start"><div><h1>Find out how your class is thinking</h1><ol><li>Write five questions on the board.</li><li>Learners answer on paper, as they always do.</li><li>Tap in what each learner wrote. Five taps for each one.</li><li>See who thinks alike, and what to do with each group.</li></ol></div>
<form class="paper" id="new"><fieldset><legend>What are you teaching?</legend>${Object.entries(TOPICS).map(([id,t],i)=>`<label class="pick"><input type="radio" name="topic" value="${id}"${i?'':' checked'}><span>${t.name}</span><em>${math(samples[id])}</em></label>`).join('')}</fieldset><p class="small soft">Adding is the quickest to begin with: you write 5 sums on the board. The other two need 25 numbers.</p>
<label>Class name, if you like<input name="name" maxlength="30" placeholder="P6 Blue" autocomplete="off"></label>
<div class="row"><button class="main">Make five questions</button><button type="button" class="quiet" data-do="demo">Show me an invented class</button></div></form></div>`
 el('work').innerHTML=checks.length?`<section><div class="wrap"><h2>Your checks</h2><ul class="saved">${checks.map(c=>`<li><span><b>${esc(c.name||'Class')}</b>, ${TOPICS[c.topic].name.toLowerCase()}, ${esc(c.date)}, ${count(c.rounds[0].list.length,'learner')}</span><span class="row"><button data-open="${esc(c.id)}">Open</button><button class="quiet" data-drop="${esc(c.id)}">Delete</button></span></li>`).join('')}</ul></div></section>`:''
}

// The board. For adding, learners write their own answers: a list to choose from would give clues, and is a lot to copy.
const own=()=>open.topic==='add'
function chalk(quiz){
 if(own())return `<ol class="chalk sums">${quiz.questions.map(q=>`<li><span>${math(q.label)} =</span></li>`).join('')}</ol>`
 return `<ol class="chalk">${quiz.questions.map(q=>`<li><div class="opts">${q.options.map((o,i)=>`<span class="o"><b>${Quiz.LETTERS[i]}</b> ${math(o.show)}</span>`).join('')}</div></li>`).join('')}</ol>`
}
const rule=()=>own()?'Work each one out. Write all five answers.':'Which is the biggest? Write one letter for each question.'
function board(){
 const c=open,n=list().length
 el('top').innerHTML=`<div class="titles"><div><h1>${esc(c.name||'Class')}: ${TOPICS[c.topic].name.toLowerCase()}</h1><p>${round?'Second check, with new numbers.':'Write these on the board.'} ${rule()}</p></div>
<div class="steps">${c.rounds.length>1?`<button data-round="0" aria-pressed="${!round}">First check</button><button data-round="1" aria-pressed="${!!round}">Second check</button>`:''}<button data-do="home">All checks</button></div></div>
${chalk(quizOf())}<div class="row">${n&&!hidden()?'<button class="main" data-do="jump">See the groups</button><button data-do="full">Fill the screen</button>':'<button class="main" data-do="full">Fill the screen</button>'}<button data-do="key">Print with the answer key</button>${n||word?'':'<button data-do="again">Use other numbers</button>'}</div>`
}

// Entering answers
const paint=i=>'w'+i
function reading(r,z){
 const idea=i=>z.ways[i].name.toLowerCase()
 if(r.kind==='clear')return z.ways[r.way].name
 if(r.kind==='mixed')return `Switches: ${r.fits[r.way]} fit “${idea(r.way)}”, ${r.fits[r.second]} fit “${idea(r.second)}”`
 return r.kind==='short'?'Too few answers to say':'No clear pattern'
}
// A child may also have simplified, so the button shows both ways of writing the answer.
const both=o=>math(o.show)+(o.key!==o.show?`<small>or ${math(o.key)}</small>`:'')
function pad(){
 const z=quizOf(),k=Math.min(word.length,4),q=z.questions[k],mine=own()
 const shown=(c,i)=>!c?'':c==='X'?'?':c==='-'?'–':mine?math(z.questions[i].options[Quiz.LETTERS.indexOf(c)].show):c
 // Written answers are offered in order of their bottom number, so the teacher finds each one quickly.
 const size=o=>{const [n,d]=o.show.split('/').map(Number);return d*1000+n},keys=q.options.map((o,i)=>({o,l:Quiz.LETTERS[i]}));if(mine)keys.sort((a,b)=>size(a.o)-size(b.o))
 const undo=word||edit!==null||done&&list().some(a=>a.who===done)
 return `<div class="pad${mine?' own':''}" id="pad"><div class="who"><label for="who">Learner</label><input id="who" value="${esc(name())}" maxlength="12" autocomplete="off"${edit!==null?' readonly':''}><span class="soft">${edit!==null?'Changing question ':'Question '}${k+1}</span></div>
<div class="slots" aria-hidden="true">${[0,1,2,3,4].map(i=>`<span${i===word.length?' class="now"':''}>${shown(word[i],i)}</span>`).join('')}</div>
${mine?`<p class="which">What did they write for ${math(q.label)}?</p>`:''}<div class="keys">${keys.map(({o,l})=>`<button data-l="${l}">${mine?both(o):l}</button>`).join('')}</div>
<div class="keys more">${mine?'<button data-l="X">Another answer</button>':''}<button data-l="-">Left blank</button>${word?'':'<button data-do="allright">All five right</button>'}<button data-do="undo"${undo?'':' disabled'}>${edit!==null&&!word?'Cancel':'Undo'}</button>${edit!==null?'<button data-do="remove">Remove learner</button>':''}</div>
${last||`<p class="last">${list().length?'':mine?'Tap the five answers this learner wrote. The next learner comes up by itself.':'Tap five letters. The next learner comes up by itself. You can also type them.'}</p>`}</div>`
}
function people(){
 const z=quizOf(),n=list().length,hide=hidden()
 return `<h3>${count(n,'learner')}</h3>${n?`<ul class="people">${inOrder(list()).map(a=>{if(hide)return `<li><button data-edit="${esc(a.who)}" aria-label="Learner ${esc(a.who)}, saved. Change"><span>${esc(a.who)}</span><code${own()?' class="own"':''}>${own()?'saved':a.word}</code></button></li>`;const r=read(z,a.word),note=own()?`${r.fits[0]} right`:a.word
  return `<li><button data-edit="${esc(a.who)}" class="${r.kind==='clear'?paint(r.way):''}" aria-label="Learner ${esc(a.who)}, ${note}, ${esc(reading(r,z))}. Change"><span>${esc(a.who)}</span><code${own()?' class="own"':''}>${note}</code></button></li>`}).join('')}</ul>`:`<p class="soft" style="margin-top:.5em">Learners appear here${hide?'':', coloured by how they think'}. Tap one to change it.</p>`}`
}

// Groups
function sorted(k=round){
 const z=quizOf(k),out={clear:z.ways.map(()=>[]),mixed:[],unclear:[],short:[]}
 for(const a of inOrder(list(k))){const r=read(z,a.word);(r.kind==='clear'?out.clear[r.way]:out[r.kind]).push({...a,r})}
 return out
}
const chips=g=>`<ul class="who">${g.map(a=>`<li>${esc(a.who)}</li>`).join('')}</ul>`
function groups(){
 const z=quizOf(),n=list().length;if(!n||hidden())return ''
 const asked=open.blind&&!round?talks().slice(0,open.rounds[0].unseen||0):[]
 const s=sorted(),next=practice(),wrong=s.clear.map((g,i)=>[i,g]).slice(1).filter(([,g])=>g.length).sort((a,b)=>b[1].length-a[1].length),right=s.clear[0].length,idea=i=>z.ways[i].name.toLowerCase()
 const rest=(title,text,body)=>`<div><h3>${title}</h3><p class="soft">${text}</p>${body}</div>`
 return `<section id="groups" tabindex="-1"><div class="wrap"><div class="titles"><div><h2>${wrong.length?`${wrong.length===1?'One group':wrong.length+' groups'} to teach`:'No shared mistake so far'}</h2><p class="soft">${count(n,'learner')}. ${right?`${right} ${right===1?'is':'are'} already right.`:'Nobody has them all right yet.'}${wrong.length>1?' The biggest group comes first.':''}${asked.length?` You and MistakeMap agreed on ${asked.filter(agreed).length} of ${asked.length} you asked.`:''}</p>${wrong.length>1?`<p class="soft">One way to manage: take one group a day, biggest first, while ${right?'those who are already right explain one answer to a partner':'the others practise in pairs'}.</p>`:''}</div><button class="noprint" data-do="plan">Print this plan</button></div>
${wrong.map(([i,g])=>{const l=Teach.lesson(z.ways[i],z.questions,next);return `<article class="group ${paint(i)}"><div><h3>${z.ways[i].name}</h3>${chips(g)}<blockquote>“${math(l.voice)}”</blockquote>${picture(l,paint(i))}</div>
<div><dl><div><dt>Show</dt><dd>${math(l.show)}</dd></div><div><dt>Ask</dt><dd>${math(l.ask)}</dd></div><div><dt>Do</dt><dd>${math(l.work)}</dd></div>${l.then.length?`<div><dt>Then try</dt><dd>${l.then.map(t=>`${math(t.label)}. They get ${math(t.good)} if it worked, ${math(t.old)} if not.`).join('<br>')}</dd></div>`:''}</dl></div></article>`}).join('')}
<div class="rest">
${s.mixed.length?rest('Switching between two ways','Ask them to explain one answer of each kind. They are nearly there only if one of the two is the right way.',`<ul>${s.mixed.map(a=>`<li><b>${esc(a.who)}</b>: ${a.r.fits[a.r.way]} answers fit “${idea(a.r.way)}”, ${a.r.fits[a.r.second]} fit “${idea(a.r.second)}”</li>`).join('')}</ul>`):''}
${s.unclear.length?rest('No clear pattern','These answers fit no way of thinking on the map. It could be guessing, or a mistake MistakeMap does not know. Sit with them and listen.',chips(s.unclear)):''}
${s.short.length?rest('Too few answers','Fewer than four answers. Ask again.',chips(s.short)):''}
${right?rest('Already right','Let them explain one answer to a partner, or move them on.',chips(s.clear[0])):''}
</div></div></section>`
}

// Testing the groups. The teacher talks to learners without seeing what MistakeMap thinks of them, then compares.
const talks=()=>open.rounds[round].talks||(open.rounds[round].talks=[])
const agreed=t=>{const a=list().find(x=>x.who===t.who),r=a&&read(quizOf(),a.word);return !!r&&r.kind==='clear'&&r.way===t.heard}
const toAsk=()=>{const z=quizOf(),old=new Set(talks().map(t=>t.who));return list().filter(a=>{const r=read(z,a.word);return r.kind==='clear'&&r.way>0&&!old.has(a.who)})}
// The rule was fixed before anybody was asked. If the groups were right only 6 times in 10, 16 of 20 would happen about once in 20 tries.
function verdict(){
 const t=talks(),n=t.length,first=k=>t.slice(0,k).filter(agreed).length
 if(n<20&&!toAsk().length)return `You agree on ${first(n)} of ${n}. That is too few to be sure, so keep asking as you teach.`
 if(n<20)return 'This is only a first look. Keep going until you have talked to 20 learners. If at least 16 agree, use the groups.'
 if(first(20)>=16)return 'At least 16 of the first 20 agree. Use the groups.'
 if(first(20)<12)return 'Fewer than 12 of the first 20 agree. Do not use these groups. The rules do not fit your class.'
 if(n<40)return 'Between 12 and 15 of the first 20 agree, which is not enough to decide. Go on to 40. You need at least 30.'
 return first(40)>=30?'At least 30 of the first 40 agree. Use the groups.':'Fewer than 30 of the first 40 agree. Do not use these groups.'
}
function trust(){
 const left=toAsk().length,n=talks().length
 if(hidden())return list().length?`<section class="noprint" id="trust"><div class="wrap gap">${n?`<h2>You and MistakeMap agree on ${talks().filter(agreed).length} of ${n}</h2>
<p>${verdict()}</p><p class="soft">The groups are still hidden.</p>`:`<h2>${count(list().length,'paper')} typed in</h2>
<p>The groups are hidden. Ask five learners how they got an answer, and choose what you heard. The groups stay hidden until you ask to see them.</p>`}
<div class="row">${left?`<button class="main" data-do="talk">${n?'Talk to more learners':'Talk to five learners'}</button>`:n?'':'<p class="soft">There is nobody to ask yet.</p>'}<button data-do="unhide">${n?'Show the groups':'Show the groups now'}</button>${n?'<button data-do="heard">See each answer</button>':''}</div></div></section>`:''
 if(!n&&!left)return ''
 const unseen=open.blind&&!round&&open.rounds[0].unseen
 const note=unseen?`You did the first ${unseen===1?'talk':unseen+' talks'} before you saw the groups. Anyone you ask from now on is not a blind test.`:'You have already seen the groups, so this is not a blind test.'
 return `<section class="noprint" id="trust"><div class="wrap gap"><h2>${n?`You and MistakeMap agree on ${talks().filter(agreed).length} of ${n}`:'Can you trust these groups?'}</h2>
<p>${n?verdict():'Test them before you teach. MistakeMap picks five learners and hides what it thinks of each one. Ask each how they got an answer, and choose what you heard. Then see where you agree. Learners who copied will show up here too.'}</p><p class="soft">${note}</p>
<div class="row">${left?`<button class="main" data-do="talk">${n?'Talk to more learners':'Pick five learners'}</button>`:n<20?'':'<p class="soft">There is nobody left to ask in this class.</p>'}${n?'<button data-do="heard">See each answer</button>':''}${open.demo&&!round?'<button class="quiet" data-do="tryhidden">Try it with the groups hidden</button>':''}</div></div></section>`
}
function dialog(cls,html){const d=document.createElement('dialog');d.className=cls;d.innerHTML=html;document.body.append(d);d.onclose=()=>d.remove();d.showModal();return d}
function talk(){
 const z=quizOf(),queue=Quiz.shuffle(toAsk(),Math.random).slice(0,5),total=queue.length,d=dialog('talk','')
 const ask=()=>{
  if(!queue.length){heard(d);return}
  // One wrong answer that fits the group. It tells the teacher nothing about which group that is.
  const a=queue[0],mine=z.words[read(z,a.word).way],k=Quiz.shuffle([0,1,2,3,4].filter(i=>a.word[i]===mine[i]&&mine[i]!==z.words[0][i]),Quiz.random(a.who.length*31+a.word.charCodeAt(0)))[0],q=z.questions[k],gave=math(q.options[Quiz.LETTERS.indexOf(a.word[k])].show)
  const says=a.true===null?'I just guessed.':a.true>=0?math(Teach.voice(z.ways[a.true],q)):''
  d.innerHTML=`<p class="soft">${total-queue.length+1} of ${total}</p><h2>Talk to learner ${esc(a.who)}</h2><p class="q">Ask: “How did you get ${gave} ${open.topic==='add'?`for ${math(q.label)}`:`from ${q.options.map(o=>math(o.show)).join(', ')}`}?”</p>${says?`<blockquote>“${says}”</blockquote>`:''}<p>Choose what you heard, not what you expected.</p>
<div class="heard">${z.ways.map((w,i)=>`<button data-h="${i}">${w.name}</button>`).join('')}<button data-h="other">Something else</button><button data-h="unsure">I could not tell</button></div><button class="quiet" data-stop>Stop here</button>`
  $('button',d).focus()
 }
 d.onclick=e=>{const b=e.target.closest('button');if(!b)return
  if('stop' in b.dataset)d.close();else if(b.dataset.h){const h=b.dataset.h;talks().push({who:queue.shift().who,heard:/^\d$/.test(h)?+h:h});save();ask()}}
 d.addEventListener('close',()=>{refresh();$('#trust button')?.focus({preventScroll:true})})
 ask()
}
function heard(d){
 const z=quizOf(),t=talks(),said=h=>h==='other'?'Something else':h==='unsure'?'Could not tell':z.ways[h].name
 const html=`<h2>You agree on ${t.filter(agreed).length} of ${t.length}</h2><div class="mapwrap" tabindex="0" role="region" aria-label="What you heard beside what MistakeMap said"><table class="plain left"><thead><tr><th scope="col">Learner</th><th scope="col">You heard</th><th scope="col">MistakeMap said</th></tr></thead><tbody>${t.map(x=>{const a=list().find(l=>l.who===x.who);return `<tr${agreed(x)?'':' class="off"'}><th scope="row">${esc(x.who)}</th><td>${said(x.heard)}</td><td>${a?reading(read(z,a.word),z):'Removed'}</td></tr>`}).join('')}</tbody></table></div><p>${verdict()}</p><button class="main" data-stop>Back to the class</button>`
 if(d)d.innerHTML=html
 else{d=dialog('talk',html);d.onclick=e=>{if(e.target.closest('[data-stop]'))d.close()};d.addEventListener('close',()=>$('[data-do=heard]')?.focus({preventScroll:true}))}
 $('[data-stop]',d).focus()
}

// After teaching
function change(){
 if(hidden())return ''
 if(open.rounds.length<2)return list().length?`<section class="pale noprint"><div class="wrap gap"><h2>After teaching, check again</h2><p>Knowing the mistake does not fix it. Teach the groups, then ask five new questions of the same kind and see who changed.</p><button class="main" data-do="second">Make the second check</button></div></section>`:''
 if(!round)return ''
 const a=sorted(0),b=sorted(1),z=quizOf(0),now={};b.clear.forEach((g,i)=>g.forEach(x=>now[x.who]=i));for(const k of ['mixed','unclear','short'])b[k].forEach(x=>now[x.who]=k)
 const row=(title,g,i)=>{const c={right:0,same:0,other:0,none:0};g.forEach(x=>{const v=now[x.who];c[v===undefined?'none':v===0?'right':v===i?'same':'other']++});return `<tr><th scope="row">${title}</th><td>${g.length}</td><td><b>${c.right}</b></td><td>${c.same}</td><td>${c.other}</td><td>${c.none}</td></tr>`}
 const vague=[...a.mixed,...a.unclear,...a.short]
 return `<section class="pale"><div class="wrap gap"><h2>Who changed?</h2><p>Each row is a group from the first check.</p><div class="mapwrap" tabindex="0" role="region" aria-label="Changes"><table class="plain"><thead><tr><th scope="col">First check</th><th scope="col">Learners</th><th scope="col">Now right</th><th scope="col">Same mistake</th><th scope="col">Something else</th><th scope="col">Not checked yet</th></tr></thead><tbody>${a.clear.map((g,i)=>i&&g.length?row(z.ways[i].name,g,i):'').join('')}${vague.length?row('Switching or no clear pattern',vague,-1):''}${a.clear[0].length?row('Already right',a.clear[0],0):''}</tbody></table></div>
<p class="soft">Some children change without any lesson. To know whether a lesson worked, compare with a class that did not have it.</p></div></section>`
}

// Drawing the page. A tap redraws only the pad. The rest waits until the teacher pauses, so weak phones keep up.
function render(focus){
 clearTimeout(later);stay();if(!open){start();return}
 el('work').innerHTML=`<section class="pale noprint"><div class="wrap"><h2>Tap in each learner's ${own()?'answers':'letters'}</h2>${open.demo?`<p class="soft" style="margin-top:.4em">This class is invented, to show what the page does.${round&&!list().length?' <button class="quiet" data-do="fill">Fill in invented answers</button>':''}</p>`:''}<div id="choice"></div><div class="type">${pad()}<div><div id="list"></div>
<details><summary>Paste a list from a form or spreadsheet</summary><label style="margin-top:8px">One learner on each line: number, then ${own()?'five answers':'letters'}<textarea id="bulk" rows="4" placeholder="${own()?'1 4/9 3/5 4/7 3/8 5/9':'1 BADCE&#10;2 BBDCA'}"></textarea></label><div class="row" style="margin-top:10px"><button data-do="bulk">Add these</button><span id="bulknote" class="soft" role="status"></span></div></details></div></div></div></section><div id="after"></div>`
 refresh();if(focus)$(focus)?.focus({preventScroll:true})
}
function refresh(){clearTimeout(later);if(!open)return;board();el('list').innerHTML=people();el('choice').innerHTML=round||list().length?'':`<label class="choose"><input type="checkbox" id="blind"${open.blind?' checked':''}><span>Testing MistakeMap? Hide what it thinks until you ask to see it.</span></label>`;el('after').innerHTML=groups()+trust()+change()}
function repad(focus){el('pad').outerHTML=pad();($(`#pad ${focus}:not(:disabled)`)||$('#pad [data-l]')).focus({preventScroll:true});clearTimeout(later);later=setTimeout(refresh,350)}
function resume(){if(held){who=held.who;word=held.word;held=null}else who=word=''}
// Half-entered letters are saved too, in case the phone closes the page.
function draft(){if(edit===null){if(word)open.rounds[round].draft={who:name(),word};else delete open.rounds[round].draft}save()}

function put(letter){
 merge()
 const w=name(),l=list(),key=`[data-l="${letter}"]`
 if(edit===null&&(!word||word.length===4&&!open.rounds[round].draft)&&l.some(a=>a.who===w)){word='';last=`<p class="last"><b>${esc(w)} already has answers.</b> Tap ${esc(w)} in the list to change them, or type another number.</p>`;say(`Learner ${w} already has answers`);repad(key);return}
 who=edit===null?w:who;word+=letter;done=''
 if(word.length<5){draft();repad(key);return}
 const at=l.findIndex(a=>a.who===w),r=read(quizOf(),word),text=reading(r,quizOf())
 if(at>=0){l[at]={who:w,word};open.rounds[round].talks=talks().filter(t=>t.who!==w)}else l.push({who:w,word})
 const told=hidden()?'Saved':text
 last=`<p class="last ${!hidden()&&r.kind==='clear'?paint(r.way):''}"><b>${esc(w)}${own()?'':', '+word}.</b> ${told}</p>`;say(`Learner ${w}: ${told}`)
 if(edit===null){done=w;who=word=''}else{edit=null;resume()}
 draft();repad(key)
}
// Goes to one check of this class, with any half-entered learner still there.
function enter(k){round=k;edit=held=null;done=last='';const d=open.rounds[k].draft;word=d?.word||'';who=d?.who||''}
function invent(k){
 // 79 invented learners: many follow one way, some slip once, some switch, some guess.
 const z=quizOf(k),r=Quiz.random(open.rounds[k].seed+5),plan={add:[28,23,8,7,4],compare:[26,20,12,8,4],decimals:[26,14,6,5,9,4]}[open.topic],out=[],add=(word,way)=>out.push({word,true:way})
 const slip=w=>{const p=Math.floor(r()*5);return w.slice(0,p)+(w[p]==='A'?'B':'A')+w.slice(p+1)}
 plan.forEach((n,i)=>{for(let j=0;j<n;j++)add(j%9===4?slip(z.words[i]):z.words[i],i)})
 const [a,b]=z.words;add(a.slice(0,2)+b.slice(2),1);add(b.slice(0,2)+a.slice(2),1);add(a.slice(0,3)+b.slice(3),1);add(b.slice(0,3)+a.slice(3),1)
 while(out.length<79)add(Array.from({length:5},()=>'ABCDE'[Math.floor(r()*5)]).join(''),null)
 return Quiz.shuffle(out,r).map((x,i)=>({who:String(i+1),...x}))
}
function create(topic,title,demo){
 open={id:Date.now().toString(36)+newSeed().toString(36),name:title,topic,demo:!!demo,date:new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}),rounds:[{seed:demo?4:newSeed(),list:[]}]};seen={lists:[],blind:false};enter(0)
 if(demo)open.rounds[0].list=invent(0)
 save();render();scrollTo(0,0)
}

// Printing
function sheet(){
 const z=quizOf()
 el('paper').innerHTML=`<h2>${esc(open.name||'Class')}: ${TOPICS[open.topic].name.toLowerCase()}</h2><p>${rule()}</p>${chalk(z)}<h3 style="margin-top:24px">For the teacher: what the five answers mean</h3><table class="plain answers"><thead><tr><th scope="col">Way of thinking</th>${[1,2,3,4,5].map(i=>`<th scope="col">${i}</th>`).join('')}</tr></thead><tbody>${z.ways.map((w,i)=>`<tr><th scope="row">${w.name}</th>${z.questions.map((q,k)=>`<td>${own()?math(answerOf(w,q).show):z.words[i][k]}</td>`).join('')}</tr>`).join('')}</tbody></table><p style="margin-top:12px">One answer different is probably a slip. If two or more are different, talk to the learner.</p>`
}
function printOut(kind){refresh();if(kind==='key')sheet();document.body.classList.add('print-'+kind);const off=()=>{document.body.classList.remove('print-'+kind);removeEventListener('afterprint',off)};addEventListener('afterprint',off);window.print()}
function big(){const d=dialog('full',`<h2>${rule()}</h2>${chalk(quizOf())}<div class="row" style="margin-top:3vh"><button class="main">Close</button></div>`);$('button',d).onclick=()=>d.close();d.addEventListener('close',()=>$('[data-do=full]')?.focus())}

// Five answers typed in full, or five letters. Gives null if the line cannot be understood.
function letters(z,text){
 const parts=text.trim().split(/[\s,;]+/),same=(a,b)=>{const [x,y]=[a,b].map(t=>t.split('/').map(Number));return x[1]>0&&x[0]*y[1]===y[0]*x[1]}
 if(parts.length===5&&/\d/.test(text)){
  const got=parts.map((p,i)=>{if(p==='-')return '-'
   const at=z.questions[i].options.findIndex(o=>own()?same(p,o.key):o.show===p.replace(/^\./,'0.'));return at>=0?Quiz.LETTERS[at]:own()&&/^\d+(\/\d+)?$/.test(p)?'X':null})
  return got.includes(null)?null:got.join('')
 }
 const w=parts.join('').toUpperCase();return !own()&&/^[A-E-]{5}$/.test(w)?w:null
}
const acts={
 demo(){const f=new FormData(el('new'));create(f.get('topic'),'An invented class',true)},
 home(){open=null;render();scrollTo(0,0)},
 again(){open.rounds[round].seed=newSeed();save();render('[data-do=again]')},
 // Papers with no mistakes need one tap.
 allright(){const w=quizOf().words[0];word=w.slice(0,4);put(w[4])},
 unhide(){const r=open.rounds[0];r.unseen=talks().length;r.shown=true;save();render('#groups')},
 // Only for the invented class: start the talks again with nothing shown, to see how a test goes.
 tryhidden(){const r=open.rounds[0];r.talks=[];r.shown=false;r.unseen=0;open.blind=true;done=last='';render('#trust button')},
 full:big,talk,heard(){heard()},jump(){refresh();const g=el('groups');g.scrollIntoView();g.focus({preventScroll:true})},key(){printOut('key')},plan(){printOut('plan')},
 undo(){
  if(word)word=word.slice(0,-1)
  else if(edit!==null){edit=null;resume()}
  else{const l=list(),i=l.findIndex(a=>a.who===done);if(i>=0){who=done;word=l[i].word.slice(0,4);l.splice(i,1);last=''}done=''}
  draft();repad('[data-do=undo]')
 },
 remove(){const l=list();l.splice(l.findIndex(a=>a.who===edit),1);open.rounds[round].talks=talks().filter(t=>t.who!==edit);last=`<p class="last">Learner ${esc(edit)} removed.</p>`;edit=null;resume();save();render('#pad [data-l]')},
 second(){open.rounds.push({seed:otherSeed(open.topic,open.rounds[0].seed),list:[]});enter(1);save();render();scrollTo(0,0)},
 fill(){const z=quizOf(1),r=Quiz.random(9);open.rounds[1].list=list(0).map(a=>{const was=read(quizOf(0),a.word),to=r()<.55?0:was.kind==='clear'?was.way:1;return {who:a.who,word:z.words[to],true:to}}).slice(0,75);save();render()},
 bulk(){
  const z=quizOf(),l=list(),bad=[],twice=[];let n=0
  for(const line of el('bulk').value.split('\n')){if(!line.trim())continue
   const m=/^\s*([^\s,;:]{1,12})[\s,;:]+(.+)$/.exec(line),w=m&&letters(z,m[2])
   if(!w)bad.push(line.trim());else if(l.some(a=>a.who===m[1]))twice.push(line.trim());else{l.push({who:m[1],word:w});n++}}
  save();render();$('details').open=true;el('bulk').value=[...bad,...twice].join('\n')
  el('bulknote').textContent=`${n} added.${bad.length?` ${count(bad.length,'line')} not understood. Each needs a number and five ${own()?'answers':'letters'}.`:''}${twice.length?` ${count(twice.length,'number')} already used.`:''}`
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.closest('dialog'))return;const d=b.dataset
 if(d.l)put(d.l);else if(d.do&&acts[d.do]){e.preventDefault();acts[d.do]()}
 else if(d.round){enter(+d.round);render(`[data-round="${d.round}"]`)}
 else if(d.edit!==undefined){if(edit===null&&word)held={who:name(),word};edit=d.edit;word='';last='';render('#pad [data-l]')}
 else if(d.open){open=checks.find(c=>c.id===d.open);seen=snap(open);merge();enter(open.rounds.length-1);render();scrollTo(0,0)}
 else if(d.drop){if(d.sure){save(d.drop);render()}else{d.sure='1';b.textContent='Delete for good?'}}
})
document.addEventListener('submit',e=>{if(e.target.id!=='new')return;e.preventDefault();const f=new FormData(e.target);create(f.get('topic'),String(f.get('name')||'').trim())})
document.addEventListener('change',e=>{if(e.target.id==='blind'){open.blind=e.target.checked;save();el('pad').outerHTML=pad();refresh();el('blind')?.focus()}})
document.addEventListener('input',e=>{if(e.target.id==='who')who=e.target.value.trim()})
document.addEventListener('keydown',e=>{
 if(!open||own()||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||$('dialog'))return
 const k=e.key.toUpperCase(),b=/^[A-E-]$/.test(k)&&$(`#pad [data-l="${k}"]`)
 if(b){e.preventDefault();put(k)}else if(e.key==='Backspace'&&word){e.preventDefault();acts.undo()}
})
checks=stored()||[];save()
if(location.hash==='#demo')create('add','An invented class',true)
else{let id=null;try{id=sessionStorage.getItem(HERE)}catch(e){}open=checks.find(c=>c.id===id)||null;if(open){seen=snap(open);enter(open.rounds.length-1)}render()}
// Another tab saved: take its learners in at once, so both tabs give the next paper a free number.
addEventListener('storage',e=>{if(e.key!==KEY||!open||open.demo)return;merge();if(el('pad')&&!$('dialog')){if(document.activeElement?.id!=='who')el('pad').outerHTML=pad();refresh()}})
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{})
