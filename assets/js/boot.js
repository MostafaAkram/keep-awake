/* Keep Awake — ضبط الهجري، ريفرش نص الليل، تشغيل الصفحة */
  /* ========= ضبط الهجري حسب الرؤية ========= */
  function renderHOff() { const a = -hOff; $('hOffV').textContent = a === 0 ? 'مظبوط' : a > 0 ? `+${a} يوم` : `−${-a} يوم`; $('hNow').textContent = hijriFmt ? 'النهارده: ' + hijriFmt.format(hShift(new Date())) : ''; }
  function setHOff(v) {
    hOff = Math.max(-2, Math.min(2, v)); store.set('hoff', hOff); renderHOff(); settingsChanged();
    renderHijri(); tickClock(); zPeriod = null; buildAzkar();
    toast(hOff === 0 ? '🌙 التاريخ الهجري رجع زي الحساب الفلكي' : `🌙 تمام، الهجري اتظبط (${$('hOffV').textContent})`);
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
