'use strict'
// Fractions, bars drawn to scale, and the map itself.
const {topics:TOPICS,answer:answerOf,lcm:LCM,text:textOf,value:valueOf}=Ways
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
// "1/2 + 1/4" with real fraction bars. Everything else stays plain text.
const math=s=>esc(s).replace(/(\d+)\/(\d+)/g,(m,a,b)=>`<span class="fr" role="img" aria-label="${a} over ${b}"><i>${a}</i><i>${b}</i></span>`)
const el=(id)=>document.getElementById(id)
const colour=(topic,id)=>'w'+TOPICS[topic].ways.findIndex(w=>w.id===id)

// Bars of one shared length. Rows are {label, reach, bits:[[from,to,class]], cuts}.
function bars(rows,{from=0,to=1,ends=[from,to]}={}){
 const L=118,W=640,H=44,gap=22,x=v=>L+(v-from)/(to-from)*(W-L-14),h=rows.length*(H+gap)+18
 const lines=[...new Set(rows.flatMap(r=>r.bits.map(b=>b[1])).filter(v=>v<to).map(v=>+v.toFixed(6)))]
 const row=(r,i)=>{const y=i*(H+gap)+4
  return `<g><foreignObject x="0" y="${y}" width="${L-12}" height="${H}"><div class="barlabel">${math(r.label)}</div></foreignObject>
<rect x="${x(from)}" y="${y}" width="${x(to)-x(from)}" height="${H}" class="whole"/>
${r.bits.map(([a,b,c])=>`<rect x="${x(a)}" y="${y}" width="${Math.max(0,x(b)-x(a))}" height="${H}" class="${c}"/>`).join('')}
${(r.cuts||[]).map(c=>`<line x1="${x(c)}" x2="${x(c)}" y1="${y}" y2="${y+H}" class="cut"/>`).join('')}</g>`}
 return `<svg class="bars" viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(rows.map(r=>r.label+' reaches '+Math.round((r.reach-from)/(to-from)*100)+' hundredths of the bar').join('. '))}">
${rows.map(row).join('')}
${lines.map(v=>`<line x1="${x(v)}" x2="${x(v)}" y1="0" y2="${h-18}" class="guide"/>`).join('')}
<text x="${x(from)}" y="${h-2}">${ends[0]}</text><text x="${x(to)}" y="${h-2}" text-anchor="end">${ends[1]}</text></svg>`
}
// A lesson's picture, with the learner's own part in the colour of the group.
const picture=(lesson,cls)=>bars(lesson.picture.rows.map(r=>({...r,bits:r.bits.map(([a,b,c])=>[a,b,c==='mine'?cls:c])})),lesson.picture.scale)

// The map: one row for each way of thinking, one column for each question. Colour means this answer gives the mistake away.
function map(questions,{caption=''}={}){
 const {rows}=Quiz.look(questions),topic=questions[0].topic
 return `<p class="mapnote">${caption}</p><div class="mapwrap" role="region" aria-label="Map of answers" tabindex="0"><table class="map"><thead><tr><th scope="col">Way of thinking</th>${questions.map(q=>`<th scope="col">${math(q.label||Quiz.label(q))}</th>`).join('')}<th scope="col">Mark</th></tr></thead><tbody>
${rows.map((r,i)=>{const full=i&&r.marks===questions.length
  return `<tr class="${colour(topic,r.way.id)}"><th scope="row"><span>${r.way.name}</span></th>${r.cells.map((c,k)=>{const ok=c&&c.key===rows[0].cells[k].key
   return `<td class="${r.tells[k]?'tells':'hides'}">${c?math(c.show):'<small>not sure</small>'}${ok?'<b class="tick" title="Marked right">✓</b>':''}</td>`}).join('')}<td class="mark${full?' fooled':''}">${r.marks}<small> of ${questions.length}</small></td></tr>`}).join('')}
</tbody></table></div>`
}
