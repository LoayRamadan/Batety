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
  $('giftResult').textContent = gifts[lastGift];
  $('giftBtn').classList.add('open');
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
  { q: 'اسم مين اللي الموقع ده معمول مخصوص علشانها؟ 💗', options: ['إسراء', 'بطتي', 'فلاحتي'], answer: 1 },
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
    { id: 'match', emoji: '⚽', title: 'ماتش على الشاشة الكبيرة', desc: 'اختيار الماتش والسناكس بالكامل ليا النهاردة.' },
    { id: 'coffee', emoji: '☕', title: 'قهوة الصبح جاهزة', desc: 'مشروبي المفضل في أي وقت أطلبه.' },
    { id: 'driver', emoji: '🚗', title: 'إعفاء من المشاوير', desc: 'النهاردة مش أنا اللي بلف على المشاوير.' },
    { id: 'snack', emoji: '🥪', title: 'سندوتش نص الليل', desc: 'طلب أكل سريع في السهرة من غير نقاش.' },
    { id: 'rest', emoji: '🛌', title: 'يوم راحة كامل', desc: 'تأجيل أي مهام إضافية لبكرة.' }
  ]
};
const couponAdminBar = $('couponAdminBar');
const rechargeMineBtn = $('rechargeMineBtn');
const rechargeEsraaBtn = $('rechargeEsraaBtn');
const COUPON_RECHARGE_MS = 24 * 60 * 60 * 1000;
const couponGrid = $('couponGrid');
const couponIntro = $('couponIntro');
const couponStatus = $('couponStatus');
const couponsRef = ref(db, 'batety/coupons');
const redeemForm = $('redeemCouponForm');
const redeemInput = $('redeemCouponCode');
const toggleHistoryBtn = $('toggleCouponHistory');
const historyPanel = $('couponHistoryPanel');
let couponStates = { esraa: {}, loay: {} };
let couponsLoaded = true;
let couponBusy = false;
let historyVisible = false;
let ignoreNextCouponSnapshot = false;
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function syncCouponAdminBar(canRecharge) {
  if (!couponAdminBar) return;
  couponAdminBar.hidden = !canRecharge;
  couponAdminBar.style.display = canRecharge ? 'flex' : 'none';
  if (rechargeMineBtn) rechargeMineBtn.disabled = !canRecharge || couponBusy || !couponsLoaded;
  if (rechargeEsraaBtn) rechargeEsraaBtn.disabled = !canRecharge || couponBusy || !couponsLoaded;
}

function activeCouponOwner() {
  return currentPerson === 'loay' ? 'loay' : 'esraa';
}
function activeCoupons() {
  return COUPONS_BY_PERSON[activeCouponOwner()] || COUPONS_BY_PERSON.esraa;
}
function couponPath(owner, id) {
  return `batety/coupons/${owner}/${id}`;
}
function getCouponRechargeInfo(state, now = Date.now()) {
  if (!state) return { status: 'available', remainingMs: 0, expired: false };
  if (state.status === 'pending') {
    const createdAt = Number(state.createdAt || 0);
    if (createdAt > 0 && now - createdAt >= COUPON_RECHARGE_MS) {
      return { status: 'available', remainingMs: 0, expired: true };
    }
    return { status: 'pending', remainingMs: 0, expired: false };
  }
  const redeemedAt = Number(state.redeemedAt || state.at || 0);
  if (state.status === 'redeemed' || redeemedAt > 0) {
    if (redeemedAt > 0 && now - redeemedAt >= COUPON_RECHARGE_MS) {
      return { status: 'available', remainingMs: 0, expired: true };
    }
    return {
      status: 'redeemed',
      remainingMs: redeemedAt > 0 ? Math.max(0, COUPON_RECHARGE_MS - (now - redeemedAt)) : COUPON_RECHARGE_MS,
      expired: false
    };
  }
  return { status: 'available', remainingMs: 0, expired: false };
}
function formatDuration(ms) {
  const totalMinutes = Math.max(1, Math.ceil(ms / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours && mins) return `${hours} س و ${mins} د`;
  if (hours) return `${hours} ساعة`;
  return `${mins} دقيقة`;
}
function generateCouponCode() {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, n => CODE_ALPHABET[n % CODE_ALPHABET.length]).join('');
}
function couponMessage(text) {
  if (couponStatus) couponStatus.textContent = text;
}
function couponPerson(key) {
  return key === 'loay' ? 'لؤي' : key === 'esraa' ? 'إسراء' : 'غير محدد';
}
function couponDate(timestamp) {
  const n = Number(timestamp);
  if (!Number.isFinite(n) || n <= 0) return 'التاريخ غير متاح';
  return new Date(n).toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' });
}
function setHistoryVisible(show) {
  historyVisible = Boolean(show);
  if (historyPanel) historyPanel.hidden = !historyVisible;
  if (toggleHistoryBtn) {
    toggleHistoryBtn.setAttribute('aria-expanded', String(historyVisible));
    toggleHistoryBtn.textContent = historyVisible
      ? 'إخفاء حالة الكوبونات والسجل 🙈'
      : 'إظهار حالة الكوبونات والسجل 📜';
  }
  if (historyVisible) renderCouponHistory();
}
function renderCouponHistory() {
  const summary = $('couponSummary'), list = $('couponHistoryList');
  if (!summary || !list || !historyVisible) return;
  const now = Date.now();
  const owner = activeCouponOwner();
  const ownerBucket = couponStates[owner] || {};
  const entries = (COUPONS_BY_PERSON[owner] || []).map(c => ({
    ...c,
    state: ownerBucket[c.id] || {},
    info: getCouponRechargeInfo(ownerBucket[c.id], now)
  }));
  const redeemed = entries.filter(x => x.info.status === 'redeemed');
  const pending = entries.filter(x => x.info.status === 'pending');
  const available = entries.length - redeemed.length - pending.length;
  summary.replaceChildren();
  for (const [label, value] of [['✅ مستخدم (يتشحن خلال 24س)', redeemed.length], ['⏳ منتظر التأكيد', pending.length], ['🎟️ متاح', available]]) {
    const badge = document.createElement('span');
    badge.className = 'coupon-stat';
    badge.textContent = label + ' : ' + value;
    summary.append(badge);
  }
  list.replaceChildren();
  const history = entries
    .filter(x => x.info.status === 'pending' || x.info.status === 'redeemed' || x.info.expired)
    .sort((a, b) => Number(b.state.redeemedAt || b.state.createdAt || b.state.at || 0) - Number(a.state.redeemedAt || a.state.createdAt || a.state.at || 0));
  if (!history.length) {
    const li = document.createElement('li');
    li.textContent = `لسه مفيش سجل لكوبونات ${couponPerson(owner)} ❤️`;
    list.append(li);
    return;
  }
  for (const item of history) {
    const s = item.state, li = document.createElement('li');
    const title = document.createElement('strong');
    title.textContent = item.emoji + ' ' + item.title;
    const details = document.createElement('span');
    if (item.info.status === 'pending') details.textContent = '⏳ في انتظار تأكيد الطرف التاني | طلبه: ' + couponPerson(s.requestedBy) + ' | ' + couponDate(s.createdAt);
    else if (item.info.status === 'redeemed') details.textContent = '✅ تم التأكيد | يتشحن بعد ' + formatDuration(item.info.remainingMs) + ' | ' + couponDate(s.redeemedAt || s.at);
    else details.textContent = '🔄 تم الشحن التلقائي بعد 24 ساعة | آخر استخدام: ' + couponDate(s.redeemedAt || s.at);
    li.append(title, details);
    list.append(li);
  }
}
function renderCoupons() {
  syncCouponAdminBar(isLoaySignedIn());
  if (!couponGrid) return;
  const now = Date.now();
  const owner = activeCouponOwner();
  const coupons = activeCoupons();
  const ownerBucket = couponStates[owner] || {};
  if (couponIntro) {
    couponIntro.textContent = currentPerson
      ? `أنت مسجّل كـ ${couponPerson(owner)} — كوبوناتك الخاصة مختلفة عن الطرف التاني وتتشحن تلقائيًا كل 24 ساعة ❤️`
      : 'معاينة كوبونات إسراء (سجّل دخول لإدارة كوبوناتك الخاصة وتأكيد الأكواد) ❤️';
  }
  couponGrid.replaceChildren();
  coupons.forEach(c => {
    const state = ownerBucket[c.id] || {};
    const info = getCouponRechargeInfo(state, now);
    const used = info.status === 'redeemed';
    const pending = info.status === 'pending';
    const mine = pending && currentPerson === state.requestedBy;
    const card = document.createElement('article');
    card.className = 'coupon-ticket' + (used ? ' redeemed' : '');
    const top = document.createElement('div');
    top.className = 'coupon-top';
    const icon = document.createElement('span');
    icon.textContent = c.emoji;
    const tag = document.createElement('span');
    tag.className = 'coupon-tag';
    tag.textContent = used ? `يتشحن بعد ${formatDuration(info.remainingMs)}` : pending ? 'مستني التأكيد ⏳' : 'جاهز للاستخدام';
    top.append(icon, tag);
    const title = document.createElement('h3');
    title.textContent = c.title;
    const desc = document.createElement('p');
    desc.textContent = c.desc;
    const action = document.createElement('button');
    action.type = 'button';
    action.className = 'btn';
    action.textContent = used ? 'تم الاستخدام ✅' : pending ? 'الكود اتولد بالفعل' : 'طلّعي كود 🎟️';
    action.disabled = used || pending || couponBusy || !currentPerson;
    action.addEventListener('click', () => requestCoupon(c.id));
    card.append(top, title, desc);
    if (mine) {
      const code = document.createElement('div');
      code.className = 'coupon-code';
      code.dir = 'ltr';
      code.textContent = state.code;
      const help = document.createElement('p');
      help.textContent = 'ابعتي الكود للطرف التاني عشان يأكد الاستخدام ❤️';
      card.append(code, help);
    } else if (pending && currentPerson) {
      const help = document.createElement('p');
      help.textContent = 'الطرف التاني طلب الكوبون. اكتبي الكود تحت للتأكيد.';
      card.append(help);
    }
    card.append(action);
    couponGrid.append(card);
  });
  renderCouponHistory();
}
async function rechargeOwnerCoupons(owner) {
  if (!isLoaySignedIn() || couponBusy) return;
  if (owner !== 'loay' && owner !== 'esraa') return;
  couponBusy = true;
  couponMessage(`جاري شحن كوبونات ${couponPerson(owner)}... ⏳`);
  renderCoupons();
  try {
    const items = COUPONS_BY_PERSON[owner] || [];
    ignoreNextCouponSnapshot = true;
    await Promise.all(items.map(c => set(ref(db, couponPath(owner, c.id)), null)));
    couponStates = {
      ...couponStates,
      [owner]: {}
    };
    couponMessage(`تم شحن كوبونات ${couponPerson(owner)} بالكامل 🔄❤️`);
  } catch (e) {
    ignoreNextCouponSnapshot = false;
    console.error('Recharge error:', e);
    couponMessage(`تعذر شحن كوبونات ${couponPerson(owner)}: ${e?.code || e?.message || 'تحقق من صلاحيات Firebase'}`);
  } finally {
    couponBusy = false;
    renderCoupons();
  }
}

rechargeMineBtn?.addEventListener('click', () => rechargeOwnerCoupons('loay'));
rechargeEsraaBtn?.addEventListener('click', () => rechargeOwnerCoupons('esraa'));

async function requestCoupon(id) {
  if (!currentPerson || couponBusy) return;
  couponBusy = true;
  renderCoupons();
  const owner = activeCouponOwner();
  const code = generateCouponCode();
  const now = Date.now();
  try {
    const result = await runTransaction(ref(db, couponPath(owner, id)), old => {
      const info = getCouponRechargeInfo(old, now);
      if (info.status === 'pending' || info.status === 'redeemed') return;
      return { status: 'pending', code, requestedBy: currentPerson, createdAt: now };
    }, { applyLocally: false });
    couponMessage(result.committed ? 'الكود جاهز! ابعتيه للطرف التاني عشان يأكد ❤️' : 'الكوبون ده اتحجز أو لسه في فترة الـ24 ساعة.');
  } catch (e) {
    console.error('Request coupon error:', e);
    couponMessage(`تعذر إنشاء الكود (${e?.code || 'تحقق من الاتصال وصلاحيات Firebase'}).`);
  } finally {
    couponBusy = false;
    renderCoupons();
  }
}
redeemForm?.addEventListener('submit', async e => {
  e.preventDefault();
  if (!currentPerson) {
    couponMessage('سجّلي دخول بحسابك الأول ❤️');
    return;
  }
  if (couponBusy) return;
  const entered = redeemInput.value.trim().toUpperCase();
  if (!/^[A-Z0-9]{6}$/.test(entered)) {
    couponMessage('الكود لازم يكون 6 حروف أو أرقام صحيحة.');
    return;
  }
  const now = Date.now();
  let match = null;
  for (const owner of ['loay', 'esraa']) {
    const bucket = couponStates[owner] || {};
    const found = (COUPONS_BY_PERSON[owner] || []).find(c => {
      const st = bucket[c.id];
      return st && String(st.code || '').toUpperCase() === entered && getCouponRechargeInfo(st, now).status === 'pending';
    });
    if (found) {
      match = { owner, coupon: found };
      break;
    }
  }
  if (!match) {
    couponMessage('الكود مش موجود أو انتهت صلاحيته.');
    return;
  }
  const st = couponStates[match.owner]?.[match.coupon.id];
  if (st?.requestedBy === currentPerson) {
    couponMessage('لازم الطرف التاني هو اللي يأكد الكوبون ❤️');
    return;
  }
  couponBusy = true;
  renderCoupons();
  try {
    const result = await runTransaction(ref(db, couponPath(match.owner, match.coupon.id)), old => {
      if (!old || String(old.code || '').toUpperCase() !== entered || old.requestedBy === currentPerson) return;
      if (getCouponRechargeInfo(old, Date.now()).status !== 'pending') return;
      return { ...old, status: 'redeemed', redeemedBy: currentPerson, redeemedAt: Date.now() };
    }, { applyLocally: false });
    if (result.committed) {
      redeemInput.value = '';
      couponMessage('تم تأكيد الكوبون بنجاح! هيتشحن تلقائيًا بعد 24 ساعة 🎉❤️');
    } else {
      couponMessage('الكود اتستخدم أو انتهى. جرّبي تحديث الصفحة.');
    }
  } catch (err) {
    console.error('Redeem error:', err);
    couponMessage(`تعذر تأكيد الكود (${err?.code || 'تحقق من الاتصال وصلاحيات Firebase'}).`);
  } finally {
    couponBusy = false;
    renderCoupons();
  }
});
toggleHistoryBtn?.addEventListener('click', () => setHistoryVisible(!historyVisible));
onValue(couponsRef, snap => {
  if (ignoreNextCouponSnapshot) {
    ignoreNextCouponSnapshot = false;
    renderCoupons();
    return;
  }
  const raw = snap.val() || {};
  couponStates = {
    esraa: raw.esraa && typeof raw.esraa === 'object' ? raw.esraa : {},
    loay: raw.loay && typeof raw.loay === 'object' ? raw.loay : {}
  };
  couponsLoaded = true;
  renderCoupons();
}, (err) => {
  console.error('Coupons read error:', err);
  couponsLoaded = true;
  renderCoupons();
  couponMessage('تعذر مزامنة الكوبونات من السحابة؛ الكوبونات ظاهرة محليًا.');
});
setInterval(() => { renderCoupons(); }, 60000);
renderCoupons();

// 8. Who's More Likely To...
const LIKELY_QUESTIONS = [
  'مين فينا بيتأخر عن ميعاده أكتر؟ ⏰',
  'مين فينا بيصالح التاني الأول لما نتخاصم؟ 🤍',
  'مين فينا بيضحك في المواقف الجد؟ 😂',
  'مين فينا بيفكر في الأكل طول اليوم؟ 🍕',
  'مين فينا رومانسي وبيعبّر أكتر؟ 💌',
  'مين فينا بيغار أكتر؟ 👀',
  'مين فينا بيصرف فلوسه أسرع؟ 💸',
  'مين فينا بيحب التاني أكتر؟ ❤️'
];
let likelyIndex = 0;
let likelyVotes = safeParse('batety_likely', {});
const likelyRef = ref(db, 'batety/likely');

const likelyCounter = $('likelyCounter');
const likelyQuestion = $('likelyQuestion');
const likelyResult = $('likelyResult');
const likelyResetBtn = $('likelyReset');
const choiceBtns = document.querySelectorAll('.likely-choice');

function renderLikely() {
  if (!likelyQuestion) return;
  const qVotes = likelyVotes[likelyIndex] || {};
  const myVote = currentPerson ? qVotes[currentPerson] : null;

  likelyCounter.textContent = `سؤال ${likelyIndex + 1} من ${LIKELY_QUESTIONS.length}`;
  likelyQuestion.textContent = LIKELY_QUESTIONS[likelyIndex];

  choiceBtns.forEach((btn) => {
    btn.classList.toggle('selected', btn.dataset.pick === myVote);
  });

  if (!qVotes.loay && !qVotes.esraa) {
    likelyResult.textContent = currentPerson
      ? `أنت ${NAMES[currentPerson]} — لسه محدش جاوب على السؤال ده.. ابدأ الأول! 💕`
      : 'لسه محدش جاوب على السؤال ده.. ابدأي انتي! 💕';
  } else if (qVotes.loay && qVotes.esraa) {
    const same = qVotes.loay === qVotes.esraa;
    likelyResult.innerHTML = `
      لؤي اختار: <b>${NAMES[qVotes.loay] || qVotes.loay}</b> | إسراء اختارت: <b>${NAMES[qVotes.esraa] || qVotes.esraa}</b><br>
      ${same ? '🎉 متفقين 100%!' : '😂 كل واحد شايف التاني!'}
    `;
  } else {
    const whoVotedKey = qVotes.loay ? 'loay' : 'esraa';
    const waitingForKey = qVotes.loay ? 'esraa' : 'loay';
    const whoVotedName = NAMES[whoVotedKey];
    const waitingForName = NAMES[waitingForKey];
    const rolePrefix = currentPerson ? `أنت ${NAMES[currentPerson]} — ` : '';
    likelyResult.textContent = `${rolePrefix}${whoVotedName} جاوب خلاص ✅ مستنيين إجابة ${waitingForName} عشان النتيجة تظهر!`;
  }
}

choiceBtns.forEach((btn) => {
  btn.addEventListener('click', async () => {
    if (!currentPerson) {
      likelyResult.textContent = 'لازم تسجّلي دخول الأول عشان إجابتك تتسجل باسمك ❤️';
      return;
    }
    const pick = btn.dataset.pick;
    likelyVotes[likelyIndex] = { ...(likelyVotes[likelyIndex] || {}), [currentPerson]: pick };
    localStorage.setItem('batety_likely', JSON.stringify(likelyVotes));
    renderLikely();

    try {
      await set(ref(db, `batety/likely/${likelyIndex}/${currentPerson}`), pick);
    } catch (err) {
      console.error(err);
      likelyResult.textContent = 'حصلت مشكلة في المزامنة، جرّب تاني ❤️';
    }
  });
});

likelyResetBtn?.addEventListener('click', async () => {
  likelyVotes = {};
  likelyIndex = 0;
  try {
    localStorage.removeItem('batety_likely');
  } catch {}
  renderLikely();

  if (!currentPerson) {
    likelyResult.textContent = 'تم مسح الإجابات على الجهاز ده؛ سجّلي دخول لمسحها من السحابة ❤️';
    return;
  }

  try {
    await set(likelyRef, null);
    likelyResult.textContent = 'تم مسح كل الإجابات! نبدأ من الأول 🔄❤️';
  } catch (err) {
    console.error(err);
    likelyResult.textContent = 'اتمسحت محليًا، وحصلت مشكلة في مسح السحابة ❤️';
  }
});

$('likelyPrev')?.addEventListener('click', () => {
  likelyIndex = (likelyIndex - 1 + LIKELY_QUESTIONS.length) % LIKELY_QUESTIONS.length;
  renderLikely();
});

$('likelyNext')?.addEventListener('click', () => {
  likelyIndex = (likelyIndex + 1) % LIKELY_QUESTIONS.length;
  renderLikely();
});

onValue(likelyRef, (snap) => {
  likelyVotes = snap.exists() ? (snap.val() || {}) : {};
  localStorage.setItem('batety_likely', JSON.stringify(likelyVotes));
  renderLikely();
});

onAuthStateChanged(auth, (user) => {
  currentPerson = user ? (UID_TO_PERSON[user.uid] || null) : null;
  renderCoupons();
  renderLikely();
});

renderLikely();
})();
//```[cite: 10, 11, 13]

//### Final Check Before Deploying
//* If you are viewing `127.0.0.1:5500/surprises.html` vs `loayramadan.github.io/Batety/surprises.html`, make sure both places have the updated `surprises.js` file (commit & push if testing on GitHub Pages) and hard-refresh (`Ctrl + Shift + R`)[cite: 11, 14, 15].
//* Make sure the Firebase Realtime Database rules are published so `set(..., null)` on `batety/coupons/esraa/<id>` and `runTransaction` writes succeed cleanly[cite: 13].
