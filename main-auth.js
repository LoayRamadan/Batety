import {initializeApp,getApps,getApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,signOut,setPersistence,browserLocalPersistence} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {firebaseConfig,people} from './firebase-config.js';

const app=getApps().length?getApp():initializeApp(firebaseConfig);
const auth=getAuth(app);
const $=id=>document.getElementById(id);
const form=$('passcodeForm'),lockScreen=$('lockScreen'),content=$('mainContent'),error=$('unlockError'),loginButton=$('loginSubmit'),logoutButton=$('mainSignOut');
let open=false,transition=null;
function showMessage(text){error.textContent=text;error.classList.toggle('hidden',!text)}
function allowed(user){return !!user&&[people?.loay?.uid,people?.esraa?.uid].includes(user.uid)&&!String(user.uid).startsWith('REPLACE_')}
function showSite(){if(open)return;open=true;clearTimeout(transition);logoutButton.hidden=false;lockScreen.classList.add('opacity-0','pointer-events-none');transition=setTimeout(()=>{if(!open)return;lockScreen.style.display='none';content.classList.remove('opacity-0');if(typeof window.spawnHeartBurst==='function')window.spawnHeartBurst()},700)}
function showLogin(){open=false;clearTimeout(transition);logoutButton.hidden=true;content.classList.add('opacity-0');lockScreen.style.display='';lockScreen.classList.remove('opacity-0','pointer-events-none');$('passcodeInput').value='';const audio=$('bgAudio');if(audio)audio.pause();}
// Firebase restores the signed-in user when returning from gallery, letters, or surprises.
onAuthStateChanged(auth,async user=>{if(allowed(user)){showMessage('');showSite()}else{showLogin();if(user){showMessage('الحساب ده مش من الحسابات المسموح بيها.');await signOut(auth)}}},()=>{showLogin();showMessage('تعذر التحقق من تسجيل الدخول. راجعي الاتصال بالإنترنت.')});
form.addEventListener('submit',async e=>{e.preventDefault();if(loginButton.disabled)return;loginButton.disabled=true;showMessage('جاري تسجيل الدخول...');try{await setPersistence(auth,browserLocalPersistence);const result=await signInWithEmailAndPassword(auth,$('loginEmail').value.trim(),$('passcodeInput').value);if(!allowed(result.user)){await signOut(auth);showMessage('الحساب ده مش من الحسابات المسموح بيها.')}}catch(e){showMessage('الدخول فشل. اتأكدي من الإيميل وكلمة السر.')}finally{loginButton.disabled=false}});
logoutButton.addEventListener('click',async()=>{logoutButton.disabled=true;try{await signOut(auth);showLogin();showMessage('تم تسجيل الخروج ❤️')}catch(e){showMessage('تعذر تسجيل الخروج. حاولي تاني.')}finally{logoutButton.disabled=false}});
