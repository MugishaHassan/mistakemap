'use strict'
const MOST=30
const samples={
 compare:'4/7 or 4/5\n3/8 or 7/8\n3/7 or 5/8\n1/4 or 5/6',
 add:'1/2 + 1/4\n1/3 + 1/6\n3/10 + 5/10\n1/5 + 2/5\n1/2 + 3/8',
 decimals:'0.5 or 0.3\n0.75 or 0.5\n0.42 or 0.35\n0.8 or 0.62'
}
const names=l=>{const q=l.map(w=>`<b>“${w.name}”</b>`);return q.length<2?q.join(''):q.slice(0,-1).join(', ')+' and '+q.at(-1)}
const written=q=>q.parts.map(textOf).join(q.topic==='add'?' + ':', ')
// Ways this quiz cannot tell apart, joined into groups.
function alike(twins){const sets=[];for(const [a,b] of twins){const s=sets.find(x=>x.has(a)||x.has(b));if(s){s.add(a);s.add(b)}else sets.push(new Set([a,b]))}return sets.map(s=>[...s])}
function check(){
 const typed=el('own').value.split('\n').filter(l=>l.trim()),lines=typed.slice(0,MOST).map(Quiz.parse).filter(Boolean),bad=lines.filter(l=>l.error),good=lines.filter(l=>!l.error)
 const topic=good[0]?.topic,used=good.filter(q=>q.topic===topic),others=good.length-used.length
 el('wrong').innerHTML=bad.map(b=>`<p class="oops">“${esc(b.line)}”: ${b.error}.</p>`).join('')+(others?`<p class="oops">${others} ${others===1?'question is':'questions are'} of another kind. Check one kind at a time.</p>`:'')+(typed.length>MOST?`<p class="oops">Only the first ${MOST} questions were read.</p>`:'')
 if(!used.length){el('found').innerHTML='<h2>Type a question to start</h2><p>Or press one of the examples above.</p>';return}
 const r=Quiz.look(used),n=used.length,right=TOPICS[topic].ways[0],full=r.rows.slice(1).filter(x=>x.marks===n).map(x=>x.way),maybe=r.hidden.filter(w=>!full.includes(w)),same=alike(r.twins.filter(([a])=>a!==right)),more=Quiz.fix(used),one=full.length===1
 el('found').innerHTML=`<h2>${full.length?`${one?'One wrong idea gets':full.length+' wrong ideas get'} full marks on this quiz`:same.length||maybe.length?'This quiz shows who is wrong, but not always why':r.close.length?'This quiz can tell these mistakes apart, if nobody slips':'This quiz gives each of these mistakes away, even after one slip'}</h2>
${full.length?`<p>${names(full)} ${one?'scores':'each score'} ${n} out of ${n}. You would move ${one?'that learner':'those learners'} on.</p>`:''}
${maybe.length?`<p>${names(maybe)} ${maybe.length>1?'give':'gives'} no answer to some of these questions. A lucky guess could look right.</p>`:''}
${same.map(g=>`<p>${names(g)} give the same answer every time, so you cannot tell them apart.</p>`).join('')}
${r.close.length?`<p>${r.close.length===1?'One pair of ideas differs':`${r.close.length} pairs of ideas differ`} on only one or two answers, such as ${names(r.close[0])}. One careless answer can hide which is which.</p>`:''}
${r.twins.length||r.close.length?'':'<p>Any two of these ways differ on at least three answers. Look at the wrong answers, not only the mark.</p>'}
${more?`<div class="add"><p><b>Add this question:</b></p><div class="ask">${topic==='add'?math(written(more)):more.parts.map(p=>math(textOf(p))).join('<small>or</small>')}</div><button class="main" id="addit">Add it to the quiz</button></div>`:''}
${map(used,{caption:'Colour means only one way of thinking gives this answer. Grey means several do.'})}
<p class="soft">MistakeMap only knows the mistakes in this table. Children make others too.</p>`
 const b=el('addit');if(b)b.onclick=()=>{el('own').value=el('own').value.replace(/\s*$/,'')+'\n'+written(more);check();(el('addit')||el('found')).focus({preventScroll:true})}
}
el('own').value=samples[/^#(add|decimals)$/.test(location.hash)?location.hash.slice(1):'compare']
el('own').oninput=check
document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{el('own').value=samples[b.dataset.s];check()})
check()
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{})
