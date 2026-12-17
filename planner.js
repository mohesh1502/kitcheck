// A tiny word-level TF-IDF nearest-example classifier. The scores are cosine similarities.
const inventory=[
 ['PAPER','Paper sheets',50,'paper|paper sheet|paper sheets|sheets of paper|drawing paper|printer paper'],
 ['CUT','Scissors',5,'scissors|snips|cutting shears|regular scissors'],
 ['LEFT','Left-handed scissors',8,'lefty snips|left handed scissors|lefty scissors|left handed shears'],
 ['GLUE','Glue sticks',9,'glue sticks|glue stick|paste stick|glue'],
 ['PEN','Markers',16,'markers|marker|felt pens|felt tips|marker pens'],
 ['TAPE','Tape rolls',3,'tape rolls|rolls of tape|tape|masking tape'],
 ['RULER','Rulers',8,'ruler|rulers|measuring sticks']
]
const examples=inventory.flatMap(([id,,,phrases])=>phrases.split('|').map(t=>[id,t.split(' ')]))
const idf=Object.create(null)
for(const [,words] of examples)for(const word of new Set(words))idf[word]=(idf[word]||0)+1
function vec(words){
 const weights=new Map()
 for(const w of words)weights.set(w,(weights.get(w)||0)+1+Math.log((1+examples.length)/(1+(idf[w]||0))))
 const length=Math.hypot(...weights.values())||1
 return new Map([...weights].map(([w,x])=>[w,x/length]))
}
const training=examples.map(([id,words])=>[id,vec(words)])
function match(item){
 const query=vec(item.toLowerCase().replaceAll('-',' ').split(/\s+/))
 const scores=new Map()
 for(const [id,v] of training){
   const sim=[...v].reduce((n,[w,x])=>n+x*(query.get(w)||0),0)
   scores.set(id,Math.max(scores.get(id)||0,sim))
 }
 const [[id,score],[,second]]=[...scores].sort((a,b)=>b[1]-a[1])
 return {id,score,clear:score>.74&&score-second>.12}
}
function plan(count,text){
 if(!Number.isInteger(count)||count<1||count>1000)throw Error('Choose 1–1000 students.')
 const totals=new Map(),issues=[],trace=[]
 const lines=text.trim().replace(/\.$/,'').split(/\s*(?:\n|;|,|\band\b)\s*/i).filter(Boolean)
 if(!lines.length||lines.length>50)throw Error('Enter between 1 and 50 material requests.')
 lines.forEach((raw,i)=>{
   const parsed=raw.match(/^(\d{1,4})\s+([a-z -]+?)(?:\s+(?:per|for each|for every)\s+(\d{1,4}\s+)?students?)?$/i)
   if(!parsed||+parsed[1]<1||parsed[3]&&+parsed[3]<1){issues.push([i+1,raw,'Specify a positive quantity and a material.']);return}
   const [,amount,noun,group]=parsed
   const {id,score,clear}=match(noun.trim())
   if(!clear){issues.push([i+1,raw,'Choose a specific catalog item.']);return}
   const share=/(?:per|for each|for every)\s+(?:\d+\s+)?students?$/i.test(raw)?Number(group||1):null
   const batches=share?Math.ceil(count/share):1
   const needed=batches*Number(amount)
   totals.set(id,(totals.get(id)||0)+needed)
   trace.push({request:i+1,raw,id,score:Math.round(score*100),amount:Number(amount),groupSize:share,batches,needed})
 })
 const rows=inventory.filter(([id])=>totals.has(id)).map(([id,name,stock])=>({id,name,stock,needed:totals.get(id),short:Math.max(0,totals.get(id)-stock)}))
 const canExport=!issues.length&&!!rows.length
 // Search for the largest feasible cohort, keeping fixed requests and all ratios intact.
 function fits(n){
   return rows.every(r=>trace.filter(t=>t.id===r.id).reduce((s,t)=>
     s+t.amount*(t.groupSize?Math.ceil(n/t.groupSize):1),0)<=r.stock)
 }
 let maxStudents=null
 if(canExport){
   let low=0,high=count
   while(low<high){
     const mid=Math.ceil((low+high)/2)
     if(fits(mid))low=mid
     else high=mid-1
   }
   maxStudents=low
 }
 return {students:count,issues,trace,rows,canExport,maxStudents}
}
if(typeof module!=='undefined')module.exports={plan,match}
