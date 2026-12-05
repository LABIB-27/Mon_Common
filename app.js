const el=id=>document.getElementById(id)
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const ic=n=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+(glyphs[n]||'')+'</svg>'
const today=new Date(), dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
const past=n=>{const d=new Date();d.setDate(d.getDate()-n);return dateKey(d)}
let state={}
try{state=JSON.parse(localStorage.getItem(dataKey())||'{}')}catch{}
const defaults={screenInterval:14,feedback:[],events:[],hiddenTopics:[],hiddenPosts:[],reports:[],nights:[],insightRatings:{},hiddenSuggestions:[],suggestionsOff:false,name:'Asha',lang:'Mixed',meds:[],bodyLogs:[],logs:[],journal:[],posts:[],screens:[],share:[],requests:[],plan:'',faq:[['Who can see my journal?','Your demo journal stays in this browser. It is shared only if you select Journal entries and approve the report.'],['How do I share my mood?','Open Care sharing, preview the summary and approve the fields you want to share.']]}
state={...defaults,...state}
function save(){try{localStorage.setItem(dataKey(),JSON.stringify(state))}catch{toast('Browser storage unavailable. Changes are kept for this visit.')}}
let role=member()?.role||'Patient', page=role==='Clinician'?'care':'home', selected=state.logs.find(x=>x.day===past(0))?.mood??null,range=7, filter='All',timer
const bn=()=>state.lang==='বাংলা', tr=(en,b)=>bn()?b:en
const names={sleep:['Sleep','ঘুম','moon'],medications:['Medications','ওষুধ','pill'],body:['Body tracker','শারীরিক অনুভূতি','activity'],home:['Today','সারসংক্ষেপ','layout-dashboard'],mood:['Mood tracker','মনের ডায়েরি','smile'],journal:['Journal','আমার জার্নাল','notebook-pen'],analytics:['Insights','অনুভূতির ধারা','chart-no-axes-combined'],screen:['Screenings','স্ক্রিনিং','clipboard-list'],community:['Community','কমিউনিটি','users'],sharing:['Care sharing','তথ্য শেয়ার','heart-handshake'],help:['Help centre','সহায়তা কেন্দ্র','circle-help'],care:['Clinician dashboard','চিকিৎসকের ড্যাশবোর্ড','stethoscope'],admin:['Support queue','সহায়তার অনুরোধ','message-circle']}
const moodText=()=>bn()?['খুব খারাপ','মন খারাপ','মোটামুটি','ভালো','খুব ভালো']:['Very low','Low','Okay','Good','Great']
const btn=(label,action,cls='secondary')=>'<button class="'+cls+'" onclick="'+action+'">'+label+'</button>'
const title=p=>names[p][bn()?1:0]
const nav=p=>btn(ic(names[p][2])+title(p),"go('"+p+"')",'nav '+(page===p?'on':''))
const eyebrow=(n,s)=>'<div class="eyebrow">'+ic(n)+s+'</div>'
const quick=(n,t,d,action,color='sage')=>btn('<span class="tile '+color+'">'+ic(n)+'</span><span><strong>'+t+'</strong><small>'+d+'</small></span>'+ic('chevron-right'),action,'quick')
const localNote=()=>'<p class="muted">'+tr('Demo workspace · Use fictional details. Changes stay in this browser.','ডেমো ওয়ার্কস্পেস · কাল্পনিক তথ্য ব্যবহার করুন। তথ্য এই ব্রাউজারে থাকে।')+'</p>'
function toast(s){el('notice').textContent=s;clearTimeout(timer);timer=setTimeout(()=>el('notice').textContent='',3200)}
function go(p){const allowed=role==='Patient'?Object.keys(pages).filter(x=>!['care','admin'].includes(x)).concat('home'):role==='Clinician'?['care','help']:['admin','help'];if(!allowed.includes(p))return;page=p;document.body.classList.remove('open');el('modal').close();el('modal').replaceChildren();render();window.scrollTo(0,0)}
function dialog(title,body){const d=el('modal');d.innerHTML='<div class="head"><h2>'+title+'</h2>'+btn(ic('x'),"el('modal').close()",'iconbtn close')+'</div>'+body;d.querySelector('.close').ariaLabel='Close';d.setAttribute('aria-label',title);localizeUI(d);if(!d.open)d.showModal()}
function form(title,body,submit,action){dialog(title,'<form id="form">'+body+'<div class="actions"><button class="primary">'+submit+'</button></div></form>');el('form').onsubmit=e=>{e.preventDefault();action(new FormData(e.target))}}
const field=(label,control)=>'<label class="field">'+label+control+'</label>'
const options=(items,selected)=>items.map(v=>'<option '+(v===selected?'selected':'')+'>'+esc(v)+'</option>').join('')
function language(){form('Display language',field('Language','<select name="lang">'+options(['বাংলা','Mixed','English'],state.lang)+'</select>'),'Apply',f=>{state.lang=f.get('lang');save();go(page)})}
function profile(){editProfile()}
const samples=[2,3,2,3,3,4,3].map((m,i)=>({day:past(7-i),mood:m,sample:true}))
function history(){return [...samples.filter(x=>!state.logs.some(y=>y.day===x.day)),...state.logs].sort((a,b)=>a.day.localeCompare(b.day))}
function chartCard(){const rows=history().filter(x=>x.day>=past(range-1)),base=new Date(past(range-1)+'T12:00:00'),xFor=d=>48+Math.round((new Date(d+'T12:00:00')-base)/86400000)/(range-1)*402,pts=rows.map(d=>[xFor(d.day),104-d.mood*21]),line=pts.map(([x,y])=>x+','+y).join(' ');const labs=[0,1,2,3,4,5,6].map(i=>{const day=new Date(base);day.setDate(day.getDate()+Math.round(i*(range-1)/6));return '<text text-anchor="middle" x="'+(48+i*67)+'" y="130">'+day.toLocaleDateString(bn()?'bn':'en',{[range===7?'weekday':'day']:range===7?'short':'numeric'})+'</text>'}).join('');return '<section class="card"><div class="head"><h2>'+(range===7?tr('Your weekly rhythm','সাপ্তাহিক ছন্দ'):tr('Your mood rhythm','মনের ওঠানামা'))+'</h2><select aria-label="Trend period" onchange="range=Number(this.value);render()">'+[7,30,365].map(v=>'<option value="'+v+'" '+(range===v?'selected':'')+'>'+v+' '+tr('days','দিন')+'</option>').join('')+'</select></div><div class="legend"><span class="dot"></span>'+tr('Daily mood · includes sample entries','দৈনিক মুড · নমুনা তথ্যসহ')+'</div><svg role="img" aria-label="Daily mood chart" class="chart" viewBox="0 0 475 140"><defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="#9edbd2" stop-opacity=".6"/><stop offset="1" stop-color="#e9f5f5" stop-opacity=".15"/></linearGradient></defs>'+[0,2,4].map(i=>'<text x="0" y="'+(108-i*21)+'">'+moodText()[i]+'</text><path stroke="#dbe3d9" stroke-dasharray="3 4" d="M48 '+(104-i*21)+'H450"/>').join('')+(pts.length?'<polygon fill="url(#fade)" points="'+pts[0][0]+',105 '+line+' '+pts.at(-1)[0]+',105"/><polyline fill="none" stroke="#339a91" stroke-width="3" stroke-linejoin="round" points="'+line+'"/>':'')+pts.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="4" stroke="#278a87" stroke-width="2" fill="#fff"><title>'+rows[i].day+' · '+moodText()[rows[i].mood]+'</title></circle>').join('')+overlaySeries(xFor)+labs+'</svg>'+overlayControls()+'</section>'}

const card=html=>'<section class="card">'+html+'</section>'
function finish(msg){save();go(page);toast(msg)}
function moodPage(){return checkCard()+card('<h2>'+tr('Check-in history','আগের চেক-ইন')+'</h2>'+history().reverse().map(x=>'<div class="entry"><strong>'+moodText()[x.mood]+'</strong> · '+x.day+(x.sample?' · Sample':'')+'<p>'+esc([x.sleep?x.sleep+'h sleep':'',x.tags,x.note,x.medication].filter(Boolean).join(' · '))+'</p></div>').join(''))}
function editJournal(id){const old=state.journal.find(x=>x.id===id)||{};form(tr('Journal entry','জার্নাল'),field('Title','<input name="title" maxlength="90" required value="'+esc(old.title)+'">')+field('Your reflection','<textarea name="body" required maxlength="6000">'+esc(old.body)+'</textarea>')+localNote(),'Save entry',f=>{const entry={...Object.fromEntries(f),id:id||Date.now(),timestamp:old.timestamp||new Date().toISOString(),updatedAt:new Date().toISOString(),date:old.date||past(0)};state.journal=[entry,...state.journal.filter(x=>x.id!==id)];finish('Journal saved')})}
function removeEntry(type,id){dialog('Delete this entry?','<p>This removes the entry from this demo.</p><div class="actions">'+btn('Cancel',"el('modal').close()")+btn('Delete','confirmRemove(\''+type+'\','+id+')','primary')+'</div>')}
function confirmRemove(type,id){state[type]=state[type].filter(x=>x.id!==id);finish('Entry deleted')}
function journalPage(){return card('<div class="head"><h2>'+tr('Private entries','ব্যক্তিগত লেখা')+'</h2>'+btn(ic('plus')+'New entry','editJournal()','primary')+'</div><p class="desc">A space for your own reflections.</p>'+(state.journal.length?state.journal.map(x=>'<article class="entry"><small>'+x.date+'</small><h3>'+esc(x.title)+'</h3><p>'+esc(x.body)+'</p><div class="line">'+btn('Edit','editJournal('+x.id+')','subbtn')+btn('Delete',"removeEntry(\'journal\',"+x.id+")",'subbtn')+'</div></article>').join(''):'<p class="muted">Your first reflection will appear here.</p>'))}
const screens={'GAD-7':[7,21,'Anxiety screening'], 'PHQ-9':[9,27,'Depression screening']}
function screening(){return card('<h2>Screening walkthroughs</h2><p class="desc">Try the questions with fictional details and explore how a score is recorded. These walkthroughs use illustrative wording.</p>'+Object.entries(screens).map(([k,v])=>quick('clipboard-list',k+' · '+v[2],v[0]+' questions · interactive demo',"startScreen(\'"+k+"\')")).join(''))+card('<h2>Screening history</h2>'+(state.screens.map(x=>'<div class="entry">'+x.date+' · '+x.kind+' · Sample score '+x.score+'</div>').join('')||'<p class="desc">No sample results saved.</p>'))}
const pref=['Someone to listen','Advice','Emotional support','Professional guidance']
const samplePost={name:'Nila',body:'I stepped outside for a short walk after class today. What small thing made your day a little easier?',kind:'Emotional support',topic:'Small wins',id:1}
function toggleActivity(){joinEvent(0)}
function postForm(){composePost()}
function safety(){if(role!=='Patient'){dialog(tr('Crisis support','জরুরি সহায়তা'),'<p>Bangladesh national emergency service</p><a class="primary" href="tel:999">Call 999</a><p>Kaan Pete Roi · <a href="tel:+8809612119911?oai_link_source=model_response_hotline">+880 9612-119911</a></p>');return}dialog(tr('Crisis support','জরুরি সহায়তা'),'<p class="desc">If you are in immediate danger in Bangladesh, call the national emergency service.</p><a class="primary" href="tel:999">'+ic('phone')+'Call 999</a><p><small><a href="https://www.police.gov.bd/en/hot_line_number" target="_blank" rel="noopener">Bangladesh Police emergency directory</a></small></p><hr><h3>Personal safety plan</h3><p class="desc">'+esc(state.plan||'Add coping steps and someone you can reach out to.')+'</p>'+btn('Edit safety plan','planForm()')+trustedPanel())}
function planForm(){form('My safety plan',field('Warning signs, coping steps and people to contact','<textarea name="plan" maxlength="1200">'+esc(state.plan)+'</textarea>')+localNote(),'Save plan',f=>{state.plan=f.get('plan');save();safety()})}
function faqList(query=''){return helpItems().filter(x=>x.join(' ').toLowerCase().includes(query.toLowerCase())).map(([q,a])=>'<details class="entry"><summary>'+esc(q)+'</summary><p>'+esc(a)+'</p></details>').join('')||'No matching questions.'}
const pages={sleep:sleepPage,medications:medLedger,body:bodyPage,mood:moodPage,journal:journalPage,analytics,screen:()=>screenSchedule()+screening(),community:circles,sharing:consentPage,care:clinicianPage,help:helpPage,admin:adminPage}
migrateLocalRecords();render()


const prompts={
 'GAD-7':[
 ['Feeling tense or nervous','উদ্বিগ্ন বা অস্থির লাগা'],
 ['Finding it hard to control worry','দুশ্চিন্তা নিয়ন্ত্রণ করতে অসুবিধা'],
 ['Worrying about many different things','অনেক বিষয় নিয়ে অতিরিক্ত দুশ্চিন্তা'],
 ['Finding it difficult to relax','শান্ত হতে অসুবিধা'],
 ['Feeling too restless to sit still','স্থির হয়ে বসে থাকতে অসুবিধা'],
 ['Becoming irritated easily','সহজেই বিরক্ত হওয়া'],
 ['Fearing that something bad may happen','খারাপ কিছু ঘটবে এমন ভয়']],
 'PHQ-9':[
 ['Losing interest or enjoyment in activities','কাজকর্মে আগ্রহ বা আনন্দ কমে যাওয়া'],
 ['Feeling low or without hope','মন খারাপ বা আশাহীন লাগা'],
 ['Sleeping too little, too much, or poorly','ঘুম কম, বেশি বা অনিয়মিত হওয়া'],
 ['Feeling tired or lacking energy','ক্লান্ত লাগা বা শক্তি কমে যাওয়া'],
 ['Eating much less or more than usual','স্বাভাবিকের চেয়ে কম বা বেশি খাওয়া'],
 ['Feeling disappointed in yourself','নিজেকে নিয়ে হতাশ লাগা'],
 ['Finding it difficult to concentrate','মনোযোগ দিতে অসুবিধা'],
 ['Moving or speaking unusually slowly, or feeling visibly restless','চলাফেরা বা কথাবার্তা ধীর হওয়া, অথবা দৃশ্যত অস্থিরতা'],
 ['Thoughts of being better off dead or of hurting yourself','বেঁচে না থাকার বা নিজেকে আঘাত করার চিন্তা']]
}
let assessment=null
function startScreen(k){assessment={kind:k,index:0,answers:[]};question()}
function question(){
 const a=assessment,qs=prompts[a.kind],i=a.index,choices=bn()?['একেবারেই না','কয়েক দিন','অর্ধেকের বেশি দিন','প্রায় প্রতিদিন']:['Not at all','Several days','More than half the days','Nearly every day']
 dialog(a.kind+' · '+(i+1)+' / '+qs.length,'<progress class="screen-progress" aria-label="'+tr('Question progress','প্রশ্নের অগ্রগতি')+'" value="'+(i+1)+'" max="'+qs.length+'"></progress><p class="desc">'+tr('Prototype wording · Imagine the past two weeks for a fictional patient.','ডেমোর ভাষা · একজন কাল্পনিক ব্যক্তির গত দুই সপ্তাহের কথা ভাবুন।')+'</p><h3>'+qs[i][bn()?1:0]+'</h3><div class="stack">'+choices.map((c,n)=>btn(c,'answerScreen('+n+')','quick'+(a.answers[i]===n?' answer-selected':''))).join('')+'</div>'+(i?btn(tr('Previous question','আগের প্রশ্ন'),'previousQuestion()','subbtn'):''))
}
function previousQuestion(){assessment.index--;question()}
function answerScreen(n){const a=assessment;a.answers[a.index]=n;if(a.kind==='PHQ-9'&&a.index===8&&n>0){safety();el('modal').insertAdjacentHTML('beforeend','<div class="actions">'+btn(tr('Continue to demo result','ডেমোর ফলাফল দেখুন'),'screenResult()','primary')+'</div>');return}if(a.index===prompts[a.kind].length-1){screenResult();return}a.index++;question()}
function screenResult(){const a=assessment,total=a.answers.reduce((v,n)=>v+n,0);const band=total<5?'Minimal':total<10?'Mild':total<15?'Moderate':a.kind==='PHQ-9'&&total<20?'Moderately severe':'Severe';dialog(a.kind+' · '+tr('Demo result','ডেমো ফলাফল'),'<h3>'+total+' / '+screens[a.kind][1]+'</h3><p>'+band+' symptom range</p><p class="desc">Illustrative scoring with prototype wording. A qualified clinician can assess symptoms in context.</p>'+btn('Save demo result','saveScreen()','primary'))}
function saveScreen(){const a=assessment;state.screens.unshift({answers:a.answers.slice(),kind:a.kind,score:a.answers.reduce((v,n)=>v+n,0),date:past(0)});assessment=null;finish('Demo screening saved');checkTrendAlert()}



