'use strict'
const sums=['1/2 + 1/4','1/2 + 1/3','2/3 + 1/4'].map(Quiz.parse),addWays=TOPICS.add.ways
const show=(id,q)=>answerOf(addWays.find(w=>w.id===id),q).show

// Two exercise books
const kids=[['Amina','keep','k1','Adds the tops and keeps the bigger bottom number.'],['Brian','tops','k2','Makes both bottoms match, but forgets to change the tops.']]
let asked=false
function books(){
 el('books').innerHTML=kids.map(([name,way,k,why])=>`<div class="book"><p class="kid">${name}</p><div class="sum">${math(sums[0].label)} = ${math(show(way,sums[0]))} <span class="cross" role="img" aria-label="marked wrong">✗</span></div>${asked?`<div class="sum new">${math(sums[1].label)} = ${math(show(way,sums[1]))} <span class="cross" role="img" aria-label="marked wrong">✗</span></div><p class="why ${k}">${why}</p>`:''}</div>`).join('')
 el('more').textContent=asked?'Now try it yourself':'Ask one more sum'
}
el('more').onclick=()=>{if(asked){el('play').scrollIntoView();return}asked=true;books()}

// Be the learner
const says={right:'Makes the pieces the same size first.',across:'2/3 + 1/6 becomes 3/9.',keep:'2/3 + 1/5 becomes 3/5.',tops:'2/3 + 1/5 becomes 3/15.',double:'2/3 + 1/5 becomes 13/30.'}
let given=[]
const alive=()=>addWays.map(w=>given.every((g,i)=>g===answerOf(w,sums[i]).key))
function play(){
 const left=alive(),n=left.filter(Boolean).length,done=given.length===sums.length||given.length&&n===0,q=sums[given.length]
 el('ways').innerHTML=addWays.slice(1).map((w,i)=>`<li class="w${i+1}${left[i+1]?'':' out'}${done&&n===1&&left[i+1]?' found':''}"><b>${w.name}</b><span>${math(says[w.id])}</span></li>`).join('')
 if(!done){
  const seen=new Map();addWays.forEach(w=>{const a=answerOf(w,q);seen.set(a.key,seen.get(a.key)||a)})
  const options=Quiz.shuffle([...seen.values()],Quiz.random(given.length+3)),wrong=left.slice(1).filter(Boolean).length
  el('desk').innerHTML=`<p class="soft">${!given.length?'Your first sum':n===1?'Got you, I think. One more to be sure it was not a slip.':wrong>1?`${wrong} mistakes give that answer. One more sum will split them.`:'Next sum'}</p><div class="ask">${math(q.label)}</div><div class="choices">${options.map(o=>`<button data-k="${o.key}">${math(o.show)}</button>`).join('')}<button class="other" data-k="other">None of these</button></div>`
 }else{
  const w=addWays[left.indexOf(true)]
  if(!w)el('desk').innerHTML=`<h3>No single way gives all those answers</h3><p style="margin:.6em 0 1.2em">Real children do this too. They switch, slip or guess. MistakeMap says so instead of guessing, and the teacher talks to that child.</p><button class="main" data-again>Try again</button>`
  else if(w.id==='right')el('desk').innerHTML=`<h3>You add fractions correctly</h3><p style="margin:.6em 0 1.2em">Now try it as a learner who does not.</p><button class="main" data-again>Try again</button>`
  else{const l=Teach.lesson(w,[sums[1]],[]);el('desk').innerHTML=`<h3>You: “${math(l.voice)}”</h3><p style="margin:.5em 0 1em">${math(l.show)}</p>${picture(l,'w'+addWays.indexOf(w))}<p style="margin:1em 0 1.3em"><b>What the teacher asks:</b> ${math(l.ask)}</p><button class="main" data-again>Try another mistake</button>`}
 }
}
el('desk').onclick=e=>{const b=e.target.closest('button');if(!b)return;if('again' in b.dataset)given=[];else given.push(b.dataset.k);play();el('desk').querySelector('button').focus({preventScroll:true})}

// Two quizzes, one map
const plain=['4/7 or 4/5','3/8 or 7/8','2/3 or 1/5','3/7 or 5/8','1/4 or 5/6'].map(Quiz.parse),good=Quiz.make('compare',4).questions
function maps(k){
 el('q0').setAttribute('aria-pressed',!k);el('q1').setAttribute('aria-pressed',!!k)
 el('maps').innerHTML=map(k?good:plain,{caption:k?'No wrong idea gets a single mark, and one careless slip cannot hide it.':`We chose these five to show the trap: “Smallest gap wins” is a wrong idea, and it gets full marks. About ${Math.round(100*Results.compare.quizzes.full)} in 100 quizzes picked at random have this problem.`})
}
el('q0').onclick=()=>maps(0);el('q1').onclick=()=>maps(1)
books();play();maps(0)
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{})
