const currentDay = () => dateKey(new Date())
const localizedDate = (day, opts) => new Date(day+'T12:00:00').toLocaleDateString(bn()?'bn-BD':'en-GB',opts)
const dayLabel = day => localizedDate(day,{month:'short', day:'numeric'})
const findLog = () => state.logs.find(x=>x.day===currentDay())
const scaleMood = n => Math.min(4, Math.floor((n-1)/2))
const rawMood = x => x.score??(2*x.mood+2)
const contextTags=['Work','Study','Family','Weather']
const symptomChoices=[['Anxiety','উদ্বেগ'],['Low energy','শক্তি কম'],['Restlessness','অস্থিরতা'],['Tension','টান'],['Calm','শান্ত']]
function render(){renderBook();localizeUI(el("view"));localizeUI(el("rail"))}
function workspaceMenu(){
  const routes=role==='Patient'?['home','mood','journal','sleep','body','medications','analytics','screen','sharing','community','help']:[role==='Clinician'?'care':'admin','help']
  dialog(tr('Workspace menu','ওয়ার্কস্পেস মেনু'),'<div class="menu-tiles">'+routes.map(nav).join('')+btn(ic('languages')+'Language','language()','nav')+btn(ic('settings')+'Account & privacy','accountPanel()','nav')+btn(ic('life-buoy')+'Crisis support','safety()','nav urgent')+'</div>')
}
function focusCheck(){
  if(page!=='home'&&page!=='mood')go('home')
  const slider=el('score');slider.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});slider.focus({preventScroll:true})
}
function moodStatus(text){el('mood-status').textContent=text}
function moodPreview(){
  const s=el('score'),value=Number(s.value),level=scaleMood(value)
  s.style.setProperty('--fill',((value-1)/9*100)+'%')
  s.setAttribute('aria-valuetext',value+' / 10 · '+moodText()[level])
  el('score-number').textContent=value
  el('score-face').innerHTML=face(level)
  el('score-label').textContent=moodText()[level]
  document.querySelectorAll('.mood-choice').forEach((button,index)=>button.setAttribute('aria-pressed',String(index===level)))
  moodStatus(tr('Unsaved changes','পরিবর্তন সংরক্ষণ হয়নি'))
}
function toggleContext(b){b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');moodStatus(tr('Unsaved changes','পরিবর্তন সংরক্ষণ হয়নি'))}
function selectCheckMood(index){el('score').value=index*2+2;moodPreview()}
function toggleSymptom(button){button.setAttribute('aria-pressed',button.getAttribute('aria-pressed')!=='true');moodStatus(tr('Unsaved changes','পরিবর্তন সংরক্ষণ হয়নি'))}
function checkCard(){
  const log=findLog(),v=log?rawMood(log):7,m=scaleMood(v),tags=(log?.tags||'').split(',').map(t=>t.trim().toLowerCase()),symptoms=log?.symptoms||[],night=sleepEntries().find(x=>x.day===currentDay())
  return '<section class="panel check-panel"><div class="overline">'+eyebrow('sun',tr('Daily check-in','আজকের চেক-ইন'))+'<small>'+ic('clock')+tr('Under a minute','এক মিনিটের কম')+'</small></div><h2>'+tr('How are you feeling right now?','এই মুহূর্তে আপনার মন কেমন?')+'</h2><form id="daily-form" onsubmit="event.preventDefault();saveDaily()"><div class="slider-box"><div class="score-head"><span id="score-face">'+face(m)+'</span><div><strong id="score-label">'+moodText()[m]+'</strong><small>'+tr('Slide to match your mood','আপনার মুড বেছে নিন')+'</small></div><div class="score-total"><b id="score-number">'+v+'</b><span>/ 10</span></div></div><input type="range" aria-label="Mood score" aria-valuetext="'+v+' / 10 · '+moodText()[m]+'" id="score" min="1" max="10" value="'+v+'" style="--fill:'+((v-1)/9*100)+'%" oninput="moodPreview()"><div class="extremes"><span>1 · '+tr('Very low','খুব খারাপ')+'</span><span>10 · '+tr('Great','খুব ভালো')+'</span></div></div>'+
    '<div class="mood-choices" aria-label="'+tr('Choose a mood','মুড বেছে নিন')+'">'+moodText().map((label,i)=>'<button type="button" class="mood-choice" aria-label="'+esc(label)+'" aria-pressed="'+(i===m)+'" onclick="selectCheckMood('+i+')">'+face(i)+'<span>'+label+'</span></button>').join('')+'</div>'+
    '<div class="check-sleep"><div><strong>'+ic('moon')+tr('Last night’s sleep','গত রাতের ঘুম')+'</strong><small>'+(night&&!night.legacy?tr('Detailed sleep record saved','ঘুমের বিস্তারিত তথ্য সংরক্ষিত'):tr('Optional · hours of sleep','ঐচ্ছিক · ঘুমের ঘণ্টা'))+'</small></div>'+(night&&!night.legacy?'<span class="sleep-badge">'+duration(night.hours)+'</span>':'<input id="quick-sleep" type="number" min="0" max="24" step="0.5" value="'+esc(night?.hours)+'" aria-label="'+tr('Sleep hours','ঘুমের ঘণ্টা')+'" placeholder="—" oninput="moodStatus(\'Unsaved changes\')">')+'</div>'+
    field(tr('A short note','একটি ছোট নোট')+' <small>'+tr('Optional','ঐচ্ছিক')+'</small>','<input id="mood-note" maxlength="300" value="'+esc(log?.note)+'" placeholder="'+tr('What’s on your mind?','কী ভাবছেন?')+'" oninput="moodStatus(\'Unsaved changes\')">')+
    '<div class="context"><small>'+tr('Context','প্রসঙ্গ')+'</small>'+contextTags.map((t,i)=>'<button type="button" class="chip" data-tag="'+t+'" aria-pressed="'+tags.includes(t.toLowerCase())+'" onclick="toggleContext(this)">'+tr(t,['কাজ','পড়াশোনা','পরিবার','আবহাওয়া'][i])+'</button>').join('')+'</div><div class="context symptoms"><small>'+tr('Body & feelings','শরীর ও অনুভূতি')+'</small>'+symptomChoices.map(([value,label])=>'<button type="button" class="symptom-chip" data-symptom="'+value+'" aria-pressed="'+symptoms.includes(value)+'" onclick="toggleSymptom(this)">'+tr(value,label)+'</button>').join('')+'</div><div class="save-row"><small id="mood-status" role="status">'+(log?tr('Saved today','আজ সংরক্ষিত'):tr('No entry yet today','আজও লেখা হয়নি'))+'</small><button class="primary">'+ic('check')+tr('Save check-in','সংরক্ষণ')+'</button></div></form></section>'
}
function saveDaily(){
  const old=findLog(),v=Number(el('score').value)
  const inherited=(old?.tags||'').split(',').map(x=>x.trim()).filter(x=>x&&!contextTags.some(t=>t.toLowerCase()===x.toLowerCase()))
  const tags=[...inherited,...Array.from(document.querySelectorAll('.chip[aria-pressed=true]'),b=>b.dataset.tag)]
  state.logs=state.logs.filter(x=>x.day!==currentDay())
  const symptoms=Array.from(document.querySelectorAll('.symptom-chip[aria-pressed=true]'),button=>button.dataset.symptom)
  const sleepInput=el('quick-sleep')
  const sleep=sleepInput?(sleepInput.value===''?'':Number(sleepInput.value)):old?.sleep
  state.logs.push({...old,day:currentDay(),mood:scaleMood(v),score:v,note:el('mood-note').value.trim(),tags:tags.join(', '),symptoms,sleep})
  save();el('modal').close();render();toast(tr('Daily check-in saved','আজকের চেক-ইন সংরক্ষিত হয়েছে'));checkTrendAlert()
}
function sleepEntries(){
  const rows=new Map(state.logs.filter(x=>x.sleep!==''&&x.sleep!=null).map(x=>[x.day,{day:x.day,hours:Number(x.sleep),legacy:true}]))
  state.nights.forEach(x=>rows.set(x.day,x))
  return [...rows.values()].sort((a,b)=>b.day.localeCompare(a.day))
}
function sleepHours(start,end){const mins=s=>Number(s.slice(0,2))*60+Number(s.slice(3));return ((mins(end)-mins(start)+1440)%1440)/60}
function duration(h){const m=Math.round(h*60);return Math.floor(m/60)+'h '+String(m%60).padStart(2,'0')+'m'}
function sleepPage(){
  const nights=sleepEntries(),latest=nights[0],week=nights.filter(x=>x.day>=past(6)&&x.day<=currentDay())
  return card(trackerHeader('moon',tr('Last night’s sleep','গত রাতের ঘুম'),tr('Log bedtime, wake time and how rested you feel.','ঘুমানোর সময়, জেগে ওঠার সময় ও ঘুমের মান লিখুন।'),btn(ic('plus')+tr('Log sleep','ঘুম লিখুন'),'editSleep()','primary')))+
    '<div class="stats">'+stat(tr('Latest duration','সর্বশেষ ঘুম'),latest?duration(latest.hours):'—')+stat(tr('7-day average','৭ দিনের গড়'),week.length?duration(week.reduce((s,x)=>s+x.hours,0)/week.length):'—')+'</div>'+
    card('<h2>'+tr('Sleep history','ঘুমের ইতিহাস')+'</h2>'+(nights.map(x=>'<article class="entry med-row"><div class="med-info"><small>'+dayLabel(x.day)+'</small><h3>'+duration(x.hours)+'</h3><p>'+esc(x.legacy?tr('From mood check-in','মুড চেক-ইন থেকে'):x.bed+' – '+x.wake+' · '+x.quality)+'</p></div>'+btn(tr('Edit','সম্পাদনা'),"editSleep('"+x.day+"')",'subbtn')+'</article>').join('')||'<p class="desc">Your recorded nights will appear here.</p>'))
}
const stat=(label,value)=>'<div><small>'+label+'</small><strong>'+value+'</strong></div>'
function editSleep(day=currentDay()){
  const old=state.nights.find(x=>x.day===day)
  form(tr('Log sleep','ঘুম লিখুন'),field('Wake-up date','<input name="day" type="date" required max="'+currentDay()+'" value="'+day+'">')+
    '<div class="time-grid">'+field('Bedtime','<input name="bed" type="time" required value="'+(old?.bed||'23:00')+'">')+field('Wake time','<input name="wake" type="time" required value="'+(old?.wake||'07:00')+'">')+'</div>'+
    '<div class="sleep-total">'+ic('moon')+'<output id="duration"></output></div>'+field('Sleep quality','<select name="quality">'+options(['Restless','Fair','Restful'],old?.quality||'Fair')+'</select>'),'Save night',f=>{
      const row=Object.fromEntries(f),hours=sleepHours(row.bed,row.wake)
      state.nights=state.nights.filter(x=>x.day!==row.day);state.nights.push({...row,hours});finish(tr('Sleep logged','ঘুম সংরক্ষিত হয়েছে'));checkTrendAlert()
    })
  const f=el('form');if(old||sleepEntries().some(x=>x.day===day)) f.elements.day.readOnly=true
  function update(){const h=sleepHours(f.elements.bed.value,f.elements.wake.value);f.elements.wake.setCustomValidity(h===0?'Choose different bedtime and wake times.':'');el('duration').value=Number.isFinite(h)?duration(h):'—'}
  f.oninput=update;update()
}

