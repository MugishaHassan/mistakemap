'use strict'
const pc=x=>{const v=100*x;return v>0&&v<1?'under 1':v>99&&v<100?'over 99':String(Math.round(v))},comma=n=>n.toLocaleString('en'),total=l=>l.reduce((a,b)=>a+b,0)
const nameOf=(topic,id)=>TOPICS[topic].ways.find(w=>w.id===id).name
// Adding: which rules real learners used in their wrong answers.
{
 const {learners,sums,wrong,rules,ours}=Studies.adding,all=Math.round(learners*sums*wrong),mine=Object.entries(ours).map(([id,list])=>[nameOf('add',id),total(list.map(k=>rules[k])),colour('add',id)]),known=total(mine.map(m=>m[1])),named=total(Object.values(rules))
 const rows=[...mine,['Another rule the researchers knew',named-known,'known'],['No rule they knew',all-named,'none']]
 el('addtext').innerHTML=`In the United States, ${learners} learners did ${sums} sums each and got ${comma(all)} answers wrong. Our four mistakes explain <b>${pc(known/all)} in 100</b> of them. The first one does most of the work.`
 el('addbar').innerHTML=`<div class="stack tall" role="img" aria-label="${rows.map(([n,v])=>`${n}: ${pc(v/all)} in 100`).join('. ')}">${rows.map(([,v,c])=>`<i class="${c}" style="flex:${v} 0 0">${v/all>.1?pc(v/all):''}</i>`).join('')}</div>
<table class="plain left keyed"><thead><tr><th scope="col">What the wrong answer came from</th><th scope="col">Answers</th><th scope="col">In every 100</th></tr></thead><tbody>${rows.map(([n,v,c])=>`<tr><th scope="row"><i class="${c}"></i>${n}</th><td>${comma(v)}</td><td>${pc(v/all)}</td></tr>`).join('')}</tbody></table>`
}
// Comparing: pupils sorted by their answers, then asked to explain. Each dot is one pupil.
{
 const rows=Object.entries(Studies.comparing),n=total(rows.map(r=>r[1][0])),yes=total(rows.map(r=>r[1][1])),[rn,ry]=Studies.comparing.right
 el('talktext').innerHTML=`Researchers in Spain sorted pupils by a paper test, then talked to ${n} of them three months later. For ${yes}, the explanation matched what the answers had shown. For pupils with a wrong idea it was <b>${yes-ry} of ${n-rn}</b>. Each dot below is one pupil.`
 el('dots').innerHTML=rows.map(([id,[a,b]])=>`<div class="dotrow ${colour('compare',id)}"><span>${nameOf('compare',id)}</span><span class="dots" role="img" aria-label="${b} of ${a} explained it that way">${Array.from({length:a},(_,i)=>`<i${i<b?' class="yes"':''}></i>`).join('')}</span><b>${b} of ${a}</b></div>`).join('')+'<ul class="key"><li><i class="dot yes"></i>Explained it the way the answers showed</li><li><i class="dot"></i>Explained it another way</li></ul>'
}
// Real pupils: what each group did, beside what our rule says.
{
 const ways=TOPICS.decimals.ways,S=DecimalStudy,codes=Object.keys(S.groups),sum=o=>Object.values(o).reduce((a,b)=>a+b,0)
 const kinds=[['4.8','4.63'],['0.75','0.5'],['4.7','4.08'],['4.4502','4.45'],['1.85','1.84']],rows=ways.map(w=>({w,code:w.code||'A1'}))
 let num=0,den=0
 el('real').innerHTML=`<caption>How many pupils in each group did what our rule says</caption><thead><tr><th scope="col">Way of thinking</th>${kinds.map(k=>`<th scope="col">${k.join(' or ')}</th>`).join('')}<th scope="col">Real tests</th></tr></thead><tbody>${rows.map(({w,code})=>{
  const g=codes.indexOf(code),n=S.groups[code]
  return `<tr class="${colour('decimals',w.id)}"><th scope="row">${w.name}</th>${kinds.map((ex,k)=>{const did=S.pairs.filter(p=>p[2]===k+1).map(([big,small,,pct])=>answerOf(w,{topic:'decimals',parts:[big,small]}).show===big?pct[g]:100-pct[g])
   did.forEach(d=>{num+=d*n;den+=n});return `<td class="tells"><b>${Math.round(did.reduce((a,b)=>a+b,0)/did.length)}%</b><small>picked ${answerOf(w,{topic:'decimals',parts:ex}).show}</small></td>`}).join('')}<td class="mark">${n}</td></tr>`}).join('')}</tbody>`
 el('tests').textContent=comma(S.perfect+sum(S.groups));el('follow').textContent=(num/den).toFixed(0)+'%'
 const known=rows.slice(1).reduce((a,r)=>a+S.groups[r.code],0),wrong=sum(S.groups)
 el('cover').innerHTML=`But these five mistakes cover only <b>${pc(known/wrong)} in 100</b> of the tests that had a mistake: ${comma(known)} of ${comma(wrong)}. Another ${S.groups.A1} were nearly all right, ${S.groups.U1} had no clear pattern, and the rest were in groups that MistakeMap does not know.`
}
// How often the rule for step one lets the groups through, if they are really right for p of the learners.
{
 const c=(n,k)=>{let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return r},is=(n,k,p)=>c(n,k)*p**k*(1-p)**(n-k),least=(n,k,p)=>{let s=0;for(let i=k;i<=n;i++)s+=is(n,i,p);return s}
 const pass=p=>least(20,16,p)+[12,13,14,15].reduce((s,x)=>s+is(20,x,p)*least(20,30-x,p),0),real=[.6,.7,.8,.9]
 el('chance').innerHTML=`<thead><tr><th scope="col">If the groups are really right for</th>${real.map(p=>`<th scope="col">${10*p} in 10</th>`).join('')}</tr></thead><tbody><tr><th scope="row">They pass this often</th>${real.map(p=>`<td>${pc(pass(p))} in 100</td>`).join('')}</tr></tbody>`
}
// Invented learners.
let data=Results,slip=2
const said=['Never','1 answer in 20','1 answer in 10','1 answer in 5']
function stack(name,o){const s=[['found',o.found],['unsure',o.unsure],['wrong',o.wrong]]
 return `<div class="stackrow"><span>${name}</span><div class="stack" role="img" aria-label="${name}: ${pc(o.found)} in 100 named correctly, ${pc(o.unsure)} not sure, ${pc(o.wrong)} given the wrong name">${s.map(([k,v])=>`<i class="${k}" style="flex:${v} 0 0">${v>=.035?pc(v):''}</i>`).join('')}</div></div>`}
function draw(){
 el('slips').innerHTML=said.map((t,i)=>`<button data-i="${i}" aria-pressed="${i===slip}">${t}</button>`).join('')
 el('stacks').innerHTML=Object.keys(TOPICS).map(t=>`<h3>${TOPICS[t].name}</h3>${stack('MistakeMap’s five',data[t].own[slip])}${stack('Five at random',data[t].plain[slip])}`).join('')+`<p class="small soft">Numbers are learners in every 100.</p>`
 el('ordinary').innerHTML=`About ${pc(data.compare.quizzes.full)} in 100 random quizzes on comparing fractions gave <b>full marks</b> to a wrong idea. For adding fractions, five random sums did just as well as ours. There the gain is time, because the teacher taps what each learner wrote and does not have to work out where every wrong answer came from.`
 const [c,d]=[data.compare,data.decimals],span=(a,b)=>Math.round(100*a)===Math.round(100*b)?pc(a):[a,b].sort((x,y)=>x-y).map(pc).join(' to '),one=o=>o.switching.right+o.switching.itself
 // The first column was measured with the same test on the version before this one.
 el('tricks').innerHTML=`<thead><tr><th scope="col">Trick</th><th scope="col">Passed as right before</th><th scope="col">Now</th></tr></thead><tbody>
<tr><th scope="row">Adding, choosing from letters: always take the biggest answer</th><td>100 in 100</td><td>Not possible. Learners write their own answers.</td></tr>
<tr><th scope="row">Comparing fractions: always take the second biggest bottom number</th><td>100 in 100</td><td>${pc(c.tricks.was.right)} in 100</td></tr>
<tr><th scope="row">Comparing decimals: look only at the first digit</th><td>57 in 100</td><td>${pc(d.tricks.was.right)} in 100</td></tr></tbody>`
 el('lucky').innerHTML=`It can still be fooled. The luckiest of the ${c.tricks.tried} tricks passes ${pc(c.tricks.best.right)} in 100 fraction quizzes and ${pc(d.tricks.best.right)} in 100 decimal quizzes. We do not think a child would use either of them, such as always taking the decimal whose digits have the second biggest total. A second check with new numbers makes it harder still.`
 el('fails').innerHTML=`<div><span class="big">${span(c.guess.one,d.guess.one)} in 100</span><p>learners who only guess still get the name of one mistake, and ${span(c.guess.two,d.guess.two)} look as if they switch between two. With three questions, more than ${Math.floor(100*Math.min(c.guess3,d.guess3))} would get a name. That is why there are five.</p></div>
<div><span class="big">${span(Math.min(one(c),c.blends.one),Math.max(one(d),d.blends.one))} in 100</span><p>learners who use two ways, half and half, look as if they have only one. MistakeMap spots most of the others. <a href="https://par.nsf.gov/servlets/purl/10173002">Children often switch</a>.</p></div>
<div><span class="big">Copying</span><p>gives a learner the neighbour’s mistake. Five answers cannot show that. Talking to the learner can.</p></div>`
 el('unknown').innerHTML=`<thead><tr><th scope="col">Mistake not on the map</th><th scope="col">“No clear pattern”</th><th scope="col" style="text-align:left">Otherwise it is mostly called</th></tr></thead><tbody>${Object.keys(TOPICS).map(t=>data[t].unknown.map(u=>`<tr><th scope="row">${u.name}<br><small class="soft">${TOPICS[t].name}</small></th><td>${pc(u.none)}%</td><td style="text-align:left">${u.labelled?u.as:''}</td></tr>`).join('')).join('')}</tbody>`
}
el('slips').onclick=e=>{const b=e.target.closest('button');if(!b)return;slip=+b.dataset.i;draw();el('slips').children[slip].focus()}
el('again').onclick=()=>{
 const b=el('again'),seed=1+Math.floor(Math.random()*1e6),t0=performance.now(),out={},topics=Object.keys(TOPICS);b.disabled=true
 const step=i=>{if(i<topics.length){el('ran').textContent=`Working on ${TOPICS[topics[i]].name.toLowerCase()}…`;setTimeout(()=>{out[topics[i]]=Sim.one(topics[i],12000,seed);step(i+1)},40);return}
  data=out;b.disabled=false;draw();el('ran').textContent=`12,000 new learners behind each bar, in ${((performance.now()-t0)/1000).toFixed(1)} seconds.`}
 step(0)
}
draw()
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{})
