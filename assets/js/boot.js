/* Keep Awake — ضبط الهجري، ريفرش نص الليل، تشغيل الصفحة */
  /* ========= ضبط الهجري حسب الرؤية ========= */
  function renderHOff() { const a = -hOff; $('hOffV').textContent = a === 0 ? 'مظبوط' : a > 0 ? `+${a} يوم` : `−${-a} يوم`; $('hNow').textContent = hNum ? 'النهارده: ' + hFmt(new Date()) : ''; renderHCal(); }
  function renderHCal() {
    $('hCalSeg').querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.v === hMode));
    const conf = hConfirmed(new Date());
    $('hCalNote').innerHTML = (hMode === 'eg'
      ? '🇪🇬 <b>مصر:</b> حساب فلكي بنفس شروط دار الإفتاء (الهلال يتولد قبل المغرب ويغرب بعد الشمس في القاهرة)' + (window.Astronomy ? '' : ' — <i>مكتبة الحساب مش محمّلة، شغال على أم القرى مؤقتاً</i>')
      : '🇸🇦 <b>السعودية:</b> تقويم أم القرى الرسمي') +
      '<br>' + (conf ? '✅ الشهر ده متأكد رسمياً بإعلان الرؤية' : '🔭 الشهر ده بالحساب… ولما الرؤية تتعلن بيتظبط لوحده');
  }
  $('hCalSeg').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.dataset.v === hMode) return;
    hMode = b.dataset.v; store.set('hcal', hMode); settingsChanged(); hRefreshAll();
    toast(hMode === 'eg' ? '🇪🇬 الهجري ورمضان والعيد على حساب مصر' : '🇸🇦 الهجري ورمضان والعيد على تقويم السعودية');
  });
  function setHOff(v) {
    hOff = Math.max(-2, Math.min(2, v)); store.set('hoff', hOff); renderHOff(); settingsChanged();
    renderHijri(); tickClock(); zPeriod = null; buildAzkar();
    toast(hOff === 0 ? '🌙 التاريخ الهجري رجع زي الحساب' : `🌙 تمام، الهجري اتظبط (${$('hOffV').textContent})`);
  }
  $('hPlus').addEventListener('click', () => setHOff(hOff - 1));  // التاريخ يزيد يوم
  $('hMinus').addEventListener('click', () => setHOff(hOff + 1)); // التاريخ يقل يوم
  renderHOff();

  /* ========= ريفرش 12 بالليل (من غير ما نلمس زرار منع القفل) ========= */
  function midnightRefresh() {
    renderHijri();
    zTotal = +(store.get(zKey()) || 0); $('zTotal').textContent = zTotal;
    zPeriod = null; buildAzkar();
    rainWarned = false; fcWarned = false; selDay = 0; try { renderFam(); } catch (e) {}
    loadWeather(true); loadAir(true); loadFx(true); // الصلاة بتتجدد لوحدها لما اليوم يتغير
  }

  /* ========= التشغيل ========= */
  tickClock();
  renderHijri();
  if (!hNum) renderHolidays();
  buildAzkar();
  $('zTotal').textContent = zTotal;
  setInterval(() => { tickClock(); tickPrayer(); }, 1000);
  setInterval(buildAzkar, 60000);
  loadFx();
  (async () => {
    loc = await getLocation();
    cityLabel = await getCity(loc);
    $('wCity').classList.remove('loading');
    $('wCity').textContent = `📍 ${cityLabel}`;
    $('pLoc').textContent = `حسب توقيت ${cityLabel} • الهيئة المصرية العامة للمساحة`;
    loadWeather(); loadAir(); loadPrayers();
    imsData = null; renderImsakiya(); renderEid(); renderDhj();
    checkReminders();
    setInterval(() => { renderWeather(); renderAir(); }, 15 * 60 * 1000); // تحديث العرض بس، من غير نت
    setInterval(() => { loadWeather(); loadAir(); loadFx(); }, HOUR);    // بيشوف الكاش، ومش هيطلب من النت غير لما المدة تخلص
  })();
