function trackerHeader(icon, title, description, control) {
  return '<div class="tracker-head"><span class="tracker-icon">'+ic(icon)+'</span><div><h2>'+title+'</h2><p class="desc">'+description+'</p></div></div>'+control
}

function editMedication(id) {
  const old = state.meds.find(m=>m.id===id)
  const body = field(tr('Medication name','ওষুধের নাম'),'<input name="name" required maxlength="80" pattern=".*\\S.*" value="'+esc(old?.name)+'">')+
    field(tr('Dose as prescribed','নির্ধারিত ডোজ'),'<input name="dose" maxlength="80" value="'+esc(old?.dose)+'">')+
    field(tr('Daily time','প্রতিদিনের সময়'),'<input type="time" name="time" required value="'+esc(old?.time)+'">')+localNote()+
    (old?'<button type="button" class="subbtn urgent" onclick="removeEntry(\'meds\','+old.id+')">'+tr('Remove medication','ওষুধ সরান')+'</button>':'')
  form(old?tr('Edit medication','ওষুধ সম্পাদনা'):tr('Add medication','ওষুধ যোগ করুন'),body,tr('Save schedule','সময়সূচি সংরক্ষণ'),f=>{
    const med={...old,name:f.get('name').trim(),dose:f.get('dose').trim(),time:f.get('time'),id:old?.id??Date.now(),days:old?.days??[]}
    state.meds=[...state.meds.filter(m=>m.id!==id),med]
    finish(tr('Schedule saved','সময়সূচি সংরক্ষিত হয়েছে'))
  })
}

function comfortLabels(){return bn()?['খুব অস্বস্তি','অস্বস্তি','মোটামুটি','আরামদায়ক','খুব আরামদায়ক']:['Very uncomfortable','Uncomfortable','Neutral','Comfortable','Very comfortable']}
function energyLabels(){return bn()?['কম','মাঝারি','বেশি']:['Low','Steady','High']}
function bodyPage() {
  const day=dateKey(new Date()),entry=state.bodyLogs.find(x=>x.day===day)
  const controls=btn(ic(entry?'pen-line':'plus')+(entry?tr('Edit today’s check-in','আজকের তথ্য সম্পাদনা'):tr('Log body check-in','শারীরিক অনুভূতি লিখুন')),'editBody()','primary')
  const rows=[...state.bodyLogs].sort((a,b)=>b.day.localeCompare(a.day)).map(x=>
    '<article class="entry"><small>'+esc(x.day)+'</small><h3>'+comfortLabels()[x.comfort]+'</h3><p>'+tr('Energy','শক্তি')+' · '+energyLabels()[x.energy]+(x.anxiety&&x.anxiety!=='Unspecified'?' · Anxiety: '+esc(x.anxiety):'')+(x.appetite&&x.appetite!=='Unspecified'?' · Appetite: '+esc(x.appetite):'')+'</p><p>'+esc(x.note)+'</p></article>').join('')
  return card(trackerHeader('activity',tr('How does your body feel?','আপনার শরীর কেমন লাগছে?'),tr('Check in with your physical comfort and energy.','আপনার শারীরিক স্বাচ্ছন্দ্য ও শক্তির মাত্রা লিখুন।'),controls))+
    card('<h2>'+tr('Physical check-in history','শারীরিক অনুভূতির ইতিহাস')+'</h2>'+(rows||'<p class="desc">'+tr('Your first body check-in will appear here.','আপনার প্রথম শারীরিক চেক-ইন এখানে দেখা যাবে।')+'</p>'))
}
function editBody() {
  const day=dateKey(new Date()),old=state.bodyLogs.find(x=>x.day===day)
  const comfort=old?.comfort??2
  const slider='<output id="comfort-value" for="comfort">'+comfortLabels()[comfort]+'</output><input id="comfort" type="range" min="0" max="4" value="'+comfort+'" name="comfort" oninput="el(\'comfort-value\').value=comfortLabels()[this.value];this.setAttribute(\'aria-valuetext\',comfortLabels()[this.value])" aria-valuetext="'+comfortLabels()[comfort]+'">'
  form(tr('Body check-in','শারীরিক চেক-ইন'),'<div class="field"><label for="comfort">'+tr('Physical comfort','শারীরিক স্বাচ্ছন্দ্য')+'</label>'+slider+'</div>'+
    field(tr('Energy level','শক্তির মাত্রা'),'<select name="energy">'+energyLabels().map((s,i)=>'<option value="'+i+'" '+((old?.energy??1)===i?'selected':'')+'>'+s+'</option>').join('')+'</select>')+
    field(tr('Anxiety','উদ্বেগ'),'<select name="anxiety">'+options(['Unspecified','Low','Moderate','High'],old?.anxiety)+'</select>')+field(tr('Appetite','ক্ষুধা'),'<select name="appetite">'+options(['Unspecified','Lower than usual','Usual','Higher than usual'],old?.appetite)+'</select>')+field(tr('Physical sensations or notes','শারীরিক অনুভূতি বা নোট'),'<textarea name="note" maxlength="1200">'+esc(old?.note)+'</textarea>')+localNote(),tr('Save check-in','সংরক্ষণ'),f=>{
      state.bodyLogs=[...state.bodyLogs.filter(x=>x.day!==day),{day,comfort:Number(f.get('comfort')),energy:Number(f.get('energy')),anxiety:f.get('anxiety'),appetite:f.get('appetite'),note:f.get('note').trim()}]
      finish(tr('Body check-in saved','শারীরিক চেক-ইন সংরক্ষিত হয়েছে'))
    })
}

