let daybookDay=0
const bookDay=()=>past(daybookDay)
function selectDay(i){daybookDay=i;render()}
function daybook(){
  const day=bookDay(),isToday=daybookDay===0,mood=state.logs.find(x=>x.day===day),night=sleepEntries().find(x=>x.day===day),body=state.bodyLogs.find(x=>x.day===day)
  const taken=state.meds.filter(m=>m.days.includes(day)).length
  const signals=[
    ['smile',tr('Mood','মুড'),mood?rawMood(mood)+' / 10':'—',mood?moodText()[mood.mood]:tr('Awaiting check-in','চেক-ইনের অপেক্ষায়'),"go('mood')"],
    ['moon',tr('Sleep','ঘুম'),night?duration(night.hours):'—',night?.quality||tr('Overnight rest','গত রাতের ঘুম'),"go('sleep')"],
    ['activity',tr('Body','শরীর'),body?comfortLabels()[body.comfort]:'—',body?energyLabels()[body.energy]+' energy':tr('Physical comfort','শারীরিক স্বাচ্ছন্দ্য'),"go('body')"],
    ['pill',title('medications'),taken+' / '+state.meds.length,tr('Doses taken','নেওয়া ডোজ'),"medDay='"+day+"';go('medications')"]
  ]
  const week=Array.from({length:7},(_,j)=>{const i=6-j,d=past(i);return '<button aria-pressed="'+(i===daybookDay)+'" class="day-tab" onclick="selectDay('+i+')"><small>'+localizedDate(d,{weekday:'short'})+'</small><b>'+Number(d.slice(-2))+'</b><i class="'+(state.logs.some(x=>x.day===d)?'recorded':'')+'"></i></button>'}).join('')
  return '<section class="merge-hero"><div><span class="hero-date">'+ic('calendar-days')+localizedDate(currentDay(),{weekday:'long',month:'long',day:'numeric'})+'</span><h1>'+tr('Hello, ','স্বাগতম, ')+esc(state.name)+'.<br>'+tr('How are you feeling today?','আজ আপনার মন কেমন?')+'</h1><p>'+tr('A little time for yourself can make space for clarity.','নিজের জন্য কিছুটা সময় রাখুন।')+'</p><div class="hero-actions">'+btn(ic('plus')+tr('Start a check-in','চেক-ইন শুরু করুন'),'openCheck()','hero-primary')+btn(ic('clipboard-list')+title('screen'),"go(\'screen\')",'hero-secondary')+'</div></div><div class="merge-orbit" aria-hidden="true"><i></i><i></i><i></i><b></b></div></section>'+
    '<div class="merge-dashboard"><div class="merge-main">'+checkCard()+chartCard()+'</div><div class="merge-side">'+dashboardInsights()+screeningShortcut()+'</div></div>'+
    '<section class="book-section"><div class="head"><div>'+eyebrow('calendar-days',tr('Your week','আপনার সপ্তাহ'))+'<h2>'+tr('Daily record','দৈনিক রেকর্ড')+'</h2></div><small>'+dayLabel(past(6))+' – '+dayLabel(currentDay())+'</small></div><div class="week">'+week+'</div><div class="signal-grid">'+signals.map(([icon,t,v,desc,act])=>btn('<span>'+ic(icon)+t+'</span><b>'+esc(v)+'</b><small>'+esc(desc)+'</small>',act,'signal')).join('')+'</div></section>'+
    '<div class="book-grid">'+card('<h2>'+title('journal')+'</h2><p class="intro">'+tr('Make room for your thoughts, one entry at a time.','আপনার ভাবনা লিখে রাখুন।')+'</p>'+btn(ic('pen-line')+tr('Write a reflection','লিখুন'),'editJournal()','subbtn'))+card('<h2>'+title('community')+'</h2>'+quick('users',tr('Peer circles','সহায়তা গোষ্ঠী'),tr('Activities, discussions and Recovery Buddies','আলোচনা, কার্যক্রম ও রিকভারি বাডি'),"go(\'community\')")+quick('heart-handshake',title('sharing'),tr('Prepare a report or manage access','রিপোর্ট ও অনুমতি পরিচালনা'),"go(\'sharing\')"))+'</div>'
}
function openCheck(){focusCheck()}
function setPreviewRole(next){if(member())return;role=next;go(next==='Patient'?'home':next==='Clinician'?'care':'admin')}
function setDisplayLanguage(next){state.lang=next;save();render()}
function renderBook(){
  document.documentElement.lang=bn()?'bn':'en'
  const patient=role==='Patient'
  const routes=patient?['home','mood','journal','sleep','body','medications','analytics','screen','sharing','community','help']:[role==='Clinician'?'care':'admin','help']
  const rail=el('rail');rail.innerHTML=''
  const roles=['Patient','Clinician','Administrator']
  const roleControls=member()?'<span class="role-fixed">'+ic('user-round')+role+'</span>':'<div class="role-switch" role="group" aria-label="Demo role">'+roles.map(r=>'<button aria-label="'+r+'" aria-pressed="'+(role===r)+'" onclick="setPreviewRole(\''+r+'\')">'+ic(r==='Patient'?'user-round':r==='Clinician'?'stethoscope':'shield-check')+'<span>'+r+'</span></button>').join('')+'</div>'
  const languages=['বাংলা','English','Mixed']
  const langControls='<div class="language-switch" role="group" aria-label="Display language">'+languages.map(l=>'<button aria-pressed="'+(state.lang===l)+'" onclick="setDisplayLanguage(\''+l+'\')">'+(l==='English'?'EN':l)+'</button>').join('')+'</div>'
  el('top').innerHTML='<div class="merge-top"><button class="merge-brand" onclick="go(\''+(patient?'home':role==='Clinician'?'care':'admin')+'\')"><img src="brand.svg" alt="" width="42" height="42"><span><strong>Mon Common</strong><small>'+tr('A little space for you','নিজের জন্য একটু সময়')+'</small></span></button><div class="merge-controls">'+roleControls+langControls+btn(ic('life-buoy')+tr('Crisis support','জরুরি সহায়তা'),'safety()','crisis-button')+btn((state.photo?'<img class="photo-id" alt="" src="'+esc(state.photo)+'">':ic('user-round')),'accountPanel()','iconbtn account-button')+'</div></div><div class="care-notice">'+ic('shield-check')+tr('Mon Common supports wellbeing alongside professional care.','Mon Common পেশাদার স্বাস্থ্যসেবার পাশাপাশি সুস্থতায় সহায়তা করে।')+'</div>'
  el('top').querySelector('.account-button').ariaLabel=tr('Account & privacy','অ্যাকাউন্ট ও গোপনীয়তা')
  const nav='<nav class="merge-nav" aria-label="Workspace">'+routes.map(p=>btn(ic(names[p][2])+title(p),"go(\'"+p+"\')",'merge-tab '+(page===p?'current':''))).join('')+'</nav>'
  el('view').innerHTML=nav+(page==='home'?daybook():'<div class="pagehead">'+eyebrow(names[page][2],tr('Personal workspace','ব্যক্তিগত ওয়ার্কস্পেস'))+'<h1>'+title(page)+'</h1></div><div class="pagebody">'+pages[page]()+'</div>')+'<footer><span>Mon Common · '+tr('A companion to professional care','পেশাদার স্বাস্থ্যসেবার পরিপূরক')+'</span>'+btn(ic('circle-help')+title('help'),"go(\'help\')",'foot-btn')+'</footer>'
}
function dashboardInsights(){
  const rows=insightRows(),pattern=learnPattern(rows),signal=trendSignal(rows)
  const key=pattern?encodeURIComponent(pattern.feature+':'+pattern.high).replaceAll("'","%27"):''
  const patternContent=pattern?'<p>'+tr('Your average mood was','আপনার গড় মুড')+' <strong>'+pattern.means[1].toFixed(1)+' / 10</strong> '+tr('on days with ','যেসব দিনে ')+esc(pattern.high)+'.</p><div class="insight-feedback"><small>'+tr('Was this helpful?','এটি কি উপকারী?')+'</small>'+['Useful','Inaccurate'].map(s=>btn(s,"feedback(\'"+key+"\',\'"+s+"\')",'feedback-pill '+(state.insightRatings[key]===s?'chosen':''))).join('')+'</div>':'<p>'+tr('Record 14 days to explore patterns in sleep, energy, and mood.','ঘুম, শক্তি ও মুডের ধারা দেখতে ১৪ দিনের তথ্য লিখুন।')+'</p><div class="baseline"><progress max="14" value="'+Math.min(rows.length,14)+'"></progress><span>'+Math.min(rows.length,14)+' / 14 '+tr('days','দিন')+'</span></div>'
  const signalTitle=signal?.down?tr('A change in your recent mood','সাম্প্রতিক মুডে পরিবর্তন'):signal?tr('Your recent trend is steady','সাম্প্রতিক ধারা স্থিতিশীল'):tr('Building your two-week picture','দুই সপ্তাহের তথ্য তৈরি হচ্ছে')
  const signalBody=signal?.down?tr('Your recent average is lower. Consider reaching out to someone you trust.','সাম্প্রতিক মুড কিছুটা কম। বিশ্বস্ত কারও সঙ্গে কথা বলতে পারেন।'):signal?tr('Continue checking in at your own pace.','নিজের গতিতে চেক-ইন চালিয়ে যান।'):tr('Your trend will appear as you add daily entries.','প্রতিদিন তথ্য যোগ করলে আপনার ধারা এখানে দেখা যাবে।')
  return '<section class="panel merge-insights"><div class="insights-heading"><span class="insights-icon">'+ic('sparkles')+'</span><div><div class="eyebrow">'+tr('Your wellbeing','আপনার সুস্থতা')+'</div><h2>'+tr('Insights & patterns','অনুভূতির ধারা')+'</h2></div></div><div class="signal-note"><strong>'+signalTitle+'</strong><p>'+signalBody+'</p>'+btn(tr('View care sharing','তথ্য শেয়ার দেখুন'),"go(\'sharing\')",'text-action')+'</div><div class="pattern-card"><div class="pattern-label">'+ic('sparkles')+tr('Personal pattern','ব্যক্তিগত ধারা')+'</div>'+patternContent+'</div>'+btn(tr('Explore all insights','সব ধারা দেখুন')+ic('chevron-right'),"go(\'analytics\')",'text-action insight-link')+'</section>'
}
function screeningShortcut(){return '<section class="panel screening-shortcut"><span class="screen-icon">'+ic('clipboard-list')+'</span><div><span class="eyebrow">'+tr('Your next step','পরবর্তী পদক্ষেপ')+'</span><h3>'+tr('Wellbeing screenings','মানসিক সুস্থতার স্ক্রিনিং')+'</h3><p>'+esc(screenDueText())+'</p></div>'+btn(tr('Explore','দেখুন'),"go(\'screen\')",'subbtn')+'</section>'}

let medDay=''
function medLedger(){
  if(!medDay)medDay=currentDay()
  const list=[...state.meds].sort((a,b)=>a.time.localeCompare(b.time))
  return card('<div class="head responsive-head"><h2>'+tr('Dose ledger','ওষুধের রেকর্ড')+'</h2>'+btn(ic('plus')+tr('Add medication','ওষুধ যোগ করুন'),'editMedication()','primary')+'</div>'+field(tr('Log date','তারিখ'),'<input type="date" value="'+medDay+'" max="'+currentDay()+'" onchange="if(this.value&&this.validity.valid){medDay=this.value;render()}">')+
    (list.map(m=>{const status=m.days.includes(medDay)?'Taken':(m.skipped||[]).includes(medDay)?'Skipped':'Unlogged'
      return '<article class="entry med-row"><time>'+esc(m.time)+'</time><div class="med-info"><strong>'+esc(m.name)+'</strong><p>'+esc(m.dose)+' · '+status+'</p></div><div class="line">'+['Taken','Skipped','Clear'].map(s=>btn(s,"markDose("+m.id+",'"+s+"')",s===status?'primary':'subbtn')).join('')+btn('Edit','editMedication('+m.id+')','subbtn')+'</div></article>'}).join('')||'<p class="desc">Add your first scheduled medication to start a dose history.</p>'))+
    card('<h2>'+tr('Recent dose history','সাম্প্রতিক ওষুধের ইতিহাস')+'</h2>'+ (list.flatMap(m=>[...m.days.map(d=>[d,m.name,'Taken']),...(m.skipped||[]).map(d=>[d,m.name,'Skipped'])]).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,30).map(([d,n,s])=>'<p class="entry">'+esc(d+' · '+n+' · '+s)+'</p>').join('')||'<p class="desc">No doses recorded.</p>'))+
    (state.logs.some(x=>x.medication)?card('<h2>Earlier medication notes</h2>'+state.logs.filter(x=>x.medication).map(x=>'<p>'+esc(x.day+' · '+x.medication)+'</p>').join('')):'')
}
function markDose(id,s){const m=state.meds.find(x=>x.id===id);m.days=m.days.filter(d=>d!==medDay);m.skipped=(m.skipped||[]).filter(d=>d!==medDay);if(s==='Taken')m.days.push(medDay);if(s==='Skipped')m.skipped.push(medDay);finish('Dose log updated')}


