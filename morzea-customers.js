/* MORZEA V9 - customer account, saved bag and explicit preferences. */
(() => {
'use strict';
const $=s=>document.querySelector(s), ar=()=>document.documentElement.lang==='ar';
const t=(en,arabic)=>ar()?arabic:en;
const allowRegistration=window.MORZEA_CONFIG?.customer?.registrationEnabled===true;
const ownerKey='morzea-cart-owner-v9',dirtyKey='morzea-cart-dirty-v9',seenKey='morzea-cart-seen-v9',transferKey='morzea-guest-transfer-v9',newsKey='morzea-news-consent-v9';
const valid=c=>Object.fromEntries(['01:250g','01:150g'].map(k=>[k,Math.min(99,Math.max(0,Math.trunc(Number(c?.[k])||0)))]).filter(([,q])=>q));
const fromRow=r=>valid({'01:250g':r?.qty_250,'01:150g':r?.qty_150});
const merge=(a,b)=>valid({'01:250g':Math.max(a['01:250g']||0,b['01:250g']||0),'01:150g':Math.max(a['01:150g']||0,b['01:150g']||0)});
const single=v=>Array.isArray(v)?v[0]:v;
const cart=()=>valid(window.MORZEA_CART.get()),setCart=c=>window.MORZEA_CART.replace(valid(c));
let client=null,user=null,ready=false,seq=0,prefs=null,queue=Promise.resolve(),pendingGuest=null,seen={a:false,b:false},change=0,loading=null,guestRequest=null;
function status(message,error=false){const el=$('#morzeaCustomerStatus');el.textContent=message;el.dataset.error=String(error);}
function cartStatus(message){$('#morzeaCartStatus').textContent=message;}
function fail(e){console.warn('[MORZEA customer]',e?.message||e);status(t('Unable to complete this request. Please try again.','تعذر إتمام الطلب. يرجى المحاولة مرة أخرى.'),true);}
function storageSeen(){try{return JSON.parse(localStorage.getItem(seenKey)||'{}')}catch{return {}}}
function remember(c){seen={a:!!(seen.a||c['01:250g']),b:!!(seen.b||c['01:150g'])};localStorage.setItem(seenKey,JSON.stringify(seen));}
function syncCart(){
 if(!ready||!user)return Promise.resolve();
 const id=user.id,generation=seq,c=cart(),version=change;remember(c);const history={...seen};
 localStorage.setItem(ownerKey,id);localStorage.setItem(dirtyKey,'1');
 queue=queue.catch(()=>{}).then(async()=>{
  if(generation!==seq||user?.id!==id)return;
  const {error}=await client.rpc('morzea_save_customer_cart',{p_qty_250:c['01:250g']||0,p_qty_150:c['01:150g']||0,p_seen_250:history.a,p_seen_150:history.b});
  if(generation!==seq||user?.id!==id)return;
  if(error){cartStatus(t('Saved on this device; cloud sync pending.','محفوظة على جهازك؛ لم تكتمل المزامنة.'));throw error;}
  if(version===change){localStorage.removeItem(dirtyKey);cartStatus(t('Your bag is saved.','تم حفظ سلتك.'));}
 });
 return queue;
}
function cartChanged(){change++;remember(cart());localStorage.setItem(dirtyKey,'1');syncCart().catch(fail);}
async function readPrefs(id,generation){
 const {data,error}=await client.from('morzea_customer_preferences').select('member,newsletter,loyalty').eq('user_id',id).maybeSingle();
 if(generation!==seq)return;if(error)throw error;prefs=data;
 if(!prefs){const r=await client.rpc('morzea_save_customer_preferences',{p_newsletter:false,p_loyalty:false});if(generation!==seq)return;if(r.error)throw r.error;prefs=single(r.data);}
}
function loadUser(next){
 if(!next)return Promise.resolve();
 if(loading?.id===next.id)return loading.promise;
 const ticket={id:next.id,promise:null};loading=ticket;
 ticket.promise=loadUserImpl(next).finally(()=>{if(loading===ticket)loading=null;});return ticket.promise;
}
async function loadUserImpl(next){
 if(user?.id===next.id&&ready){user=next;if(!next.is_anonymous&&!prefs){await readPrefs(next.id,seq);render();}return;}
 const generation=++seq,oldOwner=localStorage.getItem(ownerKey),local=cart(),localDirty=localStorage.getItem(dirtyKey)==='1',localSeen=storageSeen();
 ready=false;user=next;prefs=null;guestRequest=null;
 if(oldOwner&&oldOwner!==next.id){setCart({});seen={a:false,b:false};localStorage.removeItem(dirtyKey);localStorage.removeItem(seenKey);}
 const version=change;
 const {data,error}=await client.from('morzea_customer_carts').select('qty_250,qty_150,seen_250,seen_150').eq('user_id',next.id).maybeSingle();
 if(generation!==seq)return;
 if(error){cartStatus(t('Cloud sync unavailable; local bag retained.','المزامنة غير متاحة؛ تم الاحتفاظ بالسلة المحلية.'));throw error;}
 const server=fromRow(data),same=oldOwner===next.id,guest=!oldOwner?local:null;
 let savedTransfer=null;try{savedTransfer=JSON.parse(sessionStorage.getItem(transferKey)||'null')}catch{}
 const candidate=pendingGuest||savedTransfer;
 const transfer=!next.is_anonymous&&candidate?.email===next.email?.toLowerCase()&&Date.now()-candidate.time<86400000?candidate:null;
 const changedDuringLoad=change!==version;
 const merged=changedDuringLoad?merge(server,cart()):transfer?merge(server,transfer.cart):same&&localDirty?local:guest?merge(server,guest):server;
 seen={a:!!(data?.seen_250||(same||!oldOwner?localSeen.a:false)||transfer?.seen?.a),b:!!(data?.seen_150||(same||!oldOwner?localSeen.b:false)||transfer?.seen?.b)};
 remember(merged);setCart(merged);localStorage.setItem(ownerKey,next.id);ready=true;
 if(transfer||guest||same&&localDirty||changedDuringLoad||(!data&&Object.keys(merged).length))await syncCart();
 else {localStorage.removeItem(dirtyKey);cartStatus(t('Your bag is saved.','تم حفظ سلتك.'));}
 if(generation!==seq)return;
 if(!next.is_anonymous){pendingGuest=null;sessionStorage.removeItem(transferKey);await readPrefs(next.id,generation);if(generation!==seq)return;await finishNewsConsent(next,generation);}
 else {const {data,error}=await client.from('morzea_customer_waitlist').select('email,membership_interest,newsletter_interest,loyalty_interest,status').eq('user_id',next.id).maybeSingle();if(generation!==seq)return;if(error)throw error;guestRequest=data;fillWaitlist();}
 render();
}
async function finishNewsConsent(u,generation){
 const email=sessionStorage.getItem(newsKey);
 if(!email||!u.email_confirmed_at||u.email?.toLowerCase()!==email||generation!==seq)return;
 const {data,error}=await client.rpc('morzea_save_customer_preferences',{p_newsletter:true,p_loyalty:!!prefs?.loyalty});if(error)throw error;
 if(generation!==seq)return;prefs=single(data);sessionStorage.removeItem(newsKey);status(t('Newsletter preference saved.','تم حفظ تفضيل الاشتراك بالأخبار.'));
}
function fillWaitlist(){
 $('#morzeaInterestEmail').value=guestRequest?.email||'';
 $('#morzeaInterestMember').checked=!!guestRequest?.membership_interest;
 $('#morzeaInterestNews').checked=!!guestRequest?.newsletter_interest;
 $('#morzeaInterestLoyalty').checked=!!guestRequest?.loyalty_interest;
}
async function saveWaitlist(email,member,news,loyalty){
 if(!ready||!user?.is_anonymous){status(t('Guest connection is not ready. Please retry.','اتصال الزائر غير جاهز؛ يرجى المحاولة.'),true);return;}
 if(!member&&!news&&!loyalty){status(t('Select at least one interest.','اختر اهتمامًا واحدًا على الأقل.'),true);return;}
 try{
  const generation=seq;
  const {data,error}=await client.rpc('morzea_save_customer_waitlist',{p_email:email,p_membership:member,p_newsletter:news,p_loyalty:loyalty});
  if(error)throw error;if(generation!==seq)return;
  guestRequest=single(data);fillWaitlist();render();
  status(t('Interest saved. Email verification is pending; no subscription is active yet.','تم حفظ طلب الاهتمام. التحقق من البريد قيد الانتظار؛ لم يتفعّل الاشتراك بعد.'));
 }catch(e){fail(e);}
}
async function withdrawWaitlist(){
 if(!ready||!user?.is_anonymous||!guestRequest)return;
 try{const generation=seq;const {error}=await client.from('morzea_customer_waitlist').delete().eq('user_id',user.id);if(error)throw error;if(generation!==seq)return;guestRequest=null;fillWaitlist();render();status(t('Interest withdrawn.','تم سحب طلب الاهتمام.'));}catch(e){fail(e);}
}
function render(){
 const signed=!!user&&!user.is_anonymous;
 $('#morzeaAccountLabel').textContent=signed?t('My account','حسابي'):t('Join / Sign in','العضوية / الدخول');
 $('#morzeaAccountTitle').textContent=t('MORZÉA MEMBERSHIP','عضوية MORZÉA');
 $('#morzeaAuthForm').hidden=signed;$('#morzeaMemberPanel').hidden=!signed;
 $('#morzeaAccountEmailLabel').textContent=t('Email','البريد الإلكتروني');
 $('#morzeaPasswordLabel').textContent=t('Password','كلمة المرور');
 $('#morzeaSignIn').textContent=t('Sign in','تسجيل الدخول');
 $('#morzeaRegister').textContent=t('Create account','إنشاء حساب');
 $('#morzeaRegister').disabled=!allowRegistration;
 $('#morzeaRegistrationNote').hidden=allowRegistration;
 $('#morzeaRegistrationNote').textContent=t('Verified membership registration is coming soon. Existing members can sign in.','تسجيل العضويات المؤكدة قريبًا. يمكن للأعضاء الحاليين تسجيل الدخول.');
 $('#morzeaGuestInterest').hidden=signed;
 $('#morzeaInterestTitle').textContent=t('Private list / Register interest','القائمة الخاصة / تسجيل الاهتمام');
 $('#morzeaInterestEmailLabel').textContent=t('Email','البريد الإلكتروني');
 $('#morzeaInterestMemberLabel').textContent=t('Membership','العضوية');
 $('#morzeaInterestNewsLabel').textContent=t('News and releases','الأخبار والإصدارات');
 $('#morzeaInterestLoyaltyLabel').textContent=t('Loyalty programme','برنامج الولاء');
 $('#morzeaInterestPrivacy').textContent=t('We save your bag and selected interests with your email. This request is pending verification; no marketing messages are sent until verified. You may withdraw it here.','نحفظ سلتك واهتماماتك المختارة مع بريدك. الطلب بانتظار التحقق، ولا تُرسل رسائل تسويقية قبل التحقق. يمكنك سحب الطلب هنا.');
 $('#morzeaSaveInterest').textContent=t('Save interest','حفظ طلب الاهتمام');
 $('#morzeaWithdrawInterest').textContent=t('Withdraw request','سحب الطلب');
 $('#morzeaWithdrawInterest').hidden=!guestRequest;
 $('#morzeaInterestStatus').textContent=guestRequest?t('PENDING VERIFICATION','بانتظار التحقق'):'';
 $('#morzeaSaveInterest').disabled=!ready||!user?.is_anonymous;
 $('#morzeaSignOut').textContent=t('Sign out','تسجيل الخروج');
 $('#morzeaSavePrefs').textContent=t('Save preferences','حفظ التفضيلات');
 $('#morzeaMemberEmail').textContent=signed?(user.email||''):'';
 $('#morzeaNewsLabel').textContent=t('Receive brand news and launch updates','تلقي أخبار العلامة وإطلاقاتها');
 $('#morzeaLoyaltyLabel').textContent=t('Join the loyalty programme','الانضمام إلى برنامج الولاء');
 $('#morzeaNewsletterConsentLabel').textContent=t('I want to receive MORZÉA news by email','أوافق على تلقي أخبار MORZÉA عبر البريد');
 $('#morzeaMemberNote').textContent=t('Membership preferences are saved. Rewards, email campaigns and online payment are not yet active.','تُحفظ تفضيلات العضوية. المكافآت والحملات البريدية والدفع الإلكتروني غير مفعّلة بعد.');
 $('#morzeaHistory').textContent=t('Saved product interests: ','سجل المنتجات المحفوظة: ')+([seen.a?'250g':'',seen.b?'150g':''].filter(Boolean).join(' / ')||t('None yet','لا يوجد بعد'));
 $('#morzeaSavePrefs').disabled=!signed||!prefs;
 if(signed&&prefs){$('#morzeaNewsOpt').checked=!!prefs.newsletter;$('#morzeaLoyaltyOpt').checked=!!prefs.loyalty;}
}
function openAccount(){window.closeAll?.();render();const d=$('#morzeaAccount');if(!d.open)d.showModal();}
async function authSubmit(e){
 e.preventDefault();
 if(!client||!ready){status(t('Service is not ready. Try again.','الخدمة غير جاهزة؛ حاول مجددًا.'),true);return;}
 const email=$('#morzeaAccountEmail').value.trim().toLowerCase(),password=$('#morzeaPassword').value,register=e.submitter?.id==='morzeaRegister';
 if(register&&!allowRegistration){status(t('New registration is coming soon.','التسجيل الجديد قريبًا.'),true);return;}
 if(register&&password.length<10){status(t('Use at least 10 characters.','استخدم 10 أحرف على الأقل.'),true);return;}
 if(user?.is_anonymous){await syncCart().catch(()=>{});pendingGuest={cart:cart(),seen:{...seen},email,time:Date.now()};sessionStorage.setItem(transferKey,JSON.stringify(pendingGuest));}
 const buttons=$('#morzeaAuthForm').querySelectorAll('button');buttons.forEach(b=>b.disabled=true);
 try{
  const r=register?await client.auth.signUp({email,password,options:{emailRedirectTo:location.origin+location.pathname}}):await client.auth.signInWithPassword({email,password});
  if(r.error)throw r.error;
  $('#morzeaPassword').value='';
  if(!r.data.session){status(t('Check your email to confirm your account, then sign in.','تحقق من بريدك لتأكيد الحساب، ثم سجّل الدخول.'));return;}
  await loadUser(r.data.session.user);status(t('Signed in. Your bag is linked to your account.','تم تسجيل الدخول وربط سلتك بحسابك.'));
 }catch(e){pendingGuest=null;sessionStorage.removeItem(transferKey);fail(e);}finally{buttons.forEach(b=>b.disabled=false);$('#morzeaRegister').disabled=!allowRegistration;}
}
async function savePrefs(){
 if(!ready||!user||user.is_anonymous||!prefs)return;
 try{const generation=seq;const {data,error}=await client.rpc('morzea_save_customer_preferences',{p_newsletter:$('#morzeaNewsOpt').checked,p_loyalty:$('#morzeaLoyaltyOpt').checked});if(error)throw error;if(generation!==seq)return;prefs=single(data);render();status(t('Preferences saved.','تم حفظ التفضيلات.'));}catch(e){fail(e);}
}
async function signOut(){
 try{await syncCart();const {error}=await client.auth.signOut({scope:'local'});if(error)throw error;resetUser();const res=await client.auth.signInAnonymously();if(res.error)throw res.error;await loadUser(res.data.user);status(t('Signed out.','تم تسجيل الخروج.'));}catch(e){fail(e);}
}
function resetUser(){
 ++seq;loading=null;ready=false;user=null;prefs=null;pendingGuest=null;guestRequest=null;seen={a:false,b:false};setCart({});fillWaitlist();
 for(const k of [ownerKey,dirtyKey,seenKey])localStorage.removeItem(k);
 sessionStorage.removeItem(newsKey);sessionStorage.removeItem(transferKey);render();
}
async function subscribe(e){
 e.preventDefault();const email=$('#news input[type=email]').value.trim().toLowerCase();if(!$('#morzeaNewsletterConsent').checked)return;
 sessionStorage.setItem(newsKey,email);openAccount();
 if(user&&!user.is_anonymous){try{if(user.email?.toLowerCase()!==email||!user.email_confirmed_at){status(t('Use your confirmed account email to subscribe.','استخدم البريد المؤكد لحسابك للاشتراك.'),true);return;}await finishNewsConsent(user,seq);render();}catch(e){fail(e);}}
 else{
  sessionStorage.removeItem(newsKey);
  const same=guestRequest?.email===email;
  await saveWaitlist(email,!!(same&&guestRequest.membership_interest),true,!!(same&&guestRequest.loyalty_interest));
 }
}
function start(){
 if(client)return;client=window.MORZEA_SUPABASE?.client;if(!client)return;
 client.auth.onAuthStateChange((event,session)=>{if(event==='SIGNED_OUT'){resetUser();return;}if(session?.user)setTimeout(()=>loadUser(session.user).catch(fail),0);});
 client.auth.getSession().then(({data,error})=>{if(error)throw error;if(data.session?.user)return loadUser(data.session.user);}).catch(fail);
}
function init(){
 $('#morzeaAccountButton').addEventListener('click',openAccount);$('#morzeaAccountClose').addEventListener('click',()=>$('#morzeaAccount').close());
 $('#morzeaAuthForm').addEventListener('submit',authSubmit);$('#morzeaSavePrefs').addEventListener('click',savePrefs);$('#morzeaSignOut').addEventListener('click',signOut);
 $('#morzeaWaitlistForm').addEventListener('submit',e=>{e.preventDefault();saveWaitlist($('#morzeaInterestEmail').value.trim().toLowerCase(),$('#morzeaInterestMember').checked,$('#morzeaInterestNews').checked,$('#morzeaInterestLoyalty').checked);});
 $('#morzeaWithdrawInterest').addEventListener('click',withdrawWaitlist);
 $('#news').addEventListener('submit',subscribe);$('#morzeaSaveBag').addEventListener('click',()=>{syncCart().catch(fail);openAccount();});
 window.addEventListener('morzea:cart-change',cartChanged);window.addEventListener('morzea:supabase-ready',start);window.addEventListener('online',()=>syncCart().catch(fail));
 new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});render();if(window.MORZEA_SUPABASE?.ready)start();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();