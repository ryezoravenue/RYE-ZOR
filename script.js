/* =========================================================
   RYE ZOR AVENUE — BOOKING SYSTEM
   Monday–Thursday
   9:00 AM–7:00 PM
   Last booking slot: 6:00 PM
   Google Apps Script backend
========================================================= */

const BOOKING_ENDPOINT =
  'https://script.google.com/macros/s/AKfycbyyLSpDs0iXK20X6F7j_y6XpuyXkr4b6V9eio5a6moDWe6dmDwl-ehvUX1Fp9v_BaBn/exec';

/* =========================================================
   OPENING HOURS
========================================================= */

const HOURS = {
  0: null,
  1: { open: 9, close: 19 },
  2: { open: 9, close: 19 },
  3: { open: 9, close: 19 },
  4: { open: 9, close: 19 },
  5: null,
  6: null
};

/* =========================================================
   GLOBAL BOOKING STATE
========================================================= */

const bookingState = {
  step: 1,

  service: '',
  price: '',
  duration: '',

  date: '',
  time: '',

  name: '',
  phone: '',
  email: '',
  notes: '',

  ticketNumber: ''
};

/* =========================================================
   DOM READY
========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initReveal();
  initHeaderScroll();
  initYear();

  initMenuFilter();
  initHoursList();
  initShopStatus();

  initServiceSelection();
  initBookingDate();
  initBookingNavigation();
  initBookingForm();
  initBookAnother();

  initNewsletter();
  initBackToTop();
  initMarquee();
  initImageFallbacks();
  initSmoothLinks();

  updateBookingUI();
});

/* =========================================================
   MOBILE NAVIGATION
========================================================= */

function initMobileNav() {
  const toggle = document.getElementById('navToggle');
  const panel = document.getElementById('navPanel');

  if (!toggle || !panel) return;

  toggle.addEventListener('click', () => {
    const isOpen = panel.classList.toggle('is-open');

    toggle.classList.toggle('is-open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  panel.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      panel.classList.remove('is-open');
      toggle.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* =========================================================
   SCROLL REVEAL
========================================================= */

function initReveal() {
  const elements = document.querySelectorAll(
    '.reveal, .reveal-up, [data-reveal]'
  );

  if (!elements.length) return;

  if (!('IntersectionObserver' in window)) {
    elements.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  elements.forEach(el => observer.observe(el));
}

/* =========================================================
   HEADER SCROLL
========================================================= */

function initHeaderScroll() {
  const header = document.querySelector('header');

  if (!header) return;

  const updateHeader = () => {
    header.classList.toggle('scrolled', window.scrollY > 30);
  };

  updateHeader();

  window.addEventListener('scroll', updateHeader, { passive: true });
}

/* =========================================================
   CURRENT YEAR
========================================================= */

function initYear() {
  const year = document.getElementById('year');

  if (year) {
    year.textContent = new Date().getFullYear();
  }
}

/* =========================================================
   MENU FILTER
========================================================= */

function initMenuFilter() {
  const tabs = document.querySelectorAll('.filter-tab');
  const items = document.querySelectorAll('#menuList .menu-item');

  if (!tabs.length || !items.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const filter = (
        tab.dataset.filter ||
        tab.dataset.category ||
        tab.textContent ||
        ''
      ).trim().toLowerCase();

      tabs.forEach(item => {
        item.classList.remove('is-active');
        item.setAttribute('aria-selected', 'false');
      });

      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');

      items.forEach(item => {
        const category = (
          item.dataset.category ||
          item.dataset.filter ||
          ''
        ).trim().toLowerCase();

        if (filter === 'all' || filter === '' || category === filter) {
          item.style.display = '';
        } else {
          item.style.display = 'none';
        }
      });
    });
  });
}

/* =========================================================
   HOURS LIST
========================================================= */

function initHoursList() {
  const list = document.getElementById('hoursList');

  if (!list) return;

  const today = new Date().getDay();

  list.querySelectorAll('[data-day]').forEach(item => {
    item.classList.toggle('is-today', Number(item.dataset.day) === today);
  });
}

/* =========================================================
   SHOP STATUS
========================================================= */

function initShopStatus() {
  const statusTitle = document.getElementById('statusTitle');
  const statusMeta = document.getElementById('statusMeta');
  const statusDot = document.getElementById('statusDot');
  const nextSlotText = document.getElementById('nextSlotText');

  if (!statusTitle || !statusMeta || !statusDot) return;

  const now = new Date();
  const day = now.getDay();
  const hour = now.getHours();
  const minute = now.getMinutes();

  const hours = HOURS[day];

  if (!hours) {
    statusTitle.textContent = 'Closed';
    statusMeta.textContent = 'Online booking is available Monday–Thursday.';
    statusDot.classList.remove('is-open');

    if (nextSlotText) {
      nextSlotText.textContent = 'Next opening: Monday at 9:00 AM';
    }
    return;
  }

  const currentMinutes = hour * 60 + minute;
  const openMinutes = hours.open * 60;
  const closeMinutes = hours.close * 60;

  if (currentMinutes >= openMinutes && currentMinutes < closeMinutes) {
    statusTitle.textContent = 'Open';
    statusMeta.textContent = 'Today · 9:00 AM – 7:00 PM';
    statusDot.classList.add('is-open');

    if (nextSlotText) {
      let nextHour = hour;
      if (minute > 0) nextHour++;

      if (nextHour < 18) {
        nextSlotText.textContent = `Next available slot: ${formatHour(nextHour)}`;
      } else {
        nextSlotText.textContent = 'Last booking slot: 6:00 PM';
      }
    }
  } else {
    statusTitle.textContent = 'Closed';
    statusMeta.textContent = 'Open Monday–Thursday · 9:00 AM – 7:00 PM';
    statusDot.classList.remove('is-open');

    if (nextSlotText) {
      nextSlotText.textContent = 'Online booking opens at 9:00 AM';
    }
  }
}

/* =========================================================
   SERVICE SELECTION
========================================================= */

function initServiceSelection() {
  const serviceSelect = document.getElementById('serviceSelect');

  if (!serviceSelect) return;

  const options = serviceSelect.querySelectorAll('.service-option');

  options.forEach(option => {
    option.addEventListener('click', () => {
      options.forEach(item => {
        item.classList.remove('is-active');
        item.setAttribute('aria-pressed', 'false');
      });

      option.classList.add('is-active');
      option.setAttribute('aria-pressed', 'true');

      bookingState.service =
        option.dataset.service ||
        option.querySelector('.service-option__name')?.textContent.trim() ||
        '';

      bookingState.price = option.dataset.price || '';
      bookingState.duration = option.dataset.duration || '';

      clearFormError();
      updateBookingUI();
    });
  });
}

/* =========================================================
   DATE PICKER
========================================================= */

function initBookingDate() {
  const dateInput = document.getElementById('bookingDate');

  if (!dateInput) return;

  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  dateInput.min = `${year}-${month}-${day}`;

  dateInput.addEventListener('change', async () => {
    bookingState.date = dateInput.value;
    bookingState.time = '';

    clearFormError();
    await renderTimeSlots();
    updateBookingUI();
  });
}

/* =========================================================
   BOOKING NAVIGATION
========================================================= */

function initBookingNavigation() {
  const btnNext = document.getElementById('btnNext');
  const btnBack = document.getElementById('btnBack');

  if (btnNext) {
    btnNext.addEventListener('click', async () => {
      if (bookingState.step === 1) {
        if (!validateService()) return;
        bookingState.step = 2;
        await renderTimeSlots();
        updateBookingUI();
        return;
      }

      if (bookingState.step === 2) {
        if (!validateDateTime()) return;
        bookingState.step = 3;
        updateBookingSummary();
        updateBookingUI();
        return;
      }
    });
  }

  if (btnBack) {
    btnBack.addEventListener('click', () => {
      if (bookingState.step <= 1) return;
      bookingState.step--;
      clearFormError();
      updateBookingUI();
    });
  }
}

/* =========================================================
   SHOW BOOKING STEP
========================================================= */

function showBookingStep(step) {
  bookingState.step = step;

  const steps = document.querySelectorAll('#bookingSteps .step');

  steps.forEach((item, index) => {
    const itemStep = Number(item.dataset.step || index + 1);

    item.classList.toggle('is-active', itemStep === step);
    item.classList.toggle('is-done', itemStep < step);
  });

  const panels = document.querySelectorAll('.booking__panel');

  panels.forEach((panel, index) => {
    const panelStep = Number(
      panel.dataset.panel || panel.dataset.step || index + 1
    );

    const isActive = panelStep === step;

    panel.classList.toggle('is-active', isActive);

    if (isActive) {
      panel.style.display = 'block';
    } else {
      panel.style.display = 'none';
    }
  });
}

/* =========================================================
   UPDATE BOOKING UI
========================================================= */

function updateBookingUI() {
  showBookingStep(bookingState.step);

  const btnBack = document.getElementById('btnBack');
  const btnNext = document.getElementById('btnNext');

  if (btnBack) {
    btnBack.disabled = bookingState.step === 1;
  }

  if (btnNext) {
    if (bookingState.step === 3) {
      btnNext.style.display = 'none';
    } else {
      btnNext.style.display = '';
    }

    if (bookingState.step === 1) {
      btnNext.textContent = 'Continue';
    } else if (bookingState.step === 2) {
      btnNext.textContent = 'Continue';
    }
  }

  if (bookingState.step === 3) {
    updateBookingSummary();
  }
}

/* =========================================================
   VALIDATE SERVICE
========================================================= */

function validateService() {
  if (!bookingState.service) {
    showFormError('Please select a service first.');
    return false;
  }
  return true;
}

/* =========================================================
   VALIDATE DATE + TIME
========================================================= */

function validateDateTime() {
  const dateInput = document.getElementById('bookingDate');

  if (!bookingState.date && dateInput) {
    bookingState.date = dateInput.value;
  }

  if (!bookingState.date) {
    showFormError('Please choose a booking date.');
    return false;
  }

  const selectedDate = new Date(`${bookingState.date}T00:00:00`);
  const day = selectedDate.getDay();

  if (!HOURS[day]) {
    showFormError('Online bookings are available Monday to Thursday only.');
    return false;
  }

  if (!bookingState.time) {
    showFormError('Please choose an available time slot.');
    return false;
  }

  return true;
}

/* =========================================================
   RENDER TIME SLOTS
========================================================= */

async function renderTimeSlots() {
  const grid = document.getElementById('slotGrid');
  const hint = document.getElementById('slotsHint');

  if (!grid) return;

  grid.innerHTML = '';
  bookingState.time = '';

  if (!bookingState.date) {
    if (hint) hint.textContent = 'Choose a date to see available times.';
    return;
  }

  const selectedDate = new Date(`${bookingState.date}T00:00:00`);
  const day = selectedDate.getDay();

  if (!HOURS[day]) {
    if (hint) hint.textContent = 'Online booking is available Monday–Thursday only.';
    return;
  }

  if (hint) hint.textContent = 'Checking available times...';

  let bookedTimes = [];

  try {
    bookedTimes = await getBookedTimes(bookingState.date);
  } catch (error) {
    console.error('Unable to load booked times:', error);
    if (hint) hint.textContent = 'Couldn\'t check availability right now — please try again.';
    return;
  }

  const bookedSet = new Set(bookedTimes.map(time => normalizeTime(time)));
  const hours = HOURS[day];
  let availableCount = 0;

  for (let hour = hours.open; hour < hours.close; hour++) {
    const time24 = `${String(hour).padStart(2, '0')}:00`;

    if (bookedSet.has(time24)) {
      continue;
    }

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'slot-btn';
    button.dataset.time = time24;
    button.textContent = formatHour(hour);

    button.addEventListener('click', () => {
      grid.querySelectorAll('.slot-btn').forEach(slot => {
        slot.classList.remove('is-selected');
      });

      button.classList.add('is-selected');
      bookingState.time = time24;

      clearFormError();
      updateBookingUI();
    });

    grid.appendChild(button);
    availableCount++;
  }

  if (availableCount === 0) {
    if (hint) hint.textContent = 'No available slots for this date. Please choose another date.';
    return;
  }

  if (hint) hint.textContent = 'Select an available start time:';
}

/* =========================================================
   GET BOOKED TIMES — JSONP
========================================================= */

function getBookedTimes(date) {
  return new Promise((resolve, reject) => {
    const callbackName =
      'bookingCallback_' +
      Date.now() +
      '_' +
      Math.floor(Math.random() * 10000);

    const script = document.createElement('script');
    let finished = false;

    const cleanup = () => {
      if (finished) return;
      finished = true;
      clearTimeout(timeout);

      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }

      try {
        delete window[callbackName];
      } catch (error) {
        window[callbackName] = undefined;
      }
    };

    const timeout = setTimeout(() => {
      cleanup();
      reject(new Error('Availability request timed out.'));
    }, 10000);

    window[callbackName] = (data) => {
      cleanup();

      if (data && data.success === true && Array.isArray(data.bookedTimes)) {
        resolve(data.bookedTimes);
      } else {
        reject(
          new Error(
            data && data.message ? data.message : 'Unable to load availability.'
          )
        );
      }
    };

    script.onerror = () => {
      cleanup();
      reject(new Error('Unable to connect to booking server.'));
    };

    script.src =
      BOOKING_ENDPOINT +
      '?action=getBookings' +
      '&date=' +
      encodeURIComponent(date) +
      '&callback=' +
      encodeURIComponent(callbackName);

    document.head.appendChild(script);
  });
}

/* =========================================================
   NORMALIZE TIME
========================================================= */

function normalizeTime(value) {
  if (!value) return '';

  const text = String(value).trim();
  const match24 = text.match(/^(\d{1,2}):(\d{2})$/);

  if (match24) {
    const hour = Number(match24[1]);
    const minute = Number(match24[2]);
    return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  }

  const match12 = text.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);

  if (match12) {
    let hour = Number(match12[1]);
    const minute = Number(match12[2]);
    const period = match12[3].toUpperCase();

    if (period === 'PM' && hour !== 12) hour += 12;
    if (period === 'AM' && hour === 12) hour = 0;

    return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  }

  return text;
}

/* =========================================================
   FORMAT HOUR
========================================================= */

function formatHour(hour) {
  const period = hour >= 12 ? 'PM' : 'AM';
  let displayHour = hour % 12;
  if (displayHour === 0) displayHour = 12;
  return `${displayHour}:00 ${period}`;
}

/* =========================================================
   BOOKING FORM
========================================================= */

function initBookingForm() {
  const form = document.getElementById('bookingForm');

  if (!form) return;

  form.addEventListener('submit', async event => {
    event.preventDefault();
    clearFormError();

    const valid = validateCustomerDetails();
    if (!valid) return;

    await submitBooking();
  });
}

/* =========================================================
   VALIDATE CUSTOMER DETAILS
========================================================= */

function validateCustomerDetails() {
  const name = document.getElementById('custName');
  const phone = document.getElementById('custPhone');
  const email = document.getElementById('custEmail');

  if (!name || !name.value.trim()) {
    showFormError('Please enter your name.');
    name?.focus();
    return false;
  }

  if (!phone || !phone.value.trim()) {
    showFormError('Please enter your phone number.');
    phone?.focus();
    return false;
  }

  if (!email || !email.value.trim()) {
    showFormError('Please enter your email address.');
    email?.focus();
    return false;
  }

  if (email.value && !email.checkValidity()) {
    showFormError('Please enter a valid email address.');
    email.focus();
    return false;
  }

  return true;
}

/* =========================================================
   READ FORM DATA
========================================================= */

function readCustomerForm() {
  const name = document.getElementById('custName');
  const phone = document.getElementById('custPhone');
  const email = document.getElementById('custEmail');
  const notes = document.getElementById('custNotes');

  bookingState.name = name?.value.trim() || '';
  bookingState.phone = phone?.value.trim() || '';
  bookingState.email = email?.value.trim() || '';
  bookingState.notes = notes?.value.trim() || '';
}

/* =========================================================
   UPDATE BOOKING SUMMARY
========================================================= */

function updateBookingSummary() {
  const summary = document.getElementById('bookingSummary');

  if (!summary) return;

  summary.innerHTML = `
    <div style="display:flex;justify-content:space-between;padding:.25rem 0;">
      <span>Service</span>
      <strong>${escapeHTML(bookingState.service)}</strong>
    </div>
    <div style="display:flex;justify-content:space-between;padding:.25rem 0;">
      <span>Price</span>
      <strong>${escapeHTML(bookingState.price)}</strong>
    </div>
    <div style="display:flex;justify-content:space-between;padding:.25rem 0;">
      <span>Date</span>
      <strong>${formatDateForDisplay(bookingState.date)}</strong>
    </div>
    <div style="display:flex;justify-content:space-between;padding:.25rem 0;">
      <span>Time</span>
      <strong>${formatTimeForDisplay(bookingState.time)}</strong>
    </div>
  `;
}

/* =========================================================
   SUBMIT BOOKING
========================================================= */

async function submitBooking() {
  const confirmButton = document.getElementById('btnConfirm');
  readCustomerForm();

  if (!bookingState.service) {
    showFormError('Please select a service.');
    return;
  }

  if (!bookingState.date) {
    showFormError('Please select a date.');
    return;
  }

  if (!bookingState.time) {
    showFormError('Please select a time.');
    return;
  }

  bookingState.ticketNumber = generateTicketNumber();

  if (confirmButton) {
    confirmButton.disabled = true;
    confirmButton.dataset.originalText = confirmButton.textContent;
    confirmButton.textContent = 'Confirming...';
  }

  try {
    const payload = {
      formType: 'booking',
      ticketNumber: bookingState.ticketNumber,
      service: bookingState.service,
      price: bookingState.price,
      duration: bookingState.duration,
      date: bookingState.date,
      time: bookingState.time,
      name: bookingState.name,
      phone: bookingState.phone,
      email: bookingState.email,
      preferredBarber: 'No preference',
      notes: bookingState.notes
    };

    const response = await fetch(BOOKING_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const result = await response.json();

    if (
      result &&
      (result.booked === true ||
        (result.success === false && /booked|already|taken/i.test(result.message || '')))
    ) {
      showFormError('Sorry, that time slot was just booked. Please choose another available slot.');
      bookingState.time = '';
      await renderTimeSlots();
      bookingState.step = 2;
      updateBookingUI();
      return;
    }

    if (result && result.success === false) {
      throw new Error(result.message || 'Booking could not be completed.');
    }

    showBookingSuccess();
  } catch (error) {
    console.error('Booking error:', error);
    showFormError('Something went wrong while confirming your booking. Please try again.');
  } finally {
    if (confirmButton) {
      confirmButton.disabled = false;
      confirmButton.textContent =
        confirmButton.dataset.originalText || 'Confirm & get ticket';
    }
  }
}

/* =========================================================
   SHOW BOOKING SUCCESS
========================================================= */

function showBookingSuccess() {
  const success = document.getElementById('bookingSuccess');
  const ticketNumber = document.getElementById('successTicketNum');
  const details = document.getElementById('successDetails');

  if (!success) return;

  success.hidden = false;
  success.style.display = 'block';

  if (ticketNumber) {
    ticketNumber.textContent = bookingState.ticketNumber;
  }

  if (details) {
    details.innerHTML = `
      <div><dt>Service</dt><dd>${escapeHTML(bookingState.service)}</dd></div>
      <div><dt>Date</dt><dd>${formatDateForDisplay(bookingState.date)}</dd></div>
      <div><dt>Time</dt><dd>${formatTimeForDisplay(bookingState.time)}</dd></div>
      <div><dt>Name</dt><dd>${escapeHTML(bookingState.name)}</dd></div>
    `;
  }

  document.querySelectorAll('.booking__panel').forEach(panel => {
    panel.style.display = 'none';
  });

  const bookingActions = document.getElementById('bookingActions');
  if (bookingActions) {
    bookingActions.style.display = 'none';
  }

  success.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

/* =========================================================
   BOOK ANOTHER
========================================================= */

function initBookAnother() {
  const button = document.getElementById('btnBookAnother');

  if (!button) return;

  button.addEventListener('click', () => {
    resetBooking();
  });
}

/* =========================================================
   RESET BOOKING
========================================================= */

function resetBooking() {
  bookingState.step = 1;
  bookingState.service = '';
  bookingState.price = '';
  bookingState.duration = '';
  bookingState.date = '';
  bookingState.time = '';
  bookingState.name = '';
  bookingState.phone = '';
  bookingState.email = '';
  bookingState.notes = '';
  bookingState.ticketNumber = '';

  const form = document.getElementById('bookingForm');
  if (form) form.reset();

  document.querySelectorAll('.service-option').forEach(option => {
    option.classList.remove('is-active');
    option.setAttribute('aria-pressed', 'false');
  });

  const grid = document.getElementById('slotGrid');
  if (grid) grid.innerHTML = '';

  const success = document.getElementById('bookingSuccess');
  if (success) {
    success.hidden = true;
    success.style.display = 'none';
  }

  const bookingActions = document.getElementById('bookingActions');
  if (bookingActions) {
    bookingActions.style.display = '';
  }

  const dateInput = document.getElementById('bookingDate');
  if (dateInput) dateInput.value = '';

  clearFormError();
  updateBookingUI();

  const bookSection = document.getElementById('book');
  if (bookSection) {
    bookSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

/* =========================================================
   FORM ERROR
========================================================= */

function showFormError(message) {
  const error = document.getElementById('formError');

  if (!error) return;

  error.textContent = message;
  error.removeAttribute('hidden');
  error.style.display = 'block';
}

function clearFormError() {
  const error = document.getElementById('formError');

  if (!error) return;

  error.textContent = '';
  error.style.display = 'none';
}

/* =========================================================
   TICKET NUMBER
========================================================= */

function generateTicketNumber() {
  const now = new Date();
  const random = Math.floor(1000 + Math.random() * 9000);
  const datePart = String(now.getDate()).padStart(2, '0');
  const monthPart = String(now.getMonth() + 1).padStart(2, '0');
  return `RZA-${datePart}${monthPart}-${random}`;
}

/* =========================================================
   DATE DISPLAY
========================================================= */

function formatDateForDisplay(dateString) {
  if (!dateString) return '';
  const date = new Date(`${dateString}T00:00:00`);

  if (Number.isNaN(date.getTime())) return dateString;

  return date.toLocaleDateString('en-NZ', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

/* =========================================================
   TIME DISPLAY
========================================================= */

function formatTimeForDisplay(timeString) {
  if (!timeString) return '';
  const normalized = normalizeTime(timeString);
  const parts = normalized.split(':');

  if (parts.length < 2) return timeString;

  const hour = Number(parts[0]);
  const minute = Number(parts[1]);

  if (Number.isNaN(hour) || Number.isNaN(minute)) return timeString;

  const period = hour >= 12 ? 'PM' : 'AM';
  let displayHour = hour % 12;
  if (displayHour === 0) displayHour = 12;

  return `${displayHour}:${String(minute).padStart(2, '0')} ${period}`;
}

/* =========================================================
   NEWSLETTER
========================================================= */

function initNewsletter() {
  const form = document.querySelector('form[data-form-type="newsletter"]');

  if (!form) return;

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const emailInput = form.querySelector('input[type="email"]');

    if (!emailInput || !emailInput.checkValidity()) {
      emailInput?.reportValidity();
      return;
    }

    const submitButton = form.querySelector('button[type="submit"]');
    if (submitButton) submitButton.disabled = true;

    try {
      const payload = {
        formType: 'newsletter-signup',
        email: emailInput.value.trim()
      };

      const response = await fetch(BOOKING_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (result && result.success === false) {
        throw new Error(result.message || 'Unable to subscribe.');
      }

      emailInput.value = '';
      alert('Thanks! You are now subscribed.');
    } catch (error) {
      console.error('Newsletter error:', error);
      alert('Sorry, something went wrong. Please try again.');
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}

/* =========================================================
   BACK TO TOP
========================================================= */

function initBackToTop() {
  const button = document.getElementById('backToTop');

  if (!button) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 500) {
      button.removeAttribute('hidden');
      button.style.display = 'flex';
    } else {
      button.setAttribute('hidden', 'true');
      button.style.display = 'none';
    }
  }, { passive: true });

  button.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* =========================================================
   MARQUEE
========================================================= */

function initMarquee() {
  const track = document.getElementById('marqueeTrack');
  if (!track) return;
  track.style.willChange = 'transform';
}

/* =========================================================
   IMAGE FALLBACKS
========================================================= */

function initImageFallbacks() {
  document.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', () => {
      img.classList.add('image-error');
    }, { once: true });
  });
}

/* =========================================================
   SMOOTH LINKS
========================================================= */

function initSmoothLinks() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

/* =========================================================
   ESCAPE HTML
========================================================= */

function escapeHTML(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}