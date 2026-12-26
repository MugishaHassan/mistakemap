'use strict'
// What each group seems to think, and what to try next. Every mistake has its own lesson, because a different mistake needs different help.
// Every sentence is built from the learner's own numbers, so it is always true for that question.
;(root=>{
const W=typeof require==='function'?require('./ways.js'):root.Ways
const {topics,answer,F,lcm,text,value}=W
const right=q=>topics[q.topic].ways[0],spoken=s=>s.replace(/^0\./,'').replace(/^0+/,'')
const cuts=(d,k=1)=>Array.from({length:d-1},(_,i)=>(i+1)/d*k)
const bar=(f,c,d=f.d)=>({label:text(f),reach:value(f),bits:[[0,value(f),c]],cuts:cuts(d)})
// The two parts of a sum end to end, on a bar cut into m pieces.
const joined=(q,m,label)=>{const [a,b]=q.parts,A=value(a),S=A+value(b);return {label:label||text(a)+' + '+text(b),reach:S,bits:[[0,A,'one'],[A,S,'two']],cuts:cuts(m)}}
const facts=q=>{const [a,b]=q.parts,m=lcm(a.d,b.d);return {m,A:F(a.n*m/a.d,m),B:F(b.n*m/b.d,m),big:value(a)>=value(b)?a:b,extra:value(a)>=value(b)?b:a,few:a.d<b.d?a:b}}
// A decimal on a line from 0 to 1, or on the small piece of line where the two numbers part.
function line(a,r){
 const near=r.startsWith(a),from=near?+a:0,to=near?+(from+.01).toFixed(2):1,tenths=Array.from({length:9},(_,i)=>from+(i+1)*(to-from)/10),one=(x,c)=>({label:x,reach:+x,bits:[[from,+x,c]],cuts:tenths})
 return {rows:[one(r,'one'),one(a,'mine')],scale:{from,to,ends:[near?a:0,near?to.toFixed(2):1]}}
}
const squares=(a,r)=>{const m=lcm(a.d,r.d);return m<=60?`each ${m} squares long`:'of the same length'}

// Each lesson gets q the question, a the learner's answer, r the right answer. clear(q,a) is higher where the picture is easier to see.
const lessons={
 add:{
  across:{voice:(q,a)=>`${q.parts[0].n} and ${q.parts[1].n} make ${a.n}. ${q.parts[0].d} and ${q.parts[1].d} make ${a.d}. So ${text(a)}.`,
   clear:(q,a)=>value(facts(q).big)-value(a),
   show:(q,a)=>`The answer is shorter than ${text(facts(q).big)} alone. They added to it and it got smaller.`,
   rows:(q,a)=>[joined(q,facts(q).m),bar(a,'mine')],
   ask:q=>`You started with ${text(facts(q).big)} and added ${text(facts(q).extra)}. Can the answer be less than ${text(facts(q).big)}?`,
   work:()=>'Let them add 1/2 + 1/2 the same way. They get 2/4. Now put two halves of a sheet of paper together. Is that only half a sheet?'},
  keep:{voice:(q,a)=>`${q.parts[0].n} and ${q.parts[1].n} make ${a.n}. The bigger bottom number is ${a.d}. So ${text(a)}.`,
   clear:(q,a)=>{const x=facts(q).few;return value(x)-x.n/a.d},
   show:(q,a)=>{const x=facts(q).few;return `They counted ${text(x)} as ${x.n}/${a.d}. The pieces are not the same size.`},
   rows:(q,a)=>{const x=facts(q).few;return [bar(x,'one'),bar(F(x.n,a.d),'mine')]},
   ask:(q,a)=>`Is one piece of 1/${facts(q).few.d} the same size as one piece of 1/${a.d}?`,
   work:(q,a)=>{const {few:x,m}=facts(q);return `On squared paper, draw two bars, each ${m} squares long. Cut one into ${x.d} equal parts and the other into ${a.d}. Do any of the lines meet?`}},
  tops:{voice:(q,a)=>`Both bottoms can be ${a.d}. ${q.parts[0].n} and ${q.parts[1].n} make ${a.n}. So ${text(a)}.`,
   clear:(q,a)=>-a.d,
   show:(q,a)=>{const x=facts(q).big;return `They turned ${text(x)} into ${x.n}/${a.d}. It should fill ${x.n*a.d/x.d} of the ${a.d} pieces.`},
   rows:(q,a)=>{const x=facts(q).big;return [bar(x,'one',a.d),bar(F(x.n,a.d),'mine')]},
   ask:(q,a)=>`How many pieces of 1/${a.d} do you need to cover 1/${facts(q).big.d}?`,
   work:(q,a)=>{const x=facts(q).big;return `On squared paper, draw a bar ${a.d} squares long. Colour ${text(x)} of it and count the squares. Write ${text(x)} = ${x.n*a.d/x.d}/${a.d}. Then do the same for ${text(facts(q).extra)}.`}},
  double:{voice:(q,a)=>{const {A,B,m}=facts(q);return `${text(A)} and ${text(B)}. ${A.n} and ${B.n} make ${a.n}. ${m} and ${m} make ${a.d}. So ${text(a)}.`},
   clear:(q,a)=>-a.d,
   show:(q,a)=>`Everything was right until the last line. They had ${a.n} pieces, but gave the pieces a new size. So the answer came out half as long.`,
   rows:(q,a)=>{const {A,B,m}=facts(q);return [joined(q,m,text(A)+' + '+text(B)),bar(a,'mine')]},
   ask:q=>{const {A,B,m}=facts(q);return `You put ${A.n} pieces of 1/${m} together with ${B.n} more. Did the pieces get smaller?`},
   work:q=>{const {A,B}=facts(q);return `Put ${A.n} bottle tops with ${B.n} bottle tops. They are still bottle tops, ${A.n+B.n} of them. Then say the sum the same way, piece by piece.`}}},
 compare:{
  whole:{voice:(q,a)=>`${a.n} and ${a.d} are the biggest numbers, so ${text(a)} is the biggest.`,
   show:(q,a,r)=>`${text(a)} has the bigger numbers, but ${text(r)} reaches further.`,
   ask:(q,a,r)=>`One loaf is cut for ${r.d} people and another for ${a.d}. Who gets the bigger piece?`,
   work:(q,a,r)=>`Draw two bars of the same length. Cut one into ${r.d} parts and the other into ${a.d}. Compare one part of each. Then colour ${text(r)} and ${text(a)}.`},
  small:{voice:(q,a)=>`A small bottom number means big pieces, so ${text(a)} is the biggest.`,
   show:(q,a,r)=>`${text(a)} has big pieces, but only ${a.n}. The ${r.n} smaller pieces in ${text(r)} reach further.`,
   ask:(q,a)=>`Yes, the pieces in ${text(a)} are big. How many of them do you have?`,
   work:(q,a,r)=>`On squared paper, draw two bars, ${squares(a,r)}. Colour ${text(a)} of one and ${text(r)} of the other. Count the pieces, then compare the lengths.`},
  gap:{voice:(q,a,r)=>`${text(a)} is only ${a.d-a.n} away from full. ${text(r)} is ${r.d-r.n} away.`,
   show:(q,a)=>`The red part is what is missing. ${text(a)} is missing fewer pieces, but they are bigger pieces.`,
   rows:(q,a,r)=>[[r,'one'],[a,'mine']].map(([f,c])=>{const b=bar(f,c);b.bits.push([value(f),1,'gone']);return b}),
   ask:(q,a,r)=>`${text(a)} is missing ${a.d-a.n} and ${text(r)} is missing ${r.d-r.n}. Are the missing pieces the same size?`,
   work:(q,a,r)=>`Draw two bars, ${squares(a,r)}. This time colour only the missing parts: ${a.d-a.n}/${a.d} of one and ${r.d-r.n}/${r.d} of the other. Which gap is wider?`},
  least:{voice:(q,a)=>`${text(a)} is the smallest, so I chose ${text(a)}.`,
   show:()=>'They picked the shortest one. They may know how to compare, and have read the question the wrong way round.',
   ask:()=>'Read the question to me again. What is it asking for?',
   work:q=>`Write the five fractions on slips of paper: ${(q.options||[]).map(o=>o.show).join(', ')}. Ask for them in order, smallest first. If the order is right, they can compare. Let them move on.`}},
 decimals:{
  whole:{voice:(q,a)=>`${spoken(a)} is the biggest number after the point, so ${a} is the biggest.`,
   show:(q,a,r)=>`${a} looks big because it has more digits, but ${r} reaches much further.`,
   ask:(q,a,r)=>`How many tenths are in ${a}? How many tenths are in ${r}?`,
   work:(q,a,r)=>`Draw columns for tenths, hundredths, thousandths and smaller. Write ${a} and ${r} in them, one digit in each box. Compare the tenths first, and stop there if they differ.`},
  long:{voice:(q,a,r)=>`${spoken(a)} is more than ${spoken(r)}, so ${a} is the biggest. A zero in front would make it small.`,
   show:(q,a,r)=>`${r} reaches further. All the extra digits in ${a} together are less than one tenth.`,
   ask:(q,a,r)=>`${a} has ${a[2]} tenths and ${r} has ${r[2]}. Can the digits after the ${a[2]} be worth a whole tenth?`,
   work:(q,a,r)=>`Draw a line 10 squares long, from 0 to 1. Each square is one tenth. Which square is ${a} in? Which square is ${r} in?`},
  short:{voice:(q,a)=>`Tenths are bigger than hundredths, so the shortest number wins. ${a} is the biggest.`,
   show:(q,a,r)=>`${r} has more digits and still reaches further than ${a}.`,
   ask:(q,a,r)=>`${a} is ${a[2]} tenths. How many tenths are in ${r}? Is anything left over?`,
   work:(q,a,r)=>`Write zeros after ${a} until it has as many digits as ${r}: ${a.padEnd(r.length,'0')}. Now both count the same pieces. Which is more, ${spoken(a.padEnd(r.length,'0'))} or ${spoken(r)}?`},
  flip:{voice:(q,a)=>`Small digits mean big pieces, like a third and a quarter. So ${a} is the biggest.`,
   show:(q,a,r)=>`${a} is close to 0. ${r} is close to 1.`,
   ask:(q,a,r)=>`Would you rather have ${a} of a loaf or ${r} of it?`,
   work:(q,a,r)=>`Draw a line from 0 to 1 and mark 0.1, 0.2 and so on to 0.9. Put ${a} and ${r} on it. Walk from 0 with a finger. Which one do you reach first?`},
  money:{voice:(q,a,r)=>`${r} and ${a} both have ${spoken(a)} after the point, so the rest does not matter.`,
   show:(q,a,r)=>`${r} is a little further along. This is a small piece of the line, made bigger.`,
   ask:(q,a)=>`Write a zero after ${a}, so both numbers have three digits. Which is more thousandths?`,
   work:(q,a,r)=>`Draw a line 10 squares long, from ${a} to ${(+a+.01).toFixed(2)}. Each square is one thousandth. Mark ${r}.`}}
}
const given=(way,q)=>q.topic==='add'?way.run(q):q.parts[way.run(q)]
// The question from this quiz where the picture shows this mistake best.
function clearest(way,questions){
 const l=lessons[questions[0].topic][way.id],score=q=>{const a=given(way,q);if(l.clear)return l.clear(q,a);const r=given(right(q),q);return value(r)-value(a)-(q.topic==='compare'&&lcm(a.d,r.d)>40?1:0)}
 return questions.reduce((m,q)=>score(q)>score(m)?q:m)
}
function lesson(way,questions,next){
 const q=clearest(way,questions),l=lessons[q.topic][way.id],a=given(way,q),r=given(right(q),q),picture=q.topic==='decimals'?line(a,r):{rows:l.rows?l.rows(q,a,r):[bar(r,'one'),bar(a,'mine')]}
 return {q,answer:text(a),right:text(r),voice:l.voice(q,a,r),show:l.show(q,a,r),ask:l.ask(q,a,r),work:l.work(q,a,r),picture,
  then:next.map(n=>({label:n.topic==='add'?n.parts.map(text).join(' + '):n.options.map(o=>o.show).join(', '),good:answer(right(n),n).show,old:answer(way,n).show})).filter(x=>x.good!==x.old).slice(0,2)}
}
// What this learner would say about one question.
const voice=(way,q)=>lessons[q.topic][way.id]?.voice(q,given(way,q),given(right(q),q))||'I made the pieces the same size first.'
const api={lesson,clearest,voice}
if(typeof module==='object')module.exports=api;else root.Teach=api
})(typeof self==='object'?self:globalThis)
