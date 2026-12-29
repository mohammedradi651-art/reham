document.addEventListener('DOMContentLoaded', () => {
  // رقم واتساب المكتب (عدّله لرقم المكتب الفعلي بصيغة دولية بدون +)
  const WHATSAPP_NUMBER = '966920000000';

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

  // 2. نموذج الحجز السريع (من اليمن إلى السعودية)
  const quickBookForm = document.getElementById('quickBookForm');
  quickBookForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const from = document.getElementById('qbFrom').value;
    const to = document.getElementById('qbTo').value;
    const date = document.getElementById('qbDate').value || 'أقرب رحلة متاحة';
    const guests = document.getElementById('qbGuests').value;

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
    const popW = 310;
    const popH = 320;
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
    if (e.key === 'Escape') closeCalendar();
  });
});
