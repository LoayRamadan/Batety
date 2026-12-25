import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js';
import { people, firebaseConfig as sharedFirebaseConfig } from './firebase-config.js';
import {
  getDatabase,
  ref,
  set,
  onValue,
  runTransaction,
  get
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-database.js';
import {
  getAuth,
  onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js';

(function () {
'use strict';
const $ = id => document.getElementById(id);
const photos = Array.isArray(window.LOVE_PHOTOS) ? window.LOVE_PHOTOS : [];

// 1. Mystery Gift
const gifts = [
  'يا إسراء، وجودك بيخلي الأيام العادية أحلى بكتير ❤️',
  'عارفة إيه أحلى حاجة في الدنيا؟ إن عندنا ذكريات بنضحك عليها سوا 🥹',
  'وعد مني: كل يوم هحاول أكون أحن وأسمعك أكتر 💗',
  'إنتي من أجمل الحاجات اللي حصلتلي يا بطتي 🌹',
  'فكرة مفاجأة: نختار صورة من ألبومنا ونحكي حكايتها سوا 📸',
  'نفسي نعيش سوا مغامرات لسه ماجتش على بالنا ✨'
];
let lastGift = -1;
function chooseDifferent(items, previous) {
  if (!items.length) return -1;
  if (items.length === 1) return 0;
  let i;
  do { i = Math.floor(Math.random() * items.length); } while (i === previous);
  return i;
}
function floatHearts() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const stage = $('hearts');
  for (let i = 0; i < 13; i++) {
    const el = document.createElement('span');
    el.className = 'floating-heart';
    el.textContent = ['❤️', '💗', '💖'][i % 3];
    el.style.left = (10 + Math.random() * 80) + '%';
    el.style.top = (65 + Math.random() * 25) + '%';
    el.style.animationDelay = (Math.random() * 0.3) + 's';
    stage.append(el);
    el.addEventListener('animationend', () => el.remove(), { once: true });
  }
}
$('giftBtn')?.addEventListener('click', () => {
  lastGift = chooseDifferent(gifts, lastGift);
  $('giftResult').textContent = gifts[lastGift];$('giftBtn').classList.add('open');
  floatHearts();
  setTimeout(() => $('giftBtn').classList.remove('open'), 650);
});

// 2. Random photo from existing gallery
let lastPhoto = -1;
function showPhoto() {
  if (!photos.length) {
    $('memoryTitle').textContent = 'ضيفي ملف gallery-data.js عشان تظهر الصور';
    return;
  }
  lastPhoto = chooseDifferent(photos, lastPhoto);
  const p = photos[lastPhoto], img = $('memoryImg');
  img.hidden = true;
  $('memoryPlaceholder').hidden = false;
  $('memoryTitle').textContent = p.title || p.file;
  img.onload = () => {
    img.hidden = false;
    $('memoryPlaceholder').hidden = true;
  };
  img.onerror = () => {
    img.hidden = true;
    $('memoryPlaceholder').hidden = false;
    $('memoryPlaceholder').textContent = '📷 الصورة دي محتاجة ملفها في مجلد الموقع';
  };
  img.src = p.file;
  img.alt = p.title || 'ذكرى من ألبومنا';
}
$('memoryBtn')?.addEventListener('click', showPhoto);
showPhoto();

// 3. Date wheel
const dates = ['🎳 بولينج سوا', '🍕 خروجة مطعم', '🎬 ليلة فيلم', '🌅 نتمشى وقت الغروب', '🍦 آيس كريم', '📸 نعيد تصوير ذكرى قديمة'];
let wheelDegrees = 0, spinning = false;
$('spinBtn')?.addEventListener('click', () => {
  if (spinning) return;
  spinning = true;
  $('spinBtn').disabled = true;
  const index = Math.floor(Math.random() * dates.length);
  const target = 360 - (index * 60 + 30);
  const current = ((wheelDegrees % 360) + 360) % 360;
  const increment = (target - current + 360) % 360;
  wheelDegrees += 360 * 5 + increment;
  $('wheelResult').textContent = 'العجلة بتختار... 🎡';
  $('wheelDisc').style.transform = `rotate(${wheelDegrees}deg)`;
  const done = () => {
    $('wheelResult').textContent = 'الاختيار: ' + dates[index] + ' ❤️';
    spinning = false;
    $('spinBtn').disabled = false;
  };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) done();
  else setTimeout(done, 3600);
});

// 4. Future dreams
const STORE = 'esraa-loay-dreams-v1';
const defaults = [
  { text: 'نتفرج على الغروب سوا 🌅', done: false },
  { text: 'نجرب مطعم جديد 🍽️', done: false },
  { text: 'نطلع رحلة مميزة ✈️', done: false },
  { text: 'نعمل ألبوم صور مطبوع 📸', done: false },
  { text: 'نحقق حلم كبير بنخططله سوا 🏡', done: false }
];

const firebaseConfig = {
  ...sharedFirebaseConfig,
  databaseURL: sharedFirebaseConfig.databaseURL || 'https://batety-sync-default-rtdb.firebaseio.com/'
};

function sanitizeDreams(raw) {
  if (!Array.isArray(raw)) return null;
  return raw
    .filter(d => d && typeof d.text === 'string' && d.text.length <= 100 && typeof d.done === 'boolean')
    .slice(0, 60)
    .map(d => ({ text: d.text, done: d.done }));
}

let dreams = defaults.map(d => ({ ...d }));
try {
  const saved = JSON.parse(localStorage.getItem(STORE));
  const clean = sanitizeDreams(saved);
  if (clean) dreams = clean;
} catch {}

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const auth = getAuth(app);
const dreamsRef = ref(db, 'batety/dreams');
let suppressNextSnapshot = false;

const LOAY_UID = people?.loay?.uid || 'lzBZDDJey8NTbWkWqSISfrVYRIp1';
const ESRAA_UID = people?.esraa?.uid || '4XbgYI2n1tW1Q3swMvvRb95Hgy33';
const UID_TO_PERSON = {
  ...(LOAY_UID ? { [LOAY_UID]: 'loay' } : {}),
  ...(ESRAA_UID ? { [ESRAA_UID]: 'esraa' } : {})
};
const NAMES = { loay: 'لؤي', esraa: 'إسراء' };
let currentPerson = null;

function isLoaySignedIn() {
  const uid = auth.currentUser?.uid;
  return Boolean((uid && LOAY_UID && uid === LOAY_UID) || currentPerson === 'loay');
}

function safeParse(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback;
  } catch {
    return fallback;
  }
}

function writeLocalCache() {
  try {
    localStorage.setItem(STORE, JSON.stringify(dreams));
  } catch {
    $('dreamCount').textContent = 'تعذر الحفظ على المتصفح ده؛ التغييرات مؤقتة.';
  }
}

function saveDreams() {
  writeLocalCache();
  suppressNextSnapshot = true;
  set(dreamsRef, dreams).catch(() => {
    suppressNextSnapshot = false;
    $('dreamCount').textContent = 'تعذر المزامنة الآن؛ محفوظ مؤقتًا على الجهاز.';
  });
}

function renderDreams() {
  const grid = $('dreamItems');
  if (!grid) return;
  grid.replaceChildren();
  dreams.forEach((dream, i) => {
    const row = document.createElement('div');
    row.className = 'dream-item';
    const tick = document.createElement('input');
    tick.type = 'checkbox';
    tick.checked = dream.done;
    tick.setAttribute('aria-label', 'تحقق الحلم: ' + dream.text);
    tick.addEventListener('change', () => {
      dream.done = tick.checked;
      saveDreams();
      renderDreams();
    });
    const label = document.createElement('span');
    label.textContent = dream.text;
    if (dream.done) label.classList.add('done');
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'delete-btn';
    del.textContent = '✕';
    del.setAttribute('aria-label', 'حذف: ' + dream.text);
    del.addEventListener('click', () => {
      dreams.splice(i, 1);
      saveDreams();
      renderDreams();
    });
    row.append(tick, label, del);
    grid.append(row);
  });
  $('dreamCount').textContent = 'حققنا ' + dreams.filter(d => d.done).length + ' من ' + dreams.length + ' أحلام ❤️';
}

$('dreamForm')?.addEventListener('submit', e => {
  e.preventDefault();
  const input = $('dreamInput'), text = input.value.trim();
  if (!text || text.length > 100 || dreams.length >= 60) {
    $('dreamCount').textContent = 'اكتبي حلم من 1 لـ100 حرف (الحد 60 حلم).';
    return;
  }
  dreams.push({ text, done: false });
  saveDreams();
  renderDreams();
  input.value = '';
});

renderDreams();

get(dreamsRef).then(snap => {
  if (!snap.exists()) {
    suppressNextSnapshot = true;
    return set(dreamsRef, dreams);
  }
}).catch(() => {});

onValue(dreamsRef, snap => {
  if (suppressNextSnapshot) {
    suppressNextSnapshot = false;
    return;
  }
  if (!snap.exists()) return;
  const clean = sanitizeDreams(snap.val());
  if (!clean) return;
  dreams = clean;
  writeLocalCache();
  renderDreams();
});

// 5. Quiz
const questions = [
  { q: 'اسم مين اللي الموقع ده معمول مخصوص علشانها؟ 💗', options: ['إسراء', 'سارة', 'نور'], answer: 0 },
  { q: 'إيه اللعبة اللي عندنا صور منها في الألبوم؟ 🎳', options: ['التنس', 'البولينج', 'الشطرنج'], answer: 1 },
  { q: 'إيه لون قلوب موقعنا الأساسي؟', options: ['الأزرق', 'الأخضر', 'الوردي'], answer: 2 },
  { q: 'بنحتفظ بالذكريات بتاعتنا فين؟ 📸', options: ['ألبوم صورنا', 'لوحة ترتيب', 'آلة حاسبة'], answer: 0 },
  { q: 'إيه المفاجأة اللي بتختار خروجة عشوائية؟ 🎡', options: ['الظرف', 'عجلة الخروجات', 'العداد'], answer: 1 }
];
let qIndex = 0, score = 0;
function showQuestion() {
  const box = $('quizArea');
  if (!box) return;
  box.replaceChildren();
  if (qIndex >= questions.length) {
    const title = document.createElement('h3');
    title.textContent = 'خلصنا اللعبة! 🎉';
    const result = document.createElement('p');
    result.textContent = 'جبتي ' + score + ' من ' + questions.length + ' ❤️ ' + (score === questions.length ? 'إنتي ملكة عالمنا يا بطتي!' : 'المهم الضحك والذكريات الحلوة سوا!');
    box.append(title, result);
    $('quizRestart').hidden = false;
    return;
  }
  const entry = questions[qIndex], p = document.createElement('p');
  p.textContent = 'سؤال ' + (qIndex + 1) + ' من ' + questions.length;
  const h = document.createElement('h3');
  h.textContent = entry.q;
  const grid = document.createElement('div');
  grid.className = 'answer-grid';
  entry.options.forEach((x, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'answer';
    btn.textContent = x;
    btn.addEventListener('click', () => {
      if (i === entry.answer) score++;
      qIndex++;
      showQuestion();
    });
    grid.append(btn);
  });
  box.append(p, h, grid);
}
$('quizRestart')?.addEventListener('click', () => {
  qIndex = 0;
  score = 0;
  $('quizRestart').hidden = true;
  showQuestion();
});
showQuestion();

// 6. Envelopes
const envelopes = [
  { label: 'تكوني زعلانة 💗', body: 'يا بطتي، خدي نفسك على مهلك. مش لازم كل يوم يبقى جميل. أنا عايز أسمعك وأفهم اللي مضايقك من غير ما أحكم عليكي، وحضني وكلامي معاكي مكانهم موجود دايمًا.' },
  { label: 'أوحشك 🥹', body: 'يا إسراء، تخيلي إني بقولك دلوقتي: وحشتيني أوي. خلينا نفتكر صورة حلوة لينا ونخطط لخروجة جديدة قريب.' },
  { label: 'يومك يبقى صعب 🌧️', body: 'يا حبيبتي، يوم صعب مش معناه إنك ضعيفة. أنا فخور بمجهودك، وخدي وقت لنفسك وارتاحي. بكرة فرصة جديدة.' },
  { label: 'تبقي مبسوطة 🎉', body: 'ضحكتك بتخلي اللحظة أجمل، وعايز أشاركك الفرحة دي! يارب أيامنا الجاية تبقى مليانة لحظات زي دي.' },
  { label: 'تحتاجي تشجيع ✨', body: 'أنا مؤمن إنك تقدري تحققي اللي نفسك فيه بخطواتك وبالراحة اللي تناسبك. وعندك كل الحق تجربي وتغلطي وتتعلمي.' },
  { label: 'تفتكري قد إيه بحبك ❤️', body: 'أنا بحبك يا إسراء في أيام الهدوء وأيام الزحمة، وبحب نتعلم مع بعض نكون أحن وأقرب. إنتي غالية عندي يا بطتي.' }
];
const envGrid = $('envelopeGrid');
envelopes.forEach(e => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'envelope';
  b.textContent = '💌 افتحي لما ' + e.label;
  b.addEventListener('click', () => { $('envelopeResult').textContent = '💗 ' + e.body; });
  envGrid?.append(b);
});

// 7. Love Coupons
const COUPONS_BY_PERSON = {
  esraa: [
    { id: 'food', emoji: '🍔', title: 'عزومة أكل على مزاجك', desc: 'اختاري أي مطعم أو أكلة نفسك فيها ومفيش اعتراض.' },
    { id: 'no_mad', emoji: '🕊️', title: 'كسبانة أي خناقة النهاردة', desc: 'صالح فوري ومن غير نقاش، أنا الغلطان وخلاص 😂❤️' },
    { id: 'outing', emoji: '🎡', title: 'خروجة مفاجأة كاملة', desc: 'اليوم كله متخطط من أوله لآخره على ذوقك.' },
    { id: 'dessert', emoji: '🍨', title: 'تحلية وقهوة في أي وقت', desc: 'آيس كريم، وافل، أو قهوة في المكان اللي تحبيه.' },
    { id: 'wish', emoji: '✨', title: 'طلب خاص يتنفذ فوراً', desc: 'أي طلب بسيط في بالِك يتنفذ من غير تأجيل.' },
    { id: 'movie', emoji: '🎬', title: 'سهرة فيلم على اختيارك', desc: 'انتي اللي تختاري الفيلم والسناكس كمان.' }
  ],
  loay: [
    { id: 'gaming', emoji: '🎮', title: 'سهرة ألعاب بدون مقاطعة', desc: 'وقت كامل للعب والروقان من غير أي استعجال.' },
    { id: 'match', emoji:
