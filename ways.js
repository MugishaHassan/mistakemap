'use strict'
// Every way of thinking is a small function. Give it a question and it gives the answer that learner would write.
;(root=>{
const gcd=(a,b)=>b?gcd(b,a%b):a,lcm=(a,b)=>a*b/gcd(a,b)
const F=(n,d)=>({n,d}),low=f=>{const g=gcd(f.n,f.d);return F(f.n/g,f.d/g)}
const text=x=>typeof x==='string'?x:x.n+'/'+x.d
const value=x=>typeof x==='string'?+x:x.n/x.d

// Picks the biggest by some idea of "bigger". beats(a,b) says a feels bigger than b.
const pick=(beats,tie)=>q=>{
 const win=q.parts.findIndex((a,i)=>q.parts.every((b,j)=>i===j||beats(a,b)))
 if(win>=0)return win
 return tie==='same'&&q.parts.length===2&&!beats(q.parts[1],q.parts[0])&&!beats(q.parts[0],q.parts[1])?'same':null
}
const digits=s=>{const [w,f='']=s.split('.');return {w:+w,f,n:+(f||0),zeros:/^0*/.exec(f)[0].length}}
const after=rule=>(a,b)=>{const x=digits(a),y=digits(b);return x.w!==y.w?x.w>y.w:rule(x,y)}
const sum=q=>{const [a,b]=q.parts;return {a,b,top:a.n+b.n,m:lcm(a.d,b.d)}}

const topics={
 add:{name:'Adding fractions',ask:'Work out',ways:[
  {id:'right',name:'Adds correctly',run:q=>{const {a,b,m}=sum(q);return low(F(a.n*m/a.d+b.n*m/b.d,m))}},
  {id:'across',name:'Adds the tops and adds the bottoms',run:q=>{const {a,b,top}=sum(q);return F(top,a.d+b.d)}},
  {id:'keep',name:'Adds the tops, keeps the bigger bottom',run:q=>{const {a,b,top}=sum(q);return F(top,Math.max(a.d,b.d))}},
  {id:'tops',name:'Matches the bottoms, forgets the tops',run:q=>{const {top,m}=sum(q);return F(top,m)}},
  {id:'double',name:'Matches the bottoms, then adds them too',run:q=>{const {a,b,m}=sum(q);return F(a.n*m/a.d+b.n*m/b.d,2*m)}}]},
 compare:{name:'Comparing fractions',ask:'Which is the biggest?',ways:[
  {id:'right',name:'Compares correctly',run:pick((a,b)=>a.n*b.d>b.n*a.d,'same')},
  {id:'whole',name:'Bigger numbers, bigger fraction',run:pick((a,b)=>a.n>=b.n&&a.d>=b.d&&(a.n>b.n||a.d>b.d))},
  {id:'small',name:'Smallest bottom number wins',run:pick((a,b)=>a.d<b.d)},
  {id:'gap',name:'Smallest gap wins',run:pick((a,b)=>a.d-a.n<b.d-b.n,'same')},
  {id:'least',name:'Picks the smallest one',run:pick((a,b)=>a.n*b.d<b.n*a.d,'same')}]},
 decimals:{name:'Comparing decimals',ask:'Which is the biggest?',ways:[
  {id:'right',name:'Compares correctly',run:pick((a,b)=>+a>+b,'same')},
  {id:'whole',name:'Reads the decimal part as a whole number',code:'L1',run:pick(after((x,y)=>x.n>y.n),'same')},
  {id:'long',name:'Longer is bigger, unless a zero comes first',code:'L2',run:pick(after((x,y)=>x.zeros!==y.zeros?x.zeros<y.zeros:x.n>y.n))},
  {id:'short',name:'Shorter is bigger',code:'S1',run:pick(after((x,y)=>x.f.length!==y.f.length?x.f.length<y.f.length:x.n>y.n))},
  {id:'flip',name:'Smaller digits are bigger',code:'S3',run:pick(after((x,y)=>x.n<y.n))},
  {id:'money',name:'Stops after two decimal places',code:'A2',run:pick(after((x,y)=>{const c=s=>+(s+'00').slice(0,2);return c(x.f)!==c(y.f)?c(x.f)>c(y.f):x.f.length<y.f.length}))}]}
}
// One answer as {key, show}. The key ignores how a fraction is written, so 4/5 and 8/10 count as the same answer.
function answer(way,q){
 const r=way.run(q);if(r===null)return null
 if(q.topic==='add')return {key:text(low(r)),show:text(r)}
 return r==='same'?{key:'same',show:'the same'}:{key:text(q.parts[r]),show:text(q.parts[r])}
}
const api={topics,answer,F,low,lcm,gcd,text,value}
if(typeof module==='object')module.exports=api;else root.Ways=api
})(typeof self==='object'?self:globalThis)
