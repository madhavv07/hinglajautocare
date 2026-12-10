/* Hinglaj Auto Care — small, dependency-free enhancements. The page works without JavaScript. */
(function () {
  'use strict';

  var GA_ID = 'G-WJGSLV0TGB';
  var WHATSAPP_NUMBER = '919426024517';

  /*
   * Add REAL photos of the workshop here (put the files in /assets/img/workshop/).
   * The "Inside our garage" section stays hidden while this list is empty.
   * Example: { src: '/assets/img/workshop/service-bay.jpg', alt: 'Service bay with a car on the lift', caption: 'Our service bay' }
   */
  var WORKSHOP_PHOTOS = [];

  // ---------- Analytics (GA4) ----------
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', GA_ID);
  var gaScript = document.createElement('script');
  gaScript.async = true;
  gaScript.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.appendChild(gaScript);

  function track(name, params) {
    try {
      gtag('event', name, params || {});
    } catch (e) {
      /* analytics must never break the page */
    }
  }

  document.addEventListener('click', function (event) {
    var el = event.target.closest('[data-track]');
    if (!el) return;
    track(el.getAttribute('data-track'), { location: el.getAttribute('data-loc') || 'page' });
  });

  // ---------- Open / closed status (Asia/Kolkata) ----------
  function updateOpenStatus() {
    var pill = document.getElementById('open-status');
    var label = document.getElementById('open-status-text');
    if (!pill || !label || !window.Intl || !Intl.DateTimeFormat) return;

    var parts;
    try {
      parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kolkata',
        weekday: 'short',
        hour: 'numeric',
        minute: 'numeric',
        hourCycle: 'h23',
      }).formatToParts(new Date());
    } catch (e) {
      return;
    }

    var day = '';
    var hour = 0;
    var minute = 0;
    parts.forEach(function (p) {
      if (p.type === 'weekday') day = p.value;
      if (p.type === 'hour') hour = parseInt(p.value, 10) % 24;
      if (p.type === 'minute') minute = parseInt(p.value, 10);
    });

    var minutes = hour * 60 + minute;
    var OPEN = 9 * 60;
    var CLOSE = 20 * 60;
    var isSunday = day === 'Sun';
    var isOpen = !isSunday && minutes >= OPEN && minutes < CLOSE;

    pill.classList.remove('is-open', 'is-closed');
    if (isOpen) {
      pill.classList.add('is-open');
      label.textContent = 'Open now · until 8:00 PM';
    } else {
      pill.classList.add('is-closed');
      if (isSunday) {
        label.textContent = 'Closed today · opens Monday 9:00 AM';
      } else if (minutes < OPEN) {
        label.textContent = 'Closed now · opens today 9:00 AM';
      } else if (day === 'Sat') {
        label.textContent = 'Closed now · opens Monday 9:00 AM';
      } else {
        label.textContent = 'Closed now · opens tomorrow 9:00 AM';
      }
    }
  }
  updateOpenStatus();
  window.setInterval(updateOpenStatus, 60000);

  // ---------- Mobile menu ----------
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.menu-toggle');
  if (header && toggle) {
    toggle.addEventListener('click', function () {
      var open = header.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    header.querySelectorAll('.site-nav a').forEach(function (link) {
      link.addEventListener('click', function () {
        header.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open menu');
      });
    });
  }

  // ---------- Services filter ----------
  var chips = document.querySelectorAll('.chip[data-filter]');
  var cards = document.querySelectorAll('.service-card');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var filter = chip.getAttribute('data-filter');
      chips.forEach(function (c) {
        var active = c === chip;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-pressed', String(active));
      });
      cards.forEach(function (card) {
        card.hidden = !(filter === 'all' || card.getAttribute('data-group') === filter);
      });
    });
  });

  // ---------- Service link pre-fills the form ----------
  var form = document.getElementById('estimate-form');
  var serviceSelect = document.getElementById('f-service');
  document.querySelectorAll('.service-link[data-service]').forEach(function (link) {
    link.addEventListener('click', function () {
      var service = link.getAttribute('data-service');
      if (serviceSelect) {
        serviceSelect.value = service;
        clearError('service');
      }
      track('service_interest', { service: service });
      window.setTimeout(function () {
        var name = document.getElementById('f-name');
        if (name) name.focus({ preventScroll: true });
      }, 400);
    });
  });

  // ---------- Estimate form -> WhatsApp ----------
  function field(id) {
    return document.getElementById('f-' + id);
  }
  function setError(id, message) {
    var input = field(id);
    var error = document.getElementById('f-' + id + '-error');
    if (input) input.setAttribute('aria-invalid', 'true');
    if (error) {
      error.textContent = message;
      error.hidden = false;
    }
  }
  function clearError(id) {
    var input = field(id);
    var error = document.getElementById('f-' + id + '-error');
    if (input) input.removeAttribute('aria-invalid');
    if (error) {
      error.textContent = '';
      error.hidden = true;
    }
  }

  if (form) {
    ['name', 'phone', 'car', 'service'].forEach(function (id) {
      var input = field(id);
      if (input) {
        input.addEventListener('input', function () {
          clearError(id);
        });
        input.addEventListener('change', function () {
          clearError(id);
        });
      }
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var name = field('name').value.trim();
      var phone = field('phone').value.trim();
      var car = field('car').value.trim();
      var service = field('service').value.trim();
      var issue = field('issue').value.trim();

      var firstInvalid = null;
      function fail(id, message) {
        setError(id, message);
        if (!firstInvalid) firstInvalid = field(id);
      }

      ['name', 'phone', 'car', 'service'].forEach(clearError);

      if (name.length < 2) fail('name', 'Please enter your name.');
      var digits = phone.replace(/\D/g, '');
      if (!phone) {
        fail('phone', 'Please enter your phone number.');
      } else if (digits.length < 10 || digits.length > 13 || !/^[+\d\s()-]+$/.test(phone)) {
        fail('phone', 'Please enter a valid phone number.');
      }
      if (car.length < 2) fail('car', 'Please tell us your car make and model.');
      if (!service) fail('service', 'Please choose a service.');

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      var lines = [
        'Hello Hinglaj Auto Care, I would like to book / get an estimate.',
        '- Name: ' + name,
        '- Phone: ' + phone,
        '- Car: ' + car,
        '- Service: ' + service,
      ];
      if (issue) lines.push('- Issue: ' + issue);

      var url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));
      track('form_submit', { location: 'estimate_form', service: service });
      track('whatsapp_click', { location: 'estimate_form' });
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }

  // ---------- Workshop photos (only when real photos are configured) ----------
  var photoSection = document.getElementById('workshop');
  var photoGrid = document.getElementById('photo-grid');
  if (photoSection && photoGrid && WORKSHOP_PHOTOS.length > 0) {
    WORKSHOP_PHOTOS.forEach(function (photo) {
      var li = document.createElement('li');
      var img = document.createElement('img');
      img.src = photo.src;
      img.alt = photo.alt || '';
      img.loading = 'lazy';
      img.decoding = 'async';
      li.appendChild(img);
      if (photo.caption) {
        var cap = document.createElement('p');
        cap.className = 'photo-caption';
        cap.textContent = photo.caption;
        li.appendChild(cap);
      }
      photoGrid.appendChild(li);
    });
    photoSection.hidden = false;
  }
})();
