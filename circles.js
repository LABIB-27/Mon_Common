const topics=['Small wins','Study stress','Daily life']
const activities=[
  ['Peer-support circle','Peer session','Friday · 17:00','Peer hosts'],
  ['A week of small wins','Wellness challenge','Monday · 09:00','Community hosts'],
  ['Study and rest','Group discussion','Wednesday · 18:00','Student circle'],
  ['Getting ready for a care visit','Professional workshop','Saturday · 11:00','Demo clinician']
]
const reviewedMessages=['Taking a short break helped me today.','I would appreciate a listening ear.','I made time for a walk today.']
let topicFilter='All'
const otherPosts=()=>readJSON('mc-peer-posts',[]).filter(x=>x.owner!==uid()&&x.reviewed)
const initials=n=>String(n||'?').split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase()
function relTime(id){
  if(id<1e12)return tr('Sample post','নমুনা পোস্ট')
  const m=Math.floor((Date.now()-id)/60000),h=Math.floor(m/60)
  if(m<1)return tr('Just now','এইমাত্র')
  if(m<60)return tr(m+' min ago',m+' মিনিট আগে')
  if(h<24)return tr(h+(h===1?' hour ago':' hours ago'),h+' ঘণ্টা আগে')
  return new Date(id).toLocaleDateString(bn()?'bn':'en',{day:'numeric',month:'short'})
}

Object.assign(glyphs,{'thumbs-up':'<path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/>','flag':'<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>','more':'<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>'})
const avatarHue=n=>{let h=0;for(const c of String(n||''))h=(h*31+c.charCodeAt(0))%5;return h}
const avatar=(name,own,cls='')=>own&&state.photo?'<img class="avatar-sm '+cls+'" src="'+esc(state.photo)+'" alt="">':'<span class="avatar-sm av'+avatarHue(name)+' '+cls+'" aria-hidden="true">'+esc(initials(name))+'</span>'
const likesFor=id=>readJSON('mc-likes',[]).filter(l=>l.post===id)
function toggleSupport(id){
  const all=readJSON('mc-likes',[]),has=all.some(l=>l.post===id&&l.owner===uid())
  writeJSON('mc-likes',has?all.filter(l=>!(l.post===id&&l.owner===uid())):[...all,{post:id,owner:uid()}]);render()
}
function focusReply(id){const s=el('reply-'+id);if(s)s.focus()}

function groupHeader(){
  return '<section class="card group-head"><div class="cover" aria-hidden="true"><i></i><i></i></div><div class="group-info"><div><h1>'+tr('Mon Commons — Safe Peer Community','মন কমন্স — নিরাপদ সহায়ক কমিউনিটি')+'</h1><p class="muted">'+ic('lock-keyhole')+tr('Visible to local community profiles after review','পর্যালোচনার পর স্থানীয় কমিউনিটি প্রোফাইলে দেখা যায়')+'</p></div><div class="avstack" aria-hidden="true">'+['Nila','Rafi','Mim','Sara'].map(n=>avatar(n,false)).join('')+'</div></div></section>'
}
function composer(){
  return '<section class="card composer"><form onsubmit="return submitInline(event)"><div class="composer-top">'+avatar(state.name,true)+'<textarea id="inline-body" name="body" required maxlength="1200" aria-label="'+tr('Your message','আপনার বার্তা')+'" placeholder="'+tr('What’s on your mind, '+esc(state.name)+'? Share your experience and the support you need…',esc(state.name)+', আপনার মনে কী চলছে? অভিজ্ঞতা ও কোন সহায়তা চান জানান…')+'"></textarea></div>'+
    '<div class="starters"><small>'+tr('Reviewed starters','পর্যালোচিত শুরুর বার্তা')+'</small>'+reviewedMessages.map((m,i)=>'<button type="button" class="fchip" onclick="fillStarter('+i+')">'+esc(m)+'</button>').join('')+'</div>'+
    '<div class="composer-row"><select name="topic" aria-label="'+tr('Topic','বিষয়')+'">'+options(topics)+'</select><select name="kind" aria-label="'+tr('Support wanted','কী ধরনের সহায়তা চান')+'">'+options(pref,'Emotional support')+'</select><button class="primary">'+ic('send')+tr('Post Safely','নিরাপদে পোস্ট করুন')+'</button></div>'+
    '<p class="muted">'+tr('Reviewed starters publish to the local feed. Custom text stays in your private preview until reviewed. Clinicians see posts only in summaries you approve.','পর্যালোচিত বার্তা স্থানীয় ফিডে প্রকাশ হয়। নিজের লেখা পর্যালোচনার আগে শুধু আপনি দেখতে পান। চিকিৎসক কেবল আপনার অনুমোদিত সারাংশে পোস্ট দেখেন।')+'</p></form></section>'
}
function fillStarter(i){const t=el('inline-body');t.value=reviewedMessages[i];t.focus()}
function submitInline(e){e.preventDefault();const d=Object.fromEntries(new FormData(e.target));if(!d.body.trim())return false;savePost(d);return false}
function filterBar(){
  return '<div class="filterbar" role="toolbar" aria-label="'+tr('Filter posts','পোস্ট ফিল্টার')+'">'+['All',...pref].map(k=>'<button class="fchip" aria-pressed="'+(filter===k)+'" onclick="filter=\''+k+'\';render()">'+k+'</button>').join('')+
    '<span class="filter-end"><select aria-label="'+tr('Topic','বিষয়')+'" onchange="topicFilter=this.value;render()">'+options(['All',...topics],topicFilter)+'</select>'+btn('Hidden topics','chooseHidden()','subbtn')+'</span></div>'
}
function commentRows(id){
  return [...((state.replies||{})[id]||[]).map(body=>({name:state.name,body,own:true})),...readJSON('mc-comments',[]).filter(c=>c.post===id).map(c=>({...c,own:c.owner===uid()}))]
}
function postCard(x){
  const own=x.own,likes=likesFor(x.id),liked=likes.some(l=>l.owner===uid()),rows=commentRows(x.id)
  const stats=(likes.length||rows.length)?'<div class="post-stats"><span>'+(likes.length?'<i class="react-dot">'+ic('heart')+'</i>'+likes.length:'')+'</span>'+(rows.length?'<button class="text-action" onclick="focusReply('+x.id+')">'+rows.length+' '+tr(rows.length===1?'comment':'comments','মন্তব্য')+'</button>':'')+'</div>':''
  return '<article class="card post"><div class="post-head">'+avatar(x.name,own)+'<div class="post-who"><strong>'+esc(x.name)+(own?' · '+tr('You','আপনি'):'')+'</strong><small>'+relTime(x.id)+' · '+esc(x.topic)+'</small></div>'+
    (own?'<div class="post-menu">'+btn('Edit','composePost('+x.id+')','text-action')+btn('Delete','deletePostPrompt('+x.id+')','text-action')+'</div>'
        :'<button class="iconbtn flag" aria-label="'+tr('Report and hide','রিপোর্ট করে লুকান')+'" title="'+tr('Report and hide','রিপোর্ট করে লুকান')+'" onclick="flagPost('+x.id+')">'+ic('flag')+'</button>')+'</div>'+
    '<p class="post-body">'+esc(x.body)+'</p><div class="post-tags"><span class="kind-badge">'+ic('heart-handshake')+esc(x.kind)+'</span></div>'+
    (own&&!x.reviewed?'<p class="pending">'+ic('lock-keyhole')+tr('Private preview · awaiting moderation','ব্যক্তিগত প্রিভিউ · পর্যালোচনার অপেক্ষায়')+'</p>':'')+
    stats+
    '<div class="post-actions"><button class="act'+(liked?' on':'')+'" aria-pressed="'+liked+'" onclick="toggleSupport('+x.id+')">'+ic('heart')+tr('Support','সমর্থন')+'</button><button class="act" onclick="focusReply('+x.id+')">'+ic('message-circle')+tr('Comment','মন্তব্য')+'</button></div>'+
    (rows.length?'<div class="replies">'+rows.map(c=>'<div class="comment">'+avatar(c.name,c.own)+'<div class="bubble"><strong>'+esc(c.name)+'</strong><span>'+esc(c.body)+'</span></div></div>').join('')+'</div>':'')+
    '<div class="replybar">'+avatar(state.name,true)+'<select id="reply-'+x.id+'" aria-label="'+tr('Supportive reply','সহায়ক উত্তর')+'"><option value="">'+tr('Write a supportive reply…','একটি সহায়ক উত্তর বেছে নিন…')+'</option>'+options(approvedReplies)+'</select><button class="iconbtn send" aria-label="'+tr('Reply','উত্তর দিন')+'" onclick="postReply('+x.id+')">'+ic('send')+'</button></div></article>'
}
function circles(){
  const mine=state.posts.map(x=>({...x,own:true})),list=[...mine,...otherPosts(),samplePost].filter(x=>!state.hiddenPosts.includes(x.id)&&!state.hiddenTopics.includes(x.topic)&&(topicFilter==='All'||x.topic===topicFilter)&&(filter==='All'||x.kind===filter))
  return '<div class="community-layout"><div class="community-main">'+groupHeader()+composer()+filterBar()+(list.map(postCard).join('')||card('<p class="desc">'+tr('No matching posts.','কোনো মিল পাওয়া যায়নি।')+'</p>'))+'</div><div class="community-side" role="complementary" aria-label="'+tr('Community tools','কমিউনিটি টুল')+'">'+communitySuggestion()+buddyPanel()+activitiesPanel()+'</div></div>'
}
function communitySuggestion(){
  const label=eyebrow('sparkles','AI community suggestions')
  if(state.suggestionsOff)return '<section class="card ai-card">'+label+btn('Enable suggestions','toggleSuggestions()','subbtn')+'</section>'
  const s=topSuggestion()
  if(!s)return '<section class="card ai-card">'+label+'<p class="desc">'+tr('No more suggestions.','আর কোনো পরামর্শ নেই।')+'</p>'+btn('Reset suggestions','state.hiddenSuggestions=[];save();render()','subbtn')+'</section>'
  return '<section class="card ai-card"><div class="head">'+label+(s?btn('Dismiss',"dismissSuggestion('"+s.id+"')",'text-action'):'')+'</div><p class="desc">'+(s.matches.length?tr('Based on your interest in '+esc(s.matches[0])+' (suggestion only, not a diagnosis):','আপনার আগ্রহের ভিত্তিতে: '+esc(s.matches[0])+' (শুধু পরামর্শ, রোগনির্ণয় নয়):'):tr('A starting point (suggestion only, not a diagnosis):','শুরুর একটি পরামর্শ (শুধু পরামর্শ, রোগনির্ণয় নয়):'))+'</p><div class="ai-item"><strong>'+s.title+'</strong><p>'+s.type+'</p>'+btn(suggestionAction(s),s.act,'primary')+'</div>'+btn('Turn off suggestions','toggleSuggestions()','text-action')+'</section>'
}
function activitiesPanel(){
  return '<section class="card"><div class="side-title">'+ic('calendar-days')+'<h2>'+tr('Community Activities & Workshops','কমিউনিটি কার্যক্রম ও ওয়ার্কশপ')+'</h2></div><p class="desc">Sample schedule · Dhaka time</p>'+activities.map(([name,type,time,host],i)=>'<article class="mini-card"><span class="mini-tag">'+type+'</span><h3>'+name+'</h3><p class="muted">'+time+' · '+host+' · '+(state.events.includes(i)?'You joined':'Open to join')+'</p>'+roster(i)+btn(state.events.includes(i)?'Leave activity':'Join activity','joinEvent('+i+')',state.events.includes(i)?'subbtn':'outline-btn')+'</article>').join('')+'</section>'
}
function joinEvent(i){state.events=state.events.includes(i)?state.events.filter(x=>x!==i):[...state.events,i];state.joined=state.events.includes(0);syncRoster(i);finish('Participation updated')}
function chooseHidden(){form('Hide topics',topics.map(t=>'<label class="checked"><input type="checkbox" name="topic" value="'+t+'" '+(state.hiddenTopics.includes(t)?'checked':'')+'>'+t+'</label>').join(''),'Apply',f=>{state.hiddenTopics=f.getAll('topic');finish('Topic preferences saved')})}
function savePost(data,id){
  const x={...data,id:id||Date.now(),name:state.name,owner:uid()};x.reviewed=reviewedMessages.includes(x.body.trim())
  state.posts=[x,...state.posts.filter(y=>y.id!==id)]
  const pool=readJSON('mc-peer-posts',[]).filter(y=>y.id!==id||y.owner!==uid())
  writeJSON('mc-peer-posts',x.reviewed?[x,...pool]:pool);filter='All';topicFilter='All';finish(x.reviewed?'Published to local feed':'Private preview saved')
}
function composePost(id){
  const old=state.posts.find(x=>x.id===id)
  form('Community post',field('Topic','<select name="topic">'+options(topics,old?.topic)+'</select>')+field('Support wanted','<select name="kind">'+options(pref,old?.kind)+'</select>')+field('Reviewed starting message','<select onchange="if(this.value)el(\'message\').value=this.value"><option value="">Choose or write your own</option>'+options(reviewedMessages)+'</select>')+field('Message','<textarea id="message" required maxlength="1200" name="body">'+esc(old?.body)+'</textarea>')+'<p class="muted">Reviewed messages enter the local community feed. Your custom message stays in your private preview until reviewed.</p>','Save post',f=>savePost(Object.fromEntries(f),id))
}
function deletePostPrompt(id){dialog('Delete your post?',btn('Delete post','deletePost('+id+')','primary'))}
function deletePost(id){writeJSON('mc-peer-posts',readJSON('mc-peer-posts',[]).filter(x=>!(x.id===id&&x.owner===uid())));state.posts=state.posts.filter(x=>x.id!==id);finish('Post deleted')}
function flagPost(id){form('Report post',field('Reason','<select name="reason">'+options(['Unsafe content','Harassment','Privacy concern','Other'])+'</select>'),'Report and hide',f=>{state.hiddenPosts.push(id);state.reports.push({id,reason:f.get('reason'),at:Date.now()});finish('Report saved and post hidden')})}
const approvedReplies=['I hear you.','Thank you for sharing.','I’m cheering you on.']
function postReply(id){
  const v=el('reply-'+id).value
  if(!v){toast(tr('Choose a reply first','আগে একটি উত্তর বেছে নিন'));return}
  writeJSON('mc-comments',[...readJSON('mc-comments',[]),{owner:uid(),name:state.name,post:id,body:v}]);save();render();toast(tr('Comment posted','মন্তব্য পোস্ট হয়েছে'))
}
const buddyLinks=()=>readJSON('mc-buddies',[])
function buddyPanel(){
  const id=uid(),links=buddyLinks().filter(x=>x.from===id||x.to===id)
  return '<section class="card"><div class="side-title">'+ic('heart-handshake')+'<h2>'+tr('Recovery Buddy System','রিকভারি বাডি সিস্টেম')+'</h2></div><p class="desc">'+tr('Mutual consent peer connections with shared wellness goals.','পারস্পরিক সম্মতিতে সুস্থতার লক্ষ্য নিয়ে সহায়ক সংযোগ।')+'</p>'+
    (links.length?links.map(x=>'<article class="mini-card"><div class="mini-row"><strong>'+esc(x.from===id?x.toLabel:x.fromLabel)+'</strong><span class="status '+(x.status==='Connected'?'ok':'')+'">'+(x.status==='Connected'?'✓ ':'')+x.status+'</span></div><p class="muted">'+esc(x.goal)+'</p><div class="line">'+(x.to===id&&x.status==='Pending'?btn('Accept',"buddyAction('"+x.id+"',true)",'primary'):'')+btn(x.status==='Connected'?'End connection':x.from===id?'Withdraw':'Decline',"buddyAction('"+x.id+"',false)",'text-action')+'</div></article>').join(''):'<p class="muted empty">'+tr('No buddy connections yet. Invite a local patient profile by email; both people choose whether to connect.','এখনও কোনো বাডি সংযোগ নেই। ইমেইলে একজন স্থানীয় রোগী প্রোফাইলকে আমন্ত্রণ জানান; দুজনেই সংযোগে সম্মতি দেবেন।')+'</p>')+
    btn('Invite buddy','inviteBuddy()','outline-btn full')+'</section>'
}
function inviteBuddy(){form('Invite a Recovery Buddy',field('Local patient email','<input type="email" required name="email">')+field('Shared goal','<input required maxlength="80" name="goal">')+'<small id="buddy-error"></small>','Send local request',f=>{const u=directory().find(x=>x.email===f.get('email').trim().toLowerCase()&&x.role==='Patient')
  if(!u||u.id===uid()||buddyLinks().some(x=>[x.from,x.to].includes(uid())&&[x.from,x.to].includes(u.id))){el('buddy-error').textContent='Choose another registered local patient with no existing connection.';return}
  writeJSON('mc-buddies',[...buddyLinks(),{id:crypto.randomUUID(),from:uid(),fromLabel:state.name,to:u.id,toLabel:u.email,goal:f.get('goal'),status:'Pending'}]);finish('Buddy request sent')
})}
function buddyAction(id,accept){const links=buddyLinks(),x=links.find(y=>y.id===id);if(!x||![x.from,x.to].includes(uid()))return;if(accept&&x.to===uid())x.status='Connected';writeJSON('mc-buddies',accept?links:links.filter(y=>y.id!==id));finish('Buddy connection updated')}


function roster(i){
  const people=readJSON('mc-activities',[]).filter(p=>p.event===i)
  return '<details><summary>Participants ('+people.length+')</summary><p>'+esc(people.map(p=>p.label).join(', ')||'No participants yet.')+'</p></details>'
}
function syncRoster(i){
  const others=readJSON('mc-activities',[]).filter(x=>x.event!==i||x.owner!==uid())
  if(state.events.includes(i))others.push({event:i,owner:uid(),label:state.name})
  writeJSON('mc-activities',others)
}
