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
  function showPane(p) {
    document.querySelectorAll('.set-pane').forEach(x => x.hidden = x.dataset.p !== p);
    $('setTabs').querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.t === p));
    $('setSave').hidden = p === 'cloud' || p === 'data' && !$('setModal').dataset.welcome && false;
  }
  $('setTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) showPane(b.dataset.t); });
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
    $('setTabs').hidden = !!welcome; $('setX').hidden = !!welcome;
    $('setSave').textContent = welcome ? 'يلا بينا 🚀' : 'حفظ ✓';
    $('gFileWarn').hidden = location.protocol !== 'file:';
    $('verLbl').textContent = 'الإصدار ' + (APP_VERSION.startsWith('__') ? 'محلي' : APP_VERSION);
    $('themeSeg').querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.th === root.dataset.theme));
    showPane(welcome ? 'me' : (pane || 'me'));
    updatePreview(); renderGState(); renderHOff(); renderNotifSettings(); $('calTgl').checked = calOn(); try { renderFxSeg(); } catch (e) {}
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
      try { await getToken(''); await calSync(true); toast('📅 تمام! المهام اللي ليها ميعاد بقت في Google Calendar، وهيوصلك إيميل وإشعار على الموبايل', 7000); }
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
    return null;
  }
  async function renderEid() {
    const st = eidState(), el = $('s-eid');
    el.hidden = !st; $('navEid').hidden = !st;
    festiveEid = !!st && !st.ended;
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
    $('eidTitle').textContent = st.eve ? `بكرة ${st.name} يا ${NICK}! 🎉` : `${st.name} مبارك يا ${NICK} 🎉`;
    $('eidSub').textContent = st.eve ? 'كل سنة وانت طيب… جهّز هدوم العيد 😄' : `${['', 'أول', 'تاني', 'تالت', 'رابع'][st.day]} يوم العيد • تقبّل الله منا ومنك`;
    $('eidTips').innerHTML = (adha ? ADHA_TIPS : FITR_TIPS).map(x => `<li>${x}</li>`).join('');
    $('eidTakWhen').textContent = adha ? 'شغالة من فجر يوم عرفة لحد عصر رابع يوم العيد 📿' : 'شغالة من ليلة العيد لحد عصر تالت يوم العيد 📿';
    if (!tkTimer) { showTak(); tkTimer = setInterval(showTak, 4200); }
    const day1 = st.eve ? noon(new Date(Date.now() + DAYMS)) : noon(new Date(Date.now() - (st.day - 1) * DAYMS));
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
    if (left > 0) el.innerHTML = `<small>🕌 صلاة العيد ${today ? 'النهارده' : 'بكرة'} الساعة ${fmt12(eidPrayerAt)} (تقريبي)</small><b class="eid-cd">${hms(left)}</b>`;
    else if (left > -3600 && today) el.innerHTML = '<small>🕌 صلاة العيد</small><b class="eid-cd">يلا على المصلّى 🏃</b>';
    else el.innerHTML = '<small>🕌 صلاة العيد</small><b class="eid-cd">تقبّل الله ✓</b>';
  }
  function showTak() {
    const el = $('eidTak'); if (!el || $('s-eid').hidden) return;
    const st = eidState(); if (st && st.ended) return;
    const words = TAKBEERAT[tkI++ % TAKBEERAT.length].split(' ');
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
    if (es && !es.ended) {
      const adha = es.type === 'adha';
      return { key: adha ? 'adha' : 'fitr', sign: es.eve ? (adha ? 'وقفة عرفات 🕋 وبكرة العيد' : 'بكرة العيد 🎉') : (adha ? 'عيد أضحى مبارك 🐑' : 'عيد فطر سعيد 🌙'), fx: 'flowers', emo: adha ? ['🐑', '🐃', '🐄', '🥩', '🍖', '🎈'] : ['🍪', '🧁', '🍬', '🎈', '🥮', '🍩'], pal: 'eid', hang: adha ? ['🐑', '🎈', '🐃', '🥩'] : ['🍪', '🎈', '🧁', '🌙'],
        phrases: adha ? ['عيد أضحى مبارك 🐑', 'الخروف في البلكونة 🐑 متقربش', 'فتة ورقاق وكوارع 🍖', 'الجاموسة شايفاك 🐃', 'كل سنة وانت طيب 🎉'] : ['عيد فطر سعيد 🌙', 'الكحك اتعمل؟ 🍪', 'العيدية فين يا جماعة 💸', 'بسكويت بالسمسم 🥮', 'كل سنة وانت طيب 🎉'] };
    }
    try { const fe = famEvents().find(e => e.days === 0); if (fe) { const ann = fe.kind === 'ann';
      return { key: 'birthday', sign: fe.wish, fx: 'confetti', pal: 'eid', hang: ann ? ['💕', '🌹', '💕', '💍'] : ['🎈', '🎁', '🎈', '🎂'], emo: ann ? ['❤️', '💕', '🌹', '💍', '💐'] : ['🎈', '🎁', '🎂', '🥳', '🎉'], mix: .35,
        phrases: ann ? [fe.wish, 'كل سنة وانتوا مع بعض ❤️', 'متنساش الورد 🌹'] : [fe.wish, 'التورتة فين؟ 🎂', 'هابي بيرث داي 🎉'] }; } } catch (e) {}
    const b = bdayInfo(); if (b && b.isToday) return { key: 'birthday', sign: `عيد ميلاد سعيد يا ${NICK} 🎂`, fx: 'confetti', pal: 'eid', hang: ['🎈', '🎁', '🎈', '🎂'], emo: ['🎈', '🎁', '🎂', '🥳', '🎉'], mix: .35 };
    if (t) { const rr = findHijri(9, 1); if (rr && rr.days === 1) return { key: 'ramadan', sign: 'بكرة رمضان 🌙 كل سنة وانت طيب', fx: 'sparkle', pal: 'ramadan', lanterns: true, skyline: true, double: true }; }
    if (t && t.m === 9) return { key: 'ramadan', sign: t.d >= 21 ? 'العشر الأواخر ✨' : 'رمضان كريم 🌙', phrases: t.d >= 27 ? ['العشر الأواخر ✨', 'الكحك اتعمل ولا لسه؟ 🍪', 'البسكويت بالعجوة 🍪', 'لو الفول خلص أنا مش مسئول 🫘', 'اللهم إنك عفو تحب العفو ✨'] : t.d >= 21 ? ['العشر الأواخر ✨', 'اللهم إنك عفو تحب العفو فاعف عنا 🤲', 'لو الفول خلص أنا مش مسئول 🫘', 'متنساش زكاة الفطر 💚'] : ['رمضان كريم 🌙', 'لو الفول خلص أنا مش مسئول 🫘', 'الكنافة ولا القطايف؟ 🥮', 'اللهم إني صائم 😤', 'فين قمر الدين؟ 🧃', 'الزبادي في السحور مهم 🥛', 'متنساش تشرب مية 💧', 'الله أكرم 🤲'], emo: t.d >= 27 ? ['🍪', '🧁', '🍬', '🎈', '🥮', '🍩'] : ['🌙', '🏮', '⭐'], mix: t.d >= 27 ? .3 : .12, hang: t.d >= 27 ? ['🍪', '🧁', '🍪', '🥮'] : null, fx: 'sparkle', pal: 'ramadan', lanterns: true, skyline: true, double: true };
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
  function sizeCv() { DPR = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * DPR; cv.height = innerHeight * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0); }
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
  function drawPart(p, t, dark) {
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
      if (!fxType && !fwOn) { cx.clearRect(0, 0, innerWidth, innerHeight); return; }
      if (!document.hidden) {
        cx.clearRect(0, 0, innerWidth, innerHeight);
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


  renderNotes(); renderTasks(); setPlaceholder();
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
    $('mnTk').innerHTML = today.length ? `<div class="mn-big">${today.length}<small> ${today.length === 1 ? 'مهمة' : today.length === 2 ? 'مهمتين' : 'مهام'} النهارده</small></div>` + today.slice(0, 4).map(t => `<small>• ${esc(t.title)}${t.when ? ' — ' + fmt12(new Date(nextTime(t) === Infinity ? t.when : nextTime(t))) : ''}</small>`).join('')
      : '<div class="mn-big">🎉<small> مفيش مهام النهارده</small></div><small>يوم رايق… استمتع</small>';
    // المناسبات
    const occ = [];
    const R = ramadanInfo && ramadanInfo(); if (R) occ.push(R.inRam ? `🌙 النهارده ${R.day} رمضان` : `🌙 فاضل ${daysAr(R.days)} على رمضان`);
    const hol = getHolidays().filter(x => !x.past)[0]; if (hol) occ.push(`${hol.days <= 0 ? '🏖️ النهارده إجازة' : '🏖️ ' + hol.n + ' بعد ' + daysAr(hol.days)}`.replace(/<svg.*<\/svg>/, ''));
    const b = bdayInfo(); if (b && b.days <= 30) occ.push(b.isToday ? '🎂 النهارده عيد ميلادك!' : `🎂 عيد ميلادك بعد ${daysAr(b.days)}`);
    famEvents().filter(e => e.days <= Math.max(FAM.lead, 3)).forEach(e => occ.unshift(`${e.ico} ${e.days === 0 ? e.wish : e.title + ' ' + famWhen(e.days)}`));
    if (now.getDay() === 5) occ.push('📖 النهارده الجمعة: سورة الكهف');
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
  // نافذة صغيرة بتفضل فوق الـ PDF أو أي برنامج. طول ما هي ظاهرة، منع القفل شغال جواها.
  const hasDocPip = 'documentPictureInPicture' in window;
  const hasVidPip = !!document.pictureInPictureEnabled;
  let pipWin = null, pipLock = null, pipVid = null, pipTimer = 0;
  const PIP_CSS = `
    *{box-sizing:border-box;margin:0}
    html,body{height:100%}
    body{font-family:'Cairo',system-ui,sans-serif;direction:rtl;color:#eef;background:radial-gradient(120% 140% at 80% 0%,#2b2660,#0f1022 60%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;overflow:hidden;user-select:none}
    body.light{color:#1d1b3a;background:radial-gradient(120% 140% at 80% 0%,#e9e6ff,#ffffff 65%)}
    .eye{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#6c63ff,#22c1c3);box-shadow:0 0 0 0 rgba(108,99,255,.6);animation:pulse 2.4s infinite}
    .eye svg{width:26px;height:26px;color:#fff}
    .eye .lid{animation:blink 5s infinite;transform-origin:center}
    @keyframes pulse{0%{box-shadow:0 0 0 0 rgba(108,99,255,.55)}70%{box-shadow:0 0 0 16px rgba(108,99,255,0)}100%{box-shadow:0 0 0 0 rgba(108,99,255,0)}}
    @keyframes blink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}
    .time{font-size:34px;font-weight:800;line-height:1;direction:ltr;font-variant-numeric:tabular-nums;background:linear-gradient(135deg,#8f88ff,#38d6d8);-webkit-background-clip:text;background-clip:text;color:transparent}
    .st{font-size:12px;font-weight:700;opacity:.85}
    .st.off{color:#ff8a8a}
    .pr{font-size:12px;opacity:.75}
    .acts{display:flex;gap:6px;margin-top:4px}
    button{border:0;font:inherit;font-size:12px;font-weight:700;padding:6px 12px;border-radius:999px;cursor:pointer;background:rgba(255,255,255,.1);color:inherit}
    body.light button{background:rgba(0,0,0,.06)}
    body button.stop{background:linear-gradient(135deg,#ff7a8a,#ff9f43);color:#fff}
    .info{display:flex;flex-direction:column;align-items:center;gap:4px}
    .wide{flex-direction:row;gap:14px}.wide .info{display:flex;flex-direction:column;gap:3px;align-items:flex-start}
  `;
  function pipInfo() {
    const now = new Date(), s = active ? Math.floor((Date.now() - startTime) / 1000) : 0;
    const el = `${Math.floor(s / 3600)}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
    let pr = '';
    try { const nx = prayers.filter(p => p.k !== 'Sunrise').find(p => p.time > now); if (nx) { const m = Math.round((nx.time - now) / 60000); pr = `${nx.icon} ${nx.name} بعد ${m >= 60 ? Math.floor(m / 60) + ' س ' + (m % 60) + ' د' : m + ' دقيقة'}`; } } catch (e) {}
    return { time: now.toLocaleTimeString('ar-EG-u-nu-latn', { hour: 'numeric', minute: '2-digit' }), el, pr };
  }
  async function pipLockOn() {
    try { if (pipWin && !pipLock && pipWin.navigator.wakeLock) { pipLock = await pipWin.navigator.wakeLock.request('screen'); pipLock.addEventListener('release', () => { pipLock = null; }); } } catch (e) {}
  }
  function pipRender() {
    if (!pipWin) return;
    const d = pipWin.document, i = pipInfo(), ok = !!(pipLock || wakeLock);
    d.body.className = (root.dataset.theme === 'light' ? 'light ' : '') + (pipWin.innerWidth > pipWin.innerHeight * 2.2 ? 'wide' : '');
    d.getElementById('pt').textContent = i.time;
    const st = d.getElementById('ps'); st.textContent = ok ? `👁 الشاشة صاحية • ${i.el}` : '⚠️ منع القفل واقف'; st.className = 'st' + (ok ? '' : ' off');
    d.getElementById('pp').textContent = i.pr;
    if (active && !pipLock) pipLockOn();
    if (!active && pipLock) { try { pipLock.release(); } catch (e) {} pipLock = null; }
  }
  async function openPip() {
    if (!active) await start();
    if (hasDocPip) {
      try {
        if (pipWin) { pipWin.focus(); return; }
        pipWin = await documentPictureInPicture.requestWindow({ width: 300, height: 190 });
        const d = pipWin.document;
        d.title = 'Keep Awake';
        const st = d.createElement('style'); st.textContent = PIP_CSS; d.head.append(st);
        d.body.innerHTML = `<div class="eye"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><g class="lid"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/></g></svg></div>
          <div class="info"><div class="time" id="pt"></div><div class="st" id="ps"></div><div class="pr" id="pp"></div>
          <div class="acts"><button id="pb">↩ الصفحة</button><button class="stop" id="px">⏹ وقّف</button></div></div>`;
        d.getElementById('pb').onclick = () => { window.focus(); pipWin && pipWin.close(); };
        d.getElementById('px').onclick = () => { stop(); pipWin && pipWin.close(); };
        // التايمر شغال جوه النافذة العائمة نفسها (عشان البراوزر ميبطّأوش لما الصفحة الأصلية تستخبى)
        pipTimer = pipWin.setInterval(pipRender, 1000);
        pipWin.addEventListener('pagehide', () => { try { pipLock && pipLock.release(); } catch (e) {} pipLock = null; pipWin = null; renderPipBtn(); });
        pipWin.document.addEventListener('visibilitychange', () => { if (pipWin && pipWin.document.visibilityState === 'visible') pipLockOn(); });
        await pipLockOn(); pipRender(); renderPipBtn();
        toast('📌 النافذة العائمة شغالة… حطها في أي ركن وافتح الـ PDF براحتك', 5000);
      } catch (e) { console.warn('pip', e); pipWin = null; toast('😕 مقدرتش أفتح النافذة العائمة'); }
      return;
    }
    // بديل للبراوزرات اللي مش بتدعم النافذة: فيديو صغير فيه الساعة (Picture-in-Picture)
    if (hasVidPip) {
      try {
        if (document.pictureInPictureElement) { await document.exitPictureInPicture(); return; }
        const c = document.createElement('canvas'); c.width = 480; c.height = 270;
        const cx = c.getContext('2d');
        const draw = () => {
          const i = pipInfo(), g = cx.createLinearGradient(0, 0, 480, 270); g.addColorStop(0, '#2b2660'); g.addColorStop(1, '#0f1022');
          cx.fillStyle = g; cx.fillRect(0, 0, 480, 270); cx.textAlign = 'center'; cx.fillStyle = '#9b95ff';
          cx.font = 'bold 76px Cairo, sans-serif'; cx.fillText(i.time, 240, 120);
          cx.fillStyle = '#dfe'; cx.font = 'bold 24px Cairo, sans-serif'; cx.fillText(`👁 الشاشة صاحية • ${i.el}`, 240, 175);
          cx.font = '22px Cairo, sans-serif'; cx.fillStyle = '#aab'; cx.fillText(i.pr, 240, 220);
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
    if (document.hidden && active && !pipWin && !pipVid && (hasDocPip || hasVidPip)) {
      const k = 'pipHint-' + dayKey(new Date());
      if (!store.get(k)) { store.set(k, '1'); notify('rem', '👁 الشاشة ممكن تقفل', 'المرة الجاية دوس 📌 "نافذة عائمة" وهتفضل صاحية وإنت شغال في أي برنامج', { tag: 'pip' }); }
    }
  });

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
    (f.custom || []).forEach(c => add('c-' + c.id, c.date, { ico: c.emo || '⭐', kind: 'custom', title: c.name || 'مناسبة', wish: `${c.emo || '⭐'} النهارده ${c.name || 'مناسبتك'}`, tip: 'متنساش 😉' }));
    return out.sort((a, b) => a.days - b.days);
  }
  const famSub = e => e.kind === 'kid' ? `${e.name} ${e.boy ? 'هيكمّل' : 'هتكمّل'} ${yearsAr(e.n)}` : e.kind === 'bday' ? `${e.name} ${e.n > 0 ? 'بتكمّل ' + yearsAr(e.n) : ''}` : e.kind === 'ann' && e.n > 0 ? `${yearsAr(e.n)} 💕` : '';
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
  $('fmEdit').addEventListener('click', () => { openSettings(false, 'me'); setTimeout(() => $('famSec').scrollIntoView({ behavior: 'smooth', block: 'start' }), 250); });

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
    famEvents().forEach(e => {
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
    for (const e of famEvents()) {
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

