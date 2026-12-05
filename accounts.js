const directoryKey='mc-local-accounts'
const readJSON=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
const writeJSON=(key,v)=>localStorage.setItem(key,JSON.stringify(v))
const uid=()=>sessionStorage.getItem('mc-session')||'guest'
const dataKey=()=>uid()==='guest'?'mon-common-v1':'mc-data-'+uid()
const directory=()=>readJSON(directoryKey,[])
const member=()=>directory().find(x=>x.id===uid())
const fmtError=msg=>{const p=el('account-error');if(p)p.textContent=msg}
function accountPanel(){
  const user=member()
  dialog(tr('Account & privacy','অ্যাকাউন্ট ও গোপনীয়তা'),localNote()+'<div class="stack">'+
    quick('user-round',esc(state.name),user?esc(user.email):'Demo profile · '+role,'profile()')+
    (user?btn('Change password','changePassword()')+btn('Sign out','signOut()','subbtn'):btn('Create local account','authForm(true)','primary')+btn('Sign in','authForm(false)','subbtn'))+
    (role==='Patient'?quick('download','Export my data','Download a JSON copy of your local records','exportData()'):'')+
    btn(user?'Delete local account':'Reset demo data','deleteAccountDialog()','subbtn urgent')+'</div>')
}
function downloadText(name,value,type='application/json'){
  const url=URL.createObjectURL(new Blob([value],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
function exportData(){downloadText('mon-common-records.json',JSON.stringify({exported:new Date().toISOString(),data:state,approvedSharing:myGrants(),accessHistory:accessHistory(),supportRequests:tickets().filter(x=>x.owner===uid()),comments:readJSON('mc-comments',[]).filter(x=>x.owner===uid()),buddyConnections:buddyLinks().filter(x=>x.from===uid()||x.to===uid())},null,2))}
async function verifier(password,salt){
  const bytes=new TextEncoder(),secret=await crypto.subtle.importKey('raw',bytes.encode(password),'PBKDF2',false,['deriveBits'])
  const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:bytes.encode(salt),iterations:180000,hash:'SHA-256'},secret,256)
  return Array.from(new Uint8Array(bits),n=>n.toString(16).padStart(2,'0')).join('')
}
function authForm(register){
  const fields=(register?field('Display name','<input name="name" required maxlength="40">')+field('Role','<select name="role">'+options(['Patient','Clinician'])+'</select>'):'')+field('Demo email','<input name="email" type="email" autocomplete="username" required>')+field('Demo password','<input name="pass" type="password" autocomplete="'+(register?'new-password':'current-password')+'" required minlength="8">')+'<p id="account-error" role="status"></p>'+localNote()
  form(register?'Create local account':'Sign in on this device',fields,register?'Create account':'Sign in',async f=>{
    try{
      const email=f.get('email').trim().toLowerCase(),accounts=directory();let u=accounts.find(a=>a.email===email)
      if(register){
        if(u)return fmtError('This email already has a local account.')
        const salt=crypto.randomUUID();u={id:crypto.randomUUID(),email,salt,password:await verifier(f.get('pass'),salt),role:f.get('role')}
        if(directory().some(x=>x.email===email))return fmtError('This email already has a local account.')
        writeJSON(directoryKey,[...directory(),u]);writeJSON('mc-data-'+u.id,{name:f.get('name').trim(),lang:'বাংলা'})
      }else if(!u||await verifier(f.get('pass'),u.salt)!==u.password)return fmtError('Check the email and password.')
      sessionStorage.setItem('mc-session',u.id);location.reload()
    }catch{fmtError('Local sign-in could not be completed.')}
  })
}
function changePassword(){
  form('Change password',field('Current password','<input required name="old" type="password">')+field('New password','<input required minlength="8" name="next" type="password">')+'<p id="account-error" role="status"></p>','Save password',async f=>{
    const u=member();if(await verifier(f.get('old'),u.salt)!==u.password)return fmtError('Current password does not match.')
    u.salt=crypto.randomUUID();u.password=await verifier(f.get('next'),u.salt);writeJSON(directoryKey,directory().map(x=>x.id===u.id?u:x));accountPanel()
  })
}
function signOut(){sessionStorage.removeItem('mc-session');location.reload()}
function deleteAccountDialog(){dialog('Delete data on this device?','<p>This removes this profile’s records, sharing grants, access history and support requests.</p><div class="actions">'+btn('Cancel','accountPanel()')+btn('Delete my data','eraseAccount()','primary')+'</div>')}
function eraseAccount(){
  const id=uid();localStorage.removeItem(dataKey());writeJSON(directoryKey,directory().filter(x=>x.id!==id))
  for(const key of ['mc-grants','mc-access','mc-support','mc-peer-posts','mc-feedback','mc-activities','mc-likes'])writeJSON(key,readJSON(key,[]).filter(x=>x.owner!==id&&x.recipient!==id))
  writeJSON('mc-comments',readJSON('mc-comments',[]).filter(x=>x.owner!==id&&!state.posts.some(p=>p.id===x.post)));writeJSON('mc-buddies',buddyLinks().filter(x=>x.from!==id&&x.to!==id));
  signOut()
}
function editProfile(){
  const user=member()
  form('Profile',field('Display name','<input name="name" required maxlength="40" value="'+esc(state.name)+'">')+field('Profile picture','<input type="file" accept="image/png,image/jpeg,image/webp" name="photo">')+
    (!user?field('Preview role','<select name="role">'+options(['Patient','Clinician','Administrator'],role)+'</select>'):'')+'<p id="account-error"></p>','Save profile',async f=>{
      const file=f.get('photo')
      if(file.size){
        if(file.size>350000||!['image/png','image/jpeg','image/webp'].includes(file.type))return fmtError('Choose a PNG, JPEG or WebP image under 350 KB.')
        state.photo=await new Promise(resolve=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.readAsDataURL(file)})
      }
      state.name=f.get('name').trim()||state.name;role=user?.role||f.get('role');save();go(role==='Patient'?'home':role==='Clinician'?'care':'admin')
    })
}


function migrateLocalRecords(){
  if(state.schema===2)return
  if(state.joined&&!state.events.includes(0)){state.events.push(0);syncRoster(0)}
  if(state.share?.length&&state.approvedReport&&!myGrants().length){
    const doc=new DOMParser().parseFromString(state.approvedReport,'text/html')
    const sections=Array.from(doc.querySelectorAll('.entry'),e=>({title:e.querySelector('strong')?.textContent||'',rows:(e.querySelector('p')?.textContent||'').split('\n')}))
    if(sections.length)writeJSON('mc-grants',[...grants(),{id:crypto.randomUUID(),owner:uid(),recipient:'demo-clinician',label:'Demo clinician',name:state.name,from:'Previous report',to:'Saved snapshot',at:Date.now(),scopes:state.share,sections}])
    if(state.lastViewed)writeJSON('mc-access',[...readJSON('mc-access',[]),{owner:uid(),recipient:'demo-clinician',label:'Demo clinician',at:state.lastViewed,action:'Previously viewed'}])
  }
  for(const r of state.requests||[])writeJSON('mc-support',[{...r,id:crypto.randomUUID(),owner:uid(),name:state.name,status:r.a?'Answered':'Open'},...tickets()])
  state.requests=[];state.share=[];state.approvedReport='';state.schema=2;save()
}

window.addEventListener('storage',e=>{
  if(e.key===directoryKey&&uid()!=='guest'&&!member())signOut()
})
