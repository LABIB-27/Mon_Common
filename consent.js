const scopeList=['Mood','Sleep','Symptoms','Screening results','Pattern insights','Community posts','Journal entries']
const grants=()=>readJSON('mc-grants',[])
const accessHistory=()=>readJSON('mc-access',[]).filter(x=>x.owner===uid())
const myGrants=()=>grants().filter(x=>x.owner===uid())
const incoming=()=>grants().filter(x=>x.recipient===(member()?.id||'demo-clinician'))
let previewRecord=null, careSearch='',careSort='newest', careOnlySignals=false
function consentPage(){
  const active=myGrants()
  return card('<h2>Prepare a care report</h2><p class="desc">Choose dates and fields. Preview the report before downloading it or granting access.</p><form id="report-fields" onsubmit="event.preventDefault();previewConsent()"><div class="time-grid">'+field('From','<input name="from" type="date" required value="'+past(13)+'" max="'+currentDay()+'">')+field('Through','<input name="to" type="date" required value="'+currentDay()+'" max="'+currentDay()+'">')+'</div>'+field('Clinician email or demo code','<input name="clinician" placeholder="DEMO-CARE or registered local clinician email" value="DEMO-CARE">')+
    scopeList.map(s=>'<label class="checked"><input type="checkbox" name="scope" value="'+s+'" '+((active[0]?.scopes||['Mood','Sleep']).includes(s)?'checked':'')+'>'+s+'</label>').join('')+'<p class="desc">Community posts and private journal entries are shared only when selected.</p><p id="report-error" role="status"></p><button class="primary">Preview report</button></form>')+
    card('<h2>Active access</h2>'+(active.map(g=>'<div class="entry"><strong>'+esc(g.label)+'</strong><p>'+esc(g.scopes.join(' · '))+'</p>'+btn('Revoke access',"revokeConsent('"+g.id+"')",'subbtn')+'</div>').join('')||'<p class="desc">No active links.</p>'))+
    card('<h2>Access history</h2>'+(accessHistory().map(x=>'<p class="entry">'+esc(x.label+' · '+x.action+' · '+new Date(x.at).toLocaleString())+'</p>').join('')||'<p class="desc">Clinician views and print requests appear here.</p>'))
}
function buildSummary(scopes,from,to){
  const within=d=>d>=from&&d<=to
  const data=insightRows().filter(x=>within(x.day)), sections=[]
  for(const s of scopes){
    let rows=[]
    if(s==='Mood')rows=data.map(x=>x.day+' · '+rawMood(x)+'/10')
    if(s==='Sleep')rows=sleepEntries().filter(x=>within(x.day)).map(x=>x.day+' · '+duration(x.hours)+' · '+(x.quality||''))
    if(s==='Symptoms')rows=[...state.bodyLogs.filter(x=>within(x.day)).map(x=>[x.day,comfortLabels()[x.comfort],energyLabels()[x.energy],x.appetite,x.anxiety,x.note].filter(Boolean).join(' · ')),...state.logs.filter(x=>within(x.day)&&x.symptoms?.length).map(x=>x.day+' · '+x.symptoms.join(', '))].sort()
    if(s==='Screening results')rows=state.screens.filter(x=>within(x.date)).map(x=>x.date+' · '+x.kind+' · '+x.score+' (demo)')
    if(s==='Journal entries')rows=state.journal.filter(x=>within(x.date)).map(x=>x.date+' · '+x.title+' · '+x.body)
    if(s==='Community posts')rows=state.posts.filter(x=>within(dateKey(new Date(x.id)))).map(x=>x.topic+' · '+x.body)
    if(s==='Pattern insights'){const p=learnPattern(data),t=trendSignal(data);rows=[p?'Mood averaged '+p.means[1].toFixed(1)+'/10 with '+p.high+', compared with '+p.means[0].toFixed(1)+'/10 with '+p.low+'.':'Insufficient evidence for a pattern within these dates.'];if(t?.down)rows.push('Declining recent mood trend.')}
    sections.push({title:s,displayTitle:bn()?(banglaLabels[s]||s):s,rows})
  }
  return sections
}
function reportHTML(g){return '<article class="printable"><p class="eyebrow">Mon Common</p><h2>'+esc(g.name)+'</h2><p>'+esc(g.from+' — '+g.to)+'</p>'+(g.highlights?.length?'<ul>'+g.highlights.map(h=>'<li>'+esc(h)+'</li>').join('')+'</ul>':'')+g.sections.map(s=>'<div class="entry"><strong>'+esc(s.displayTitle||s.title)+'</strong><p>'+esc(s.rows.join('\n')||(g.lang==='বাংলা'?'এই সময়ে কোনও তথ্য নেই।':'No entries in this range.'))+'</p></div>').join('')+'</article>'}
function previewConsent(){
  const f=new FormData(el('report-fields')),scopes=f.getAll('scope'),from=f.get('from'),to=f.get('to')
  if(!scopes.length||from>to){el('report-error').textContent='Choose at least one field and a valid date range.';return}
  const address=f.get('clinician').trim().toLowerCase(),u=directory().find(x=>x.email===address&&x.role==='Clinician')
  const recipient=address==='demo-care'?'demo-clinician':u?.id
  const scoped=insightRows().filter(x=>x.day>=from&&x.day<=to),nights=sleepEntries().filter(x=>x.day>=from&&x.day<=to),signal=scopes.includes('Pattern insights')?trendSignal(scoped):null
  const highlights=[]
  if(scopes.includes('Mood')&&scoped.length)highlights.push(tr('Mean mood','গড় মুড')+' · '+average(scoped.map(x=>x.score)).toFixed(1)+'/10 · '+scoped.length+' '+tr('check-ins','চেক-ইন'))
  if(scopes.includes('Sleep')&&nights.length)highlights.push(tr('Mean sleep','গড় ঘুম')+' · '+duration(average(nights.map(x=>x.hours))))
  if(scopes.includes('Screening results'))for(const k of Object.keys(screens)){const x=state.screens.filter(x=>x.kind===k&&x.date>=from&&x.date<=to).sort((a,b)=>b.date.localeCompare(a.date))[0];if(x)highlights.push(k+' · '+x.score+' · '+x.date)}
  if(signal)highlights.push(signal.down?tr('Declining mood signal','মুড কমার প্রবণতা'):tr('No sustained decline detected','ধারাবাহিক অবনতি দেখা যায়নি'))
  previewRecord={lang:state.lang,highlights,flag:!!signal?.down,id:crypto.randomUUID(),owner:uid(),name:state.name,from,to,scopes,sections:buildSummary(scopes,from,to),recipient,label:recipient==='demo-clinician'?'Demo clinician':address,at:Date.now()}
  dialog('Report preview',reportHTML(previewRecord)+'<div class="actions">'+btn('Print / save PDF','window.print()','subbtn')+(recipient?btn('Approve sharing','grantConsent()','primary'):'<small>Enter a linked local clinician email or DEMO-CARE to share.</small>')+'</div>')
}
function grantConsent(){const g=previewRecord;if(!g?.recipient)return;writeJSON('mc-grants',[g,...grants().filter(x=>x.owner!==uid()||x.recipient!==g.recipient)]);previewRecord=null;finish('Approved summary shared')}
function revokeConsent(id){writeJSON('mc-grants',grants().filter(x=>!(x.id===id&&x.owner===uid())));finish('Clinician access revoked')}
function clinicianPage(){
  const rows=incoming().filter(x=>x.name.toLowerCase().includes(careSearch.toLowerCase())&&(!careOnlySignals||x.flag)).sort((a,b)=>careSort==='name'?a.name.localeCompare(b.name):b.at-a.at)
  return card('<h2>Linked patients</h2>'+field('Filter patients','<input id="care-search" value="'+esc(careSearch)+'" onchange="careSearch=this.value;render()">')+field('Sort by','<select onchange="careSort=this.value;render()"><option value="newest">Recently shared</option><option value="name" '+(careSort==='name'?'selected':'')+'>Patient name</option></select>')+'<label class="checked"><input type="checkbox" '+(careOnlySignals?'checked':'')+' onchange="careOnlySignals=this.checked;render()">Show flagged summaries only</label>'+(rows.map(g=>quick('user-round',esc(g.name),esc((g.highlights?.length?g.highlights:g.scopes).join(' · ')),"openGrant('"+g.id+"')")).join('')||'<p>No matching approved summaries.</p>'))
}
function auditGrant(g,action){writeJSON('mc-access',[{owner:g.owner,recipient:g.recipient,label:g.label,at:Date.now(),action},...readJSON('mc-access',[])])}
function openGrant(id){const g=incoming().find(x=>x.id===id);if(!g)return go('care');auditGrant(g,'Viewed approved summary');dialog('Pre-session summary',briefReport(g)+btn('Print / save PDF',"printGrant('"+id+"')",'primary'))}
function printGrant(id){const g=incoming().find(x=>x.id===id);if(!g)return go('care');auditGrant(g,'Requested PDF / print');window.print()}
window.addEventListener('storage',e=>{if(e.key==='mc-grants'&&role==='Clinician'){el('modal').close();el('modal').replaceChildren();render()}})


function briefReport(g){
  return '<article class="printable"><p class="eyebrow">Mon Common</p><h2>'+esc(g.name)+'</h2><p>'+esc(g.from+' — '+g.to)+'</p>'+(g.highlights||[]).map(h=>'<p>'+esc(h)+'</p>').join('')+g.sections.map(s=>{
    const limit=1
    const lines=s.rows.slice(0,limit).map(v=>v.length>130?v.slice(0,127)+'…':v)
    return '<div class="entry"><strong>'+esc(s.displayTitle||s.title)+'</strong><p>'+esc(lines.join('\n')||(g.lang==='বাংলা'?'এই সময়ে কোনও তথ্য নেই।':'No entries in range'))+'</p></div>'
  }).join('')+'</article><details class="full-approved"><summary>All approved entries</summary>'+reportHTML(g)+'</details>'
}
