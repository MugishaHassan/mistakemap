'use strict'
// Learners whose way of thinking we know, so every reading can be marked right or wrong. The same code runs in Node and in the browser.
;(root=>{
const W=typeof require==='function'?require('./ways.js'):root.Ways,Q=typeof require==='function'?require('./quiz.js'):root.Quiz
const {topics,answer,F,gcd,lcm,text,value}=W,{random}=Q
const some=(r,list)=>list[Math.floor(r()*list.length)]
// Ordinary questions: any two simple fractions, or any two decimals, picked at random.
const simple=[];for(let d=2;d<=10;d++)for(let n=1;n<d;n++)if(gcd(n,d)===1)simple.push(F(n,d))
const places=r=>{const k=1+Math.floor(r()*3);let s='';while(s.length<k)s+=Math.floor(r()*10);if(s.endsWith('0'))s=s.slice(0,-1)+(1+Math.floor(r()*9));return '0.'+s}
function ordinary(topic,r){
 for(;;){
  const a=topic==='decimals'?places(r):some(r,simple),b=topic==='decimals'?places(r):some(r,simple)
  if(text(a)===text(b)||topic==='add'&&value(a)+value(b)>1)continue
  return {topic,parts:[a,b]}
 }
}
const plain=(topic,r)=>Array.from({length:5},()=>ordinary(topic,r))
// 100 different quizzes for each topic, made once.
const made={},quizFor=(topic,k)=>{const id=topic+k%100;return made[id]||(made[id]=Q.make(topic,k%100))}
// Reads answers to any questions with the same rule MistakeMap uses: one best fit, and at most one answer that does not fit.
function readPlain(table,keys){
 const fits=table.map(row=>row.filter((k,i)=>k!==null&&k===keys[i]).length),best=Math.max(...fits)
 return best>=4&&fits.filter(f=>f===best).length===1?fits.indexOf(best):null
}
// slip: how often an answer is not what this way of thinking would give. In a sum, a slip is some other answer (X).
// In a comparing question it is another of the five choices.
function learners(topic,slip,n,seed,own=true){
 const r=random(seed),ways=topics[topic].ways,out={found:0,unsure:0,wrong:0};let quiz,questions,table
 for(let k=0;k<n;k++){
  if(k%30===0){if(own)quiz=quizFor(topic,k/30);else{questions=plain(topic,r);table=ways.map(w=>questions.map(q=>{const a=answer(w,q);return a&&a.key}))}}
  const i=k%ways.length;let got
  if(own){const letters=topic==='add'?['X']:[...Q.LETTERS]
   const word=[...quiz.words[i]].map(c=>r()<slip?some(r,letters.filter(l=>l!==c)):c).join(''),x=Q.read(quiz,word);got=x.kind==='clear'?x.way:null}
  else got=readPlain(table,questions.map((q,j)=>{const key=table[i][j]||text(some(r,q.parts));return r()<slip?(topic==='add'?'?':text(q.parts.find(p=>text(p)!==key)||q.parts[0])):key}))
  out[got===null?'unsure':got===i?'found':'wrong']++
 }
 for(const k in out)out[k]/=n;return out
}
// Every possible set of letters, so this is exact: how often does pure guessing get the name of a mistake, or of two?
function guessers(topic,seeds=8,size=5){
 let wrong=0,two=0,all=0
 for(let s=0;s<seeds;s++){const quiz=quizFor(topic,s),k=quiz.questions[0].options.length
  for(let c=0;c<k**size;c++){let w='',x=c;for(let i=0;i<size;i++){w+=Q.LETTERS[x%k];x=Math.floor(x/k)}
   if(size===5){const g=Q.read(quiz,w);wrong+=g.kind==='clear'&&g.way>0;two+=g.kind==='mixed'}
   else{const fits=quiz.words.map(v=>[...v.slice(0,size)].filter((l,i)=>l===w[i]).length),best=Math.max(...fits);wrong+=best>=size-1&&fits.indexOf(best)>0&&fits.filter(f=>f===best).length===1}
   all++}}
 return size===5?{one:wrong/all,two:two/all}:wrong/all
}
// Learners who use two different wrong ways, each half the time.
function blends(topic,n,seed){
 const r=random(seed),ways=topics[topic].ways,out={one:0,both:0,unsure:0,wrong:0};let quiz
 for(let k=0;k<n;k++){if(k%30===0)quiz=quizFor(topic,k/30)
  const i=1+Math.floor(r()*(ways.length-1));let j=1+Math.floor(r()*(ways.length-2));if(j>=i)j++
  const x=Q.read(quiz,[...quiz.words[i]].map((c,p)=>r()<.5?quiz.words[j][p]:c).join(''))
  out[x.kind==='clear'?(x.way===i||x.way===j?'one':'wrong'):x.kind==='mixed'&&[i,j].includes(x.way)&&[i,j].includes(x.second)?'both':'unsure']++}
 for(const k in out)out[k]/=n;return out
}
// Learners who use the right way on some questions and one wrong way on the others.
function switchers(topic,n,seed){
 const r=random(seed),ways=topics[topic].ways,out={right:0,itself:0,mixed:0,unsure:0,wrong:0};let quiz
 for(let k=0;k<n;k++){if(k%30===0)quiz=quizFor(topic,k/30)
  const i=1+k%(ways.length-1),x=Q.read(quiz,[...quiz.words[i]].map((c,j)=>r()<.5?quiz.words[0][j]:c).join(''))
  out[x.kind==='clear'?(x.way===0?'right':x.way===i?'itself':'wrong'):x.kind==='mixed'&&[x.way,x.second].includes(0)&&[x.way,x.second].includes(i)?'mixed':'unsure']++}
 for(const k in out)out[k]/=n;return out
}
// Tricks with the size of the numbers, such as "always take the second biggest bottom number". None of them needs any idea of fractions.
// For each measure and each place from the biggest: in how many quizzes would that trick be read as the right way?
const over=o=>o.split('/').map(Number),behind=o=>o.split('.')[1],measures={
 compare:{'top number':o=>over(o)[0],'bottom number':o=>over(o)[1],'gap between top and bottom':o=>over(o)[1]-over(o)[0],'top and bottom added':o=>over(o)[0]+over(o)[1],'top and bottom multiplied':o=>over(o)[0]*over(o)[1],'distance from a half':o=>Math.abs(over(o)[0]/over(o)[1]-.5)},
 decimals:{'number of digits':o=>behind(o).length,'digits as a whole number':o=>+behind(o),'first digit':o=>+behind(o)[0],'second digit':o=>+(behind(o)[1]||0),'last digit':o=>+o.at(-1),'digits added':o=>[...behind(o)].reduce((a,b)=>a+ +b,0)}
}
const beaten={compare:['bottom number',2],decimals:['first digit',1]}
function tricks(topic,seeds=100){
 const r=random(5),all=[]
 for(const [name,f] of Object.entries(measures[topic]))for(let place=0;place<5;place++){let right=0
  for(let s=0;s<seeds;s++){const quiz=quizFor(topic,s),x=Q.read(quiz,quiz.questions.map(q=>Q.LETTERS[q.options.map((o,i)=>[f(o.show),r(),i]).sort((a,b)=>b[0]-a[0]||b[1]-a[1])[place][2]]).join(''));right+=x.kind==='clear'&&x.way===0}
  all.push({name,place:place+1,right:right/seeds})}
 // The trick that beat our earlier quizzes, and the luckiest one now.
 const [name,place]=beaten[topic],was=all.find(t=>t.name===name&&t.place===place)
 all.sort((a,b)=>b.right-a.right);return {tried:all.length,was,best:all[0]}
}
// Mistakes that are not on the map. A good reader says "no clear pattern". A wrong label here would mislead a teacher.
const digits=s=>s.split('.')[1],pickBy=f=>(q,r)=>{const top=Math.max(...q.parts.map(f));return text(some(r,q.parts.filter(p=>f(p)===top)))}
const strangers={
 add:[['Multiplies instead of adding',q=>text(W.low(F(q.parts[0].n*q.parts[1].n,q.parts[0].d*q.parts[1].d)))],
  ['Adds the tops, keeps the smaller bottom',q=>text(W.low(F(q.parts[0].n+q.parts[1].n,Math.min(q.parts[0].d,q.parts[1].d))))],
  ['Takes away instead of adding',q=>{const [a,b]=q.parts,m=lcm(a.d,b.d),t=Math.abs(a.n*m/a.d-b.n*m/b.d);return t?text(W.low(F(t,m))):'0/1'}]],
 compare:[['Looks only at the top number',pickBy(p=>p.n)],['Looks only at the bottom number',pickBy(p=>p.d)],['Picks the one closest to a half',pickBy(p=>-Math.abs(value(p)-.5))]],
 decimals:[['Reads the digits backwards',pickBy(p=>+[...digits(p)].reverse().join('').padEnd(6,'0'))],['Looks only at the last digit',pickBy(p=>+p.at(-1))],['Looks only at the first digit',pickBy(p=>+digits(p)[0])]]
}
function unknown(topic,seeds=100){
 const r=random(3);return strangers[topic].map(([name,run])=>{const c={};let none=0
  for(let s=0;s<seeds;s++){const quiz=quizFor(topic,s),x=Q.read(quiz,quiz.questions.map(q=>{const key=run(q,r),i=q.options.findIndex(o=>o.key===key);return i<0?'X':Q.LETTERS[i]}).join(''))
   if(x.kind==='clear')c[x.way]=(c[x.way]||0)+1;else none++}
  const [way,n]=Object.entries(c).sort((a,b)=>b[1]-a[1])[0]||[null,0];return {name,none:none/seeds,labelled:1-none/seeds,as:way===null?null:topics[topic].ways[way].name,share:n/seeds}})
}
// How many random five-question quizzes give full marks to a wrong way of thinking?
function quizzes(topic,n,seed){
 const r=random(seed),by={};let full=0
 for(let i=0;i<n;i++){const rows=Q.look(plain(topic,r)).rows.slice(1).filter(x=>x.marks===5);full+=rows.length>0;rows.forEach(x=>by[x.way.id]=(by[x.way.id]||0)+1)}
 for(const k in by)by[k]/=n;return {full:full/n,by}
}
const slips=[0,.05,.1,.2]
function one(t,n=12000,seed=1){return {own:slips.map((s,i)=>learners(t,s,n,seed+i,true)),plain:slips.map((s,i)=>learners(t,s,n,seed+50+i,false)),guess:t==='add'?null:guessers(t),guess3:t==='add'?null:guessers(t,40,3),tricks:t==='add'?null:tricks(t),switching:switchers(t,n,seed+99),blends:blends(t,n,seed+33),unknown:unknown(t),quizzes:quizzes(t,2000,seed+7)}}
const all=(n,seed)=>Object.fromEntries(Object.keys(topics).map(t=>[t,one(t,n,seed)]))
const api={learners,guessers,switchers,blends,tricks,unknown,quizzes,one,all,slips,strangers}
if(typeof module==='object')module.exports=api;else root.Sim=api
})(typeof self==='object'?self:globalThis)
