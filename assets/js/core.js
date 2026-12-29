/* Keep Awake — الأساسيات: الثيم، الساعة، الهجري، الطقس، الصلاة، الأذكار، منع القفل، الإجازات، الإمساكية */
  const $ = id => document.getElementById(id);
  const pad = n => String(n).padStart(2, '0');
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  const DAYMS = 864e5, HOUR = 3600e3;
  // ⚙️ حط هنا الـ Client ID بتاع جوجل بعد ما تعمله (شوف الخطوات)، وساعتها مش هتحتاج تكتبه في أي جهاز
  const GOOGLE_CLIENT_ID = '454502816103-ld2bfqv3vmmem8oj02bmo3j6nl5m1cq0.apps.googleusercontent.com';
  const APP_VERSION = '2026.12.29-1736';
  let NICK = store.get('nick') || 'صاحبي', UNAME = store.get('uname') || '';
  const FLAG = '<svg class="flag" viewBox="0 0 30 20" aria-label="علم مصر"><rect width="30" height="20" fill="#000"/><rect width="30" height="13.34" fill="#fff"/><rect width="30" height="6.67" fill="#ce1126"/><circle cx="15" cy="10" r="2.3" fill="#c09300"/></svg>';
  // كاش: بيحفظ الرد في المتصفح وميطلبش من النت تاني غير لما المدة تخلص
  async function cachedJSON(key, url, maxAge, force) {
    const k = 'cache:' + key; let old = null;
    try { old = JSON.parse(store.get(k)); } catch (e) {}
    if (!force && old && Date.now() - old.t < maxAge) return old;
    try {
      const data = await (await fetch(url)).json();
      const c = { t: Date.now(), data }; store.set(k, JSON.stringify(c)); return c;
    } catch (e) { if (old) return old; throw e; }
  }
  const noon = d => { const x = new Date(d); x.setHours(12, 0, 0, 0); return x; };
  const fmt12 = d => `${d.getHours() % 12 || 12}:${pad(d.getMinutes())} ${d.getHours() < 12 ? 'ص' : 'م'}`;
  const hms = s => `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s % 3600 / 60))}:${pad(s % 60)}`;
  const hoursAr = n => n <= 1 ? 'ساعة' : n === 2 ? 'ساعتين' : n <= 10 ? `${n} ساعات` : `${n} ساعة`;
  const daysAr = n => n <= 1 ? 'يوم' : n === 2 ? 'يومين' : n <= 10 ? `${n} أيام` : `${n} يوم`;
  const shortDate = d => `${d.getDate()}/${d.getMonth() + 1}`;
  const longDate = d => d.toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long' });

  /* ========= النجوم ========= */
  for (let i = 0; i < 60; i++) {
    const s = document.createElement('div');
    s.className = 'star';
    s.style.cssText = `top:${Math.random() * 100}vh;left:${Math.random() * 100}vw;animation-delay:${Math.random() * 3}s;transform:scale(${.5 + Math.random()})`;
    document.body.appendChild(s);
  }

  /* ========= الثيم ========= */
  const root = document.documentElement;
  function setTheme(t) { root.dataset.theme = t; store.set('theme', t); }
  setTheme(store.get('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  $('themeBtn').addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    settingsChanged();
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return setTheme(next);
    const r = $('themeBtn').getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(() => setTheme(next)).ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 700, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
      );
    });
  });

  /* ========= Toast + صوت ========= */
  let toastT;
  function toast(msg, ms = 3500, action) {
    const t = $('toast'); t.textContent = msg;
    if (action) { const b = document.createElement('button'); b.className = 't-act'; b.textContent = action.label; b.onclick = () => { action.fn(); t.classList.remove('show'); }; t.append(b); }
    t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms);
  }
  let actx;
  function chime() {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      [523.25, 659.25, 783.99].forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * .25;
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.2, t + .03); g.gain.exponentialRampToValueAtTime(.001, t + 1.2);
        o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 1.3);
      });
    } catch (e) {}
  }

  /* ========= التقويم الهجري + رمضان ========= */
  let hijriFmt = null, hNum = null;
  try { hijriFmt = new Intl.DateTimeFormat('ar-EG-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) {}
  try { hNum = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' }); hNum.formatToParts(new Date()); } catch (e) { hNum = null; }
  let hOff = +(store.get('hoff') || 0);
  // أول مرة بعد نظام مصر الجديد: نصفّر الضبط اليدوي القديم (كان معمول على تقويم السعودية)
  if (!store.get('hEngine2')) { store.set('hEngine2', '1'); if (hOff) { hOff = 0; store.set('hoff', '0'); store.set('setUpd', String(Date.now())); store.set('gDirty', '1'); } }
  const hShift = d => new Date(d.getTime() - hOff * DAYMS);
  const HM = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
  let hMode = store.get('hcal') || 'eg';           // eg = مصر (حساب فلكي + دار الإفتاء) • sa = السعودية (أم القرى)
  let hOvr = {}; try { hOvr = JSON.parse(store.get('hOvr') || '{}'); } catch (e) {}
  let hStarts = null;
  const noonT = d => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12).getTime();
  const keyT = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12).getTime(); };
  const tKey = t => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const hk = (y, m) => `${y}-${pad(m)}`;
  function umqParts(d) { const p = hNum.formatToParts(d), g = t => parseInt(p.find(x => x.type === t).value, 10); return { d: g('day'), m: g('month'), y: g('year') }; }
  // بداية الشهور في مصر: الهلال يتولد قبل المغرب في القاهرة، ويغرب بعد الشمس بـ 5 دقايق على الأقل
  const EG_OBS = { lat: 30.0444, lon: 31.2357, h: 23 }, EG_LAG = 5;
  function egCompute(from, n) {
    const A = window.Astronomy, obs = new A.Observer(EG_OBS.lat, EG_OBS.lon, EG_OBS.h);
    const cairo = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }), out = [];
    let t = A.MakeTime(from);
    for (let i = 0; i < n; i++) {
      const nm = A.SearchMoonPhase(0, t, 40); if (!nm) break;
      const D = cairo.format(nm.date), noonUtc = new Date(D + 'T10:00:00Z');
      const ss = A.SearchRiseSet('Sun', obs, -1, noonUtc, 1);
      const ms = ss && A.SearchRiseSet('Moon', obs, -1, new Date(ss.date.getTime() - 3 * 3600e3), 1);
      const ok = ss && nm.date < ss.date && ms && (ms.date - ss.date) / 6e4 >= EG_LAG;
      const st = keyT(D) + (ok ? 1 : 2) * DAYMS, p = umqParts(new Date(st + 14 * DAYMS));
      out.push({ y: p.y, m: p.m, t: st, lag: ms && ss ? Math.round((ms.date - ss.date) / 6e4) : null });
      t = A.MakeTime(new Date(nm.date.getTime() + 20 * DAYMS));
    }
    return out;
  }
  function umqStarts(fromT, days) {
    const out = [];
    for (let i = 0; i <= days; i++) { const t = fromT + i * DAYMS, p = umqParts(new Date(t)); if (p.d === 1) out.push({ y: p.y, m: p.m, t }); }
    return out;
  }
  function buildStarts() {
    hStarts = null; if (!hNum) return;
    const fromT = noonT(new Date()) - 420 * DAYMS;
    let list = null;
    if (hMode === 'eg' && window.Astronomy) {
      try {
        const c = JSON.parse(store.get('hEgCache') || 'null');
        if (c && c.v === 2 && c.from <= fromT + 30 * DAYMS && c.list[c.list.length - 1].t > noonT(new Date()) + 700 * DAYMS) list = c.list;
        else { list = egCompute(new Date(fromT), 42); store.set('hEgCache', JSON.stringify({ v: 2, from: fromT, list })); }
      } catch (e) { console.warn('hijri', e); list = null; }
    }
    if (!list) list = umqStarts(fromT, 1250);
    const ov = (hOvr[hMode === 'eg' ? 'egypt' : 'saudi']) || {};
    list = list.map(x => ov[hk(x.y, x.m)] ? { ...x, t: keyT(ov[hk(x.y, x.m)]), ok: 1 } : x);
    Object.entries(ov).forEach(([k, v]) => { const [y, m] = k.split('-').map(Number); if (!list.some(x => x.y === y && x.m === m)) list.push({ y, m, t: keyT(v), ok: 1 }); });
    hStarts = list.sort((a, b) => a.t - b.t);
  }
  function hParts(d) {
    const dt = hShift(d), t = noonT(dt);
    if (hStarts && hStarts.length && t >= hStarts[0].t && t < hStarts[hStarts.length - 1].t + 29 * DAYMS) {
      let s = hStarts[0]; for (const x of hStarts) { if (x.t <= t) s = x; else break; }
      return { d: Math.round((t - s.t) / DAYMS) + 1, m: s.m, y: s.y };
    }
    return umqParts(dt);
  }
  const hFmt = d => { const p = hParts(d); return `${p.d} ${HM[p.m - 1]} ${p.y} هـ`; };
  // الشهر ده اتأكد رسمي؟ (موجود في hijri.json)
  const hConfirmed = d => { const p = hParts(d), ov = hOvr[hMode === 'eg' ? 'egypt' : 'saudi'] || {}; return !!ov[hk(p.y, p.m)]; };
  buildStarts();
  // التأكيد الرسمي من الريبو (بتتحدّث كل 6 ساعات)
  async function loadHijriOverrides(force) {
    try {
      const c = await cachedJSON('hijri', 'hijri.json?d=' + new Date().toDateString().replace(/ /g, ''), 6 * HOUR, force);
      const nv = JSON.stringify(c.data || {});
      if (nv !== JSON.stringify(hOvr)) { hOvr = c.data || {}; store.set('hOvr', nv); hRefreshAll(); }
    } catch (e) {}
  }
  function hRefreshAll() {
    buildStarts();
    try { renderHijri(); tickClock(); renderHolidays(); } catch (e) {}
    try { zPeriod = null; buildAzkar(); } catch (e) {}
    try { renderHOff(); renderImsakiya(); renderDhj(); renderDecor(true); } catch (e) {}
  }
  setTimeout(() => loadHijriOverrides(false), 2000);
  let hTable = [], inRamadan = false;
  function buildHTable() {
    const base = noon(new Date()); hTable = [];
    for (let i = 0; i <= 400; i++) { const dt = new Date(base.getTime() + i * DAYMS); hTable.push({ dt, ...hParts(dt) }); }
  }
  function findHijri(m, d) {
    const i = hTable.findIndex(x => x.m === m && x.d === d);
    return i < 0 ? null : { date: hTable[i].dt, days: i };
  }
  const OCC = [
    { n: 'رمضان', m: 9, d: 1, i: '🌙' }, { n: 'عيد الفطر', m: 10, d: 1, i: '🎉' },
    { n: 'يوم عرفة', m: 12, d: 9, i: '🕋' }, { n: 'عيد الأضحى', m: 12, d: 10, i: '🐑' },
    { n: 'رأس السنة الهجرية', m: 1, d: 1, i: '📿' }, { n: 'عاشوراء', m: 1, d: 10, i: '🤲' }
  ];

  function renderHijri() {
    if (!hNum) return;
    buildHTable();
    const today = hTable[0];
    inRamadan = today.m === 9;
    // الشريحة: قبل رمضان بـ 44 يوم، وفي رمضان العيد الصغير، وقبل العيد الكبير بـ 44 يوم… وبس
    const chip = $('ramChip'); chip.hidden = true;
    if (inRamadan) {
      const eid = findHijri(10, 1);
      chip.hidden = false; chip.textContent = `🌙 النهارده ${today.d} رمضان${eid ? ` • فاضل ${daysAr(eid.days)} على العيد الصغير 🍪` : ''}`;
    } else {
      const r = findHijri(9, 1), ad = findHijri(12, 10);
      if (r && r.days <= 44) { chip.hidden = false; chip.textContent = r.days === 1 ? '🌙 رمضان بكرة إن شاء الله!' : `🌙 فاضل ${daysAr(r.days)} على رمضان (${longDate(r.date)})`; }
      else if (ad && ad.days <= 44 && !(today.m === 12 && today.d >= 10)) { chip.hidden = false; chip.textContent = ad.days === 1 ? '🐑 العيد الكبير بكرة!' : `🐑 فاضل ${daysAr(ad.days)} على العيد الكبير (${longDate(ad.date)})`; }
    }
    const list = OCC.map(o => ({ ...o, r: findHijri(o.m, o.d) })).filter(o => o.r).sort((a, b) => a.r.days - b.r.days).slice(0, 5);
    $('occ').innerHTML = list.map(o => {
      const when = o.r.days === 0 ? 'النهارده 🎊' : o.r.days === 1 ? 'بكرة' : `بعد ${daysAr(o.r.days)}`;
      return `<li><span>${o.i} ${o.n}</span><span class="occ-r"><b>${when}</b><small>${longDate(o.r.date)}</small></span></li>`;
    }).join('');
    renderReminders(today);
    renderHolidays();
    if (typeof renderImsakiya === 'function' && $('imsHead')) try { renderImsakiya(); } catch (e) {}
    try { renderDhj(); } catch (e) { console.warn(e); }
    try { renderEid(); renderBday(); renderDecor(true); } catch (e) {}
  }

  function renderReminders(h) {
    const wd = new Date().getDay(), msgs = [];
    if (wd === 5) msgs.push('🕌 النهارده الجمعة: متنساش سورة الكهف والصلاة على النبي ﷺ');
    if (!inRamadan) {
      if (wd === 0 || wd === 3) msgs.push(`🤲 بكرة ${wd === 0 ? 'الاتنين' : 'الخميس'}، لو حابب تصوم`);
      if (h && h.m !== 12) {
        if (h.d === 12) msgs.push('🌕 بكرة أول الأيام البيض (13، 14، 15 هجري)');
        else if (h.d >= 13 && h.d <= 15) msgs.push('🌕 النهارده من الأيام البيض');
      }
      if (h && h.m === 12 && h.d === 8) msgs.push('🕋 بكرة يوم عرفة، صيامه يكفّر سنتين');
      if (h && h.m === 1 && h.d === 9) msgs.push('🤲 بكرة عاشوراء');
    }
    $('remind').innerHTML = msgs.map(m => `<div>${m}</div>`).join('');
    $('remind').hidden = !msgs.length;
  }

  /* ========= الساعة ========= */
  let lastDay = new Date().toDateString();
  function tickClock() {
    const d = new Date(), h = d.getHours();
    $('hh').textContent = pad(h % 12 || 12);
    $('mm').textContent = pad(d.getMinutes());
    $('ss').textContent = pad(d.getSeconds());
    $('ampm').textContent = h < 12 ? 'ص' : 'م';
    $('gDate').textContent = d.toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    $('hDate').textContent = hNum ? hFmt(d) : '';
    $('dayName').textContent = d.toLocaleDateString('ar-EG', { weekday: 'long' });
    greetText =
      h < 5 ? `سهران ليه يا ${NICK}؟ 🌙` :
      h < 12 ? `صباح الفل يا ${NICK} ☕` :
      h < 17 ? `نهارك فل يا ${NICK} 🌤️` : `مساء الفل يا ${NICK} 🌙`;
    try { if (typeof festiveEid !== 'undefined' && festiveEid) greetText = `عيد سعيد يا ${NICK} 🎉`; const bi = bdayInfo(); if (bi && bi.isToday) greetText = `كل سنة وانت طيب يا ${NICK} 🎂`; } catch (e) {}
    if (gIdx === 0 && $('greet').textContent !== greetText) $('greet').textContent = greetText;
    if (d.toDateString() !== lastDay) { lastDay = d.toDateString(); midnightRefresh(); }
  }

  // التحية بتتبدل مع التسبيح كل شوية
  const TASBEEH = ['سبحان الله', 'الحمد لله', 'لا إله إلا الله', 'الله أكبر', 'لا إله إلا الله وحده لا شريك له'];
  let greetText = '', gIdx = 0;
  const tasbeehList = () => (dhjActive() || (typeof festiveEid !== 'undefined' && festiveEid)) ? ['الله أكبر الله أكبر، لا إله إلا الله', 'الله أكبر الله أكبر، ولله الحمد', ...TASBEEH] : TASBEEH;
  function rotateGreet() {
    const items = [greetText, ...tasbeehList()], el = $('greet');
    el.className = 'greet g-out' + (gIdx > 0 ? ' g-zikr' : '');
    setTimeout(() => {
      gIdx = (gIdx + 1) % items.length;
      el.textContent = items[gIdx];
      el.className = 'greet' + (gIdx > 0 ? ' g-zikr' : '');
      void el.offsetWidth; el.classList.add('g-in');
    }, 350);
  }
  setInterval(rotateGreet, 5000);

  /* ========= الموقع ========= */
  const CAIRO = { lat: 30.0444, lon: 31.2357, name: 'القاهرة' };
  let loc = CAIRO, cityLabel = 'القاهرة';
  function getLocation() {
    return new Promise(res => {
      if (!navigator.geolocation) return res(CAIRO);
      const t = setTimeout(() => res(CAIRO), 7000);
      navigator.geolocation.getCurrentPosition(
        p => { clearTimeout(t); res({ lat: p.coords.latitude, lon: p.coords.longitude }); },
        () => { clearTimeout(t); res(CAIRO); },
        { timeout: 6500, maximumAge: 3600000 }
      );
    });
  }
  const lk = () => `${loc.lat.toFixed(2)},${loc.lon.toFixed(2)}`;
  async function getCity(l) {
    if (l.name) return l.name;
    try {
      const c = await cachedJSON('city-' + lk(), `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${l.lat}&longitude=${l.lon}&localityLanguage=ar`, 30 * 24 * 3600 * 1000);
      const j = c.data; return j.city || j.locality || j.principalSubdivision || 'موقعك';
    } catch (e) { return 'موقعك'; }
  }

  /* ========= الطقس ========= */
  const WMO = {
    0: ['صافي', '☀️', '🌙'], 1: ['صافي غالباً', '🌤️', '🌙'], 2: ['غائم جزئياً', '⛅', '☁️'], 3: ['غائم', '☁️'],
    45: ['شبورة', '🌫️'], 48: ['شبورة', '🌫️'], 51: ['رذاذ خفيف', '🌦️'], 53: ['رذاذ', '🌦️'], 55: ['رذاذ كثيف', '🌧️'],
    56: ['رذاذ متجمد', '🌧️'], 57: ['رذاذ متجمد', '🌧️'], 61: ['مطر خفيف', '🌦️'], 63: ['مطر', '🌧️'], 65: ['مطر غزير', '🌧️'],
    66: ['مطر متجمد', '🌧️'], 67: ['مطر متجمد', '🌧️'], 71: ['تلج خفيف', '🌨️'], 73: ['تلج', '🌨️'], 75: ['تلج كثيف', '❄️'],
    77: ['حبيبات تلج', '🌨️'], 80: ['زخات مطر', '🌦️'], 81: ['زخات مطر', '🌧️'], 82: ['زخات عنيفة', '⛈️'],
    85: ['زخات تلج', '🌨️'], 86: ['زخات تلج', '❄️'], 95: ['عاصفة رعدية', '⛈️'], 96: ['عاصفة وبَرَد', '⛈️'], 99: ['عاصفة وبَرَد', '⛈️']
  };
  const wmo = (c, day = 1) => { const w = WMO[c] || ['--', '🌡️']; return { text: w[0], icon: (!day && w[2]) ? w[2] : w[1] }; };
  const isRainy = c => (c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95;
  let rainWarned = false, fcDays = [], dustByDay = {}, selDay = 0, fcWarned = false;

  let wxData = null, wxTime = 0;
  // الطقس بيتجاب من النت مرة كل 6 ساعات بس، وبين كده الصفحة بتقرا من البيانات المتخزنة
  async function loadWeather(force) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}` +
      `&hourly=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,precipitation_probability,precipitation,weather_code,is_day` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,uv_index_max,sunrise,sunset` +
      `&timezone=auto&forecast_days=14&forecast_hours=36`;
    try {
      const c = await cachedJSON('wx-' + lk(), url, 6 * HOUR, force);
      wxData = c.data; wxTime = c.t; renderWeather();
    } catch (e) {
      $('wDesc').textContent = 'مش قادر أجيب الطقس 😕';
      $('rain').textContent = 'اتأكد إن النت شغال';
      $('alerts').innerHTML = '<span class="chip">مش قادر أجيب التوقعات 😕</span>';
    }
  }
  const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  function renderWeather() {
    if (!wxData) return;
    const h = wxData.hourly, D = wxData.daily, now = new Date();
    const nowKey = `${dayKey(now)}T${pad(now.getHours())}`;
    let i0 = h.time.findIndex(t => t.slice(0, 13) >= nowKey); if (i0 < 0) i0 = 0;
    const w = wmo(h.weather_code[i0], h.is_day[i0]);
    $('wIcon').textContent = w.icon;
    $('wTemp').textContent = `${Math.round(h.temperature_2m[i0])}°`;
    $('wDesc').textContent = w.text;
    $('wFeel').textContent = `${Math.round(h.apparent_temperature[i0])}°`;
    $('wHum').textContent = `${h.relative_humidity_2m[i0]}%`;
    $('wWind').textContent = `${Math.round(h.wind_speed_10m[i0])} كم/س`;
    $('wUpd').textContent = `🕐 آخر تحديث ${fmt12(new Date(wxTime))}`;
    $('fcUpd').textContent = `🕐 آخر تحديث ${fmt12(new Date(wxTime))}`;
    // نتأكد إن ساعة اللاب ماشية على نفس توقيت المكان (الصيفي والشتوي)
    const locOff = wxData.utc_offset_seconds, pcOff = -now.getTimezoneOffset() * 60, tw = $('tzWarn');
    if (locOff != null && locOff !== pcOff) {
      const diff = Math.round(Math.abs(pcOff - locOff) / 3600);
      tw.hidden = false;
      tw.textContent = `⚠️ ساعة اللاب ${pcOff > locOff ? 'مقدّمة' : 'متأخرة'} ${hoursAr(diff)} عن توقيت ${cityLabel}، اتأكد من المنطقة الزمنية`;
    } else tw.hidden = true;

    // هتمطر ولا لأ في الـ 12 ساعة الجاية
    const rain = $('rain');
    if (h.precipitation[i0] > 0 || isRainy(h.weather_code[i0])) {
      rain.className = 'rain wet'; rain.textContent = `☔ بتمطر دلوقتي، خد الشمسية لو نازل يا ${NICK}`;
    } else {
      let k = -1;
      for (let i = i0 + 1; i < Math.min(i0 + 13, h.time.length); i++) {
        if (h.precipitation_probability[i] >= 50 || h.precipitation[i] >= .2) { k = i; break; }
      }
      if (k >= 0) {
        const n = k - i0;
        rain.className = 'rain soon';
        rain.textContent = `🌧️ هتمطر كمان ${n <= 1 ? 'ساعة تقريباً' : 'حوالي ' + hoursAr(n)} (احتمال ${h.precipitation_probability[k]}%)`;
        if (n <= 3 && !rainWarned) { rainWarned = true; setTimeout(() => toast(`🌧️ خلي بالك، الدنيا هتمطر كمان ${hoursAr(n)}`, 5000), 1500); }
      } else {
        const maxP = Math.max(0, ...h.precipitation_probability.slice(i0, i0 + 12));
        rain.className = 'rain dry';
        rain.textContent = maxP >= 20 ? `🌥️ مفيش مطر متوقع (أقصى احتمال ${maxP}%)` : '😎 مفيش مطر في الـ 12 ساعة الجاية';
      }
    }

    let html = '';
    for (let i = i0 + 1; i <= i0 + 6 && i < h.time.length; i++) {
      const t = new Date(h.time[i]), hw = wmo(h.weather_code[i], h.is_day[i]), p = h.precipitation_probability[i];
      html += `<div class="hr">${t.getHours() % 12 || 12}${t.getHours() < 12 ? 'ص' : 'م'}<span class="e">${hw.icon}</span><b>${Math.round(h.temperature_2m[i])}°</b>${p >= 20 ? `<span class="p">${p}%</span>` : ''}</div>`;
    }
    $('hours').innerHTML = html;

    // الأيام من النهارده لقدام
    const tk = dayKey(now);
    let d0 = D.time.findIndex(t => t >= tk); if (d0 < 0) d0 = 0;
    fcDays = D.time.slice(d0).map((t, j) => {
      const i = j + d0;
      return {
        key: t, date: new Date(t + 'T12:00'), code: D.weather_code[i],
        max: D.temperature_2m_max[i], min: D.temperature_2m_min[i],
        rainP: D.precipitation_probability_max[i] ?? 0, rainSum: D.precipitation_sum[i] ?? 0,
        wind: D.wind_speed_10m_max[i] ?? 0, gust: D.wind_gusts_10m_max[i] ?? 0, uv: D.uv_index_max[i] ?? 0,
        sr: new Date(D.sunrise[i]), ss: new Date(D.sunset[i]), dust: dustByDay[t] ?? null
      };
    });
    if (fcDays[0]) $('wMinMax').textContent = `${Math.round(fcDays[0].max)}°/${Math.round(fcDays[0].min)}°`;
    renderForecast();
    renderDayInfo(); renderCoptic();
    try { renderDecor(); } catch (e) {}
  }

  // جودة الهوا والأتربة (أول 5 أيام)
  const aqiLabel = a => a <= 50 ? 'كويسة 🟢' : a <= 100 ? 'مقبولة 🟡' : a <= 150 ? 'مش حلوة لو عندك حساسية 🟠' : a <= 200 ? 'وحشة 🔴' : 'خطيرة 🟣';
  let airData = null;
  async function loadAir(force) {
    try {
      const c = await cachedJSON('air-' + lk(), `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${loc.lat}&longitude=${loc.lon}&hourly=us_aqi,dust&timezone=auto&forecast_days=5`, 12 * HOUR, force);
      airData = c.data; renderAir();
    } catch (e) { $('iAir').textContent = '--'; }
  }
  function renderAir() {
    if (!airData) return;
    const h = airData.hourly, now = new Date(), nowKey = `${dayKey(now)}T${pad(now.getHours())}`;
    let i0 = h.time.findIndex(t => t.slice(0, 13) >= nowKey); if (i0 < 0) i0 = 0;
    const a = h.us_aqi[i0];
    if (a != null) $('iAir').innerHTML = `${aqiLabel(a)} <small>(${Math.round(a)})</small>`;
    dustByDay = {};
    h.time.forEach((t, i) => { const k = t.slice(0, 10), v = h.dust[i]; if (v != null) dustByDay[k] = Math.max(dustByDay[k] || 0, v); });
    if (fcDays.length) { fcDays.forEach(x => x.dust = dustByDay[x.key] ?? null); renderForecast(); }
  }

  // سعر الدولار (مرة في اليوم)
  async function loadFx(force) {
    try {
      const c = await cachedJSON('fx', 'https://open.er-api.com/v6/latest/USD', 24 * HOUR, force);
      const j = c.data, egp = j.rates.EGP, eur = egp / j.rates.EUR;
      $('iUSD').innerHTML = `${egp.toFixed(2)} ج.م <small>• اليورو ${eur.toFixed(2)}</small>`;
    } catch (e) { $('iUSD').textContent = '--'; }
  }

  const uvLabel = u => u < 3 ? 'ضعيفة' : u < 6 ? 'متوسطة' : u < 8 ? 'عالية، كاب ونضارة' : u < 11 ? 'عالية جداً، بلاش شمس من 11 لـ 3' : 'خطيرة ☀️';
  function wear(x) {
    const m = x.max;
    let s = m >= 32 ? 'لبس خفيف قطن ومعاك مية' : m >= 26 ? 'تيشيرت وخلاص' : m >= 20 ? 'تيشيرت وجاكيت خفيف بالليل' : m >= 15 ? 'سويتشيرت أو جاكيت' : 'جاكيت تقيل 🧥';
    if (x.rainP >= 40) s += ' وشمسية ☂️';
    return s;
  }

  /* ===== الشهور القبطي (الفلاحي) وأمثالها ===== */
  const COPTIC = [
    ['توت', '🌾', 'توت… يقول للحر موت', '🍃 بداية السنة القبطية والجو بيبدأ يروق'],
    ['بابه', '🚪', 'بابه… خش واقفل البوابة', '🧥 البرد بيبدأ يدخل بالليل'],
    ['هاتور', '🌱', 'هاتور… أبو الدهب المنتور', '🌾 موسم زراعة القمح'],
    ['كيهك', '🌙', 'كيهك… صباحك مساك، تقوم من فطورك تحضّر عشاك', '🌃 أقصر نهار في السنة… والليل طويل ☕'],
    ['طوبة', '🥶', 'طوبة… تخلي العجوزة كركوبة من البرد والرطوبة', '🧣 أبرد شهر… البس تقيل واشرب حاجة سخنة ☕'],
    ['أمشير', '🌪️', 'أمشير… أبو الزعابيب الكتير، ياخد العجوزة ويطير', '💨 شهر الرياح والتراب… اقفل الشبابيك 😷'],
    ['برمهات', '🌼', 'برمهات… روح الغيط وهات', '🌷 الربيع جه والخير كتير 🦋'],
    ['برمودة', '🌾', 'برمودة… دُق بالعمودة', '🌾 موسم حصاد القمح… الخير جاي 🧺'],
    ['بشنس', '🧹', 'بشنس… يكنس الغيط كنس', '🚜 الغيط بيتنضف بعد الحصاد'],
    ['بؤونة', '🔥', 'بؤونة… تكتر فيه الحرارة الملعونة', '☀️ الصيف بجد… اشرب مية كتير 💧'],
    ['أبيب', '🍇', 'أبيب… فيه العنب يطيب', '🍉 موسم العنب والبطيخ والحر لسه شغال 🥵'],
    ['مسرى', '🌊', 'مسرى… تجري فيها كل ترعة عسرة', '🏞️ أيام فيضان النيل زمان 💙'],
    ['نسيء', '⏳', 'أيام النسيء… آخر أيام السنة القبطية', '🗓️ خمس أو ست أيام بين السنتين']
  ];
  function renderCoptic() {
    try {
      const p = new Intl.DateTimeFormat('en-u-ca-coptic', { day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(new Date());
      const g = t => +((p.find(x => x.type === t) || {}).value || 0), m = g('month'), d = g('day'), y = g('year') || g('relatedYear');
      const c = COPTIC[m - 1]; if (!c) return;
      $('copCard').hidden = false;
      $('copCard').innerHTML = `<span class="cop-i">${c[1]}</span><div><small>📅 إحنا في <b>${d} ${c[0]}</b></small><b class="cop-p">«${c[2]}»</b><small class="cop-n">${c[3]}</small></div>`;
    } catch (e) {}
  }
  function renderDayInfo() {
    const x = fcDays[0]; if (!x) return;
    $('iSun').textContent = `${fmt12(x.sr)} / ${fmt12(x.ss)}`;
    const mins = Math.round((x.ss - x.sr) / 60000);
    $('iLen').textContent = `${hoursAr(Math.floor(mins / 60))} و${mins % 60} دقيقة`;
    $('iUV').innerHTML = `${Math.round(x.uv)} <small>• ${uvLabel(x.uv)}</small>`;
  }

  // تقييم اليوم: ينفع للخروج ولا لأ
  function assess(x) {
    const is = []; let L = 0;
    const add = (i, t, l) => { is.push({ i, t, l }); L = Math.max(L, l); };
    const c = x.code;
    if (c >= 95) add('⛈️', 'عاصفة رعدية', 2);
    if ((c >= 71 && c <= 77) || c === 85 || c === 86) add('❄️', 'تلج', 2);
    if (x.rainSum >= 5 || (x.rainP >= 70 && x.rainSum >= 1)) add('☔', `مطر (احتمال ${x.rainP}%)`, 2);
    else if (x.rainP >= 40 || x.rainSum >= .5) add('🌦️', `احتمال مطر ${x.rainP}%`, 1);
    if (x.max >= 40) add('🥵', `حر جداً ${Math.round(x.max)}°`, 2);
    else if (x.max >= 35) add('🔥', `حر ${Math.round(x.max)}°`, 1);
    if (x.max <= 12) add('🥶', 'برد جامد', 1);
    else if (x.min <= 8) add('🧥', `بالليل برد ${Math.round(x.min)}°`, 0);
    if (x.dust != null && x.dust >= 400) add('🌪️', 'عاصفة ترابية', 2);
    else if (x.dust != null && x.dust >= 120) add('😷', 'أتربة في الجو', 1);
    if (x.gust >= 65 || x.wind >= 45) add('💨', `رياح شديدة ${Math.round(x.gust)} كم/س`, 2);
    else if (x.gust >= 45 || x.wind >= 30) add('💨', x.dust == null ? 'رياح نشطة وممكن أتربة' : 'رياح نشطة', 1);
    if (c === 45 || c === 48) add('🌫️', 'شبورة الصبح، خلي بالك في السواقة', 0);
    if (x.uv >= 8) add('😎', 'شمس قوية', 0);
    is.sort((a, b) => b.l - a.l);
    const w = wmo(c);
    const verdict = ['👌 يوم حلو للخروج', '🙂 ينفع تخرج بس خلي بالك', '🏠 الأحسن تأجّل الخروجة'][L];
    const warn = is.filter(s => s.l >= 1).map(s => s.t).join(' و');
    const notes = is.filter(s => s.l === 0).map(s => s.t).join(' و');
    let sum = `${w.text}، العظمى ${Math.round(x.max)}° والصغرى ${Math.round(x.min)}°. `;
    sum += L === 0 ? `الجو حلو والدنيا هادية، اخرج واستمتع يا ${NICK} 😎` :
           L === 1 ? `ينفع تخرج عادي، بس خد بالك من: ${warn}.` :
                     `فيه ${warn}، فالأحسن تأجّل أي خروجة مش ضرورية.`;
    if (notes) sum += ` ملحوظة: ${notes}.`;
    sum += ` 👕 ${wear(x)}.`;
    return { level: L, issues: is, verdict, summary: sum };
  }

  const dayLabel = (d, i) => i === 0 ? 'النهارده' : i === 1 ? 'بكرة' : d.toLocaleDateString('ar-EG', { weekday: 'long' });

  function renderForecast() {
    if (!fcDays.length) return;
    fcDays.forEach(x => x.a = assess(x));
    if (selDay >= fcDays.length) selDay = 0;

    const all = fcDays.map((x, i) => ({ x, i }));
    const notable = all.filter(o => o.x.a.level >= 1);
    let html = '';
    const good = all.filter(o => o.i > 0 && o.x.a.level === 0);
    if (good.length) {
      const score = o => Math.abs((o.x.max + o.x.min) / 2 - 22);
      const best = good.reduce((b, o) => score(o) < score(b) ? o : b);
      html += `<button class="chip good" data-i="${best.i}">🏆 أحلى يوم للخروجة: ${dayLabel(best.x.date, best.i)} ${shortDate(best.x.date)}</button>`;
    }
    if (!notable.length) html += '<span class="chip ok">😎 الـ 14 يوم الجايين هاديين، مفيش مطر ولا حر ولا عواصف</span>';
    notable.slice(0, 6).forEach(o => {
      const iss = o.x.a.issues.filter(s => s.l >= 1);
      html += `<button class="chip ${o.x.a.level === 2 ? 'bad' : 'warn'}" data-i="${o.i}">${iss[0].i} ${dayLabel(o.x.date, o.i)} ${shortDate(o.x.date)}: ${iss.map(s => s.t).join('، ')}</button>`;
    });
    if (notable.length > 6) html += `<span class="chip">+${daysAr(notable.length - 6)} تانيين</span>`;
    $('alerts').innerHTML = html;

    $('days').innerHTML = fcDays.map((x, i) => {
      const w = wmo(x.code);
      return `<button class="day lv${x.a.level}${i === selDay ? ' sel' : ''}" data-i="${i}">
        <i class="lvdot"></i><span class="dn">${dayLabel(x.date, i)}</span><span class="dd">${shortDate(x.date)}</span>
        <span class="de">${w.icon}</span><b>${Math.round(x.max)}°</b><span class="dmin">${Math.round(x.min)}°</span>
        <span class="p">${x.rainP >= 20 ? '💧' + x.rainP + '%' : ''}</span></button>`;
    }).join('');
    renderDetail();

    if (!fcWarned) {
      fcWarned = true;
      const k = fcDays.findIndex((x, i) => i >= 1 && i <= 3 && x.a.level === 2);
      if (k > 0) {
        const t = fcDays[k].a.issues.filter(s => s.l === 2).map(s => s.t).join(' و');
        setTimeout(() => toast(`⚠️ ${dayLabel(fcDays[k].date, k)}: ${t} — خطط يومك على كده`, 6000), 7000);
      }
    }
  }

  function renderDetail() {
    const x = fcDays[selDay]; if (!x) return;
    const w = wmo(x.code), a = x.a, el = $('detail');
    el.hidden = false;
    el.className = `detail lv${a.level}`;
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    el.innerHTML = `
      <div class="dt-head">
        <div><div class="dt-day">${dayLabel(x.date, selDay)} • ${longDate(x.date)}</div><div class="dt-verdict">${a.verdict}</div></div>
        <div class="dt-icon">${w.icon}</div>
      </div>
      <p class="dt-sum">${a.summary}</p>
      ${a.issues.length ? `<div class="dt-issues">${a.issues.map(s => `<span class="chip ${s.l === 2 ? 'bad' : s.l === 1 ? 'warn' : ''}">${s.i} ${s.t}</span>`).join('')}</div>` : ''}
      <div class="dt-stats">
        <div class="stat">🌡️ العظمى / الصغرى<b>${Math.round(x.max)}° / ${Math.round(x.min)}°</b></div>
        <div class="stat">💧 احتمال المطر<b>${x.rainP}%</b></div>
        <div class="stat">💨 الرياح / الهبّات<b>${Math.round(x.wind)} / ${Math.round(x.gust)} كم/س</b></div>
        <div class="stat">☀️ الأشعة UV<b>${Math.round(x.uv)}</b></div>
        <div class="stat">🌅 الشروق / الغروب<b>${fmt12(x.sr)} / ${fmt12(x.ss)}</b></div>
        ${x.dust != null ? `<div class="stat">🌪️ الأتربة<b>${x.dust >= 400 ? 'شديدة' : x.dust >= 120 ? 'متوسطة' : 'قليلة'}</b></div>` : ''}
      </div>`;
  }

  function selectDay(i) {
    selDay = i;
    document.querySelectorAll('#days .day').forEach(b => b.classList.toggle('sel', +b.dataset.i === i));
    const b = document.querySelector(`#days .day[data-i="${i}"]`);
    if (b) b.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    renderDetail();
  }
  $('days').addEventListener('click', e => { const b = e.target.closest('.day'); if (b) selectDay(+b.dataset.i); });
  // سحب الأيام بالماوس يمين وشمال + عجلة الماوس
  (() => {
    const el = $('days'); let down = false, sx = 0, sl = 0, moved = false, v = 0, lx = 0, lt = 0, raf;
    el.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false; sx = lx = e.clientX; sl = el.scrollLeft; lt = performance.now(); v = 0; cancelAnimationFrame(raf);
    });
    window.addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (!moved && Math.abs(dx) > 6) { moved = true; el.classList.add('dragging'); }
      if (!moved) return;
      el.scrollLeft = sl - dx;
      const now = performance.now(); v = (e.clientX - lx) / Math.max(1, now - lt); lx = e.clientX; lt = now;
    });
    window.addEventListener('pointerup', e => {
      if (!down) return; down = false;
      if (!moved) return; // ده كان كليك عادي على يوم
      setTimeout(() => el.classList.remove('dragging'), 0);
      let vel = v * 16;
      const glide = () => { if (Math.abs(vel) < .4) return; el.scrollLeft -= vel; vel *= .93; raf = requestAnimationFrame(glide); };
      glide();
    });
    el.addEventListener('wheel', e => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const min = -(el.scrollWidth - el.clientWidth), max = el.scrollWidth - el.clientWidth;
      const sLeft = el.scrollLeft, atStart = Math.abs(sLeft) < 1, atEnd = Math.abs(sLeft) >= max - 1;
      if ((e.deltaY > 0 && atEnd) || (e.deltaY < 0 && atStart)) return; // سيب الصفحة تنزل عادي في الأطراف
      e.preventDefault(); el.scrollLeft -= e.deltaY;
    }, { passive: false });
  })();
  $('alerts').addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (b) selectDay(+b.dataset.i); });

  /* ========= مواقيت الصلاة ========= */
  const PRAYERS = { Fajr: ['الفجر', '🌄'], Sunrise: ['الشروق', '🌅'], Dhuhr: ['الظهر', '☀️'], Asr: ['العصر', '🌤️'], Maghrib: ['المغرب', '🌇'], Isha: ['العشاء', '🌙'] };
  let prayers = [], prayerDay = null, loadingPrayers = false;
  let alerted = store.get('alerted');
  let bellOn = store.get('bell') === '1';

  async function loadPrayers(force) {
    if (loadingPrayers) return; loadingPrayers = true;
    const d = new Date(), ds = `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`;
    try {
      const key = 'pr-' + ds + '-' + lk();
      try { Object.keys(localStorage).forEach(k => { if (k.startsWith('cache:pr-') && k !== 'cache:' + key) localStorage.removeItem(k); }); } catch (e) {}
      const j = (await cachedJSON(key, `https://api.aladhan.com/v1/timings/${ds}?latitude=${loc.lat}&longitude=${loc.lon}&method=5`, 2 * 24 * HOUR, force)).data;
      const t = j.data.timings;
      prayers = Object.keys(PRAYERS).map(k => {
        const [hh, mm] = t[k].slice(0, 5).split(':').map(Number);
        const dt = new Date(d); dt.setHours(hh, mm, 0, 0);
        return { k, name: PRAYERS[k][0], icon: PRAYERS[k][1], time: dt };
      });
      prayerDay = d.toDateString();
      $('plist').innerHTML = prayers.map(p => `<li data-k="${p.k}"><span>${p.icon} ${p.name}</span><b>${fmt12(p.time)}</b></li>`).join('');
      tickPrayer();
      buildAzkar();
    } catch (e) {
      $('nextName').textContent = 'مش قادر أجيب المواقيت 😕';
    }
    loadingPrayers = false;
  }

  function tickPrayer() {
    if (!prayers.length) return;
    const now = new Date();
    if (now.toDateString() !== prayerDay) { loadPrayers(); return; }

    const adhans = prayers.filter(p => p.k !== 'Sunrise');
    let next = adhans.find(p => p.time > now), prev;
    if (!next) {
      next = { ...adhans[0], time: new Date(adhans[0].time.getTime() + DAYMS) };
      prev = adhans[adhans.length - 1];
    } else {
      const i = adhans.indexOf(next);
      prev = i > 0 ? adhans[i - 1] : { ...adhans[adhans.length - 1], time: new Date(adhans[adhans.length - 1].time.getTime() - DAYMS) };
    }
    const left = Math.max(0, Math.floor((next.time - now) / 1000));
    $('nextName').textContent = `${next.icon} ${next.name}`;
    $('nextCount').textContent = hms(left);
    $('nextAt').textContent = `الساعة ${fmt12(next.time)}`;
    $('nextBar').style.width = `${Math.min(100, 100 * (now - prev.time) / (next.time - prev.time))}%`;
    $('nextBox').classList.toggle('soon', left <= 300);

    document.querySelectorAll('#plist li').forEach(li => {
      const p = prayers.find(x => x.k === li.dataset.k);
      li.classList.toggle('is-next', li.dataset.k === next.k);
      li.classList.toggle('is-done', p.time <= now && li.dataset.k !== next.k);
    });

    // عداد الفطار والسحور في رمضان
    const ic = $('iftarChip');
    if (inRamadan) {
      const f = prayers.find(p => p.k === 'Fajr').time, m = prayers.find(p => p.k === 'Maghrib').time;
      let label, target;
      if (now < f) { label = '🌙 فاضل على الفجر (السحور)'; target = f; }
      else if (now < m) { label = '🍽️ فاضل على الفطار'; target = m; }
      else { label = '🌙 فاضل على الفجر (السحور)'; target = new Date(f.getTime() + DAYMS); }
      ic.hidden = false; ic.textContent = `${label} ${hms(Math.floor((target - now) / 1000))}`;
    } else ic.hidden = true;

    // تنبيه وقت الأذان
    const due = adhans.find(p => now - p.time >= 0 && now - p.time < 60000);
    if (due && alerted !== prayerDay + due.k) {
      alerted = prayerDay + due.k; store.set('alerted', alerted);
      toast(`🕌 حان الآن موعد أذان ${due.name}`, 8000);
      if (bellOn) notify('adhan', `🕌 أذان ${due.name}`, `حان الآن موعد أذان ${due.name} — ${fmt12(due.time)}${(f => f ? `\n${f[0]}` : '')(typeof prayFadl === 'function' ? prayFadl(due.k, due.time) : null)}`, { tag: 'adhan' });
    }
  }

  function renderBell() { $('bell').textContent = bellOn ? '🔔' : '🔕'; }
  renderBell();
  $('bell').addEventListener('click', async () => {
    if (!bellOn && 'Notification' in window && Notification.permission === 'default') {
      try { await Notification.requestPermission(); } catch (e) {}
    }
    bellOn = !bellOn; store.set('bell', bellOn ? '1' : '0'); renderBell(); settingsChanged();
    $('bell').classList.remove('on'); void $('bell').offsetWidth; if (bellOn) $('bell').classList.add('on');
    toast(bellOn ? '🔔 هنبهك وقت كل أذان' : '🔕 التنبيه اتقفل');
    if (bellOn) chime();
  });

  /* ========= الأذكار ========= */
  const AZKAR = {
    morning: [
      { t: 'أصبحنا وأصبح الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير', f: 'من أذكار الصباح — رواه مسلم', c: 1 },
      { t: 'اللهم بك أصبحنا، وبك أمسينا، وبك نحيا، وبك نموت، وإليك النشور', f: 'من أذكار الصباح — رواه الترمذي', c: 1 },
      { t: 'بسم الله الذي لا يضر مع اسمه شيء في الأرض ولا في السماء وهو السميع العليم', f: 'تقال ثلاث مرات صباحاً ومساءً — رواه أبو داود والترمذي', c: 3 },
      { t: 'رضيت بالله رباً، وبالإسلام ديناً، وبمحمد ﷺ نبياً', f: 'تقال ثلاث مرات صباحاً ومساءً — رواه أبو داود', c: 3 },
      { t: 'اللهم أنت ربي لا إله إلا أنت، خلقتني وأنا عبدك، وأنا على عهدك ووعدك ما استطعت، أعوذ بك من شر ما صنعت، أبوء لك بنعمتك عليّ، وأبوء بذنبي فاغفر لي، فإنه لا يغفر الذنوب إلا أنت', f: 'سيد الاستغفار — رواه البخاري', c: 1 }
    ],
    evening: [
      { t: 'أمسينا وأمسى الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير', f: 'من أذكار المساء — رواه مسلم', c: 1 },
      { t: 'اللهم بك أمسينا، وبك أصبحنا، وبك نحيا، وبك نموت، وإليك المصير', f: 'من أذكار المساء — رواه الترمذي', c: 1 },
      { t: 'أعوذ بكلمات الله التامات من شر ما خلق', f: 'تقال ثلاث مرات مساءً — رواه مسلم والترمذي', c: 3 },
      { t: 'بسم الله الذي لا يضر مع اسمه شيء في الأرض ولا في السماء وهو السميع العليم', f: 'تقال ثلاث مرات صباحاً ومساءً — رواه أبو داود والترمذي', c: 3 },
      { t: 'اللهم أنت ربي لا إله إلا أنت، خلقتني وأنا عبدك، وأنا على عهدك ووعدك ما استطعت، أعوذ بك من شر ما صنعت، أبوء لك بنعمتك عليّ، وأبوء بذنبي فاغفر لي، فإنه لا يغفر الذنوب إلا أنت', f: 'سيد الاستغفار — رواه البخاري', c: 1 }
    ],
    general: [
      { t: 'سبحان الله وبحمده، سبحان الله العظيم', f: 'كلمتان خفيفتان على اللسان، ثقيلتان في الميزان، حبيبتان إلى الرحمن — متفق عليه', c: 33 },
      { t: 'سبحان الله وبحمده', f: 'من قالها مائة مرة حُطّت خطاياه وإن كانت مثل زبد البحر — متفق عليه', c: 100 },
      { t: 'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد، وهو على كل شيء قدير', f: 'من قالها مائة مرة في يوم كانت له عدل عشر رقاب — متفق عليه', c: 100 },
      { t: 'لا حول ولا قوة إلا بالله', f: 'كنز من كنوز الجنة — متفق عليه', c: 33 },
      { t: 'أستغفر الله وأتوب إليه', f: 'كان النبي ﷺ يستغفر الله ويتوب إليه في اليوم أكثر من سبعين مرة — رواه البخاري', c: 100 },
      { t: 'اللهم صلِّ وسلم وبارك على نبينا محمد', f: 'من صلى عليّ صلاة صلى الله عليه بها عشراً — رواه مسلم', c: 10 },
      { t: 'سبحان الله، والحمد لله، ولا إله إلا الله، والله أكبر', f: 'أحب الكلام إلى الله أربع — رواه مسلم', c: 33 },
      { t: 'لا إله إلا أنت سبحانك إني كنت من الظالمين', f: 'دعوة ذي النون، ما دعا بها مسلم في شيء إلا استجاب الله له — رواه الترمذي', c: 33 },
      { t: 'ربنا آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار', f: 'كان أكثر دعاء النبي ﷺ — رواه البخاري', c: 7 },
      { t: 'اللهم إنك عفوٌّ تحب العفو فاعفُ عني', f: 'رواه الترمذي', c: 33 },
      { t: 'يا حي يا قيوم برحمتك أستغيث، أصلح لي شأني كله، ولا تكلني إلى نفسي طرفة عين', f: 'رواه النسائي والحاكم', c: 3 },
      { t: 'حسبي الله لا إله إلا هو، عليه توكلت وهو رب العرش العظيم', f: 'تقال سبع مرات صباحاً ومساءً — رواه أبو داود', c: 7 },
      { t: 'سبحان الله وبحمده عدد خلقه، ورضا نفسه، وزنة عرشه، ومداد كلماته', f: 'رواه مسلم', c: 3 }
    ]
  };
  const FRIDAY = { t: 'اللهم صلِّ وسلم وبارك على نبينا محمد', f: 'أكثروا من الصلاة عليّ يوم الجمعة — رواه أبو داود', c: 100 };
  const Z_TAGS = { morning: 'أذكار الصباح ☀️', evening: 'أذكار المساء 🌙', general: 'ذكر الله' };
  const ZDUR = 15000;
  let zList = [], zIdx = 0, zCnt = 0, zPeriod = null, zTimer = null;
  const zKey = () => 'ztotal-' + new Date().toDateString();
  let zTotal = +(store.get(zKey()) || 0);

  function azkarPeriod() {
    const now = new Date(), g = k => (prayers.find(p => p.k === k) || {}).time;
    if (prayers.length) {
      if (now >= g('Fajr') && now < g('Dhuhr')) return 'morning';
      if (now >= g('Asr') && now < new Date(g('Isha').getTime() + 2 * 3600e3)) return 'evening';
      return 'general';
    }
    const h = now.getHours();
    return h >= 4 && h < 12 ? 'morning' : h >= 15 && h < 21 ? 'evening' : 'general';
  }
  function buildAzkar() {
    const p = azkarPeriod(); if (p === zPeriod && zList.length) return;
    zPeriod = p;
    const gen = [...AZKAR.general].sort(() => Math.random() - .5);
    zList = [...dhjAzkar(), ...(new Date().getDay() === 5 ? [FRIDAY] : []), ...(AZKAR[p] || []), ...gen];
    zIdx = 0; $('zTag').textContent = Z_TAGS[p];
    showZikr(false);
  }
  function showZikr(anim = true) {
    const z = zList[zIdx], body = $('zBody'); zCnt = 0;
    const apply = () => {
      $('zText').textContent = z.t; $('zFadl').textContent = z.f;
      $('zCount').textContent = 0; $('zTarget').textContent = z.c;
      body.classList.remove('out');
    };
    if (anim) { body.classList.add('out'); setTimeout(apply, 350); } else apply();
    restartZTimer();
  }
  function nextZikr(d = 1) { zIdx = (zIdx + d + zList.length) % zList.length; showZikr(); }
  function restartZTimer() {
    clearTimeout(zTimer);
    const bar = $('zBar');
    bar.style.transition = 'none'; bar.style.width = '0'; void bar.offsetWidth;
    bar.style.transition = `width ${ZDUR}ms linear`; bar.style.width = '100%';
    zTimer = setTimeout(() => nextZikr(1), ZDUR);
  }
  $('zNext').addEventListener('click', () => nextZikr(1));
  $('zPrev').addEventListener('click', () => nextZikr(-1));
  $('zBody').addEventListener('click', () => {
    zCnt++; zTotal++; store.set(zKey(), zTotal);
    const b = $('zCount'); b.textContent = zCnt; $('zTotal').textContent = zTotal;
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    const z = zList[zIdx];
    if (zCnt === z.c) {
      clearTimeout(zTimer);
      toast(z.c > 1 ? `✨ ما شاء الله، كمّلت ${z.c} مرة` : '✨ تقبل الله');
      confetti(18);
      zTimer = setTimeout(() => nextZikr(1), 1300);
    } else if (zCnt < z.c) restartZTimer();
  });

  /* ========= منع قفل الشاشة ========= */
  let wakeLock = null, active = false, startTime = null, tick = null, fallbackVideo = null;
  const aw = $('awake');

  async function requestLock() {
    if ('wakeLock' in navigator) {
      try {
        wakeLock = await navigator.wakeLock.request('screen');
        wakeLock.addEventListener('release', () => { wakeLock = null; });
        return true;
      } catch (e) { console.warn('Wake Lock failed:', e); }
    }
    return startFallback();
  }
  function startFallback() {
    if (fallbackVideo) return true;
    try {
      const c = document.createElement('canvas'); c.width = c.height = 2;
      fallbackVideo = document.createElement('video');
      fallbackVideo.muted = true; fallbackVideo.playsInline = true; fallbackVideo.loop = true;
      fallbackVideo.srcObject = c.captureStream(1);
      fallbackVideo.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;';
      document.body.appendChild(fallbackVideo);
      fallbackVideo.play();
      return true;
    } catch (e) { return false; }
  }
  async function start(quiet) {
    if (!(await requestLock())) { $('awSub').textContent = 'المتصفح ده مش بيدعمها 😕'; return; }
    active = true; startTime = quiet && +store.get('awakeSince') || Date.now();
    store.set('awakeOn', '1'); store.set('awakeSince', String(startTime));
    aw.classList.add('on'); aw.setAttribute('aria-pressed', 'true');
    $('awTitle').textContent = 'الشاشة صاحية 👀';
    const r = aw.getBoundingClientRect();
    if (!quiet) { confetti(30, r.left + r.width / 2, r.top + r.height / 2); toast(`👁 تمام يا ${NICK}، الشاشة مش هتقفل`); }
    tick = setInterval(update, 1000); update();
  }
  async function stop() {
    active = false; store.set('awakeOn', '');
    if (wakeLock) { await wakeLock.release(); wakeLock = null; }
    if (fallbackVideo) { fallbackVideo.remove(); fallbackVideo = null; }
    clearInterval(tick);
    aw.classList.remove('on'); aw.setAttribute('aria-pressed', 'false');
    $('awTitle').textContent = 'منع قفل الشاشة';
    $('awSub').textContent = 'دوس عشان تشغّل';
    document.title = 'Keep Awake';
  }
  function update() {
    const s = Math.floor((Date.now() - startTime) / 1000), t = hms(s);
    $('awSub').textContent = `شغال بقاله ${t}`;
    document.title = `👁 صاحي ${t}`;
    if (s % 10 === 0 && !wakeLock && 'wakeLock' in navigator && document.visibilityState === 'visible') requestLock();
    if (s > 0 && s % 3600 === 0 && s % 86400 !== 0) toast(`💧 بقالك ساعة قاعد… قوم اتمشى شوية واشرب مية يا ${NICK}`, 6000);
    if (s > 0 && s % 86400 === 0) toast('🔄 بقالك 24 ساعة شغال… اعمل ريفرش ممكن يكون فيه جديد', 60000, { label: 'ريفرش', fn: () => { store.set('awakeSince', String(Date.now())); location.reload(); } });
  }
  document.addEventListener('visibilitychange', () => {
    if (active && document.visibilityState === 'visible' && !wakeLock) requestLock();
  });
  aw.addEventListener('click', () => active ? stop() : start());

  function confetti(n = 40, x, y) {
    const colors = ['#6c63ff', '#22c1c3', '#ff7a8a', '#ffc75f', '#2ecc8f'];
    for (let i = 0; i < n; i++) {
      const c = document.createElement('div');
      c.className = 'confetti';
      c.style.background = colors[i % colors.length];
      if (x != null) { c.style.left = x + 'px'; c.style.top = y + 'px'; }
      document.body.appendChild(c);
      const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 220;
      c.animate([
        { transform: 'translate(-50%,-50%) rotate(0)', opacity: 1 },
        { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d + 120}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }
      ], { duration: 1200 + Math.random() * 600, easing: 'cubic-bezier(.2,.8,.4,1)' }).onfinish = () => c.remove();
    }
  }

  /* ========= الإجازات الرسمية ========= */
  function orthodoxEaster(y) { // عيد القيامة (الأرثوذكسي) بالميلادي
    const a = y % 4, b = y % 7, c = y % 19, d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7;
    const m = Math.floor((d + e + 114) / 31), day = ((d + e + 114) % 31) + 1;
    const dt = new Date(y, m - 1, day); dt.setDate(dt.getDate() + 13); return dt;
  }
  const FIXED_HOL = [
    [1, 7, 'عيد الميلاد المجيد', '🎄'], [1, 25, 'عيد الشرطة وثورة 25 يناير', FLAG], [4, 25, 'عيد تحرير سيناء', '🏜️'],
    [5, 1, 'عيد العمال', '🛠️'], [6, 30, 'ذكرى ثورة 30 يونيو', FLAG], [7, 23, 'ذكرى ثورة 23 يوليو', FLAG], [10, 6, 'عيد القوات المسلحة', '🎖️']
  ];
  const HIJRI_HOL = [[10, 1, 'عيد الفطر المبارك', '🎉', 3], [12, 9, 'وقفة عرفات وعيد الأضحى', '🐑', 5], [1, 1, 'رأس السنة الهجرية', '📿', 1], [3, 12, 'المولد النبوي الشريف', '🕌', 1]];
  const durAr = n => n === 1 ? 'يوم واحد' : n === 2 ? 'يومين' : `${n} أيام`;
  const fullDate = d => d.toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });

  function getHolidays() {
    const today = noon(new Date()), y = today.getFullYear(), out = [];
    [y, y + 1].forEach(yy => {
      FIXED_HOL.forEach(([m, d, n, i]) => out.push({ n, i, date: noon(new Date(yy, m - 1, d)), len: 1 }));
      const sham = orthodoxEaster(yy); sham.setDate(sham.getDate() + 1);
      out.push({ n: 'شم النسيم', i: '🌸', date: noon(sham), len: 1 });
    });
    if (hNum) {
      const back = Math.round((today - noon(new Date(y, 0, 1))) / DAYMS) + 5;
      for (let k = -back; k <= 400; k++) {
        const dt = new Date(today.getTime() + k * DAYMS), p = hParts(dt);
        HIJRI_HOL.forEach(([m, d, n, i, len]) => { if (p.m === m && p.d === d) out.push({ n, i, date: noon(dt), len, hijri: true }); });
      }
    }
    const seen = new Set();
    return out.map(h => ({ ...h, days: Math.round((h.date - today) / DAYMS) }))
              .map(h => ({ ...h, past: h.days + h.len - 1 < 0 }))
              .filter(h => (h.past ? h.date.getFullYear() === y : h.days <= 365) && !seen.has(h.n + h.date.toDateString()) && seen.add(h.n + h.date.toDateString()))
              .sort((a, b) => a.days - b.days);
  }

  let pastOpen = false;
  const NO_MOVE = ['عيد الفطر المبارك', 'وقفة عرفات وعيد الأضحى', 'شم النسيم', 'عيد الميلاد المجيد'];
  const mayMove = h => !h.past && !NO_MOVE.includes(h.n) && [0, 1, 2, 3].includes(h.date.getDay());
  // إجازة جت خميس أو حد (أو ممكن تترحّل للخميس) = ويك إند طويل 🎉
  const LONG_M = ['كلّم العيال وانزلوا على القهوة يا أسطى ☕', 'هتنام وتفخّد يا عمنا… مفيش شغل 😴', 'قوم بص على اللمبة اللي عايزة تتغير بقالها سنين 💡😂', 'خميس وجمعة وسبت… هيّص يا معلم 🎉', 'جهّز الشنطة… المصيف بيندهلك 🏖️', 'ماتش وفشار وكنبة… الإجازة دي بتاعتك ⚽🍿'];
  const LONG_F = ['خروجة مع البنات وقعدة كافيه ☕💅', 'نامي براحتك يا قمر… مفيش منبّه 😴', 'ماسك وفيلم وفشار… سبا في البيت 🧖‍♀️🍿', 'الدولاب اللي بتقولي هرتّبه من سنة… مستنيكي 😂👗', '3 أيام دلع… تستاهلي يا برنسيسة 👑', 'شوبينج ولا نوم؟ الاتنين يا ست الكل 🛍️😴'];
  const LONG_PH = () => { try { return store.get('meG') === 'f' ? LONG_F : LONG_M; } catch (e) { return LONG_M; } };
  // الإجازة + الجمعة والسبت اللي لازقين فيها = كام يوم راحة فعلاً
  const DOW_AR = ['حد', 'اتنين', 'تلات', 'أربع', 'خميس', 'جمعة', 'سبت'];
  function offSpan(h) {
    const y = h.date.getFullYear(), m = h.date.getMonth(), d = h.date.getDate(), wk = x => { const g = x.getDay(); return g === 5 || g === 6; };
    let a = 0, b = h.len - 1;
    while (wk(new Date(y, m, d + a - 1))) a--;
    while (wk(new Date(y, m, d + b + 1))) b++;
    return { from: new Date(y, m, d + a), len: b - a + 1 };
  }
  function offLabel(h) {
    const sp = offSpan(h), y = h.date.getFullYear(), m = h.date.getMonth(), d = h.date.getDate();
    const work = Array.from({ length: h.len }, (_, i) => new Date(y, m, d + i).getDay()).filter(g => g !== 5 && g !== 6).length;
    if (!work) return `${durAr(h.len)} • جت في الويك إند 😅`;
    if (sp.len > h.len) {
      const names = sp.len <= 4 ? Array.from({ length: sp.len }, (_, i) => DOW_AR[new Date(sp.from.getFullYear(), sp.from.getMonth(), sp.from.getDate() + i).getDay()]).join(' و') + ' • ' : '';
      return `${names}${durAr(sp.len)} إجازة 🎉`;
    }
    if (mayMove(h)) return `${durAr(h.len)} • ولو اترحّلت للخميس تبقى 3 أيام 🤞`;
    return durAr(h.len);
  }
  function longWeekend(h) {
    if (h.past) return '';
    const dw = h.date.getDay(), endDw = new Date(h.date.getTime() + (h.len - 1) * DAYMS).getDay(), L = LONG_PH(), pick = L[([...h.n].reduce((a, c) => a + c.charCodeAt(0), 0) + new Date().getDate()) % L.length];
    if (h.len === 1 && dw === 4) return `<span class="h-long">🎉 ${pick}</span>`;
    if (h.len === 1 && dw === 0) return `<span class="h-long">😎 ${pick}</span>`;
    if (h.len > 1 && (endDw === 4 || dw === 0)) return `<span class="h-long">🎉 ${pick}</span>`;
    if (mayMove(h)) return `<span class="h-long maybe">🤞 لو اترحّلت: ${pick}</span>`;
    return '';
  }
  // في القايمة: معلومة بس من غير هزار (الهزار في الإشعار اللي فوق)
  function longPlain(h) {
    if (h.past) return '';
    const y = h.date.getFullYear(), m = h.date.getMonth(), d = h.date.getDate();
    const work = Array.from({ length: h.len }, (_, i) => new Date(y, m, d + i).getDay()).filter(g => g !== 5 && g !== 6).length;
    const sp = offSpan(h);
    if (work && sp.len > h.len && sp.len <= 4) {
      const names = Array.from({ length: sp.len }, (_, i) => DOW_AR[new Date(sp.from.getFullYear(), sp.from.getMonth(), sp.from.getDate() + i).getDay()]).join(' و');
      return `<span class="h-long">${sp.from.getDay() === 4 ? '🎉' : '😎'} ${names}… ${sp.len} أيام راحة</span>`;
    }
    if (mayMove(h)) return `<span class="h-long maybe">↪️ ممكن تترحّل… ولو اترحّلت تبقى خميس وجمعة وسبت 🤞</span>`;
    return '';
  }
  function holItem(h) {
    if (h.past) return `<li class="h-item done"><span class="h-ico">${h.i}</span><div class="h-main"><b>${h.n}</b><small>${fullDate(h.date)} • ${durAr(h.len)}</small></div><span class="h-done">خلصت ✓</span></li>`;
    const now = h.days <= 0;
    const cls = now ? 'h-item now' : h.days <= 3 ? 'h-item near soon' : h.days <= 10 ? 'h-item near' : 'h-item';
    const left = now ? '<b class="txt">النهارده 🎊</b>' : h.days === 1 ? '<b class="txt">بكرة</b>' : h.days === 2 ? '<b class="txt">بعد يومين</b>'
               : `<b>${h.days}</b><small>${h.days <= 10 ? 'أيام' : 'يوم'}</small>`;
    return `<li class="${cls}" data-hn="${esc(h.n)}"><span class="h-ico">${h.i}</span><div class="h-main"><b>${h.n}</b><small>${fullDate(h.date)} • ${durAr(h.len)}${h.hijri ? (hConfirmed(h.date) ? ' • ✅ رسمي' : ' • تقريبي') : ''}</small>${longPlain(h)}</div><div class="h-left">${left}</div></li>`;
  }
  function renderHolidays() {
    const all = getHolidays(), list = all.filter(h => !h.past), yNow = new Date().getFullYear();
    // لو السنة دي خلاص مفيهاش إجازات تانية، منعرضش اللي خلصت… ونبدأ السنة الجديدة على نضافة
    const past = list.some(h => h.date.getFullYear() === yNow) ? all.filter(h => h.past).reverse() : [];
    const yrs = [...new Set(list.map(h => h.date.getFullYear()))].sort();
    $('holYears').textContent = yrs.length > 1 ? `${yrs[0]} – ${yrs[yrs.length - 1]}` : (yrs[0] || '');
    const recent = past.find(h => h.days + h.len - 1 >= -21); // آخر إجازة خلصت من قريب
    let html = '';
    if (recent) html += `<ul class="hlist">${holItem(recent)}</ul><div class="h-next-hint">👋 خلصت خلاص… بص على اللي جاي 👇</div>`;
    html += `<ul class="hlist">${list.map(holItem).join('')}</ul>`;
    if (past.length) html += `<details class="h-past" ${pastOpen ? 'open' : ''}><summary>✓ الإجازات اللي خلصت السنة دي (${past.length})</summary><ul class="hlist">${past.map(holItem).join('')}</ul></details>`;
    $('hlist').outerHTML = `<div id="hlist">${html}</div>`;
    const det = document.querySelector('.h-past'); if (det) det.addEventListener('toggle', () => pastOpen = det.open);

    const nx = list[0], b = $('holBanner');
    if (nx && nx.days <= 10) {
      const on = nx.days <= 0;
      b.hidden = false; b.classList.toggle('urgent', nx.days <= 3);
      $('hbEmoji').innerHTML = on ? '🏖️' : nx.days === 1 ? '🥳' : nx.i;
      $('hbTitle').textContent = on ? `${G('إنت', 'إنتي')} في إجازة ${hey(nx.date.getTime())} — ${nx.n}` : nx.days === 1 ? `بكرة إجازة ${hey(nx.date.getTime())}! ${nx.n}` : `إجازة ${nx.n} قرّبت 🎉`;
      $('hbSub').innerHTML = `${fullDate(nx.date)} <span class="hb-off">${offLabel(nx)}</span>${nx.hijri && !hConfirmed(nx.date) ? ' (تقريبي)' : ''}`;
      const fun = longWeekend(nx).replace(/<[^>]+>/g, '');
      $('hbFun').hidden = !fun; $('hbFun').textContent = fun;
      $('hbCount').innerHTML = on ? '<b>🎊</b>' : `<b>${nx.days}</b><small>${nx.days === 1 ? 'يوم' : nx.days === 2 ? 'يومين' : 'أيام'}</small>`;
      const key = new Date().toDateString() + nx.n;
      if (nx.days <= 7 && store.get('holToast') !== key) {
        store.set('holToast', key);
        setTimeout(() => { toast(on ? `🏖️ إجازة سعيدة يا ${NICK} — ${nx.n}` : `🎉 فاضل ${daysAr(nx.days)} على إجازة ${nx.n}`, 6000); confetti(30); }, 2500);
      }
    } else b.hidden = true;
  }
  // دوسة على الإجازة: ننزل عليها هي بالظبط + احتفال وكلمة حلوة
  const HOL_FUN = ['إجازة أخيراً… ريّح جسمك 😴', 'نوم للضهر؟ مسموح 😎', 'المنبه في الإجازة ممنوع ⏰🚫', 'خروجة ولا نوم؟ الاتنين 😄', 'الشغل مش هيطير… استمتع 🏖️', 'اقفل الإيميل يا عم 📵', 'جهّز الفشار والمسلسل 🍿', 'يوم من غير اجتماعات 🙌'];
  const holFun = n => /الفطر|الأضحى|عرفات/.test(n) ? ['العيدية جاهزة؟ 💸', 'كحك ولا لحمة؟ 😋', 'كل سنة وانت طيب 🎉'] : /شم النسيم/.test(n) ? ['الفسيخ مستنيك 🐟', 'لوّن البيض 🥚🎨', 'يلا على الجنينة 🌳'] : /ثورة|تحرير|القوات|الشرطة/.test(n) ? ['تحيا مصر 🇪🇬', 'العلم في البلكونة؟ 🇪🇬', 'إجازة وطنية… افتكر الأبطال 🫡'] : /الميلاد/.test(n) ? ['كل سنة والمصريين بخير 🎄', 'إجازة شتوية… بطانية وشاي ☕'] : /المولد/.test(n) ? ['حلاوة المولد فين؟ 🍬', 'العروسة ولا الحصان؟ 🪆🐴'] : /الهجرية/.test(n) ? ['سنة هجرية سعيدة 🌙', 'كل سنة وانت أقرب لربنا 🤲'] : [];
  function holCelebrate(li) {
    if (!li) return;
    const name = li.dataset.hn || '', pool = [...holFun(name), ...HOL_FUN], msg = pool[Math.floor(Math.random() * pool.length)];
    li.classList.remove('h-boom'); void li.offsetWidth; li.classList.add('h-boom');
    document.querySelectorAll('.h-fun').forEach(x => x.remove());
    const r = li.getBoundingClientRect(), b = document.createElement('div'); b.className = 'h-fun'; b.textContent = msg;
    b.style.left = (r.left + r.width / 2 + scrollX) + 'px'; b.style.top = (r.top + scrollY - 12) + 'px'; document.body.append(b); confetti(40, r.left + r.width / 2, r.top + r.height / 2);
    setTimeout(() => { b.classList.add('out'); setTimeout(() => b.remove(), 400); }, 4200);
  }
  $('holBanner').addEventListener('click', () => {
    const nx = getHolidays().find(h => !h.past), li = nx && document.querySelector(`#hlist li[data-hn="${CSS.escape(nx.n)}"]`);
    const target = li || $('s-hol');
    const y = target.getBoundingClientRect().top + scrollY - innerHeight / 2 + target.offsetHeight / 2;
    scrollTo({ top: y, behavior: 'smooth' });
    setTimeout(() => li ? holCelebrate(li) : null, 650);
  });

  /* ========= الفهرس ========= */
  const navBtns = [...document.querySelectorAll('.nav-i')];
  // التنقل: سكرول ناعم بنعمله بإيدينا (أضمن على الموبايل والآيفون) + أنيميشن للمكان اللي وصلتله
  let navLock = 0, navAnim = 0;
  function centerNav(b) {
    if (!b || innerWidth > 1000) return;
    const nav = $('sideNav'); nav.scrollTo({ left: b.offsetLeft - nav.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' });
  }
  function goTo(el, b) {
    cancelAnimationFrame(navAnim);
    const targetY = () => Math.max(0, Math.min(el.getBoundingClientRect().top + scrollY - (innerWidth <= 1000 ? 14 : 24), document.documentElement.scrollHeight - innerHeight));
    const y0 = scrollY, dist = Math.abs(targetY() - y0), dur = Math.min(900, 350 + dist * .25), t0 = performance.now();
    navLock = Date.now() + dur + 300;
    navBtns.forEach(x => x.classList.toggle('active', x === b)); centerNav(b);
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const step = now => {
      const k = Math.min(1, (now - t0) / dur), y = y0 + (targetY() - y0) * ease(k);
      window.scrollTo({ top: y, behavior: 'instant' });
      if (k < 1) navAnim = requestAnimationFrame(step);
      else { navLock = Infinity; el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1500); }
    };
    navAnim = requestAnimationFrame(step);
  }
  // لو صباعك لمس الشاشة وإحنا بنسكرول، نوقف عشان متتخانقش معاك
  addEventListener('touchstart', () => { if (navLock > Date.now()) { cancelAnimationFrame(navAnim); navLock = 0; } }, { passive: true });
  addEventListener('wheel', () => { if (navLock > Date.now()) { cancelAnimationFrame(navAnim); navLock = 0; } }, { passive: true });
  navBtns.forEach(b => b.addEventListener('click', e => {
    e.preventDefault();
    const el = $(b.dataset.t); if (!el || el.hidden) return;
    b.classList.remove('tap'); void b.offsetWidth; b.classList.add('tap');
    goTo(el, b);
  }));
  const ratios = {};
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => ratios[e.target.id] = e.isIntersecting ? e.intersectionRatio : 0);
    let best = null, max = 0;
    for (const k in ratios) if (ratios[k] > max) { max = ratios[k]; best = k; }
    if (navLock > Date.now()) return;
    navBtns.forEach(b => b.classList.toggle('active', b.dataset.t === best));
    centerNav(navBtns.find(b => b.dataset.t === best));
  }, { threshold: [0, .25, .5, .75, 1] });
  navBtns.forEach(b => { const el = $(b.dataset.t); if (el) io.observe(el); });

  /* ========= أزرار التحديث ========= */
  function wireRefresh(id, fn) {
    const b = $(id);
    b.addEventListener('click', async () => {
      b.classList.remove('ok', 'err'); b.classList.add('spin');
      const t0 = Date.now();
      let ok = true;
      try { await fn(); } catch (e) { ok = false; }
      await new Promise(r => setTimeout(r, Math.max(0, 600 - (Date.now() - t0)))); // عشان اللفة تبان
      b.classList.remove('spin'); b.classList.add(ok ? 'ok' : 'err');
      toast(ok ? '✅ اتحدث دلوقتي' : '😕 مفيش نت، سيبتلك آخر بيانات كانت عندي');
      setTimeout(() => b.classList.remove('ok', 'err'), 1600);
    });
  }
  wireRefresh('rfWx', async () => { const k = 'cache:wx-' + lk(), b = store.get(k); await Promise.all([loadWeather(true), loadAir(true)]); if (store.get(k) === b) throw 0; });
  wireRefresh('rfFc', async () => { const k = 'cache:wx-' + lk(), b = store.get(k); await Promise.all([loadWeather(true), loadAir(true)]); if (store.get(k) === b) throw 0; });
  wireRefresh('rfPr', async () => {
    const d = new Date(), k = 'cache:pr-' + `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}` + '-' + lk(), b = store.get(k);
    loadingPrayers = false; await loadPrayers(true); if (store.get(k) === b) throw 0;
  });
  wireRefresh('rfDay', async () => { const b = store.get('cache:fx'); await Promise.all([loadFx(true), loadAir(true)]); if (store.get('cache:fx') === b) throw 0; });

  /* ========= إمساكية رمضان ========= */
  let imsOpen = store.get('imsOpen') === '1', imsData = null, imsLoading = false;
  const t5 = s => (s || '').slice(0, 5);
  const to12 = s => { const [h, m] = t5(s).split(':').map(Number); return isNaN(h) ? '--' : `${h % 12 || 12}:${pad(m)}`; };
  /* ===== كلام رمضان والعيد: خفيف ومضحك + معلومات + دين ===== */
  const RAM_FUN = ['لو الفول خلص أنا مش مسئول 🫘', 'الكنافة ولا القطايف؟ القرار صعب 🥮', 'اللهم إني صائم 😤', 'فين قمر الدين؟ 🧃', 'مدفع الإفطار… اضرب! 💥', 'المسحراتي عدّى ولا لسه؟ 🥁', 'الشوربة الأول… وبعدين نشوف 🍲', 'السمبوسك محتاجين كمان طبق 🥟', 'متكلمنيش قبل الفطار 😅', 'العزومة عند مين السنة دي؟ 🍽️', 'فانوسك لسه شغال؟ 🏮', 'الكركديه ساقع؟ 🧊', 'الزبادي في السحور… سلاح سري 🥛', 'مسلسل ولا تراويح؟ التراويح طبعاً 😇'];
  const RAM_INFO = ['اشرب 8 كوبايات مية بين الفطار والسحور 💧', 'افطر على تمر… بيرفع السكر بهدوء 🌴', 'قلّل المخلل والملح في السحور عشان متعطشش 🥒', 'الفانوس المصري بدأ من أيام الفاطميين 🏮', 'الأكل بالراحة في الفطار… معدتك هتشكرك 🍽️', 'اتمشّى نص ساعة بعد الفطار 🚶', 'نام بدري شوية… السحور محتاجك صاحي ⏰'];
  const RAM_DEEN = ['رمضان كريم… والله أكرم 🤲', 'للصائم فرحتان: فرحة عند فطره وفرحة عند لقاء ربه ✨', 'دعوة الصائم مبتترَدّش… ادعي 🤲', 'من صام رمضان إيماناً واحتساباً غُفر له ما تقدم من ذنبه 💚', 'خلّصت كام جزء؟ ولو صفحة في اليوم 📖', 'فطّر صائم… وليك زي أجره 🍽️', 'السحور بركة… ولو بُق مية 🥛'];
  const RAM_LAST = ['العشر الأواخر ✨ شد حيلك', 'اللهم إنك عفو تحب العفو فاعف عنا 🤲', 'تحرّوا ليلة القدر في الوتر من العشر الأواخر 🌌', 'متنساش زكاة الفطر قبل صلاة العيد 💚', 'الكحك اتعمل ولا لسه؟ 🍪', 'البسكويت بالعجوة ولا بالسمسم؟ 🍪', 'هدوم العيد جاهزة؟ 👔', 'جهّز العيدية فكة 💸'];
  const EID_FITR_PH = ['عيد فطر سعيد 🌙', 'الكحك اتعمل؟ 🍪', 'العيدية فين يا جماعة 💸', 'بسكويت بالسمسم 🥮', 'كل سنة وانت طيب 🎉', 'تقبّل الله منا ومنكم 🤲', 'البالونة والفسحة والملاهي 🎡', 'الرنجة؟ تقليد مش فرض 😄🐟', 'صلة الرحم في العيد أجرها عظيم 💚', 'زور قرايبك… وخد العيدية 😉'];
  const EID_ADHA_PH = ['عيد أضحى مبارك 🐑', 'الخروف في البلكونة 🐑 متقربش', 'فتة ورقاق وكوارع 🍖', 'الجاموسة شايفاك 🐃', 'كل سنة وانت طيب 🎉', 'تقبّل الله منا ومنكم 🤲', 'الأضحية بتتقسم 3: ليك ولقرايبك وللمحتاجين 🥩', 'أيام التشريق أيام أكل وشرب وذكر لله 📿', 'الكبدة على الفطار 😋', 'متنساش تبعت للجيران 🍖'];
  const mixPh = (...arrs) => { const out = [], L = Math.max(...arrs.map(a => a.length)); for (let i = 0; i < L; i++) arrs.forEach(a => a[i] && out.push(a[i])); return out; };
  function ramadanInfo() {
    if (!hNum || !hTable.length) return null;
    const t = hTable[0];
    let start;
    if (t.m === 9) start = new Date(hTable[0].dt.getTime() - (t.d - 1) * DAYMS);
    else { const r = findHijri(9, 1); if (!r) return null; start = r.date; }
    let len = 30;
    for (let i = 28; i <= 30; i++) { const p = hParts(new Date(start.getTime() + i * DAYMS)); if (p.m === 10) { len = i; break; } }
    return { start: noon(start), len, year: hParts(start).y, inRam: t.m === 9, day: t.m === 9 ? t.d : 0, days: Math.round((noon(start) - noon(new Date())) / DAYMS) };
  }
  async function loadImsakiya(force) {
    const R = ramadanInfo(); if (!R || imsLoading) return false;
    let ok = true;
    imsLoading = true;
    try {
      const months = new Set();
      for (let i = 0; i <= R.len; i++) { const d = new Date(R.start.getTime() + i * DAYMS); months.add(`${d.getFullYear()}/${d.getMonth() + 1}`); }
      const byDate = {};
      for (const ym of months) {
        const c = await cachedJSON(`ims-${ym}-${lk()}`, `https://api.aladhan.com/v1/calendar/${ym}?latitude=${loc.lat}&longitude=${loc.lon}&method=5`, 90 * 24 * HOUR, force);
        if (force && Date.now() - c.t > 5000) ok = false;
        c.data.data.forEach(x => byDate[x.date.gregorian.date] = x.timings);
      }
      imsData = byDate; renderImsakiya();
    } catch (e) { ok = false; if (!imsData) $('imsWrap').innerHTML = '<div class="ims-msg">😕 مش قادر أجيب الإمساكية دلوقتي، اتأكد من النت</div>'; }
    imsLoading = false;
    return ok;
  }
  // الإمساكية: بتظهر قبل رمضان بـ 44 يوم لحد صلاة العيد (أو دايماً من الإعدادات)
  function imsState() {
    const R = ramadanInfo(), t = hToday(), mode = store.get('imsShow') || 'auto';
    let ep = null; try { ep = eidPrayerAt; } catch (e) {}
    if (t && t.m === 10 && t.d === 1 && mode === 'auto' && (!ep || Date.now() < ep.getTime() + 3600e3)) return 'eid';
    if (!R) return 'hide';
    if (sessionStorage.getItem('imsForce')) return 'show';
    return mode === 'always' || R.inRam || (R.days > 0 && R.days <= 44) ? 'show' : 'hide';
  }
  let imsLastState = '';
  setInterval(() => { const st = imsState(); if (st !== imsLastState) renderImsakiya(); }, 60000);
  function renderImsakiya() {
    const R = ramadanInfo(), el = $('s-ims'), st = imsState(); imsLastState = st;
    const nb = document.querySelector('.nav-i[data-t="s-ims"]');
    el.hidden = st === 'hide'; if (nb) nb.hidden = st === 'hide';
    if (st === 'hide') return;
    if (st === 'eid') {
      const t = hToday(); let ep = null; try { ep = eidPrayerAt; } catch (e) {}
      el.classList.remove('pinned', 'open'); $('imsPin').hidden = true; $('imsToday').hidden = true; $('imsWrap').innerHTML = '';
      $('imsTitle').textContent = `إمساكية رمضان ${t.y - 0} هـ خلصت 🌙`;
      $('imsSub').textContent = `تقبّل الله صيامك وقيامك يا ${NICK} 🤲 • صلاة العيد ${ep ? 'الساعة ' + fmt12(ep) : 'بعد الشروق بحوالي 25 دقيقة'}`;
      $('imsFoot').textContent = 'الإمساكية هتختفي بعد صلاة العيد، وترجع قبل رمضان الجاي بـ 44 يوم 🌙';
      return;
    }
    const pinned = R.inRam;
    el.classList.toggle('pinned', pinned);
    el.classList.toggle('open', pinned || imsOpen);
    $('imsHead').setAttribute('aria-expanded', String(pinned || imsOpen));
    $('imsPin').hidden = !pinned;
    const end = new Date(R.start.getTime() + (R.len - 1) * DAYMS);
    $('imsTitle').textContent = `إمساكية رمضان ${R.year} هـ • ${R.start.getFullYear()} م`;
    $('imsSub').textContent = pinned ? `رمضان كريم يا ${NICK} 🌙 النهارده ${R.day} رمضان • فاضل ${daysAr(R.len - R.day + 1)} على العيد`
      : `فاضل ${daysAr(R.days)} • من ${longDate(R.start)} لـ ${longDate(end)}${imsOpen ? '' : ' • دوس عشان تفتحها'}`;
    $('imsFoot').textContent = `حسب توقيت ${cityLabel} • الإمساك قبل الفجر بـ 10 دقايق` + (pinned ? '' : ' • التواريخ تقريبية لحد ما الرؤية تتعلن (وبتتظبط من زرار ضبط الهجري)');
    if (!(pinned || imsOpen)) return;
    if (!imsData) { loadImsakiya(); return; }
    const today = noon(new Date());
    let rows = '', todayT = null;
    for (let i = 0; i < R.len; i++) {
      const d = new Date(R.start.getTime() + i * DAYMS), key = `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`, t = imsData[key] || {};
      const isToday = d.toDateString() === today.toDateString(), past = d < today;
      if (isToday) todayT = t;
      rows += `<tr class="${isToday ? 'today' : past ? 'past' : ''}${i >= 20 ? ' last10' : ''}"><td>${i + 1}${past ? '<span class="ims-ok">✓</span>' : ''}</td><td>${d.toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long' })}</td><td>${d.getDate()}/${d.getMonth() + 1}</td>
        <td>${to12(t.Imsak)}</td><td>${to12(t.Fajr)}</td><td>${to12(t.Dhuhr)}</td><td>${to12(t.Asr)}</td><td class="iftar">${to12(t.Maghrib)}</td><td>${to12(t.Isha)}</td></tr>`;
    }
    { const ed = new Date(R.start.getTime() + R.len * DAYMS), et = imsData[`${pad(ed.getDate())}-${pad(ed.getMonth() + 1)}-${ed.getFullYear()}`];
      rows += `<tr class="eid-row"><td colspan="9">🎉 عيد الفطر المبارك • ${fullDate(ed)} • 🕌 صلاة العيد حوالي ${et ? addMin(et.Sunrise, 25) : 'بعد الشروق بـ 25 دقيقة'} (تقريبي، والأوقاف بتعلن الميعاد الرسمي)</td></tr>`; }
    $('imsWrap').innerHTML = `<table class="ims-table"><thead><tr><th>رمضان</th><th>اليوم</th><th>التاريخ</th><th>الإمساك</th><th>الفجر</th><th>الظهر</th><th>العصر</th><th>المغرب 🍽️</th><th>العشاء</th></tr></thead><tbody>${rows}</tbody></table>`;
    const tc = $('imsToday');
    if (pinned && todayT) {
      tc.hidden = false;
      tc.innerHTML = `<div class="ims-card"><small>🌙 الإمساك</small><b>${to12(todayT.Imsak)}</b></div><div class="ims-card"><small>🌄 الفجر</small><b>${to12(todayT.Fajr)}</b></div>
        <div class="ims-card hl"><small>🍽️ الفطار (المغرب)</small><b>${to12(todayT.Maghrib)}</b></div><div class="ims-card"><small>🕌 العشاء والتراويح</small><b>${to12(todayT.Isha)}</b></div>`;
      setTimeout(() => { const tr = $('imsWrap').querySelector('tr.today'), w = $('imsWrap'); if (tr) w.scrollTo({ top: tr.offsetTop - w.clientHeight / 2 + tr.offsetHeight / 2, behavior: 'smooth' }); }, 650);
    } else tc.hidden = true;
  }
  $('imsHead').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('imsHead').click(); } });
  $('imsHead').addEventListener('click', e => {
    if (e.target.closest('.rf, .shot-btn')) return;
    if ($('s-ims').classList.contains('pinned') || imsLastState === 'eid') return;
    imsOpen = !imsOpen; store.set('imsOpen', imsOpen ? '1' : '0'); renderImsakiya();
  });

  /* ========= الإمساكية: سحب + تحديث ========= */
  (() => {
    const el = $('imsWrap'); let down = false, sx = 0, sy = 0, sl = 0, st = 0, moved = false;
    el.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false; sx = e.clientX; sy = e.clientY; sl = el.scrollLeft; st = el.scrollTop;
    });
    window.addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!moved && Math.hypot(dx, dy) > 5) { moved = true; el.classList.add('dragging'); }
      if (moved) { el.scrollTop = st - dy; el.scrollLeft = sl - dx; }
    });
    window.addEventListener('pointerup', () => { if (!down) return; down = false; el.classList.remove('dragging'); });
  })();
  wireRefresh('rfIms', async () => {
    if (!$('s-ims').classList.contains('open')) { imsOpen = true; store.set('imsOpen', '1'); renderImsakiya(); }
    const ok = await loadImsakiya(true);
    if (!ok) throw 0;
  });

