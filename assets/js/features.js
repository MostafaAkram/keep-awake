/* Keep Awake — الإعدادات، ذو الحجة، العيد، عيد الميلاد، الزينة والمؤثرات */
  /* ========= الاسم واللقب + الإعدادات ========= */
  function setNick(name, nick) {
    UNAME = name; NICK = nick || name || 'صاحبي';
    store.set('uname', UNAME); store.set('nick', NICK); store.set('profUpd', String(Date.now()));
    setPlaceholder(); tickClock(); renderHolidays(); renderImsakiya(); renderDhj();
  }
  function greetFor(h, n) { return h < 5 ? `سهران ليه يا ${n}؟ 🌙` : h < 12 ? `صباح الفل يا ${n} ☕` : h < 17 ? `نهارك فل يا ${n} 🌤️` : `مساء الفل يا ${n} 🌙`; }
  function ageText(s) {
    if (!s) return '';
    const [y, m, d] = s.split('-').map(Number), now = new Date();
    let Y = now.getFullYear() - y, M = now.getMonth() + 1 - m, D = now.getDate() - d;
    if (D < 0) { M--; D += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
    if (M < 0) { Y--; M += 12; }
    const yy = Y === 1 ? 'سنة' : Y === 2 ? 'سنتين' : Y <= 10 ? `${Y} سنين` : `${Y} سنة`;
    const mm = M === 0 ? '' : M === 1 ? ' وشهر' : M === 2 ? ' وشهرين' : ` و${M} شهور`;
    const dd = D === 0 ? '' : D === 1 ? ' ويوم' : D === 2 ? ' ويومين' : D <= 10 ? ` و${D} أيام` : ` و${D} يوم`;
    return `🎂 عندك ${yy}${mm}${dd}`;
  }
  function updatePreview() {
    const n = $('fNick').value.trim() || $('fName').value.trim() || '…';
    $('fPrev').innerHTML = greetFor(new Date().getHours(), `<span>${esc(n)}</span>`) + (tmpBday ? `<small>${ageText(tmpBday)}</small>` : '');
  }
  $('fNick').addEventListener('input', updatePreview); $('fName').addEventListener('input', updatePreview);
  // راجل ولا ست + يوم القبض: بيتحفظوا على طول
  const meFem = () => store.get('meG') === 'f';
  const G = (m, f) => meFem() ? f : m;
  const renderMeG = () => { const v = store.get('meG'); $('fMeG').querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.v === v)); const c = $('meGAsk'); if (c && v) c.remove(); };
  $('fMeG').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; store.set('meG', b.dataset.v); store.set('profUpd', String(Date.now())); renderMeG(); toast(b.dataset.v === 'f' ? '👸 تمام يا برنسيسة ❤' : '🧔 تمام يا أسطى'); });
  renderMeG();
  // أول مرة: لازم نعرف بنتعامل مع مين… ومفيش هروب من السؤال 😄
  function askMeG() {
    if (store.get('meG') || $('meGAsk')) return;
    const c = document.createElement('div'); c.id = 'meGAsk'; c.className = 'meg-ov';
    c.innerHTML = `<div class="meg-box" role="dialog" aria-modal="true">
      <div class="meg-spy">🕵️</div>
      <h3>استنى بس قبل ما نبدأ… أنا بتعامل مع مين؟</h3>
      <p>عشان مقولش «يا معلم» لبرنسيسة… وتبقى فضيحة بجلاجل 😂</p>
      <div class="meg-ch"><button data-v="m"><i>🧔</i><b>أسطى</b><small>راجل</small></button><button data-v="f"><i>👸</i><b>برنسيسة</b><small>ست</small></button></div>
      <small class="meg-n">تقدر تغيّرها بعدين من الإعدادات ← إنت</small></div>`;
    c.addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (!b) return;
      store.set('meG', b.dataset.v); store.set('profUpd', String(Date.now())); renderMeG();
      c.classList.add('out'); setTimeout(() => c.remove(), 350);
      toast(b.dataset.v === 'f' ? '👸 أهلاً يا برنسيسة… نورتي ❤' : '🧔 أهلاً يا أسطى… نوّرت 💪', 4000); });
    c.addEventListener('keydown', e => { if (e.key === 'Escape') e.stopPropagation(); }, true);
    document.body.append(c); setTimeout(() => c.querySelector('button').focus(), 100);
  }
  askMeG();
  const payDays = () => (store.get('payDays') ?? '1,15').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).split(/[^0-9]+/).map(Number).filter(n => n >= 1 && n <= 31);
  $('fPay').value = (store.get('payDays') ?? '1,15').replace(/,/g, '، ');
  $('fPay').addEventListener('input', e => { store.set('payDays', e.target.value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).split(/[^0-9]+/).filter(Boolean).join(',')); store.set('profUpd', String(Date.now())); });
  // ألقاب حلوة بتتبدّل
  const TITLES_M = ['يا أسطى', 'يا برنس', 'يا عالمي', 'يا عم الكون', 'يا معلم', 'يا عمهم', 'يا قائد', 'يا بطل'], TITLES_F = ['يا وحش الكون', 'يا برنسيسة 👑', 'يا أستاذة', 'يا عالمية', 'يا جميلة', 'يا قمرية ❤', 'يا نجمة ⭐', 'يا سكر 🍬', 'يا قمر 🌙'];
  const hey = seed => { const g = store.get('meG'), t = g === 'f' ? TITLES_F : g === 'm' ? TITLES_M : [], all = [`يا ${NICK}`, ...t]; return all[seed != null ? Math.abs(Math.floor(seed / 1000)) % all.length : Math.floor(Math.random() * all.length)]; };
  const PANES = { me: ['👤', 'إنت', 'اسمك ولقبك وعيد ميلادك… عشان نكلمك بالاسم اللي تحبه'], fam: ['💝', 'العيلة والمناسبات', 'أعياد الميلاد والذكريات… وأنا أفكرك قبلها'], data: ['☁️', 'بياناتك والمزامنة', 'كل حاجة بتتحفظ في Google Drive بتاعك وتلاقيها على أي جهاز'], notif: ['🔔', 'الإشعارات', 'اختار إيه اللي يوصلك وإيه لأ'], pip: ['📌', 'النافذة العائمة', 'اللوحة الصغيرة اللي بتفضل فوق أي برنامج'], hijri: ['🌙', 'الهجري ورمضان والعيد', 'الحساب على طريقة مصر أو السعودية'], look: ['🎨', 'الشكل', 'فاتح ولا غامق، والزينة'], app: ['📲', 'الأبليكيشن', 'التحديثات، الجولة، وتنزيل البرنامج'], cloud: ['☁️', 'احفظ بياناتك', ''] };
  const SAVE_PANES = ['me', 'fam'];
  if (!PANES.prefs) PANES.prefs = PANES.look;
  function showPane(p) {
    if (p === 'prefs') p = 'look';
    document.querySelectorAll('.set-pane').forEach(x => x.hidden = x.dataset.p !== p);
    $('setTabs').querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.t === p));
    const m = PANES[p] || PANES.me; $('shIco').textContent = m[0]; $('shT').textContent = m[1]; $('shD').textContent = m[2];
    const wel = !!$('setModal').dataset.welcome;
    $('setAuto').hidden = wel || SAVE_PANES.includes(p) || p === 'cloud';
    $('setBody').scrollTop = 0;
    const sb = $('setTabs').querySelector('.sel'); if (sb && innerWidth <= 720) sb.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    $('setSave').hidden = p === 'cloud' || (!wel && !SAVE_PANES.includes(p));
    renderSsProf();
    return;
    $('setSave').hidden = p === 'cloud' || p === 'data' && !$('setModal').dataset.welcome && false;
  }
  $('setTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) showPane(b.dataset.t); });
  function renderSsProf() {
    const con = !!store.get('gConnected'), pic = store.get('gPic'), dirty = !!store.get('gDirty'), last = +store.get('gLastSync') || 0;
    const st = !con ? ['off', '💾 على الجهاز بس… سجّل عشان متضيعش'] : !navigator.onLine ? ['wait', '📴 مفيش نت'] : dirty ? ['wait', '⏳ فيه تعديلات بتترفع'] : ['ok', '✓ متزامن' + (last ? ' • ' + agoAr(last) : '')];
    $('ssProf').innerHTML = `<div class="sp-av">${pic ? `<img src="${esc(pic)}" alt="" referrerpolicy="no-referrer">` : `<span>${esc((NICK || '؟').slice(0, 1))}</span>`}</div>
      <div class="sp-t"><b>${esc(NICK || 'أهلاً')}</b><small class="sp-st ${st[0]}" data-go="data">${st[1]}</small></div>`;
  }
  $('ssProf').addEventListener('click', e => { if (e.target.closest('[data-go]')) showPane('data'); });
  function agoAr(t) { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'دلوقتي' : m < 60 ? `من ${m} د` : m < 1440 ? `من ${Math.round(m / 60)} س` : `من ${Math.round(m / 1440)} يوم`; }
  function renderDataStatus() {
    const con = !!store.get('gConnected'), last = +store.get('gLastSync') || 0, c = $('dataStatus');
    const what = '<div class="ds-what"><span>📝 النوت والتذكيرات</span><span>👤 اسمك ولقبك</span><span>🎂 عيد ميلادك</span><span>⚙️ إعداداتك</span></div>';
    if (con) { c.className = 'ds-card ok'; c.innerHTML = `<b>✅ بياناتك في أمان</b>محفوظة في مكانين: على الجهاز ده، وفي Google Drive بتاعك${last ? ` (آخر مزامنة ${whenAr(last)})` : ''}. أي جهاز تسجّل منه بنفس الحساب هيجيب نفس البيانات.${what}`; }
    else { c.className = 'ds-card warn'; c.innerHTML = `<b>⚠️ بياناتك على الجهاز ده بس</b>لو مسحت بيانات المتصفح أو غيّرت الجهاز، هتضيع. سجّل دخول بجوجل مرة واحدة وكل حاجة هتتحفظ لوحدها في Drive:<ul><li>دوس "تسجيل الدخول بجوجل" تحت</li><li>اختار حسابك ووافق</li><li>خلاص! بتتحفظ كل ما تعدّل، وترجعلك على أي جهاز</li></ul>${what}`; }
    $('localNote').textContent = con ? 'مش محتاجها طول ما انت مسجّل، بس مفيدة لو عايز نسخة على اللاب.' : 'لحد ما تسجّل بجوجل، نزّل نسخة من وقت للتاني عشان متضيعش.';
  }
  function openSettings(welcome, pane) {
    const m = $('setModal'); m.hidden = false; m.dataset.welcome = welcome ? '1' : '';
    $('fName').value = UNAME; $('fNick').value = store.get('nick') || '';
    tmpBday = BDAY; $('fBday').textContent = bdayLabel(tmpBday); try { famFormOpen(); } catch (e) {}
    $('mTitle').textContent = welcome ? 'أهلاً بيك! 👋' : 'الإعدادات';
    $('mSub').textContent = welcome ? 'قبل ما نبدأ… تحب أناديك بإيه؟' : (UNAME || NICK) + ' • كل حاجة تخصّك في مكان واحد';
    $('mWave').textContent = welcome ? '👋' : '⚙️';
    $('setX').hidden = !!welcome; $('setModal').classList.toggle('wel', !!welcome);
    $('setSave').textContent = welcome ? 'يلا بينا 🚀' : 'حفظ ✓';
    $('gFileWarn').hidden = location.protocol !== 'file:';
    $('verLbl').textContent = 'الإصدار ' + (APP_VERSION.startsWith('__') ? 'محلي' : APP_VERSION);
    $('themeSeg').querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.th === root.dataset.theme));
    showPane(welcome ? 'me' : (pane || 'me'));
    updatePreview(); renderGState(); renderHOff(); renderNotifSettings(); try { renderPipCfg(); } catch (e) {} $('calTgl').checked = calOn(); try { renderFxSeg(); } catch (e) {}
    setTimeout(() => (welcome ? $('fName') : null)?.focus(), 350);
  }
  function closeSettings() { $('setModal').hidden = true; }
  $('setBtn').addEventListener('click', () => openSettings(false));
  $('setX').addEventListener('click', closeSettings);
  $('setModal').addEventListener('click', e => { if (e.target.id === 'setModal' && !$('setModal').dataset.welcome) closeSettings(); });
  $('setSave').addEventListener('click', () => {
    const name = $('fName').value.trim(), nick = $('fNick').value.trim();
    if (!name && !nick) { showPane('me'); toast('✍️ اكتب اسمك أو لقبك الأول'); $('fName').focus(); return; }
    const first = !!$('setModal').dataset.welcome;
    if (tmpBday !== BDAY) { BDAY = tmpBday; store.set('bday', BDAY); }
    try { famFormSave(); } catch (e) { console.warn(e); }
    setNick(name, nick); renderBday(); markDirty();
    if (first) {
      confetti(50); toast(`🎉 أهلاً بيك يا ${NICK}، نورت!`, 5000);
      if (!store.get('gConnected') && location.protocol !== 'file:') { $('mTitle').textContent = `نورت يا ${NICK} 🎉`; $('mSub').textContent = ''; $('mWave').textContent = '✨'; showPane('cloud'); return; }
    } else toast('✓ اتحفظ');
    closeSettings();
  });
  $('cloudLater').addEventListener('click', () => { closeSettings(); toast('تمام 👌 تقدر تسجّل في أي وقت من ⚙️ ← بياناتك', 5000); });
  $('cloudLogin').addEventListener('click', () => { $('gConnect').click(); });
  $('themeSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; setTheme(b.dataset.th); settingsChanged(); $('themeSeg').querySelectorAll('button').forEach(x => x.classList.toggle('sel', x === b)); });
  $('updBtn').addEventListener('click', () => checkUpdate(true));
  $('calTgl').addEventListener('change', async () => {
    if ($('calTgl').checked) {
      if (!store.get('gConnected')) { $('calTgl').checked = false; toast('سجّل دخول بجوجل الأول من نفس الصفحة 👆'); return; }
      store.set('calSync', 'on'); settingsChanged();
      try { await getToken(''); await calSync(true); toast('📅 تمام! التذكيرات اللي ليها ميعاد بقت في Google Calendar، وهيوصلك إيميل وإشعار على الموبايل', 7000); }
      catch (e) { store.set('calSync', ''); $('calTgl').checked = false; toast('😕 مقدرتش أوصل لـ Google Calendar'); }
    } else { store.set('calSync', ''); settingsChanged(); toast('اتقفلت المزامنة مع Calendar'); }
  });
  [$('fName'), $('fNick')].forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') $('setSave').click(); }));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('setModal').hidden && !$('setModal').dataset.welcome) closeSettings(); });

  /* ========= العشر الأوائل من ذي الحجة + يوم عرفة ========= */
  const TAKBEER = 'الله أكبر الله أكبر، لا إله إلا الله، والله أكبر الله أكبر، ولله الحمد';
  const hToday = () => (hNum && hTable.length) ? hTable[0] : null;
  const dhjActive = () => { const t = hToday(); return !!t && t.m === 12 && t.d <= 13; };
  function dhjAzkar() {
    const t = hToday(); if (!t || t.m !== 12 || t.d > 13) return [];
    const out = [{ t: TAKBEER, f: 'التكبير في العشر وأيام التشريق: «فأكثروا فيهن من التهليل والتكبير والتحميد» — رواه أحمد', c: 33 }];
    if (t.d === 9) out.unshift({ t: 'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد، وهو على كل شيء قدير', f: 'خير الدعاء دعاء يوم عرفة — رواه الترمذي', c: 100 });
    return out;
  }
  const DHJ_TODO = {
    ten: ['🍽️ صمت النهارده', '📿 كبّرت وهللت وحمدت', '📖 قريت وردي من القرآن', '💝 اتصدقت ولو بحاجة بسيطة', '🤲 دعيت لنفسي ولأهلي'],
    arafah: ['🍽️ صايم يوم عرفة', '🤲 دعيت كتير قبل المغرب', '📿 قلت: لا إله إلا الله وحده لا شريك له…', '📖 قريت قرآن'],
    eid: ['🕌 صليت العيد', '📿 كبّرت في طريقي للصلاة', '🐑 الأضحية (لو ناوي)', '👨‍👩‍👧 زرت أهلي وهنّيتهم'],
    tash: ['📿 كبّرت بعد الصلوات', '🍖 فرّحت أهلي وأكلت من الأضحية', '🤲 فضلت ذاكر ربنا']
  };
  function dhjPhase(d) {
    if (d <= 8) return { key: 'ten', title: 'العشر الأوائل من ذي الحجة', sub: `اليوم ${d} من العشر • أحب الأيام إلى الله`, badge: `${d} ذو الحجة`,
      hadith: '«ما من أيامٍ العملُ الصالحُ فيهن أحبُّ إلى الله من هذه الأيام العشر»', src: 'رواه البخاري',
      tip: (d === 8 ? '🕋 بكرة يوم عرفة… انوي الصيام من دلوقتي 🤲<br>' : '') + '✂️ لو ناوي تضحّي: متاخدش من شعرك وضوافرك لحد ما تدبح (رواه مسلم)' };
    if (d === 9) return { key: 'arafah', title: 'يوم عرفة 🕋', sub: 'خير يوم طلعت فيه الشمس • صيامه يكفّر سنتين', badge: '9 ذو الحجة',
      hadith: '«صيام يوم عرفة أحتسب على الله أن يكفّر السنة التي قبله والسنة التي بعده»', src: 'رواه مسلم',
      tip: '🤲 أكتر الدعاء النهارده، وخصوصاً قبل المغرب. والتكبير بعد الصلوات بيبدأ من فجر النهارده' };
    if (d === 10) return { key: 'eid', title: 'عيد الأضحى المبارك 🎉', sub: `يوم النحر • تقبّل الله منا ومنك يا ${NICK}`, badge: 'العيد 🐑',
      hadith: '«إن أعظم الأيام عند الله تبارك وتعالى يوم النحر، ثم يوم القَرّ»', src: 'رواه أبو داود',
      tip: '🕌 من سنن العيد: الغسل، ولبس أحسن هدوم، والتكبير في الطريق، وتأكل بعد الصلاة من أضحيتك' };
    return { key: 'tash', title: 'أيام التشريق', sub: `اليوم ${d - 10} من أيام التشريق • مفيش صيام فيها`, badge: `${d} ذو الحجة`,
      hadith: '«أيام التشريق أيام أكل وشرب وذكر لله»', src: 'رواه مسلم',
      tip: '📿 التكبير بعد كل صلاة مستمر لحد عصر آخر يوم (13 ذو الحجة)' };
  }
  function renderDhj() {
    const el = $('s-dhj'), t = hToday();
    let mode = null, teaser = null;
    if (t && t.m === 12 && t.d <= 13) mode = 'on';
    else if (t) { const r = findHijri(12, 1); if (r && r.days <= 5 && r.days >= 1) { mode = 'soon'; teaser = r; } }
    el.hidden = !mode; $('navDhj').hidden = !mode;
    renderArafah();
    if (!mode) return;
    if (mode === 'soon') {
      $('dhjTitle').textContent = 'العشر الأوائل من ذي الحجة جاية 🕋';
      $('dhjSub').textContent = `بتبدأ ${teaser.days === 1 ? 'بكرة' : 'بعد ' + daysAr(teaser.days)} (${longDate(teaser.date)}) • جهّز نيتك`;
      $('dhjBadge').textContent = teaser.days === 1 ? 'بكرة' : `بعد ${daysAr(teaser.days)}`;
      $('dhjDays').innerHTML = ''; $('dhjTak').hidden = true; $('dhjTodo').hidden = true;
      $('dhjMain').innerHTML = `<h4>✨ فضلها</h4><div class="dhj-hadith">«ما من أيامٍ العملُ الصالحُ فيهن أحبُّ إلى الله من هذه الأيام العشر»<small>رواه البخاري</small></div>
        <div class="dhj-tip">✂️ لو ناوي تضحّي: من أول ذي الحجة متاخدش من شعرك وضوافرك لحد ما تدبح (رواه مسلم)</div>`;
      return;
    }
    const d = t.d, ph = dhjPhase(d);
    $('dhjTak').hidden = false; $('dhjTodo').hidden = false;
    $('dhjTitle').textContent = ph.title; $('dhjSub').textContent = ph.sub; $('dhjBadge').textContent = ph.badge;
    let dots = '';
    for (let i = 1; i <= 13; i++) {
      if (i === 11) dots += '<span class="dhj-sep"></span>';
      const cls = (i < d ? ' past' : '') + (i === d ? ' now' : '') + (i === 9 ? ' arafah' : '') + (i === 10 ? ' eid' : '') + (i > 10 ? ' tash' : '');
      const lbl = i === 9 ? 'عرفة 🕋' : i === 10 ? 'العيد 🐑' : i > 10 ? 'تشريق' : 'العشر';
      dots += `<span class="dhj-dot${cls}">${i}<small>${lbl}</small></span>`;
    }
    $('dhjDays').innerHTML = dots;
    $('dhjMain').innerHTML = `<h4>✨ فضل اليوم</h4><div class="dhj-hadith">${ph.hadith}<small>${ph.src}</small></div><div class="dhj-tip">${ph.tip}</div>${d <= 10 ? '<div class="dhj-tip" id="dhjEid">🕌 بحسب ميعاد صلاة العيد…</div>' : ''}`;
    if (d <= 10) { const ed = noon(new Date(Date.now() + (10 - d) * DAYMS)); eidPrayerTime(ed).then(t => { const el = $('dhjEid'); if (el) el.innerHTML = `🕌 صلاة عيد الأضحى ${d === 10 ? 'النهارده' : d === 9 ? 'بكرة' : 'يوم ' + fullDate(ed)} الساعة <b>${fmt12(t)}</b> تقريباً (والأوقاف بتعلن الرسمي)`; }).catch(() => { const el = $('dhjEid'); if (el) el.remove(); }); }
    const tk = 'dhjtak-' + dayKey(new Date()), cnt = +(store.get(tk) || 0);
    $('dhjTak').innerHTML = `<h4>📿 التكبير</h4><div class="t">${TAKBEER}</div><div class="c" id="dhjTakC">${cnt}</div><small>دوس هنا مع كل تكبيرة • ${d <= 8 ? 'التكبير المطلق في أي وقت' : 'ومقيّد بعد كل صلاة لحد عصر 13 ذو الحجة'}</small>`;
    const todoKey = 'dhjtodo-' + dayKey(new Date()); let done = [];
    try { done = JSON.parse(store.get(todoKey) || '[]'); } catch (e) {}
    const list = DHJ_TODO[ph.key];
    $('dhjTodo').innerHTML = `<h4>✅ أعمال النهارده</h4><div class="dhj-prog"><span>${done.length} من ${list.length}</span><span>${done.length === list.length ? 'ما شاء الله 🌟' : 'كمّل يا ' + esc(NICK)}</span></div>
      <ul>${list.map((x, i) => `<li data-i="${i}" class="${done.includes(i) ? 'on' : ''}"><i>${done.includes(i) ? '✓' : ''}</i><span>${x}</span></li>`).join('')}</ul>`;
  }
  $('dhjTak').addEventListener('click', () => {
    const tk = 'dhjtak-' + dayKey(new Date()), c = +(store.get(tk) || 0) + 1; store.set(tk, c);
    const el = $('dhjTakC'); if (!el) return; el.textContent = c; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
    if (c % 33 === 0) { const r = el.getBoundingClientRect(); confetti(16, r.left + r.width / 2, r.top); toast(`✨ ${c} تكبيرة، الله أكبر`); }
  });
  $('dhjTodo').addEventListener('click', e => {
    const li = e.target.closest('li'); if (!li) return;
    const k = 'dhjtodo-' + dayKey(new Date()); let done = [];
    try { done = JSON.parse(store.get(k) || '[]'); } catch (er) {}
    const i = +li.dataset.i; done = done.includes(i) ? done.filter(x => x !== i) : [...done, i];
    store.set(k, JSON.stringify(done));
    const total = $('dhjTodo').querySelectorAll('li').length;
    if (done.length === total) { const r = li.getBoundingClientRect(); confetti(30, r.left + r.width / 2, r.top); toast('🌟 خلصت كل أعمال النهارده، ربنا يتقبل'); }
    renderDhj();
  });

  // بوب أب يوم عرفة: يظهر ليلة عرفة ويوم عرفة، ولو قفلته يفضل زرار صغير لحد آخر اليوم
  let arTimer = null;
  function renderArafah() {
    const t = hToday(), eve = !!t && t.m === 12 && t.d === 8, day = !!t && t.m === 12 && t.d === 9;
    $('arPill').hidden = !(eve || day);
    if (!(eve || day)) { $('arModal').hidden = true; clearInterval(arTimer); return; }
    $('arPill').textContent = eve ? '🕋 بكرة يوم عرفة' : '🕋 النهارده يوم عرفة';
    $('arTitle').textContent = eve ? `بكرة يوم عرفة يا ${NICK} 🤲` : `النهارده يوم عرفة يا ${NICK} 🤲`;
    $('arSub').textContent = eve ? 'انوي الصيام من دلوقتي، ومتنساش السحور' : 'خير يوم طلعت فيه الشمس… صيامه يكفّر سنتين';
    const k = 'arSeen-' + dayKey(new Date());
    if (!store.get(k) && $('arModal').hidden) setTimeout(() => openArafah(), 1800);
  }
  function openArafah() {
    $('arModal').hidden = false;
    clearInterval(arTimer);
    const t = hToday(), tick = () => {
      const m = prayers.find(p => p.k === 'Maghrib'), c = $('arCount');
      if (t && t.d === 9 && m && m.time > new Date()) { c.hidden = false; c.textContent = `🍽️ فاضل على الفطار ${hms(Math.floor((m.time - new Date()) / 1000))}`; }
      else c.hidden = true;
    };
    tick(); arTimer = setInterval(tick, 1000);
    const ae = $('arEid'); ae.hidden = true;
    if (t && t.d === 9) eidPrayerTime(noon(new Date(Date.now() + DAYMS))).then(x => { ae.hidden = false; ae.innerHTML = `🎉 وبكرة عيد الأضحى! صلاة العيد الساعة <b>${fmt12(x)}</b> تقريباً<small>بعد الشروق بحوالي 25 دقيقة، والأوقاف بتعلن الميعاد الرسمي</small>`; }).catch(() => {});
  }
  function closeArafah() { $('arModal').hidden = true; clearInterval(arTimer); store.set('arSeen-' + dayKey(new Date()), '1'); }
  $('arOk').addEventListener('click', () => { closeArafah(); toast('🤲 ربنا يتقبل منك'); });
  $('arX').addEventListener('click', closeArafah);
  $('arPill').addEventListener('click', openArafah);

  /* ========= العيد: صلاة العيد + التكبيرات + دلع ========= */
  const TAKBEERAT = [
    'الله أكبر، الله أكبر، الله أكبر',
    'لا إله إلا الله',
    'الله أكبر، الله أكبر، ولله الحمد',
    'الله أكبر كبيرًا، والحمد لله كثيرًا',
    'وسبحان الله بكرةً وأصيلًا',
    'لا إله إلا الله وحده، صدق وعده، ونصر عبده',
    'وأعزّ جنده، وهزم الأحزاب وحده',
    'اللهم صلِّ على سيدنا محمد، وعلى آل سيدنا محمد'
  ];
  const FITR_TIPS = ['🍽️ كُل تمرات (وتر) قبل ما تنزل الصلاة', '💰 طلّع زكاة الفطر قبل صلاة العيد', '🚿 اغتسل والبس أحسن هدومك', '🔁 روح من طريق وارجع من طريق تاني'];
  // تلبس إيه في صلاة العيد (وبنبص على الجو بتاع اليوم ده لو التوقعات وصلته)
  function eidWear(adha, date) {
    const W = [];
    try {
      const D = wxData && wxData.daily, i = D ? D.time.indexOf(dayKey(date)) : -1;
      if (i >= 0) {
        const mn = Math.round(D.temperature_2m_min[i]), mx = Math.round(D.temperature_2m_max[i]), rp = D.precipitation_probability_max ? D.precipitation_probability_max[i] : 0;
        W.push(['wx', mn <= 10 ? `🥶 الصبح ساقعة أوي (حوالي ${mn}°): جاكيت تقيل وسكارف، والعيال يلبسوا تقيل` : mn <= 15 ? `🧥 الصبح ساقع (حوالي ${mn}°): البس جاكيت أو سويتشيرت فوق هدوم العيد` : mn <= 20 ? `🧶 الصبح لطيف (حوالي ${mn}°): قميص بكم وجاكيت خفيف تقلعه بعدين` : mn <= 25 ? `👕 الجو حلو (حوالي ${mn}°): لبس عادي خفيف` : `🥵 الجو حر (${mn}° الصبح ويوصل ${mx}°): قطن خفيف وألوان فاتحة، وخد مية`]);
        if (mx - mn >= 10) W.push(['wx2', `🌡️ الفرق كبير بين الصبح (${mn}°) والضهر (${mx}°)… البس طبقات`]);
        if (rp >= 40) W.push(['wx2', `☔ احتمال مطر ${rp}%… خد شمسية`]);
      } else W.push(['wx2', '🌡️ هقولك تلبس إيه حسب الجو أول ما توقعات يوم العيد تظهر']);
    } catch (e) {}
    const S = ['🤍 والسُّنة تلبس أحسن وأنضف هدومك', '🚿 اغتسل الصبح والبس ريحة حلوة', adha ? '⏳ متاكلش قبل الصلاة… كُل من أضحيتك بعدها' : '🌴 كُل تمرات (وتر) قبل ما تنزل', '🛣️ روح من طريق وارجع من طريق تاني', adha ? '' : '💚 زكاة الفطر قبل الصلاة'];
    return W.map(([c, t]) => ({ c, t })).concat(S.filter(Boolean).map(t => ({ c: '', t })));
  }

  const ADHA_TIPS = ['🕌 متاكلش قبل الصلاة، وكُل من أضحيتك بعدها', '🐑 الدبح بعد صلاة العيد لحد آخر أيام التشريق', '📿 كبّر بعد كل صلاة لحد عصر 13 ذو الحجة', '🔁 روح من طريق وارجع من طريق تاني'];
  const GIFTS = ['💸 عيدية 100 جنيه… افتراضية بس من القلب 😂', '🍪 طبق كحك بالعجمية وبسكويت', '🎈 بلونة حمرا كبيرة', '🤲 دعوة حلوة: ربنا يفرّح قلبك ويرزقك من حيث لا تحتسب',
    '🍬 كيس ملبّس وبنبوني', '😎 يوم إجازة زيادة… في الحلم', '🎠 لفة مراجيح في الملاهي', '❤️ حضن كبير من أهلك', '📸 صورة عيد حلوة مع العيلة', '🍫 شيكولاتة كبيرة محدش يشاركك فيها'];
  let festiveEid = false, eidPrayerAt = null, tkI = 0, tkTimer = null;
  const addMin = (s, mins) => { const [h, m] = t5(s).split(':').map(Number); if (isNaN(h)) return '--'; const t = h * 60 + m + mins; return `${Math.floor(t / 60) % 12 || 12}:${pad(t % 60)} ص`; };
  // ميعاد صلاة العيد تقريبي: بعد الشروق بحوالي 25 دقيقة (والرسمي بيتعلن من الأوقاف)
  async function eidPrayerTime(date) {
    const ds = `${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()}`;
    const c = await cachedJSON(`ept-${ds}-${lk()}`, `https://api.aladhan.com/v1/timings/${ds}?latitude=${loc.lat}&longitude=${loc.lon}&method=5`, 60 * 24 * 3600 * 1000);
    const [h, m] = t5(c.data.data.timings.Sunrise).split(':').map(Number);
    const d = new Date(date); d.setHours(h, m + 25, 0, 0); return d;
  }
  function eidState() {
    const t = hToday(); if (!t) return null;
    const asr = (prayers.find(p => p.k === 'Asr') || {}).time || (() => { const x = new Date(); x.setHours(15, 0, 0, 0); return x; })();
    const afterAsr = new Date() >= asr;
    if (t.m === 10 && t.d <= 3) return { type: 'fitr', day: t.d, name: 'عيد الفطر', last: t.d === 3, ended: t.d === 3 && afterAsr };
    if (t.m === 12 && t.d >= 10 && t.d <= 13) return { type: 'adha', day: t.d - 9, name: 'عيد الأضحى', last: t.d === 13, ended: t.d === 13 && afterAsr };
    if (t.m === 12 && t.d === 9) return { type: 'adha', eve: true, name: 'عيد الأضحى' };
    const f = findHijri(10, 1); if (f && f.days === 1) return { type: 'fitr', eve: true, name: 'عيد الفطر' };
    // من 26 رمضان: العيد قرّب
    if (t.m === 9 && t.d >= 26 && f && f.days > 1) return { type: 'fitr', soon: true, name: 'عيد الفطر', days: f.days };
    // من 4 ذي الحجة: عرفة والعيد قرّبوا
    if (t.m === 12 && t.d >= 4 && t.d <= 8) return { type: 'adha', soon: true, name: 'عيد الأضحى', days: 10 - t.d, arafah: 9 - t.d };
    return null;
  }
  async function renderEid() {
    const st = eidState(), el = $('s-eid');
    el.hidden = !st; $('navEid').hidden = !st;
    festiveEid = !!st && !st.ended && !st.soon;
    $('eidGift').hidden = !!(st && st.soon);
    $('s-eid').classList.toggle('soon', !!(st && st.soon));
    if (!st) { clearInterval(tkTimer); tkTimer = null; return; }
    if (st.ended) {
      clearInterval(tkTimer); tkTimer = null;
      $('eidEmoji').textContent = '🥲';
      $('eidTitle').textContent = `العيد خلص يا ${NICK}… كل سنة وانت طيب`;
      $('eidSub').textContent = 'عقبال السنة الجاية واحنا في أحسن حال 🤲';
      $('eidTak').innerHTML = '<span>تقبّل الله منا ومنكم 🤲</span>';
      $('eidTakWhen').textContent = 'التكبيرات خلصت مع عصر آخر يوم العيد';
      $('eidPrayer').innerHTML = '<small>🕌 صلاة العيد</small><b class="eid-cd">تقبّل الله ✓</b>';
      return;
    }
    const adha = st.type === 'adha';
    el.classList.toggle('adha', adha);
    $('eidEmoji').textContent = adha ? '🐑' : '🌙';
    const eidDate = st.soon ? noon(new Date(Date.now() + st.days * DAYMS)) : null;
    $('eidTitle').textContent = st.soon ? (adha ? `فاضل ${daysAr(st.arafah)} على يوم عرفة و${daysAr(st.days)} على العيد 🐑` : `فاضل ${daysAr(st.days)} على ${st.name} 🎉`) : st.eve ? `بكرة ${st.name} يا ${NICK}! 🎉` : `${st.name} مبارك يا ${NICK} 🎉`;
    $('eidSub').textContent = st.soon ? `العيد يوم ${fullDate(eidDate)} إن شاء الله • جهّز نفسك يا ${NICK} 😄` : st.eve ? 'كل سنة وانت طيب… جهّز هدوم العيد 😄' : `${['', 'أول', 'تاني', 'تالت', 'رابع'][st.day]} يوم العيد • تقبّل الله منا ومنك`;
    const wearDay = st.soon ? eidDate : st.eve ? noon(new Date(Date.now() + DAYMS)) : null;
    $('eidTipsH').textContent = wearDay ? '🧥 تلبس إيه؟ (حسب الجو يوم العيد)' : '✨ سنن العيد';
    $('eidTips').innerHTML = wearDay ? eidWear(adha, wearDay).map(x => `<li class="${x.c}">${x.t}</li>`).join('') : (adha ? ADHA_TIPS : FITR_TIPS).map(x => `<li>${x}</li>`).join('');
    $('eidTakWhen').textContent = st.soon ? (adha ? 'بيبدأ من فجر يوم عرفة لحد عصر رابع يوم العيد 📿' : 'بيبدأ من مغرب ليلة العيد 📿') : adha ? 'شغالة من فجر يوم عرفة لحد عصر رابع يوم العيد 📿' : 'شغالة من ليلة العيد لحد عصر تالت يوم العيد 📿';
    if (!tkTimer) { showTak(); tkTimer = setInterval(showTak, 4200); }
    const day1 = st.soon ? eidDate : st.eve ? noon(new Date(Date.now() + DAYMS)) : noon(new Date(Date.now() - (st.day - 1) * DAYMS));
    try { eidPrayerAt = await eidPrayerTime(day1); } catch (e) { eidPrayerAt = null; }
    tickEid();
    if (festiveEid && !store.get('eidSeen-' + dayKey(new Date()))) {
      store.set('eidSeen-' + dayKey(new Date()), '1');
      setTimeout(() => { confetti(60); for (let i = 0; i < 6; i++) setTimeout(spawnBalloon, i * 400); toast(st.eve ? `🎉 بكرة العيد يا ${NICK}! كل سنة وانت طيب` : `🎉 كل سنة وانت طيب يا ${NICK}، عيد سعيد!`, 6000); }, 1200);
    }
  }
  function tickEid() {
    const el = $('eidPrayer'); if ($('s-eid').hidden) return;
    { const st0 = eidState(); if (st0 && st0.ended) { if (festiveEid) { renderEid(); renderDecor(true); } return; } }
    const now = new Date();
    if (!eidPrayerAt) { el.innerHTML = '<small>🕌 صلاة العيد</small><b>بعد الشروق بحوالي 20 لـ 25 دقيقة</b>'; return; }
    const left = Math.floor((eidPrayerAt - now) / 1000), today = noon(eidPrayerAt).getTime() === noon(now).getTime();
    const dd = Math.round((noon(eidPrayerAt) - noon(now)) / DAYMS);
    if (left > 0 && dd > 1) el.innerHTML = `<small>🕌 صلاة العيد يوم ${fullDate(eidPrayerAt)} الساعة ${fmt12(eidPrayerAt)} (تقريبي)</small><b class="eid-cd">بعد ${daysAr(dd)}</b>`;
    else if (left > 0) el.innerHTML = `<small>🕌 صلاة العيد ${today ? 'النهارده' : 'بكرة'} الساعة ${fmt12(eidPrayerAt)} (تقريبي)</small><b class="eid-cd">${hms(left)}</b>`;
    else if (left > -3600 && today) el.innerHTML = '<small>🕌 صلاة العيد</small><b class="eid-cd">يلا على المصلّى 🏃</b>';
    else el.innerHTML = '<small>🕌 صلاة العيد</small><b class="eid-cd">تقبّل الله ✓</b>';
  }
  function showTak() {
    const el = $('eidTak'); if (!el || $('s-eid').hidden) return;
    const st = eidState(); if (st && st.ended) return;
    const pool = st && st.soon ? (st.type === 'adha' ? mixPh(EID_ADHA_PH, ['العشر الأوائل… أحب الأيام إلى الله 🕋', 'صيام يوم عرفة بيكفّر سنتين 🤲', 'لو ناوي تضحّي متاخدش من شعرك وضوافرك ✂️']) : mixPh(RAM_LAST, EID_FITR_PH)) : TAKBEERAT;
    const words = pool[tkI++ % pool.length].split(' ');
    el.classList.add('out');
    setTimeout(() => { el.innerHTML = words.map((w, i) => `<span style="animation-delay:${i * 110}ms">${w}</span>`).join(' '); el.classList.remove('out'); }, 350);
  }
  $('eidGift').addEventListener('click', () => {
    const b = $('eidGift'), r = b.getBoundingClientRect();
    b.classList.remove('open'); void b.offsetWidth; b.classList.add('open');
    setTimeout(() => { confetti(30, r.left + r.width / 2, r.top); spawnBalloon(); toast(`🎁 عيديتك يا ${NICK}: ${GIFTS[Math.random() * GIFTS.length | 0]}`, 6000); }, 550);
  });

  /* ========= بالونات الفرحة (العيد وعيد الميلاد) ========= */
  function spawnBalloon() {
    if (document.querySelectorAll('.balloon').length > 6) return;
    const b = document.createElement('div'); b.className = 'balloon'; b.title = 'فرقعها 🎈';
    b.style.setProperty('--bc', ['#ff6b8b', '#6c63ff', '#22c1c3', '#ffb020', '#2ecc8f', '#ff7ab6', '#a06cff'][Math.random() * 7 | 0]);
    b.style.left = (4 + Math.random() * 88) + 'vw';
    const dur = 9 + Math.random() * 6; b.style.animationDuration = `${dur}s, ${2.5 + Math.random()}s`;
    document.body.append(b);
    b.addEventListener('click', () => { const r = b.getBoundingClientRect(); confetti(14, r.left + r.width / 2, r.top + r.height / 2); b.remove(); });
    setTimeout(() => b.remove(), dur * 1000);
  }
  const isFestive = () => festiveEid || !!(bdayInfo() && bdayInfo().isToday);
  setInterval(() => { if (isFestive() && document.visibilityState === 'visible') spawnBalloon(); }, 9000);

  /* ========= عيد الميلاد ========= */
  let BDAY = store.get('bday') || '', tmpBday = '';
  function bdayInfo() {
    if (!BDAY) return null;
    const [y, m, d] = BDAY.split('-').map(Number), today = noon(new Date());
    let next = noon(new Date(today.getFullYear(), m - 1, d));
    if (next < today) next = noon(new Date(today.getFullYear() + 1, m - 1, d));
    const days = Math.round((next - today) / DAYMS);
    return { days, age: next.getFullYear() - y, next, born: noon(new Date(y, m - 1, d)), isToday: days === 0 };
  }
  const bdayLabel = s => { if (!s) return '📅 اختار تاريخ ميلادك'; const [y, m, d] = s.split('-').map(Number); return '🎂 ' + new Date(y, m - 1, d).toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }); };
  function renderBday() {
    const b = bdayInfo(), ban = $('bdBanner');
    if (!b) { $('iBday').innerHTML = '<small>حطه من ⚙️ الإعدادات</small>'; ban.hidden = true; return; }
    $('iBday').innerHTML = b.isToday ? '🎉 النهارده! كل سنة وانت طيب' : `بعد ${daysAr(b.days)} <small>• ${longDate(b.next)}</small>`;
    if (b.days <= 7) {
      ban.hidden = false; ban.classList.toggle('urgent', b.days <= 1);
      $('bdEmoji').textContent = b.isToday ? '🎂' : b.days === 1 ? '🥳' : '🎈';
      $('bdTitle2').textContent = b.isToday ? `كل سنة وانت طيب يا ${NICK}! 🎉` : b.days === 1 ? `بكرة عيد ميلادك يا ${NICK}! 🥳` : `عيد ميلادك قرّب يا ${NICK} 🎂`;
      $('bdSub2').textContent = b.isToday ? `النهارده تمّيت ${b.age} سنة • دوس هنا 🎁` : `${fullDate(b.next)} • هتتم ${b.age} سنة`;
      $('bdCount').innerHTML = b.isToday ? '<b>🎂</b>' : `<b>${b.days}</b><small>${b.days === 1 ? 'يوم' : b.days === 2 ? 'يومين' : 'أيام'}</small>`;
    } else ban.hidden = true;
    if (b.isToday && !store.get('bdSeen-' + dayKey(new Date()))) setTimeout(openBday, 1500);
  }
  function openBday() {
    const b = bdayInfo(); if (!b) return;
    $('bdModal').hidden = false; $('bdCake').classList.remove('out');
    $('bdBlow').disabled = false; $('bdBlow').textContent = 'اطفي الشمع واتمنى أمنية 🕯️';
    $('bdTitle').textContent = `كل سنة وانت طيب يا ${NICK} 🎂`;
    $('bdSub').textContent = b.isToday ? `النهارده تمّيت ${b.age} سنة… ربنا يسعدك ويحقق كل اللي نفسك فيه` : `عيد ميلادك بعد ${daysAr(b.days)} (${fullDate(b.next)})`;
    const lived = Math.round((noon(new Date()) - b.born) / DAYMS);
    $('bdStats').innerHTML = `<div><b>${lived.toLocaleString('en')}</b><small>يوم عشتهم</small></div><div><b>${Math.floor(lived / 7).toLocaleString('en')}</b><small>أسبوع</small></div><div><b>${(lived * 24).toLocaleString('en')}</b><small>ساعة</small></div>`;
    if (b.isToday) confetti(40);
  }
  function closeBday() { $('bdModal').hidden = true; store.set('bdSeen-' + dayKey(new Date()), '1'); }
  $('bdBlow').addEventListener('click', () => {
    $('bdCake').classList.add('out'); $('bdBlow').disabled = true; $('bdBlow').textContent = '🎉 أمنيتك هتتحقق إن شاء الله';
    confetti(90); for (let i = 0; i < 8; i++) setTimeout(spawnBalloon, i * 300);
    store.set('bdSeen-' + dayKey(new Date()), '1');
  });
  $('bdX').addEventListener('click', closeBday);
  $('bdBanner').addEventListener('click', openBday);
  $('fBday').addEventListener('click', () => {
    const init = tmpBday ? (() => { const [y, m, d] = tmpBday.split('-').map(Number); return new Date(y, m - 1, d, 12).getTime(); })() : new Date(new Date().getFullYear() - 25, 0, 1, 12).getTime();
    openPicker($('fBday'), init, ms => { tmpBday = dayKey(new Date(ms)); $('fBday').textContent = bdayLabel(tmpBday); updatePreview(); }, { dateOnly: true, past: true, noFuture: true, years: true });
  });

  /* ========= أوفلاين + تنزيلها كبرنامج ========= */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname))) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  window.addEventListener('offline', () => toast('📴 النت فصل… الشاشة لسه صاحية والصفحة شغالة عادي', 5000));
  window.addEventListener('online', () => toast('📶 النت رجع', 2500));
  let deferredInstall = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; $('installBtn').hidden = false; });
  $('installBtn').addEventListener('click', async () => { if (!deferredInstall) return; deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; $('installBtn').hidden = true; });

  renderBday();
  setInterval(tickEid, 1000);
  /* ========= الجو العام: زينة المناسبات + مؤثرات الفصول ========= */
  const fxOn = () => store.get('fx') !== 'off' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PAL = {
    ramadan: ['#c0392b', '#f1c40f', '#2471a3', '#16a085', '#e67e22', '#8e44ad'],
    eid: ['#ff6b8b', '#ffb020', '#6c63ff', '#22c1c3', '#2ecc8f', '#ff7ab6'],
    newyear: ['#f5c04a', '#c0c7d6', '#2b2f45', '#f5c04a', '#e8e8f0', '#8a6cff'],
    mawlid: ['#1e8449', '#f5c04a', '#ffffff', '#1e8449', '#f5c04a', '#27ae60'],
    spring: ['#ff9ec4', '#ffe066', '#8ee3a1', '#a0c4ff', '#ffb38a', '#c8a2ff'],
    egypt: ['#ce1126', '#ffffff', '#000000'],
    xmas: ['#c0392b', '#1e8449', '#f5c04a', '#c0392b', '#ffffff', '#1e8449']
  };
  function getOccasion() {
    const now = new Date(), m = now.getMonth() + 1, d = now.getDate(), t = hToday(), y = now.getFullYear();
    let es = null; try { es = eidState(); } catch (e) {}
    if (es && !es.ended && !es.soon) {
      const adha = es.type === 'adha';
      return { key: adha ? 'adha' : 'fitr', sign: es.eve ? (adha ? 'وقفة عرفات 🕋 وبكرة العيد' : 'بكرة العيد 🎉') : (adha ? 'عيد أضحى مبارك 🐑' : 'عيد فطر سعيد 🌙'), fx: 'flowers', emo: adha ? ['🐑', '🐃', '🐄', '🥩', '🍖', '🎈'] : ['🍪', '🧁', '🍬', '🎈', '🥮', '🍩'], pal: 'eid', hang: adha ? ['🐑', '🎈', '🐃', '🥩'] : ['🍪', '🎈', '🧁', '🌙'],
        phrases: adha ? EID_ADHA_PH : EID_FITR_PH };
    }
    try { const fe = famEvents().find(e => e.days === 0); if (fe) { const ann = fe.kind === 'ann';
      return { key: 'birthday', sign: fe.wish, fx: 'confetti', pal: 'eid', hang: ann ? ['💕', '🌹', '💕', '💍'] : ['🎈', '🎁', '🎈', '🎂'], emo: ann ? ['❤️', '💕', '🌹', '💍', '💐'] : ['🎈', '🎁', '🎂', '🥳', '🎉'], mix: .35,
        phrases: ann ? [fe.wish, 'كل سنة وانتوا مع بعض ❤️', 'متنساش الورد 🌹'] : [fe.wish, 'التورتة فين؟ 🎂', 'هابي بيرث داي 🎉'] }; } } catch (e) {}
    const b = bdayInfo(); if (b && b.isToday) return { key: 'birthday', sign: `عيد ميلاد سعيد يا ${NICK} 🎂`, fx: 'confetti', pal: 'eid', hang: ['🎈', '🎁', '🎈', '🎂'], emo: ['🎈', '🎁', '🎂', '🥳', '🎉'], mix: .35 };
    if (t) { const rr = findHijri(9, 1); if (rr && rr.days === 1) return { key: 'ramadan', sign: 'بكرة رمضان 🌙 كل سنة وانت طيب', fx: 'sparkle', pal: 'ramadan', lanterns: true, skyline: true, double: true }; }
    if (t && t.m === 9) return { key: 'ramadan', sign: t.d >= 21 ? 'العشر الأواخر ✨' : 'رمضان كريم 🌙', phrases: t.d >= 21 ? mixPh(RAM_LAST, RAM_FUN, RAM_DEEN) : mixPh(RAM_DEEN, RAM_FUN, RAM_INFO), emo: t.d >= 27 ? ['🍪', '🧁', '🍬', '🎈', '🥮', '🍩'] : ['🌙', '🏮', '⭐'], mix: t.d >= 27 ? .3 : .12, hang: t.d >= 27 ? ['🍪', '🧁', '🍪', '🥮'] : null, fx: 'sparkle', pal: 'ramadan', lanterns: true, skyline: true, double: true };
    if (m === 12 && d === 31) return { key: 'newyear', eve: true, sign: `أهلاً ${y + 1} 🎆`, fx: 'sparkle', pal: 'newyear', hang: ['✨', '🎆', '✨', '🎉'], emo: ['🎉', '🥳', '🎊', '✨', '🍾'], mix: .2 };
    if (m === 1 && d === 1) return { key: 'newyear', sign: `سنة سعيدة ${y} 🎉`, fx: 'sparkle', pal: 'newyear', hang: ['✨', '🎆', '✨', '🎉'], fireworks: true, emo: ['🎉', '🥳', '🎊', '✨', '🍾'], mix: .2 };
    if (t && t.m === 1 && t.d === 1) return { key: 'hijri', sign: `سنة هجرية سعيدة ${t.y} 🌙`, fx: 'sparkle', pal: 'mawlid', lanterns: true };
    if (t) { const r = findHijri(1, 1); if (r && r.days === 1) return { key: 'hijri', sign: 'بكرة رأس السنة الهجرية 🌙', fx: 'sparkle', pal: 'mawlid', lanterns: true }; }
    if (t && t.m === 3 && (t.d === 12 || t.d === 11)) return { key: 'mawlid', sign: t.d === 11 ? 'بكرة المولد النبوي ﷺ' : 'المولد النبوي الشريف ﷺ', fx: 'confetti', pal: 'mawlid', hang: ['🍬', '⭐', '🍭', '🌙'], emo: ['🍬', '🍭', '🐴', '🪆', '🌙'], mix: .3 };
    const sham = orthodoxEaster(y); sham.setDate(sham.getDate() + 1);
    const shamEve = new Date(sham); shamEve.setDate(shamEve.getDate() - 1);
    if (shamEve.toDateString() === now.toDateString()) return { key: 'sham', sign: 'بكرة شم النسيم 🌸', fx: 'flowers', pal: 'spring', hang: ['🌸', '🐣', '🌷', '🐰'], emo: ['EGG', 'EGG', 'EGG', '🌸', '🌷', '🌼', '🦋', '🐣', '🐰', '🐟', '🧅'], phrases: ['شم نسيم سعيد 🌸', 'الفسيخ ولا الرنجة؟ 🐟', 'متنساش البصل 🧅', 'لوّنت البيض؟ 🥚🎨', 'يلا على الجنينة 🌳'] };
    if (sham.toDateString() === now.toDateString()) return { key: 'sham', sign: 'شم نسيم سعيد 🌸', fx: 'flowers', pal: 'spring', hang: ['🌸', '🐣', '🌷', '🐰'], emo: ['EGG', 'EGG', 'EGG', '🌸', '🌷', '🌼', '🦋', '🐣', '🐰', '🐟', '🧅'], phrases: ['شم نسيم سعيد 🌸', 'الفسيخ ولا الرنجة؟ 🐟', 'متنساش البصل 🧅', 'لوّنت البيض؟ 🥚🎨', 'يلا على الجنينة 🌳'] };
    if ([[1, 25], [4, 25], [6, 30], [7, 23], [10, 6]].some(([a, c]) => a === m && c === d)) return { key: 'egypt', sign: 'كل سنة ومصر بخير ❤️', fx: 'egypt', pal: 'egypt', flag: true };
    if (m === 12 && (d === 24 || d === 25)) return { key: 'xmas', sign: 'Merry Christmas 🎄', fx: 'snow', pal: 'xmas', hang: ['⭐', '🎄', '🎁', '🔔'], emo: ['🎄', '🎁', '⭐', '⛄', '🔔', '🦌', '❄️'], mix: .18, phrases: ['عيد ميلاد مجيد 🎄', 'كل سنة وانت طيب ✨', 'التلج نزل ❄️ (في الصفحة بس 😅)', 'Merry Christmas 🎅'] };
    return null;
  }
  function seasonFx() {
    const m = new Date().getMonth() + 1;
    let code = null; try { const h = wxData && wxData.hourly; if (h) { const k = `${dayKey(new Date())}T${pad(new Date().getHours())}`; const i = h.time.findIndex(x => x.slice(0, 13) >= k); code = h.weather_code[Math.max(0, i)]; } } catch (e) {}
    if (code != null && isRainy(code)) return 'rain';
    return m === 12 || m <= 2 ? 'snow' : m <= 5 ? 'petals' : m <= 8 ? 'motes' : 'leaves';
  }
  const SEASON = () => { const m = new Date().getMonth() + 1; return m === 12 || m <= 2 ? 'winter' : m <= 5 ? 'spring' : m <= 8 ? 'summer' : 'autumn'; };

  // ---- الزينة المتعلقة فوق ----
  function garland(colors, row) {
    const w = innerWidth, sag = row ? 36 : 22, top = row ? 6 : 0, h = top + sag + 40, n = Math.ceil(w / 36) + 1;
    let flags = '';
    for (let i = 0; i <= n; i++) {
      const tt = i / n, x = w * tt, y = top + 4 * sag * tt * (1 - tt), c = colors[i % colors.length];
      const inner = row === 0 && colors === PAL.ramadan ? `<polygon points="${x - 7},${y + 3} ${x + 7},${y + 3} ${x},${y + 16}" fill="#fff" opacity=".28"/><circle cx="${x}" cy="${y + 8}" r="2" fill="#fff" opacity=".7"/>` : '';
      flags += `<g class="pen" style="animation-delay:${(i % 7) * -.35}s"><polygon points="${x - 14},${y} ${x + 14},${y} ${x},${y + 26}" fill="${c}" stroke="rgba(0,0,0,.08)"/>${inner}</g>`;
    }
    return `<svg class="garland" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path d="M0 ${top} Q ${w / 2} ${top + 2 * sag} ${w} ${top}" fill="none" stroke="rgba(120,100,70,.55)" stroke-width="1.5"/>${flags}</svg>`;
  }
  const GLASS = ['#e74c3c', '#2e86de', '#27ae60', '#9b59b6', '#f39c12'];
  function fanous(c) {
    return `<svg viewBox="0 0 60 120" class="fanous"><defs><radialGradient id="fg${c.slice(1)}" cx="50%" cy="55%" r="60%"><stop offset="0" stop-color="#fff6c2"/><stop offset=".45" stop-color="${c}" stop-opacity=".95"/><stop offset="1" stop-color="${c}" stop-opacity=".75"/></radialGradient></defs>
      <circle cx="30" cy="8" r="5" fill="none" stroke="#d4a53c" stroke-width="2.5"/>
      <path d="M22 20 L38 20 L33 13 L27 13 Z" fill="#d4a53c"/><path d="M13 29 L47 29 L40 20 L20 20 Z" fill="#b8862b"/>
      <path d="M13 29 L47 29 L41 84 L19 84 Z" fill="url(#fg${c.slice(1)})" stroke="#d4a53c" stroke-width="2"/>
      <path d="M30 29 L30 84 M21.5 29 L24.5 84 M38.5 29 L35.5 84 M15 46 L45 46 M17 66 L43 66" stroke="#d4a53c" stroke-width="1.6" fill="none"/>
      <ellipse class="flame" cx="30" cy="58" rx="6" ry="11" fill="#fffbe0"/>
      <path d="M19 84 L41 84 L35 96 L25 96 Z" fill="#b8862b"/><path d="M25 96 L35 96 L30 104 Z" fill="#d4a53c"/><circle cx="30" cy="108" r="3.5" fill="#d4a53c"/></svg>`;
  }
  const crescent = () => `<svg viewBox="0 0 60 70" class="cres"><path d="M38 8a26 26 0 1 0 0 52a21 21 0 1 1 0-52z" fill="#f5c04a"/><path d="M46 24l2.2 5 5.4.4-4.1 3.5 1.3 5.3-4.8-2.9-4.6 2.9 1.2-5.3-4.1-3.5 5.4-.4z" fill="#fff3b0"/></svg>`;
  function lanterns() {
    const items = [
      { side: 'left', x: 26, len: 70, html: fanous(GLASS[0]) }, { side: 'left', x: 92, len: 150, html: crescent() },
      { side: 'right', x: 96, len: 120, html: fanous(GLASS[1]) }, { side: 'right', x: 34, len: 60, html: fanous(GLASS[2]) },
      { side: 'left', x: 160, len: 40, html: fanous(GLASS[3]), wide: true }, { side: 'right', x: 165, len: 90, html: crescent(), wide: true }
    ];
    return items.map((it, i) => `<div class="hang${it.wide ? ' wide' : ''}" style="${it.side}:${it.x}px;animation-delay:${-i * .7}s"><i style="height:${it.len}px"></i>${it.html}</div>`).join('');
  }
  function hangEmoji(list) {
    const pos = [[26, 60, 'left'], [96, 110, 'left'], [34, 70, 'right'], [100, 120, 'right']];
    return list.slice(0, 4).map((e, i) => `<div class="hang emo" style="${pos[i][2]}:${pos[i][0]}px;animation-delay:${-i * .8}s"><i style="height:${pos[i][1]}px"></i><span>${e}</span></div>`).join('');
  }
  const skyline = () => `<svg class="skyline" viewBox="0 0 1200 140" preserveAspectRatio="none"><path d="M0 140V112h60v-8h20v8h40V96c0-14 14-26 30-30c16 4 30 16 30 30v16h30V40l6-12 6 12v72h40V90c0-22 22-40 48-44c26 4 48 22 48 44v22h30V30l6-14 6 14v82h50v-20c0-12 12-22 26-24c14 2 26 12 26 24v20h60V100h40v-6h30v6h40V82c0-18 18-32 38-36c20 4 38 18 38 36v30h30V44l6-12 6 12v68h60v-12h40v12h80V96c0-12 10-20 22-22c12 2 22 10 22 22v16h70v28z"/></svg>`;

  let lastOccKey = '#', FX_EMO = null, FX_MIX = 0;
  function renderDecor(force) {
    let occ = fxOn() ? getOccasion() : null; const key = (occ ? occ.key + (occ.sign || '') : '') + innerWidth;
    document.body.dataset.occ = occ ? occ.key : '';
    document.body.classList.remove('s-winter', 's-spring', 's-summer', 's-autumn'); document.body.classList.add('s-' + SEASON());
    const chip = $('occChip');
    if (occ && occ.key !== 'ramadan') { chip.hidden = false; chip.innerHTML = (occ.flag ? FLAG + ' ' : '') + esc(occ.sign); } else chip.hidden = true;
    FX_EMO = occ && occ.emo || null; FX_MIX = occ ? (occ.mix ?? .25) : 0;
    setFx(occ ? occ.fx : fxOn() ? seasonFx() : null);
    if (!force && key === lastOccKey) return; lastOccKey = key;
    const el = $('decor');
    if (!occ) { el.innerHTML = ''; return; }
    el.innerHTML = garland(PAL[occ.pal], 0) + (occ.double ? garland(PAL.ramadan.slice().reverse(), 1) : '') +
      (occ.lanterns ? lanterns() : occ.hang ? hangEmoji(occ.hang) : '') +
      (occ.lanterns && occ.hang ? hangEmoji(occ.hang) : '') +
      `<div class="sign"><i></i><i></i><span id="signTxt">${occ.flag ? FLAG + ' ' : ''}${occ.sign}</span></div>` + (occ.skyline ? skyline() : '');
    clearInterval(window.__sp);
    if (occ.phrases) { let i = 0; window.__sp = setInterval(() => { const sp = $('signTxt'); if (!sp) return; i = (i + 1) % occ.phrases.length; sp.classList.add('sw'); setTimeout(() => { sp.textContent = occ.phrases[i]; sp.classList.remove('sw'); }, 350); }, 7000); }
    if (occ.fireworks && !store.get('fw-' + dayKey(new Date()))) { store.set('fw-' + dayKey(new Date()), '1'); setTimeout(() => launchFireworks(9000), 1500); }
  }
  addEventListener('resize', () => { clearTimeout(window.__dr); window.__dr = setTimeout(() => renderDecor(), 250); });

  // ---- مؤثرات الخلفية (Canvas) ----
  const cv = $('fxCanvas'), cx = cv.getContext('2d');
  let fxType = null, parts = [], fxRaf = null, DPR = 1;
  const fw = { until: 0, rockets: [], sparks: [] };
  const CONF = ['#ff6b8b', '#ffb020', '#6c63ff', '#22c1c3', '#2ecc8f', '#ff7ab6'];
  function sizeCv() { DPR = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(innerWidth * DPR); cv.height = Math.round(innerHeight * DPR); cx.setTransform(DPR, 0, 0, DPR, 0, 0); }
  addEventListener('resize', sizeCv); sizeCv();
  const COUNT = { snow: 70, rain: 110, petals: 34, leaves: 26, motes: 46, sparkle: 60, confetti: 46, flowers: 16, egypt: 46 };
  function newPart(type, init) {
    const W = innerWidth, H = innerHeight;
    const p = { x: Math.random() * W, y: init ? Math.random() * H : -20, rot: Math.random() * 6.28, vr: (Math.random() - .5) * .04, ph: Math.random() * 6.28, vx: 0 };
    if (type === 'snow') { p.r = 1.5 + Math.random() * 3; p.vy = .3 + Math.random() * .7; }
    else if (type === 'rain') { p.r = 10 + Math.random() * 12; p.vy = 8 + Math.random() * 5; p.vx = -1.6; }
    else if (type === 'petals') { p.r = 4 + Math.random() * 4; p.vy = .4 + Math.random() * .6; p.vx = .35; }
    else if (type === 'leaves') { p.r = 7 + Math.random() * 6; p.vy = .5 + Math.random() * .8; p.c = ['#e67e22', '#d35400', '#c0392b', '#b9770e', '#ca6f1e'][Math.random() * 5 | 0]; }
    else if (type === 'motes') { if (!init) p.y = H + 10; p.r = 1 + Math.random() * 2.4; p.vy = -(.15 + Math.random() * .35); }
    else if (type === 'sparkle') { p.r = 1.6 + Math.random() * 3.2; p.vy = .08 + Math.random() * .22; }
    else if (type === 'confetti' || type === 'egypt') { p.r = 4 + Math.random() * 4; p.vy = .6 + Math.random() * .9; p.c = type === 'egypt' ? ['#ce1126', '#ffffff', '#111111'][Math.random() * 3 | 0] : CONF[Math.random() * 6 | 0]; }
    else if (type === 'flowers') { p.r = 14 + Math.random() * 8; p.vy = .4 + Math.random() * .6; const L = FX_EMO || ['🌸', '🌼', '🦋', '🥚', '🌷']; p.e = L[Math.random() * L.length | 0]; }
    if (FX_EMO && type !== 'flowers' && Math.random() < FX_MIX) { p.e = FX_EMO[Math.random() * FX_EMO.length | 0]; p.r = 15 + Math.random() * 9; p.vy = .45 + Math.random() * .55; p.vx = 0; if (type === 'motes' || type === 'sparkle') p.y = init ? Math.random() * H : -20; }
    if (p.e === 'EGG') { p.r = 11 + Math.random() * 6; p.c = EGG_C[Math.random() * EGG_C.length | 0]; p.c2 = EGG_C[Math.random() * EGG_C.length | 0]; p.pat = Math.random() * 3 | 0; }
    return p;
  }
  const EGG_C = ['#ff8fb1', '#ffd166', '#06d6a0', '#74c0fc', '#b197fc', '#ff9f68', '#63e6be'];
  function drawEgg(p) {
    const r = p.r; cx.beginPath(); cx.ellipse(0, 0, r * .75, r, 0, 0, 6.28); cx.fillStyle = p.c; cx.fill();
    cx.save(); cx.clip(); cx.fillStyle = p.c2; cx.strokeStyle = '#ffffff'; cx.lineWidth = 2;
    if (p.pat === 0) { cx.fillRect(-r, -r * .2, r * 2, r * .4); }
    else if (p.pat === 1) { for (let k = -1; k <= 1; k++) { cx.beginPath(); for (let x = -r; x <= r; x += 3) cx.lineTo(x, k * r * .45 + Math.sin(x * .6) * 2.5); cx.stroke(); } }
    else { cx.fillStyle = '#ffffff'; [[-.3, -.4], [.3, -.1], [-.2, .35], [.35, .5], [0, -.75]].forEach(([a, b]) => { cx.beginPath(); cx.arc(a * r, b * r, r * .13, 0, 6.28); cx.fill(); }); }
    cx.restore(); cx.globalAlpha = .35; cx.fillStyle = '#fff'; cx.beginPath(); cx.ellipse(-r * .28, -r * .45, r * .14, r * .26, -.4, 0, 6.28); cx.fill();
  }
  let fxKey = '';
  function setFx(type) {
    const k = type + '|' + (FX_EMO || []).join('') + FX_MIX;
    if (k === fxKey) return;
    fxKey = k; fxType = type;
    const n = type ? Math.round(COUNT[type] * Math.min(1.4, Math.max(.5, innerWidth * innerHeight / (1400 * 900)))) : 0;
    parts = Array.from({ length: n }, () => newPart(type, true));
    loopFx();
  }
  function drawPart(p, t, dark) { try { drawPart0(p, t, dark); } catch (e) { try { cx.restore(); } catch (x) {} } }
  function drawPart0(p, t, dark) {
    cx.save(); cx.translate(p.x, p.y);
    if (p.e) { cx.rotate(Math.sin(t * .001 + p.ph) * .5); cx.globalAlpha = .9; if (p.e === 'EGG') drawEgg(p); else { cx.font = `${p.r}px serif`; cx.textAlign = 'center'; cx.fillText(p.e, 0, 0); } cx.restore(); return; }
    switch (fxType) {
      case 'snow': cx.globalAlpha = .85; cx.fillStyle = dark ? '#ffffff' : '#8fa9e8'; cx.beginPath(); cx.arc(0, 0, p.r, 0, 6.28); cx.fill(); break;
      case 'rain': cx.strokeStyle = dark ? 'rgba(160,190,255,.45)' : 'rgba(80,120,200,.35)'; cx.lineWidth = 1.2; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(p.vx * 2, p.r); cx.stroke(); break;
      case 'petals': cx.rotate(p.rot); cx.globalAlpha = .8; cx.fillStyle = '#ffb3cf'; cx.beginPath(); cx.ellipse(0, 0, p.r, p.r * .55, 0, 0, 6.28); cx.fill(); cx.fillStyle = '#ffd6e6'; cx.beginPath(); cx.ellipse(-p.r * .3, 0, p.r * .4, p.r * .25, 0, 0, 6.28); cx.fill(); break;
      case 'leaves': cx.rotate(p.rot); cx.globalAlpha = .85; cx.fillStyle = p.c; cx.beginPath(); cx.moveTo(0, -p.r); cx.quadraticCurveTo(p.r * .85, 0, 0, p.r); cx.quadraticCurveTo(-p.r * .85, 0, 0, -p.r); cx.fill();
        cx.strokeStyle = 'rgba(0,0,0,.18)'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(0, -p.r); cx.lineTo(0, p.r); cx.stroke(); break;
      case 'motes': cx.globalAlpha = .35 + .35 * Math.sin(t * .002 + p.ph); cx.fillStyle = '#ffc861'; cx.beginPath(); cx.arc(0, 0, p.r * 2.2, 0, 6.28); cx.fill(); cx.globalAlpha = .9; cx.fillStyle = '#fff3c4'; cx.beginPath(); cx.arc(0, 0, p.r * .8, 0, 6.28); cx.fill(); break;
      case 'sparkle': { const a = .35 + .65 * Math.abs(Math.sin(t * .0018 + p.ph)), r = p.r; cx.globalAlpha = a; cx.fillStyle = '#f5c04a';
        cx.beginPath(); cx.moveTo(0, -r * 2); cx.quadraticCurveTo(0, 0, r * 2, 0); cx.quadraticCurveTo(0, 0, 0, r * 2); cx.quadraticCurveTo(0, 0, -r * 2, 0); cx.quadraticCurveTo(0, 0, 0, -r * 2); cx.fill(); break; }
      case 'confetti': case 'egypt': cx.rotate(p.rot); cx.scale(1, Math.cos(p.rot * 2)); cx.globalAlpha = .85; cx.fillStyle = p.c; cx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
        if (p.c === '#ffffff') { cx.strokeStyle = 'rgba(0,0,0,.15)'; cx.strokeRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); } break;
      case 'flowers': cx.rotate(Math.sin(t * .001 + p.ph) * .5); cx.globalAlpha = .85; cx.font = `${p.r}px serif`; cx.textAlign = 'center'; cx.fillText(p.e, 0, 0); break;
    }
    cx.restore();
  }
  function launchFireworks(ms) { fw.until = Date.now() + ms; cv.classList.add('top'); loopFx(); }
  function stepFireworks() {
    const W = innerWidth, H = innerHeight;
    if (Date.now() < fw.until && Math.random() < .06) fw.rockets.push({ x: W * (.15 + Math.random() * .7), y: H, vx: (Math.random() - .5) * 1.5, vy: -(8 + Math.random() * 3.5), hue: Math.random() * 360 });
    cx.globalCompositeOperation = 'lighter';
    fw.rockets = fw.rockets.filter(r => {
      r.x += r.vx; r.y += r.vy; r.vy += .12;
      cx.fillStyle = `hsl(${r.hue},100%,70%)`; cx.beginPath(); cx.arc(r.x, r.y, 2.2, 0, 6.28); cx.fill();
      if (r.vy > -1.2) { for (let i = 0; i < 70; i++) { const a = Math.random() * 6.28, s = 1 + Math.random() * 4.5; fw.sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, a: 1, hue: r.hue + (Math.random() * 40 - 20) }); } return false; }
      return true;
    });
    fw.sparks = fw.sparks.filter(s => {
      s.x += s.vx; s.y += s.vy; s.vy += .05; s.vx *= .985; s.vy *= .985; s.a -= .011;
      cx.globalAlpha = Math.max(0, s.a); cx.fillStyle = `hsl(${s.hue},100%,65%)`; cx.beginPath(); cx.arc(s.x, s.y, 1.8, 0, 6.28); cx.fill();
      return s.a > 0;
    });
    cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
    if (Date.now() >= fw.until && !fw.rockets.length && !fw.sparks.length) cv.classList.remove('top');
  }
  function loopFx() {
    if (fxRaf) return;
    const frame = t => {
      fxRaf = null;
      const fwOn = Date.now() < fw.until || fw.rockets.length || fw.sparks.length;
      // امسح الكانفاس كله بالبكسل الحقيقي: لو الزوم أو حجم الشاشة اتغير من غير ما نعرف، متفضلش آثار التلج مرسومة
      const wipe = () => { cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; cx.clearRect(0, 0, cv.width, cv.height); cx.setTransform(DPR, 0, 0, DPR, 0, 0); };
      if (cv.width !== Math.round(innerWidth * Math.min(2, devicePixelRatio || 1)) || cv.height !== Math.round(innerHeight * Math.min(2, devicePixelRatio || 1))) sizeCv();
      if (!fxType && !fwOn) { wipe(); return; }
      if (!document.hidden) {
        wipe();
        const W = innerWidth, H = innerHeight, dark = root.dataset.theme === 'dark';
        parts.forEach((p, i) => {
          p.y += p.vy; p.x += p.vx + Math.sin(t * .001 + p.ph) * (fxType === 'rain' ? 0 : .45); p.rot += p.vr;
          if (p.y > H + 30 || p.y < -40 || p.x < -40 || p.x > W + 40) parts[i] = newPart(fxType, false);
          drawPart(p, t, dark);
        });
        if (fwOn) stepFireworks();
      }
      fxRaf = requestAnimationFrame(frame);
    };
    fxRaf = requestAnimationFrame(frame);
  }

  // ---- رمضان: مدفع الإفطار وتنبيه السحور ----
  function boom() {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const len = actx.sampleRate * .8, buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      const src = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain();
      f.type = 'lowpass'; f.frequency.value = 180; g.gain.value = .9; src.buffer = buf; src.connect(f).connect(g).connect(actx.destination); src.start();
    } catch (e) {}
  }
  function ramadanMoments() {
    const t = hToday(); if (!t || t.m !== 9 || !prayers.length) return;
    const now = Date.now(), m = prayers.find(p => p.k === 'Maghrib').time.getTime(), f = prayers.find(p => p.k === 'Fajr').time.getTime(), dk = dayKey(new Date());
    if (now >= m && now - m < 90000 && !store.get('iftar-' + dk)) {
      store.set('iftar-' + dk, '1'); if (bellOn) boom();
      const c = $('cannon'); c.hidden = false; c.classList.remove('go'); void c.offsetWidth; c.classList.add('go'); setTimeout(() => c.hidden = true, 2600);
      confetti(50); toast(`🍽️ يلا على الفطار يا ${NICK}! ذهب الظمأ وابتلّت العروق وثبت الأجر إن شاء الله`, 9000);
    }
    if (f - now > 0 && f - now <= 45 * 60000 && !store.get('suhoor-' + dk)) {
      store.set('suhoor-' + dk, '1'); chime(); toast(`🌙 السحور قرّب يا ${NICK}… فاضل ${Math.round((f - now) / 60000)} دقيقة على الفجر`, 8000);
    }
  }

  // ---- رأس السنة: عداد لنص الليل + صواريخ ----
  let nyFired = false;
  function tickOccasion() {
    const now = new Date();
    if (now.getMonth() === 11 && now.getDate() === 31 && fxOn()) {
      const mid = new Date(now.getFullYear() + 1, 0, 1), left = Math.floor((mid - now) / 1000), chip = $('occChip');
      chip.hidden = false; chip.textContent = `🎆 فاضل ${hms(left)} على ${now.getFullYear() + 1}`;
      if (now.getHours() >= 20 && Math.random() < .012) launchFireworks(2500);
      if (left <= 10 && left > 0) toast(`🎆 ${left}…`, 1100);
    }
    if (now.getMonth() === 0 && now.getDate() === 1 && now.getHours() === 0 && now.getMinutes() === 0 && !nyFired) {
      nyFired = true; store.set('fw-' + dayKey(now), '1');
      launchFireworks(60000); confetti(80); toast(`🎉 سنة سعيدة ${now.getFullYear()} يا ${NICK}! ربنا يجعلها أحلى سنة`, 10000);
      renderDecor(true);
    }
    ramadanMoments();
  }

  // ---- زرار الزينة في الإعدادات ----
  function renderFxSeg() { const on = store.get('fx') !== 'off'; $('fxSeg').querySelectorAll('button').forEach(b => b.classList.toggle('sel', (b.dataset.fx === 'on') === on)); }
  $('fxSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; store.set('fx', b.dataset.fx); settingsChanged(); renderFxSeg(); renderDecor(true); toast(b.dataset.fx === 'on' ? '✨ الزينة والمؤثرات اشتغلت' : 'تمام، قفلت المؤثرات'); });
  renderFxSeg();
  setInterval(tickOccasion, 1000);
  setInterval(() => { renderDecor(); try { renderEid(); } catch (e) {} }, 60000);

  renderDecor(true);


  renderNotes(); renderTasks(); setPlaceholder(); try { renderCoptic(); } catch (e) {}
  setInterval(checkReminders, 1000);
  setInterval(renderNotes, 60000);
  if (!store.get('nick')) setTimeout(() => openSettings(true), 700);

  /* ========= ملخص الصبح ========= */
  function openMorning(force) {
    const now = new Date(), h = now.getHours();
    $('mnGreet').textContent = greetFor(h, NICK);
    $('mnDate').textContent = now.toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }) + (hNum ? ' • ' + hFmt(now) : '');
    // الطقس
    let wx = '<small>بيحمّل…</small>';
    if (fcDays[0] && wxData) {
      const x = fcDays[0], w = wmo(x.code), a = assess(x);
      wx = `<div class="mn-big">${w.icon} ${Math.round(x.max)}°<small> / ${Math.round(x.min)}°</small></div><small>${w.text} • ${a.verdict}</small>${x.rainP >= 40 ? `<small class="mn-warn">☔ احتمال مطر ${x.rainP}% خد شمسية</small>` : ''}`;
    }
    $('mnWx').innerHTML = wx;
    // الصلاة
    let pr = '<small>بيحمّل…</small>';
    if (prayers.length) {
      const nx = prayers.filter(p => p.k !== 'Sunrise').find(p => p.time > now);
      pr = (nx ? `<div class="mn-big">${nx.icon} ${nx.name}<small> ${fmt12(nx.time)}</small></div>` : '') + `<small>${prayers.filter(p => ['Dhuhr', 'Asr', 'Maghrib', 'Isha'].includes(p.k)).map(p => `${p.name} ${fmt12(p.time)}`).join(' • ')}</small>`;
    }
    $('mnPr').innerHTML = pr;
    // المهام
    const g = taskGroups(tasks.filter(t => !t.done)), today = g.late.concat(g.today);
    $('mnTk').innerHTML = today.length ? `<div class="mn-big">${today.length}<small> ${today.length === 1 ? 'تذكير' : today.length === 2 ? 'تذكيرين' : 'تذكيرات'} النهارده</small></div>` + today.slice(0, 4).map(t => `<small>• ${esc(t.title)}${t.when ? ' — ' + fmt12(new Date(nextTime(t) === Infinity ? t.when : nextTime(t))) : ''}</small>`).join('')
      : '<div class="mn-big">🎉<small> مفيش تذكيرات النهارده</small></div><small>يوم رايق… استمتع</small>';
    // المناسبات
    const occ = [];
    const R = ramadanInfo && ramadanInfo(); if (R) occ.push(R.inRam ? `🌙 النهارده ${R.day} رمضان` : `🌙 فاضل ${daysAr(R.days)} على رمضان`);
    const hol = getHolidays().filter(x => !x.past)[0]; if (hol) occ.push(`${hol.days <= 0 ? '🏖️ النهارده إجازة' : '🏖️ ' + hol.n + ' بعد ' + daysAr(hol.days)}`.replace(/<svg.*<\/svg>/, ''));
    const b = bdayInfo(); if (b && b.days <= 30) occ.push(b.isToday ? '🎂 النهارده عيد ميلادك!' : `🎂 عيد ميلادك بعد ${daysAr(b.days)}`);
    famEvents().filter(e => e.days <= Math.max(FAM.lead, 3)).forEach(e => occ.unshift(`${e.ico} ${e.days === 0 ? e.wish : e.title + ' ' + famWhen(e.days)}`));
    if (now.getDay() === 5) occ.push('📖 النهارده الجمعة: سورة الكهف');
    try { $('mnDua').innerHTML = `<small>🤲 دعاء النهارده</small><b>${duaToday()}</b>`; } catch (e) {}
    $('mnOcc').innerHTML = occ.map(x => `<small>${x}</small>`).join('') || '<small>مفيش مناسبات قريبة</small>';
    $('mornModal').hidden = false;
    store.set('morning-' + dayKey(now), '1');
  }
  $('mnGo').addEventListener('click', () => { $('mornModal').hidden = true; confetti(20); });
  $('mnX').addEventListener('click', () => { $('mornModal').hidden = true; });
  // بيظهر أول مرة تفتح الصفحة بعد الفجر كل يوم
  function maybeMorning() {
    const now = new Date(); if (now.getHours() < 4 || now.getHours() >= 13 || store.get('morning-' + dayKey(now)) || !store.get('nick') || !$('setModal').hidden) return;
    let tries = 0; const iv = setInterval(() => { if ((wxData && prayers.length) || ++tries > 10) { clearInterval(iv); openMorning(); } }, 800);
  }


  /* ========= النافذة العائمة (فوق أي برنامج) ========= */
  // لوحة صغيرة بتفضل فوق الـ PDF أو أي برنامج: أذكار، الصلاة، الطقس، تنبيهات، ونوت/مهمة مثبتة. وطول ما هي ظاهرة الشاشة مش بتقفل.
  const hasDocPip = 'documentPictureInPicture' in window;
  const hasVidPip = !!document.pictureInPictureEnabled;
  let pipWin = null, pipLock = null, pipVid = null, pipTimer = 0, pipSig = {}, pipZ = 0, pipZAt = 0, pipLastPr = '', pipAlerts = [];
  const PIP_ITEMS = [['alert', '🔔 التنبيهات (تذكيرات، أذان، مناسبات)'], ['prayer', '🕌 الصلاة الجاية'], ['plist', '🗓️ مواعيد صلوات اليوم'], ['pin', '📌 النوت أو التذكير المثبت'], ['wx', '🌤️ الطقس'], ['zikr', '📿 الأذكار'], ['deco', '✨ زينة المناسبات'], ['ims', '🌙 إمساكية اليوم في رمضان'], ['pray', '🕌 كارت وقت الصلاة (صليت ✓)'], ['qa', '💡 نوت سريعة (افتكرت حاجة؟)'], ['eye', '👀 راحة العين كل 20 دقيقة'], ['cor', '🙈 اقفلها لوحدها لما أرجع للصفحة']];
  const PIP_DEF = { mz: 10, mt: 15, ims: 1, theme: 'auto', cor: 0, alert: 1, prayer: 1, plist: 1, pin: 1, wx: 1, zikr: 1, deco: 1, pray: 1, qa: 1, eye: 1, msg: 1, mi: 10, z: 25, open: 'full' };
  const pipCfg = () => { try { return { ...PIP_DEF, ...JSON.parse(store.get('pipCfg') || '{}') }; } catch (e) { return { ...PIP_DEF }; } };
  function setPipCfg(k, v) { const c = pipCfg(); c[k] = v; store.set('pipCfg', JSON.stringify(c)); settingsChanged(); pipSig = {}; try { pipRender(); } catch (e) {} renderPipCfg(); }
  function renderPipCfg() {
    const c = pipCfg();
    $('pipCfgList').innerHTML = PIP_ITEMS.map(([k, l]) => `<label class="sw-row"><span>${l}</span><input type="checkbox" data-pc="${k}" ${c[k] ? 'checked' : ''}><i></i></label>`).join('');
    $('pipZSeg').querySelectorAll('button').forEach(b => b.classList.toggle('sel', +b.dataset.v === +c.z));
    $('pipOpenSeg').querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.v === c.open));
    $('pipMSeg').querySelectorAll('button').forEach(b => b.classList.toggle('sel', +b.dataset.v === +c.mz));
    $('pipTSeg').querySelectorAll('button').forEach(b => b.classList.toggle('sel', +b.dataset.v === +c.mt));
    $('pipSec').hidden = !(hasDocPip);
  }
  $('pipCfgList').addEventListener('change', e => { const k = e.target.dataset.pc; if (k) setPipCfg(k, e.target.checked ? 1 : 0); });
  $('pipZSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setPipCfg('z', +b.dataset.v); });
  $('pipMSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setPipCfg('mz', +b.dataset.v); });
  $('pipTSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setPipCfg('mt', +b.dataset.v); });
  $('pipOpenSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setPipCfg('open', b.dataset.v); });
  let pipBubble = false;
  // الفقاعة = شريط صغير (أصغر حاجة Chrome بيسمح بيها)
  const PIP_FULL_DEF = [330, 600], PIP_BUB_DEF = [240, 52];
  // بنفتكر آخر مقاس إنت عملته بإيدك للفقاعة وللنافذة الكاملة
  const pipSize = (k, def) => { try { const v = JSON.parse(store.get(k) || 'null'); return Array.isArray(v) && v[0] > 50 ? v : def; } catch (e) { return def; } };
  const PIP_BUB_GET = () => pipSize('pipBubSize', PIP_BUB_DEF), PIP_FULL_GET = () => pipSize('pipFullSize', PIP_FULL_DEF);
  // resizeTo بياخد مقاس النافذة كلها (بشريط العنوان)، فبنزوّد فرق شريط العنوان
  const pipResize = (w, h) => { try { const dw = pipWin.outerWidth - pipWin.innerWidth || 0, dh = pipWin.outerHeight - pipWin.innerHeight || 0; pipWin.resizeTo(w + dw, h + dh); } catch (e) {} };
  // الرقم اللي على الفقاعة: صلاة قربت، مهمة قربت أو فاتت، تنبيه جديد، مناسبة النهارده
  const pipSeenKey = () => 'pipSeen-' + dayKey(new Date());
  const pipSeen = () => { try { return JSON.parse(store.get(pipSeenKey()) || '[]'); } catch (e) { return []; } };
  function pipBadgeAll() {
    const now = new Date(), dk = dayKey(now), items = [];
    try { const cp = currentPrayer(now); if (cp) items.push({ k: `cp-${cp.k}-${cp.stage}${cp.round}-${dk}`, t: cp.stage === 'adhan' ? `🕌 ${cp.name} بيأذّن… قوم صلّي` : cp.stage === 'urgent' ? `⏳ فاضل ${cp.leftMin} د… لسه ${cp.name}` : `🕌 صليت ${cp.name}؟` }); } catch (e) {}
    try { const P = prayers.length && nextPrayerInfo(now); if (P) { const m = Math.round((P.next.time - now) / 60000); if (m <= 15 && m >= 0) { let inR = false; try { inR = ramadanInfo().inRam; } catch (e) {} items.push({ k: 'pn-' + P.next.k + dk, t: inR && P.next.k === 'Maghrib' ? `🍽️ الفطار بعد ${m} د` : `${P.next.icon} ${P.next.name} بعد ${m} د` }); } } } catch (e) {}
    if (pipFocus) return items.filter(x => x.k.startsWith('cp-'));
    try { tasks.filter(t => !t.done).forEach(t => { const w = nextTime(t); if (alerts.includes(t.id) || isLate(t)) items.push({ k: 't-' + t.id + '-' + t.when, t: '🔔 ' + t.title }); else if (w !== Infinity && w - now <= 30 * 60000 && w > +now) items.push({ k: 't-' + t.id + '-' + w, t: `⏰ ${t.title} بعد ${Math.round((w - now) / 60000)} د` }); }); } catch (e) {}
    pipAlerts.filter(a => !['rem', 'adhan', 'saved'].includes(a.cat)).forEach(a => items.push({ k: 'a-' + a.title + a.at, t: a.title }));
    try { famEvents().filter(e => e.days === 0).forEach(e => items.push({ k: 'f-' + e.id + dk, t: `${e.ico} ${e.title}` })); } catch (e) {}
    return items;
  }
  // اللي لسه مقريتهوش بس
  function pipBadge() { const seen = pipSeen(); return pipBadgeAll().filter(x => !seen.includes(x.k)).map(x => x.t); }
  function pipMarkSeen() { const s = new Set(pipSeen()); pipBadgeAll().forEach(x => s.add(x.k)); store.set(pipSeenKey(), JSON.stringify([...s].slice(-200))); pipSig = {}; }

  // الفقاعة من غير تنبيهات: اسم الصلاة الجاية صغير، وتحته فاضل قد إيه
  function pipNextHtml(now) {
    let P = null; try { P = prayers.length && nextPrayerInfo(now); } catch (e) {}
    const live = `<i class="lv${active ? '' : ' off'}" title="${active ? 'الشاشة صاحية' : 'منع القفل واقف'}"></i>`;
    if (!P) return `<small>${live}${active ? 'صاحية' : 'واقفة'}</small><b>Keep Awake</b>`;
    const left = Math.max(0, Math.floor((P.next.time - now) / 1000)), h = Math.floor(left / 3600), m = Math.floor(left / 60) % 60, sec = left % 60;
    const span = Math.max(1, P.next.time - P.prev.time), pr = Math.min(100, Math.max(0, (now - P.prev.time) / span * 100));
    const hot = left <= 600 ? ' hot' : '';
    return `<small>${live}${P.next.icon} ${P.next.name}<em class="at">${fmt12(P.next.time)}</em></small><b class="cdn${hot}">${h ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`}</b><span class="pbar"><i style="width:${pr.toFixed(1)}%"></i></span>`;
  }
  function pipSetBubble(on, byUser) {
    pipBubble = on; pipSig = {};
    if (byUser && pipWin) { pipResizing = Date.now(); const [w, h] = on ? PIP_BUB_GET() : PIP_FULL_GET(); pipResize(w, h); }
    pipRender();
  }
  const pipPinGet = () => { try { return JSON.parse(store.get('pipPin') || 'null'); } catch (e) { return null; } };
  function pipPinSet(v) {
    store.set('pipPin', v ? JSON.stringify(v) : ''); pipSig.pin = null;
    try { pipRender(); } catch (e) {}
  }
  const PIP_CSS = `
    *{box-sizing:border-box;margin:0;padding:0}
    html,body{height:100%}
    body{--a1:#7c74ff;--a2:#2ec5c7;--tx:#eef0ff;--mu:rgba(238,240,255,.6);--card:rgba(255,255,255,.06);--line:rgba(255,255,255,.08);
      font-family:'Cairo',system-ui,sans-serif;direction:rtl;color:var(--tx);background:radial-gradient(130% 90% at 85% -10%,#2d2766,#121329 55%,#0c0d1d);
      display:flex;flex-direction:column;gap:7px;padding:10px 10px 8px;overflow:hidden;user-select:none;font-size:12px;position:relative}
    body.light{--tx:#1e1c3c;--mu:rgba(30,28,60,.55);--card:rgba(108,99,255,.07);--line:rgba(30,28,60,.08);background:radial-gradient(130% 90% at 85% -10%,#e8e5ff,#fbfbff 60%)}
    .top{display:flex;align-items:center;justify-content:space-between;gap:8px;position:relative;z-index:2}
    .clk{display:flex;align-items:baseline;gap:6px}
    .clk b{font-size:15px;font-weight:800;direction:ltr;font-variant-numeric:tabular-nums}
    .clk small{color:var(--mu);font-size:10.5px}
    .live{display:flex;align-items:center;gap:5px;font-size:10.5px;color:var(--mu);font-weight:700}
    .live i{width:7px;height:7px;border-radius:50%;background:#3ddc97;box-shadow:0 0 0 0 rgba(61,220,151,.6);animation:lp 2s infinite}
    .live.off i{background:#ff6b6b;animation:none}
    @keyframes lp{70%{box-shadow:0 0 0 7px rgba(61,220,151,0)}100%{box-shadow:0 0 0 0 rgba(61,220,151,0)}}
    .card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:8px 10px;position:relative;z-index:2}
    /* الزينة */
    .deco{position:absolute;inset:0;pointer-events:none;z-index:1;overflow:hidden}
    .hang{position:absolute;top:-2px;left:0;right:0;display:flex;justify-content:space-around}
    .hang span{display:flex;flex-direction:column;align-items:center;transform-origin:top center;animation:sw 3.2s ease-in-out infinite}
    .hang span:nth-child(2n){animation-delay:-1.4s}.hang span:nth-child(3n){animation-delay:-.7s}
    .hang span::before{content:"";width:1px;height:10px;background:linear-gradient(var(--mu),transparent 140%);opacity:.6}
    .hang em{font-style:normal;font-size:13px;filter:drop-shadow(0 2px 4px rgba(0,0,0,.25))}
    @keyframes sw{50%{transform:rotate(7deg)}}
    .fall{position:absolute;top:-20px;font-size:12px;opacity:.55;animation:fall linear infinite}
    @keyframes fall{to{transform:translateY(110vh) rotate(200deg)}}
    body.has-deco .top{margin-top:22px}
    .sign{font-size:10.5px;font-weight:800;text-align:center;color:var(--a1);margin-top:-3px;transition:opacity .35s}
    .sign.sw{opacity:0}
    /* التنبيه */
    .alert{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:14px;color:#fff;background:linear-gradient(135deg,var(--a1),#ff7ab6);box-shadow:0 8px 22px rgba(124,116,255,.35);animation:in .45s cubic-bezier(.3,1.5,.5,1);position:relative;z-index:3}
    .alert.adhan{background:linear-gradient(135deg,#1fa67a,#2ec5c7)}
    .alert.fam{background:linear-gradient(135deg,#ff7ab6,#ff9f43)}
    .alert b{display:block;font-size:12.5px;line-height:1.4}.alert small{font-size:10.5px;opacity:.9;line-height:1.4;display:block}
    .alert .ai{font-size:20px;animation:ring 1.2s ease 2}
    .alert .aa{margin-inline-start:auto;display:flex;gap:5px;flex-shrink:0}
    .alert .aa button{border:0;font:inherit;font-size:11px;font-weight:800;padding:4px 9px;border-radius:999px;cursor:pointer;background:rgba(255,255,255,.25);color:#fff}
    .alert .aa button:first-child{background:#fff;color:#1fa67a}
    .bub.call .orb{animation:callP 1.6s ease-in-out infinite}
    @keyframes callP{0%,100%{box-shadow:0 0 0 0 rgba(255,159,67,.55)}50%{box-shadow:0 0 0 7px rgba(255,159,67,0)}}
    .alert .ax{margin-inline-start:auto;border:0;background:rgba(255,255,255,.22);color:#fff;width:22px;height:22px;border-radius:50%;cursor:pointer;font-size:13px;flex-shrink:0}
    @keyframes in{from{opacity:0;transform:translateY(-10px) scale(.96)}}
    @keyframes ring{20%{transform:rotate(18deg)}40%{transform:rotate(-14deg)}60%{transform:rotate(8deg)}80%{transform:rotate(-4deg)}}
    /* الصلاة */
    .np{display:flex;align-items:center;justify-content:space-between;gap:8px}
    .np .nm{font-size:13.5px;font-weight:800}.np .at{font-size:10.5px;color:var(--mu)}
    .np .cd{font-size:20px;font-weight:800;direction:ltr;font-variant-numeric:tabular-nums;background:linear-gradient(135deg,var(--a1),var(--a2));-webkit-background-clip:text;background-clip:text;color:transparent}
    .np.soon .cd{background:linear-gradient(135deg,#ff9f43,#ff6b6b);-webkit-background-clip:text;background-clip:text;animation:bl 1s ease-in-out infinite}
    @keyframes bl{50%{opacity:.55}}
    .bar{height:4px;border-radius:9px;background:var(--line);margin-top:6px;overflow:hidden}.bar i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,var(--a1),var(--a2));transition:width 1s linear}
    .pl{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin-top:7px}
    .pl div{text-align:center;padding:4px 0;border-radius:9px;background:var(--line);line-height:1.35}
    .pl div b{display:block;font-size:10.5px;font-weight:700}.pl div small{font-size:10px;color:var(--mu);direction:ltr;display:block}
    .pl .done{opacity:.4}.pl .next{background:linear-gradient(135deg,var(--a1),var(--a2));color:#fff}.pl .next small{color:rgba(255,255,255,.9)}
    /* الطقس */
    .wx{display:flex;align-items:center;gap:8px}
    .wx .wi{font-size:22px}.wx .wt{font-size:17px;font-weight:800}.wx .wd{font-size:11px;color:var(--mu);line-height:1.35}
    .wx .wr{margin-inline-start:auto;text-align:left;font-size:10.5px;color:var(--mu);line-height:1.5}
    /* الذكر */
    .zk{min-height:52px;display:flex;flex-direction:column;justify-content:center}
    .zk .zt{font-size:13px;font-weight:700;line-height:1.75;transition:opacity .4s,transform .4s}
    .zk .zf{font-size:10px;color:var(--mu);margin-top:2px;transition:opacity .4s}
    .zk.out .zt,.zk.out .zf{opacity:0;transform:translateY(5px)}
    .zk .zh{position:absolute;top:6px;left:8px;font-size:10px;color:var(--mu)}
    /* المثبتة */
    .pin{border-color:color-mix(in srgb,var(--a1) 45%,transparent);background:color-mix(in srgb,var(--a1) 10%,var(--card))}
    .pin .ph{display:flex;align-items:center;gap:6px;font-size:10.5px;color:var(--mu);font-weight:700;margin-bottom:3px}
    .pin .ph button{margin-inline-start:auto;border:0;background:transparent;color:var(--mu);cursor:pointer;font-size:13px}
    .pin .pt{font-size:13px;font-weight:800;line-height:1.5;display:flex;gap:7px;align-items:flex-start}
    .pin .pb{font-size:11.5px;line-height:1.65;color:var(--tx);opacity:.85;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden;white-space:pre-line;margin-top:2px}
    .pin .ck{width:18px;height:18px;flex-shrink:0;margin-top:2px;border-radius:50%;border:2px solid var(--a1);background:transparent;cursor:pointer;color:#fff;font-size:10px}
    .pin .ck:hover{background:color-mix(in srgb,var(--a1) 30%,transparent)}
    .pin .pw{font-size:10.5px;color:var(--a1);font-weight:700;margin-top:2px}
    .foot{display:flex;gap:6px;justify-content:center;margin-top:auto;position:relative;z-index:2}
    .foot button{border:0;font:inherit;font-size:11px;font-weight:700;padding:4px 11px;border-radius:999px;cursor:pointer;background:var(--line);color:var(--tx)}
    .foot button.stop{background:linear-gradient(135deg,#ff7a8a,#ff9f43);color:#fff}
    [hidden]{display:none!important}
    .ims-c{background:linear-gradient(160deg,rgba(255,196,77,.16),var(--card) 55%);border-color:rgba(255,196,77,.35)}
    .ih{display:flex;justify-content:space-between;align-items:baseline}.ih b{font-size:13px}.ih small{font-size:10px;color:var(--mu)}
    .ir{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:7px 0}
    .ir div{text-align:center;background:var(--line);border-radius:9px;padding:3px 0;line-height:1.35}.ir small{display:block;font-size:9.5px;color:var(--mu)}.ir b{font-size:11.5px}
    .ir .if{background:linear-gradient(135deg,#ff9f43,#ffb020);color:#fff}.ir .if small{color:rgba(255,255,255,.9)}
    .ie{margin-top:6px;font-size:11px;font-weight:800;text-align:center;padding:5px;border-radius:9px;background:linear-gradient(135deg,rgba(255,159,67,.25),rgba(255,122,182,.2))}
    .ic{display:flex;justify-content:space-between;align-items:center;font-size:11.5px;font-weight:700}.ic b{font-size:17px;direction:ltr;font-variant-numeric:tabular-nums;color:#ffb020}
    .zk{cursor:pointer;transition:transform .15s}.zk.tap{animation:zt .25s}.zk.done{box-shadow:0 0 0 2px #3ddc97,0 0 24px rgba(61,220,151,.4)}
    @keyframes zt{50%{transform:scale(.97)}}
    .zc{direction:ltr;unicode-bidi:isolate;position:absolute;bottom:6px;left:8px;font-size:10px;font-weight:800;color:var(--a1)}
    .qa input{width:100%;border:1px dashed var(--line);border-radius:12px;background:var(--card);color:var(--tx);font:inherit;font-size:11.5px;padding:7px 10px;outline:none;position:relative;z-index:2}
    .qa input:focus{border-style:solid;border-color:var(--a1)}
    .qa{position:relative;z-index:2}
    .tb{display:flex;gap:4px;justify-content:space-between;margin-top:auto;position:relative;z-index:2;padding-top:4px;border-top:1px solid var(--line)}
    .tb button{flex:1;border:0;font:inherit;cursor:pointer;background:transparent;color:var(--tx);border-radius:10px;padding:4px 0;display:flex;flex-direction:column;align-items:center;gap:1px;transition:background .2s}
    .tb button:hover{background:var(--line)}
    .tb i{font-style:normal;font-size:15px;line-height:1.2}.tb span{font-size:9.5px;font-weight:700;color:var(--mu)}
    .tb button.on{background:linear-gradient(135deg,var(--a1),var(--a2))}.tb button.on span{color:#fff}
    .tb .stop span{color:#ff7a8a}
    .pq{display:flex;align-items:center;gap:6px;width:100%;min-width:0}
    .pqt{flex:1;min-width:0;font-size:11px;font-weight:800;color:var(--tx);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .pq.urgent .pqt{background:linear-gradient(135deg,#ff9f43,#ff5e7e);-webkit-background-clip:text;background-clip:text;color:transparent;animation:hotp 1.4s ease-in-out infinite}
    .pq.fb .pqt{color:#1fa67a}
    .pqt .mq{display:inline-block;white-space:nowrap}.pqt.mqing{text-overflow:clip}
    .pq.pre .pqt{color:#1fa67a}
    .ov-f{margin:8px 0;padding:9px 12px;border-radius:14px;background:rgba(31,166,122,.12);border-inline-start:3px solid #1fa67a;font-size:13px;font-weight:700;line-height:1.7;text-align:start}
    .ov-f small{display:block;font-size:10.5px;opacity:.6;font-weight:600;margin-top:2px}
    .pq.eye .pqt b{display:inline!important;font-size:inherit!important;font-variant-numeric:tabular-nums;color:#2ec5c7}
    .pqb{display:flex;gap:3px;flex-shrink:0;padding:2px}
    .pqb button{width:22px;height:22px;border:0;border-radius:50%;font:inherit;font-size:11.5px;font-weight:900;cursor:pointer;display:grid;place-items:center;padding:0;transition:transform .15s}
    .pqb button:hover{transform:scale(1.12)}
    .pqo{background:linear-gradient(135deg,#1fa67a,#2ec5c7);color:#fff}
    .pqn{background:rgba(255,94,126,.16);color:#ff5e7e}
    .pqy{background:var(--line);color:var(--tx)}
    .pq.adhan .pqo,.pq.urgent .pqo{animation:pqP 1.8s ease-in-out infinite}@keyframes pqP{50%{transform:scale(1.1)}}
    body.strip .bt:has(.pq){flex-direction:row;align-items:center}
    .seen{border:0;font:inherit;font-size:10.5px;font-weight:800;padding:3px 10px;border-radius:999px;cursor:pointer;background:var(--line);color:var(--tx)}
    .seen:hover{background:linear-gradient(135deg,var(--a1),var(--a2));color:#fff}
    .bth{position:absolute;bottom:6px;left:6px;border:0;width:26px;height:26px;border-radius:50%;background:var(--line);cursor:pointer;font-size:13px}
    .ptour{position:absolute;inset:0;z-index:9;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(10,10,25,.6);backdrop-filter:blur(6px)}
    body.light .ptour{background:rgba(240,240,255,.7)}
    .pt-c{text-align:center;background:var(--card);border:1px solid var(--line);border-radius:20px;padding:18px 14px;width:100%;animation:in .4s ease}
    body:not(.light) .pt-c{background:#1d1c3b}
    .pt-c .pi{font-size:38px}.pt-c h3{font-size:15px;margin:6px 0}.pt-c p{font-size:11.5px;line-height:1.8;color:var(--mu)}
    .pt-d{display:flex;gap:5px;justify-content:center;margin:10px 0}.pt-d i{width:6px;height:6px;border-radius:9px;background:var(--line);transition:all .3s}.pt-d i.on{width:18px;background:var(--a1)}
    .pt-c button{border:0;font:inherit;font-size:12px;font-weight:700;padding:7px 16px;border-radius:999px;cursor:pointer;background:linear-gradient(135deg,var(--a1),var(--a2));color:#fff}
    .pt-c button.sk{background:transparent;color:var(--mu)}
    .foct{font-size:11px;font-weight:800;text-align:center;color:var(--a1);position:relative;z-index:2}
    body.focus #pPr,body.focus #pW,body.focus #pZ,body.focus .sign,body.focus .deco,body.focus #pA,body.focus .cloud{display:none!important}
    .ov{position:absolute;inset:0;z-index:8;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(10,10,25,.55);backdrop-filter:blur(6px);animation:in .4s ease}
    body.light .ov{background:rgba(240,240,255,.6)}
    .ov-c{width:100%;text-align:center;border-radius:20px;padding:18px 14px;background:var(--card);border:1px solid var(--line);box-shadow:0 18px 40px rgba(0,0,0,.3)}
    .ov-c.pray{background:linear-gradient(170deg,rgba(31,166,122,.25),var(--card) 60%)}
    .ov-c.urg{background:linear-gradient(170deg,rgba(255,159,67,.3),rgba(31,166,122,.18) 45%,var(--card) 80%);border-color:rgba(255,159,67,.55);animation:urgP 2.4s ease-in-out infinite}
    @keyframes urgP{50%{box-shadow:0 0 0 6px rgba(255,159,67,.18),0 18px 40px rgba(0,0,0,.3)}}
    .ov-c.urg h3{font-size:17px}.ov-c.urg p{color:var(--tx);font-weight:600}
    .ov-t{display:inline-block;font-size:12px;font-weight:800;padding:4px 12px;border-radius:999px;background:linear-gradient(135deg,#ff9f43,#ff5e7e);color:#fff}
    .ov-c.eye{background:linear-gradient(170deg,rgba(46,197,199,.22),var(--card) 60%)}
    .ov-i{font-size:40px;animation:fl 3s ease-in-out infinite}@keyframes fl{50%{transform:translateY(-5px)}}
    .ov-c h3{font-size:16px;margin:6px 0}.ov-c p{font-size:11.5px;line-height:1.8;color:var(--mu)}.ov-z{font-weight:600;color:var(--tx)!important}
    .ov-n{font-size:44px;font-weight:800;margin:6px 0;background:linear-gradient(135deg,var(--a1),var(--a2));-webkit-background-clip:text;background-clip:text;color:transparent}
    .ov-a{display:flex;gap:6px;justify-content:center;margin:12px 0 6px}
    .ov-a button{border:0;font:inherit;font-size:12px;font-weight:700;padding:7px 14px;border-radius:999px;cursor:pointer;background:var(--line);color:var(--tx)}
    .ov-a button.ok{background:linear-gradient(135deg,#1fa67a,#2ec5c7);color:#fff}
    .ov-c small{font-size:10.5px;color:var(--mu)}
    .cloud,.bcl{position:relative;z-index:7;display:flex;gap:7px;align-items:center;padding:9px 12px;border-radius:18px 18px 18px 4px;background:#fff;color:#1e1c3c;box-shadow:0 10px 26px rgba(0,0,0,.25);animation:cl .55s cubic-bezier(.3,1.6,.5,1)}
    .cloud b,.bcl b{font-size:12px;line-height:1.6;font-weight:700}
    .cloud em{font-style:normal;position:absolute;top:-8px;right:12px;font-size:9.5px;font-weight:800;padding:1px 8px;border-radius:999px}
    .cloud.z,.bcl.z{background:linear-gradient(135deg,#0d4f3a,#167a55);color:#ffe9a8;box-shadow:0 10px 26px rgba(13,79,58,.45),inset 0 0 0 1px rgba(255,233,168,.25)}
    .cloud.z b,.bcl.z b{font-family:'Amiri','Cairo',serif;font-size:14px;letter-spacing:.2px}
    .cloud.z::after{border-top-color:#167a55}.bcl.z::after{border-top-color:#167a55}
    .cloud.z em{background:#ffe9a8;color:#0d4f3a}
    .cloud.t,.bcl.t{background:#fff;color:#1e2a5a;box-shadow:0 10px 26px rgba(0,0,0,.25),inset 3px 0 0 #4d8dff}
    .cloud.t em{background:#4d8dff;color:#fff}
    .cloud.t span,.bcl.t span{animation:tipBob 1.6s ease-in-out infinite}
    @keyframes tipBob{50%{transform:translateY(-3px) rotate(-6deg)}}.cloud span,.bcl span{font-size:18px}
    .cloud::after{content:"";position:absolute;bottom:-7px;left:14px;border:7px solid transparent;border-top-color:#fff;border-bottom:0}
    .bcl{position:absolute;top:6px;left:6px;right:6px;border-radius:16px 16px 16px 4px;padding:7px 9px}.bcl b{font-size:11px}
    .bcl::after{content:"";position:absolute;bottom:-7px;left:50%;border:7px solid transparent;border-top-color:#fff;border-bottom:0}
    body.bubble .bub:has(~.bcl:not([hidden])){justify-content:flex-end;padding-bottom:6px}
    @keyframes cl{from{opacity:0;transform:translateY(8px) scale(.85)}}
    .min{border:0;background:var(--line);color:var(--tx);width:22px;height:22px;border-radius:50%;cursor:pointer;font-size:14px;line-height:1;margin-inline-start:6px}
    .bub{display:none;position:absolute;inset:0;z-index:5;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:8px}
    body.bubble>*:not(.bub):not(.deco):not(.bcl){display:none!important}
    body.bubble .bub{display:flex}
    body.strip .bub{flex-direction:row;justify-content:flex-start;gap:10px;padding:6px 10px}
    body.strip .orb{width:min(46px,80vh);flex-shrink:0}
    body.strip .bd{min-width:18px;height:18px;font-size:10px;top:-4px;right:-4px;border-width:1.5px}
    body.strip .bt{text-align:right;flex:1;min-width:0;white-space:nowrap;text-overflow:ellipsis}
    body.strip .bt b{overflow:hidden;text-overflow:ellipsis}
    body.strip .bth{position:static;flex-shrink:0}
    body.strip .seen{padding:3px 8px;flex-shrink:0} body.strip .seen .sl{display:none}
    body.strip .bt{display:flex;align-items:center;gap:6px;overflow:hidden;cursor:default}
    .tkw{flex:1;min-width:0;overflow:hidden;display:block;mask-image:linear-gradient(90deg,transparent,#000 10px,#000 calc(100% - 10px),transparent)}
    .tk{display:inline-block;white-space:nowrap;font-weight:800;color:var(--tx);font-size:12px;animation:tkIn .45s cubic-bezier(.3,1.4,.5,1)}
    .bt:hover .tk.run{animation-play-state:paused}
    @keyframes tkIn{from{opacity:0;transform:translateY(10px)}}
    .bt small{display:flex;align-items:center;gap:5px;font-size:10.5px;color:var(--mu);font-weight:700}
    .bt .cdn{font-size:15px;direction:ltr;font-variant-numeric:tabular-nums;background:linear-gradient(135deg,var(--a1),var(--a2));-webkit-background-clip:text;background-clip:text;color:transparent}
    .bt .at{font-style:normal;font-weight:600;opacity:.75;margin-inline-start:2px;direction:rtl}.bt .at::before{content:'•';margin-inline-end:4px;opacity:.6}
    .bt .cdn.hot{background:linear-gradient(135deg,#ff9f43,#ff5e7e);-webkit-background-clip:text;background-clip:text;animation:hotp 1.4s ease-in-out infinite}
    @keyframes hotp{50%{opacity:.6}}
    .bt .pbar{display:block;width:100%;min-width:60px;height:3px;border-radius:3px;background:rgba(127,127,127,.22);overflow:hidden;margin-top:2px}
    .bt .pbar i{display:block;height:100%;border-radius:3px;background:linear-gradient(90deg,var(--a1),var(--a2));transition:width 1s linear}
    .lv{width:7px;height:7px;border-radius:50%;background:#3ddc97;box-shadow:0 0 0 0 rgba(61,220,151,.6);animation:lp 2s infinite;flex-shrink:0}.lv.off{background:#ff6b6b;animation:none}
    body.strip .bt{flex-direction:column;align-items:flex-start;gap:0}
    body.strip .bt:has(.tkw){flex-direction:row;align-items:center;gap:6px}
    .tkn{font-style:normal;font-size:9.5px;font-weight:800;color:var(--mu);flex-shrink:0}
    body.strip .bcl{top:4px;bottom:4px;left:auto;right:64px;max-width:calc(100% - 110px)}
    body.strip .bcl::after{display:none}
    .mq{flex:1;min-width:0;overflow:hidden;display:block}
    body.strip .bcl{left:62px;right:40px;max-width:none}
    body.strip .bcl .mq b{display:inline-block;white-space:nowrap}
    .mq b.run{animation:mq linear infinite alternate}
    @keyframes mq{0%,15%{transform:translateX(0)}85%,100%{transform:translateX(var(--mq))}}
    .orb{position:relative;width:min(84px,60vw,60vh);aspect-ratio:1;border-radius:50%;border:0;cursor:pointer;display:grid;place-items:center;color:#fff;
      background:radial-gradient(circle at 30% 25%,#9d97ff,#6c63ff 45%,#2ec5c7);box-shadow:0 10px 30px rgba(108,99,255,.45),inset 0 -6px 14px rgba(0,0,0,.18);transition:transform .25s}
    .orb:hover{transform:scale(1.06)}.orb:active{transform:scale(.95)}
    .orb svg{width:46%;height:46%}.orb .lid{animation:blink 5s infinite;transform-origin:center}
    @keyframes blink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}
    .orb.off{background:radial-gradient(circle at 30% 25%,#9aa,#667 60%)}
    .orb.has{animation:ob 2s infinite}
    @keyframes ob{0%{box-shadow:0 10px 30px rgba(108,99,255,.45),0 0 0 0 rgba(255,107,107,.55)}70%{box-shadow:0 10px 30px rgba(108,99,255,.45),0 0 0 14px rgba(255,107,107,0)}100%{box-shadow:0 10px 30px rgba(108,99,255,.45),0 0 0 0 rgba(255,107,107,0)}}
    .oe{position:absolute;bottom:-4px;left:-4px;font-size:15px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.3));animation:sw 3s ease-in-out infinite;transform-origin:top center}
    body.strip .oe{font-size:11px;bottom:-3px;left:-3px}
    .bgar{position:absolute;top:0;left:0;right:0;display:flex;justify-content:space-between;padding:0 4px;pointer-events:none;z-index:1}
    .bgar span{font-size:9px;line-height:1;animation:sw 2.8s ease-in-out infinite;transform-origin:top center;opacity:.9}
    .bgar:empty{display:none}
    body.bubble .deco{display:none!important}
    body.strip .bgar span{font-size:8px;opacity:.75}
    .bd{position:absolute;top:2%;right:2%;min-width:24px;height:24px;padding:0 6px;border-radius:999px;background:#ff4d5e;color:#fff;font-size:13px;font-weight:800;display:grid;place-items:center;border:2px solid #fff;animation:pop .4s cubic-bezier(.3,1.8,.5,1)}
    @keyframes pop{from{transform:scale(0)}}
    .bt{font-size:10.5px;text-align:center;color:var(--mu);line-height:1.5;max-width:100%;overflow:hidden}
    .bt b{color:var(--tx);display:block;font-size:11px}
    @media (max-height:470px){.zk .zf{display:none}.pl{display:none}}
    @media (max-height:380px){.wx-c{display:none}}
    @media (max-height:300px){.zk-c{display:none}}
  `;
  const nextPrayerInfo = now => {
    const ad = prayers.filter(p => p.k !== 'Sunrise'); if (!ad.length) return null;
    let next = ad.find(p => p.time > now), prev;
    if (!next) { next = { ...ad[0], time: new Date(ad[0].time.getTime() + DAYMS) }; prev = ad[ad.length - 1]; }
    else { const i = ad.indexOf(next); prev = i > 0 ? ad[i - 1] : { ...ad[ad.length - 1], time: new Date(ad[ad.length - 1].time.getTime() - DAYMS) }; }
    return { next, prev, ad };
  };
  // أي تنبيه يظهر في النافذة كمان
  function pipAlert(cat, title, body) {
    if (!pipWin) return;
    if (pipFocus && cat !== 'adhan') { pipQueue.push({ cat, title, body: body || '', at: Date.now() }); return; }
    pipAlerts = pipAlerts.filter(a => a.title !== title);
    pipAlerts.unshift({ cat, title, body: body || '', at: Date.now() });
    pipAlerts = pipAlerts.slice(0, 1);
    pipSig.alert = null; pipRender();
  }
  async function pipLockOn() {
    try { if (pipWin && !pipLock && pipWin.navigator.wakeLock) { pipLock = await pipWin.navigator.wakeLock.request('screen'); pipLock.addEventListener('release', () => { pipLock = null; }); } } catch (e) {}
  }
  function pipRender() {
    if (!pipWin) return;
    const d = pipWin.document, now = new Date(), $p = id => d.getElementById(id), set = (k, v, fn) => { if (pipSig[k] !== v) { pipSig[k] = v; fn(); } };
    const cfg = pipCfg();
    d.body.classList.toggle('light', (cfg.theme === 'auto' ? root.dataset.theme : cfg.theme) === 'light');
    const bub = pipBubble || pipWin.innerWidth < 220 || pipWin.innerHeight < 230;
    d.body.classList.toggle('bubble', bub); d.body.classList.toggle('strip', bub && pipWin.innerHeight < 130);
    const bi = pipBadge();
    d.title = (bi.length ? `(${bi.length}) ` : '') + 'Keep Awake';
    if (bub) {
      const bd = $p('pBd'); bd.hidden = !bi.length; if (bi.length && bd.textContent !== String(bi.length)) bd.textContent = bi.length;
      let oc = null; try { oc = cfg.deco && fxOn() ? getOccasion() : null; } catch (e) {}
      const ocH = oc && (oc.hang || (oc.lanterns ? ['🏮', '🌙', '⭐'] : null));
      set('boc', oc ? oc.key + oc.sign : '', () => { $p('pOe').textContent = ocH ? ocH[0] : ''; $p('pBg').innerHTML = ocH ? Array.from({ length: 7 }, (_, i) => `<span style="animation-delay:-${(i * .37).toFixed(2)}s">${ocH[i % ocH.length] === 'EGG' ? '🥚' : ocH[i % ocH.length]}</span>`).join('') : ''; });
      $p('pOrb').classList.toggle('has', bi.length > 0); $p('pSeen').hidden = !bi.length; $p('pOrb').classList.toggle('off', !active);
      // في الشريط: حاجة واحدة كل مرة بتتبدّل كل 4 ثواني، ولو طويلة بتتحرك عشان تتقري كلها، ولو وقفت عليها بالماوس بتقف وتظهر كاملة
      const strip = pipWin.innerHeight < 130, bt = $p('pBt');
      bt.title = bi.join('\n');
      // سؤال الصلاة في الفقاعة نفسها: ✓ صليت / ✗ فكّرني بعد 10 / 🚶 قايم أصلّي
      let cpb = null; try { cpb = currentPrayer(now); } catch (e) {}
      const due = !cpb && (pipEyeUntil || pipDue());
      $p('pSeen').hidden = !bi.length || !!cpb || !!due || !!pipPre(now) || pipPrayFb > Date.now();
      $p('pBubW').classList.toggle('call', !!(cpb || due));
      if (pipPrayFb > Date.now()) {
        if (bt.dataset.sig !== 'pfb') { bt.dataset.sig = 'pfb'; if (pipTickAnim) { pipTickAnim.cancel(); pipTickAnim = null; } bt.innerHTML = `<div class="pq fb"><span class="pqt">${pipFbTxt}</span></div>`; }
      } else if (cpb) {
        const st = cpb.stage, sig = `pq-${cpb.k}-${st}-${st === 'urgent' ? cpb.leftMin : ''}`;
        if (bt.dataset.sig !== sig) {
          bt.dataset.sig = sig; if (pipTickAnim) { pipTickAnim.cancel(); pipTickAnim = null; }
          const fd = prayFadl(cpb.k, cpb.time);
          const q = st === 'adhan' ? `🕌 ${cpb.name} بيأذّن… ${fd ? fd[0] : 'حيّ على الصلاة'}` : st === 'ask' ? `${G('صليت', 'صليتي')} ${cpb.name} ولا لسه ${hey(+cpb.time)}؟` : `⏳ فاضل ${cpb.leftMin} د`;
          bt.title = st === 'adhan' ? `${cpb.name} بيأذّن… قوم صلّي 🤍` : st === 'ask' ? `صليت ${cpb.name}؟ لو لسه قوم دلوقتي` : `فاضل ${minsAr(cpb.leftMin)} على ${NEXT_NAME[cpb.k]}… ${cpb.name} لسه ما اتصلاش`;
          const btns = st === 'adhan' ? `<button class="pqy" id="pPGo" title="قايم أصلّي… فكّرني بعد 10 د">🚶</button><button class="pqo" id="pPrayed" title="صليت">✓</button>`
            : st === 'ask' ? `<button class="pqo" id="pPrayed" title="صليت، الحمد لله">✓</button><button class="pqn" id="pPLater" title="لسه… فكّرني بعد 10 دقايق">✗</button>`
            : `<button class="pqo" id="pPrayed" title="صليت">✓</button><button class="pqy" id="pOpen" title="افتح النافذة… وبعدها ترجع فقاعة">↗</button>`;
          bt.innerHTML = `<div class="pq ${st}"><span class="pqt"><span class="mq">${q}</span></span><span class="pqb">${btns}</span></div>`;
          pipMarq(bt);
        }
      } else if (pipPre(now)) {
        const P = pipPre(now), m = Math.max(1, Math.ceil((P.next.time - now) / 60000)), sig = `pre-${P.next.k}-${m}`;
        if (bt.dataset.sig !== sig) {
          bt.dataset.sig = sig; if (pipTickAnim) { pipTickAnim.cancel(); pipTickAnim = null; }
          bt.title = `${P.next.name} هيأذّن كمان ${minsAr(m)}… اللي في إيدك مش أهم من الصلاة`;
          bt.innerHTML = `<div class="pq pre"><span class="pqt"><span class="mq">🕌 ${P.next.name} هيأذّن كمان ${minsAr(m)}… اللي في ${G('إيدك', 'إيدك')} مش أهم من الصلاة 🤍</span></span></div>`;
          pipMarq(bt);
        }
      } else if (pipEyeUntil) {
        const left = Math.max(0, Math.ceil((pipEyeUntil - Date.now()) / 1000)), sig = 'eq';
        if (bt.dataset.sig !== sig) { bt.dataset.sig = sig; if (pipTickAnim) { pipTickAnim.cancel(); pipTickAnim = null; } bt.title = 'بص لحاجة بعيدة 6 متر… عينك محتاجة راحة';
          bt.innerHTML = `<div class="pq eye"><span class="pqt"><span class="mq">👀 <b class="eqn">${left}</b> ث… ${G('بص', 'بصي')} لحاجة بعيدة ${G('وريّح', 'وريّحي')} عينك 🌿</span></span><span class="pqb"><button class="pqy" id="pOpen" title="افتح النافذة">↗</button><button class="pqn" id="pEyeSkip" title="تخطي">✗</button></span></div>`; pipMarq(bt); }
        else { const n = bt.querySelector('.eqn'); if (n) n.textContent = left; }
      } else if (pipDue()) {
        const t = pipDue(), sig = 'rq-' + t.id;
        if (bt.dataset.sig !== sig) {
          bt.dataset.sig = sig; if (pipTickAnim) { pipTickAnim.cancel(); pipTickAnim = null; }
          bt.title = '🔔 ' + t.title;
          bt.innerHTML = `<div class="pq rem"><span class="pqt">🔔 ${esc(t.title)}</span><span class="pqb"><button class="pqo" id="pRd" title="خلصت">✓</button><button class="pqy" id="pRs" title="فكّرني بعد 10 دقايق">⏰</button></span></div>`;
        }
      } else if (strip && bi.length) {
        const hov = bt.matches(':hover');
        if (hov) { pipTickUntil = Math.max(pipTickUntil, Date.now() + 1500); if (pipTickAnim) pipTickAnim.pause(); }
        else if (pipTickAnim && pipTickAnim.playState === 'paused') pipTickAnim.play();
        if (!hov && Date.now() >= pipTickUntil && bi.length > 1 && bt.dataset.sig) pipTick = (pipTick + 1) % bi.length;
        const item = bi[pipTick % bi.length], sig = item.replace(/\d+ د/, '') + '|' + bi.length + '|' + (pipTick % bi.length);
        if (bt.dataset.sig !== sig || (!hov && Date.now() >= pipTickUntil)) {
          const same = bt.dataset.sig === sig; bt.dataset.sig = sig;
          if (!same) bt.innerHTML = `<span class="tkw"><span class="tk">${esc(item)}</span></span>${bi.length > 1 ? `<i class="tkn">${pipTick % bi.length + 1}/${bi.length}</i>` : ''}`;
          else { const t = bt.querySelector('.tk'); if (t) t.textContent = item; }
          pipTickUntil = Date.now() + 4500; if (pipTickAnim) { pipTickAnim.cancel(); pipTickAnim = null; }
          // الكلام الطويل: يستنى ثانية، يمشي ببطء (28 بكسل في الثانية) لحد آخره، يستنى ثانيتين، وبعدين اللي بعده
          pipWin.setTimeout(() => {
            const t = bt.querySelector('.tk'), w = bt.querySelector('.tkw'); if (!t || !w) return;
            const dist = t.scrollWidth - w.clientWidth + 14; if (dist <= 4) return;
            const pass = Math.max(9, 3 + 2 * dist / 30), run = (pass - 3) / 2, h1 = 1.5;
            pipTickAnim = t.animate([{ transform: 'translateX(0)', offset: 0 }, { transform: 'translateX(0)', offset: h1 / pass }, { transform: `translateX(${dist}px)`, offset: (h1 + run) / pass }, { transform: `translateX(${dist}px)`, offset: (h1 + run + 1.5) / pass }, { transform: 'translateX(0)', offset: 1 }], { duration: pass * 1000, easing: 'ease-in-out', iterations: Infinity });
            pipTickUntil = Date.now() + pass * (bi.length > 1 ? 2 : 1) * 1000 + 300;
          }, 80);
        }
      } else if (!bi.length) { bt.dataset.sig = ''; bt.innerHTML = pipNextHtml(now);
      } else if (bt.dataset.sig !== 'full' + bi.join()) {
        bt.dataset.sig = 'full' + bi.join();
        bt.innerHTML = bi.length ? bi.slice(0, 2).map(x => `<b>${esc(x)}</b>`).join('') : pipNextHtml(now);
      }
      if (active && !pipLock) pipLockOn();
      pipExtras(d, $p, now, cfg, true);
      return;
    }
    // الوقت + الحالة
    $p('pT').textContent = now.toLocaleTimeString('ar-EG-u-nu-latn', { hour: 'numeric', minute: '2-digit' });
    set('date', dayKey(now) + hOff + hMode, () => { $p('pD').textContent = hNum ? hFmt(now) : now.toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }); });
    const ok = !!(pipLock || wakeLock) && active, s = active ? Math.floor((Date.now() - startTime) / 1000) : 0;
    $p('pL').className = 'live' + (ok ? '' : ' off');
    $p('pLt').textContent = ok ? `صاحية ${Math.floor(s / 3600)}:${pad(Math.floor(s / 60) % 60)}` : 'منع القفل واقف';
    if (active && !pipLock) pipLockOn();
    if (!active && pipLock) { try { pipLock.release(); } catch (e) {} pipLock = null; }
    // الزينة حسب المناسبة
    let occ = null; try { occ = fxOn() ? getOccasion() : null; } catch (e) {}
    if (!cfg.deco) occ = null;
    set('occ', occ ? occ.key + occ.sign : '', () => {
      d.body.classList.toggle('has-deco', !!(occ && (occ.hang || occ.lanterns)));
      const hang = occ && (occ.hang || (occ.lanterns ? ['🏮', '🌙', '⭐', '🏮', '🌙'] : null)), emo = occ && (occ.emo || hang) || [];
      $p('pDeco').innerHTML = (hang ? `<div class="hang">${[...hang, ...hang].slice(0, 7).map(e => `<span><em>${e}</em></span>`).join('')}</div>` : '') +
        (emo.length ? Array.from({ length: 6 }, (_, i) => `<span class="fall" style="left:${8 + i * 16}%;animation-duration:${9 + (i % 3) * 3}s;animation-delay:-${i * 2.1}s">${(emo[i % emo.length] === 'EGG' ? '🥚' : emo[i % emo.length])}</span>`).join('') : '');
      $p('pSign').hidden = !occ; if (occ) $p('pSign').textContent = occ.sign;
    });
    if (occ && occ.phrases && now.getSeconds() % 8 === 0 && pipSig.ph !== now.getMinutes() * 60 + now.getSeconds()) {
      pipSig.ph = now.getMinutes() * 60 + now.getSeconds();
      const el = $p('pSign'), ph = occ.phrases[(Math.floor(Date.now() / 8000)) % occ.phrases.length];
      el.classList.add('sw'); pipWin.setTimeout(() => { el.textContent = ph; el.classList.remove('sw'); }, 350);
    }
    // التنبيه
    pipAlerts = pipAlerts.filter(a => Date.now() - a.at < 3 * 60000);
    const dueT = pipDue(), al = dueT ? { cat: 'rem', title: '🔔 ' + dueT.title, body: (dueT.notes || '').slice(0, 90), at: 'due' + dueT.id } : cfg.alert ? pipAlerts[0] : null;
    set('alert', al ? al.title + al.at : '', () => {
      const ico = al && ({ saved: '💡', adhan: '🕌', rem: '🔔', fam: '💝', kahf: '📖', ramadan: '🌙', weather: '☔', occ: '🎉' }[al.cat] || '🔔');
      $p('pA').hidden = !al; $p('pA').className = 'alert ' + (al ? al.cat : '');
      if (al) $p('pA').innerHTML = `<span class="ai">${ico}</span><span><b>${esc(al.title.replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u, ''))}</b>${al.body ? `<small>${esc(al.body)}</small>` : ''}</span>${dueT ? `<span class="aa"><button id="pRd">✓ خلصت</button><button id="pRs">⏰ 10 د</button></span>` : `<button class="ax" id="pAx">×</button>`}`;
    });
    // الصلاة
    const P = prayers.length ? nextPrayerInfo(now) : null;
    if (P) {
      const left = Math.max(0, Math.floor((P.next.time - now) / 1000));
      let inR = false; try { inR = ramadanInfo().inRam; } catch (e) {}
      $p('pN').textContent = inR && P.next.k === 'Maghrib' ? '🍽️ الفطار (المغرب)' : inR && P.next.k === 'Fajr' ? '🌙 السحور يخلص (الفجر)' : `${P.next.icon} ${P.next.name}`; $p('pNa').textContent = 'الساعة ' + fmt12(P.next.time);
      $p('pC').textContent = left >= 3600 ? hms(left) : `${pad(Math.floor(left / 60))}:${pad(left % 60)}`;
      $p('pNp').classList.toggle('soon', left <= 300);
      $p('pB').style.width = Math.min(100, 100 * (now - P.prev.time) / (P.next.time - P.prev.time)) + '%';
      set('pl', dayKey(now) + P.next.k + prayedList().join(), () => {
        const pd = prayedList();
        $p('pPl').innerHTML = P.ad.map(p => `<div class="${p.k === P.next.k ? 'next' : p.time <= now ? 'done' : ''}"><b>${pd.includes(p.k) ? '✓ ' : ''}${p.name}</b><small>${fmt12(p.time).replace(/ [صم]$/, '')}</small></div>`).join('');
      });
      // أذان: بيظهر تنبيه في النافذة حتى لو جرس الأذان مقفول
      const due = P.ad.find(p => Math.abs(now - p.time) < 1500);
      if (due && pipLastPr !== dayKey(now) + due.k) { pipLastPr = dayKey(now) + due.k; pipAlert('adhan', `حان الآن موعد أذان ${due.name}`, fmt12(due.time)); }
    }
    $p('pPr').hidden = !P || !cfg.prayer;
    // إمساكية النهارده في رمضان
    let R = null; try { R = ramadanInfo(); } catch (e) {}
    const imsOn = !!(cfg.ims && R && R.inRam && imsData);
    $p('pIms').hidden = !imsOn;
    if (imsOn) {
      const k = d2 => `${pad(d2.getDate())}-${pad(d2.getMonth() + 1)}-${d2.getFullYear()}`, tm = (d2, s2) => { const [h, m] = (s2 || '').slice(0, 5).split(':').map(Number); const x = new Date(d2); x.setHours(h, m, 0, 0); return x; };
      const tt = imsData[k(now)] || {}, tmr = new Date(now.getTime() + DAYMS), tt2 = imsData[k(tmr)] || {};
      const iftar = tm(now, tt.Maghrib), imsak2 = tm(tmr, tt2.Imsak), imsak = tm(now, tt.Imsak);
      const before = now < iftar, target = now < imsak ? imsak : before ? iftar : imsak2;
      const lbl = now < imsak ? '🌙 الإمساك بعد' : before ? '🍽️ الفطار بعد' : '🌙 السحور يخلص بعد';
      const left = Math.max(0, Math.floor((target - now) / 1000));
      set('ims', dayKey(now) + (before ? 1 : 0), () => {
        $p('pIms').innerHTML = `<div class="ih"><b>🏮 ${R.day} رمضان</b><small>فاضل ${R.len - R.day + 1} يوم على العيد</small></div>
          <div class="ir"><div><small>الإمساك</small><b>${to12(tt.Imsak)}</b></div><div><small>الفجر</small><b>${to12(tt.Fajr)}</b></div><div class="if"><small>الفطار</small><b>${to12(tt.Maghrib)}</b></div><div><small>بكرة إمساك</small><b>${to12(tt2.Imsak)}</b></div></div>
          <div class="ic"><span id="pImsL"></span><b id="pImsC"></b></div>${R.day >= 26 ? `<div class="ie" id="pImsE">🕌 صلاة العيد…</div>` : ''}`;
        if (R.day >= 26) { const ed = noon(new Date(Date.now() + (R.len - R.day + 1) * DAYMS)); eidPrayerTime(ed).then(t2 => { const e2 = pipWin && pipWin.document.getElementById('pImsE'); if (e2) e2.textContent = `🕌 صلاة العيد ${fullDate(ed)} الساعة ${fmt12(t2)} (تقريبي)`; }).catch(() => {}); }
      });
      $p('pImsL').textContent = lbl; $p('pImsC').textContent = hms(left);
    } $p('pPl').hidden = !cfg.plist;
    // الطقس
    set('wx', wxData ? String(wxTime) + now.getHours() : '', () => {
      $p('pW').hidden = !wxData || !cfg.wx; if (!wxData) return;
      try {
        const h = wxData.hourly, D = wxData.daily, nk = `${dayKey(now)}T${pad(now.getHours())}`;
        let i0 = h.time.findIndex(t => t.slice(0, 13) >= nk); if (i0 < 0) i0 = 0;
        const w = wmo(h.weather_code[i0], h.is_day[i0]);
        $p('pW').innerHTML = `<div class="wx"><span class="wi">${w.icon}</span><span class="wt">${Math.round(h.temperature_2m[i0])}°</span><span class="wd">${w.text}<br>${esc(($('wCity') || {}).textContent || '')}</span>
          <span class="wr">⬆ ${Math.round(D.temperature_2m_max[0])}° ⬇ ${Math.round(D.temperature_2m_min[0])}°${D.precipitation_probability_max && D.precipitation_probability_max[0] >= 30 ? `<br>☔ ${D.precipitation_probability_max[0]}%` : ''}</span></div>`;
      } catch (e) { $p('pW').hidden = true; }
    });
    // الذكر (بيتغير كل 25 ثانية)
    $p('pZ').hidden = !cfg.zikr;
    if (cfg.zikr && zList.length && (Date.now() - pipZAt > (pipZCount ? 90 : cfg.z) * 1000 || pipSig.z == null)) {
      pipZCount = 0;
      const first = pipSig.z == null; pipZAt = Date.now(); pipSig.z = 1;
      pipZ = first ? zIdx : (pipZ + 1) % zList.length;
      const z = zList[pipZ], box = $p('pZ'), apply = () => { $p('pZt').textContent = z.t; $p('pZf').textContent = z.f || ''; box.classList.remove('out'); };
      if (first) apply(); else { box.classList.add('out'); pipWin.setTimeout(apply, 420); }
    }
    pipExtras(d, $p, now, cfg, false);
    // النوت / المهمة المثبتة
    const pin = pipPinGet();
    let item = null;
    if (pin) item = pin.t === 'note' ? notes.find(n => n.id === pin.id) : tasks.find(t => t.id === pin.id);
    if (!cfg.pin) item = null;
    const sig = pin && item ? pin.t + item.id + (item.upd || '') + (item.done ? 1 : 0) + (item.when || '') + now.getMinutes() : '';
    set('pin', sig, () => {
      $p('pP').hidden = !item; if (!item) { if (pin && cfg.pin) store.set('pipPin', ''); return; }
      if (pin.t === 'note') {
        let body = '';
        if (item.locked) body = '🔒 النوت دي مقفولة برقم سري';
        else { const tmp = d.createElement('div'); tmp.innerHTML = clean ? clean(item.html || '') : (item.html || ''); tmp.querySelectorAll('li,p,div,h1,h2,br').forEach(e => e.append('\n')); body = tmp.textContent.replace(/\n{3,}/g, '\n\n').trim(); }
        $p('pP').innerHTML = `<div class="ph">📝 نوت مثبتة<button id="pPx" title="شيلها">×</button></div><div class="pt">${esc(item.title || 'من غير عنوان')}</div><div class="pb">${esc(body)}</div>`;
      } else {
        $p('pP').innerHTML = `<div class="ph">🔔 تذكير مثبت<button id="pPx" title="شيلها">×</button></div>
          <div class="pt"><button class="ck" id="pPc" title="خلصت">${item.done ? '✓' : ''}</button><span>${esc(item.title)}</span></div>
          ${item.when ? `<div class="pw">🔔 ${whenAr(nextTime(item) === Infinity ? item.when : nextTime(item))}</div>` : ''}${item.notes ? `<div class="pb">${esc(item.notes)}</div>` : ''}`;
      }
    });
  }
  /* ===== إضافات النافذة: الصلاة، السبحة، مهمة سريعة، راحة العين، التركيز، الرسايل ===== */
  const prayedKey = () => 'prayed-' + dayKey(new Date());
  const prayedList = () => { try { return JSON.parse(store.get(prayedKey()) || '[]'); } catch (e) { return []; } };
  function markPrayed(k) { const l = prayedList(); if (!l.includes(k)) { l.push(k); store.set(prayedKey(), JSON.stringify(l)); } pipSig = {}; }
  let pipCloudAnim = null, pipTick = 0, pipTickUntil = 0, pipTickAnim = null, pipLastMsg = '', pipTipNext = 0, pipResizing = 0, pipGrow = null, pipSnz = {}, pipPrayFb = 0, pipFbTxt = '🤍 تقبّل الله', pipFocus = 0, pipQueue = [], pipEyeNext = 0, pipEyeUntil = 0, pipEyeDone = 0, pipZCount = 0, pipMsg = null, pipMsgNext = 0, pipMsgI = 0;
  // الصلاة اللي وقتها دخل ولسه معلّمتش عليها (لحد 20 دقيقة بعد الأذان وبعدين بتختفي)
  // حالة كل صلاة النهارده: أجّلتها لإمتى، وردّيت على الأذان ولا لأ، واتبعتلك التنبيه الأخير ولا لأ
  const praySt = () => { let o = null; try { o = JSON.parse(store.get('praySt') || 'null'); } catch (e) {} if (!o || o.d !== dayKey(new Date())) o = { d: dayKey(new Date()), snz: {}, asked: {}, urg: {}, n: {} }; return o; };
  const praySave = o => store.set('praySt', JSON.stringify(o));
  // آخر وقت كل صلاة: الفجر للشروق، والظهر للعصر… والعشا لنص الليل
  function prayDeadline(p) {
    const g = k => (prayers.find(x => x.k === k) || {}).time;
    if (p.k === 'Fajr') return g('Sunrise');
    if (p.k === 'Dhuhr') return g('Asr');
    if (p.k === 'Asr') return g('Maghrib');
    if (p.k === 'Maghrib') return g('Isha');
    if (p.k === 'Isha') { const m = g('Maghrib'), f = g('Fajr'); return m && f ? new Date((+m + +f + DAYMS) / 2) : new Date(+p.time + 4 * 3600e3); }
  }
  const minsAr = m => m <= 1 ? 'دقيقة' : m === 2 ? 'دقيقتين' : m <= 10 ? `${m} دقايق` : `${m} دقيقة`;
  const NEXT_NAME = { Fajr: 'الشروق', Dhuhr: 'العصر', Asr: 'المغرب', Maghrib: 'العشا', Isha: 'نص الليل' };
  function currentPrayer(now) {
    if (!prayers.length || !pipCfg().pray) return null;
    const done = prayedList(), st = praySt();
    const p = prayers.filter(x => x.k !== 'Sunrise' && x.time <= now && (prayDeadline(x) || 0) > now).pop();
    if (!p || done.includes(p.k)) return null;
    const dl = prayDeadline(p), leftMin = Math.max(0, Math.round((dl - now) / 60000));
    const stage = leftMin <= 15 ? 'urgent' : (st.asked[p.k] || now - p.time >= 5 * 60000) ? 'ask' : 'adhan';
    if (stage === 'urgent' && !st.urg[p.k]) { st.urg[p.k] = 1; delete st.snz[p.k]; praySave(st); try { notify('adhan', `⏳ فاضل ${minsAr(leftMin)} على ${NEXT_NAME[p.k]}`, `${p.name} لسه ما اتصلاش… قوم صلّي وارجع كمّل 🤍`, { sticky: true, tag: 'pray-late' }); } catch (e) {} }
    if (st.snz[p.k] && st.snz[p.k] > +now) return null;
    return { ...p, stage, leftMin, round: st.n[p.k] || 0 };
  }
  function praySnooze(k, min, asked) { const st = praySt(); st.snz[k] = Date.now() + min * 60000; if (asked) st.asked[k] = 1; st.n[k] = (st.n[k] || 0) + 1; praySave(st); pipSig.ov = null; }
  // فضل كل صلاة (أحاديث صحيحة، باختصار)
  const PRAY_FADL = {
    Fajr: ['«من صلّى الصبح في جماعة فكأنما صلّى الليل كله»', 'رواه مسلم'],
    Dhuhr: ['«من حافظ على أربع ركعات قبل الظهر وأربع بعدها حرّمه الله على النار»', 'رواه أبو داود والترمذي'],
    Jumuah: ['«من توضأ فأحسن الوضوء ثم أتى الجمعة فاستمع وأنصت، غُفر له ما بينه وبين الجمعة وزيادة ثلاثة أيام»', 'رواه مسلم'],
    Asr: ['«من صلّى البَرْدَين دخل الجنة» — والبردين هما الفجر والعصر', 'متفق عليه'],
    Maghrib: ['«لا تزال أمتي بخير ما لم يؤخّروا المغرب حتى تشتبك النجوم»', 'رواه أبو داود'],
    Isha: ['«من صلّى العشاء في جماعة فكأنما قام نصف الليل»', 'رواه مسلم'],
  };
  const prayFadl = (k, d) => PRAY_FADL[k === 'Dhuhr' && (d || new Date()).getDay() === 5 ? 'Jumuah' : k] || null;
  const AFTER_ADHAN = 'اللهم رب هذه الدعوة التامة والصلاة القائمة، آتِ محمداً الوسيلة والفضيلة، وابعثه المقام المحمود الذي وعدته';
  const MSG_ZIKR = ['اللهم صلِّ وسلم وبارك على سيدنا محمد ﷺ', 'صلّي على النبي ﷺ… عشر مرات وخد عشر حسنات', 'سبحان الله وبحمده 🤍', 'الحمد لله على كل حال', 'أستغفر الله وأتوب إليه', 'لا حول ولا قوة إلا بالله', 'اللهم صلِّ وسلم على نبينا محمد ﷺ', 'لا إله إلا الله وحده لا شريك له', 'سبحان الله العظيم', 'حسبي الله لا إله إلا هو عليه توكلت', 'يا حي يا قيوم برحمتك أستغيث', 'ربنا آتنا في الدنيا حسنة وفي الآخرة حسنة'];
  function pipMessage(kind) {
    const now = new Date(), h = now.getHours(), pool = [];
    pool.push(...MSG_ZIKR.map(t => ['📿', t]));
    pool.push(['💧', 'اشرب بُق مية… جسمك هيشكرك'], ['🧘', 'فرد ضهرك وكتافك… كده أحسن'], ['🚶', 'قوم اتمشى دقيقتين وارجع'], ['😊', 'ابتسم… النهارده هيعدي حلو إن شاء الله'], ['🎯', 'حاجة واحدة بس… خلّصها وبعدين اللي بعدها'], ['📵', 'سيب الموبايل شوية وركّز'], ['🤍', `${G('صليت', 'صليتي')} على النبي النهارده يا ${NICK}؟ ﷺ`], ['🌿', 'خد نفس عميق… واحد… اتنين… تلاتة'], ['💪', 'إنت قدها… كمّل'], ['👀', 'بص لحاجة بعيدة 20 ثانية… عينك هتشكرك'], ['👁️', 'رمّش كذا مرة وحرّك عينك يمين وشمال'], ['🪑', 'اقعد مفرود… ضهرك هيشكرك'], ['🤸', 'قوم اعمل إطالة لإيدك ورقبتك'], ['💧', 'آخر مرة شربت مية إمتى؟'], ['🌬️', 'افتح الشباك شوية وخد هوا'], ['🍎', 'كُل حاجة خفيفة… تفاحة مثلاً'], ['🧴', 'اغسل وشك… هتصحصح'], ['🙏', 'الحمد لله على نعمة الصحة'], ['📞', 'فيه حد وحشك؟ ابعتله رسالة'], ['⏸️', 'خد بريك 5 دقايق… الشغل مش هيطير']);
    if (h < 11) pool.push(['☀️', `صباح الفل يا ${NICK}… فطرت؟`]);
    pool.push(...pipFunTips(now));
    pool.push(['👑', G(`إنت قدها ${hey()}… كمّل 💪`, `إنتي قدها ${hey()}… كمّلي 💪`)], ['🌟', `النهارده يومك ${hey()} ✨`]);
    if (h >= 23 || h < 3) pool.push(['🌙', 'الوقت اتأخر… متسهرش كتير']);
    if (now.getDay() === 5) pool.push(['📖', 'متنساش سورة الكهف والصلاة على النبي ﷺ']);
    if (now.getDay() === 4 && h >= 18) pool.push(['📖', 'بكرة الجمعة… الكهف بقى 😉']);
    try { const P = prayers.length && nextPrayerInfo(now), m = P && Math.round((P.next.time - now) / 60000); if (P && m > 15 && m <= 45) pool.push(['🕌', `${P.next.name} كمان ${m} دقيقة… خلّص اللي في إيدك`]); } catch (e) {}
    try { const R = ramadanInfo(); if (R && !R.inRam && R.days <= 60) pool.push(['🌙', `فاضل ${R.days} يوم على رمضان`]); if (R && R.inRam) { RAM_FUN.forEach(x => pool.push(['🌙', x])); RAM_INFO.forEach(x => pool.push(['💡', x])); RAM_DEEN.forEach(x => pool.push(['📿', x])); if (R.day >= 21) RAM_LAST.forEach(x => pool.push(['✨', x])); } const es = eidState(); if (es && !es.ended && !es.soon) (es.type === 'adha' ? EID_ADHA_PH : EID_FITR_PH).forEach(x => pool.push(['🎉', x])); } catch (e) {}
    try { const t = tasks.filter(x => !x.done && nextTime(x) !== Infinity).sort((a, b) => nextTime(a) - nextTime(b))[0]; if (t) pool.push(['📝', `الجاي: ${t.title}`]); } catch (e) {}
    try { if (wxData) { const tmax = wxData.daily.temperature_2m_max[0]; if (tmax >= 33) pool.push(['🥵', 'الجو حر النهارده… مية كتير']); if (tmax <= 14) pool.push(['🧥', 'الجو برد… البس تقيل']); } } catch (e) {}
    try { const fe = famEvents().find(e => e.days <= 3); if (fe) pool.push([fe.ico, `${fe.title} ${famWhen(fe.days)}… متنساش 😉`]); } catch (e) {}
    if (kind === 'z' && h >= 5 && h < 14) { const dk = 'duaCl-' + dayKey(now); if (!store.get(dk)) { store.set(dk, '1'); return ['🤲', 'دعاء النهارده: ' + duaToday()]; } }
    const isZ = x => x[0] === '📿' || x[0] === '📖';
    const list = kind === 'z' ? pool.filter(isZ) : pool.filter(x => !isZ(x));
    // منكررش نفس الرسالة ورا بعض
    let pick, tries = 0; do { pick = list[Math.floor(Math.random() * list.length)]; } while (pick && pick[1] === pipLastMsg && ++tries < 6);
    pipLastMsg = pick && pick[1]; return pick || ['📿', 'سبحان الله'];
  }
  // نصايح على حسب يومك وعيلتك + شوية هزار من بتوع ضهر التكاتك والميكروباصات
  const TUK_TUK = ['متبصليش بعين ردية… بص للي اتدفع فيا 😂', 'العين صابتني ورب العرش نجاني 🧿', 'سيبها على الله… هي كده كده ماشية 🛺', 'ياما دقت على الراس طبول 🥁', 'متنساش الأجرة يا أسطى 😂', 'اصحى للي يغفلك 😂', 'الصبر حلو… بس الكشري أحلى 😂', 'اللي يبصلي يبقى عايز يركب 🚐', 'الدنيا دوّارة… والتوكتوك كمان 🛺', 'كله ماشي… بس على مهله 🐢', 'خليك جدع… الجدعنة مش بتموت 💪', 'متزعلش… بكرة أحلى إن شاء الله 🌤️'];
  function pipFunTips(now) {
    const h = now.getHours(), dw = now.getDay(), out = [];
    out.push(['💧', G('شربت مية كتير النهارده؟ الكوباية جنبك 😉', 'شربتي مية كتير النهارده؟ الكوباية جنبك 😉')]);
    // الضحى: من بعد الشروق بتلت ساعة لحد قبل الضهر بربع ساعة
    try { const g = k => (prayers.find(x => x.k === k) || {}).time; const sr = g('Sunrise'), dh = g('Dhuhr'); if (sr && dh && now - sr > 20 * 60000 && dh - now > 15 * 60000) out.push(['📿', G('صليت الضحى؟', 'صليتي الضحى؟') + ' ركعتين بس والأجر كبير ☀️']); } catch (e) {}
    if (h >= 22 || h < 2) out.push(['📖', G('خمس دقايق قرآن قبل النوم… وتنام مرتاح 🤍', 'خمس دقايق قرآن قبل النوم… وتنامي مرتاحة 🤍')]);
    try { const pp = wxData && wxData.daily.precipitation_probability_max; if (pp && pp[0] >= 50) out.push(['☔', `هتمطر النهارده (${pp[0]}%)… ${G('خد', 'خدي')} شمسية ☔`]); else if (pp && pp[1] >= 50 && h >= 17) out.push(['☔', G('بكرة فيه مطر… جهّز الشمسية من دلوقتي ☔', 'بكرة فيه مطر… جهّزي الشمسية من دلوقتي ☔')]); } catch (e) {}
    try {
      const pd = payDays(), d = now.getDate(), dim = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
      const dist = pd.map(x => { const t = Math.min(x, dim); return t >= d ? t - d : dim - d + Math.min(x, new Date(now.getFullYear(), now.getMonth() + 2, 0).getDate()); });
      const since = pd.map(x => { const t = Math.min(x, dim); return d >= t ? d - t : 99; });
      if (dist.includes(0)) out.push(['🤑', `النهارده القبض ${hey()} 🤑… ${G('متصرفش', 'متصرفيش')} كله 😂`], ['🤑', 'القبض نزل… افتكر الادخار قبل الصرف 😉']);
      else if (dist.some(x => x <= 2)) out.push(['💸', G('يوم القبض قرّب… استحمل شوية 😂', 'يوم القبض قرّب… استحملي شوية 😂')], ['💸', G('القبض على الباب… متشتريش حاجة دلوقتي 😂', 'القبض على الباب… متشتريش حاجة دلوقتي يا قمر 😂')]);
      else if (since.some(x => x <= 2)) out.push(['💰', G('القبض لسه نازل… متصرفش كله 😂', 'القبض لسه نازل… متصرفيش كله 😂')]);
    } catch (e) {}
    if (h >= 8 && h < 13) out.push(['☕', G('ضربت قهوتك ولا لسه؟ ☕', 'شربتي قهوتك ولا لسه يا قمر؟ ☕')]);
    if (h >= 13 && h < 18) out.push(['🍝', G('لو قولونك تمام… اضرب طبق كشري 😂', 'لو قولونك تمام… اضربي طبق كشري 😂')]);
    if (dw === 4 && h >= 12) out.push(['🥳', G('بكرة إجازة بقى… خلّص اللي وراك وروّق 🥳', 'بكرة إجازة بقى… خلّصي اللي وراكي وروّقي 🥳')], ['🥳', 'الخميس يا معلم… الويك إند على الباب 🎉']);
    if (dw === 5 || dw === 6 || h >= 18) out.push(['🌳', G('فكّر تخرج تغيّر مود… حتى لو مشوار صغير 🚶', 'فكّري تخرجي تغيّري مود… حتى لو مشوار صغير 🛍️')]);
    if (h >= 19) out.push(['🎬', G('نزل فيلم جديد؟ افصل شوية واتفرّج 🍿', 'نزل فيلم جديد؟ افصلي شوية واتفرّجي 🍿')]);
    out.push(...TUK_TUK.map(t => ['🛺', t]));
    try {
      const f = FAM || {};
      if (f.married) {
        const sp = f.spouse || {}, m = sp.g === 'm', n = sp.name || (m ? 'جوزك' : 'مراتك');
        out.push(['💕', `${G('ابعت', 'ابعتي')} لـ${n} كلمة حلوة… هتفرق ${m ? 'معاه' : 'معاها'} 💕`], ['🛒', `${G('اسأل', 'اسألي')} ${n} ${m ? 'محتاج' : 'محتاجة'} حاجة ${G('وانت راجع', 'وانتي راجعة')}؟`]);
        const kids = f.kids || [], age = k => k.bday ? Math.floor((now - new Date(k.bday)) / (365.25 * DAYMS)) : null;
        if (kids.length && kids.length < 3) out.push(['👶', kids.length === 1 ? `${G('مش ناوي تخاوي', 'مش ناوية تخاوي')} ${kids[0].name || (kids[0].g === 'g' ? 'بنتك' : 'ابنك')}؟ 😄` : G('مش ناوي تجيب التالت؟ 😄', 'مش ناوية تجيبي التالت؟ 😄')]);
        const big = kids.filter(k => age(k) >= 8), small = kids.filter(k => age(k) !== null && age(k) < 8);
        if (big.length) out.push(['👀', `${G('اطّمن', 'اطّمني')} على ${big.length > 1 ? 'العيال' : (big[0].name || (big[0].g === 'g' ? 'بنتك' : 'ابنك'))} وشوف ${big.length > 1 ? 'بيعملوا' : big[0].g === 'g' ? 'بتعمل' : 'بيعمل'} إيه 📱`]);
        small.forEach(k => { const g = k.g === 'g', nm = k.name || (g ? 'بنتك' : 'ابنك'); out.push(['🍫', `${nm} ${g ? 'مستنيا' : 'مستني'}${G('ك', 'كي')}… ${G('هات معاك حاجة حلوة وانت راجع', 'هاتي معاكي حاجة حلوة وانتي راجعة')} 🍫`], ['😘', `${G('متنساش تبوس', 'متنسيش تبوسي')} ${nm} بوسة حلوة 😘`]); });
      }
    } catch (e) {}
    return out;
  }
  // التذكير اللي جه وقته ومستني منك رد
  const pipDue = () => { try { return tasks.find(t => !t.done && alerts.includes(t.id) && !(t.snoozeAt > Date.now())) || null; } catch (e) { return null; } };
  function remAct(t, act) {
    alerts = alerts.filter(x => x !== t.id);
    if (act === 'done') { if (t.repeat && t.when) { t.when = nextOcc(t, Math.max(Date.now(), t.when)); t.fired = false; t.snoozeAt = null; } else { t.done = true; t.doneAt = Date.now(); } toast(`✅ عاش ${hey()}`); }
    else { t.snoozeAt = Date.now() + 10 * 60000; toast('⏰ هفكرك بعد 10 دقايق'); }
    t.upd = Date.now(); saveTasks(); renderTasks(); try { renderRemBar(); } catch (e) {}
    pipSig.alert = null;
  }
  // فتحتها من الفقاعة عشان تاخد أكشن؟ بعد ما تخلص نرجّعك للفقاعة بنفس مقاسها
  let pipRet = false;
  function pipBackToBub() { if (!pipRet || pipBubble || !pipWin) return; pipRet = false; pipWin.setTimeout(() => { if (pipWin && !pipBubble) pipSetBubble(true, true); }, 900); }
  const pipHasAction = now => { try { return !!(currentPrayer(now) || pipDue() || pipEyeUntil); } catch (e) { return false; } };
  // قبل الأذان بـ 5 دقايق: تنبيه هادي في الفقاعة
  const pipPre = now => { try { if (!prayers.length || !pipCfg().pray) return null; const P = nextPrayerInfo(now); return P && P.next.k !== 'Sunrise' && P.next.time - now <= 5 * 60000 && P.next.time > now ? P : null; } catch (e) { return null; } };
  // الكلام الطويل في الفقاعة بيروح وييجي بهدوء
  function pipMarq(bt) {
    const t = bt.querySelector('.pqt'), m = t && t.querySelector('.mq'); if (!m) return;
    requestAnimationFrame(() => { const d = m.scrollWidth - t.clientWidth; if (d <= 4) return; t.classList.add('mqing');
      pipTickAnim = m.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${d}px)` }], { duration: Math.max(4000, d * 45), iterations: Infinity, direction: 'alternate', easing: 'ease-in-out', delay: 1200, endDelay: 1200 }); });
  }
  function pipExtras(d, $p, now, cfg, bub) {
    // راحة العين
    if (cfg.eye && active) {
      if (!pipEyeNext) pipEyeNext = Date.now() + 20 * 60000;
      if (!pipEyeUntil && Date.now() >= pipEyeNext && !currentPrayer(now)) { pipEyeUntil = Date.now() + 20000; softBeep(); }
      if (pipEyeUntil && Date.now() >= pipEyeUntil) { pipEyeUntil = 0; pipEyeDone = Date.now(); pipEyeNext = Date.now() + 20 * 60000; }
    }
    // الرسايل (سحابة)
    // سحابتين: ذكر (أخضر ودهبي) كل شوية، ونصيحة (أبيض وأزرق) كل شوية… وميطلعوش فوق بعض
    if (!pipFocus && !pipMsg) {
      if (!pipMsgNext) pipMsgNext = Date.now() + 60000;
      if (!pipTipNext) pipTipNext = Date.now() + 4 * 60000;
      if (cfg.mz && Date.now() >= pipMsgNext) { pipMsg = { m: pipMessage('z'), k: 'z', until: Date.now() + 14000 }; pipMsgNext = Date.now() + cfg.mz * 60000; pipTipNext = Math.max(pipTipNext, Date.now() + 45000); pipSig.cl = null; }
      else if (cfg.mt && Date.now() >= pipTipNext) { pipMsg = { m: pipMessage('t'), k: 't', until: Date.now() + 14000 }; pipTipNext = Date.now() + cfg.mt * 60000; pipMsgNext = Math.max(pipMsgNext, Date.now() + 45000); pipSig.cl = null; }
    }
    // الوقوف بالماوس بيوقّف السحابة، بس مش للأبد: لو الماوس خرج من النافذة ومتسجلش، بعد 25 ثانية بتمشي برضه
    if (pipMsg && pipMsg.hold && Date.now() > (pipMsg.holdMax || 0)) { pipMsg.hold = 0; if (pipCloudAnim) try { pipCloudAnim.play(); } catch (e) {} }
    if (pipMsg && !pipMsg.hold && Date.now() > pipMsg.until) { pipMsg = null; pipSig.cl = null; if (pipGrow) { const g = pipGrow; pipGrow = null; pipResizing = Date.now(); pipResize(g[0], g[1]); } }
    // في الفقاعة الصغيرة: النافذة بتكبر شوية عشان السحابة تبان، وبعدين ترجع لحجمها

    const clHtml = pipMsg ? `<span>${pipMsg.m[0]}</span><b>${esc(pipMsg.m[1])}</b>${!bub ? `<em>${pipMsg.k === 'z' ? 'ذكر' : 'نصيحة'}</em>` : ''}` : '';
    if (pipSig.cl !== clHtml + bub) {
      pipSig.cl = clHtml + bub;
      const el = $p(bub ? 'pBcl' : 'pCl'), other = $p(bub ? 'pCl' : 'pBcl');
      other.hidden = true; el.hidden = !pipMsg; el.classList.toggle('z', !!pipMsg && pipMsg.k === 'z'); el.classList.toggle('t', !!pipMsg && pipMsg.k === 't'); pipWin.setTimeout(() => {
        // السحابة: لو الكلام طويل بيروح وييجي ببطء، والسحابة بتفضل لحد ما تتقري كويس (9 ثواني على الأقل لكل لفة)
        const b = el.querySelector('.mq b'); if (!pipMsg) return;
        if (pipCloudAnim) { pipCloudAnim.cancel(); pipCloudAnim = null; }
        if (b && b.scrollWidth > b.parentNode.clientWidth + 4) {
          const dist = b.scrollWidth - b.parentNode.clientWidth + 16, pass = Math.max(9, 3 + 2 * dist / 30), run = (pass - 3) / 2, h1 = 1.5, h2 = 1.5;
          pipCloudAnim = b.animate([{ transform: 'translateX(0)', offset: 0 }, { transform: 'translateX(0)', offset: h1 / pass }, { transform: `translateX(${dist}px)`, offset: (h1 + run) / pass }, { transform: `translateX(${dist}px)`, offset: (h1 + run + h2) / pass }, { transform: 'translateX(0)', offset: 1 }], { duration: pass * 1000, iterations: Infinity, easing: 'ease-in-out' });
          pipMsg.until = Date.now() + pass * 3000 + 400;
        } else pipMsg.until = Date.now() + 12000;
        el.onmouseenter = () => { if (pipCloudAnim) pipCloudAnim.pause(); if (pipMsg) { pipMsg.hold = 1; pipMsg.holdMax = Date.now() + 25000; } };
        el.onmouseleave = () => { if (pipCloudAnim) pipCloudAnim.play(); if (pipMsg) { pipMsg.hold = 0; pipMsg.until = Math.max(pipMsg.until, Date.now() + 5000); } };
      }, 80); if (pipMsg) { el.innerHTML = clHtml.replace(/<b>(.*)<\/b>/, '<span class="mq"><b>$1</b></span>'); el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; }
    }
    if (bub) return;
    // الكارت فوق كل حاجة: الصلاة أو راحة العين
    const cp = currentPrayer(now), ov = $p('pOv');
    let html = '';
    if (cp) {
      const n = prayedList().length;
      const tally = `<small>${n ? `صليت ${n} من 5 النهارده 🤍` : ''}</small>`;
      if (cp.stage === 'adhan') html = `<div class="ov-c pray"><div class="ov-i">🕌</div><h3>${cp.name} بيأذّن… حيّ على الصلاة</h3><p>${G('سيب اللي في إيدك شوية', 'سيبي اللي في إيدك شوية')}… مفيش حاجة أهم من دي 🤍</p>${(f => f ? `<blockquote class="ov-f">✨ ${f[0]}<small>${f[1]}</small></blockquote>` : '')(prayFadl(cp.k, cp.time))}<p class="ov-z">${AFTER_ADHAN}</p>
        <div class="ov-a"><button class="ok" id="pPGo">🚶 ${G('قايم', 'قايمة')} أصلّي</button><button id="pPrayed">صليت ✓</button></div>${tally}</div>`;
      else if (cp.stage === 'ask') html = `<div class="ov-c pray"><div class="ov-i">🤲</div><h3>${G('صليت', 'صليتي')} ${cp.name} ولا لسه ${hey(+cp.time)}؟</h3><p>${cp.round > 1 ? G('لسه فيه وقت… بس متأجلهاش تاني، دقيقتين وترجع 🤍', 'لسه فيه وقت… بس متأجليهاش تاني، دقيقتين وترجعي 🤍') : G('لو لسه، قوم دلوقتي… الشغل مش هيطير', 'لو لسه، قومي دلوقتي… الشغل مش هيطير')}</p>
        <div class="ov-a"><button class="ok" id="pPrayed">✓ صليت، الحمد لله</button><button id="pPLater">لسه… فكّرني بعد 10 د</button></div>${tally}</div>`;
      else html = `<div class="ov-c pray urg"><div class="ov-t">⏳ فاضل ${minsAr(cp.leftMin)} على ${NEXT_NAME[cp.k]}</div><div class="ov-i">🕌</div><h3>${cp.name} لسه ما اتصلاش يا ${NICK}</h3><p>${G('الصلاة أهم من أي شغل… قوم صلّي وارجع كمّل وإنت مرتاح، وربنا يوفّقك ويبارك في وقتك 🤍', 'الصلاة أهم من أي شغل… قومي صلّي وارجعي كمّلي وإنتي مرتاحة، وربنا يوفّقك ويبارك في وقتك 🤍')}</p>
        <div class="ov-a"><button class="ok" id="pPrayed">✓ صليت</button><button id="pPNow">${G('قايم', 'قايمة')} حالاً</button></div>${tally}</div>`;
    } else if (pipEyeUntil) {
      const left = Math.ceil((pipEyeUntil - Date.now()) / 1000);
      html = `<div class="ov-c eye"><div class="ov-i">👀</div><h3>بص لحاجة بعيدة</h3><p>عينك محتاجة راحة… بص على حاجة بعيدة 6 متر</p><div class="ov-n">${left}</div><div class="ov-a"><button id="pEyeSkip">تخطي</button></div></div>`;
    } else if (pipEyeDone && (Date.now() - pipEyeDone < 2500 || (pipRet && Date.now() - pipEyeDone < 60000))) {
      html = `<div class="ov-c eye"><div class="ov-i">👏</div><h3>عاش ${hey(pipEyeDone)}! نرجع للشغل</h3>${pipRet ? '<div class="ov-a"><button class="ok" id="pBackBub">🫧 رجّعني للفقاعة</button></div>' : ''}</div>`;
    }
    const key = html.replace(/<div class="ov-n">\d+<\/div>/, '');
    if (pipSig.ov !== key) { pipSig.ov = key; ov.hidden = !html; ov.innerHTML = html; }
    else if (html) { const nEl = ov.querySelector('.ov-n'); if (nEl) nEl.textContent = Math.ceil((pipEyeUntil - Date.now()) / 1000); }
    // وضع التركيز
    d.body.classList.toggle('focus', !!pipFocus);
    $p('pFoc').classList.toggle('on', !!pipFocus);
    $p('pFocT').hidden = !pipFocus; if (pipFocus) $p('pFocT').textContent = `🎯 مركّز من ${Math.floor((Date.now() - pipFocus) / 60000)} د${pipQueue.length ? ` • ${pipQueue.length} تنبيه مستني` : ''}`;
    $p('pQa').hidden = !cfg.qa || !!pipFocus;
    // السبحة
    const z = zList[pipZ]; if (z) $p('pZc').textContent = pipZCount ? `${pipZCount} / ${z.c || 1}` : `دوس للعدّ • ${z.c || 1}`;
  }
  function pipClick(id, e, d) {
    if (id === 'pSeen') { pipMarkSeen(); pipRender(); return true; }
    if (id === 'pTheme' || id === 'pTheme2') { const c = pipCfg(), cur = (c.theme === 'auto' ? root.dataset.theme : c.theme); setPipCfg('theme', cur === 'light' ? 'dark' : 'light'); return true; }
    if (id === 'pTourN') { pipTourStep(pipTourI + 1); return true; }
    if (id === 'pTourS') { pipTourStep(99); return true; }
    if (id === 'pPrayed') { const cp = currentPrayer(new Date()); if (cp) { markPrayed(cp.k); toast(`🤍 تقبّل الله ${hey()}`); pipFbTxt = '🤍 تقبّل الله'; if (pipBubble) pipPrayFb = Date.now() + 3500; } pipBackToBub(); pipRender(); return true; }
    if (id === 'pOpen') { pipRet = true; pipSetBubble(false, true); return true; }
    if (id === 'pBackBub') { pipRet = false; pipSetBubble(true, true); return true; }
    if (id === 'pRd' || id === 'pRs') { const t = pipDue(); if (t) { remAct(t, id === 'pRd' ? 'done' : 'snz'); pipFbTxt = id === 'pRd' ? '👌 عاش' : '⏰ بعد 10 د'; if (pipBubble) pipPrayFb = Date.now() + 2500; } pipBackToBub(); pipRender(); return true; }
    if (id === 'pPLater' || id === 'pPGo' || id === 'pPNow') { pipBackToBub(); const cp = currentPrayer(new Date()); if (cp) { praySnooze(cp.k, id === 'pPNow' ? Math.min(5, Math.max(1, cp.leftMin - 3)) : Math.min(10, Math.max(1, cp.leftMin - 15)) || 10, true); if (id === 'pPGo') toast(`🤍 ربنا يتقبّل… هسألك بعد 10 دقايق`); } pipRender(); return true; }
    if (id === 'pEyeSkip') { pipBackToBub(); pipEyeUntil = 0; pipEyeNext = Date.now() + 20 * 60000; pipSig.ov = null; pipRender(); return true; }
    if (id === 'pFoc') {
      pipFocus = pipFocus ? 0 : Date.now(); if (pipFocus) pipMsg = null;
      if (!pipFocus && pipQueue.length) { const a = pipQueue.pop(); pipQueue = []; pipAlerts = [a]; }
      pipSig = {}; pipRender(); return true;
    }
    if (e.target.closest('#pZ') && !e.target.closest('button')) {
      const z = zList[pipZ]; if (!z) return true;
      pipZCount++; pipZAt = Date.now();
      const box = d.getElementById('pZ'); box.classList.remove('tap'); void box.offsetWidth; box.classList.add('tap');
      if (pipZCount >= (z.c || 1)) { softBeep(); try { navigator.vibrate && navigator.vibrate([60, 40, 60]); } catch (er) {} box.classList.add('done'); pipWin.setTimeout(() => box.classList.remove('done'), 900); zTotal += pipZCount; store.set(zKey(), zTotal); pipZCount = 0; pipZAt = 0; }
      pipRender(); return true;
    }
    return false;
  }
  // أول مرة تفتح النافذة: 3 نصايح سريعة
  const PIP_TIPS = [['👋', 'دي النافذة العائمة', 'هتفضل فوق أي برنامج، وطول ما هي ظاهرة الشاشة مش هتقفل.'], ['🫧', 'فقاعة صغيرة', 'دوس «فقاعة» تحت وهتبقى دايرة صغيرة عليها رقم باللي جاي قريب. دوس عليها ترجع كبيرة.<br>اسحبها للركن اللي يريحك… Chrome هيفتكر مكانها المرة الجاية.'], ['🎯', 'وحاجات تانية', '«تركيز» يخبّي كل حاجة، و🌓 يغيّر الثيم، ودوس على الذكر 📿 يعدّ معاك. ولو افتكرت حاجة اكتبها في الخانة اللي تحت وهتتحفظ في النوت 💡'], ['⬇️', 'لو نزّلت ملف', 'والنافذة مفتوحة، دوس <b>Ctrl+J</b> عشان تفتح التحميلات في تاب عادي وتفتح منها الملف.']];
  let pipTourI = 0;
  function pipTourStep(i) {
    if (!pipWin) return; const el = pipWin.document.getElementById('pTour');
    if (i >= PIP_TIPS.length) { el.hidden = true; store.set('pipTourSeen', '1'); return; }
    pipTourI = i; const [ic, t, dsc] = PIP_TIPS[i];
    el.hidden = false; el.innerHTML = `<div class="pt-c"><div class="pi">${ic}</div><h3>${t}</h3><p>${dsc}</p><div class="pt-d">${PIP_TIPS.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div><button id="pTourN">${i === PIP_TIPS.length - 1 ? 'تمام 👍' : 'التالي'}</button>${i < PIP_TIPS.length - 1 ? '<button class="sk" id="pTourS">تخطي</button>' : ''}</div>`;
  }
  function pipQuickAdd(v) {
    const first = v.split('\n')[0], title = first.length > 50 ? first.slice(0, 50).replace(/\s+\S*$/, '') + '…' : first;
    const n = { id: uid(), title, html: first.length > 50 || v.includes('\n') ? '<p>' + esc(v).replace(/\n/g, '<br>') + '</p>' : '', color: N_COLORS[0], pinned: false, created: Date.now(), upd: Date.now() };
    notes.unshift(n); saveNotes(); renderNotes();
    pipAlerts = [{ cat: 'saved', title: '💡 اتحفظت في النوت', body: title, at: Date.now() }]; pipSig.alert = null; pipRender();
  }

  async function openPip() {
    if (!active) await start();
    if (hasDocPip) {
      try {
        if (pipWin) { pipWin.focus(); return; }
        { const sz = pipCfg().open === 'bubble' ? PIP_BUB_GET() : PIP_FULL_GET(); pipWin = await documentPictureInPicture.requestWindow({ width: sz[0], height: sz[1] }); }
        const d = pipWin.document; d.title = 'Keep Awake';
        document.querySelectorAll('link[href*="fonts.googleapis"]').forEach(l => d.head.append(l.cloneNode()));
        { const l = d.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Amiri:wght@700&display=swap'; d.head.append(l); }
        const st = d.createElement('style'); st.textContent = PIP_CSS; d.head.append(st);
        d.body.innerHTML = `<div class="deco" id="pDeco"></div>
          <div class="top"><div class="clk"><b id="pT"></b><small id="pD"></small></div><div style="display:flex;align-items:center"><div class="live" id="pL"><i></i><span id="pLt"></span></div></div></div>
          <div class="foct" id="pFocT" hidden></div>
          <div class="ov" id="pOv" hidden></div>
          <div class="sign" id="pSign" hidden></div>
          <div class="alert" id="pA" hidden></div>
          <div class="card ims-c" id="pIms" hidden></div>
          <div class="card" id="pPr"><div class="np" id="pNp"><div><div class="nm" id="pN"></div><div class="at" id="pNa"></div></div><div class="cd" id="pC"></div></div><div class="bar"><i id="pB"></i></div><div class="pl" id="pPl"></div></div>
          <div class="card pin" id="pP" hidden></div>
          <div class="card wx-c" id="pW" hidden></div>
          <div class="card zk zk-c" id="pZ" title="دوس للعدّ"><span class="zh">📿</span><div class="zt" id="pZt"></div><div class="zf" id="pZf"></div><span class="zc" id="pZc"></span></div>
          <div class="qa" id="pQa"><input id="pQi" placeholder="💡 افتكرت حاجة؟ اكتبها هنا… وهتتحفظ في النوت" maxlength="400"></div>
          <div class="cloud" id="pCl" hidden></div>
          <div class="tb"><button id="pMin" title="صغّرها لفقاعة صغيرة"><i>🫧</i><span>فقاعة</span></button><button id="pFoc" title="خبّي كل حاجة وركّز"><i>🎯</i><span>تركيز</span></button><button id="pTheme" title="فاتح / غامق"><i>🌓</i><span>الثيم</span></button><button id="pBack" title="ارجع للصفحة"><i>↩</i><span>الصفحة</span></button><button id="pStop" class="stop" title="وقّف منع القفل"><i>⏹</i><span>وقّف</span></button></div>
          <div class="ptour" id="pTour" hidden></div>
          <div class="bub" id="pBubW"><div class="bgar" id="pBg"></div><button class="orb" id="pOrb" title="افتح النافذة"><span class="oe" id="pOe"></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><g class="lid"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/></g></svg><span class="bd" id="pBd" hidden></span></button><div class="bt" id="pBt"></div><button class="seen" id="pSeen" hidden title="قريت… شيل الرقم"><span class="sx">✓</span><span class="sl"> قريت</span></button><button class="bth" id="pTheme2" title="فاتح / غامق">🌓</button></div>
          <div class="bcl" id="pBcl" hidden></div>`;
        d.addEventListener('click', e => {
          const id = e.target.closest('button') && e.target.closest('button').id;
          if (pipClick(id, e, d)) return;
          if (id === 'pBack') { window.focus(); pipWin && pipWin.close(); }
          else if (id === 'pStop') { stop(); pipWin && pipWin.close(); }
          else if (id === 'pMin') { pipRet = false; pipSetBubble(true, true); }
          else if (id === 'pOrb') { pipRet = pipHasAction(new Date()); pipSetBubble(false, true); }
          else if (id === 'pAx') { pipAlerts = []; pipSig.alert = null; pipRender(); }
          else if (id === 'pPx') { pipPinSet(null); }
          else if (id === 'pPc') { const p = pipPinGet(), t = p && tasks.find(x => x.id === p.id); if (t) { completeTask(t); pipSig.pin = null; pipRender(); } }
        });
        d.getElementById('pQi').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.value.trim()) { pipQuickAdd(e.target.value.trim()); e.target.value = ''; } });
        pipEyeNext = Date.now() + 20 * 60000; pipMsgNext = Date.now() + 90000;
        pipSig = {}; pipZAt = 0; pipBubble = pipCfg().open === 'bubble'; if (pipBubble) pipResize(...PIP_BUB_GET());
        // لما تغيّر المقاس بإيدك بنحفظه
        let rzT = 0; pipWin.addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(() => { if (!pipWin || pipGrow || Date.now() - pipResizing < 1200) return; const w = pipWin.innerWidth, h = pipWin.innerHeight, small = pipBubble || w < 220 || h < 230; store.set(small ? 'pipBubSize' : 'pipFullSize', JSON.stringify([w, h])); }, 700); });
        pipTimer = pipWin.setInterval(pipRender, 1000);
        // الماوس خرج من النافذة كلها؟ فكّ أي سحابة واقفة
        pipWin.document.documentElement.addEventListener('mouseleave', () => { if (pipMsg && pipMsg.hold) { pipMsg.hold = 0; pipMsg.until = Math.max(pipMsg.until, Date.now() + 3000); if (pipCloudAnim) try { pipCloudAnim.play(); } catch (e) {} } });
        pipWin.addEventListener('blur', () => { if (pipMsg && pipMsg.hold) { pipMsg.hold = 0; pipMsg.until = Math.max(pipMsg.until, Date.now() + 3000); } });
        pipWin.addEventListener('pagehide', () => { try { pipLock && pipLock.release(); } catch (e) {} pipLock = null; pipWin = null; renderPipBtn(); if (window.__updPending) { window.__updPending = false; setTimeout(() => checkUpdate(false), 1200); } });
        d.addEventListener('visibilitychange', () => { if (pipWin && d.visibilityState === 'visible') pipLockOn(); });
        await pipLockOn(); pipRender(); renderPipBtn();
        if (!store.get('pipTourSeen') && !pipBubble) pipTourStep(0);
        toast('📌 النافذة العائمة شغالة… حطها في أي ركن وافتح الـ PDF براحتك', 5000);
      } catch (e) { console.warn('pip', e); pipWin = null; toast('😕 مقدرتش أفتح النافذة العائمة'); }
      return;
    }
    // بديل للبراوزرات اللي مش بتدعم النافذة: فيديو صغير فيه الساعة والصلاة
    if (hasVidPip) {
      try {
        if (document.pictureInPictureElement) { await document.exitPictureInPicture(); return; }
        const c = document.createElement('canvas'); c.width = 480; c.height = 270;
        const cx = c.getContext('2d');
        const draw = () => {
          const now = new Date(), P = prayers.length ? nextPrayerInfo(now) : null, g = cx.createLinearGradient(0, 0, 480, 270);
          g.addColorStop(0, '#2b2660'); g.addColorStop(1, '#0f1022'); cx.fillStyle = g; cx.fillRect(0, 0, 480, 270); cx.textAlign = 'center';
          cx.fillStyle = '#9b95ff'; cx.font = 'bold 64px Cairo, sans-serif'; cx.fillText(now.toLocaleTimeString('ar-EG-u-nu-latn', { hour: 'numeric', minute: '2-digit' }), 240, 105);
          if (P) { const m = Math.round((P.next.time - now) / 60000); cx.fillStyle = '#dfe'; cx.font = 'bold 26px Cairo, sans-serif'; cx.fillText(`${P.next.icon} ${P.next.name} بعد ${m >= 60 ? Math.floor(m / 60) + ' س ' + (m % 60) + ' د' : m + ' د'}`, 240, 165); }
          if (zList[zIdx]) { cx.fillStyle = '#aab'; cx.font = '20px Cairo, sans-serif'; cx.fillText(zList[zIdx].t.slice(0, 40), 240, 220); }
        };
        draw(); clearInterval(pipTimer); pipTimer = setInterval(draw, 1000);
        pipVid = document.createElement('video'); pipVid.muted = true; pipVid.playsInline = true; pipVid.srcObject = c.captureStream(1);
        pipVid.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;bottom:0;left:0'; document.body.append(pipVid);
        await pipVid.play(); await pipVid.requestPictureInPicture();
        pipVid.addEventListener('leavepictureinpicture', () => { clearInterval(pipTimer); pipVid.remove(); pipVid = null; renderPipBtn(); });
        renderPipBtn(); toast('📌 الساعة العائمة شغالة', 4000);
      } catch (e) { toast('😕 البراوزر ده مش بيدعم النافذة العائمة'); }
    }
  }
  function renderPipBtn() {
    const b = $('pipBtn'); if (!b) return;
    b.hidden = !(hasDocPip || hasVidPip);
    b.classList.toggle('on', !!(pipWin || pipVid));
    b.title = pipWin || pipVid ? 'النافذة العائمة شغالة' : 'نافذة عائمة فوق أي برنامج (عشان الشاشة متقفلش وإنت بتقرا PDF مثلاً)';
  }
  $('pipBtn').addEventListener('click', openPip);
  renderPipBtn();
  // لو صغّرت الصفحة والعين شغالة: نفكرك بالنافذة العائمة (مرة في اليوم)
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && pipWin && pipCfg().cor) { try { pipWin.close(); } catch (e) {} toast('🙈 قفلت النافذة العائمة عشان إنت هنا… دوس 📌 لما تحتاجها', 5000); }
    if (document.hidden && active && !pipWin && !pipVid && (hasDocPip || hasVidPip)) {
      const k = 'pipHint-' + dayKey(new Date());
      if (!store.get(k)) { store.set(k, '1'); notify('rem', '👁 الشاشة ممكن تقفل', 'المرة الجاية دوس 📌 "نافذة عائمة" وهتفضل صاحية وإنت شغال في أي برنامج', { tag: 'pip' }); }
    }
  });
  // تثبيت نوت أو مهمة في النافذة (واحدة بس)
  function togglePipPin(t, id) {
    const cur = pipPinGet();
    if (cur && cur.t === t && cur.id === id) { pipPinSet(null); toast('اتشالت من النافذة العائمة'); return false; }
    pipPinSet({ t, id }); toast('📌 هتظهر في النافذة العائمة' + (cur ? ' (بدل اللي كانت قبلها)' : ''));
    return true;
  }

  /* ========= جولة تعريفية في الصفحة ========= */
  const TOUR = [
    { el: '#awake', t: '👁 أهم زرار في الصفحة', d: 'دوس عليه والشاشة مش هتقفل طول ما الصفحة مفتوحة قدامك. ولو عملت ريفرش بيرجع شغال لوحده.' },
    { el: '#pipBtn', t: '📌 النافذة العائمة', d: 'هتشتغل في برنامج تاني (PDF، Word، اجتماع)؟ افتحها… هتفضل فوق أي برنامج والشاشة صاحية، وفيها الصلاة والأذكار والتنبيهات.' },
    { el: '#nextBox', t: '🕌 الصلاة الجاية', d: 'عدّاد للأذان الجاي ومواعيد اليوم حسب مكانك. الجرس 🔔 اللي جنبها بيشغّل صوت الأذان.' },
    { el: '.hero-col.hw', t: '🌤️ الطقس', d: 'الجو دلوقتي وكل ساعة، وتحت في الصفحة توقعات 14 يوم وهل اليوم ينفع خروج ولا لأ.' },
    { el: '#s-tasks', t: '✅ التذكيرات', d: 'اكتب زي ما بتتكلم: «اجتماع بكرة الساعة 10» وأنا هفهم الميعاد وأفكرك قبلها.' },
    { el: '#s-notes', t: '📝 النوت', d: 'اكتب براحتك: عناوين وألوان وقوايم وإيموجي، وتقدر تقفل أي نوت برقم سري 🔒 وتعمل تاجات زي #شغل.' },
    { el: '#remBell', t: '🔔 جاي قريب', d: 'كل اللي جاي خلال 24 ساعة: تذكيرات، مناسبات العيلة، الفطار في رمضان… والرقم الأحمر = حاجات النهارده.' },
    { el: '#sideNav', t: '🧭 التنقل السريع', d: 'دوسة واحدة توديك لأي قسم في الصفحة.' },
    { el: '#setBtn', t: '⚙️ الإعدادات', d: 'اسمك، تسجيل الدخول بجوجل عشان بياناتك تتحفظ على Drive وتلاقيها على أي جهاز، الإشعارات، الهجري، ومناسبات العيلة.' },
    { el: '#themeBtn', t: '🌙 فاتح ولا غامق؟', d: 'غيّر شكل الصفحة على مزاجك.' }
  ];
  let tourI = -1, tourList = [];
  const visibleEl = sel => { const e = document.querySelector(sel); if (!e || e.hidden) return null; const r = e.getBoundingClientRect(); return r.width && r.height && getComputedStyle(e).display !== 'none' ? e : null; };
  function tourCard(html, center) {
    const tip = $('trTip'); tip.innerHTML = html; tip.className = 'tr-tip' + (center ? ' center' : '');
    tip.style.animation = 'none'; void tip.offsetWidth; tip.style.animation = '';
  }
  function offerTour(force) {
    if (!force && (store.get('tourSeen') || !store.get('nick'))) return;
    if (!force && (!$('setModal').hidden || !$('mornModal').hidden || !$('famPop').hidden)) { setTimeout(() => offerTour(false), 3000); return; }
    tourList = TOUR.filter(s => visibleEl(s.el));
    $('tour').hidden = false; document.body.classList.add('touring');
    const h = $('trHole'); h.style.cssText = `left:${innerWidth / 2}px;top:${innerHeight / 2}px;width:0;height:0`;
    tourCard(`<div class="tr-big">👋</div><h3>أهلاً يا ${esc(NICK)}!</h3><p>تحب أفرّجك على الصفحة في نص دقيقة؟ هتعرف كل حاجة فيها بتعمل إيه.</p>
      <div class="tr-acts"><button class="tr-btn pri" data-tr="go">يلا نبدأ 🚀</button><button class="tr-btn" data-tr="skip">مش دلوقتي</button></div>`, true);
  }
  function tourShow(i) {
    tourI = i; const s = tourList[i]; if (!s) return tourEnd(true);
    const el = document.querySelector(s.el), r0 = el.getBoundingClientRect(), fixed = getComputedStyle(el).position === 'fixed' || el.closest('.side-nav, .awake');
    if (!fixed && (r0.top < 70 || r0.bottom > innerHeight - 160)) scrollTo({ top: scrollY + r0.top - Math.max(80, (innerHeight - Math.min(r0.height, innerHeight * .5)) / 2 - 60), behavior: 'smooth' });
    setTimeout(() => tourPlace(), fixed ? 30 : 480);
  }
  function tourPlace() {
    const s = tourList[tourI]; if (!s) return;
    const el = document.querySelector(s.el); if (!el) return;
    const r = el.getBoundingClientRect(), pad = 8, h = $('trHole');
    const top = Math.max(6, r.top - pad), height = Math.min(r.height + pad * 2, innerHeight - top - 6);
    h.style.cssText = `left:${r.left - pad}px;top:${top}px;width:${r.width + pad * 2}px;height:${height}px;border-radius:${Math.min(24, (r.height + pad * 2) / 2)}px`;
    tourCard(`<div class="tr-step">${tourI + 1} من ${tourList.length}</div><h3>${s.t}</h3><p>${s.d}</p>
      <div class="tr-dots">${tourList.map((_, k) => `<i class="${k === tourI ? 'on' : k < tourI ? 'past' : ''}"></i>`).join('')}</div>
      <div class="tr-acts"><button class="tr-btn pri" data-tr="next">${tourI === tourList.length - 1 ? 'خلصنا ✓' : 'التالي ←'}</button>${tourI ? '<button class="tr-btn" data-tr="prev">→ السابق</button>' : ''}<button class="tr-btn ghost" data-tr="skip">تخطي</button></div>`);
    const tip = $('trTip'), tw = Math.min(330, innerWidth - 24), th = tip.offsetHeight;
    let ty = top + height + 14, above = false;
    if (ty + th > innerHeight - 10) { ty = top - th - 14; above = true; }
    if (ty < 10) { ty = Math.min(innerHeight - th - 10, top + 20); }
    const tx = Math.max(12, Math.min(innerWidth - tw - 12, r.left + r.width / 2 - tw / 2));
    tip.style.cssText = `left:${tx}px;top:${ty}px;width:${tw}px`;
    tip.classList.toggle('above', above);
    tip.style.setProperty('--ax', `${Math.max(18, Math.min(tw - 18, r.left + r.width / 2 - tx))}px`);
  }
  function tourEnd(done) {
    store.set('tourSeen', '1'); tourI = -1;
    if (done) {
      const h = $('trHole'); h.style.cssText = `left:${innerWidth / 2}px;top:${innerHeight / 2}px;width:0;height:0`;
      tourCard(`<div class="tr-big">🎉</div><h3>كده إنت عارف كل حاجة!</h3><p>لو حبيت تشوف الجولة تاني: دوس <b>?</b> على الكيبورد أو من ⚙️ ← تفضيلات.</p><div class="tr-acts"><button class="tr-btn pri" data-tr="close">يلا بينا 💪</button></div>`, true);
      confetti(60); return;
    }
    $('tour').hidden = true; document.body.classList.remove('touring');
  }
  $('tour').addEventListener('click', e => {
    const a = e.target.closest('[data-tr]')?.dataset.tr; if (!a) return;
    if (a === 'go') tourShow(0);
    else if (a === 'next') tourI >= tourList.length - 1 ? tourEnd(true) : tourShow(tourI + 1);
    else if (a === 'prev') tourShow(Math.max(0, tourI - 1));
    else if (a === 'skip') { tourEnd(false); toast('تمام 👌 الجولة موجودة في ⚙️ ← تفضيلات أو بزرار ?'); }
    else if (a === 'close') { $('tour').hidden = true; document.body.classList.remove('touring'); }
  });
  addEventListener('resize', () => { if (tourI >= 0) tourPlace(); });
  addEventListener('scroll', () => { if (tourI >= 0) { clearTimeout(window.__trs); window.__trs = setTimeout(tourPlace, 80); } }, { passive: true });
  document.addEventListener('keydown', e => {
    if ($('tour').hidden) { if (e.key === '?' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName) && !document.activeElement.isContentEditable) offerTour(true); return; }
    if (e.key === 'Escape') tourEnd(false);
    else if (tourI >= 0 && e.key === 'ArrowLeft') tourI >= tourList.length - 1 ? tourEnd(true) : tourShow(tourI + 1);
    else if (tourI >= 0 && e.key === 'ArrowRight' && tourI > 0) tourShow(tourI - 1);
  });
  $('tourBtn').addEventListener('click', () => { closeSettings(); setTimeout(() => offerTour(true), 400); });
  setTimeout(() => offerTour(false), 4500);

  /* ========= سحب المهام: يمين = بكرة، شمال = خلصت ========= */
  function postponeTask(t, quiet) {
    const d = new Date(), tm = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 9, 0);
    if (t.when) { const w = new Date(t.when); tm.setHours(w.getHours(), w.getMinutes(), 0, 0); if (t.when > Date.now()) tm.setTime(t.when + DAYMS); }
    t.when = tm.getTime(); t.fired = false; t.snoozeAt = null; t.upd = Date.now();
    if (!quiet) { saveTasks(); renderTasks(); toast(`⏭️ اتأجل لـ ${whenAr(t.when)}`, 5000); }
  }
  (() => {
    let sw = null;
    const list = $('tList');
    list.addEventListener('pointerdown', e => {
      const row = e.target.closest('.tk-row'); if (!row || row.classList.contains('editing') || e.target.closest('button') || e.button > 0) return;
      sw = { row, x: e.clientX, y: e.clientY, dx: 0, on: false, id: row.dataset.id };
    });
    addEventListener('pointermove', e => {
      if (!sw) return;
      const dx = e.clientX - sw.x, dy = e.clientY - sw.y;
      if (!sw.on) { if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { sw = null; return; } if (Math.abs(dx) < 10) return; sw.on = true; sw.row.classList.add('swiping'); try { sw.row.setPointerCapture(e.pointerId); } catch (er) {} }
      sw.dx = Math.max(-160, Math.min(160, dx));
      sw.row.style.transform = `translateX(${sw.dx}px)`;
      sw.row.classList.toggle('sw-r', sw.dx > 30); sw.row.classList.toggle('sw-l', sw.dx < -30);
      sw.row.classList.toggle('sw-go', Math.abs(sw.dx) > 90);
    });
    const end = () => {
      if (!sw) return; const s = sw; sw = null;
      if (!s.on) return;
      s.row.classList.remove('swiping');
      const t = tasks.find(x => x.id === s.id);
      const stop = ev => { ev.stopPropagation(); ev.preventDefault(); };
      list.addEventListener('click', stop, true); setTimeout(() => list.removeEventListener('click', stop, true), 300);
      if (!store.get('swHint')) { store.set('swHint', '1'); renderTasks(); }
      if (t && Math.abs(s.dx) > 90) {
        s.row.style.transition = 'transform .3s, opacity .3s'; s.row.style.transform = `translateX(${s.dx > 0 ? 420 : -420}px)`; s.row.style.opacity = '0';
        setTimeout(() => { if (s.dx > 0) postponeTask(t); else if (!t.done) completeTask(t); else renderTasks(); }, 260);
      } else { s.row.style.transition = 'transform .35s cubic-bezier(.3,1.5,.5,1)'; s.row.style.transform = ''; setTimeout(() => { s.row.style.transition = ''; s.row.classList.remove('sw-r', 'sw-l', 'sw-go'); }, 360); }
    };
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
  })();
  // آخر اليوم: المهام اللي مخلصتش… ننقلها لبكرة؟
  function endOfDayCheck() {
    const d = new Date(); if (d.getHours() < 21) return;
    const k = 'eod-' + dayKey(d); if (store.get(k)) return;
    const left = tasks.filter(t => !t.done && !t.repeat && t.when && t.when < Date.now() && sameDay(new Date(t.when), d));
    if (!left.length) return;
    store.set(k, '1');
    const n = left.length, msg = n === 1 ? `فاضلك تذكير مخلصش: «${left[0].title}»` : `عندك ${n} تذكيرات مخلصوش النهارده`;
    notify('rem', '🌙 قبل ما اليوم يخلص', msg + '… أنقلهم لبكرة؟', { tag: 'eod' });
    toast(`🌙 ${msg}… أنقلهم لبكرة؟`, 20000, { label: 'انقلهم لبكرة ⏭️', fn: () => { left.forEach(t => postponeTask(t, true)); saveTasks(); renderTasks(); toast(`✓ ${n === 1 ? 'اتنقل' : 'اتنقلوا'} لبكرة`); } });
  }
  const sameDay = (a, b) => a.toDateString() === b.toDateString();
  setInterval(endOfDayCheck, 60000); setTimeout(endOfDayCheck, 8000);

  /* ========= دعاء اليوم ========= */
  const DUAS = [
    'اللهم إني أسألك علماً نافعاً، ورزقاً طيباً، وعملاً متقبلاً',
    'ربنا آتنا في الدنيا حسنة، وفي الآخرة حسنة، وقنا عذاب النار',
    'اللهم أعني على ذكرك وشكرك وحسن عبادتك',
    'يا مقلب القلوب ثبت قلبي على دينك',
    'اللهم إني أعوذ بك من الهم والحزن، والعجز والكسل',
    'اللهم اكفني بحلالك عن حرامك، وأغنني بفضلك عمن سواك',
    'رب اشرح لي صدري، ويسر لي أمري',
    'اللهم بارك لنا في يومنا هذا، واجعله يوماً سعيداً',
    'اللهم إنك عفو تحب العفو فاعف عني',
    'رب اغفر لي ولوالدي، رب ارحمهما كما ربياني صغيراً',
    'اللهم اجعل القرآن ربيع قلبي، ونور صدري، وجلاء حزني',
    'حسبي الله لا إله إلا هو، عليه توكلت وهو رب العرش العظيم',
    'اللهم إني أسألك العفو والعافية في الدنيا والآخرة',
    'ربنا هب لنا من أزواجنا وذرياتنا قرة أعين',
    'اللهم أصلح لي ديني الذي هو عصمة أمري، وأصلح لي دنياي التي فيها معاشي',
    'اللهم لا سهل إلا ما جعلته سهلاً، وأنت تجعل الحزن إذا شئت سهلاً',
    'رب زدني علماً',
    'اللهم إني أسألك الهدى والتقى، والعفاف والغنى',
    'يا حي يا قيوم برحمتك أستغيث، أصلح لي شأني كله',
    'اللهم اجعل خير عمري آخره، وخير عملي خواتمه',
    'رب أوزعني أن أشكر نعمتك التي أنعمت عليّ وعلى والديّ',
    'اللهم ارزقني حبك، وحب من يحبك، وحب عمل يقربني إلى حبك',
    'اللهم إني توكلت عليك، فلا تكلني إلى نفسي طرفة عين',
    'ربنا لا تزغ قلوبنا بعد إذ هديتنا، وهب لنا من لدنك رحمة',
    'اللهم اغفر لي ذنبي كله، دقه وجله، وأوله وآخره',
    'اللهم ارزقني رزقاً حلالاً واسعاً، واجعلني من الشاكرين',
    'رب إني لما أنزلت إليّ من خير فقير',
    'اللهم احفظ أهلي وأحبابي، واجمعنا على خير',
    'لا إله إلا أنت سبحانك إني كنت من الظالمين',
    'اللهم اجعلني من التوابين، واجعلني من المتطهرين',
    'اللهم إني أسألك الجنة وما قرب إليها من قول أو عمل'
  ];
  const duaToday = () => { const d = new Date(), doy = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / DAYMS); return DUAS[doy % DUAS.length]; };

  /* ========= تخصيص الصفحة: رتّب وخبّي الأقسام ========= */
  const LAY_IDS = { 's-azkar': '📿 الأذكار', 's-tasks': '🔔 التذكيرات', 's-notes': '📝 النوت', 's-fc': '🌦️ الطقس 14 يوم', 's-hol': '🏖️ الإجازات', 's-fam': '💝 مناسباتك', 's-day': '✨ النهارده' };
  const layGet = () => { try { return JSON.parse(store.get('layout') || 'null'); } catch (e) { return null; } };
  function layApply() {
    const L = layGet(), main = document.querySelector('.col-main'), side = document.querySelector('.col-side');
    if (!main || !side) return;
    if (L) {
      (L.main || []).forEach(id => { const el = $(id); if (el) main.append(el); });
      (L.side || []).forEach(id => { const el = $(id); if (el) side.append(el); });
    }
    const hid = (L && L.hidden) || [];
    Object.keys(LAY_IDS).forEach(id => { const el = $(id); if (el) el.classList.toggle('lay-off', hid.includes(id)); const nb = document.querySelector(`.nav-i[data-t="${id}"]`); if (nb) nb.classList.toggle('lay-off', hid.includes(id)); });
  }
  function laySave() {
    const ids = sel => [...document.querySelectorAll(sel + ' > section')].map(e => e.id).filter(id => LAY_IDS[id]);
    const hidden = Object.keys(LAY_IDS).filter(id => $(id) && $(id).classList.contains('lay-off'));
    store.set('layout', JSON.stringify({ main: ids('.col-main'), side: ids('.col-side'), hidden })); settingsChanged();
  }
  let layOn = false, layDrag = null;
  function layEdit(on) {
    layOn = on; document.body.classList.toggle('lay-edit', on); $('layBar').hidden = !on;
    Object.keys(LAY_IDS).forEach(id => {
      const el = $(id); if (!el) return;
      el.querySelector(':scope > .lay-ctl')?.remove();
      el.draggable = on;
      if (!on) return;
      const c = document.createElement('div'); c.className = 'lay-ctl';
      c.innerHTML = `<span class="lay-h" title="اسحب">⠿</span><b>${LAY_IDS[id]}</b><button data-l="up" title="لفوق">⬆</button><button data-l="down" title="لتحت">⬇</button><button data-l="col" title="العمود التاني">⇄</button><button data-l="eye" title="اظهر / اخفي">${el.classList.contains('lay-off') ? '🙈' : '👁'}</button>`;
      el.prepend(c);
    });
    if (on) { toast('✏️ اسحب الأقسام أو استخدم الأسهم… ودوس 👁 عشان تخفي أي قسم', 6000); scrollTo({ top: document.querySelector('.cols, .col-main').getBoundingClientRect().top + scrollY - 80, behavior: 'smooth' }); }
    else { laySave(); layApply(); toast('✓ اتحفظ ترتيب الصفحة'); }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('.lay-ctl button'); if (!b) return;
    const sec = b.closest('section'), a = b.dataset.l;
    if (a === 'up' && sec.previousElementSibling) sec.parentNode.insertBefore(sec, sec.previousElementSibling);
    else if (a === 'down' && sec.nextElementSibling) sec.parentNode.insertBefore(sec.nextElementSibling, sec);
    else if (a === 'col') (sec.parentNode.classList.contains('col-main') ? document.querySelector('.col-side') : document.querySelector('.col-main')).append(sec);
    else if (a === 'eye') { sec.classList.toggle('lay-off'); b.textContent = sec.classList.contains('lay-off') ? '🙈' : '👁'; }
    sec.classList.remove('lay-bump'); void sec.offsetWidth; sec.classList.add('lay-bump');
    if (a !== 'eye') sec.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
  document.addEventListener('dragstart', e => { if (!layOn) return; const s = e.target.closest && e.target.closest('section'); if (!s || !LAY_IDS[s.id]) return; layDrag = s; s.classList.add('lay-drag'); e.dataTransfer.effectAllowed = 'move'; });
  document.addEventListener('dragover', e => {
    if (!layOn || !layDrag) return; e.preventDefault();
    const over = e.target.closest && e.target.closest('.col-main > section, .col-side > section');
    const col = e.target.closest && e.target.closest('.col-main, .col-side');
    if (over && over !== layDrag && LAY_IDS[over.id]) { const r = over.getBoundingClientRect(); over.parentNode.insertBefore(layDrag, e.clientY < r.top + r.height / 2 ? over : over.nextElementSibling); }
    else if (col && !over) col.append(layDrag);
  });
  document.addEventListener('dragend', () => { if (layDrag) { layDrag.classList.remove('lay-drag'); layDrag = null; } });
  $('layDone').addEventListener('click', () => layEdit(false));
  $('layReset').addEventListener('click', () => { store.set('layout', ''); settingsChanged(); location.reload(); });
  $('layBtn').addEventListener('click', () => { closeSettings(); setTimeout(() => layEdit(true), 350); });
  layApply();

  /* ========= شير النوت كصورة ========= */
  async function noteImage(title, text, color, tags) {
    try { await document.fonts.ready; } catch (e) {}
    const W = 1080, P = 84, c = document.createElement('canvas'), cx = c.getContext('2d');
    const font = (w, s) => `${w} ${s}px Cairo, 'Segoe UI', sans-serif`;
    cx.direction = 'rtl';
    const wrap = (txt, f, maxW) => { cx.font = f; const out = []; txt.split('\n').forEach(par => { if (!par.trim()) { out.push(''); return; } let line = ''; par.split(/\s+/).forEach(w => { const t = line ? line + ' ' + w : w; if (cx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }); out.push(line); }); return out; };
    const tl = title ? wrap(title, font(800, 58), W - P * 2) : [], bl = wrap(text.slice(0, 1400), font(500, 38), W - P * 2).slice(0, 26);
    const H = Math.max(760, P * 2 + 120 + tl.length * 80 + (tl.length ? 30 : 0) + bl.length * 64 + (tags.length ? 90 : 0) + 150);
    c.width = W; c.height = H; cx.direction = 'rtl'; // تغيير المقاس بيرجّع الإعدادات، فبنرجّع الاتجاه
    const g = cx.createLinearGradient(0, 0, W, H); g.addColorStop(0, color); g.addColorStop(1, shade(color, -28)); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    // دواير ديكور
    cx.globalAlpha = .12; cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(W - 60, 80, 220, 0, 7); cx.fill(); cx.beginPath(); cx.arc(80, H - 60, 160, 0, 7); cx.fill(); cx.globalAlpha = 1;
    // الكارت
    const cxp = 44, cy = 44, cw = W - 88, ch = H - 190; cx.fillStyle = 'rgba(255,255,255,.94)'; rr(cx, cxp, cy, cw, ch, 44); cx.fill();
    cx.textAlign = 'right'; cx.textBaseline = 'top'; let y = cy + 60; const xr = W - P;
    cx.fillStyle = color; cx.font = font(800, 30); cx.fillText('📝 نوت', xr, y); y += 70;
    cx.fillStyle = '#1d1b3a'; cx.font = font(800, 58); tl.forEach(l => { cx.fillText(l, xr, y); y += 80; }); if (tl.length) y += 30;
    cx.fillStyle = '#3c3a5c'; cx.font = font(500, 38); bl.forEach(l => { cx.fillText(l, xr, y); y += 64; });
    if (tags.length) { y += 24; let x = xr; cx.font = font(700, 30); tags.forEach(t => { const s = '#' + t, w = cx.measureText(s).width + 36; cx.fillStyle = shade(color, 70); rr(cx, x - w, y, w, 52, 26); cx.fill(); cx.fillStyle = shade(color, -40); cx.fillText(s, x - 18, y + 8); x -= w + 12; }); }
    cx.textAlign = 'center'; cx.fillStyle = 'rgba(255,255,255,.92)'; cx.font = font(700, 30);
    cx.fillText(new Date().toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }), W / 2 + 120, H - 118);
    cx.font = font(600, 26); cx.fillStyle = 'rgba(255,255,255,.85)'; cx.fillText('اتعملت بـ ❤️ و☕ على يد مصطفى أكرم (درش)', W / 2, H - 66);
    cx.direction = 'ltr'; cx.font = font(700, 30); cx.fillStyle = 'rgba(255,255,255,.92)'; cx.fillText('Keep Awake  •', W / 2 - 130, H - 118);
    return new Promise(r => c.toBlob(r, 'image/png'));
  }
  function rr(cx, x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
  function shade(hex, p) { let c = (hex || '#6c63ff').replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); const n = parseInt(c, 16), f = v => Math.max(0, Math.min(255, Math.round(v + (p > 0 ? (255 - v) * p / 100 : v * p / 100)))); return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map(v => v.toString(16).padStart(2, '0')).join(''); }

  /* ========= صور للمشاركة: الإمساكية والإجازات (فيها لينك + QR للصفحة) ========= */
  const SITE_URL = 'https://mostafaakram.github.io/keep-awake/';
  let qrReady = null;
  const loadQR = () => qrReady || (qrReady = new Promise(res => { if (window.qrcode) return res(); const sc = document.createElement('script'); sc.src = 'assets/js/qr.min.js'; sc.onload = res; sc.onerror = () => { qrReady = null; res(); }; document.head.append(sc); setTimeout(res, 6000); }));
  const cfont = (w, s) => `${w} ${s}px Cairo, 'Segoe UI', sans-serif`;
  function drawQR(cx, text, x, y, size) {
    const q = qrcode(0, 'M'); q.addData(text); q.make();
    const n = q.getModuleCount(), cell = size / (n + 2);
    cx.fillStyle = '#fff'; rr(cx, x, y, size, size, 18); cx.fill();
    cx.fillStyle = '#1b1446';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) cx.fillRect(x + (c + 1) * cell, y + (r + 1) * cell, Math.ceil(cell), Math.ceil(cell));
  }
  // الفوتر: QR + اللينك + اسمك
  function drawShareFooter(cx, W, H, link, label) {
    const fy = H - 230;
    cx.fillStyle = 'rgba(255,255,255,.1)'; rr(cx, 40, fy, W - 80, 190, 30); cx.fill();
    try { drawQR(cx, link, W - 40 - 30 - 150, fy + 20, 150); } catch (e) { cx.fillStyle = '#fff'; rr(cx, W - 40 - 30 - 150, fy + 20, 150, 150, 18); cx.fill(); cx.font = '80px serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('🔗', W - 40 - 30 - 75, fy + 95); }
    cx.direction = 'rtl'; cx.textAlign = 'right'; cx.textBaseline = 'top';
    const tx = W - 40 - 30 - 150 - 28;
    cx.fillStyle = '#fff'; cx.font = cfont(800, 32); cx.fillText(label, tx, fy + 30);
    cx.fillStyle = '#ffd277'; cx.font = cfont(700, 26); cx.direction = 'ltr'; cx.textAlign = 'right'; cx.fillText(link.replace('https://', ''), tx, fy + 82);
    cx.direction = 'rtl'; cx.fillStyle = 'rgba(255,255,255,.75)'; cx.font = cfont(600, 24); cx.fillText('اتعملت بـ ❤️ و☕ على يد مصطفى أكرم (درش)', tx, fy + 128);
  }
  function drawStars(cx, W, H, n) { for (let i = 0; i < n; i++) { cx.globalAlpha = .2 + Math.random() * .6; cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(Math.random() * W, Math.random() * H * .9, Math.random() * 2.2 + .4, 0, 7); cx.fill(); } cx.globalAlpha = 1; }
  function drawFlag(cx, x, y, w) { const h = w * 2 / 3; cx.save(); rr(cx, x, y, w, h, 6); cx.clip(); cx.fillStyle = '#ce1126'; cx.fillRect(x, y, w, h / 3); cx.fillStyle = '#fff'; cx.fillRect(x, y + h / 3, w, h / 3); cx.fillStyle = '#000'; cx.fillRect(x, y + 2 * h / 3, w, h / 3); cx.fillStyle = '#c09300'; cx.beginPath(); cx.arc(x + w / 2, y + h / 2, h / 9, 0, 7); cx.fill(); cx.restore(); }
  // بنعرض الصورة الأول، وإنت تختار: تنزّلها، تنسخها، أو تشيرها (كل زرار دوسة منك عشان البراوزر يسمح)
  let shotBlob = null, shotName = '', shotTitle = '', shotUrl = '';
  function shareImage(blob, name, title) {
    shotBlob = blob; shotName = (name || 'صورة').replace(/[\\/:*?"<>|]/g, '') + '.png'; shotTitle = title || name;
    if (shotUrl) URL.revokeObjectURL(shotUrl); shotUrl = URL.createObjectURL(blob);
    $('shotImg').src = shotUrl; $('shotTitle').textContent = shotTitle;
    const f = new File([blob], shotName, { type: 'image/png' });
    $('shotShare').hidden = !(navigator.canShare && navigator.canShare({ files: [f] }));
    $('shotCopy').hidden = !(navigator.clipboard && window.ClipboardItem);
    $('shotModal').hidden = false;
  }
  $('shotX').addEventListener('click', () => { $('shotModal').hidden = true; });
  $('shotDl').addEventListener('click', () => { const a = document.createElement('a'); a.href = shotUrl; a.download = shotName; document.body.append(a); a.click(); a.remove(); toast('⬇️ الصورة نزلت… هتلاقيها في التحميلات (Ctrl+J)', 5000); });
  $('shotCopy').addEventListener('click', async () => { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': shotBlob })]); toast('📋 اتنسخت… افتح واتساب واعمل Ctrl+V', 5000); } catch (e) { toast('😕 النسخ منفعش… نزّلها أحسن'); } });
  $('shotShare').addEventListener('click', async () => { try { await navigator.share({ files: [new File([shotBlob], shotName, { type: 'image/png' })], title: shotTitle }); } catch (e) { if (e.name !== 'AbortError') toast('😕 الشير منفعش… نزّلها أحسن'); } });

  async function imsakiyaImage() {
    const R = ramadanInfo(); if (!R) throw new Error('noR');
    if (!imsData) await loadImsakiya();
    if (!imsData) throw new Error('noData');
    await loadQR();
    const W = 1080, rowH = 50, top = 330, rows = R.len, H = top + 70 + rows * rowH + 110 + 270;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const cx = c.getContext('2d'); cx.direction = 'rtl';
    const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#120c33'); g.addColorStop(.5, '#24165a'); g.addColorStop(1, '#3a1f6b'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    drawStars(cx, W, H, 90);
    // هلال
    cx.fillStyle = '#ffd277'; cx.beginPath(); cx.arc(110, 90, 54, 0, 7); cx.fill(); cx.fillStyle = '#140e38'; cx.beginPath(); cx.arc(132, 74, 50, 0, 7); cx.fill();
    // فوانيس متعلقة
    cx.font = '44px serif'; cx.textAlign = 'center'; cx.textBaseline = 'top';
    [[W - 70, 0, 80], [W - 160, 0, 40], [W - 250, 0, 70], [300, 0, 30], [380, 0, 70]].forEach(([x, , l]) => { cx.strokeStyle = 'rgba(255,210,119,.5)'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x, l); cx.stroke(); cx.fillText('🏮', x, l); });
    cx.textAlign = 'center'; cx.fillStyle = '#ffd277'; cx.font = cfont(800, 64); cx.fillText(`إمساكية رمضان ${R.year} هـ`, W / 2, 150);
    cx.fillStyle = 'rgba(255,255,255,.85)'; cx.font = cfont(600, 30); cx.fillText(`${R.start.getFullYear()} م • حسب توقيت ${cityLabel} • رمضان كريم 🌙`, W / 2, 238);
    // الجدول
    const cols = [['رمضان', 90], ['اليوم', 150], ['التاريخ', 110], ['الإمساك', 120], ['الفجر', 115], ['الظهر', 115], ['العصر', 115], ['المغرب', 125], ['العشاء', 115]];
    const tw = cols.reduce((a, b) => a + b[1], 0), x0 = (W + tw) / 2;
    cx.fillStyle = 'rgba(255,255,255,.95)'; rr(cx, (W - tw) / 2 - 16, top - 10, tw + 32, 70 + rows * rowH + 20, 26); cx.fill();
    let x = x0; cx.font = cfont(800, 24); cx.textBaseline = 'middle';
    cols.forEach(([t, w], i) => { if (i === 7) { cx.fillStyle = '#ff9f43'; rr(cx, x - w + 4, top + 2, w - 8, 52, 12); cx.fill(); } cx.fillStyle = i === 7 ? '#fff' : '#3a1f6b'; cx.fillText(t, x - w / 2, top + 29); x -= w; });
    const today = noon(new Date());
    for (let i = 0; i < rows; i++) {
      const d = new Date(R.start.getTime() + i * DAYMS), key = `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`, t = imsData[key] || {}, y = top + 70 + i * rowH;
      const isT = d.toDateString() === today.toDateString();
      if (isT) { cx.fillStyle = 'rgba(108,99,255,.22)'; rr(cx, (W - tw) / 2 - 6, y, tw + 12, rowH, 10); cx.fill(); }
      else if (i >= 20) { cx.fillStyle = 'rgba(255,210,119,.22)'; cx.fillRect((W - tw) / 2, y, tw, rowH); }
      else if (i % 2) { cx.fillStyle = 'rgba(58,31,107,.06)'; cx.fillRect((W - tw) / 2, y, tw, rowH); }
      const vals = [String(i + 1), d.toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long' }), `${d.getDate()}/${d.getMonth() + 1}`, to12(t.Imsak), to12(t.Fajr), to12(t.Dhuhr), to12(t.Asr), to12(t.Maghrib), to12(t.Isha)];
      x = x0;
      vals.forEach((v, k) => { const w = cols[k][1]; cx.fillStyle = k === 7 ? '#e0700a' : k === 0 ? '#6c63ff' : '#2a2350'; cx.font = cfont(k === 0 || k === 7 || k === 3 ? 800 : 600, k === 1 ? 22 : 23); cx.fillText(v, x - w / 2, y + rowH / 2 + 1); x -= w; });
    }
    // العيد
    const ed = new Date(R.start.getTime() + R.len * DAYMS), et = imsData[`${pad(ed.getDate())}-${pad(ed.getMonth() + 1)}-${ed.getFullYear()}`];
    const ey = top + 70 + rows * rowH + 34;
    const eg = cx.createLinearGradient(0, ey, W, ey); eg.addColorStop(0, '#ff7ab6'); eg.addColorStop(1, '#ffb020'); cx.fillStyle = eg; rr(cx, 60, ey, W - 120, 64, 32); cx.fill();
    cx.fillStyle = '#fff'; cx.font = cfont(800, 27); cx.fillText(`🎉 عيد الفطر ${fullDate(ed)} • صلاة العيد حوالي ${et ? addMin(et.Sunrise, 25) : 'بعد الشروق بـ 25 دقيقة'}`, W / 2, ey + 33);
    drawShareFooter(cx, W, H, SITE_URL + '#ims', '📲 افتح الإمساكية أونلاين');
    return new Promise(r => c.toBlob(r, 'image/png'));
  }

  async function holidaysImage() {
    await loadQR();
    const list = getHolidays().filter(h => !h.past).slice(0, 16);
    const W = 1080, rowH = 118, top = 300, H = top + list.length * (rowH + 14) + 60 + 270;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const cx = c.getContext('2d'); cx.direction = 'rtl';
    const g = cx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0f3d73'); g.addColorStop(.55, '#4a3fc4'); g.addColorStop(1, '#7b3fc4'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) { cx.globalAlpha = .25; cx.fillStyle = ['#ffd277', '#ff7ab6', '#22c1c3', '#fff'][i % 4]; cx.save(); cx.translate(Math.random() * W, Math.random() * H); cx.rotate(Math.random() * 3); cx.fillRect(0, 0, 10, 4); cx.restore(); } cx.globalAlpha = 1;
    cx.textAlign = 'center'; cx.textBaseline = 'top';
    drawFlag(cx, W / 2 - 45, 60, 90);
    cx.fillStyle = '#fff'; cx.font = cfont(800, 58); cx.fillText('الإجازات الرسمية الجاية في مصر', W / 2, 140);
    const first = list[0], last = list[list.length - 1];
    cx.fillStyle = 'rgba(255,255,255,.8)'; cx.font = cfont(600, 28);
    if (first) cx.fillText(`من ${first.date.toLocaleDateString('ar-EG-u-nu-latn', { month: 'long', year: 'numeric' })} لـ ${last.date.toLocaleDateString('ar-EG-u-nu-latn', { month: 'long', year: 'numeric' })} 🏖️`, W / 2, 210);
    cx.fillStyle = 'rgba(255,255,255,.6)'; cx.font = cfont(600, 21); cx.fillText(`📅 الصورة دي اتعملت يوم ${new Date().toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}`, W / 2, 252);
    list.forEach((h, i) => {
      const y = top + i * (rowH + 14), xr = W - 60;
      cx.fillStyle = 'rgba(255,255,255,.95)'; rr(cx, 60, y, W - 120, rowH, 24); cx.fill();
      // الأيقونة
      cx.fillStyle = '#eef0ff'; rr(cx, xr - 92, y + 17, 84, 84, 20); cx.fill();
      if (/<svg/.test(h.i)) drawFlag(cx, xr - 50 - 28, y + 40, 56); else { cx.font = '46px serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#000'; cx.fillText(h.i, xr - 50, y + 61); }
      cx.textAlign = 'right'; cx.textBaseline = 'top';
      cx.fillStyle = '#1d1b3a'; cx.font = cfont(800, 31); cx.fillText(h.n, xr - 112, y + 16);
      cx.fillStyle = '#5b5880'; cx.font = cfont(600, 23); cx.fillText(`${fullDate(h.date)} • ${durAr(h.len)}`, xr - 112, y + 62);
      // ملاحظة: ممكن تترحّل / تقريبي
      let note = '', nc = '#b26b00', nbg = '#fff3d6';
      if (mayMove(h)) note = '⚠️ ممكن تترحّل للخميس';
      else if (h.hijri) { if (hConfirmed(h.date)) { note = '✅ رسمي'; nc = '#137a4f'; nbg = '#dcf7ea'; } else { note = '🌙 تقريبي (بالرؤية)'; nc = '#5a3fc4'; nbg = '#ece8ff'; } }
      // نتيجة صغيرة: اليوم والشهر (بدل فاضل كام يوم… عشان الصورة تفضل صح لأي حد يشوفها بعدين)
      cx.textAlign = 'center'; cx.textBaseline = 'middle';
      cx.fillStyle = '#fff'; rr(cx, 84, y + 14, 116, 90, 18); cx.fill();
      cx.strokeStyle = 'rgba(108,99,255,.25)'; cx.lineWidth = 2; rr(cx, 84, y + 14, 116, 90, 18); cx.stroke();
      cx.save(); rr(cx, 84, y + 14, 116, 30, 18); cx.clip(); cx.fillStyle = h.hijri ? '#2ecc8f' : '#6c63ff'; cx.fillRect(84, y + 14, 116, 30); cx.restore();
      cx.fillStyle = '#fff'; cx.font = cfont(800, 17); cx.fillText(h.date.toLocaleDateString('ar-EG-u-nu-latn', { month: 'long' }), 142, y + 30);
      cx.fillStyle = '#1d1b3a'; cx.font = cfont(800, 40); cx.fillText(String(h.date.getDate()), 142, y + 76);
      if (note) { cx.font = cfont(700, 21); const nw = cx.measureText(note).width + 28; cx.fillStyle = nbg; rr(cx, 220, y + 38, nw, 42, 21); cx.fill(); cx.fillStyle = nc; cx.fillText(note, 220 + nw / 2, y + 60); }
    });
    cx.textAlign = 'center'; cx.textBaseline = 'top'; cx.fillStyle = 'rgba(255,255,255,.75)'; cx.font = cfont(600, 22);
    cx.fillText('الأعياد الهجرية بتتحدد بالرؤية، والحكومة ممكن ترحّل إجازات نص الأسبوع للخميس', W / 2, H - 290);
    drawShareFooter(cx, W, H, SITE_URL + '#hol', '📲 شوف الإجازات أونلاين');
    return new Promise(r => c.toBlob(r, 'image/png'));
  }
  async function doExport(kind, btn) {
    if (btn) { btn.disabled = true; btn.classList.add('busy'); }
    toast('🎨 بجهّز الصورة…', 1500);
    try {
      if (kind === 'ims') { const R = ramadanInfo(); await shareImage(await imsakiyaImage(), `إمساكية رمضان ${R.year}`, `إمساكية رمضان ${R.year} هـ`); }
      else await shareImage(await holidaysImage(), 'الإجازات الرسمية', 'الإجازات الرسمية في مصر');
    } catch (e) { console.warn(e); toast('😕 مقدرتش أعمل الصورة… اتأكد من النت وجرّب تاني'); }
    if (btn) { btn.disabled = false; btn.classList.remove('busy'); }
  }
  $('imsShot').addEventListener('click', e => { e.stopPropagation(); doExport('ims', e.currentTarget); });
  $('holShot').addEventListener('click', e => doExport('hol', e.currentTarget));
  // لينك مباشر: #ims يفتح الإمساكية، #hol الإجازات
  (() => {
    const h = location.hash.slice(1), map = { ims: 's-ims', hol: 's-hol', eid: 's-eid', tasks: 's-tasks', notes: 's-notes' };
    if (!map[h]) return;
    if (h === 'ims') { sessionStorage.setItem('imsForce', '1'); imsOpen = true; }
    setTimeout(() => { try { renderImsakiya(); } catch (e) {} const el = $(map[h]); if (el && !el.hidden) { const b = document.querySelector(`.nav-i[data-t="${map[h]}"]`); goTo(el, b); } }, 1800);
  })();

  /* ========= ريفرش يومي الساعة 9 الصبح + ملخص الصبح ========= */
  const pageLoadedAt = Date.now();
  function nineCheck() {
    const now = new Date(), nine = new Date(now); nine.setHours(9, 0, 0, 0);
    const k = 'nine-' + dayKey(now);
    if (now < nine || pageLoadedAt >= nine.getTime() || store.get(k)) return;
    store.set(k, '1');
    let pipOpen = false; try { pipOpen = !!pipWin; } catch (e) {}
    // لو بتكتب أو النافذة العائمة مفتوحة: نحدّث الداتا من غير ريفرش (عشان متتقفلش)
    if (pipOpen || curId || tEdit || !$('setModal').hidden) {
      try { midnightRefresh(); renderNotes(); renderTasks(); renderFam(); renderHolidays(); renderImsakiya(); } catch (e) {}
      openMorning(true);
      if (pipOpen) try { pipAlert('occ', `☀️ صباح الفل يا ${NICK}`, 'ملخص النهارده مستنيك في الصفحة'); } catch (e) {}
      return;
    }
    sessionStorage.setItem('morning9', '1');
    if (active) sessionStorage.setItem('resumeAwake', '1');
    location.reload();
  }
  setInterval(nineCheck, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) nineCheck(); });
  if (sessionStorage.getItem('morning9')) { sessionStorage.removeItem('morning9'); setTimeout(() => openMorning(true), 2500); }

  /* ========= العيلة والمناسبات ========= */
  const FAM_DEF = { married: false, spouse: { name: '', g: 'f', bday: '', engage: '', fatha: '', wedding: '' }, kids: [], custom: [], lead: 3 };
  let FAM = FAM_DEF;
  try { FAM = { ...FAM_DEF, ...JSON.parse(store.get('family') || '{}') }; FAM.spouse = { ...FAM_DEF.spouse, ...(FAM.spouse || {}) }; } catch (e) {}
  const saveFam = () => store.set('family', JSON.stringify(FAM));
  const yearsAr = n => n === 1 ? 'سنة' : n === 2 ? 'سنتين' : n <= 10 ? `${n} سنين` : `${n} سنة`;
  const famDateLbl = (s, ph) => { if (!s) return ph; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }); };
  function nextYearly(s) {
    const [y, m, d] = s.split('-').map(Number), today = noon(new Date());
    let nx = noon(new Date(today.getFullYear(), m - 1, d));
    if (nx < today) nx = noon(new Date(today.getFullYear() + 1, m - 1, d));
    return { next: nx, days: Math.round((nx - today) / DAYMS), n: nx.getFullYear() - y, y };
  }
  // كل المناسبات مترتبة بالأقرب
  function famEvents(f = FAM) {
    const out = [], add = (id, date, o) => { if (!date) return; const x = nextYearly(date); out.push({ id, date, ...x, ...o }); };
    const sp = f.spouse || {}, spN = sp.name || (sp.g === 'm' ? 'جوزك' : 'مراتك'), spT = sp.g === 'm' ? 'طيب' : 'طيبة';
    if (f.married) {
      add('sp-bday', sp.bday, { ico: '🎂', kind: 'bday', name: spN, title: `عيد ميلاد ${spN}`, wish: `كل سنة و${spN} ${spT} 🎂`, tip: 'متنساش الهدية والورد 💐 وتورتة حلوة 🎂' });
      add('sp-engage', sp.engage, { ico: '💍', kind: 'ann', title: 'ذكرى خطوبتكم', wish: 'ذكرى خطوبة سعيدة 💍', tip: 'افتكروا اليوم ده سوا… خروجة حلوة أو هدية صغيرة 💕' });
      add('sp-fatha', sp.fatha, { ico: '🤲', kind: 'ann', title: 'ذكرى قراية الفاتحة', wish: 'ذكرى قراية فاتحة سعيدة 🤲', tip: 'كلمة حلوة أو مفاجأة صغيرة بتفرق كتير 🌹' });
      add('sp-wedding', sp.wedding, { ico: '💒', kind: 'ann', title: 'عيد جوازكم', wish: 'عيد جواز سعيد 💒 كل سنة وانتوا مع بعض', tip: 'احجز عشا حلو 🍽️ وجهّز الهدية من بدري 🎁' });
      (f.kids || []).forEach(k => { const nm = k.name || (k.g === 'g' ? 'بنتك' : 'ابنك'), boy = k.g !== 'g';
        add('kid-' + k.id, k.bday, { ico: boy ? '👦' : '👧', kind: 'kid', boy, name: nm, title: `عيد ميلاد ${nm}`, wish: `كل سنة و${nm} ${boy ? 'طيب' : 'طيبة'} 🎈`, tip: 'بالونات وتورتة وهدية 🎈🎁' }); });
    }
    if (BDAY) add('me-bday', BDAY, { ico: '🎂', kind: 'me', name: NICK, title: 'عيد ميلادك', wish: `كل سنة وانت طيب يا ${NICK} 🎂`, tip: 'يومك… دلّع نفسك 🎁' });
    (f.custom || []).forEach(c => add('c-' + c.id, c.date, { ico: c.emo || '⭐', kind: 'custom', title: c.name || 'مناسبة', wish: `${c.emo || '⭐'} النهارده ${c.name || 'مناسبتك'}`, tip: 'متنساش 😉' }));
    return out.sort((a, b) => a.days - b.days);
  }
  const famSub = e => e.kind === 'me' ? `هتكمّل ${yearsAr(e.n)} 🎉` : e.kind === 'kid' ? `${e.name} ${e.boy ? 'هيكمّل' : 'هتكمّل'} ${yearsAr(e.n)}` : e.kind === 'bday' ? `${e.name} ${e.n > 0 ? 'بتكمّل ' + yearsAr(e.n) : ''}` : e.kind === 'ann' && e.n > 0 ? `${yearsAr(e.n)} 💕` : '';
  const famWhen = d => d === 0 ? 'النهارده 🎉' : d === 1 ? 'بكرة' : d === 2 ? 'بعد بكرة' : `بعد ${daysAr(d)}`;
  function famRow(e, big) {
    const soon = e.days <= FAM.lead, dt = e.next.toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });
    return `<div class="fm-row${soon ? ' soon' : ''}${e.days === 0 ? ' today' : ''}${big ? ' big' : ''}"><span class="fm-ico">${e.ico}</span>
      <span class="fm-main"><b>${esc(e.title)}</b><small>${dt}${famSub(e) ? ' • ' + esc(famSub(e)) : ''}</small></span>
      <span class="fm-pill">${famWhen(e.days)}</span></div>`;
  }
  function renderFam() {
    const ev = famEvents();
    $('s-fam').hidden = !ev.length; $('navFam').hidden = !ev.length;
    $('fmList').innerHTML = ev.map(e => famRow(e)).join('');
    const near = ev.filter(e => e.days <= FAM.lead);
    $('famUp').hidden = !near.length;
    $('famUp').innerHTML = near.length ? `<div class="fu-h">💝 مناسبات قريبة متنساهاش</div>` + near.map(e => famRow(e, true)).join('') : '';
  }
  $('fmEdit').addEventListener('click', () => openSettings(false, 'fam'));

  // التذكرة المهمة (بتظهر قدامك مرة في كل مرحلة)
  let famQ = [];
  function famPop(e, stage) {
    $('fpIco').textContent = e.ico; $('fpTitle').textContent = e.days === 0 ? e.wish : e.title;
    $('fpWhen').textContent = e.days === 0 ? 'النهارده! 🎉' : famWhen(e.days) + ' • ' + e.next.toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' });
    $('fpSub').textContent = famSub(e); $('fpTip').textContent = e.tip;
    $('fpCount').innerHTML = e.days > 0 ? `<b>${e.days}</b><small>${e.days === 1 ? 'يوم' : e.days === 2 ? 'يومين' : 'أيام'}</small>` : '<b>🎉</b>';
    $('famPop').hidden = false; $('famPop').dataset.k = stage;
    if (e.days === 0) confetti(60);
  }
  function famNext() { if ($('famPop').hidden && famQ.length && $('setModal').hidden && $('mornModal').hidden) { const [e, k] = famQ.shift(); store.set(k, '1'); famPop(e, k); } }
  $('fpOk').addEventListener('click', () => { $('famPop').hidden = true; setTimeout(famNext, 600); });
  $('fpLater').addEventListener('click', () => { store.set($('famPop').dataset.k, ''); store.set('famSnooze-' + $('famPop').dataset.k, dayKey(new Date())); $('famPop').hidden = true; toast('تمام 👌 هفكرك تاني بكرة'); setTimeout(famNext, 600); });
  function famChecks() {
    const d = new Date(); if (d.getHours() < 8) return;
    famEvents().filter(e => e.kind !== 'me').forEach(e => {
      const stage = e.days === 0 ? 0 : e.days === 1 ? 1 : e.days <= FAM.lead ? 'L' : null;
      if (stage === null) return;
      const k = `famN-${e.id}-${e.next.getFullYear()}-${stage}`;
      if (store.get(k) || store.get('famSnooze-' + k) === dayKey(d) || famQ.some(q => q[1] === k)) return;
      if (stage === 'L' && store.get(`famN-${e.id}-${e.next.getFullYear()}-1`)) return;
      notify('fam', e.days === 0 ? e.wish : `${e.ico} ${famWhen(e.days)}: ${e.title}`, e.tip, { tag: k });
      famQ.push([e, k]);
    });
    famNext();
  }
  setInterval(famChecks, 60000); setTimeout(famChecks, 4000);

  // فورم الإعدادات
  let tmpFam = null;
  const famClone = () => JSON.parse(JSON.stringify(FAM));
  const C_EMO = ['⭐', '🎂', '💍', '❤️', '🎉', '🕊️', '👵', '👴', '🏠', '🎓'];
  function renderFamForm() {
    const f = tmpFam, sp = f.spouse;
    $('famMar').querySelectorAll('button').forEach(b => b.classList.toggle('sel', (b.dataset.v === '1') === !!f.married));
    $('famMarried').hidden = !f.married;
    $('famSpG').querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.v === (sp.g || 'f')));
    $('famSpName').value = sp.name || ''; $('famSpName').placeholder = sp.g === 'm' ? 'اسم جوزك' : 'اسم مراتك';
    $('famSpDates').querySelectorAll('[data-k]').forEach(b => { b.textContent = (b.dataset.ico) + ' ' + famDateLbl(sp[b.dataset.k], b.dataset.ph); b.classList.toggle('set', !!sp[b.dataset.k]); });
    $('famKids').innerHTML = f.kids.map(k => `<div class="fam-row" data-id="${k.id}">
        <div class="mini-seg"><button data-g="b" class="${k.g !== 'g' ? 'sel' : ''}" title="ولد">👦</button><button data-g="g" class="${k.g === 'g' ? 'sel' : ''}" title="بنت">👧</button></div>
        <input class="fam-in" data-f="name" value="${esc(k.name || '')}" placeholder="الاسم" maxlength="30">
        <button type="button" class="m-date sm${k.bday ? ' set' : ''}" data-d="bday">${k.bday ? '🎂 ' + famDateLbl(k.bday) : '📅 تاريخ الميلاد'}</button>
        <button type="button" class="fam-x" title="امسح">×</button></div>`).join('');
    $('famCustom').innerHTML = f.custom.map(c => `<div class="fam-row" data-id="${c.id}" data-c="1">
        <button type="button" class="fam-emo" title="غيّر الإيموجي">${c.emo || '⭐'}</button>
        <input class="fam-in" data-f="name" value="${esc(c.name || '')}" placeholder="مثلاً: عيد ميلاد ماما" maxlength="40">
        <button type="button" class="m-date sm${c.date ? ' set' : ''}" data-d="date">${c.date ? '📅 ' + famDateLbl(c.date) : '📅 التاريخ'}</button>
        <button type="button" class="fam-x" title="امسح">×</button></div>`).join('');
    $('famLead').querySelectorAll('button').forEach(b => b.classList.toggle('sel', +b.dataset.v === f.lead));
  }
  const famItem = row => row && (row.dataset.c ? tmpFam.custom : tmpFam.kids).find(x => x.id === row.dataset.id);
  $('famSec').addEventListener('input', e => {
    if (e.target.id === 'famSpName') tmpFam.spouse.name = e.target.value.trim();
    else if (e.target.dataset.f) { const it = famItem(e.target.closest('.fam-row')); if (it) it.name = e.target.value.trim(); }
  });
  $('famSec').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.closest('#famMar')) { tmpFam.married = b.dataset.v === '1'; renderFamForm(); return; }
    if (b.closest('#famSpG')) { tmpFam.spouse.g = b.dataset.v; renderFamForm(); return; }
    if (b.closest('#famLead')) { tmpFam.lead = +b.dataset.v; renderFamForm(); return; }
    if (b.id === 'famAddKid') { tmpFam.kids.push({ id: uid(), name: '', g: 'b', bday: '' }); renderFamForm(); $('famKids').lastElementChild.querySelector('input').focus(); return; }
    if (b.id === 'famAddC') { tmpFam.custom.push({ id: uid(), name: '', emo: '⭐', date: '' }); renderFamForm(); $('famCustom').lastElementChild.querySelector('input').focus(); return; }
    const sk = b.closest('#famSpDates') && b.dataset.k;
    if (sk) { const v = tmpFam.spouse[sk]; openPicker(b, v ? noon(new Date(v + 'T12:00')).getTime() : null, ms => { tmpFam.spouse[sk] = dayKey(new Date(ms)); renderFamForm(); }, { dateOnly: true, past: true, years: true, noFuture: sk === 'bday' }); return; }
    const row = b.closest('.fam-row'), it = famItem(row); if (!it) return;
    if (b.classList.contains('fam-x')) { const arr = row.dataset.c ? tmpFam.custom : tmpFam.kids; arr.splice(arr.indexOf(it), 1); renderFamForm(); return; }
    if (b.dataset.g) { it.g = b.dataset.g; renderFamForm(); return; }
    if (b.classList.contains('fam-emo')) { it.emo = C_EMO[(C_EMO.indexOf(it.emo) + 1) % C_EMO.length]; renderFamForm(); return; }
    if (b.dataset.d) { const key = b.dataset.d, v = it[key]; openPicker(b, v ? new Date(v + 'T12:00').getTime() : null, ms => { it[key] = dayKey(new Date(ms)); renderFamForm(); }, { dateOnly: true, past: true, years: true, noFuture: !row.dataset.c }); }
  });
  function famFormOpen() { tmpFam = famClone(); renderFamForm(); }
  function famFormSave() {
    tmpFam.kids = tmpFam.kids.filter(k => k.name || k.bday); tmpFam.custom = tmpFam.custom.filter(c => c.name || c.date);
    if (JSON.stringify(tmpFam) === JSON.stringify(FAM)) return false;
    FAM = tmpFam; saveFam(); renderFam(); try { calQueue(); } catch (e) {} famChecks(); return true;
  }

  // مزامنة مناسبات العيلة مع Google Calendar (حدث سنوي طول اليوم + تذكير قبلها)
  async function calSyncFam(base) {
    const map = JSON.parse(store.get('famCal') || '{}'), want = {};
    for (const e of famEvents().filter(x => x.kind !== 'me')) {
      const nx = e.next, end = new Date(nx.getTime() + DAYMS), lead = FAM.lead;
      const ev = { summary: `${e.ico} ${e.title}`, description: (famSub(e) ? famSub(e) + '\n' : '') + e.tip + '\n\n— من Keep Awake',
        start: { date: dayKey(nx) }, end: { date: dayKey(end) }, recurrence: ['RRULE:FREQ=YEARLY'], transparency: 'transparent',
        reminders: { useDefault: false, overrides: [{ method: 'email', minutes: lead * 1440 - 540 }, { method: 'popup', minutes: lead * 1440 - 540 }, { method: 'popup', minutes: 900 }, { method: 'email', minutes: 900 }] } };
      const sig = JSON.stringify([ev.summary, e.date, lead]);
      want[e.id] = 1;
      const cur = map[e.id];
      if (cur && cur.sig === sig) continue;
      try {
        if (cur && cur.id) { try { await gJSON(`${base}/${cur.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(ev) }); map[e.id] = { id: cur.id, sig }; continue; } catch (er) { if (er.status !== 404 && er.status !== 410) throw er; } }
        map[e.id] = { id: (await gJSON(base, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(ev) })).id, sig };
      } catch (er) { console.warn('famcal', er); }
    }
    for (const id in map) if (!want[id]) { try { await gJSON(`${base}/${map[id].id}`, { method: 'DELETE' }); } catch (er) {} delete map[id]; }
    store.set('famCal', JSON.stringify(map));
  }
  renderFam();

  /* ========= مزامنة الإعدادات + أول ما الصفحة تفتح ========= */
  function settingsChanged() { store.set('setUpd', String(Date.now())); try { markDirty(); } catch (e) {} }
  // لو مسجّل: أول ضغطة في الصفحة بتجيب آخر نسخة من Drive (جوجل محتاج ضغطة منك)
  // أول ما الصفحة تفتح: الصورة والاسم بيظهروا فوراً، ولو التوكن لسه صالح بنزامن من غير ما نطلب منك حاجة
  try { renderGState(); } catch (e) {}
  if (store.get('gConnected') && location.protocol !== 'file:') {
    if (!canSilent()) askSyncTap();
    else setTimeout(() => (store.get('gDirty') ? autoSync() : pullIfChanged()).then(() => renderNotesFoot()).catch(() => {}), 1200);
  }

  /* ========= التحديث التلقائي للأبليكيشن ========= */
  async function checkUpdate(manual) {
    if (location.protocol === 'file:' || APP_VERSION.startsWith('__')) { if (manual) toast('الصفحة مفتوحة من على الجهاز، مفيش تحديثات أونلاين'); return; }
    try {
      const j = await (await fetch('version.json?t=' + Date.now(), { cache: 'no-store' })).json();
      if (j.v && j.v !== APP_VERSION) {
        // لو النافذة العائمة مفتوحة منعملش ريفرش (عشان متتقفلش والشاشة تفضل صاحية)… نستنى لما تقفلها
        let pipOpen = false; try { pipOpen = !!pipWin; } catch (e) {}
        if (pipOpen) { if (!window.__updPending) { window.__updPending = true; try { pipAlert('occ', '✨ فيه نسخة جديدة من الصفحة', 'هتتحدّث لوحدها أول ما تقفل النافذة العائمة'); } catch (e) {} } if (manual) toast('فيه تحديث… هيتحمّل أول ما تقفل النافذة العائمة'); return; }
        if (curId || tEdit || !$('setModal').hidden) { if (manual) toast('فيه تحديث… هيتحمّل أول ما تقفل اللي فاتحه'); setTimeout(() => checkUpdate(false), 30000); return; }
        // حماية من اللف: لو جربنا نتحدّث لنفس النسخة دي قبل كده ومنفعش، منعيدش تاني
        if (store.get('updTried') === j.v) { if (manual) toast('فيه نسخة جديدة بتتحمّل… جرّب تقفل الصفحة وتفتحها'); return; }
        store.set('updTried', j.v);
        if (active) sessionStorage.setItem('resumeAwake', '1');
        toast('✨ فيه نسخة جديدة… بتتحدّث', 2500);
        try { const reg = await navigator.serviceWorker.getRegistration(); if (reg) await reg.update(); } catch (e) {}
        setTimeout(() => location.reload(), 1500);
      } else if (manual) toast('👌 إنت على آخر نسخة');
    } catch (e) { if (manual) toast('😕 مش قادر أشوف التحديثات دلوقتي'); }
  }
  setInterval(() => checkUpdate(false), 24 * 3600 * 1000);
  // لو رجعت للصفحة بعد ساعة أو أكتر: نشوف لو فيه نسخة جديدة
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => { if (document.hidden) hiddenAt = Date.now(); else if (hiddenAt && Date.now() - hiddenAt > 3600e3) { hiddenAt = 0; setTimeout(() => checkUpdate(false), 1500); } });
  setTimeout(() => checkUpdate(false), 20000);
  // لو كانت شغالة قبل الريفرش: ترجع تشتغل لوحدها، ولو كانت مقفولة تفضل مقفولة
  if (sessionStorage.getItem('resumeAwake') || store.get('awakeOn')) {
    sessionStorage.removeItem('resumeAwake');
    const resume = () => { if (!active) start(true); };
    if (document.hidden) document.addEventListener('visibilitychange', function f() { if (!document.hidden) { document.removeEventListener('visibilitychange', f); setTimeout(resume, 300); } });
    else setTimeout(resume, 600);
  }

  /* ========= اختصارات الكيبورد ========= */
  document.addEventListener('keydown', e => {
    const t = e.target, typing = t.closest && t.closest('input, textarea, [contenteditable="true"]');
    if (typing || e.ctrlKey || e.metaKey || e.altKey || !$('setModal').hidden || curId) return;
    if (e.key === 'n' || e.key === 'ى') { e.preventDefault(); openNote(null); }
    else if (e.key === '/') { e.preventDefault(); $('nSearch').focus(); }
  });

