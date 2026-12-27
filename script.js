document.addEventListener('DOMContentLoaded', () => {
  // رقم واتساب المكتب (عدّله لرقم المكتب الفعلي بصيغة دولية بدون +)
  const WHATSAPP_NUMBER = '966920000000';

  function buildWhatsappMessage({
    destination = 'غير محدد',
    service = 'باقة سياحية',
    guests = '2',
    date = 'أقرب موعد متاح',
  }) {
    return `السلام عليكم، أرغب بحجز هذه الرحلة عبر ريهام اكسبريس للنقل الدولي:
الوجهة: ${destination}
نوع الخدمة: ${service}
عدد المسافرين: ${guests}
تاريخ السفر: ${date}
أرجو تزويدي بالتفاصيل والأسعار.`;
  }

  function getWhatsappUrl(message) {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  function openWhatsapp(params) {
    const msg = buildWhatsappMessage(params);
    window.open(getWhatsappUrl(msg), '_blank', 'noopener');
  }

  // 1. تأثير الهيدر عند التمرير + تفعيل الرابط النشط
  const navbar = document.getElementById('navbar');
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);

    const pos = window.scrollY + 150;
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

  // 2. قائمة الجوال
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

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

  // 3. فلترة الوجهات السياحية
  const filterBtns = document.querySelectorAll('.pill-btn');
  const posterCards = document.querySelectorAll('.poster-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      posterCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden', !match);
      });
    });
  });

  // 4. شريط الطلب السريع العائم
  const quickBookForm = document.getElementById('quickBookForm');
  quickBookForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const destination = document.getElementById('qbDestination').value.trim();
    const service = document.getElementById('qbService').value;
    const date = document.getElementById('qbDate').value || 'أقرب موعد متاح';
    const guests = document.getElementById('qbGuests').value || '2';

    openWhatsapp({ destination, service, guests, date });
  });

  // 5. أزرار الحجز المباشر عبر واتساب (الباقات والخدمات)
  document.querySelectorAll('.whatsapp-book-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      openWhatsapp({
        destination: btn.dataset.destination,
        service: btn.dataset.service || 'باقة سياحية',
      });
    });
  });

  // 6. نافذة تفاصيل الوجهة + تخصيص التاريخ والمسافرين + نسخ الرسالة
  const tripModal = document.getElementById('tripModal');
  const closeModalBtn = document.getElementById('closeModal');
  const modalImg = document.getElementById('modalImg');
  const modalCountry = document.getElementById('modalCountry');
  const modalDuration = document.getElementById('modalDuration');
  const modalPrice = document.getElementById('modalPrice');
  const modalTitle = document.getElementById('modalTitle');
  const modalDesc = document.getElementById('modalDesc');
  const modalGuests = document.getElementById('modalGuests');
  const modalDate = document.getElementById('modalDate');
  const modalWhatsappBtn = document.getElementById('modalWhatsappBtn');
  const copyBookingBtn = document.getElementById('copyBookingBtn');
  const toast = document.getElementById('toast');

  let activeTrip = { title: '', service: 'باقة سياحية' };
  let toastTimer;

  function showToast(text) {
    clearTimeout(toastTimer);
    toast.textContent = text;
    toast.classList.remove('hidden');
    toastTimer = setTimeout(() => toast.classList.add('hidden'), 3500);
  }

  function syncModalWhatsappLink() {
    const msg = buildWhatsappMessage({
      destination: activeTrip.title,
      service: activeTrip.service,
      guests: modalGuests.value || '2',
      date: modalDate.value || 'أقرب موعد متاح',
    });
    modalWhatsappBtn.href = getWhatsappUrl(msg);
    return msg;
  }

  document.querySelectorAll('.open-details-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const { title, country, price, duration, service, img, desc } = btn.dataset;
      activeTrip = { title: `${title} - ${country}`, service };

      modalImg.src = img;
      modalImg.alt = title;
      modalCountry.textContent = country;
      modalDuration.textContent = duration;
      modalPrice.textContent = price;
      modalTitle.textContent = title;
      modalDesc.textContent = desc;

      syncModalWhatsappLink();
      tripModal.classList.remove('hidden');
    });
  });

  modalGuests.addEventListener('input', syncModalWhatsappLink);
  modalDate.addEventListener('change', syncModalWhatsappLink);

  function closeModal() {
    tripModal.classList.add('hidden');
  }

  closeModalBtn.addEventListener('click', closeModal);
  tripModal.addEventListener('click', (e) => {
    if (e.target === tripModal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !tripModal.classList.contains('hidden')) {
      closeModal();
    }
  });

  copyBookingBtn.addEventListener('click', async () => {
    const msg = syncModalWhatsappLink();
    try {
      await navigator.clipboard.writeText(msg);
      showToast('تم نسخ رسالة الحجز بنجاح!');
    } catch {
      showToast('تعذر النسخ التلقائي، يمكنك الإرسال مباشرة عبر واتساب.');
    }
  });

  // 7. تقويم اختيار التاريخ المخصص ضمن الواجهة
  const calendarPopover = document.getElementById('calendarPopover');
  const calMonthLabel = document.getElementById('calMonthLabel');
  const calDays = document.getElementById('calDays');
  const calPrev = document.getElementById('calPrev');
  const calNext = document.getElementById('calNext');
  const dateInputs = document.querySelectorAll('.custom-date-input');

  const ARABIC_MONTHS = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
  ];

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let viewYear = today.getFullYear();
  let viewMonth = today.getMonth();
  let activeDateInput = null;

  function renderCalendar() {
    calMonthLabel.textContent = `${ARABIC_MONTHS[viewMonth]} ${viewYear}`;
    calDays.innerHTML = '';

    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const selectedStr = activeDateInput ? activeDateInput.dataset.iso || '' : '';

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
        if (!activeDateInput) return;
        activeDateInput.dataset.iso = iso;
        activeDateInput.value = `${day} ${ARABIC_MONTHS[viewMonth]} ${viewYear}`;
        activeDateInput.dispatchEvent(new Event('change', { bubbles: true }));
        closeCalendar();
      });

      calDays.appendChild(btn);
    }
  }

  function positionCalendar(input) {
    const rect = input.getBoundingClientRect();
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

  function openCalendar(input) {
    activeDateInput = input;
    if (input.dataset.iso) {
      const [y, m] = input.dataset.iso.split('-').map(Number);
      viewYear = y;
      viewMonth = m - 1;
    } else {
      viewYear = today.getFullYear();
      viewMonth = today.getMonth();
    }
    renderCalendar();
    calendarPopover.classList.remove('hidden');
    positionCalendar(input);
  }

  function closeCalendar() {
    calendarPopover.classList.add('hidden');
    activeDateInput = null;
  }

  dateInputs.forEach((input) => {
    input.addEventListener('click', (e) => {
      e.stopPropagation();
      openCalendar(input);
    });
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
