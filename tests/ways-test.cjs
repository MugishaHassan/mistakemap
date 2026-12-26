'use strict'
// Checks every way of thinking against its written definition, then every quiz and every reading. Run: node tests/ways-test.cjs
const assert=require('assert'),W=require('../ways.js'),Q=require('../quiz.js'),{topics,answer,F,text,value,gcd}=W
let n=0;const is=(a,b,why)=>{n++;assert.deepStrictEqual(a,b,why)},ok=(x,why)=>{n++;assert(x,why)}
const by=(t,id)=>topics[t].ways.find(w=>w.id===id),says=(t,id,...parts)=>{const a=answer(by(t,id),{topic:t,parts});return a&&a.show}
// Examples printed in the research the rules come from.
is(says('add','right',F(2,3),F(1,6)),'5/6','NFER item');is(says('add','across',F(2,3),F(1,6)),'3/9','NFER common wrong answer')
for(const id of ['keep','tops'])is(says('add',id,F(1,2),F(1,4)),'2/4','the same wrong answer');is(says('add','keep',F(1,2),F(1,3)),'2/3');is(says('add','tops',F(1,2),F(1,3)),'2/6')
is(says('compare','gap',F(5,6),F(7,8)),'the same','Clarke, Roche and Mitchell 2007');is(says('compare','gap',F(4,7),F(4,5)),'4/5','right answer, wrong reason');is(says('compare','whole',F(4,7),F(4,5)),'4/7')
// Steinle and Stacey 2003, Table 1: does each way get each type of pair right?
const types=[['4.8','4.63'],['0.75','0.5'],['4.7','4.08'],['17.353','17.35'],['0.4','0.3'],['0.42','0.35']]
const table={right:'111111',whole:'010111',long:'011111',short:'101011',flip:'101000',money:'111011'}
for(const [id,row] of Object.entries(table))types.forEach((p,i)=>{is(says('decimals',id,...p)===p[0]?'1':'0',row[i],id+' '+p);is(says('decimals',id,p[1],p[0]),says('decimals',id,...p),'order must not matter')})
// Every sum up to twelfths, against slow independent definitions.
for(let b=2;b<=12;b++)for(let d=2;d<=12;d++)for(let a=1;a<b;a++)for(let c=1;c<d;c++){
 const q={topic:'add',parts:[F(a,b),F(c,d)]},v=id=>value(by('add',id).run(q));let m=Math.max(b,d);while(m%b||m%d)m++
 ok(Math.abs(v('right')-(a/b+c/d))<1e-12);ok(Math.abs(v('across')-(a+c)/(b+d))<1e-12);ok(Math.abs(v('keep')-(a+c)/Math.max(b,d))<1e-12);ok(Math.abs(v('tops')-(a+c)/m)<1e-12);ok(Math.abs(v('double')-(a/b+c/d)/2)<1e-12,'the bottom is twice as big, so the answer is half')}
// Quizzes: what they promise, for 400 seeds of each topic.
const far={add:5,compare:5,decimals:3}
for(const t of Object.keys(topics))for(let s=0;s<400;s++){
 const z=Q.make(t,s);is(z.questions.length,5);is(Q.make(t,s).words,z.words,'the same seed gives the same quiz');ok(Q.closest(z.words)>=far[t],'ways too close')
 is(new Set(z.questions.map(q=>[...q.parts].map(text).sort().join())).size,5,'repeated question')
 z.questions.forEach(q=>{const keys=q.options.map(o=>o.key);is(new Set(keys).size,keys.length,'two options with the same value');
  if(t==='add')ok(q.parts.every(p=>p.d<=7)&&gcd(q.parts[0].d,q.parts[1].d)===1,'a sum too hard to do on paper');if(t==='decimals')ok(q.parts.every(p=>p.length<=6),'more than four places')
  if(t!=='add'){const top=value(q.parts[z.ways[0].run(q)]);ok(q.parts.every(p=>value(p)<=top),'right option is not the biggest');is(q.options.length,q.parts.length,'an option nobody would pick')}})
 for(const l of 'ABCDE')is(Q.read(z,l.repeat(5)).kind,'unclear','one letter all the way down')
 // Always taking the second biggest top or bottom number used to pass. It must fail now.
 if(t==='compare')for(const part of ['n','d']){const second=z.questions.filter(q=>q.parts.filter(p=>p[part]>q.parts[z.ways[0].run(q)][part]).length===1).length;ok(second<4,'second biggest '+part+' gives the right answer '+second+' times')}
 // Any one slip still leads to the right way. Any blank does too.
 z.words.forEach((w,i)=>{is([Q.read(z,w).kind,Q.read(z,w).way],['clear',i]);for(let k=0;k<5;k++)for(const l of 'ABCDEX-'){const u=w.slice(0,k)+l+w.slice(k+1);is([Q.read(z,u).kind,Q.read(z,u).way],['clear',i],'slip')}})
 // Switching between the right way and another is reported as a mix, never as a clear way, when each is used at least twice.
 if(t!=='decimals')z.words.slice(1).forEach((w,i)=>{const m=Q.read(z,z.words[0].slice(0,2)+w.slice(2));is([m.kind,m.way,m.second],['mixed',i+1,0])})
}
is(Q.read(Q.make('add',1),'-----').kind,'short');is(Q.read(Q.make('add',1),'XXXXX').kind,'unclear')
// Checking somebody else's quiz.
const quiz=(...l)=>l.map(Q.parse),ids=a=>a.map(w=>w.id)
is(ids(Q.look(quiz('4/7 or 4/5','3/8 or 7/8','3/7 or 5/8','1/4 or 5/6')).hidden),['gap'],'gap thinking gets full marks')
is(Q.look(quiz('1/2 + 1/4','1/3 + 1/6')).twins.map(ids),[['keep','tops']]);is(Q.look(quiz('1/2 + 1/3')).twins,[])
is(ids(Q.look(quiz('3/10 + 5/10','1/5 + 2/5')).hidden),['keep','tops'],'same bottoms hide two mistakes')
is(Q.look(quiz('4/7 or 4/5','3/8 or 7/8')).close.length>0,true,'a short quiz is easily upset by one slip')
for(const l of [['1/2 + 1/4'],['4/7 or 4/5'],['0.5 or 0.36'],['3/10 + 5/10']]){const q=quiz(...l)
 for(let i=0;i<7;i++){const was=Q.look(q);if(!was.twins.length&&!was.close.length)break;const f=Q.fix(q);ok(f,'no question suggested');q.push(f);const now=Q.look(q);is(now.twins.length,was.twins.length-f.splits)}
 const end=Q.look(q);is([end.twins,end.close,end.hidden],[[],[],[]],'suggestions must lead to a quiz that survives one slip: '+q.length)}
for(const [line,label] of [['1) 1/2 + 1/4 =','1/2 + 1/4'],['½ + ¼','1/2 + 1/4'],['Which is bigger: 3/4 or 5/6?','3/4, 5/6'],['.5 vs 0.36','0.5, 0.36'],['a) 0.4, 0.35, 0.402','0.4, 0.35, 0.402']])is(Q.parse(line).label,label)
for(const line of ['7 + 5','1/0 + 1/2','1/2 - 1/4','3/4 or 0.5','hello','1/2'])ok(Q.parse(line).error,line)
is(Q.parse('   '),null)
console.log('ways-test passed:',n.toLocaleString('en'),'checks')
