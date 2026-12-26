'use strict'
// Builds quizzes where every wrong answer points to one way of thinking, reads the answers, and checks other people's quizzes.
;(root=>{
const W=typeof require==='function'?require('./ways.js'):root.Ways
const {topics,answer,F,gcd,lcm,text,value}=W,SIZE=5,SAFE=3,LETTERS='ABCDE'
function random(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const shuffle=(list,r)=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const label=q=>q.topic==='add'?q.parts.map(text).join(' + '):q.parts.map(text).join(', ')

// In adding and comparing fractions, every way of thinking gives a different answer to every question.
const allDifferent=q=>{const k=topics[q.topic].ways.map(w=>answer(w,q));return k.every(Boolean)&&new Set(k.map(x=>x.key)).size===k.length}
function fractions(list){const out=[];for(const d of list)for(let n=1;n<d;n++)out.push(F(n,d));return out}
// Sums whose bottom numbers share no factor, so "multiply them" and "find the lowest one" lead to the same numbers.
let kept
function sums(){
 if(kept)return kept
 kept=[];const all=fractions([2,3,4,5,6,7]).filter(f=>gcd(f.n,f.d)===1)
 for(const a of all)for(const b of all){
  const q={topic:'add',parts:[a,b]};if(gcd(a.d,b.d)>1||a.d*b.d>30||value(a)+value(b)>=1)continue
  if(allDifferent(q))kept.push(q)}
 return kept
}
const some=(list,r)=>list[Math.floor(r()*list.length)],far=(a,b)=>Math.abs(value(a)-value(b))>=.05
// Five fractions to compare, one for each way. First three of them: the right one, the one with the smallest gap and the one with the smallest bottom.
let threes
function trios(){
 if(threes)return threes
 threes=[]
 for(const right of fractions([10,12,15,16]))for(const gap of fractions([4,5,6])){if(right.d%gap.d||value(right)-value(gap)<.05||right.d-right.n<=gap.d-gap.n)continue
  for(const small of fractions([3,4,5]))if(small.d<gap.d&&far(small,gap)&&far(small,right)&&value(small)<value(right)&&small.d-small.n>gap.d-gap.n)threes.push([right,gap,small])}
 return threes
}
// Then the one with the biggest numbers and the smallest one of all. The right one must not stand out by the size of its numbers,
// so there are three kinds. Counted from the biggest, its top and bottom numbers are third and third (X), second and third (Y), or second and second (Z).
function comparing(kind,r){
 for(;;){
  const [right,gap,small]=some(trios(),r),big=fractions(kind==='X'?[40,50,60]:[20,24]).filter(w=>w.n>right.n&&value(w)<=.55&&far(w,gap)&&far(w,small)&&(kind!=='X'||w.n%5===0));if(!big.length)continue
  const whole=some(big,r),low=fractions(kind==='X'?[24,30,36,40]:[8,10,12,15,16,20]).filter(l=>value(l)<=value(small)-.04&&l.n<whole.n&&l.d<whole.d&&l.d>small.d&&l.n!==right.n&&l.d!==right.d&&(l.n>right.n?'X':l.d>right.d?'Y':'Z')===kind);if(!low.length)continue
  const q={topic:'compare',parts:[right,whole,small,gap,some(low,r)],kind};if(allDifferent(q))return q
 }
}
// One question on decimals, never longer than four places. Each plan leaves one pair of ways with the same answer:
// A right and money, B whole and long, C right and long. Two A, two B and one C keep every pair apart on three questions or more.
function decimal(plan,r){
 const d=(lo,hi)=>lo+Math.floor(r()*(hi-lo+1))
 for(;;){
  const t=d(6,8),a=plan==='A'?t:d(4,t-1),b=d(2,a-1),x=d(1,9),y=d(1,9),z=d(1,9),mid=d(2,t-1),far='0.0'+d(t+1,9)+x+z
  const parts=plan==='A'?['0.'+t+x,'0.'+a,'0.'+b,'0.'+mid+y+z,far]
   :plan==='B'?['0.'+t+x+y,'0.'+t+x,'0.'+a,'0.'+b,'0.'+mid+y+z+x]
   :['0.'+t+x+y,'0.'+t+x,'0.'+a,'0.'+b,far]
  const q={topic:'decimals',parts},seen=topics.decimals.ways.map(w=>answer(w,q))
  if(new Set(parts.map(Number)).size===5&&seen.every(Boolean)&&new Set(seen.map(s=>s.key)).size===5)return q
 }
}
// The answer sheet: one word of letters for each way of thinking.
const words=quiz=>quiz.ways.map(w=>quiz.questions.map(q=>LETTERS[q.options.findIndex(o=>o.key===answer(w,q).key)]).join(''))
const apart=(a,b)=>[...a].filter((c,i)=>c!==b[i]).length
const closest=list=>Math.min(...list.flatMap((a,i)=>list.slice(i+1).map(b=>apart(a,b))))
function make(topic,seed){
 const r=random(seed),ways=topics[topic].ways
 let picked
 if(topic==='decimals')picked=shuffle(['A','A','B','B','C'],r).map(p=>decimal(p,r))
 else if(topic==='compare'){const used=new Set();picked=shuffle(['X','X','Y','Z','Z'].map(k=>{for(;;){const q=comparing(k,r),n=text(q.parts[0]);if(!used.has(n)){used.add(n);return q}}}),r)}
 else{
  // Five different-looking sums: none twice, and no fraction more than twice.
  picked=[];const used={}
  for(const q of shuffle(sums(),r)){
   const names=q.parts.map(text),pair=[...names].sort().join();if(used[pair]||names.some(n=>used[n]>1))continue
   used[pair]=1;names.forEach(n=>used[n]=(used[n]||0)+1);picked.push(q);if(picked.length===SIZE)break}
 }
 for(let tries=0;;tries++){
  const questions=picked.map(q=>{
   const seen=new Map();ways.forEach(w=>{const a=answer(w,q);if(!seen.has(a.key))seen.set(a.key,a)})
   return {...q,label:label(q),options:shuffle([...seen.values()],r)}})
  const quiz={topic,seed,ways,questions};quiz.words=words(quiz)
  // Writing one letter all the way down must not look like a way of thinking.
  if(tries>500||quiz.words.every(w=>[...LETTERS].every(l=>w.split(l).length<4)))return quiz
 }
}
// Reads one learner's letters. X means "my answer is not there" and a dash means no answer.
function read(quiz,word){
 const w=word.toUpperCase(),given=[...w].filter(c=>c!=='-').length,n=quiz.words.length
 const fits=quiz.words.map(x=>[...x].filter((c,i)=>c===w[i]).length),best=Math.max(...fits),lead=fits.indexOf(best)
 const out={fits,given,way:null,second:null,kind:'unclear'}
 if(given<4)return {...out,kind:'short'}
 if(best>=4&&best>=given-1&&fits.filter(f=>f===best).length===1)return {...out,kind:'clear',way:lead}
 // Children often switch. Two ways that explain every answer, at least twice each, are worth telling the teacher about.
 let mix=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
  const only=(a,b)=>[...w].filter((c,k)=>c===quiz.words[a][k]&&c!==quiz.words[b][k]).length
  if([...w].every((c,k)=>c===quiz.words[i][k]||c===quiz.words[j][k])&&only(i,j)>1&&only(j,i)>1)mix.push([i,j])}
 if(mix.length===1){const [i,j]=mix[0];return {...out,kind:'mixed',way:fits[i]>=fits[j]?i:j,second:fits[i]>=fits[j]?j:i}}
 return out
}

// Any quiz: what mark would each way of thinking get, and which ways look the same?
function look(questions){
 const ways=topics[questions[0].topic].ways
 const rows=ways.map(w=>{const cells=questions.map(q=>answer(w,q));return {way:w,cells,marks:cells.filter((c,i)=>c&&c.key===answer(ways[0],questions[i]).key).length}})
 for(const r of rows)r.tells=r.cells.map((c,i)=>!!c&&rows.filter(o=>!o.cells[i]||o.cells[i].key===c.key).length===1)
 const splits=(a,b)=>questions.filter((q,i)=>a.cells[i]&&b.cells[i]&&a.cells[i].key!==b.cells[i].key).length
 // Two ways that differ on fewer than three answers: one careless answer can make a learner look like the other kind, or like neither.
 const pairs=rows.flatMap((a,i)=>rows.slice(i+1).map(b=>({ways:[a.way,b.way],apart:splits(a,b)})))
 return {rows,twins:pairs.filter(p=>!p.apart).map(p=>p.ways),close:pairs.filter(p=>p.apart&&p.apart<SAFE).map(p=>p.ways),hidden:rows.slice(1).filter(r=>!splits(rows[0],r)).map(r=>r.way)}
}
// The one question that helps most: first it splits pairs this quiz cannot tell apart, then pairs it can hardly tell apart.
function fix(questions){
 const topic=questions[0].topic,{twins,close}=look(questions);if(!twins.length&&!close.length)return null
 const r=random(7),list=topic==='add'?sums():Array.from({length:90},(_,i)=>topic==='decimals'?decimal('BCA'[i%3],r):comparing('ZYX'[i%3],r)),old=new Set(questions.map(q=>q.parts.map(text).sort().join()))
 let best=null,most=0
 for(const q of list){if(old.has(q.parts.map(text).sort().join()))continue
  const split=p=>p.filter(([a,b])=>answer(a,q).key!==answer(b,q).key).length,n=split(twins)*100+split(close);if(n>most){most=n;best=q}}
 return best&&{...best,parts:shuffle(best.parts,random(3)),splits:Math.floor(most/100)}
}
// Reads a typed question such as "1/2 + 1/4", "3/4 or 5/6" or "0.5, 0.36".
function parse(line){
 const s=line.normalize('NFKD').replace(/\u2044/g,'/').replace(/[×✕]/g,'x').replace(/\s*=.*$/,'').replace(/^\s*(\d+[.)]|[a-z][.)])\s+/i,'').trim();if(!s)return null
 const bad=why=>({error:why,line:line.trim()})
 const fr='(\\d{1,3})\\s*/\\s*(\\d{1,3})',plus=RegExp('^'+fr+'\\s*\\+\\s*'+fr+'$').exec(s)
 if(plus){const [a,b,c,d]=plus.slice(1).map(Number);if(!(a&&b&&c&&d))return bad('A top or bottom number is zero');return {topic:'add',parts:[F(a,b),F(c,d)],label:F0(a,b)+' + '+F0(c,d)}}
 const found=s.match(/\d{1,3}\s*\/\s*\d{1,3}|\d*\.\d+|\d+/g)||[],rest=s.replace(/\d{1,3}\s*\/\s*\d{1,3}|\d*\.\d+|\d+/g,'').replace(/\b(or|and|vs?|which|is|the|biggest|bigger|larger|largest)\b/gi,'').replace(/[\s,;:?<>.]/g,'')
 if(rest)return bad('This looks like another kind of question')
 if(found.length<2||found.length>6)return bad('Give two to six numbers to compare, or one sum')
 if(found.every(x=>x.includes('/'))){const parts=found.map(x=>F(...x.split('/').map(Number)));if(parts.some(p=>!p.n||!p.d))return bad('A top or bottom number is zero');return {topic:'compare',parts,label:parts.map(text).join(', ')}}
 if(found.every(x=>!x.includes('/'))&&found.some(x=>x.includes('.'))){const parts=found.map(x=>x.startsWith('.')?'0'+x:x);if(parts.some(p=>p.length>9))return bad('That number is too long');return {topic:'decimals',parts,label:parts.join(', ')}}
 return bad('Use only fractions or only decimals in one question')
}
const F0=(n,d)=>n+'/'+d
const api={make,read,look,fix,parse,words,apart,closest,random,shuffle,label,sums,comparing,decimal,SIZE,LETTERS}
if(typeof module==='object')module.exports=api;else root.Quiz=api
})(typeof self==='object'?self:globalThis)
