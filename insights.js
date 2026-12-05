let sampleInsights=false
function average(xs){return xs.reduce((s,x)=>s+x,0)/xs.length}
function insightRows(sample=false){
  if(sample)return Array.from({length:18},(_,i)=>{
    const h=[6,8,7.5,5.5,8,6.5,7][i%7]
    return {day:past(17-i),score:Math.min(10,Math.round(h+(h>=7?1:-1)+(i%3-1)*.5)),sleep:h,energy:['Steady','High','Low'][i%3],tags:i%4?'Study':'Work'}
  })
  const sleep=new Map(sleepEntries().map(x=>[x.day,x.hours]))
  const body=new Map(state.bodyLogs.map(x=>[x.day,['Low','Steady','High'][x.energy]]))
  return state.logs.map(x=>({...x,score:rawMood(x),sleep:sleep.get(x.day),energy:body.get(x.day)||x.energy})).sort((a,b)=>a.day.localeCompare(b.day))
}
// Fit a single-split regression tree. Compare leave-one-out absolute error
// against a mean-only predictor. The split with the largest improvement wins.
function learnPattern(rows){
  if(rows.length<14)return null
  const candidates=[]
  for(const h of [5,6,7,8]) candidates.push({feature:'Sleep',high:'at least '+h+' hours of sleep',low:'less than '+h+' hours of sleep',value:x=>x.sleep==null?null:x.sleep>=h})
  candidates.push({feature:'Energy',high:'steady or high energy',low:'low energy',value:x=>!['Steady','Low','High'].includes(x.energy)?null:x.energy!=='Low'})
  const tags=x=>(x.tags||'').toLowerCase().split(',').map(t=>t.trim()).filter(Boolean)
  for(const tag of new Set(rows.flatMap(tags)))candidates.push({feature:'Context',high:'the “'+tag+'” tag',low:'other recorded tags',value:x=>tags(x).length?tags(x).includes(tag):null})
  let best=null
  for(const c of candidates){
    const filtered=rows.filter(x=>c.value(x)!=null), groups=[filtered.filter(x=>!c.value(x)),filtered.filter(x=>c.value(x))]
    if(groups.some(g=>g.length<4))continue
    const mean=average(filtered.map(x=>x.score)),means=groups.map(g=>average(g.map(x=>x.score)))
    let gain=0
    groups.forEach((g,i)=>g.forEach(x=>{
      const baseline=(mean*filtered.length-x.score)/(filtered.length-1),prediction=(means[i]*g.length-x.score)/(g.length-1)
      gain+=Math.abs(x.score-baseline)-Math.abs(x.score-prediction)
    }))
    gain/=filtered.length
    if(gain>.15&&(!best||gain>best.gain))best={...c,gain,means,sizes:groups.map(g=>g.length),count:filtered.length}
  }
  return best
}
function trendSignal(rows){
  const a=rows.filter(x=>x.day>=past(13)&&x.day<=past(7)),b=rows.filter(x=>x.day>=past(6)&&x.day<=currentDay())
  if(a.length<7||b.length<7)return null
  const drop=average(a.map(x=>x.score))-average(b.map(x=>x.score)),low=b.filter(x=>x.score<=3).length
  const sleepDelta=a.filter(x=>x.sleep!=null),recent=b.filter(x=>x.sleep!=null)
  const lessSleep=sleepDelta.length>=4&&recent.length>=4&&average(sleepDelta.map(x=>x.sleep))-average(recent.map(x=>x.sleep))>=1
  const rising=['PHQ-9','GAD-7'].some(k=>{
    const entries=state.screens.filter(x=>x.kind===k&&x.date>=past(13)).sort((a,b)=>a.date.localeCompare(b.date))
    return entries.length>1&&entries.at(-1).date!==entries[0].date&&entries.at(-1).score-entries[0].score>=4
  })
  const clamp=n=>Math.max(-1,Math.min(1,n))
  const sleepChange=sleepDelta.length>=4&&recent.length>=4?average(sleepDelta.map(x=>x.sleep))-average(recent.map(x=>x.sleep)):0
  const signal=trendModel().estimate([1,clamp(drop/4),low/7,clamp(sleepChange/3),rising?1:0])
  return {down:drop>=1.5&&signal>=.5,highest:signal>=.85&&drop>=2&&low>=5,drop,lessSleep}
}
function checkTrendAlert(){const signal=trendSignal(insightRows());if(signal?.highest&&state.supportShown!==currentDay()){state.supportShown=currentDay();save();safety()}}
function insightTeaser(){
  const rows=insightRows(),pattern=learnPattern(rows)
  const title=pattern?'A pattern in your '+pattern.feature.toLowerCase():'Your personal patterns'
  const body=pattern?'Explore how your check-ins differ across '+pattern.count+' recorded days.':rows.length<14?'See how sleep, energy and context relate to your mood after 14 daily check-ins.':'No consistent link found yet across your check-ins.'
  return '<section class="panel suggestion">'+eyebrow('sparkles','AI insights')+'<h2>'+title+'</h2><p class="intro">'+body+'</p>'+btn('Explore insights'+ic('chevron-right'),"go('analytics')",'text-action')+'</section>'
}
function feedback(key,value){state.insightRatings[key]=value;save();render()}
function analytics(){
  const r=insightRows(sampleInsights),p=learnPattern(r),signal=sampleInsights?null:trendSignal(r)
  const key=sampleInsights?'example':p?encodeURIComponent(p.feature+':'+p.high).replaceAll("'",'%27'):''
  const toggle='<div class="segment">'+['My data','Example data'].map((s,i)=>btn(s,'sampleInsights='+!!i+';render()',sampleInsights===!!i?'chosen':'')).join('')+'</div>'
  const pattern=p?'<h3>'+esc(p.feature)+' and mood</h3><p class="intro">Average mood on days with '+esc(p.high)+' compared with days with '+esc(p.low)+'.</p><div class="stats">'+stat(esc(p.high)+' · '+p.sizes[1]+' days',p.means[1].toFixed(1)+' / 10')+stat(esc(p.low)+' · '+p.sizes[0]+' days',p.means[0].toFixed(1)+' / 10')+'</div><small>Learned from '+p.count+' paired check-ins. This association does not establish a cause.</small><div class="line">'+['Useful','Inaccurate'].map(s=>btn(s,"feedback('"+key+"','"+s+"')",'subbtn '+(state.insightRatings[key]===s?'chosen':''))).join('')+'</div>':r.length<14?'<h3>Building your baseline</h3><p class="intro">'+r.length+' of 14 daily check-ins recorded. Log sleep, energy or context alongside mood to discover patterns.</p><progress value="'+r.length+'" max="14"></progress>':'<h3>No consistent pattern yet</h3><p class="intro">Keep recording sleep, energy and context alongside mood. The model needs enough comparable days.</p>'
  return card('<div class="head responsive-head">'+eyebrow('sparkles','AI pattern insights')+toggle+'</div>'+pattern+'<details class="method"><summary>How this works</summary><p>A small regression tree learns from '+(sampleInsights?'fictional example records':'your records on this device')+'. It compares sleep, energy and context groups, then checks whether the split improves predictions when individual entries are left out.</p></details>')+
    card(eyebrow('activity','Early-warning trend signal')+'<h2>'+(sampleInsights?'Example mode':signal?.down?'Your recent mood has been lower':signal?'No sustained decline detected':'Two-week trend')+'</h2><p class="intro">'+(sampleInsights?'Switch to My data to review your own trend.':signal?.down?'Your average is '+signal.drop.toFixed(1)+' points lower this week.'+(signal.lessSleep?' You also logged less sleep.':'')+' You can talk with someone you trust or share a summary with your clinician.':signal?'Your recorded mood stayed within the prototype’s trend threshold.':'This signal compares two complete weeks of daily check-ins. It looks at mood changes alongside available sleep and screening records.')+'</p><small>Prototype trend model trained on fictional weekly changes. It does not assess clinical risk.</small><details class="method"><summary>Model validation</summary><p>The classifier reproduced '+trendModel().correct+' of '+trendModel().total+' simulated labels in a separate synthetic test set. Clinical performance has not been evaluated.</p></details><div class="line">'+btn('Review sharing',"go('sharing')",'subbtn')+'</div>')+chartCard()
}
const suggestions=[
  {id:'circle',icon:'users',title:'Weekly peer-support circle',type:'Group discussion',tags:['family','emotional support','someone to listen'],act:'toggleActivity()'},
  {id:'wins',icon:'message-circle',title:'Share a small win',type:'Community conversation',tags:['daily life','advice','small wins'],act:'postForm()'},
  {id:'buddy',icon:'heart-handshake',title:'Study balance buddy',type:'Recovery Buddy · demo profile',tags:['study','work','study stress','professional guidance'],act:'inviteBuddy()'}
]
function requestBuddy(){state.buddyPending=!state.buddyPending;finish(state.buddyPending?'Demo buddy request pending mutual acceptance':'Request withdrawn')}
function topSuggestion(){
  const tokens=[...state.logs.slice(-10).flatMap(x=>(x.tags||'').toLowerCase().split(',').map(t=>t.trim())),...state.posts.flatMap(x=>[x.kind.toLowerCase(),x.topic.toLowerCase()]),filter.toLowerCase(),...(state.joined?['emotional support']:[])]
  const ranked=suggestions.filter(s=>!state.hiddenSuggestions.includes(s.id)).map(s=>({...s,matches:tokens.filter(t=>s.tags.includes(t))})).sort((a,b)=>b.matches.length-a.matches.length)
  return ranked[0]
}
const suggestionAction=s=>s.id==='circle'?(state.joined?'Leave circle':'Join circle'):s.id==='buddy'?'Invite buddy':'Write a post'
function suggestionPanel(){
  const label=eyebrow('sparkles','AI community suggestions')
  if(state.suggestionsOff)return card(label+btn('Enable suggestions','toggleSuggestions()','subbtn'))
  const s=topSuggestion()
  return card('<div class="head">'+label+btn('Turn off','toggleSuggestions()','subbtn')+'</div>'+(s?'<h3>'+s.title+'</h3><p class="intro">'+s.type+' · '+(s.matches.length?'Suggested from your interest in '+esc(s.matches[0]):'Suggested starting point')+'</p><div class="line">'+btn(suggestionAction(s),s.act,'primary')+btn('Dismiss',"dismissSuggestion('"+s.id+"')",'subbtn')+'</div>':'<p>No more suggestions. </p>'+btn('Reset suggestions','state.hiddenSuggestions=[];save();render()','subbtn')))
}
function dismissSuggestion(id){state.hiddenSuggestions.push(id);save();render()}
function toggleSuggestions(){state.suggestionsOff=!state.suggestionsOff;save();render()}

function summaryInsights(){
  const rows=insightRows(),p=learnPattern(rows),signal=trendSignal(rows)
  const result=[p?'Across '+p.count+' paired check-ins, mood averaged '+p.means[1].toFixed(1)+'/10 on days with '+p.high+' and '+p.means[0].toFixed(1)+'/10 on days with '+p.low+'.':'Insufficient evidence for a personal pattern.']
  if(signal?.down)result.push('The demo trend model flagged a recent decline in recorded mood.')
  return result
}
