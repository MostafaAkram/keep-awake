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

  /* ========= النوت (كتابة حرة) + التذكيرات ========= */
  const N_COLORS = ['#6c63ff', '#22c1c3', '#ff7a8a', '#ffb020', '#2ecc8f', '#a06cff', '#8a8fa3'];
  const WD_AR = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = s => String(s).toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[\u064B-\u0652]/g, '');
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const updOf = x => x.upd || x.created || 0;
  const htmlText = h => { const d = document.createElement('div'); d.innerHTML = h || ''; d.querySelectorAll('li').forEach(li => li.append(' ')); d.querySelectorAll('br,p,div,h1,h2,h3').forEach(e => e.append(' ')); return d.textContent.replace(/\s+/g, ' ').trim(); };

  // ---- البيانات + تحويل النسخ القديمة ----
  let notes = [], tasks = [], notesDel = {};
  try { notes = JSON.parse(store.get('notes') || '[]'); } catch (e) { notes = []; }
  try { tasks = JSON.parse(store.get('tasks') || '[]'); } catch (e) { tasks = []; }
  try { notesDel = JSON.parse(store.get('notesDel') || '{}'); } catch (e) { notesDel = {}; }
  function migrate(list) {
    const N = [], T = [];
    (list || []).forEach(n => {
      if (!n || !n.id) return;
      if ('html' in n || n.enc) { N.push(n); return; }
      const lines = (n.text || '').split('\n'), title = (n.title || '').trim() || (n.items ? '' : lines[0]);
      if (n.remindAt || n.repeat) {
        const notesTxt = n.items ? n.items.map(i => (i.d ? '✓ ' : '• ') + i.t).join('\n') : (n.title ? n.text : lines.slice(1).join('\n'));
        T.push({ id: n.id, title: title || 'تذكير', notes: notesTxt || '', when: n.remindAt || null, repeat: n.repeat || null, lead: n.lead ?? 10, done: !!n.done, created: n.created, upd: n.upd || n.created, fired: !!n.fired, snoozeAt: n.snoozeAt || null, star: !!n.pinned });
      } else {
        const body = n.items ? `<ul class="chk">${n.items.map(i => `<li${i.d ? ' data-done="1"' : ''}>${esc(i.t)}</li>`).join('')}</ul>`
          : esc(n.title ? n.text : lines.slice(1).join('\n')).replace(/\n/g, '<br>');
        N.push({ id: n.id, title, html: body, color: n.color || N_COLORS[0], pinned: !!n.pinned, created: n.created || Date.now(), upd: n.upd || n.created });
      }
    });
    return { N, T };
  }
  if (notes.some(n => !('html' in n) && !n.enc)) { const m = migrate(notes); notes = m.N; tasks = tasks.concat(m.T.filter(t => !tasks.some(x => x.id === t.id))); store.set('notes', JSON.stringify(notes)); store.set('tasks', JSON.stringify(tasks)); }
  const saveNotes = () => { store.set('notes', JSON.stringify(notes)); markDirty(); };
  const saveTasks = () => { store.set('tasks', JSON.stringify(tasks)); markDirty(); calQueue(); };
  function tomb(id) { notesDel[id] = Date.now(); store.set('notesDel', JSON.stringify(notesDel)); }
  function untomb(id) { delete notesDel[id]; store.set('notesDel', JSON.stringify(notesDel)); }

  // ---- مواعيد ----
  function whenAr(ms) {
    const d = new Date(ms), diff = Math.round((noon(d) - noon(new Date())) / DAYMS);
    const day = diff === 0 ? 'النهارده' : diff === 1 ? 'بكرة' : diff === -1 ? 'امبارح' : d.toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });
    return `${day} ${fmt12(d)}`;
  }
  const dayLbl = ms => { const d = new Date(ms), diff = Math.round((noon(d) - noon(new Date())) / DAYMS); return diff === 0 ? 'النهارده' : diff === 1 ? 'بكرة' : diff === -1 ? 'امبارح' : d.toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }); };
  function repAr(r, ms) {
    if (!r || r.type === 'none') return '';
    if (r.type === 'daily') return 'كل يوم';
    if (r.type === 'weekly') return `كل ${WD_AR[new Date(ms).getDay()]}`;
    return 'كل ' + [6, 0, 1, 2, 3, 4, 5].filter(d => r.days.includes(d)).map(d => WD_AR[d]).join(' و');
  }
  function nextOcc(t, after) {
    const r = t.repeat; if (!r || r.type === 'none') return null;
    const d = new Date(t.when); let g = 0;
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
  // فهم المواعيد من الكلام
  const WD_MAP = { 'الحد': 0, 'الأحد': 0, 'الاحد': 0, 'الاتنين': 1, 'الإثنين': 1, 'الاثنين': 1, 'التلات': 2, 'الثلاثاء': 2, 'الأربع': 3, 'الاربع': 3, 'الأربعاء': 3, 'الاربعاء': 3, 'الخميس': 4, 'الجمعة': 5, 'الجمعه': 5, 'السبت': 6 };
  function parseWhen(txt) {
    let s = ' ' + txt.replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)) + ' ', m;
    const cut = x => { s = s.replace(x, ' '); }, fin = ms => ({ ms, clean: s.replace(/\s(?:على|في|يوم)\s*$/, ' ').replace(/\s+/g, ' ').trim() });
    if ((m = s.match(/\sبعد\s+(نص|ربع)\s+ساع[ةه]/))) { cut(m[0]); return fin(Date.now() + (m[1] === 'نص' ? 30 : 15) * 60000); }
    if ((m = s.match(/\sبعد\s+(ساعتين|ساع[ةه]|(\d+)\s*(?:ساعات|ساع[ةه]))/))) { cut(m[0]); return fin(Date.now() + (m[1] === 'ساعتين' ? 2 : m[2] ? +m[2] : 1) * HOUR); }
    if ((m = s.match(/\sبعد\s+(\d+)\s*(?:دقيق[ةه]|دقايق|دقائق|د)(?=\s)/))) { cut(m[0]); return fin(Date.now() + +m[1] * 60000); }
    let dayOff = null, h = null, mi = 0, per = null;
    if ((m = s.match(/\s(بعد\s+بكر[ةه])\s/))) { dayOff = 2; cut(m[1]); }
    else if ((m = s.match(/\s(بكر[ةه])\s/))) { dayOff = 1; cut(m[1]); }
    else if ((m = s.match(/\s(النهارده|انهارده|النهاردة|اليوم)\s/))) { dayOff = 0; cut(m[1]); }
    else { outer: for (const pre of ['يوم\\s+', '']) for (const k in WD_MAP) { if ((m = s.match(new RegExp('\\s' + pre + '(' + k + ')\\s')))) { dayOff = (WD_MAP[k] - new Date().getDay() + 7) % 7 || 7; cut(m[0]); break outer; } } }
    if ((m = s.match(/\s(الصبح|صباحا|صباحاً|بالليل|بليل|الليل|مساء|مساءً|الضهر|الظهر|العصر|المغرب|العشا)\s/))) { per = m[1]; cut(m[1]); }
    const tm = s.match(/\s(?:الساع[ةه]\s*)?(\d{1,2})(?:[:.](\d{2}))?\s*(ونص|وربع|الا\s*ربع|إلا\s*ربع)?\s*(ص|م)?(?=\s)/);
    if (tm && (/الساع[ةه]/.test(s) || per || dayOff != null || tm[4])) {
      h = +tm[1]; mi = tm[2] ? +tm[2] : 0;
      if (tm[3]) mi = tm[3] === 'ونص' ? 30 : tm[3] === 'وربع' ? 15 : (h = h - 1, 45);
      if (tm[4]) per = per || tm[4];
      cut(tm[0]);
    }
    if (dayOff == null && h == null && !per) return null;
    const am = per === 'ص' || /الصبح|صباح/.test(per || '');
    if (h == null) h = { 'الصبح': 9, 'صباحا': 9, 'صباحاً': 9, 'الضهر': 13, 'الظهر': 13, 'العصر': 16, 'المغرب': 18, 'العشا': 20 }[per] || (per ? 21 : 9);
    else if (h <= 12) { if (per && !am && h < 12) h += 12; else if (!per && h >= 1 && h <= 7) h += 12; else if (am && h === 12) h = 0; }
    const d = new Date(); d.setHours(h, mi, 0, 0);
    if (dayOff != null) d.setDate(d.getDate() + dayOff); else if (d <= new Date()) d.setDate(d.getDate() + 1);
    return d <= new Date() ? null : fin(d.getTime());
  }

  /* ================= النوت ================= */
  let nFilter = 'all', nTag = null, nQuery = '', curId = null, ndSaveT = null, lastDeleted = null;
  const findNote = id => notes.find(n => n.id === id);
  const tagsOf = n => n.locked ? [] : [...new Set((((n.title || '') + ' ' + htmlText(n.html)).match(/#[\p{L}\p{N}_]+/gu) || []).map(t => t.slice(1)))];
  const tagColor = t => `hsl(${[...t].reduce((a, c) => a + c.charCodeAt(0), 0) * 47 % 360} 70% 55%)`;
  const noteTitle = n => n.locked ? '🔒 نوت مقفولة' : (n.title || '').trim() || htmlText(n.html).slice(0, 40) || 'نوت من غير عنوان';
  const notePreview = n => n.locked ? 'دوس عشان تفتحها بالرقم السري' : (n.title ? htmlText(n.html) : htmlText(n.html).slice(40)).slice(0, 110);
  const isEmptyNote = n => !n.locked && !(n.title || '').trim() && !htmlText(n.html);
  const hl = s => { const t = esc(s); if (!nQuery) return t; const q = esc(nQuery).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); return t.replace(new RegExp(q, 'gi'), m => `<mark>${m}</mark>`); };
  function setPlaceholder() { $('tQuick').placeholder = `تذكير جديد… جرّب "اجتماع بكرة الساعة 10" يا ${NICK}`; }

  function noteRow(n) {
    const tags = tagsOf(n).slice(0, 3).map(t => `<span class="tg" style="--tc:${tagColor(t)}">#${esc(t)}</span>`).join('');
    return `<button class="nt-row${n.id === curId ? ' open' : ''}${n.locked ? ' locked' : ''}" data-id="${n.id}" style="--nc:${n.color}">
      <span class="nt-dot"></span>
      <span class="nt-main"><b>${hl(noteTitle(n))}</b><small>${hl(notePreview(n)) || '&nbsp;'}</small></span>
      <span class="nt-meta">${n.pinned ? '<span class="ntb pin">📌</span>' : ''}${tags}<span class="ntb dim">${dayLbl(updOf(n))}</span></span>
      <svg class="nt-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>
    </button>`;
  }
  function renderNotes() {
    const all = notes.filter(n => !n._draft || n.id === curId), byUpd = (a, b) => updOf(b) - updOf(a);
    const tagCount = {}; all.forEach(n => tagsOf(n).forEach(t => tagCount[t] = (tagCount[t] || 0) + 1));
    $('ntAll').textContent = all.length || ''; $('ntPin').textContent = all.filter(n => n.pinned).length || ''; $('ntLock').textContent = all.filter(n => n.locked).length || '';
    $('nTags').innerHTML = Object.keys(tagCount).sort((a, b) => tagCount[b] - tagCount[a]).slice(0, 12).map(t => `<button class="tg-f${nTag === t ? ' sel' : ''}" data-tag="${esc(t)}" style="--tc:${tagColor(t)}">#${esc(t)}<i>${tagCount[t]}</i></button>`).join('');
    let list = all;
    if (nQuery) { const q = norm(nQuery); list = list.filter(n => !n.locked && norm(n.title + ' ' + htmlText(n.html)).includes(q)); }
    else if (nFilter === 'pin') list = list.filter(n => n.pinned);
    else if (nFilter === 'lock') list = list.filter(n => n.locked);
    if (nTag) list = list.filter(n => tagsOf(n).includes(nTag));
    list.sort(byUpd);
    let html = '';
    if (!nQuery && nFilter === 'all' && !nTag) {
      const pin = list.filter(n => n.pinned), rest = list.filter(n => !n.pinned);
      if (pin.length) html += `<div class="nt-grp">📌 متثبتة<i>${pin.length}</i></div>` + pin.map(noteRow).join('');
      if (rest.length) html += (pin.length ? `<div class="nt-grp">🗒️ باقي النوت<i>${rest.length}</i></div>` : '') + rest.map(noteRow).join('');
    } else html = list.map(noteRow).join('');
    $('nCount').textContent = nQuery ? `${list.length} نتيجة` : all.length || '';
    $('nList').innerHTML = html || `<div class="nt-empty"><span>${nQuery ? '🔍' : nFilter === 'lock' ? '🔒' : '🗒️'}</span>${nQuery ? `مفيش نوت فيها "${esc(nQuery)}"` : nFilter === 'lock' ? 'مفيش نوت مقفولة… افتح أي نوت ودوس 🔒' : nFilter === 'pin' ? 'مفيش حاجة متثبتة' : 'مفيش نوت لسه… دوس "نوت جديدة" واكتب براحتك ✍️'}</div>`;
    renderNotesFoot();
  }
  function renderNotesFoot() {
    const con = store.get('gConnected'), last = +store.get('gLastSync') || 0;
    const html = con ? `<span class="nf-ok">☁️ متزامنة مع Google Drive${last ? ' • آخر مزامنة ' + whenAr(last) : ''}</span><button data-nf="sync">زامن دلوقتي</button>`
      : `<span>💾 محفوظة على الجهاز ده بس</span><button data-nf="login">سجّل دخول بجوجل عشان تتحفظ في Drive</button>`;
    document.querySelectorAll('.nt-foot').forEach(f => f.innerHTML = html);
  }
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-nf]'); if (!b) return;
    if (b.dataset.nf === 'login') openSettings(false, 'data');
    else { b.disabled = true; b.textContent = 'بيزامن…'; try { await syncUp(''); toast('☁️ اتزامنت'); } catch (er) { toast('😕 المزامنة ماتمتش'); } renderNotesFoot(); }
  });
  $('nTabs').addEventListener('click', e => { const b = e.target.closest('.n-tab'); if (!b) return; nFilter = b.dataset.f; document.querySelectorAll('#nTabs .n-tab').forEach(x => x.classList.toggle('sel', x === b)); renderNotes(); });
  $('nTags').addEventListener('click', e => { const b = e.target.closest('.tg-f'); if (!b) return; nTag = nTag === b.dataset.tag ? null : b.dataset.tag; renderNotes(); });
  $('nSearch').addEventListener('input', () => { nQuery = $('nSearch').value.trim(); $('nSearchX').hidden = !nQuery; renderNotes(); });
  $('nSearchX').addEventListener('click', e => { e.preventDefault(); $('nSearch').value = ''; nQuery = ''; $('nSearchX').hidden = true; renderNotes(); });
  $('nList').addEventListener('click', e => { const r = e.target.closest('.nt-row'); if (r) openNote(r.dataset.id); });
  $('nNew').addEventListener('click', () => openNote(null));

  // ---- تنضيف الـ HTML (أمان) ----
  const OK_TAGS = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'S', 'STRIKE', 'H1', 'H2', 'H3', 'P', 'DIV', 'BR', 'UL', 'OL', 'LI', 'SPAN', 'MARK', 'FONT', 'BLOCKQUOTE', 'HR']);
  function clean(html) {
    const d = new DOMParser().parseFromString(`<div>${html || ''}</div>`, 'text/html').body.firstChild;
    const walk = el => [...el.childNodes].forEach(c => {
      if (c.nodeType === 3) return;
      if (c.nodeType !== 1 || !OK_TAGS.has(c.tagName)) { if (c.nodeType === 1 && !['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT'].includes(c.tagName)) { walk(c); c.replaceWith(...c.childNodes); } else c.remove(); return; }
      [...c.attributes].forEach(a => {
        if (a.name === 'style') { const keep = [...c.style].filter(p => ['color', 'background-color', 'font-size', 'text-align'].includes(p)).map(p => `${p}:${c.style.getPropertyValue(p)}`).join(';'); keep ? c.setAttribute('style', keep) : c.removeAttribute('style'); }
        else if (!(a.name === 'class' && a.value === 'chk') && a.name !== 'data-done' && !(c.tagName === 'FONT' && ['color', 'size'].includes(a.name))) c.removeAttribute(a.name);
      });
      walk(c);
    });
    walk(d); return d.innerHTML;
  }

  // ---- القفل بالرقم السري (تشفير حقيقي AES) ----
  let lockKey = null, lockTimer = null;
  const b64 = buf => { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function deriveKey(pin, salt) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: unb64(salt), iterations: 150000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function encObj(key, obj) { const iv = crypto.getRandomValues(new Uint8Array(12)); return { iv: b64(iv), data: b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(obj)))) }; }
  async function decObj(key, e) { return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(e.iv) }, key, unb64(e.data)))); }
  const lockMeta = () => { try { return JSON.parse(store.get('lockMeta') || 'null'); } catch (e) { return null; } };
  function touchLock() { clearTimeout(lockTimer); lockTimer = setTimeout(() => { lockKey = null; if (curId && findNote(curId)?.locked) closeNote(); }, 5 * 60000); }
  function askPin(title, sub, confirm) {
    return new Promise(res => {
      const m = $('pinModal'); m.hidden = false; $('pinTitle').textContent = title; $('pinSub').textContent = sub || '';
      const inp = $('pinIn'); inp.value = ''; $('pinErr').textContent = ''; let first = null;
      setTimeout(() => inp.focus(), 200);
      const done = v => { m.hidden = true; $('pinOk').onclick = $('pinCancel').onclick = inp.onkeydown = null; res(v); };
      const ok = () => {
        const v = inp.value.trim();
        if (!/^\d{4,8}$/.test(v)) { $('pinErr').textContent = 'الرقم السري لازم يكون من 4 لـ 8 أرقام'; m.querySelector('.m-card').classList.remove('shake'); void m.offsetWidth; m.querySelector('.m-card').classList.add('shake'); return; }
        if (confirm && first == null) { first = v; inp.value = ''; $('pinSub').textContent = 'اكتبه تاني للتأكيد'; return; }
        if (confirm && v !== first) { first = null; inp.value = ''; $('pinErr').textContent = 'الرقمين مش زي بعض… ابدأ من الأول'; $('pinSub').textContent = sub || ''; return; }
        done(v);
      };
      $('pinOk').onclick = ok; $('pinCancel').onclick = () => done(null);
      inp.onkeydown = e => { if (e.key === 'Enter') ok(); if (e.key === 'Escape') done(null); };
    });
  }
  async function ensureKey(setup) {
    if (lockKey) { touchLock(); return lockKey; }
    if (!window.crypto || !crypto.subtle) { toast('😕 المتصفح ده مش بيدعم التشفير'); return null; }
    let meta = lockMeta();
    if (!meta) {
      if (!setup) return null;
      const pin = await askPin('🔒 اعمل رقم سري للنوت', 'من 4 لـ 8 أرقام… وخلي بالك: لو نسيته مش هنعرف نفتح النوت المقفولة', true); if (!pin) return null;
      const salt = b64(crypto.getRandomValues(new Uint8Array(16))), key = await deriveKey(pin, salt);
      meta = { salt, check: await encObj(key, { ok: 1 }) }; store.set('lockMeta', JSON.stringify(meta)); settingsChanged();
      lockKey = key; touchLock(); return key;
    }
    for (let i = 0; i < 5; i++) {
      const pin = await askPin('🔒 النوت دي مقفولة', i ? 'الرقم غلط، جرب تاني' : 'اكتب الرقم السري'); if (!pin) return null;
      try { const key = await deriveKey(pin, meta.salt); await decObj(key, meta.check); lockKey = key; touchLock(); return key; } catch (e) {}
    }
    return null;
  }

  // ---- المحرر (الدرج على الشمال) ----
  $('ndColors').innerHTML = N_COLORS.map(c => `<button class="nd-dot" style="background:${c}" data-c="${c}" aria-label="لون"></button>`).join('');
  const plain = { title: '', html: '' }; let ndPlain = null;
  async function openNote(id) {
    let n = id ? findNote(id) : null;
    if (!n) { n = { id: uid(), title: '', html: '', color: N_COLORS[0], pinned: false, created: Date.now(), upd: Date.now(), _draft: true }; notes.unshift(n); }
    if (n.locked) { const key = await ensureKey(false); if (!key) return; try { ndPlain = await decObj(key, n.enc); } catch (e) { toast('😕 مقدرتش أفتحها'); return; } }
    else ndPlain = null;
    curId = n.id; fillDrawer(n);
    $('ndBack').hidden = false; $('nd').classList.add('open'); $('nd').setAttribute('aria-hidden', 'false');
    document.querySelectorAll('.nt-row').forEach(r => r.classList.toggle('open', r.dataset.id === curId));
    setTimeout(() => (n._draft ? $('ndTitle') : $('ndEd')).focus(), 320);
  }
  function closeNote() {
    const n = findNote(curId);
    if (n && isEmptyNote(n) && !(ndPlain && (ndPlain.title || htmlText(ndPlain.html)))) notes = notes.filter(x => x !== n);
    else if (n) delete n._draft;
    curId = null; ndPlain = null; $('nd').classList.remove('open'); $('nd').setAttribute('aria-hidden', 'true'); $('ndBack').hidden = true; $('emojiPop').hidden = true;
    store.set('notes', JSON.stringify(notes)); renderNotes();
  }
  function fillDrawer(n) {
    const src = n.locked ? ndPlain : n;
    $('nd').style.setProperty('--nc', n.color);
    $('ndColors').querySelectorAll('.nd-dot').forEach(b => b.classList.toggle('sel', b.dataset.c === n.color));
    try { const pp = pipPinGet(); $('ndPip').classList.toggle('on', !!(pp && pp.t === 'note' && pp.id === n.id)); } catch (e) {}
    $('ndPin').classList.toggle('on', !!n.pinned); $('ndLockBtn').classList.toggle('on', !!n.locked); $('ndLockBtn').textContent = n.locked ? '🔒' : '🔓';
    $('ndLockBtn').title = n.locked ? 'شيل القفل' : 'اقفلها برقم سري';
    $('ndTitle').value = src.title || ''; $('ndEd').innerHTML = clean(src.html || '');
    updMeta(n);
  }
  function updMeta(n) {
    const words = htmlText($('ndEd').innerHTML).split(/\s+/).filter(Boolean).length;
    $('ndMeta').textContent = `${words} كلمة • اتعملت ${whenAr(n.created)}`;
    const tags = (($('ndTitle').value + ' ' + htmlText($('ndEd').innerHTML)).match(/#[\p{L}\p{N}_]+/gu) || []);
    $('ndTags').innerHTML = [...new Set(tags)].map(t => `<span class="tg" style="--tc:${tagColor(t.slice(1))}">${esc(t)}</span>`).join('') || '<span class="nd-hint">💡 اكتب #شغل أو #بيت في أي حتة وتبقى وسم تفلتر بيه</span>';
  }
  async function persist(n) {
    const title = $('ndTitle').value, html = clean($('ndEd').innerHTML);
    if (n.locked) { if (!lockKey) return; ndPlain = { title, html }; n.enc = await encObj(lockKey, ndPlain); touchLock(); }
    else { n.title = title; n.html = html; }
    n.upd = Date.now(); delete n._draft; saveNotes(); renderNotes();
  }
  function saved() {
    const n = findNote(curId); if (!n) return;
    updMeta(n); clearTimeout(ndSaveT);
    const s = $('ndSaved'); s.classList.remove('show'); void s.offsetWidth; s.classList.add('show');
    ndSaveT = setTimeout(() => persist(n), 400);
  }
  $('ndTitle').addEventListener('input', saved);
  $('ndEd').addEventListener('input', saved);
  $('ndTitle').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('ndEd').focus(); } });
  // شيك ليست جوه النص
  $('ndEd').addEventListener('click', e => {
    const li = e.target.closest('ul.chk > li'); if (!li) return;
    const r = li.getBoundingClientRect();
    if (e.clientX > r.right - 30) { li.dataset.done = li.dataset.done ? '' : '1'; if (!li.dataset.done) li.removeAttribute('data-done'); saved(); }
  });
  // التولبار
  $('ndTb').addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });
  $('ndTb').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const c = b.dataset.cmd; $('ndEd').focus();
    document.execCommand('styleWithCSS', false, true);
    if (c === 'h1' || c === 'h2' || c === 'p') document.execCommand('formatBlock', false, c === 'p' ? 'div' : c);
    else if (c === 'small') document.execCommand('fontSize', false, '2');
    else if (c === 'chk') { document.execCommand('insertUnorderedList'); const sel = getSelection(); const ul = sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement).closest('ul'); if (ul) ul.classList.add('chk'); }
    else if (c === 'hl') document.execCommand('hiliteColor', false, b.dataset.v);
    else if (c === 'color') document.execCommand('foreColor', false, b.dataset.v);
    else if (c === 'emoji') { const p = $('emojiPop'); p.hidden = !p.hidden; const r = b.getBoundingClientRect(), dr = $('nd').getBoundingClientRect(); p.style.top = (r.bottom - dr.top + 6) + 'px'; p.style.left = Math.max(8, r.left - dr.left - 120) + 'px'; return; }
    else if (c === 'clear') { document.execCommand('removeFormat'); document.execCommand('formatBlock', false, 'div'); }
    else document.execCommand(c);
    saved();
  });
  const EMOJIS = '😀 😂 🥹 😍 😎 🤔 😴 😭 😡 🥳 👍 👏 🙏 💪 ❤️ 💔 🔥 ✨ ⭐ 🌙 ☀️ 🌧️ ⚡ 🎉 🎁 🎂 ☕ 🍪 🍕 🍔 🥗 🏠 🏢 💼 💻 📱 📚 ✏️ 📝 📌 ✅ ❌ ⚠️ ⏰ 📅 💡 💰 🛒 🚗 ✈️ 🏃 🕌 📖 🤲 👨‍👩‍👧 👶 🐱 🌸 🎯 🚀'.split(' ');
  $('emojiPop').innerHTML = EMOJIS.map(e => `<button>${e}</button>`).join('');
  $('emojiPop').addEventListener('mousedown', e => e.preventDefault());
  $('emojiPop').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $('ndEd').focus(); document.execCommand('insertText', false, b.textContent); saved(); });
  // أدوات فوق
  $('ndColors').addEventListener('click', e => { const b = e.target.closest('.nd-dot'), n = findNote(curId); if (!b || !n) return; n.color = b.dataset.c; $('nd').style.setProperty('--nc', n.color); $('ndColors').querySelectorAll('.nd-dot').forEach(x => x.classList.toggle('sel', x === b)); saved(); });
  $('ndPip').addEventListener('click', () => { if (!curId) return; $('ndPip').classList.toggle('on', togglePipPin('note', curId)); });
  $('ndPin').addEventListener('click', () => { const n = findNote(curId); if (!n) return; n.pinned = !n.pinned; $('ndPin').classList.toggle('on', n.pinned); saved(); toast(n.pinned ? '📌 اتثبتت فوق' : 'اتشال التثبيت'); });
  $('ndLockBtn').addEventListener('click', async () => {
    const n = findNote(curId); if (!n) return;
    if (!n.locked) {
      const key = await ensureKey(true); if (!key) return;
      ndPlain = { title: $('ndTitle').value, html: clean($('ndEd').innerHTML) };
      n.enc = await encObj(key, ndPlain); n.locked = true; delete n.title; delete n.html; n.upd = Date.now(); delete n._draft;
      saveNotes(); renderNotes(); fillDrawer(n); toast('🔒 اتقفلت… محدش هيقدر يقراها من غير الرقم السري');
    } else {
      const key = await ensureKey(false); if (!key) return;
      n.title = $('ndTitle').value; n.html = clean($('ndEd').innerHTML); n.locked = false; delete n.enc; ndPlain = null; n.upd = Date.now();
      saveNotes(); renderNotes(); fillDrawer(n); toast('🔓 اتشال القفل');
    }
  });
  $('ndShare').addEventListener('click', e => {
    e.stopPropagation(); const m = $('shareMenu'); m.hidden = !m.hidden;
  });
  document.addEventListener('click', e => { if (!e.target.closest('#shareMenu')) $('shareMenu').hidden = true; });
  $('shareMenu').addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return; $('shareMenu').hidden = true;
    const n = findNote(curId); if (!n) return;
    if (b.dataset.s === 'img') {
      const title = $('ndTitle').value.trim(), text = htmlText($('ndEd').innerHTML).trim();
      if (!title && !text) return;
      toast('🎨 بجهّز الصورة…', 1500);
      const blob = await noteImage(title, text, n.color || N_COLORS[0], n.locked ? [] : tagsOf({ title, html: $('ndEd').innerHTML }));
      shareImage(blob, (title || 'نوت').replace(/[^\p{L}\p{N} _-]/gu, '').slice(0, 40), title || 'نوت');
      return;
    }
    const txt = [$('ndTitle').value, htmlText($('ndEd').innerHTML)].filter(Boolean).join('\n\n'); if (!txt) return;
    try { if (navigator.share) { await navigator.share({ title: $('ndTitle').value || 'نوت', text: txt }); return; } } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(txt); toast('📋 اتنسخت… الصقها في أي مكان'); } catch (e) { toast('😕 مقدرتش أنسخها'); }
  });
  $('ndDel').addEventListener('click', () => {
    const n = findNote(curId); if (!n) return;
    const i = notes.indexOf(n), empty = isEmptyNote(n) && !n.locked;
    notes.splice(i, 1); curId = null; closeNote(); if (empty) return;
    tomb(n.id); lastDeleted = { n, i }; saveNotes(); renderNotes();
    toast('🗑️ اتمسحت', 6000, { label: 'تراجع', fn: () => { if (!lastDeleted) return; notes.splice(lastDeleted.i, 0, lastDeleted.n); untomb(lastDeleted.n.id); lastDeleted.n.upd = Date.now(); lastDeleted = null; saveNotes(); renderNotes(); } });
  });
  $('ndClose').addEventListener('click', closeNote);
  $('ndBack').addEventListener('click', closeNote);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && curId && !dtpS && $('pinModal').hidden) closeNote(); });

  /* ================= التذكيرات ================= */
  let tFilter = 'open', tEdit = null, tQWhen = null, tParse = null, tSkip = false, alerts = [], hiddenPre = new Set(), lastTaskDel = null;
  const findTask = id => tasks.find(t => t.id === id);
  const nextTime = t => Math.min(t.snoozeAt || Infinity, t.when && !t.fired && !t.done ? t.when : Infinity);
  const isLate = t => !t.done && t.when && t.fired && !t.repeat;
  function taskSub(t) {
    const p = [];
    if (t.when) { const d = new Date(t.when); p.push(`<span>📅 ${dayLbl(t.when)}</span><span>⏰ ${fmt12(d)}</span>`); }
    else p.push('<span class="dim">من غير ميعاد</span>');
    if (t.repeat) p.push(`<span>🔁 ${repAr(t.repeat, t.when)}</span>`);
    if (t.when && t.lead && !t.done) p.push(`<span class="dim">⏳ قبلها ${t.lead === 60 ? 'ساعة' : t.lead + ' د'}</span>`);
    if (t.snoozeAt && !t.done) p.push(`<span class="soon">😴 ${fmt12(new Date(t.snoozeAt))}</span>`);
    if (t.calId) p.push('<span class="dim" title="متزامنة مع Google Calendar">📧</span>');
    if (t.notes) p.push(`<span class="dim">📝</span>`);
    return p.join('');
  }
  function swHintRender() { const h = $('swHint'); if (h) h.hidden = !!store.get('swHint') || !tasks.some(t => !t.done); }
  function taskRow(t) {
    const now = Date.now(), soon = !t.done && t.when && !t.fired && t.when - now < 3 * HOUR && t.when > now;
    return `<div class="tk-row${t.done ? ' done' : ''}${isLate(t) ? ' late' : ''}${soon ? ' soon' : ''}${tEdit === t.id ? ' editing' : ''}" data-id="${t.id}">
      <button class="tk-cb" data-a="done" aria-label="خلصت">${t.done ? '✓' : ''}</button>
      <div class="tk-main" data-a="edit"><b>${esc(t.title)}</b><small>${taskSub(t)}</small></div>
      <button class="tk-star${t.star ? ' on' : ''}" data-a="star" title="تذكير مهم">${t.star ? '★' : '☆'}</button>
    </div>${tEdit === t.id ? taskEditor(t) : ''}`;
  }
  function taskEditor(t) {
    const rt = (t.repeat && t.repeat.type) || 'none', ld = String(t.lead ?? 10);
    return `<div class="tk-edit" data-id="${t.id}">
      <input class="tk-in" data-f="title" value="${esc(t.title)}" placeholder="التذكير">
      <textarea class="tk-in tk-notes" data-f="notes" placeholder="تفاصيل (اختياري)">${esc(t.notes || '')}</textarea>
      <div class="tk-when"><b>${t.when ? '🔔 ' + whenAr(t.when) : '⏰ من غير ميعاد'}</b></div>
      <div class="nd-chips">
        <button data-q="1h">بعد ساعة</button><button data-q="night">بالليل 9</button><button data-q="tmr">بكرة 9 الصبح</button><button data-q="week">بعد أسبوع</button><button data-q="pick">📅 ميعاد تاني…</button>${t.when ? '<button data-q="none" class="danger">شيل الميعاد</button>' : ''}
      </div>
      ${t.when ? `<div class="nd-row"><span>🔁 يتكرر</span><div class="nd-seg" data-g="rep">${[['none', 'مرة'], ['daily', 'كل يوم'], ['weekly', 'كل أسبوع'], ['days', 'أيام']].map(([k, l]) => `<button data-v="${k}" class="${rt === k ? 'sel' : ''}">${l}</button>`).join('')}</div></div>
      ${rt === 'days' ? `<div class="n-wdays" data-g="days">${[6, 0, 1, 2, 3, 4, 5].map(d => `<button data-v="${d}" class="${t.repeat.days.includes(d) ? 'sel' : ''}">${'سحنثرخج'[[6, 0, 1, 2, 3, 4, 5].indexOf(d)]}</button>`).join('')}</div>` : ''}
      <div class="nd-row"><span>⏳ نبّهني قبلها</span><div class="nd-seg" data-g="lead">${[['0', 'لأ'], ['5', '5 د'], ['10', '10 د'], ['15', '15 د'], ['30', '30 د'], ['60', 'ساعة']].map(([k, l]) => `<button data-v="${k}" class="${ld === k ? 'sel' : ''}">${l}</button>`).join('')}</div></div>` : ''}
      <div class="tk-edit-foot"><button class="tk-del" data-a="del">🗑️ امسح</button><span><button class="tk-pip${(() => { try { const pp = pipPinGet(); return pp && pp.t === 'task' && pp.id === t.id ? ' on' : ''; } catch (e) { return ''; } })()}" data-a="pip"><svg class="ico-pip" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4" width="19" height="15" rx="2.5"/><rect x="12" y="11" width="7" height="5.5" rx="1.2" fill="currentColor" stroke="none"/></svg> في النافذة العائمة</button><button class="tk-ok" data-a="close">تمام ✓</button></span></div>
    </div>`;
  }
  function taskGroups(list) {
    const t0 = noon(new Date()).getTime(), g = { late: [], today: [], tmr: [], week: [], later: [], none: [] };
    list.forEach(t => {
      if (isLate(t)) return g.late.push(t);
      const w = nextTime(t); if (w === Infinity) return g.none.push(t);
      const diff = Math.round((noon(new Date(w)).getTime() - t0) / DAYMS);
      (diff <= 0 ? g.today : diff === 1 ? g.tmr : diff < 7 ? g.week : g.later).push(t);
    });
    const byT = (a, b) => (b.star - a.star) || nextTime(a) - nextTime(b);
    Object.values(g).forEach(a => a.sort(byT)); g.none.sort((a, b) => (b.star - a.star) || updOf(b) - updOf(a)); g.late.sort((a, b) => a.when - b.when);
    return g;
  }
  function renderTasks() {
    const open = tasks.filter(t => !t.done), done = tasks.filter(t => t.done);
    $('tOpenN').textContent = open.length || ''; $('tDoneN').textContent = done.length || '';
    $('tCount').textContent = open.length ? open.length : '';
    let html = '';
    if (tFilter === 'open') {
      const g = taskGroups(open), sec = (k, title) => { if (g[k].length) html += `<div class="nt-grp ${k === 'late' ? 'late' : ''}">${title}<i>${g[k].length}</i></div>` + g[k].map(taskRow).join(''); };
      sec('late', '⏰ فات ميعادها'); sec('today', '📅 النهارده'); sec('tmr', '🌅 بكرة'); sec('week', '🗓️ الأسبوع ده'); sec('later', '🔭 بعد كده'); sec('none', '📝 من غير ميعاد');
      if (!html) html = '<div class="nt-empty"><span>🎯</span>مفيش تذكيرات… اكتب أول واحد فوق<br><small>جرّب: "كلم ماما الخميس بالليل"</small></div>';
    } else {
      done.sort((a, b) => (b.doneAt || updOf(b)) - (a.doneAt || updOf(a)));
      html = done.length ? done.map(taskRow).join('') + '<button class="tk-clear" id="tClear">🧹 امسح كل اللي خلص</button>' : '<div class="nt-empty"><span>💪</span>لسه مفيش حاجة خلصت</div>';
    }
    $('tList').innerHTML = html;
    renderRemBell();
  }
  $('tTabs').addEventListener('click', e => { const b = e.target.closest('.n-tab'); if (!b) return; tFilter = b.dataset.tf; tEdit = null; $('tTabs').querySelectorAll('.n-tab').forEach(x => x.classList.toggle('sel', x === b)); renderTasks(); });
  function addTask(title, when) {
    const t = { id: uid(), title, notes: '', when: when || null, repeat: null, lead: 10, done: false, created: Date.now(), upd: Date.now(), fired: false, snoozeAt: null, star: false };
    tasks.unshift(t); saveTasks(); renderTasks();
    if (when && 'Notification' in window && Notification.permission === 'default') { try { Notification.requestPermission(); } catch (e) {} }
    return t;
  }
  function showParse() {
    const v = $('tQuick').value.trim(), el = $('tParse');
    tParse = !tSkip && v.length > 3 ? parseWhen(v) : null;
    const when = tQWhen || (tParse && tParse.ms);
    el.hidden = !when;
    if (when) el.innerHTML = `🔔 ${whenAr(when)}${tParse && !tQWhen && tParse.clean !== v ? ` • "${esc(tParse.clean)}"` : ''}<button id="tParseX">من غير ميعاد</button>`;
  }
  $('tQuick').addEventListener('input', () => { tSkip = false; showParse(); });
  $('tParse').addEventListener('click', e => { if (e.target.id === 'tParseX') { tSkip = true; tQWhen = null; showParse(); $('tQuick').focus(); } });
  $('tPick').addEventListener('click', () => openPicker($('tPick'), tQWhen, ms => { tQWhen = ms; tSkip = false; showParse(); $('tQuick').focus(); }));
  $('tQuick').addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    const v = $('tQuick').value.trim(); if (!v) return;
    const p = !tSkip && !tQWhen && tParse, when = tSkip ? null : (tQWhen || (p && p.ms) || null);
    const t = addTask((p && p.clean) || v, when);
    $('tQuick').value = ''; tQWhen = null; tParse = null; tSkip = false; $('tParse').hidden = true;
    toast(when ? `🔔 تمام، هفكرك ${whenAr(when)}` : '✅ اتضاف', 4000, { label: when ? 'عدّل' : 'ضيف ميعاد', fn: () => { tEdit = t.id; tFilter = 'open'; renderTasks(); } });
  });
  function completeTask(t, el) {
    if (!t.done && t.repeat && t.when) { t.when = nextOcc(t, Math.max(Date.now(), t.when)); t.fired = false; t.snoozeAt = null; t.upd = Date.now(); saveTasks(); renderTasks(); toast(`👌 عاش! الجاية ${whenAr(t.when)}`); return; }
    t.done = !t.done; t.doneAt = t.done ? Date.now() : null; t.upd = Date.now(); alerts = alerts.filter(x => x !== t.id);
    if (t.done && el) { el.classList.add('completing'); const r = el.querySelector('.tk-cb').getBoundingClientRect(); confetti(14, r.left + 10, r.top); }
    setTimeout(() => { saveTasks(); renderTasks(); }, t.done ? 550 : 0);
    if (t.done) toast(`✅ عاش يا ${NICK}`, 4000, { label: 'تراجع', fn: () => { t.done = false; t.doneAt = null; t.upd = Date.now(); saveTasks(); renderTasks(); } });
  }
  setTimeout(swHintRender, 500); setInterval(swHintRender, 5000);
  $('tList').addEventListener('click', e => {
    if (e.target.id === 'tClear') { tasks.filter(t => t.done).forEach(t => tomb(t.id)); tasks = tasks.filter(t => !t.done); saveTasks(); renderTasks(); toast('🧹 اتمسحوا'); return; }
    const row = e.target.closest('.tk-row, .tk-edit'); if (!row) return;
    const t = findTask(row.dataset.id); if (!t) return;
    const a = e.target.closest('[data-a]')?.dataset.a, q = e.target.closest('[data-q]')?.dataset.q, g = e.target.closest('[data-g]');
    if (a === 'done') return completeTask(t, row);
    if (a === 'star') { t.star = !t.star; t.upd = Date.now(); saveTasks(); renderTasks(); return; }
    if (a === 'edit') { tEdit = tEdit === t.id ? null : t.id; renderTasks(); if (tEdit) setTimeout(() => document.querySelector(`.tk-edit[data-id="${t.id}"] .tk-in`)?.focus(), 50); return; }
    if (a === 'close') { tEdit = null; renderTasks(); return; }
    if (a === 'pip') { togglePipPin('task', t.id); renderTasks(); return; }
    if (a === 'del') {
      const i = tasks.indexOf(t); tasks.splice(i, 1); tomb(t.id); tEdit = null; lastTaskDel = { t, i }; saveTasks(); renderTasks();
      toast('🗑️ اتمسحت', 6000, { label: 'تراجع', fn: () => { if (!lastTaskDel) return; tasks.splice(lastTaskDel.i, 0, lastTaskDel.t); untomb(lastTaskDel.t.id); lastTaskDel.t.upd = Date.now(); lastTaskDel = null; saveTasks(); renderTasks(); } });
      return;
    }
    if (q) {
      if (q === 'pick') { openPicker(e.target.closest('button'), t.when && t.when > Date.now() ? t.when : null, ms => { setTaskWhen(t, ms); }); return; }
      setTaskWhen(t, q === 'none' ? null : quickTime(q)); return;
    }
    const v = e.target.closest('button[data-v]')?.dataset.v;
    if (g && v != null) {
      if (g.dataset.g === 'rep') { t.repeat = v === 'none' ? null : { type: v, days: v === 'days' ? [new Date(t.when).getDay()] : [] }; if (t.repeat && t.when <= Date.now()) { t.when = nextOcc({ when: t.when - DAYMS, repeat: t.repeat }, Date.now()); t.fired = false; } }
      else if (g.dataset.g === 'days') { const d = +v, ds = t.repeat.days; t.repeat.days = ds.includes(d) ? (ds.length > 1 ? ds.filter(x => x !== d) : ds) : [...ds, d]; if (!t.repeat.days.includes(new Date(t.when).getDay())) { t.when = nextOcc({ when: t.when - DAYMS, repeat: t.repeat }, Date.now() - 1); t.fired = false; } }
      else if (g.dataset.g === 'lead') t.lead = +v;
      t.upd = Date.now(); saveTasks(); renderTasks();
    }
  });
  function setTaskWhen(t, ms) {
    t.when = ms; t.fired = false; t.snoozeAt = null; if (!ms) t.repeat = null; t.upd = Date.now();
    if (t.repeat && t.repeat.type === 'days' && ms && !t.repeat.days.includes(new Date(ms).getDay())) t.repeat.days.push(new Date(ms).getDay());
    saveTasks(); renderTasks(); if (ms) toast(`🔔 هفكرك ${whenAr(ms)}`);
  }
  $('tList').addEventListener('input', e => {
    const inp = e.target.closest('.tk-in'); if (!inp) return;
    const t = findTask(inp.closest('.tk-edit').dataset.id); if (!t) return;
    t[inp.dataset.f] = inp.value; t.upd = Date.now();
    clearTimeout(t._st); t._st = setTimeout(() => { delete t._st; saveTasks(); const row = document.querySelector(`.tk-row[data-id="${t.id}"] .tk-main b`); if (row) row.textContent = t.title; }, 400);
  });
  $('tList').addEventListener('keydown', e => { if (e.target.dataset.f === 'title' && e.key === 'Enter') { tEdit = null; renderTasks(); } });

  /* ---- محرك التذكيرات ---- */
  function fireTask(t) {
    if (!alerts.includes(t.id)) alerts.push(t.id);
    notify('rem', '🔔 ' + t.title, (t.notes || '').slice(0, 120) || 'تذكير من Keep Awake', { tag: t.id, sticky: true });
    const bell = $('remBell'); bell.classList.remove('ring'); void bell.offsetWidth; bell.classList.add('ring');
  }
  function checkReminders() {
    const now = Date.now(); let changed = false;
    tasks.forEach(t => {
      if (t.done) return;
      if (t.snoozeAt && t.snoozeAt <= now) { t.snoozeAt = null; fireTask(t); changed = true; }
      if (t.when && !t.fired && t.when <= now) { fireTask(t); changed = true; if (t.repeat) t.when = nextOcc(t, now); else t.fired = true; }
      const w = nextTime(t), L = (t.lead || 0) * 60000;
      if (L && w !== Infinity && now >= w - L && now < w) {
        const k = 'pre-' + t.id + '-' + w;
        if (!store.get(k)) { store.set(k, '1'); notify('rem', `⏰ بعد ${t.lead === 60 ? 'ساعة' : t.lead + ' دقايق'}: ${t.title}`, `الساعة ${fmt12(new Date(w))}`, { tag: 'pre-' + t.id, sound: 'soft' }); }
      }
    });
    if (changed) { store.set('tasks', JSON.stringify(tasks)); markDirty(); renderTasks(); }
    renderRemBar();
  }
  function renderRemBar() {
    const bar = $('remBar'), now = Date.now();
    alerts = alerts.filter(id => { const t = findTask(id); return t && !t.done; });
    if (alerts.length) {
      const t = findTask(alerts[0]);
      bar.className = 'rem-bar due show'; bar.hidden = false;
      $('rbIco').textContent = '🔔'; $('rbTitle').textContent = t.title;
      $('rbSub').textContent = `دلوقتي${alerts.length > 1 ? ` • و${alerts.length - 1} كمان` : ''}${t.notes ? ' • ' + t.notes.slice(0, 50) : ''}`;
      if (bar.dataset.mode !== 'due-' + t.id) { bar.dataset.mode = 'due-' + t.id; $('rbActs').innerHTML = `<button class="rb-pri" data-rb="done">✓ تمام</button><button data-rb="s5">5 د</button><button data-rb="s15">15 د</button><button data-rb="s60">ساعة</button>`; }
      return;
    }
    let best = null;
    tasks.forEach(t => { if (t.done) return; const w = nextTime(t), L = (t.lead || 0) * 60000; if (L && w !== Infinity && now >= w - L && now < w && !hiddenPre.has(t.id + w) && (!best || w < best.w)) best = { t, w }; });
    if (best) {
      const left = Math.max(0, Math.floor((best.w - now) / 1000));
      bar.className = 'rem-bar show'; bar.hidden = false; $('rbIco').textContent = '⏰'; $('rbTitle').textContent = best.t.title;
      $('rbSub').innerHTML = `بعد <b class="rb-cd">${left >= 3600 ? hms(left) : pad(Math.floor(left / 60)) + ':' + pad(left % 60)}</b> • الساعة ${fmt12(new Date(best.w))}`;
      if (bar.dataset.mode !== 'pre-' + best.t.id) { bar.dataset.mode = 'pre-' + best.t.id; bar.dataset.key = best.t.id + best.w; $('rbActs').innerHTML = `<button data-rb="open">عدّل</button><button data-rb="hide" title="خبّيه">✕</button>`; }
      bar.dataset.tid = best.t.id; return;
    }
    if (!bar.hidden) { bar.classList.remove('show'); bar.dataset.mode = ''; setTimeout(() => { if (!bar.classList.contains('show')) bar.hidden = true; }, 300); }
  }
  $('rbActs').addEventListener('click', e => {
    const b = e.target.closest('[data-rb]'); if (!b) return;
    const a = b.dataset.rb, bar = $('remBar'), t = findTask(bar.classList.contains('due') ? alerts[0] : bar.dataset.tid); if (!t) return;
    if (a === 'open') { tEdit = t.id; tFilter = 'open'; renderTasks(); $('s-tasks').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    if (a === 'hide') { hiddenPre.add(bar.dataset.key); renderRemBar(); return; }
    alerts = alerts.filter(x => x !== t.id);
    if (a === 'done') { if (!t.repeat) { t.done = true; t.doneAt = Date.now(); } t.upd = Date.now(); toast(t.repeat ? `👌 هفكرك تاني ${whenAr(t.when)}` : `✅ عاش يا ${NICK}`); }
    else { const m = { s5: 5, s15: 15, s60: 60 }[a]; t.snoozeAt = Date.now() + m * 60000; t.upd = Date.now(); toast(`⏰ هفكرك بعد ${m === 60 ? 'ساعة' : m + ' دقايق'}`); }
    bar.dataset.mode = ''; saveTasks(); renderTasks(); renderRemBar();
  });

  /* ---- الجرس: كل اللي جاي ---- */
  function upcoming(hours = 24) {
    const now = Date.now(), end = now + hours * HOUR, ev = [];
    tasks.forEach(t => { const w = nextTime(t); if (w < end) ev.push({ t: w, ico: '🔔', title: t.title, sub: (t.repeat ? '🔁 ' + repAr(t.repeat, t.when) : 'تذكير'), id: t.id }); });
    const ht = hToday && hToday();
    if (ht && ht.m === 9 && prayers.length) { const mg = prayers.find(p => p.k === 'Maghrib').time; if (mg > now) ev.push({ t: mg.getTime(), ico: '🍽️', title: 'الفطار', sub: 'رمضان كريم' }); }
    const d = new Date(); if (d.getDay() === 4 && notifOn('kahf')) { const k = new Date(); k.setHours(21, 0, 0, 0); if (k > now) ev.push({ t: k.getTime(), ico: '📖', title: 'تذكير سورة الكهف', sub: 'ليلة الجمعة' }); }
    return ev.sort((a, b) => a.t - b.t);
  }
  function renderRemBell() {
    const g = taskGroups(tasks.filter(t => !t.done)); let fam = 0; try { fam = famEvents().filter(e => e.days <= 1).length; } catch (e) {}
    const cnt = g.today.length + g.late.length + alerts.length + fam;
    $('remBadge').hidden = !cnt; $('remBadge').textContent = cnt > 9 ? '9+' : cnt;
    if (!$('remPop').hidden) renderRemPop();
  }
  function renderRemPop() {
    const ev = upcoming(24), late = tasks.filter(isLate);
    let html = '';
    if (late.length) html += '<div class="rp-h">فات ميعادها</div>' + late.map(t => `<button class="rp-item late" data-id="${t.id}"><span class="rp-t">⏰</span><span class="rp-m"><b>${esc(t.title)}</b><small>${whenAr(t.when)}</small></span></button>`).join('');
    const fn = famEvents().filter(e => e.days <= Math.max(FAM.lead, 1));
    if (fn.length) html += '<div class="rp-h">💝 مناسبات قريبة</div>' + fn.map(e => `<button class="rp-item fam"><span class="rp-t">${e.ico} ${famWhen(e.days)}</span><span class="rp-m"><b>${esc(e.title)}</b><small>${esc(famSub(e) || e.tip)}</small></span></button>`).join('');
    if (ev.length) html += '<div class="rp-h">جاي في الـ 24 ساعة الجاية</div>' + ev.map(x => `<button class="rp-item" ${x.id ? `data-id="${x.id}"` : ''}><span class="rp-t">${x.ico} ${fmt12(new Date(x.t))}</span><span class="rp-m"><b>${esc(x.title)}</b><small>${dayLbl(x.t)} • ${esc(x.sub)}</small></span></button>`).join('');
    $('remPopList').innerHTML = html || '<div class="rp-empty">🎉 مفيش حاجة جاية<br><small>ضيف تذكير بميعاد وأنا أفكرك</small></div>';
  }
  $('remBell').addEventListener('click', e => { e.stopPropagation(); const p = $('remPop'); p.hidden = !p.hidden; if (!p.hidden) renderRemPop(); });
  $('remPop').addEventListener('click', e => {
    e.stopPropagation();
    const it = e.target.closest('.rp-item[data-id]');
    if (it) { $('remPop').hidden = true; tEdit = it.dataset.id; tFilter = 'open'; renderTasks(); $('s-tasks').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    if (e.target.id === 'rpNew') { $('remPop').hidden = true; $('s-tasks').scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => $('tQuick').focus(), 400); }
    if (e.target.id === 'rpMorning') { $('remPop').hidden = true; openMorning(true); }
  });
  document.addEventListener('click', () => { $('remPop').hidden = true; });

  /* ---- مركز الإشعارات ---- */
  const NCAT = { rem: '🔔 التذكيرات', adhan: '🕌 الأذان', kahf: '📖 سورة الكهف (ليلة الجمعة)', ramadan: '🍽️ الفطار والسحور في رمضان', occ: '🎉 المناسبات والإجازات وعيد الميلاد', weather: '🌧️ المطر', fam: '💝 مناسبات العيلة' };
  const notifOn = c => c === 'adhan' ? bellOn : store.get('nf-' + c) !== 'off';
  function softBeep() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(.12, actx.currentTime); g.gain.exponentialRampToValueAtTime(.001, actx.currentTime + .6); o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + .6); } catch (e) {} }
  async function notify(cat, title, body, o = {}) {
    if (!notifOn(cat)) return;
    if (cat !== 'adhan') try { pipAlert(cat, title, body); } catch (e) {}
    if (o.sound === 'soft') softBeep(); else if (o.sound !== false) chime();
    if (o.toast) toast(title + (body ? ' • ' + body : ''), 7000);
    if (!('Notification' in window) || Notification.permission !== 'granted') { if (!o.toast) toast(title + (body ? ' • ' + body : ''), 7000); return; }
    const opts = { body, icon: 'icon.svg', badge: 'icon.svg', tag: o.tag || cat, renotify: true, requireInteraction: !!o.sticky, dir: 'rtl', lang: 'ar' };
    try { const reg = 'serviceWorker' in navigator && await navigator.serviceWorker.getRegistration(); if (reg) return reg.showNotification(title, opts); } catch (e) {}
    try { new Notification(title, opts); } catch (e) {}
  }
  function renderNotifSettings() {
    const p = 'Notification' in window ? Notification.permission : 'unsupported';
    $('nfPerm').innerHTML = p === 'granted' ? '<span class="ok">✅ إشعارات الويندوز شغالة</span>' : p === 'denied' ? '<span class="bad">🚫 الإشعارات مقفولة من المتصفح، افتحها من أيقونة القفل جنب الرابط</span>' : p === 'unsupported' ? 'المتصفح ده مش بيدعم الإشعارات' : '<button class="m-btn pri" id="nfAsk">🔔 فعّل إشعارات الويندوز</button>';
    $('nfList').innerHTML = Object.entries(NCAT).map(([k, l]) => `<label class="sw-row"><span>${l}</span><input type="checkbox" data-nf="${k}" ${notifOn(k) ? 'checked' : ''}><i></i></label>`).join('');
  }
  $('nfPerm').addEventListener('click', async e => { if (e.target.id === 'nfAsk') { try { await Notification.requestPermission(); } catch (er) {} renderNotifSettings(); if (Notification.permission === 'granted') notify('rem', '🎉 الإشعارات شغالة', `هوصلك كل حاجة مهمة يا ${NICK}`); } });
  $('nfList').addEventListener('change', e => {
    const k = e.target.dataset.nf; if (!k) return;
    if (k === 'adhan') { bellOn = e.target.checked; store.set('bell', bellOn ? '1' : '0'); renderBell(); } else store.set('nf-' + k, e.target.checked ? 'on' : 'off');
    settingsChanged();
  });
  // سورة الكهف: الخميس بالليل والجمعة الصبح
  function weeklyChecks() {
    const d = new Date(), dk = dayKey(d);
    if (d.getDay() === 4 && d.getHours() >= 21 && !store.get('kahf-' + dk)) { store.set('kahf-' + dk, '1'); notify('kahf', '🕌 الليلة ليلة الجمعة', `متنساش سورة الكهف يا ${NICK} 📖 وكتّر من الصلاة على النبي ﷺ`, { toast: true }); }
    if (d.getDay() === 5 && d.getHours() >= 10 && d.getHours() < 18 && !store.get('kahf-' + dk)) { store.set('kahf-' + dk, '1'); notify('kahf', '📖 النهارده الجمعة', `قريت سورة الكهف يا ${NICK}؟ 🤍`, { toast: true }); }
  }
  // إشعارات يومية: الفطار والسحور، المطر، الإجازات وعيد الميلاد
  function dailyChecks() {
    const d = new Date(), dk = dayKey(d), once = (k, fn) => { if (!store.get(k + dk)) { store.set(k + dk, '1'); fn(); } };
    try {
      const R = ramadanInfo();
      if (R && R.inRam && prayers.length) {
        const mg = prayers.find(p => p.k === 'Maghrib'), fj = prayers.find(p => p.k === 'Fajr');
        if (mg) { const m = (mg.time - d) / 6e4; if (m <= 15 && m > 0) once('nfIftar-', () => notify('ramadan', '🍽️ الفطار بعد ربع ساعة', `جهّز التمر والمية يا ${NICK} 🌙 المغرب ${fmt12(mg.time)}`, { toast: true })); }
        if (fj) { const m = (fj.time - d) / 6e4; if (m <= 45 && m > 10) once('nfSuhoor-', () => notify('ramadan', '🌙 وقت السحور', `فاضل ${Math.round(m)} دقيقة على الفجر… لو الفول خلص أنا مش مسئول 🫘`, { toast: true })); }
      }
    } catch (e) {}
    try {
      if (d.getHours() >= 7 && fcDays[0] && fcDays[0].rainP >= 50) once('nfRain-', () => notify('weather', '☔ فيه مطر النهارده', `احتمال مطر ${fcDays[0].rainP}%… خد شمسية يا ${NICK}`));
    } catch (e) {}
    try {
      if (d.getHours() >= 9) {
        const h = getHolidays().find(x => x.days === 1);
        if (h) once('nfHol-', () => notify('occ', `${h.i} بكرة ${h.n}`, 'استمتع بالإجازة 🎉'));
        const b = bdayInfo(); if (b && b.isToday) once('nfBday-', () => notify('occ', `🎂 كل سنة وانت طيب يا ${NICK}`, 'عيد ميلاد سعيد 🎉🎈'));
      }
    } catch (e) {}
  }
  setInterval(() => { weeklyChecks(); dailyChecks(); }, 60000);
  setTimeout(dailyChecks, 6000);

  /* ---- النسخة الاحتياطية + الدمج بين الأجهزة ---- */
  function backupPayload() {
    return { app: 'keep-awake', v: 4, savedAt: Date.now(), name: UNAME, nick: NICK, bday: BDAY, family: FAM, meG: store.get('meG') || undefined, payDays: store.get('payDays') ?? '1,15', profUpd: +store.get('profUpd') || 0,
             notes: notes.filter(n => !n._draft), tasks: tasks.map(({ _st, ...t }) => t), deleted: notesDel, lockMeta: lockMeta(), setUpd: +store.get('setUpd') || 0,
             settings: { theme: root.dataset.theme, hoff: hOff, hcal: hMode, imsShow: store.get('imsShow') || '', pip: store.get('pipCfg') || '', layout: store.get('layout') || '', bell: bellOn, imsOpen, fx: store.get('fx') || 'on', gEvery: store.get('gEvery') || '6',
                         nf: Object.fromEntries(Object.keys(NCAT).map(k => [k, store.get('nf-' + k) || 'on'])), cal: store.get('calSync') || '' } };
  }
  function mergeList(local, remote) {
    const map = new Map(local.map(x => [x.id, x])); let ch = 0;
    (remote || []).forEach(r => { if (!r || !r.id) return; const l = map.get(r.id); if (!l || updOf(r) > updOf(l)) { map.set(r.id, l && l.calId && !r.calId ? { ...r, calId: l.calId, calSig: l.calSig } : r); ch++; } });
    return { list: [...map.values()].filter(x => !(notesDel[x.id] && notesDel[x.id] >= updOf(x))), ch };
  }
  function mergeIn(b) {
    const arr = Array.isArray(b) ? b : b && b.app === 'keep-awake' ? b.notes : null;
    if (!arr) throw new Error('bad');
    const rDel = (!Array.isArray(b) && b.deleted) || {};
    for (const id in rDel) if (!notesDel[id] || notesDel[id] < rDel[id]) notesDel[id] = rDel[id];
    const m = migrate(arr), rTasks = (!Array.isArray(b) && b.tasks || []).concat(m.T);
    const a = mergeList(notes, m.N), c = mergeList(tasks, rTasks);
    notes = a.list; tasks = c.list;
    store.set('notesDel', JSON.stringify(notesDel)); store.set('notes', JSON.stringify(notes)); store.set('tasks', JSON.stringify(tasks));
    if (!Array.isArray(b) && b.lockMeta && !lockMeta()) store.set('lockMeta', JSON.stringify(b.lockMeta));
    if (!Array.isArray(b) && ((b.profUpd || 0) > (+store.get('profUpd') || 0) || !store.get('nick'))) {
      if (b.nick) { UNAME = b.name || ''; NICK = b.nick; store.set('uname', UNAME); store.set('nick', NICK); }
      if (b.bday !== undefined) { BDAY = b.bday || ''; store.set('bday', BDAY); }
      if (b.family) { try { FAM = { ...FAM_DEF, ...b.family }; saveFam(); renderFam(); } catch (e) {} }
      if (b.meG === 'm' || b.meG === 'f') { store.set('meG', b.meG); try { renderMeG(); const c = $('meGAsk'); if (c) c.remove(); } catch (e) {} }
      if (b.payDays != null) { store.set('payDays', b.payDays); try { $('fPay').value = b.payDays.replace(/,/g, '، '); } catch (e) {} }
      store.set('profUpd', String(b.profUpd || Date.now()));
    }
    if (!Array.isArray(b) && b.settings && (b.setUpd || 0) > (+store.get('setUpd') || 0)) {
      const st = b.settings;
      if (st.theme) setTheme(st.theme);
      if (typeof st.hoff === 'number') { hOff = st.hoff; store.set('hoff', hOff); }
      if (st.pip) store.set('pipCfg', st.pip);
      if (st.imsShow !== undefined && st.imsShow !== (store.get('imsShow') || '')) { store.set('imsShow', st.imsShow); try { renderImsakiya(); } catch (e) {} }
      if (st.layout !== undefined && st.layout !== store.get('layout')) { store.set('layout', st.layout); try { layApply(); } catch (e) {} }
      if (st.hcal && st.hcal !== hMode) { hMode = st.hcal; store.set('hcal', hMode); }
      if (typeof st.hoff === 'number' || st.hcal) hRefreshAll();
      if (typeof st.bell === 'boolean') { bellOn = st.bell; store.set('bell', bellOn ? '1' : '0'); renderBell(); }
      if (st.fx) { store.set('fx', st.fx); try { renderFxSeg(); renderDecor(true); } catch (e) {} }
      if (st.gEvery) store.set('gEvery', st.gEvery);
      if (st.nf) Object.entries(st.nf).forEach(([k, v]) => store.set('nf-' + k, v));
      if (st.cal !== undefined) store.set('calSync', st.cal);
      store.set('setUpd', String(b.setUpd));
    }
    setPlaceholder(); renderNotes(); renderTasks(); tickClock(); renderBday();
    return a.ch + c.ch;
  }
  function applyBackup(b) { const c = mergeIn(b); markDirty(); return c; }
  $('nExport').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(backupPayload(), null, 2)], { type: 'application/json' }));
    a.download = `keep-awake-backup-${dayKey(new Date())}.json`; a.click(); toast('⬇️ نزلت نسخة احتياطي');
  });
  $('nImport').addEventListener('click', () => $('nFile').click());
  $('nFile').addEventListener('change', async e => {
    try { const added = applyBackup(JSON.parse(await e.target.files[0].text())); toast(`⬆️ رجعت ${added} حاجة`); }
    catch (err) { toast('😕 الملف ده مش نسخة احتياطي'); }
    e.target.value = '';
  });

  /* ---- Google Calendar: التذكير يوصلك إيميل وعلى الموبايل حتى لو اللاب مقفول ---- */
  const CAL_SCOPE = 'https://www.googleapis.com/auth/calendar.events';
  const calOn = () => store.get('calSync') === 'on';
  let calT = null, calRunning = false;
  function calQueue() { if (!calOn()) return; clearTimeout(calT); calT = setTimeout(() => calSync(false), 3000); }
  const rrule = r => !r ? null : r.type === 'daily' ? ['RRULE:FREQ=DAILY'] : r.type === 'weekly' ? ['RRULE:FREQ=WEEKLY'] : ['RRULE:FREQ=WEEKLY;BYDAY=' + r.days.map(d => ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'][d]).join(',')];
  const calSig = t => JSON.stringify([t.title, t.notes, t.repeat, t.lead, t.repeat ? new Date(t.when).toTimeString().slice(0, 5) : t.when]);
  function calEvent(t) {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone, iso = ms => { const d = new Date(ms), o = -d.getTimezoneOffset(); return `${dayKey(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}:00${o >= 0 ? '+' : '-'}${pad(Math.floor(Math.abs(o) / 60))}:${pad(Math.abs(o) % 60)}`; };
    const ev = { summary: '🔔 ' + t.title, description: (t.notes ? t.notes + '\n\n' : '') + '— من Keep Awake', start: { dateTime: iso(t.when), timeZone: tz }, end: { dateTime: iso(t.when + 15 * 60000), timeZone: tz },
                 reminders: { useDefault: false, overrides: [{ method: 'popup', minutes: t.lead || 0 }, { method: 'email', minutes: t.lead || 0 }] } };
    const rr = rrule(t.repeat); ev.recurrence = rr || [];
    return ev;
  }
  async function calSync(interactive) {
    if (!calOn() || calRunning || !store.get('gConnected')) return;
    if (!interactive && !canSilent()) { askSyncTap(); return; }
    calRunning = true;
    try {
      await getToken('');
      const base = 'https://www.googleapis.com/calendar/v3/calendars/primary/events';
      for (const t of tasks) {
        const want = t.when && !t.done;
        try {
          if (want && (!t.calId || t.calSig !== calSig(t))) {
            const body = JSON.stringify(calEvent(t));
            if (t.calId) { try { await gJSON(`${base}/${t.calId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body }); } catch (e) { if (e.status === 404 || e.status === 410) t.calId = null; else throw e; } }
            if (!t.calId) t.calId = (await gJSON(base, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body })).id;
            t.calSig = calSig(t);
          } else if (!want && t.calId) { try { await gJSON(`${base}/${t.calId}`, { method: 'DELETE' }); } catch (e) {} t.calId = null; t.calSig = null; }
        } catch (e) { console.warn('cal', e); }
      }
      try { await calSyncFam(base); } catch (e) { console.warn(e); }
      const gone = JSON.parse(store.get('calDel') || '[]');
      for (const id of gone) { try { await gJSON(`${base}/${id}`, { method: 'DELETE' }); } catch (e) {} }
      store.set('calDel', '[]'); store.set('tasks', JSON.stringify(tasks)); renderTasks();
    } catch (e) { console.warn(e); } finally { calRunning = false; }
  }
  // لو المهمة اتمسحت وكان ليها حدث في الكاليندر
  const _tomb = tomb; tomb = function (id) { const t = findTask(id); if (t && t.calId) { const g = JSON.parse(store.get('calDel') || '[]'); g.push(t.calId); store.set('calDel', JSON.stringify(g)); calQueue(); } _tomb(id); };

  /* ========= Google Drive ========= */
  const DRIVE_FILE = 'Keep Awake Backup.json';
  let gTokScope = '';
  let gTok = null, gTokExp = 0, gSyncing = false, gPendingGesture = false, gDeb = null;
  // التوكن بيتحفظ (ساعة) عشان الريفرش ميطلبش منك تسجّل تاني
  try { const c = JSON.parse(store.get('gTokC') || 'null'); if (c && c.e > Date.now() + 60000 && store.get('gConnected')) { gTok = c.t; gTokExp = c.e; gTokScope = c.s || ''; } } catch (e) {}
  let gTapAsked = false;
  // شارة المزامنة: بتظهر لما يبقى فيه تعديلات مش مترفعة ومحتاجة دوسة منك
  let spOkT = 0;
  function renderSyncPill(justSynced) {
    const el = $('syncPill'); if (!el) return;
    const con = !!store.get('gConnected'), dirty = !!store.get('gDirty');
    try { renderSsProf(); } catch (e) {}
    if (!con) { el.hidden = true; return; }
    if (justSynced) { el.hidden = false; el.className = 'sync-pill ok'; el.textContent = '✓ اتزامن'; clearTimeout(spOkT); spOkT = setTimeout(() => renderSyncPill(), 2200); return; }
    if (dirty && !navigator.onLine) { el.hidden = false; el.className = 'sync-pill off'; el.textContent = '📴 مفيش نت… هترفع أول ما يرجع'; return; }
    if (dirty && !canSilent()) { el.hidden = false; el.className = 'sync-pill'; el.textContent = '☁️ عندك تعديلات… دوس وزامن'; return; }
    el.hidden = true;
  }
  $('syncPill').addEventListener('click', async () => {
    if (!navigator.onLine) return;
    const el = $('syncPill'); el.textContent = '⏳ بزامن…';
    try { await syncUp(''); renderNotesFoot(); renderSyncPill(true); } catch (e) { renderSyncPill(); toast('😕 المزامنة مكملتش… جرّب تاني'); }
  });
  setInterval(() => renderSyncPill(), 30000);
  // جوجل محتاج دوسة كل ساعة… فبنستغل أي دوسة منك في الصفحة ونزامن لوحدنا
  let autoAuthAt = 0;
  document.addEventListener('pointerdown', e => {
    if (!store.get('gConnected') || !store.get('gDirty') || !navigator.onLine || canSilent() || gSyncing) return;
    if (e.target.closest('#syncPill, #gConnect, #gSync, #gOut')) return;
    if (Date.now() - autoAuthAt < 5 * 60000) return;
    autoAuthAt = Date.now();
    syncUp('').then(() => { renderNotesFoot(); renderSyncPill(true); }).catch(() => renderSyncPill());
  }, true);
  function askSyncTap() {
    renderSyncPill();
    if (gTapAsked || !store.get('gConnected') || !store.get('gDirty')) return; gTapAsked = true;
  }
  const tokenValid = () => gTok && Date.now() < gTokExp - 60000;
  function loadGIS() {
    if (window.google && google.accounts && google.accounts.oauth2) return Promise.resolve();
    return new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'https://accounts.google.com/gsi/client'; sc.onload = res; sc.onerror = rej; document.head.append(sc); });
  }
  const needScope = () => !calOn() || (gTokScope || '').includes('calendar');
  const SCOPES = () => 'https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/userinfo.email' + (calOn() ? ' ' + CAL_SCOPE : '');
  function setTok(r) { gTok = r.access_token; gTokScope = r.scope || gTokScope; gTokExp = Date.now() + (r.expires_in || 3600) * 1000; store.set('gTokC', JSON.stringify({ t: gTok, e: gTokExp, s: gTokScope })); }
  // نقدر نزامن من غير ما نسألك؟ (مفتاح جوجل لسه صالح)
  const canSilent = () => tokenValid() && needScope();
  function getToken(prompt) {
    return new Promise(async (res, rej) => {
      if (tokenValid() && needScope()) return res(gTok);
      const cid = GOOGLE_CLIENT_ID || store.get('gcid'); if (!cid) return rej(new Error('noid'));
      try { await loadGIS(); } catch (e) { return rej(e); }
      const client = google.accounts.oauth2.initTokenClient({
        client_id: cid, scope: SCOPES(), include_granted_scopes: true,
        callback: r => { if (r.error) return rej(r); setTok(r); res(gTok); },
        hint: store.get('gEmail') || undefined,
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
      try { const r = await gJSON(`https://www.googleapis.com/upload/drive/v3/files/${id}?uploadType=media&fields=id,modifiedTime`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body }); store.set('gRemoteMod', String(Date.parse(r.modifiedTime) || Date.now())); }
      catch (e) { if (e.status === 404) id = null; else throw e; }
    }
    if (!id) {
      const fd = new FormData();
      fd.append('metadata', new Blob([JSON.stringify({ name: DRIVE_FILE, mimeType: 'application/json' })], { type: 'application/json' }));
      fd.append('file', new Blob([body], { type: 'application/json' }));
      const r = await gJSON('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,modifiedTime', { method: 'POST', body: fd }); id = r.id; store.set('gRemoteMod', String(Date.parse(r.modifiedTime) || Date.now()));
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
    renderSyncLive(); renderSyncPill(); clearTimeout(gDeb); gDeb = setTimeout(() => autoSync(false), 2500);
  }
  async function syncUp(prompt = '') {
    if (gSyncing) return; gSyncing = true;
    try {
      await getToken(prompt);
      try { mergeIn(await driveDownload()); } catch (e) { if (e.message !== 'nofile' && e.status !== 404) throw e; }
      await driveUpload(); renderGState(); if (calOn()) setTimeout(() => calSync(false), 500); return true;
    }
    catch (e) { renderGState(e); throw e; }
    finally { gSyncing = false; }
  }
  // المزامنة: أول ما تغيّر أي حاجة بتترفع، ولو مفيش نت بتستنى لحد ما النت يرجع
  async function autoSync() {
    if (!store.get('gConnected') || location.protocol === 'file:') return;
    if (gSyncing) { clearTimeout(gDeb); gDeb = setTimeout(autoSync, 3000); return; }
    if (!navigator.onLine) { renderSyncLive(); return; }
    if (!canSilent()) { askSyncTap(); return; }
    try { await syncUp(''); } catch (e) {} renderSyncLive(); renderSyncPill();
  }
  // نشوف لو جهاز تاني غيّر حاجة (طلب صغير بيجيب تاريخ آخر تعديل بس)
  async function pullIfChanged() {
    if (!store.get('gConnected') || gSyncing || !navigator.onLine || !canSilent()) return;
    if (store.get('gDirty')) return autoSync();
    try {
      await getToken('');
      const id = store.get('gFileId') || await driveFindId(); if (!id) return;
      const j = await gJSON(`https://www.googleapis.com/drive/v3/files/${id}?fields=modifiedTime`);
      const mt = Date.parse(j.modifiedTime) || 0;
      if (mt > (+store.get('gRemoteMod') || 0)) { mergeIn(await driveDownload()); store.set('gRemoteMod', String(mt)); store.set('gLastSync', String(Date.now())); renderGState(); }
    } catch (e) {}
  }
  addEventListener('online', () => { renderSyncLive(); if (store.get('gDirty')) autoSync(); else pullIfChanged(); });
  addEventListener('offline', () => { renderSyncLive(); renderSyncPill(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) pullIfChanged(); });
  setInterval(pullIfChanged, 2 * 60 * 1000);
  function renderSyncLive() {
    const el = $('syncLive'); if (!el) return;
    const st = !navigator.onLine ? ['off', '📴 مفيش نت… التعديلات محفوظة وهتترفع أول ما يرجع'] : store.get('gDirty') && store.get('gConnected') ? ['wait', '⏳ فيه تعديلات بتترفع…'] : ['ok', '⚡ أول ما تغيّر أي حاجة'];
    el.className = 'sync-live ' + st[0]; el.textContent = st[1];
  }
  function renderGState(err) {
    const st = $('gState'), con = !!store.get('gConnected'), last = +store.get('gLastSync') || 0;
    $('gProfile').hidden = !con; $('gConnect').hidden = con; $('cidField').hidden = con || !!GOOGLE_CLIENT_ID;
    if (con) {
      $('gName').textContent = store.get('gName') || 'حسابك على جوجل';
      $('gMail').textContent = (store.get('gEmail') || '') + (last ? ' • آخر مزامنة: ' + whenAr(last) : '');
      const pic = store.get('gPic'); $('gPic').src = pic || 'icon.svg';
    }
    $('gCtl').hidden = !con; $('calSec').hidden = !con; renderDataStatus();
    if (err) { st.hidden = false; st.className = 'm-note warn'; st.textContent = '😕 حصلت مشكلة مع جوجل: ' + (err.status === 401 ? 'سجّل دخول تاني' : err.message === 'noid' ? 'حط الـ Client ID الأول' : (err.type === 'popup_closed' ? 'قفلت نافذة جوجل قبل ما تكمّل' : err.type || err.error || err.message || 'جرب تاني')); }
    else st.hidden = true;
    $('gSync').disabled = $('gRestore').disabled = $('gOut').disabled = !con;
    renderSyncLive();
    try { renderNotesFoot(); } catch (e) {}
    const sb = $('setBtn'), pic = con && store.get('gPic');
    if (pic && !sb.querySelector('img')) { sb.dataset.svg = sb.innerHTML; sb.innerHTML = `<img src="${pic}" alt="" referrerpolicy="no-referrer">`; }
    if (!pic && sb.querySelector('img') && sb.dataset.svg) sb.innerHTML = sb.dataset.svg;
  }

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
    gTok = null; ['gConnected', 'gEmail', 'gName', 'gPic', 'gFileId', 'gLastSync', 'gTokC'].forEach(k => store.set(k, ''));
    renderGState(); toast('اتسجّل الخروج، والنوت لسه موجودة هنا على الجهاز');
  });

