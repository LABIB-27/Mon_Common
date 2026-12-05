function nextScreen(kind){
  const last=state.screens.filter(x=>x.kind===kind).map(x=>x.date).sort().at(-1)
  if(!last)return currentDay()
  const d=new Date(last+'T12:00:00');d.setDate(d.getDate()+state.screenInterval);return dateKey(d)
}
function screenDueText(){const due=Object.keys(screens).filter(k=>nextScreen(k)<=currentDay());return due.length?due.join(' & ')+' · available now':'Next screening · '+[nextScreen('PHQ-9'),nextScreen('GAD-7')].sort()[0]}
function screenSchedule(){return card('<h2>Screening schedule</h2><p class="desc">'+esc(screenDueText())+'</p>'+field('In-app reminder interval','<select onchange="state.screenInterval=Number(this.value);finish(\'Schedule saved\')">'+[7,14,28].map(n=>'<option value="'+n+'" '+(state.screenInterval===n?'selected':'')+'>'+n+' days</option>').join('')+'</select>')+btn('Add reminders to calendar','calendarReminders()','subbtn'))}
function trustedPanel(){
  const c=state.trusted,contact=c&&c.phone?'<p>'+esc(c.name)+'</p><a class="primary" href="sms:'+esc(c.phone.replace(/[^+0-9]/g,''))+'?body='+encodeURIComponent(c.message)+'">Open message draft</a>':'<p class="desc">Choose someone you would like to reach yourself.</p>'
  return '<hr><h3>Emotional support</h3><p>Kaan Pete Roi · <a href="tel:+8809612119911?oai_link_source=model_response_hotline">+880 9612-119911</a></p><hr><h3>Trusted contact</h3>'+contact+btn('Edit trusted contact','trustedForm()','subbtn')
}
function trustedForm(){const c=state.trusted||{};form('Trusted contact',field('Name','<input name="name" required maxlength="60" value="'+esc(c.name)+'">')+field('Phone','<input name="phone" type="tel" required pattern="[+0-9 ]{5,20}" value="'+esc(c.phone)+'">')+field('Message draft','<textarea required name="message">'+esc(c.message||'Could you check in with me when you have a moment?')+'</textarea>'),'Save contact',f=>{state.trusted=Object.fromEntries(f);save();safety()})}
const helpItems=()=>readJSON('mc-faq',state.faq)
const tickets=()=>readJSON('mc-support',[])
function faqMatches(q){
  const words=q.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(w=>w.length>2&&!['the','who','how','can','with','what','does','have','and','for','from','that'].includes(w))
  return helpItems().map(([question,answer])=>({question,answer,count:words.filter(w=>(question+' '+answer).toLowerCase().includes(w)).length})).filter(x=>x.count).sort((a,b)=>b.count-a.count).slice(0,2)
}
function askSupport(){form('Ask app support',field('Question','<textarea required maxlength="600" name="q"></textarea>'),'Find help',f=>{
  const q=f.get('q'),matches=faqMatches(q),item={id:crypto.randomUUID(),q,owner:uid(),name:state.name,at:Date.now(),status:matches.length?'Suggested FAQ':'Open'}
  writeJSON('mc-support',[item,...tickets()])
  dialog('Question received',matches.length?'<p>These FAQ entries may answer your question.</p>'+matches.map(x=>'<article class="entry"><strong>'+esc(x.question)+'</strong><p>'+esc(x.answer)+'</p></article>').join('')+btn('Still need help',"ticketStatus('"+item.id+"','Open')",'primary')+btn('This answered it',"ticketStatus('"+item.id+"','Resolved')",'subbtn'):'<p>Your question is in the local app-support queue.</p>')
})}
function ticketStatus(id,status){writeJSON('mc-support',tickets().map(x=>x.id===id&&x.owner===uid()?{...x,status}:x));finish('Support request updated')}
function feedbackForm(){form('Application feedback',field('Feedback','<textarea required maxlength="1000" name="message"></textarea>'),'Save feedback',f=>{state.feedback.push({sender:state.name,at:Date.now(),message:f.get('message')});finish('Feedback saved')})}
function helpPage(){return card('<h2>Help centre</h2>'+field('Search FAQs','<input type="search" oninput="el(\'faqs\').innerHTML=faqList(this.value)">')+'<div id="faqs">'+faqList()+'</div>')+card('<h2>App support</h2><div class="line">'+btn('Ask a question','askSupport()','primary')+btn('Give feedback','feedbackForm()','subbtn')+'</div>'+[...tickets().filter(x=>x.owner===uid()),...state.requests].map(x=>'<div class="entry"><strong>'+esc(x.q)+'</strong><p>'+esc(x.a||x.status||'Received')+'</p>'+(x.status==='Suggested FAQ'?btn('Request a reply',"ticketStatus('"+x.id+"','Open')",'subbtn'):'')+'</div>').join(''))}
function adminPage(){return card('<h2>Support queue</h2>'+tickets().filter(x=>x.status==='Open'||x.a).map(x=>'<div class="entry"><small>'+esc(x.name)+'</small><p>'+esc(x.q)+'</p>'+(x.a?esc(x.a):btn('Respond',"ticketReply('"+x.id+"')",'subbtn'))+'</div>').join('')+(tickets().some(x=>x.status==='Open')?'':'<p class="desc">No unanswered questions.</p>'))+card('<div class="head"><h2>FAQ editor</h2>'+btn('Add FAQ','faqEditor()','primary')+'</div>'+helpItems().map(([q,a],i)=>'<div class="entry"><strong>'+esc(q)+'</strong><p>'+esc(a)+'</p>'+btn('Edit','faqEditor('+i+')','subbtn')+btn('Delete','deleteFaqPrompt('+i+')','subbtn')+'</div>').join(''))}
function ticketReply(id){form('App support response',field('Reply','<textarea required name="answer"></textarea>'),'Save reply',f=>{writeJSON('mc-support',tickets().map(x=>x.id===id?{...x,a:f.get('answer'),status:'Answered'}:x));finish('Reply recorded')})}
function faqEditor(i){const items=helpItems(),v=items[i]||['',''];form('FAQ entry',field('Question','<input required name="q" value="'+esc(v[0])+'">')+field('Answer','<textarea required name="a">'+esc(v[1])+'</textarea>'),'Save FAQ',f=>{items[i??items.length]=[f.get('q'),f.get('a')];writeJSON('mc-faq',items);finish('FAQ saved')})}


function calendarReminders(){
  const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'')
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Mon Common//Local reminders//EN','CALSCALE:GREGORIAN']
  for(const kind of Object.keys(screens)){
    const next=nextScreen(kind)<currentDay()?currentDay():nextScreen(kind)
    lines.push('BEGIN:VEVENT','UID:'+kind+'-'+uid()+'@moncommon.local','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+next.replaceAll('-',''),'RRULE:FREQ=DAILY;INTERVAL='+state.screenInterval,'SUMMARY:Mon Common screening check-in ('+kind+')','BEGIN:VALARM','TRIGGER:-PT0M','ACTION:DISPLAY','DESCRIPTION:Scheduled check-in','END:VALARM','END:VEVENT')
  }
  lines.push('END:VCALENDAR')
  downloadText('mon-common-reminders.ics',lines.join('\r\n')+'\r\n','text/calendar;charset=utf-8')
}

function deleteFaqPrompt(i){dialog('Delete FAQ?',btn('Delete FAQ','deleteFaq('+i+')','primary'))}
function deleteFaq(i){writeJSON('mc-faq',helpItems().filter((_,index)=>index!==i));finish('FAQ removed')}
