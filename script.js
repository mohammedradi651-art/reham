document.addEventListener('DOMContentLoaded', () => {
  // رقم واتساب المكتب (السعودية: 0535437868)
  const WHATSAPP_NUMBER = '966535437868';

  function buildWhatsappMessage({
    from = 'صنعاء',
    to = 'الرياض',
    guests = '1 راكب',
    date = 'أقرب رحلة متاحة',
  }) {
    return `السلام عليكم، أرغب بحجز رحلة نقل دولي عبر ريهام اكسبريس:
من: ${from}
إلى: ${to}
عدد الركاب: ${guests}
تاريخ السفر: ${date}
أرجو تزويدي بموعد الانطلاق وسعر التذكرة.`;
  }

  function openWhatsapp(params) {
    const msg = buildWhatsappMessage(params);
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`,
      '_blank',
      'noopener'
    );
  }

  // 1. قائمة الجوال وتفعيل الرابط النشط
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-link');

  function closeMobileMenu() {
    navLinks.classList.remove('open');
    menuToggle.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }

  menuToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    menuToggle.classList.toggle('open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.querySelectorAll('a').forEach((item) => {
    item.addEventListener('click', closeMobileMenu);
  });

  window.addEventListener('scroll', () => {
    const pos = window.scrollY + 140;
    sections.forEach((sec) => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      const id = sec.getAttribute('id');
      if (pos >= top && pos < top + height) {
        navAnchors.forEach((a) => {
          a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
        });
      }
    });
  });

  // 2. نموذج الحجز السريع (عكس الاتجاه + مدن اليمن والسعودية + كتابة اختيارية)
  const YEMEN_CITIES = ['صنعاء', 'عدن', 'تعز', 'المكلا', 'سيئون', 'مأرب'];
  const SAUDI_CITIES = [
    'الرياض',
    'جدة',
    'مكة المكرمة',
    'الدمام',
    'نجران',
    'أبها / خميس مشيط',
    'القصيم',
    'تبوك',
  ];

  const qbFrom = document.getElementById('qbFrom');
  const qbTo = document.getElementById('qbTo');
  const qbFromCustom = document.getElementById('qbFromCustom');
  const qbToCustom = document.getElementById('qbToCustom');
  const qbFromLabel = document.getElementById('qbFromLabel');
  const qbToLabel = document.getElementById('qbToLabel');
  const qbGuests = document.getElementById('qbGuests');
  const qbGuestsCustom = document.getElementById('qbGuestsCustom');
  const dirTabs = document.querySelectorAll('.dir-tab');
  const swapDirectionBtn = document.getElementById('swapDirectionBtn');
  const quickBookForm = document.getElementById('quickBookForm');

  let isYemenToSaudi = true;

  function populateCitySelect(selectEl, cities) {
    selectEl.innerHTML = '';
    cities.forEach((city) => {
      const opt = document.createElement('option');
      opt.value = city;
      opt.textContent = city;
      selectEl.appendChild(opt);
    });
    const customOpt = document.createElement('option');
    customOpt.value = '__custom__';
    customOpt.textContent = 'أخرى (اكتب المدينة يدوياً)';
    selectEl.appendChild(customOpt);
    if (selectEl._syncCustomSelect) selectEl._syncCustomSelect();
  }

  function toggleCustomInput(selectEl, inputEl) {
    const isCustom = selectEl.value === '__custom__';
    inputEl.classList.toggle('hidden', !isCustom);
    inputEl.required = isCustom;
    if (isCustom) inputEl.focus();
  }

  function renderDirection() {
    dirTabs.forEach((tab) => {
      const active =
        (isYemenToSaudi && tab.dataset.dir === 'y2s') ||
        (!isYemenToSaudi && tab.dataset.dir === 's2y');
      tab.classList.toggle('active', active);
    });

    if (isYemenToSaudi) {
      qbFromLabel.textContent = 'من (اليمن)';
      qbToLabel.textContent = 'إلى (السعودية)';
      populateCitySelect(qbFrom, YEMEN_CITIES);
      populateCitySelect(qbTo, SAUDI_CITIES);
    } else {
      qbFromLabel.textContent = 'من (السعودية)';
      qbToLabel.textContent = 'إلى (اليمن)';
      populateCitySelect(qbFrom, SAUDI_CITIES);
      populateCitySelect(qbTo, YEMEN_CITIES);
    }
    toggleCustomInput(qbFrom, qbFromCustom);
    toggleCustomInput(qbTo, qbToCustom);
    syncRouteSlidesDirection();
  }

  dirTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const wantY2S = tab.dataset.dir === 'y2s';
      if (wantY2S !== isYemenToSaudi) {
        isYemenToSaudi = wantY2S;
        renderDirection();
      }
    });
  });

  // 2b. القوائم المنسدلة المخصصة ضمن الواجهة (بديل قائمة المتصفح)
  function enhanceSelect(selectEl) {
    if (!selectEl || selectEl.dataset.enhanced) return;
    selectEl.dataset.enhanced = '1';
    selectEl.tabIndex = -1;
    selectEl.classList.add('native-select-hidden');

    const wrapper = document.createElement('div');
    wrapper.className = 'c-select';

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'c-select-trigger';

    const labelSpan = document.createElement('span');
    trigger.appendChild(labelSpan);

    const chevron = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    chevron.setAttribute('class', 'c-select-chevron');
    chevron.setAttribute('width', '16');
    chevron.setAttribute('height', '16');
    chevron.setAttribute('viewBox', '0 0 24 24');
    chevron.setAttribute('fill', 'none');
    chevron.setAttribute('stroke', 'currentColor');
    chevron.setAttribute('stroke-width', '2.2');
    chevron.innerHTML = '<polyline points="6 9 12 15 18 9"></polyline>';

    const menu = document.createElement('div');
    menu.className = 'c-select-menu';

    wrapper.appendChild(trigger);
    wrapper.appendChild(chevron);
    wrapper.appendChild(menu);
    selectEl.insertAdjacentElement('afterend', wrapper);

    function syncOptions() {
      menu.innerHTML = '';
      const currentVal = selectEl.value;
      const selectedOpt = selectEl.options[selectEl.selectedIndex];
      labelSpan.textContent = selectedOpt ? selectedOpt.textContent : '';

      Array.from(selectEl.options).forEach((opt) => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'c-select-option';
        if (opt.value === currentVal) item.classList.add('selected');
        item.textContent = opt.textContent;

        item.addEventListener('click', (e) => {
          e.stopPropagation();
          selectEl.value = opt.value;
          selectEl.dispatchEvent(new Event('change', { bubbles: true }));
          syncOptions();
          wrapper.classList.remove('open');
        });

        menu.appendChild(item);
      });
    }

    selectEl._syncCustomSelect = syncOptions;

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const wasOpen = wrapper.classList.contains('open');
      closeAllCustomSelects();
      if (!wasOpen) {
        syncOptions();
        wrapper.classList.add('open');
      }
    });

    syncOptions();
  }

  function closeAllCustomSelects() {
    document.querySelectorAll('.c-select.open').forEach((el) => {
      el.classList.remove('open');
    });
  }

  enhanceSelect(qbFrom);
  enhanceSelect(qbTo);
  enhanceSelect(qbGuests);

  document.addEventListener('click', closeAllCustomSelects);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllCustomSelects();
  });

  renderDirection();

  function syncRouteSlidesDirection() {
    const routesHeading = document.getElementById('routesHeading');
    if (routesHeading) {
      routesHeading.textContent = isYemenToSaudi
        ? 'أبرز خطوط النقل من اليمن إلى السعودية'
        : 'أبرز خطوط النقل من السعودية إلى اليمن';
    }

    document.querySelectorAll('.route-slide').forEach((slide) => {
      const yemen = slide.dataset.yemen;
      const saudi = slide.dataset.saudi;
      const fromCity = isYemenToSaudi ? yemen : saudi;
      const toCity = isYemenToSaudi ? saudi : yemen;

      slide.querySelector('.city-from').textContent = fromCity;
      slide.querySelector('.city-to').textContent = toCity;
      slide.querySelector('.route-note').textContent =
        `رحلة مباشرة من ${fromCity} إلى ${toCity} عبر حافلات VIP مريحة ومكيفة.`;
      const btn = slide.querySelector('.route-book-btn');
      btn.dataset.from = fromCity;
      btn.dataset.to = toCity;
    });
  }

  qbFrom.addEventListener('change', () => toggleCustomInput(qbFrom, qbFromCustom));
  qbTo.addEventListener('change', () => toggleCustomInput(qbTo, qbToCustom));
  qbGuests.addEventListener('change', () => toggleCustomInput(qbGuests, qbGuestsCustom));

  swapDirectionBtn.addEventListener('click', () => {
    isYemenToSaudi = !isYemenToSaudi;
    renderDirection();
  });

  quickBookForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const from = qbFrom.value === '__custom__' ? qbFromCustom.value.trim() : qbFrom.value;
    const to = qbTo.value === '__custom__' ? qbToCustom.value.trim() : qbTo.value;
    const date = document.getElementById('qbDate').value || 'أقرب رحلة متاحة';
    const guests =
      qbGuests.value === '__custom__'
        ? qbGuestsCustom.value.trim() || '1 راكب'
        : qbGuests.value;

    openWhatsapp({ from, to, guests, date });
  });

  // 3. أزرار حجز خطوط الرحلات المباشرة
  document.querySelectorAll('.route-book-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      openWhatsapp({
        from: btn.dataset.from,
        to: btn.dataset.to,
      });
    });
  });

  // 4. تقويم اختيار التاريخ المخصص ضمن الواجهة
  const calendarPopover = document.getElementById('calendarPopover');
  const calMonthLabel = document.getElementById('calMonthLabel');
  const calDays = document.getElementById('calDays');
  const calPrev = document.getElementById('calPrev');
  const calNext = document.getElementById('calNext');
  const dateInput = document.getElementById('qbDate');

  const ARABIC_MONTHS = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
  ];

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let viewYear = today.getFullYear();
  let viewMonth = today.getMonth();

  function renderCalendar() {
    calMonthLabel.textContent = `${ARABIC_MONTHS[viewMonth]} ${viewYear}`;
    calDays.innerHTML = '';

    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const selectedStr = dateInput.dataset.iso || '';

    for (let i = 0; i < firstDay; i++) {
      const empty = document.createElement('span');
      empty.className = 'cal-empty';
      calDays.appendChild(empty);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(viewYear, viewMonth, day);
      const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cal-day';
      btn.textContent = day;

      if (dateObj < today) {
        btn.disabled = true;
      }
      if (dateObj.getTime() === today.getTime()) {
        btn.classList.add('today');
      }
      if (iso === selectedStr) {
        btn.classList.add('selected');
      }

      btn.addEventListener('click', () => {
        dateInput.dataset.iso = iso;
        dateInput.value = `${day} ${ARABIC_MONTHS[viewMonth]} ${viewYear}`;
        closeCalendar();
      });

      calDays.appendChild(btn);
    }
  }

  function positionCalendar() {
    const rect = dateInput.getBoundingClientRect();
    const popW = Math.min(360, window.innerWidth - 24);
    const popH = 330;
    let left = rect.right - popW;
    if (left < 12) left = 12;
    if (left + popW > window.innerWidth - 12) {
      left = window.innerWidth - popW - 12;
    }

    let top = rect.bottom + 8;
    if (top + popH > window.innerHeight - 12 && rect.top > popH + 12) {
      top = rect.top - popH - 8;
    }

    calendarPopover.style.left = `${left}px`;
    calendarPopover.style.top = `${top}px`;
  }

  function openCalendar() {
    if (dateInput.dataset.iso) {
      const [y, m] = dateInput.dataset.iso.split('-').map(Number);
      viewYear = y;
      viewMonth = m - 1;
    } else {
      viewYear = today.getFullYear();
      viewMonth = today.getMonth();
    }
    renderCalendar();
    calendarPopover.classList.remove('hidden');
    positionCalendar();
  }

  function closeCalendar() {
    calendarPopover.classList.add('hidden');
  }

  dateInput.addEventListener('click', (e) => {
    e.stopPropagation();
    openCalendar();
  });

  calPrev.addEventListener('click', (e) => {
    e.stopPropagation();
    viewMonth--;
    if (viewMonth < 0) {
      viewMonth = 11;
      viewYear--;
    }
    renderCalendar();
  });

  calNext.addEventListener('click', (e) => {
    e.stopPropagation();
    viewMonth++;
    if (viewMonth > 11) {
      viewMonth = 0;
      viewYear++;
    }
    renderCalendar();
  });

  calendarPopover.addEventListener('click', (e) => e.stopPropagation());
  document.addEventListener('click', closeCalendar);
  window.addEventListener('resize', closeCalendar);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCalendar();
      closeLightbox();
    }
  });

  // 5. سلايدر الصور والفيديوهات (تحريك بالإصبع + منتصف + نقاط + كتم الصوت)
  document.querySelectorAll('#gallery video').forEach((vid) => {
    vid.muted = true;
    vid.volume = 0;
  });

  function initCarousel(trackId, autoPlayMs = 0) {
    const track = document.getElementById(trackId);
    const dotsWrap = document.querySelector(`.carousel-dots[data-for="${trackId}"]`);
    if (!track || !dotsWrap) return;

    const slides = Array.from(track.querySelectorAll('.carousel-slide'));
    let activeIdx = 0;
    let autoTimer = null;

    // إنشاء النقاط
    dotsWrap.innerHTML = '';
    const dots = slides.map((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'c-dot';
      dot.setAttribute('aria-label', `عنصر ${i + 1}`);
      dot.addEventListener('click', () => {
        scrollToSlide(i);
        restartAutoPlay();
      });
      dotsWrap.appendChild(dot);
      return dot;
    });

    function updateActiveUI(index) {
      activeIdx = index;
      slides.forEach((s, i) => s.classList.toggle('is-active', i === index));
      dots.forEach((d, i) => d.classList.toggle('active', i === index));
    }

    function centerOnTrack(index, smooth = true) {
      const target = slides[index];
      if (!target) return;
      const trackCenter = track.clientWidth / 2;
      const slideCenter = target.offsetLeft + target.offsetWidth / 2;
      track.scrollTo({
        left: slideCenter - trackCenter,
        behavior: smooth ? 'smooth' : 'auto',
      });
    }

    function scrollToSlide(index) {
      centerOnTrack(index, true);
      updateActiveUI(index);
    }

    function detectCenteredSlide() {
      const trackRect = track.getBoundingClientRect();
      const center = trackRect.left + trackRect.width / 2;
      let closest = 0;
      let minDist = Infinity;

      slides.forEach((slide, i) => {
        const rect = slide.getBoundingClientRect();
        const slideCenter = rect.left + rect.width / 2;
        const dist = Math.abs(center - slideCenter);
        if (dist < minDist) {
          minDist = dist;
          closest = i;
        }
      });

      if (closest !== activeIdx) {
        updateActiveUI(closest);
      }
    }

    let scrollTimer;
    track.addEventListener('scroll', () => {
      detectCenteredSlide();
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(detectCenteredSlide, 90);
    });

    function stopAutoPlay() {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
    }

    function startAutoPlay() {
      if (!autoPlayMs || slides.length <= 1) return;
      stopAutoPlay();
      autoTimer = setInterval(() => {
        const nextIdx = (activeIdx + 1) % slides.length;
        scrollToSlide(nextIdx);
      }, autoPlayMs);
    }

    function restartAutoPlay() {
      stopAutoPlay();
      startAutoPlay();
    }

    // إيقاف مؤقت عند اللمس باليد ثم استئناف تلقائي
    track.addEventListener('touchstart', stopAutoPlay, { passive: true });
    track.addEventListener('touchend', restartAutoPlay, { passive: true });
    track.addEventListener('mouseenter', stopAutoPlay);
    track.addEventListener('mouseleave', startAutoPlay);

    // البدء من الصورة الوسطى ليكون اليمين واليسار ظاهرين بدون تحريك الصفحة عمودياً
    requestAnimationFrame(() => {
      const startIndex = Math.min(1, slides.length - 1);
      centerOnTrack(startIndex, false);
      updateActiveUI(startIndex);
      startAutoPlay();
    });
  }

  initCarousel('routesTrack', 5000);
  initCarousel('photosTrack', 3000);
  initCarousel('videosTrack', 0);
  initCarousel('servicesTrack', 4000);

  // نافذة المعاينة المكبرة عند الضغط على الصور أو الفيديوهات النشطة
  const mediaLightbox = document.getElementById('mediaLightbox');
  const lightboxContent = document.getElementById('lightboxContent');
  const lightboxClose = document.getElementById('lightboxClose');

  function closeLightbox() {
    mediaLightbox.classList.add('hidden');
    lightboxContent.innerHTML = '';
  }

  document.querySelectorAll('#photosTrack .carousel-slide, #videosTrack .carousel-slide').forEach((slide) => {
    slide.addEventListener('click', () => {
      if (!slide.classList.contains('is-active')) {
        slide.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        return;
      }

      const { type, src } = slide.dataset;
      lightboxContent.innerHTML = '';

      if (type === 'video') {
        const vid = document.createElement('video');
        vid.src = src;
        vid.muted = true;
        vid.volume = 0;
        vid.autoplay = true;
        vid.loop = true;
        vid.playsInline = true;
        lightboxContent.appendChild(vid);
      } else {
        const img = document.createElement('img');
        img.src = src;
        img.alt = 'معاينة الصورة';
        lightboxContent.appendChild(img);
      }

      mediaLightbox.classList.remove('hidden');
    });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  mediaLightbox.addEventListener('click', (e) => {
    if (e.target === mediaLightbox) closeLightbox();
  });
});
