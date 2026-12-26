/* Keep Awake — منتقي التاريخ، النوت والتذكيرات، النسخة الاحتياطية، Google Drive */
  /* ========= أيقونات صغيرة ========= */
  const SV = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  const CHEV_R = SV('M9 6l6 6-6 6'), CHEV_L = SV('M15 6l-6 6 6 6'), UP = SV('M6 15l6-6 6 6'), DOWN = SV('M6 9l6 6 6-6');

  /* ========= منتقي التاريخ والوقت (مودرن) ========= */
  const dtp = document.createElement('div'); dtp.className = 'dtp'; dtp.hidden = true; document.body.append(dtp);
  let dtpS = null;
  const AR_WD = ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج']; // الأسبوع بيبدأ السبت
  function openPicker(anchor, initMs, onPick, opts = {}) {
    let d = new Date(initMs || Date.now() + HOUR);
    if (!initMs) d.setMinutes(0, 0, 0);
    dtpS = { y: d.getFullYear(), m: d.getMonth(), sel: new Date(d.getFullYear(), d.getMonth(), d.getDate()), h: d.getHours() % 12 || 12, min: d.getMinutes() - d.getMinutes() % 5, pm: d.getHours() >= 12, onPick, anchor, opts, view: 'days', ys: d.getFullYear() - 7 };
    renderPicker(); dtp.hidden = false; positionPicker();
    requestAnimationFrame(() => dtp.classList.add('show'));
  }
  function closePicker() { dtp.classList.remove('show'); setTimeout(() => { if (!dtpS) dtp.hidden = true; }, 220); dtpS = null; }
  function pickedMs() { const s = dtpS, d = new Date(s.sel); if (s.opts.dateOnly) d.setHours(12, 0, 0, 0); else d.setHours(s.h % 12 + (s.pm ? 12 : 0), s.min, 0, 0); return d.getTime(); }
  function renderPicker() {
    const s = dtpS, o = s.opts, first = new Date(s.y, s.m, 1), off = (first.getDay() + 1) % 7, n = new Date(s.y, s.m + 1, 0).getDate();
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const ms = pickedMs(), late = !o.past && ms <= Date.now();
    const foot = o.dateOnly ? '🎂 ' + new Date(ms).toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }) : late ? '⏰ الوقت ده فات' : '🔔 ' + whenAr(ms);
    let body;
    if (s.view === 'years') {
      let ys = '';
      for (let y = s.ys; y < s.ys + 15; y++) ys += `<button data-y="${y}" class="${y === s.sel.getFullYear() ? 'sel' : ''}" ${o.noFuture && y > today.getFullYear() ? 'disabled' : ''}>${y}</button>`;
      body = `<div class="dtp-head"><button class="dtp-nav" data-nav="-1">${CHEV_R}</button><button class="dtp-title">${s.ys} – ${s.ys + 14}</button><button class="dtp-nav" data-nav="1">${CHEV_L}</button></div><div class="dtp-years">${ys}</div>`;
    } else {
      let cells = '';
      for (let i = 0; i < off; i++) cells += '<span></span>';
      for (let d = 1; d <= n; d++) {
        const dt = new Date(s.y, s.m, d), dis = (!o.past && dt < today) || (o.noFuture && dt > today);
        cells += `<button class="dtp-d${dt.getTime() === today.getTime() ? ' today' : ''}${dt.getTime() === s.sel.getTime() ? ' sel' : ''}" data-d="${d}" ${dis ? 'disabled' : ''}>${d}</button>`;
      }
      body = `<div class="dtp-head"><button class="dtp-nav" data-nav="-1" aria-label="الشهر اللي فات">${CHEV_R}</button><button class="dtp-title${o.years ? ' can' : ''}" data-view="years">${first.toLocaleDateString('ar-EG-u-nu-latn', { month: 'long', year: 'numeric' })}</button><button class="dtp-nav" data-nav="1" aria-label="الشهر الجاي">${CHEV_L}</button></div>
      <div class="dtp-wd">${AR_WD.map(w => `<span>${w}</span>`).join('')}</div>
      <div class="dtp-grid">${cells}</div>`;
    }
    const time = o.dateOnly ? '<div style="height:10px"></div>' : `<div class="dtp-time">
        <div class="dtp-spin" data-u="h"><button data-step="1">${UP}</button><b>${s.h}</b><button data-step="-1">${DOWN}</button></div>
        <span class="dtp-colon">:</span>
        <div class="dtp-spin" data-u="m"><button data-step="5">${UP}</button><b>${pad(s.min)}</b><button data-step="-5">${DOWN}</button></div>
        <div class="dtp-ap"><button data-ap="0" class="${s.pm ? '' : 'sel'}">ص</button><button data-ap="1" class="${s.pm ? 'sel' : ''}">م</button></div>
      </div>
      <div class="dtp-quick">${[0, 15, 30, 45].map(m => `<button data-min="${m}" class="${s.min === m ? 'sel' : ''}">:${pad(m)}</button>`).join('')}</div>`;
    dtp.innerHTML = `<div class="dtp-card">${body}${time}
      <div class="dtp-foot"><span class="${late ? 'late' : ''}">${foot}</span><div><button class="dtp-cancel">إلغاء</button><button class="dtp-ok" ${late ? 'disabled' : ''}>تمام</button></div></div>
    </div>`;
  }
  function positionPicker() {
    if (!dtpS || innerWidth <= 640) { dtp.style.left = ''; dtp.style.top = ''; return; }
    const r = dtpS.anchor.getBoundingClientRect(), w = 304, h = dtp.offsetHeight || 470;
    let top = r.bottom + 8; if (top + h > innerHeight - 10) top = Math.max(10, r.top - h - 8);
    dtp.style.top = top + 'px';
    dtp.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width / 2 - w / 2)) + 'px';
  }
  function stepPicker(u, step) {
    if (u === 'h') dtpS.h = ((dtpS.h - 1 + step + 12) % 12) + 1;
    else dtpS.min = (dtpS.min + step + 60) % 60;
    renderPicker();
  }
  dtp.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !dtpS) return;
    if (b.dataset.nav && dtpS.view === 'years') dtpS.ys += 15 * +b.dataset.nav;
    else if (b.dataset.nav) { const d = new Date(dtpS.y, dtpS.m + +b.dataset.nav, 1); dtpS.y = d.getFullYear(); dtpS.m = d.getMonth(); }
    else if (b.dataset.view) { if (!dtpS.opts.years) return; dtpS.view = 'years'; dtpS.ys = dtpS.y - 7; }
    else if (b.dataset.y) { dtpS.y = +b.dataset.y; const dd = Math.min(dtpS.sel.getDate(), new Date(dtpS.y, dtpS.m + 1, 0).getDate()); dtpS.sel = new Date(dtpS.y, dtpS.m, dd); dtpS.view = 'days'; }
    else if (b.dataset.d) dtpS.sel = new Date(dtpS.y, dtpS.m, +b.dataset.d);
    else if (b.dataset.step) { stepPicker(b.closest('.dtp-spin').dataset.u, +b.dataset.step); return; }
    else if (b.dataset.ap) dtpS.pm = b.dataset.ap === '1';
    else if (b.dataset.min) dtpS.min = +b.dataset.min;
    else if (b.classList.contains('dtp-cancel')) { closePicker(); return; }
    else if (b.classList.contains('dtp-ok')) { const ms = pickedMs(), cb = dtpS.onPick; closePicker(); cb(ms); return; }
    renderPicker();
  });
  dtp.addEventListener('wheel', e => { const sp = e.target.closest('.dtp-spin'); if (!sp || !dtpS) return; e.preventDefault(); stepPicker(sp.dataset.u, (e.deltaY < 0 ? 1 : -1) * (sp.dataset.u === 'h' ? 1 : 5)); }, { passive: false });
  document.addEventListener('pointerdown', e => { if (dtpS && !dtp.contains(e.target) && !dtpS.anchor.contains(e.target)) closePicker(); }, true);
  window.addEventListener('resize', positionPicker);
  window.addEventListener('scroll', positionPicker, { passive: true });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && dtpS) closePicker(); });

  /* ========= النوت والتذكيرات (نسخة احترافية) ========= */
  const N_COLORS = ['#6c63ff', '#22c1c3', '#ff7a8a', '#ffb020', '#2ecc8f', '#a06cff', '#8a8fa3'];
  const WD_AR = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
  let notes = [], nFilter = 'all', nQuery = '', lastDeleted = null, curId = null, ndSaveT = null, alerts = [], hiddenPre = new Set();
  try { notes = JSON.parse(store.get('notes') || '[]'); } catch (e) { notes = []; }
  const saveNotes = () => { store.set('notes', JSON.stringify(notes)); markDirty(); };
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = s => String(s).toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[\u064B-\u0652]/g, '');
  const hl = s => { const t = esc(s); if (!nQuery) return t; const q = esc(nQuery).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); return t.replace(new RegExp(q, 'gi'), m => `<mark>${m}</mark>`); };
  const findNote = id => notes.find(n => n.id === id);
  const noteTitle = n => (n.title || '').trim() || (n.items ? 'قايمة' : (n.text || '').split('\n')[0].trim()) || 'نوت من غير عنوان';
  const notePreview = n => {
    if (n.items) { const dn = n.items.filter(i => i.d).length; return `☑️ ${dn} من ${n.items.length}` + (n.items.length ? ' • ' + n.items.filter(i => !i.d).slice(0, 3).map(i => i.t).join('، ') : ''); }
    const lines = (n.text || '').split('\n'); return (n.title ? lines : lines.slice(1)).join(' ').trim();
  };
  const noteText = n => [n.title, n.items ? n.items.map(i => i.t).join('، ') : n.text].filter(Boolean).join(' • ');
  const isEmpty = n => !(n.title || '').trim() && !(n.text || '').trim() && !(n.items && n.items.some(i => i.t.trim()));
  const nextTime = n => Math.min(n.snoozeAt || Infinity, n.remindAt && !n.fired ? n.remindAt : Infinity);
  const touch = n => { n.upd = Date.now(); };

  function whenAr(ms) {
    const d = new Date(ms), diff = Math.round((noon(d) - noon(new Date())) / DAYMS);
    const day = diff === 0 ? 'النهارده' : diff === 1 ? 'بكرة' : diff === -1 ? 'امبارح' : d.toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });
    return `${day} ${fmt12(d)}`;
  }
  function whenShort(ms) {
    const d = new Date(ms), diff = Math.round((noon(d) - noon(new Date())) / DAYMS);
    if (diff === 0) return fmt12(d);
    if (diff === 1) return 'بكرة ' + fmt12(d);
    if (diff > 1 && diff < 7) return d.toLocaleDateString('ar-EG', { weekday: 'long' }) + ' ' + fmt12(d);
    return d.toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'short' });
  }
  function repAr(r, ms) {
    if (!r || r.type === 'none') return '';
    if (r.type === 'daily') return 'كل يوم';
    if (r.type === 'weekly') return `كل ${WD_AR[new Date(ms).getDay()]}`;
    return 'كل ' + [6, 0, 1, 2, 3, 4, 5].filter(d => r.days.includes(d)).map(d => WD_AR[d]).join(' و');
  }
  function nextOcc(n, after) {
    const r = n.repeat; if (!r || r.type === 'none') return null;
    const d = new Date(n.remindAt); let g = 0;
    if (r.type === 'daily') { do d.setDate(d.getDate() + 1); while (d.getTime() <= after && ++g < 4000); }
    else if (r.type === 'weekly') { do d.setDate(d.getDate() + 7); while (d.getTime() <= after && ++g < 600); }
    else { do d.setDate(d.getDate() + 1); while ((d.getTime() <= after || !r.days.includes(d.getDay())) && ++g < 4000); }
    return d.getTime();
  }
  function quickTime(r) {
    const d = new Date();
    if (r === '1h') return Date.now() + HOUR;
    if (r === 'night') { d.setHours(21, 0, 0, 0); if (d <= new Date()) d.setDate(d.getDate() + 1); return d.getTime(); }
    if (r === 'tmr') { d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); return d.getTime(); }
    if (r === 'week') { d.setDate(d.getDate() + 7); d.setHours(9, 0, 0, 0); return d.getTime(); }
    if (r === 'next9') { d.setHours(9, 0, 0, 0); if (d <= new Date()) d.setDate(d.getDate() + 1); return d.getTime(); }
    return null;
  }
  function setPlaceholder() { $('nQuick').placeholder = `اكتب نوت… أو "اجتماع بكرة الساعة 10" وأنا أعمله تذكير يا ${NICK}`; }
  setPlaceholder();

  /* ---- القايمة في الصفحة (كل نوت زرار) ---- */
  function rowHTML(n) {
    const now = Date.now(), t = nextTime(n);
    let meta = '';
    if (n.pinned) meta += '<span class="ntb pin" title="متثبتة">📌</span>';
    if (t !== Infinity) { const soon = t - now < 3 * HOUR; meta += `<span class="ntb ${soon ? 'soon' : ''}">🔔 ${whenShort(t)}</span>`; }
    else if (n.remindAt && n.fired && !n.repeat && !n.done) meta += '<span class="ntb late">⏰ فات ميعاده</span>';
    if (n.repeat) meta += '<span class="ntb" title="بيتكرر">🔁</span>';
    if (n.items) { const dn = n.items.filter(i => i.d).length; meta += `<span class="ntb">☑️ ${dn}/${n.items.length}</span>`; }
    return `<button class="nt-row${n.done ? ' done' : ''}${n.id === curId ? ' open' : ''}" data-id="${n.id}" style="--nc:${n.color}">
      <span class="nt-dot"></span>
      <span class="nt-main"><b>${hl(noteTitle(n))}</b><small>${hl(notePreview(n)) || '&nbsp;'}</small></span>
      <span class="nt-meta">${meta}</span>
      <svg class="nt-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>
    </button>`;
  }
  function renderNotes() {
    const active = notes.filter(n => !n.done), withRem = n => nextTime(n) !== Infinity || (n.remindAt && n.fired && !n.repeat);
    $('ntAll').textContent = active.length || '';
    $('ntRem').textContent = active.filter(withRem).length || '';
    $('ntPin').textContent = notes.filter(n => n.pinned && !n.done).length || '';
    $('ntDone').textContent = notes.filter(n => n.done).length || '';
    let html = '';
    const grp = (title, list) => { if (list.length) html += `<div class="nt-grp">${title}<i>${list.length}</i></div>` + list.map(rowHTML).join(''); };
    const byUpd = (a, b) => (b.upd || b.created) - (a.upd || a.created), byTime = (a, b) => nextTime(a) - nextTime(b);
    if (nQuery) {
      const q = norm(nQuery), res = notes.filter(n => norm(noteText(n)).includes(q)).sort(byUpd);
      $('nCount').textContent = `${res.length} نتيجة`;
      html = res.map(rowHTML).join('');
      if (!res.length) html = `<div class="nt-empty"><span>🔍</span>مفيش نوت فيها "${esc(nQuery)}"</div>`;
    } else {
      $('nCount').textContent = active.length ? `${active.length}` : '';
      if (nFilter === 'all') {
        const pin = active.filter(n => n.pinned).sort(byUpd), rem = active.filter(n => !n.pinned && withRem(n)).sort(byTime), rest = active.filter(n => !n.pinned && !withRem(n)).sort(byUpd);
        grp('📌 متثبتة', pin); grp('⏰ عليها تذكير', rem); grp(pin.length || rem.length ? '🗒️ باقي النوت' : '🗒️ النوت', rest);
      } else if (nFilter === 'rem') grp('⏰ التذكيرات', active.filter(withRem).sort(byTime));
      else if (nFilter === 'pin') grp('📌 متثبتة', notes.filter(n => n.pinned && !n.done).sort(byUpd));
      else grp('✓ خلصت', notes.filter(n => n.done).sort(byUpd));
      if (!html) html = `<div class="nt-empty"><span>${nFilter === 'done' ? '🎯' : '🗒️'}</span>${nFilter === 'done' ? 'لسه مفيش حاجة خلصت' : nFilter === 'rem' ? 'مفيش تذكيرات… افتح أي نوت واختار ميعاد' : nFilter === 'pin' ? 'مفيش حاجة متثبتة' : 'مفيش نوت لسه… اكتب أول واحدة فوق ✍️'}</div>`;
    }
    $('nList').innerHTML = html;
    renderNotesFoot(); renderRemBell();
  }
  function renderNotesFoot() {
    const con = store.get('gConnected'), last = +store.get('gLastSync') || 0;
    $('nFoot').innerHTML = con
      ? `<span class="nf-ok">☁️ متزامنة مع Google Drive${last ? ' • آخر مزامنة ' + whenAr(last) : ''}</span><button id="nfSync">زامن دلوقتي</button>`
      : `<span>💾 محفوظة على الجهاز ده بس</span><button id="nfLogin">سجّل دخول بجوجل عشان تتحفظ في Drive</button>`;
  }
  $('nFoot').addEventListener('click', async e => {
    if (e.target.id === 'nfLogin') openSettings(false);
    if (e.target.id === 'nfSync') { e.target.disabled = true; e.target.textContent = 'بيزامن…'; try { await syncUp(''); toast('☁️ اتزامنت'); } catch (er) { toast('😕 المزامنة ماتمتش'); } renderNotesFoot(); }
  });
  $('nTabs').addEventListener('click', e => { const b = e.target.closest('.n-tab'); if (!b) return; nFilter = b.dataset.f; document.querySelectorAll('.n-tab').forEach(x => x.classList.toggle('sel', x === b)); renderNotes(); });
  $('nSearch').addEventListener('input', () => { nQuery = $('nSearch').value.trim(); $('nSearchX').hidden = !nQuery; renderNotes(); });
  $('nSearchX').addEventListener('click', e => { e.preventDefault(); $('nSearch').value = ''; nQuery = ''; $('nSearchX').hidden = true; renderNotes(); });
  $('nList').addEventListener('click', e => { const r = e.target.closest('.nt-row'); if (r) openNote(r.dataset.id); });
  function newNote(extra = {}) { return { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), title: '', text: '', items: null, color: N_COLORS[0], pinned: false, done: false, created: Date.now(), upd: Date.now(), remindAt: null, repeat: null, lead: 10, fired: false, snoozeAt: null, ...extra }; }
  // فهم المواعيد من الكلام: "اجتماع بكرة الساعة 10" أو "اشرب الدوا بعد ساعتين" أو "مكالمة الخميس بالليل"
  const WD_MAP = { 'الحد': 0, 'الأحد': 0, 'الاحد': 0, 'الاتنين': 1, 'الإثنين': 1, 'الاثنين': 1, 'التلات': 2, 'الثلاثاء': 2, 'التلاتاء': 2, 'الأربع': 3, 'الاربع': 3, 'الأربعاء': 3, 'الاربعاء': 3, 'الخميس': 4, 'الجمعة': 5, 'الجمعه': 5, 'السبت': 6 };
  function parseWhen(txt) {
    let s0 = txt.replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)), s = ' ' + s0 + ' ', m;
    const cut = x => { s = s.replace(x, ' '); };
    if ((m = s.match(/\sبعد\s+(نص|ربع)\s+ساع[ةه]/))) { cut(m[0]); return { ms: Date.now() + (m[1] === 'نص' ? 30 : 15) * 60000, clean: s.replace(/\s+/g, ' ').trim() }; }
    if ((m = s.match(/\sبعد\s+(ساعتين|ساع[ةه]|(\d+)\s*(?:ساعات|ساع[ةه]))/))) { cut(m[0]); return { ms: Date.now() + (m[1] === 'ساعتين' ? 2 : m[2] ? +m[2] : 1) * HOUR, clean: s.replace(/\s+/g, ' ').trim() }; }
    if ((m = s.match(/\sبعد\s+(\d+)\s*(?:دقيق[ةه]|دقايق|دقائق|د)(?=\s)/))) { cut(m[0]); return { ms: Date.now() + +m[1] * 60000, clean: s.replace(/\s+/g, ' ').trim() }; }
    let dayOff = null, h = null, mi = 0, per = null;
    if ((m = s.match(/\s(بعد\s+بكر[ةه])\s/))) { dayOff = 2; cut(m[1]); }
    else if ((m = s.match(/\s(بكر[ةه])\s/))) { dayOff = 1; cut(m[1]); }
    else if ((m = s.match(/\s(النهارده|انهارده|النهاردة|اليوم)\s/))) { dayOff = 0; cut(m[1]); }
    else { outer: for (const pre of ['يوم\\s+', '']) for (const k in WD_MAP) { const r = new RegExp('\\s' + pre + '(' + k + ')\\s'); if ((m = s.match(r))) { const t = new Date().getDay(); dayOff = (WD_MAP[k] - t + 7) % 7 || 7; cut(m[0]); break outer; } } }
    if ((m = s.match(/\s(الصبح|صباحا|صباحاً|بالليل|بليل|الليل|بالليله|مساء|مساءً|الضهر|الظهر|العصر|المغرب|العشا)\s/))) { per = m[1]; cut(m[1]); }
    const tm = s.match(/\s(?:الساع[ةه]\s*)?(\d{1,2})(?:[:.](\d{2}))?\s*(ونص|وربع|الا\s*ربع|إلا\s*ربع)?\s*(ص|م)?(?=\s)/);
    const hasClock = /الساع[ةه]/.test(s);
    if (tm && (hasClock || per || dayOff != null || tm[4])) {
      h = +tm[1]; mi = tm[2] ? +tm[2] : 0;
      if (tm[3]) mi = tm[3] === 'ونص' ? 30 : tm[3] === 'وربع' ? 15 : (h = h - 1, 45);
      if (tm[4] === 'م') per = per || 'م'; if (tm[4] === 'ص') per = per || 'ص';
      cut(tm[0]);
    }
    if (dayOff == null && h == null && !per) return null;
    if (h == null) h = { 'الصبح': 9, 'صباحا': 9, 'صباحاً': 9, 'الضهر': 13, 'الظهر': 13, 'العصر': 16, 'المغرب': 18, 'العشا': 20 }[per] || (per ? 21 : 9);
    else if (h <= 12) {
      const pm = per && !/الصبح|صباح|ص$/.test(per) && per !== 'ص';
      if (pm && h < 12) h += 12; else if (!per && h >= 1 && h <= 7) h += 12; else if (per === 'ص' || /الصبح|صباح/.test(per || '')) { if (h === 12) h = 0; }
    }
    const d = new Date(); d.setHours(h, mi, 0, 0);
    if (dayOff != null) d.setDate(d.getDate() + dayOff); else if (d <= new Date()) d.setDate(d.getDate() + 1);
    if (d <= new Date()) return null;
    const clean = s.replace(/\s(?:على|في|يوم)\s*$/, ' ').replace(/\s+/g, ' ').trim();
    return { ms: d.getTime(), clean };
  }
  let qParse = null, qSkip = false;
  $('nQuick').addEventListener('input', () => {
    const v = $('nQuick').value.trim(); qSkip = false;
    qParse = v.length > 3 ? parseWhen(v) : null;
    const el = $('nParse'); el.hidden = !qParse;
    if (qParse) el.innerHTML = `🔔 هيتعمل تذكير: ${whenAr(qParse.ms)}${qParse.clean && qParse.clean !== v ? ` • "${esc(qParse.clean)}"` : ''}<button id="nParseX">من غير تذكير</button>`;
  });
  $('nParse').addEventListener('click', e => { if (e.target.id === 'nParseX') { qSkip = true; $('nParse').hidden = true; $('nQuick').focus(); } });
  $('nQuick').addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    const v = $('nQuick').value.trim(); if (!v) return;
    const p = !qSkip && qParse;
    const n = newNote(p ? { title: p.clean || v, remindAt: p.ms } : { text: v });
    notes.unshift(n); saveNotes(); renderNotes(); $('nQuick').value = ''; $('nParse').hidden = true; qParse = null;
    if (p && 'Notification' in window && Notification.permission === 'default') { try { Notification.requestPermission(); } catch (er) {} }
    if (p) toast(`🔔 تمام، هفكرك ${whenAr(p.ms)}`, 4500, { label: 'افتحها', fn: () => openNote(n.id) });
    else toast('📝 اتحفظت', 4000, { label: 'ضيف تذكير', fn: () => openNote(n.id, true) });
  });
  $('nNew').addEventListener('click', () => openNote(null));
  $('nQuickList').addEventListener('click', () => openNote(null, false, true));

  /* ---- الدرج اللي بيفتح على الشمال ---- */
  $('ndColors').innerHTML = N_COLORS.map(c => `<button class="nd-dot" style="background:${c}" data-c="${c}" aria-label="لون"></button>`).join('');
  function openNote(id, focusRem, asList) {
    let n = id ? findNote(id) : null;
    if (!n) { n = newNote(asList ? { items: [] } : {}); n._draft = true; notes.unshift(n); }
    curId = n.id;
    fillDrawer(n);
    $('ndBack').hidden = false; $('nd').classList.add('open'); $('nd').setAttribute('aria-hidden', 'false');
    document.querySelectorAll('.nt-row').forEach(r => r.classList.toggle('open', r.dataset.id === curId));
    setTimeout(() => { if (focusRem) $('ndRemSec').scrollIntoView({ behavior: 'smooth', block: 'center' }); else if (n._draft) (n.items ? $('ndTitle') : $('ndText')).focus(); }, 320);
  }
  function closeNote() {
    const n = findNote(curId);
    if (n && (n._draft || isEmpty(n)) && isEmpty(n)) notes = notes.filter(x => x !== n);
    else if (n) delete n._draft;
    curId = null; $('nd').classList.remove('open'); $('nd').setAttribute('aria-hidden', 'true'); $('ndBack').hidden = true;
    store.set('notes', JSON.stringify(notes)); renderNotes();
  }
  function fillDrawer(n) {
    $('nd').style.setProperty('--nc', n.color);
    $('ndColors').querySelectorAll('.nd-dot').forEach(b => b.classList.toggle('sel', b.dataset.c === n.color));
    $('ndPin').classList.toggle('on', !!n.pinned);
    $('ndMode').textContent = n.items ? '📝' : '☑️'; $('ndMode').title = n.items ? 'حوّلها لنص' : 'حوّلها لقايمة';
    $('ndTitle').value = n.title || '';
    $('ndText').hidden = !!n.items; $('ndList').hidden = !n.items;
    if (!n.items) { $('ndText').value = n.text || ''; autoGrow($('ndText')); } else renderItems(n);
    renderRemSec(n);
    $('ndDone').textContent = n.done ? '↩️ رجّعها' : '✓ خلصت';
    $('ndMeta').textContent = `اتعملت ${whenAr(n.created)}${n.upd && n.upd - n.created > 60000 ? ' • آخر تعديل ' + whenAr(n.upd) : ''}`;
  }
  function autoGrow(t) { t.style.height = 'auto'; t.style.height = Math.max(160, t.scrollHeight) + 'px'; }
  function saved(n) {
    touch(n); delete n._draft;
    clearTimeout(ndSaveT);
    const s = $('ndSaved'); s.classList.remove('show'); void s.offsetWidth; s.classList.add('show');
    ndSaveT = setTimeout(() => { saveNotes(); renderNotes(); }, 350);
  }
  $('ndTitle').addEventListener('input', () => { const n = findNote(curId); if (!n) return; n.title = $('ndTitle').value; saved(n); });
  $('ndText').addEventListener('input', () => { const n = findNote(curId); if (!n) return; n.text = $('ndText').value; autoGrow($('ndText')); saved(n); });
  $('ndColors').addEventListener('click', e => { const b = e.target.closest('.nd-dot'), n = findNote(curId); if (!b || !n) return; n.color = b.dataset.c; fillDrawer(n); saved(n); });
  $('ndPin').addEventListener('click', () => { const n = findNote(curId); if (!n) return; n.pinned = !n.pinned; $('ndPin').classList.toggle('on', n.pinned); saved(n); toast(n.pinned ? '📌 اتثبتت فوق' : 'اتشال التثبيت'); });
  $('ndMode').addEventListener('click', () => {
    const n = findNote(curId); if (!n) return;
    if (n.items) { n.text = n.items.map(i => i.t).join('\n'); n.items = null; }
    else { n.items = (n.text || '').split('\n').map(t => t.trim()).filter(Boolean).map(t => ({ t, d: false })); n.text = ''; }
    fillDrawer(n); saved(n);
  });
  $('ndDel').addEventListener('click', () => {
    const n = findNote(curId); if (!n) return;
    const i = notes.indexOf(n); const wasEmpty = isEmpty(n);
    notes.splice(i, 1); curId = null; closeNote();
    if (wasEmpty) return;
    tomb(n.id); lastDeleted = { n, i }; saveNotes(); renderNotes();
    toast('🗑️ اتمسحت', 6000, { label: 'تراجع', fn: () => { if (!lastDeleted) return; notes.splice(lastDeleted.i, 0, lastDeleted.n); untomb(lastDeleted.n.id); touch(lastDeleted.n); lastDeleted = null; saveNotes(); renderNotes(); } });
  });
  $('ndDone').addEventListener('click', () => {
    const n = findNote(curId); if (!n || isEmpty(n)) return;
    n.done = !n.done; touch(n); delete n._draft; saveNotes();
    if (n.done) { const r = $('ndDone').getBoundingClientRect(); confetti(24, r.left + r.width / 2, r.top); toast(`✅ عاش يا ${NICK}`); }
    closeNote();
  });
  $('ndShare').addEventListener('click', async () => {
    const n = findNote(curId); if (!n || isEmpty(n)) return;
    const body = n.items ? n.items.map(i => (i.d ? '✅ ' : '⬜ ') + i.t).join('\n') : (n.text || '');
    const txt = [n.title, body, n.remindAt ? '🔔 ' + whenAr(n.remindAt) : ''].filter(Boolean).join('\n\n');
    try { if (navigator.share) { await navigator.share({ title: noteTitle(n), text: txt }); return; } } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(txt); toast('📋 اتنسخت… الصقها في أي مكان'); } catch (e) { toast('😕 مقدرتش أنسخها'); }
  });
  $('ndClose').addEventListener('click', closeNote);
  $('ndBack').addEventListener('click', closeNote);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && curId && !dtpS) closeNote(); });

  // القايمة جوه الدرج
  function renderItems(n) {
    const dn = n.items.filter(i => i.d).length, pct = n.items.length ? Math.round(dn / n.items.length * 100) : 0;
    $('ndList').innerHTML = `<div class="ndl-prog"><span>${dn} من ${n.items.length}</span><div class="n-prog"><i style="width:${pct}%"></i></div></div>
      ${n.items.map((it, k) => `<div class="ndl-item${it.d ? ' on' : ''}" data-k="${k}"><button class="n-cb" data-a="cb" aria-label="علّم">${it.d ? '✓' : ''}</button><input class="ndl-in" value="${esc(it.t)}" data-k="${k}"><button class="ndl-x" data-a="x" aria-label="امسح">✕</button></div>`).join('')}
      <div class="ndl-add"><span>＋</span><input id="ndlNew" placeholder="ضيف بند واضغط Enter"></div>`;
  }
  $('ndList').addEventListener('click', e => {
    const b = e.target.closest('[data-a]'), n = findNote(curId); if (!b || !n) return;
    const k = +b.closest('.ndl-item').dataset.k;
    if (b.dataset.a === 'cb') {
      n.items[k].d = !n.items[k].d;
      if (n.items.length && n.items.every(i => i.d)) { const r = b.getBoundingClientRect(); confetti(22, r.left, r.top); toast('🎉 القايمة كلها خلصت!'); }
    } else n.items.splice(k, 1);
    renderItems(n); saved(n);
  });
  $('ndList').addEventListener('input', e => { const n = findNote(curId); if (!n || !e.target.classList.contains('ndl-in')) return; n.items[+e.target.dataset.k].t = e.target.value; saved(n); });
  $('ndList').addEventListener('keydown', e => {
    const n = findNote(curId); if (!n) return;
    if (e.target.id === 'ndlNew' && e.key === 'Enter') {
      const v = e.target.value.trim(); if (!v) return;
      n.items.push({ t: v, d: false }); renderItems(n); saved(n); $('ndlNew').focus();
    } else if (e.target.classList.contains('ndl-in')) {
      const k = +e.target.dataset.k;
      if (e.key === 'Enter') { e.preventDefault(); n.items.splice(k + 1, 0, { t: '', d: false }); renderItems(n); saved(n); $('ndList').querySelector(`.ndl-in[data-k="${k + 1}"]`).focus(); }
      if (e.key === 'Backspace' && !e.target.value) { e.preventDefault(); n.items.splice(k, 1); renderItems(n); saved(n); const p = $('ndList').querySelector(`.ndl-in[data-k="${Math.max(0, k - 1)}"]`); (p || $('ndlNew')).focus(); }
    }
  });

  // التذكير جوه الدرج
  function renderRemSec(n) {
    const has = !!n.remindAt;
    $('ndRemSec').classList.toggle('has', has);
    $('ndWhen').innerHTML = has ? `<b>${whenAr(n.snoozeAt && n.snoozeAt > Date.now() ? n.snoozeAt : n.remindAt)}</b>${n.repeat ? ` <span>🔁 ${repAr(n.repeat, n.remindAt)}</span>` : ''}${n.fired && !n.repeat ? ' <span class="late">فات ميعاده</span>' : ''}` : '<span class="muted">مفيش تذكير… اختار ميعاد من تحت</span>';
    $('ndRemClear').hidden = !has;
    $('ndRepRow').hidden = $('ndLeadRow').hidden = !has;
    const rt = (n.repeat && n.repeat.type) || 'none';
    $('ndRep').querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.rep === rt));
    $('ndDays').hidden = rt !== 'days';
    $('ndDays').querySelectorAll('button').forEach(b => b.classList.toggle('sel', !!n.repeat && n.repeat.days.includes(+b.dataset.d)));
    const ld = String(n.lead ?? 10);
    $('ndLead').querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.l === ld));
  }
  function setRem(n, ms) {
    n.remindAt = ms; n.fired = false; n.snoozeAt = null; if (n.lead == null) n.lead = 10;
    if (n.repeat && n.repeat.type === 'days' && !n.repeat.days.includes(new Date(ms).getDay())) n.repeat.days.push(new Date(ms).getDay());
    if ('Notification' in window && Notification.permission === 'default') { try { Notification.requestPermission(); } catch (e) {} }
    renderRemSec(n); saved(n); toast(`🔔 هفكرك ${whenAr(ms)}`);
  }
  $('ndQuick').addEventListener('click', e => {
    const b = e.target.closest('button'), n = findNote(curId); if (!b || !n) return;
    if (b.dataset.r === 'pick') { openPicker(b, n.remindAt && n.remindAt > Date.now() ? n.remindAt : null, ms => setRem(n, ms)); return; }
    setRem(n, quickTime(b.dataset.r));
  });
  $('ndRemClear').addEventListener('click', () => { const n = findNote(curId); if (!n) return; n.remindAt = null; n.repeat = null; n.snoozeAt = null; n.fired = false; renderRemSec(n); saved(n); toast('اتشال التذكير'); });
  $('ndRep').addEventListener('click', e => {
    const b = e.target.closest('button'), n = findNote(curId); if (!b || !n || !n.remindAt) return;
    const t = b.dataset.rep;
    n.repeat = t === 'none' ? null : { type: t, days: t === 'days' ? [new Date(n.remindAt).getDay()] : [] };
    if (n.repeat && n.remindAt <= Date.now()) { n.remindAt = nextOcc({ remindAt: n.remindAt - DAYMS, repeat: n.repeat }, Date.now()); n.fired = false; }
    renderRemSec(n); saved(n);
  });
  $('ndDays').addEventListener('click', e => {
    const b = e.target.closest('button'), n = findNote(curId); if (!b || !n || !n.repeat) return;
    const d = +b.dataset.d, ds = n.repeat.days;
    n.repeat.days = ds.includes(d) ? (ds.length > 1 ? ds.filter(x => x !== d) : ds) : [...ds, d];
    if (!n.repeat.days.includes(new Date(n.remindAt).getDay())) { n.remindAt = nextOcc({ remindAt: n.remindAt - DAYMS, repeat: n.repeat }, Date.now() - 1); n.fired = false; }
    renderRemSec(n); saved(n);
  });
  $('ndLead').addEventListener('click', e => { const b = e.target.closest('button'), n = findNote(curId); if (!b || !n) return; n.lead = +b.dataset.l; renderRemSec(n); saved(n); });

  /* ---- محرك التذكيرات: تنبيه قبلها + تنبيه وقتها ---- */
  function fireNote(n) {
    if (!alerts.includes(n.id)) alerts.push(n.id);
    chime();
    if ('Notification' in window && Notification.permission === 'granted') { try { new Notification('🔔 ' + noteTitle(n), { body: notePreview(n).slice(0, 120) || 'تذكير من Keep Awake', tag: n.id }); } catch (e) {} }
    const bell = $('remBell'); bell.classList.remove('ring'); void bell.offsetWidth; bell.classList.add('ring');
  }
  function checkReminders() {
    const now = Date.now(); let changed = false;
    notes.forEach(n => {
      if (n.done) return;
      if (n.snoozeAt && n.snoozeAt <= now) { n.snoozeAt = null; touch(n); fireNote(n); changed = true; }
      if (n.remindAt && !n.fired && n.remindAt <= now) {
        fireNote(n); changed = true; touch(n);
        if (n.repeat) n.remindAt = nextOcc(n, now); else n.fired = true;
      }
      // تنبيه خفيف قبل الميعاد
      const t = nextTime(n), L = (n.lead || 0) * 60000;
      if (L && t !== Infinity && now >= t - L && now < t) {
        const k = 'pre-' + n.id + '-' + t;
        if (!store.get(k)) { store.set(k, '1'); try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(.12, actx.currentTime); g.gain.exponentialRampToValueAtTime(.001, actx.currentTime + .6); o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + .6); } catch (e) {} }
      }
    });
    if (changed) { saveNotes(); renderNotes(); }
    renderRemBar();
  }
  function renderRemBar() {
    const bar = $('remBar'), now = Date.now();
    alerts = alerts.filter(id => { const n = findNote(id); return n && !n.done; });
    if (alerts.length) {
      const n = findNote(alerts[0]);
      bar.className = 'rem-bar due show'; bar.hidden = false; bar.style.setProperty('--nc', n.color);
      $('rbIco').textContent = '🔔';
      $('rbTitle').textContent = noteTitle(n);
      $('rbSub').textContent = `دلوقتي${alerts.length > 1 ? ` • و${alerts.length - 1} تذكير كمان` : ''}${notePreview(n) ? ' • ' + notePreview(n).slice(0, 50) : ''}`;
      if (bar.dataset.mode !== 'due-' + n.id) {
        bar.dataset.mode = 'due-' + n.id;
        $('rbActs').innerHTML = `<button class="rb-pri" data-rb="done">✓ تمام</button><button data-rb="s5">5 د</button><button data-rb="s15">15 د</button><button data-rb="s60">ساعة</button><button data-rb="open" title="افتح">↗</button>`;
      }
      return;
    }
    let best = null;
    notes.forEach(n => { if (n.done) return; const t = nextTime(n), L = (n.lead || 0) * 60000; if (L && t !== Infinity && now >= t - L && now < t && !hiddenPre.has(n.id + t) && (!best || t < best.t)) best = { n, t }; });
    if (best) {
      const left = Math.max(0, Math.floor((best.t - now) / 1000));
      bar.className = 'rem-bar show'; bar.hidden = false; bar.style.setProperty('--nc', best.n.color);
      $('rbIco').textContent = '⏰';
      $('rbTitle').textContent = noteTitle(best.n);
      $('rbSub').innerHTML = `بعد <b class="rb-cd">${left >= 3600 ? hms(left) : pad(Math.floor(left / 60)) + ':' + pad(left % 60)}</b> • الساعة ${fmt12(new Date(best.t))}`;
      if (bar.dataset.mode !== 'pre-' + best.n.id) {
        bar.dataset.mode = 'pre-' + best.n.id; bar.dataset.key = best.n.id + best.t;
        $('rbActs').innerHTML = `<button data-rb="open">افتح</button><button data-rb="hide" title="خبّيه">✕</button>`;
      }
      bar.dataset.nid = best.n.id;
      return;
    }
    if (!bar.hidden) { bar.classList.remove('show'); bar.dataset.mode = ''; setTimeout(() => { if (!bar.classList.contains('show')) bar.hidden = true; }, 300); }
  }
  $('rbActs').addEventListener('click', e => {
    const b = e.target.closest('[data-rb]'); if (!b) return;
    const a = b.dataset.rb, bar = $('remBar');
    const id = bar.classList.contains('due') ? alerts[0] : bar.dataset.nid, n = findNote(id); if (!n) return;
    if (a === 'open') { openNote(n.id); return; }
    if (a === 'hide') { hiddenPre.add(bar.dataset.key); renderRemBar(); return; }
    alerts = alerts.filter(x => x !== n.id);
    if (a === 'done') { if (!n.repeat) n.done = true; touch(n); toast(n.repeat ? `👌 تمام، هفكرك تاني ${whenAr(n.remindAt)}` : `✅ عاش يا ${NICK}`); }
    else { const m = { s5: 5, s15: 15, s60: 60 }[a]; n.snoozeAt = Date.now() + m * 60000; touch(n); toast(`⏰ هفكرك بعد ${m === 60 ? 'ساعة' : m + ' دقايق'}`); }
    bar.dataset.mode = ''; saveNotes(); renderNotes(); renderRemBar();
  });

  /* ---- جرس التذكيرات فوق ---- */
  function remGroups() {
    const now = Date.now(), t0 = noon(new Date()).getTime(), out = { late: [], today: [], tmr: [], week: [], later: [] };
    notes.forEach(n => {
      if (n.done) return;
      const t = nextTime(n);
      if (t === Infinity) { if (n.remindAt && n.fired && !n.repeat) out.late.push({ n, t: n.remindAt }); return; }
      const diff = Math.round((noon(new Date(t)).getTime() - t0) / DAYMS);
      (diff <= 0 ? out.today : diff === 1 ? out.tmr : diff < 7 ? out.week : out.later).push({ n, t });
    });
    Object.values(out).forEach(a => a.sort((x, y) => x.t - y.t));
    return out;
  }
  function renderRemBell() {
    const g = remGroups(), cnt = g.today.length + g.late.length + alerts.length;
    $('remBadge').hidden = !cnt; $('remBadge').textContent = cnt > 9 ? '9+' : cnt;
    if (!$('remPop').hidden) renderRemPop();
  }
  function renderRemPop() {
    const g = remGroups(), sec = (title, list, cls = '') => list.length ? `<div class="rp-h">${title}</div>` + list.map(({ n, t }) => `<button class="rp-item ${cls}" data-id="${n.id}" style="--nc:${n.color}"><span class="rp-t">${cls === 'late' ? '⏰' : fmt12(new Date(t))}</span><span class="rp-m"><b>${esc(noteTitle(n))}</b><small>${whenAr(t)}${n.repeat ? ' • 🔁 ' + repAr(n.repeat, n.remindAt) : ''}</small></span></button>`).join('') : '';
    const body = sec('فات ميعادها', g.late, 'late') + sec('النهارده', g.today) + sec('بكرة', g.tmr) + sec('الأسبوع ده', g.week) + sec('بعد كده', g.later);
    $('remPopList').innerHTML = body || '<div class="rp-empty">🎉 مفيش تذكيرات جاية<br><small>افتح أي نوت واختار ميعاد</small></div>';
  }
  $('remBell').addEventListener('click', e => { e.stopPropagation(); const p = $('remPop'); p.hidden = !p.hidden; if (!p.hidden) renderRemPop(); });
  $('remPop').addEventListener('click', e => {
    e.stopPropagation();
    const it = e.target.closest('.rp-item'); if (it) { $('remPop').hidden = true; openNote(it.dataset.id); }
    if (e.target.id === 'rpNew') { $('remPop').hidden = true; openNote(null, true); }
  });
  document.addEventListener('click', () => { $('remPop').hidden = true; });

  // نسخة احتياطي على الجهاز (من الإعدادات)
  $('nExport').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(backupPayload(), null, 2)], { type: 'application/json' }));
    a.download = `keep-awake-backup-${dayKey(new Date())}.json`; a.click(); toast('⬇️ نزلت نسخة احتياطي');
  });
  $('nImport').addEventListener('click', () => $('nFile').click());
  $('nFile').addEventListener('change', async e => {
    try { const added = applyBackup(JSON.parse(await e.target.files[0].text())); toast(`⬆️ رجعت ${added} نوت`); }
    catch (err) { toast('😕 الملف ده مش نسخة احتياطي'); }
    e.target.value = '';
  });

  /* ========= النسخة الاحتياطية + الدمج بين الأجهزة ========= */
  let notesDel = {}; try { notesDel = JSON.parse(store.get('notesDel') || '{}'); } catch (e) { notesDel = {}; }
  function tomb(id) { notesDel[id] = Date.now(); store.set('notesDel', JSON.stringify(notesDel)); }
  function untomb(id) { delete notesDel[id]; store.set('notesDel', JSON.stringify(notesDel)); }
  const nUpd = n => n.upd || n.created || 0;
  function backupPayload() {
    return { app: 'keep-awake', v: 3, savedAt: Date.now(), name: UNAME, nick: NICK, bday: BDAY, profUpd: +store.get('profUpd') || 0,
             notes, deleted: notesDel, setUpd: +store.get('setUpd') || 0,
             settings: { theme: root.dataset.theme, hoff: hOff, bell: bellOn, imsOpen, fx: store.get('fx') || 'on', gEvery: store.get('gEvery') || '6' } };
  }
  // بيدمج النسخة اللي جاية (من ملف أو Drive) مع اللي هنا: الأحدث هو اللي بيكسب، واللي اتمسح بيفضل ممسوح
  function mergeIn(b) {
    const arr = Array.isArray(b) ? b : b && b.app === 'keep-awake' ? b.notes : null;
    if (!arr) throw new Error('bad');
    const rDel = (!Array.isArray(b) && b.deleted) || {};
    for (const id in rDel) if (!notesDel[id] || notesDel[id] < rDel[id]) notesDel[id] = rDel[id];
    const map = new Map(notes.map(n => [n.id, n])); let ch = 0;
    arr.forEach(r => {
      if (!r || !r.id || !(r.text || r.items)) return;
      const l = map.get(r.id);
      if (!l || nUpd(r) > nUpd(l)) { map.set(r.id, r); ch++; }
    });
    notes = [...map.values()].filter(n => !(notesDel[n.id] && notesDel[n.id] >= nUpd(n)));
    store.set('notesDel', JSON.stringify(notesDel)); store.set('notes', JSON.stringify(notes));
    if (!Array.isArray(b) && ((b.profUpd || 0) > (+store.get('profUpd') || 0) || !store.get('nick'))) {
      if (b.nick) { UNAME = b.name || ''; NICK = b.nick; store.set('uname', UNAME); store.set('nick', NICK); }
      if (b.bday !== undefined) { BDAY = b.bday || ''; store.set('bday', BDAY); }
      store.set('profUpd', String(b.profUpd || Date.now()));
    }
    if (!Array.isArray(b) && b.settings && (b.setUpd || 0) > (+store.get('setUpd') || 0)) {
      const st = b.settings;
      if (st.theme) setTheme(st.theme);
      if (typeof st.hoff === 'number') { hOff = st.hoff; store.set('hoff', hOff); renderHOff(); renderHijri(); }
      if (typeof st.bell === 'boolean') { bellOn = st.bell; store.set('bell', bellOn ? '1' : '0'); renderBell(); }
      if (st.fx) { store.set('fx', st.fx); try { renderFxSeg(); renderDecor(true); } catch (e) {} }
      if (st.gEvery) store.set('gEvery', st.gEvery);
      store.set('setUpd', String(b.setUpd));
    }
    setPlaceholder(); renderNotes(); tickClock(); renderBday();
    return ch;
  }
  function applyBackup(b) { const c = mergeIn(b); markDirty(); return c; }

  /* ========= Google Drive ========= */
  const DRIVE_FILE = 'Keep Awake Backup.json';
  let gTok = null, gTokExp = 0, gSyncing = false, gPendingGesture = false, gDeb = null;
  const tokenValid = () => gTok && Date.now() < gTokExp - 60000;
  function loadGIS() {
    if (window.google && google.accounts && google.accounts.oauth2) return Promise.resolve();
    return new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'https://accounts.google.com/gsi/client'; sc.onload = res; sc.onerror = rej; document.head.append(sc); });
  }
  function getToken(prompt) {
    return new Promise(async (res, rej) => {
      if (tokenValid()) return res(gTok);
      const cid = GOOGLE_CLIENT_ID || store.get('gcid'); if (!cid) return rej(new Error('noid'));
      try { await loadGIS(); } catch (e) { return rej(e); }
      const client = google.accounts.oauth2.initTokenClient({
        client_id: cid, scope: 'https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/userinfo.email',
        callback: r => { if (r.error) return rej(r); gTok = r.access_token; gTokExp = Date.now() + r.expires_in * 1000; res(gTok); },
        error_callback: e => rej(e)
      });
      client.requestAccessToken({ prompt });
    });
  }
  async function gJSON(url, opt = {}) {
    const r = await fetch(url, { ...opt, headers: { Authorization: 'Bearer ' + gTok, ...(opt.headers || {}) } });
    const j = r.status === 204 ? {} : await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error('drive'); e.status = r.status; e.body = j; throw e; }
    return j;
  }
  async function driveFindId() {
    const q = encodeURIComponent(`name='${DRIVE_FILE}' and trashed=false`);
    const j = await gJSON(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,modifiedTime)&orderBy=modifiedTime desc`);
    return (j.files && j.files[0] && j.files[0].id) || null;
  }
  async function driveUpload() {
    const body = JSON.stringify(backupPayload());
    let id = store.get('gFileId') || await driveFindId();
    if (id) {
      try { await gJSON(`https://www.googleapis.com/upload/drive/v3/files/${id}?uploadType=media`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body }); }
      catch (e) { if (e.status === 404) id = null; else throw e; }
    }
    if (!id) {
      const fd = new FormData();
      fd.append('metadata', new Blob([JSON.stringify({ name: DRIVE_FILE, mimeType: 'application/json' })], { type: 'application/json' }));
      fd.append('file', new Blob([body], { type: 'application/json' }));
      id = (await gJSON('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id', { method: 'POST', body: fd })).id;
    }
    store.set('gFileId', id); store.set('gLastSync', String(Date.now())); store.set('gDirty', '');
  }
  async function driveDownload() {
    const id = store.get('gFileId') || await driveFindId();
    if (!id) throw new Error('nofile');
    store.set('gFileId', id);
    return gJSON(`https://www.googleapis.com/drive/v3/files/${id}?alt=media`);
  }
  function markDirty() {
    store.set('gDirty', '1');
    if (!store.get('gConnected')) return;
    clearTimeout(gDeb); gDeb = setTimeout(() => autoSync(false), 15000);
  }
  async function syncUp(prompt = '') {
    if (gSyncing) return; gSyncing = true;
    try {
      await getToken(prompt);
      try { mergeIn(await driveDownload()); } catch (e) { if (e.message !== 'nofile' && e.status !== 404) throw e; }
      await driveUpload(); renderGState(); return true;
    }
    catch (e) { renderGState(e); throw e; }
    finally { gSyncing = false; }
  }
  async function autoSync(fromGesture) {
    if (!store.get('gConnected') || gSyncing) return;
    const every = (+store.get('gEvery') || 6) * HOUR, last = +store.get('gLastSync') || 0;
    const due = Date.now() - last >= every || (store.get('gDirty') && tokenValid());
    if (!due) return;
    if (!tokenValid() && !fromGesture) { gPendingGesture = true; return; } // جوجل محتاج ضغطة منك عشان يجدد الدخول
    try { await syncUp(''); } catch (e) {}
  }
  setInterval(() => autoSync(false), 10 * 60 * 1000);
  document.addEventListener('pointerdown', () => { if (gPendingGesture) { gPendingGesture = false; autoSync(true); } }, true);
  function renderGState(err) {
    const st = $('gState'), con = !!store.get('gConnected'), last = +store.get('gLastSync') || 0;
    $('gProfile').hidden = !con; $('gConnect').hidden = con; $('cidField').hidden = con || !!GOOGLE_CLIENT_ID;
    if (con) {
      $('gName').textContent = store.get('gName') || 'حسابك على جوجل';
      $('gMail').textContent = (store.get('gEmail') || '') + (last ? ' • آخر مزامنة: ' + whenAr(last) : '');
      const pic = store.get('gPic'); $('gPic').src = pic || 'icon.svg';
    }
    $('gCtl').hidden = !con; renderDataStatus();
    if (err) { st.hidden = false; st.className = 'm-note warn'; st.textContent = '😕 حصلت مشكلة مع جوجل: ' + (err.status === 401 ? 'سجّل دخول تاني' : err.message === 'noid' ? 'حط الـ Client ID الأول' : (err.type === 'popup_closed' ? 'قفلت نافذة جوجل قبل ما تكمّل' : err.type || err.error || err.message || 'جرب تاني')); }
    else st.hidden = true;
    $('gSync').disabled = $('gRestore').disabled = $('gOut').disabled = !con;
    const ev = String(store.get('gEvery') || 6);
    $('gEvery').querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.h === ev));
    try { renderNotesFoot(); } catch (e) {}
    const sb = $('setBtn'), pic = con && store.get('gPic');
    if (pic && !sb.querySelector('img')) { sb.dataset.svg = sb.innerHTML; sb.innerHTML = `<img src="${pic}" alt="" referrerpolicy="no-referrer">`; }
    if (!pic && sb.querySelector('img') && sb.dataset.svg) sb.innerHTML = sb.dataset.svg;
  }
  $('gEvery').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; store.set('gEvery', b.dataset.h); renderGState(); });
  $('gConnect').addEventListener('click', async () => {
    const cid = GOOGLE_CLIENT_ID || $('fCid').value.trim();
    if (!cid) { toast('🔑 حط الـ Client ID الأول'); $('fCid').focus(); return; }
    if (!/^\d+-[a-z0-9]+\.apps\.googleusercontent\.com$/.test(cid)) { toast('⚠️ الـ Client ID شكله غلط… لازم يكون أرقام وبعدين شَرطة وآخره .apps.googleusercontent.com', 7000); $('fCid').focus(); return; }
    if (location.protocol === 'file:') { toast('⚠️ جوجل مش بيسمح بالدخول من ملف على الجهاز، افتحها من الرابط'); return; }
    if (!GOOGLE_CLIENT_ID) store.set('gcid', cid);
    gTok = null;
    try {
      await getToken('consent');
      try { const u = await gJSON('https://www.googleapis.com/oauth2/v3/userinfo'); store.set('gEmail', u.email || ''); store.set('gName', u.name || ''); store.set('gPic', u.picture || ''); } catch (e) {}
      store.set('gConnected', '1');
      const before = notes.length;
      await syncUp('');
      const got = notes.length - before;
      toast(got > 0 ? `☁️ أهلاً! رجعتلك ${got} نوت من Drive` : '☁️ تمام، اتسجّل الدخول وبياناتك بقت في Drive', 5000);
      if (!$('setModal').hidden && document.querySelector('.set-pane[data-p="cloud"]:not([hidden])')) closeSettings(); else showPane('data');
      confetti(30);
    } catch (e) { renderGState(e); toast('😕 تسجيل الدخول ماتمش'); }
  });
  $('gSync').addEventListener('click', async () => { try { await syncUp(''); toast('☁️ اتحفظت نسخة جديدة على Drive'); } catch (e) { toast('😕 الحفظ ماتمش'); } });
  $('gRestore').addEventListener('click', async () => {
    try { await getToken(''); const ch = mergeIn(await driveDownload()); toast(ch ? `⬇️ اتحدّث ${ch} نوت من Drive` : '✓ كل حاجة متزامنة'); }
    catch (e) { toast(e.message === 'nofile' ? 'مفيش نسخة على Drive لسه' : '😕 مش قادر أرجّع النسخة'); }
  });
  $('gOut').addEventListener('click', () => {
    try { if (gTok && window.google) google.accounts.oauth2.revoke(gTok); } catch (e) {}
    gTok = null; ['gConnected', 'gEmail', 'gName', 'gPic', 'gFileId', 'gLastSync'].forEach(k => store.set(k, ''));
    renderGState(); toast('اتسجّل الخروج، والنوت لسه موجودة هنا على الجهاز');
  });

