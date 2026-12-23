import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,signOut} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {getFirestore,collection,addDoc,query,where,onSnapshot,serverTimestamp,doc,setDoc} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
import {getMessaging,getToken,onMessage,isSupported} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging.js';
import {firebaseConfig,vapidKey,people} from './firebase-config.js';

const $=id=>document.getElementById(id);
const configured=Boolean(
  firebaseConfig &&
  firebaseConfig.apiKey==='AIzaSyBlxCqXjFUSV-CBiYLObnsoMjq7b8HkyJQ' &&
  people?.loay?.uid==='lzBZDDJey8NTbWkWqSISfrVYRIp1' &&
  people?.esraa?.uid==='4XbgYI2n1tW1Q3swMvvRb95Hgy33'
);
if(!configured){$('setupWarning').hidden=false;$('loginBtn').disabled=true}

const app=initializeApp(firebaseConfig),auth=getAuth(app),db=getFirestore(app);
let user=null,other=null,unsubscribeInbox=()=>{},unsubscribeSent=()=>{},inbox=[],sent=[],active='inbox';
const myName=uid=>uid===people.loay.uid?people.loay.name:people.esraa.name;

function status(id,text){$(id).textContent=text;$(id).hidden=!text}

function render(){
  const items=active==='inbox'?inbox:sent;
  const list=$('letterList');
  list.replaceChildren();
  if(!items.length){
    const p=document.createElement('p');
    p.className='muted';
    p.textContent='مفيش جوابات هنا لسه. أول رسالة هتكون أجمل مفاجأة 💗';
    list.append(p);
    return;
  }
  items.forEach(letter=>{
    const b=document.createElement('button');
    b.className='letter-card';
    b.type='button';
    const title=document.createElement('strong');
    title.textContent='💌 '+letter.title;
    const date=document.createElement('span');
    date.textContent=(active==='inbox'?'من ':'إلى ')+(active==='inbox'?myName(letter.from):myName(letter.to))+' • '+(letter.createdAt?.toDate?.().toLocaleString('ar-EG')||'الآن');
    const preview=document.createElement('p');
    preview.textContent=letter.body.length>130?letter.body.slice(0,130)+'...':letter.body;
    b.append(title,date,preview);
    b.addEventListener('click',()=>read(letter));
    list.append(b);
  });
}

function read(letter){
  $('readTitle').textContent=letter.title;
  $('readMeta').textContent='من '+myName(letter.from)+' إلى '+myName(letter.to);
  $('readBody').textContent=letter.body;
  $('readOverlay').hidden=false;
  $('readClose').focus();
}

function watch(){
  unsubscribeInbox();
  unsubscribeSent();
  const letters=collection(db,'letters');
  const err=e=>status('notifyStatus','تعذر تحميل الجوابات: '+e.message);
  unsubscribeInbox=onSnapshot(query(letters,where('to','==',user.uid)),s=>{
    inbox=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0));
    render();
  },err);
  unsubscribeSent=onSnapshot(query(letters,where('from','==',user.uid)),s=>{
    sent=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0));
    render();
  },err);
}

function reset(){
  unsubscribeInbox();
  unsubscribeSent();
  inbox=[];
  sent=[];
  user=null;
  $('appSection').hidden=true;
  $('loginSection').hidden=false;
}

onAuthStateChanged(auth,u=>{
  if(!configured)return;
  if(!u){reset();return}
  if(u.uid!==people.loay.uid&&u.uid!==people.esraa.uid){
    reset();
    status('loginStatus','الحساب ده مش من حساباتنا المسموح بيها.');
    signOut(auth);
    return;
  }
  user=u;
  other=u.uid===people.loay.uid?people.esraa:people.loay;
  $('welcome').textContent='أهلاً يا '+myName(u.uid)+' ❤️';
  $('loginSection').hidden=true;
  $('appSection').hidden=false;
  status('loginStatus','');
  watch();
});

$('loginForm').addEventListener('submit',async e=>{
  e.preventDefault();
  $('loginBtn').disabled=true;
  status('loginStatus','جاري تسجيل الدخول...');
  try{
    await signInWithEmailAndPassword(auth,$('email').value.trim(),$('password').value);
  }catch(e){
    status('loginStatus','الدخول فشل: اتأكدي/اتأكد من الإيميل وكلمة السر.');
  }finally{
    $('loginBtn').disabled=false;
  }
});

$('logoutBtn').addEventListener('click',()=>signOut(auth));

$('letterForm').addEventListener('submit',async e=>{
  e.preventDefault();
  const currentUser=user||auth.currentUser;
  if(!currentUser||!other)return;
  const title=$('title').value.trim(),body=$('body').value.trim();
  if(!title||!body){status('sendStatus','اكتب العنوان والجواب الأول.');return}
  $('sendBtn').disabled=true;
  status('sendStatus','بنبعت الجواب...');
  try{
    await addDoc(collection(db,'letters'),{
      from:currentUser.uid,
      to:other.uid,
      title,
      body,
      createdAt:serverTimestamp()
    });
    $('letterForm').reset();
    status('sendStatus','جوابك اتبعت ووصل صندوق الرسايل ❤️');
  }catch(err){
    status('sendStatus','حصلت مشكلة في الإرسال: '+err.message);
  }finally{
    $('sendBtn').disabled=false;
  }
});

for(const [id,a] of [['inboxTab','inbox'],['sentTab','sent']]){
  $(id).addEventListener('click',()=>{
    active=a;
    $('inboxTab').setAttribute('aria-pressed',String(a==='inbox'));
    $('sentTab').setAttribute('aria-pressed',String(a==='sent'));
    render();
  });
}

$('readClose').addEventListener('click',()=>{$('readOverlay').hidden=true});
$('readOverlay').addEventListener('click',e=>{if(e.target===$('readOverlay'))$('readOverlay').hidden=true});
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('readOverlay').hidden=true});

async function registerSw(){
  const base=location.pathname.endsWith('/')?location.pathname:location.pathname+'/';
  const candidates=[base+'firebase-messaging-sw.js','/firebase-messaging-sw.js'];
  for(const swUrl of candidates){
    const check=await fetch(swUrl,{cache:'no-store'});
    if(check.ok){
      await navigator.serviceWorker.register(swUrl,{scope:base});
      return await navigator.serviceWorker.ready;
    }
  }
  throw Error('ملف firebase-messaging-sw.js مش موجود في مجلد letters أو المسار الرئيسي.');
}

$('notifyBtn').addEventListener('click',async()=>{
  const currentUser=user||auth.currentUser;
  if(!currentUser){
    status('notifyStatus','لازم تسجلي/تسجل دخول الأول.');
    return;
  }
  try{
    if(!('serviceWorker' in navigator)||!('Notification' in window)||!(await isSupported())){
      throw Error('المتصفح ده مش بيدعم إشعارات الموقع.');
    }
    const permission=await Notification.requestPermission();
    if(permission!=='granted'){
      throw Error('لازم تسمحي للإشعارات من إعدادات المتصفح.');
    }
    const registration=await registerSw();

    const messaging=getMessaging(app);
    const token=await getToken(messaging,{vapidKey,serviceWorkerRegistration:registration});
    if(!token)throw Error('ماقدرناش نجيب رمز إشعارات الجهاز.');

    let deviceId=localStorage.getItem('loveDeviceId');
    if(!deviceId){deviceId=crypto.randomUUID();localStorage.setItem('loveDeviceId',deviceId)}

    await setDoc(doc(db,'pushTokens',currentUser.uid+'_'+deviceId),{
      uid:currentUser.uid,
      token,
      updatedAt:serverTimestamp()
    });
    status('notifyStatus','الإشعارات اتفعّلت على الجهاز ده 🔔');
  }catch(e){
    status('notifyStatus','الإشعارات لم تُفعّل: '+e.message);
  }
});

if(await isSupported().catch(()=>false)){
  onMessage(getMessaging(app),async payload=>{
    const title=payload.notification?.title||'جواب جديد 💌';
    const body=payload.notification?.body||'افتحي الوارد عشان تقريه';
    status('notifyStatus',title+' • '+body);
    if(Notification.permission==='granted'){
      const reg=await navigator.serviceWorker.getRegistration();
      if(reg)reg.showNotification(title,{body});
      else new Notification(title,{body});
    }
  });
}
