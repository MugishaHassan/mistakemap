'use strict'
// Reruns every invented learner with seed 1 and checks the saved numbers. Run: node tests/sim-test.cjs   To save again: node tests/sim-test.cjs save
const assert=require('assert'),fs=require('fs'),path=require('path'),S=require('../sim.js'),{slips}=S,file=path.join(__dirname,'../data/results.js')
const round=x=>typeof x==='number'?+x.toFixed(4):Array.isArray(x)?x.map(round):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,round(v)])):x
const now=round(S.all())
if(process.argv[2]==='save')fs.writeFileSync(file,"'use strict'\n// Written by tests/sim-test.cjs from sim.js, seed 1. Invented learners, not children.\n;(root=>{const data="+JSON.stringify(now).replace(/"(\w+)":/g,'$1:').replace(/"/g,"'")+"\nif(typeof module==='object')module.exports=data;else root.Results=data})(typeof self==='object'?self:globalThis)\n")
assert.deepStrictEqual(require(file),now,'data/results.js is out of date')
for(const t in now){const r=now[t]
 // One slip in five letters can always be put right, so the share found has an exact formula. Compare it with the invented learners.
 slips.forEach((s,i)=>{const exact=(1-s)**5+5*s*(1-s)**4;assert(Math.abs(r.own[i].found-exact)<.012,t+' '+s+' '+r.own[i].found+' '+exact);assert(r.own[i].wrong<.01)})
 if(t==='add')assert(!r.guess&&!r.tricks,'written answers cannot be guessed from a list');else{assert(r.guess.one<.04&&r.guess.two<.08&&r.guess3>.4,t+' guessing');assert(r.tricks.tried===30&&r.tricks.was.right<.3&&r.tricks.best.right<.4,t+' tricks')}
 assert(r.blends.wrong<.01&&r.switching.wrong<.01);for(const o of [...r.own,...r.plain])assert(Math.abs(o.found+o.unsure+o.wrong-1)<.001)}
// The published table: does each of our rules pick what most pupils in its group picked, for all 24 pairs?
const D=require('../data/decimals.js'),W=require('../ways.js'),codes=Object.keys(D.groups);let cells=0,num=0,den=0
assert.equal(D.perfect+Object.values(D.groups).reduce((a,b)=>a+b),3531);assert.equal(D.pairs.length,24)
for(const w of W.topics.decimals.ways){const g=codes.indexOf(w.code||'A1');for(const [big,small,,pct] of D.pairs){const p=W.answer(w,{topic:'decimals',parts:[big,small]}).show===big?pct[g]:100-pct[g];assert(p>50,w.id+' '+big);cells++;num+=p*D.groups[codes[g]];den+=D.groups[codes[g]]}}
assert.equal(cells,144);assert.equal((num/den).toFixed(1),'97.4')
// The other two studies: the parts must add up to the totals the authors print.
const {adding:A,comparing:C}=require('../data/studies.js'),add=l=>l.reduce((a,b)=>a+b,0),wrong=Math.round(A.learners*A.sums*A.wrong)
assert.equal(Object.keys(A.rules).length,48,'the report counts 48 rules');assert.equal(wrong,8103);assert(Math.abs(add(Object.values(A.rules))/wrong-.7612)<.01,'the report explains 76.12% of wrong answers')
assert.equal(add(Object.values(A.ours).flat().map(k=>A.rules[k])),5017);assert.equal(add(Object.values(C).map(x=>x[0])),52);assert.equal(add(Object.values(C).map(x=>x[1])),39)
console.log('sim-test passed: saved numbers match, and the rules agree with most real pupils in',cells,'of 144 places')
