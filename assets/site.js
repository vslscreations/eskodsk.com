/* EskoDSK — site behaviour. Plain JavaScript, no dependencies. */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  /* Mobile navigation */
  var toggle = document.querySelector('.nav-toggle');
  if (toggle) {
    var setOpen = function (open) {
      document.body.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    toggle.addEventListener('click', function () { setOpen(!document.body.classList.contains('nav-open')); });
    document.querySelectorAll('.nav a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 860) setOpen(false); });
  }

  /* YouTube video: show a lightweight poster first and load the player only when the visitor presses play.
     Uses youtube-nocookie.com; playback starts only after that click, so sound never autoplays. */
  document.querySelectorAll('[data-youtube]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-youtube');
      var iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
      iframe.title = btn.getAttribute('data-title') || 'Video';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      btn.parentNode.replaceChild(iframe, btn);
      iframe.focus();
    });
  });

  /* Reveal on scroll */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* Screenshot lightbox */
  var zoomables = document.querySelectorAll('img.zoomable');
  if (zoomables.length && typeof HTMLDialogElement === 'function') {
    var dlg = document.createElement('dialog');
    dlg.className = 'lightbox';
    dlg.innerHTML = '<figure style="margin:0"><img alt=""><figcaption></figcaption></figure>' +
      '<button class="close" type="button" aria-label="Close"><svg aria-hidden="true"><use href="/assets/icons.svg#close"/></svg></button>';
    document.body.appendChild(dlg);
    var big = dlg.querySelector('img'), cap = dlg.querySelector('figcaption');
    dlg.querySelector('.close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    zoomables.forEach(function (img) {
      img.setAttribute('tabindex', '0');
      img.setAttribute('role', 'button');
      var open = function () {
        big.src = img.currentSrc || img.src; big.alt = img.alt; cap.textContent = img.alt;
        dlg.showModal();
      };
      img.addEventListener('click', open);
      img.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
  }

  /* Request a Demo form.
     Sends to the existing Formspree form endpoint (no API keys in the browser).
     Shows "received" only when the form service confirms it accepted the message;
     otherwise offers a ready-to-send email to hello@eskodsk.com. */
  var EMAIL = 'hello@eskodsk.com';
  function mailtoFrom(form) {
    var d = new FormData(form);
    var lines = [
      'Name: ' + (d.get('name') || ''),
      'Company: ' + (d.get('company') || ''),
      'Email: ' + (d.get('email') || ''),
      'Phone: ' + (d.get('phone') || ''),
      'Type of business: ' + (d.get('business_type') || ''),
      '',
      (d.get('message') || '')
    ];
    return 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Demo request — ' + (d.get('company') || d.get('name') || 'EskoDSK website')) +
      '&body=' + encodeURIComponent(lines.join('\n'));
  }
  document.querySelectorAll('form[data-demo-form]').forEach(function (form) {
    var status = form.querySelector('.form-status');
    var submit = form.querySelector('button[type="submit"]');
    var emailLink = form.querySelector('[data-mailto]');
    if (emailLink) {
      emailLink.addEventListener('click', function () { emailLink.href = mailtoFrom(form); });
    }
    function show(kind, html) { status.className = 'form-status is-' + kind; status.innerHTML = html; status.setAttribute('tabindex', '-1'); status.focus({ preventScroll: false }); }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      if (form.querySelector('[name="_gotcha"]').value) return; // spam trap
      var fallback = '<a href="' + mailtoFrom(form).replace(/"/g, '&quot;') + '">email your request to ' + EMAIL + '</a>';
      submit.disabled = true;
      var label = submit.textContent; submit.textContent = 'Sending…';
      show('pending', 'Sending your request…');

      var controller = 'AbortController' in window ? new AbortController() : null;
      var timer = controller ? setTimeout(function () { controller.abort(); }, 15000) : null;

      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
        signal: controller ? controller.signal : undefined
      }).then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (body) { return { ok: res.ok, body: body }; });
      }).then(function (r) {
        if (r.ok && r.body && r.body.ok !== false) {
          form.reset();
          show('ok', '<strong>Thank you — your request has been received.</strong> We will reply by email from ' + EMAIL + '. If you do not hear from us, please write to us directly at <a href="mailto:' + EMAIL + '">' + EMAIL + '</a>.');
        } else {
          var msg = (r.body && r.body.errors && r.body.errors.length) ? r.body.errors.map(function (x) { return x.message; }).join(' ') : '';
          show('error', '<strong>Your request was not sent.</strong> ' + (msg ? msg + ' ' : '') + 'Please try again, or ' + fallback + '.');
        }
      }).catch(function () {
        show('error', '<strong>Your request could not be sent from this page.</strong> Please check your connection and try again, or ' + fallback + '.');
      }).then(function () {
        if (timer) clearTimeout(timer);
        submit.disabled = false; submit.textContent = label;
      });
    });
  });

  /* Footer year */
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
