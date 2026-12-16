/* ==========================================================
   RED TAP PUB | main.js
   ========================================================== */
(function () {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Footer year ---------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Navbar: solid background after scrolling ---------- */
  const nav = $('#mainNav');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Close mobile menu after tapping a link
  $$('#navMenu .nav-link:not(.dropdown-toggle), #navMenu .dropdown-item, #navMenu .btn').forEach(link => {
    link.addEventListener('click', () => {
      const menu = $('#navMenu');
      if (menu.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(menu).hide();
    });
  });

  /* ---------- Hero headline: split into words and rise one by one ---------- */
  const lines = $$('#heroTitle .line');
  let wordIndex = 0;
  lines.forEach(line => {
    const words = line.textContent.trim().split(/\s+/);
    line.textContent = '';
    words.forEach((word, i) => {
      const span = document.createElement('span');
      span.className = 'w';
      span.textContent = word;
      span.style.animationDelay = (0.35 + wordIndex * 0.14) + 's';
      line.appendChild(span);
      if (i < words.length - 1) line.appendChild(document.createTextNode(' '));
      wordIndex++;
    });
  });

  // Neon sign flicker once after intro
  const sign = $('#openSign');
  if (sign && !reduceMotion) sign.classList.add('flicker');

  /* ---------- Hero video controls ---------- */
  const video = $('#heroVideo');
  const toggleBtn = $('#vidToggle');
  const muteBtn = $('#vidMute');

  if (video) {
    // Some browsers block autoplay; try again quietly
    const tryPlay = () => video.play().catch(() => {});
    tryPlay();

    if (reduceMotion) {
      video.pause();
      toggleBtn.innerHTML = '<i class="bi bi-play-fill"></i>';
      toggleBtn.setAttribute('aria-label', 'Play video');
    }

    toggleBtn.addEventListener('click', () => {
      if (video.paused) {
        video.play();
        toggleBtn.innerHTML = '<i class="bi bi-pause-fill"></i>';
        toggleBtn.setAttribute('aria-label', 'Pause video');
      } else {
        video.pause();
        toggleBtn.innerHTML = '<i class="bi bi-play-fill"></i>';
        toggleBtn.setAttribute('aria-label', 'Play video');
      }
    });

    muteBtn.addEventListener('click', () => {
      video.muted = !video.muted;
      muteBtn.innerHTML = video.muted
        ? '<i class="bi bi-volume-mute-fill"></i>'
        : '<i class="bi bi-volume-up-fill"></i>';
      muteBtn.setAttribute('aria-label', video.muted ? 'Unmute video' : 'Mute video');
    });

    // Save battery: pause the video when the hero is off screen
    const heroObserver = new IntersectionObserver(([entry]) => {
      if (reduceMotion || video.dataset.userPaused) return;
      entry.isIntersecting ? video.play().catch(() => {}) : video.pause();
    }, { threshold: 0.05 });
    heroObserver.observe(video);
    toggleBtn.addEventListener('click', () => {
      video.dataset.userPaused = video.paused ? '1' : '';
    });
  }

  /* ---------- Happy hour countdown (daily 5 PM to 8 PM) ---------- */
  const timerEl = $('#hhTimer');
  const pad = n => String(n).padStart(2, '0');

  function updateHappyHour() {
    const now = new Date();
    const start = new Date(now); start.setHours(17, 0, 0, 0);
    const end = new Date(now);   end.setHours(20, 0, 0, 0);
    let label, diff;

    if (now >= start && now < end) {
      diff = end - now;
      label = 'ends in ';
    } else {
      if (now >= end) start.setDate(start.getDate() + 1);
      diff = start - now;
      label = 'starts in ';
    }
    const h = Math.floor(diff / 3.6e6);
    const m = Math.floor((diff % 3.6e6) / 6e4);
    const s = Math.floor((diff % 6e4) / 1e3);
    timerEl.textContent = label + pad(h) + ':' + pad(m) + ':' + pad(s);
  }
  if (timerEl) { updateHappyHour(); setInterval(updateHappyHour, 1000); }

  /* ---------- Brand marquee: duplicate content for a seamless loop ---------- */
  const track = $('#marqueeTrack');
  if (track) track.innerHTML += track.innerHTML;

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const siblings = Array.from(entry.target.parentElement.children).filter(c => c.classList.contains('reveal'));
          entry.target.style.transitionDelay = Math.min(siblings.indexOf(entry.target), 4) * 90 + 'ms';
          entry.target.classList.add('in');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  /* ---------- Count-up numbers ---------- */
  const counters = $$('.num[data-count]');
  const runCounter = el => {
    const target = +el.dataset.count;
    if (reduceMotion) { el.textContent = target + '+'; return; }
    const duration = 1400;
    const t0 = performance.now();
    const tick = t => {
      const p = Math.min((t - t0) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + (p === 1 ? '+' : '');
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window) {
    const co = new IntersectionObserver((entries, obs) => {
      entries.forEach(e => { if (e.isIntersecting) { runCounter(e.target); obs.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(c => co.observe(c));
  } else {
    counters.forEach(runCounter);
  }

  /* ---------- Product filter ---------- */
  const tabs = $$('#filterTabs button');
  const items = $$('#productGrid .prod');
  tabs.forEach(btn => {
    btn.addEventListener('click', () => {
      tabs.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;
      items.forEach(item => {
        const show = f === 'all' || item.dataset.type === f;
        item.classList.toggle('hide', !show);
        if (show) {
          item.classList.remove('pop');
          void item.offsetWidth; // restart animation
          item.classList.add('pop');
        }
      });
    });
  });

  /* ---------- Toast helper ---------- */
  const toastEl = $('#appToast');
  const toastBody = $('#toastBody');
  const showToast = msg => {
    toastBody.textContent = msg;
    bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 2800 }).show();
  };

  /* ---------- Add to order (demo: replace with your cart logic) ---------- */
  $$('.add-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      showToast(btn.dataset.name + ' added to your order');
      btn.textContent = 'Added';
      setTimeout(() => (btn.textContent = 'Add'), 1400);
    });
  });

  /* ---------- Booking form ---------- */
  const dateInput = $('#bDate');
  if (dateInput) dateInput.min = new Date().toISOString().split('T')[0];

  const bookingForm = $('#bookingForm');
  if (bookingForm) {
    bookingForm.addEventListener('submit', e => {
      e.preventDefault();
      if (!bookingForm.checkValidity()) {
        e.stopPropagation();
        bookingForm.classList.add('was-validated');
        return;
      }
      // TODO: send to your backend / WhatsApp / email service here
      showToast('Booking request sent. We will call you to confirm.');
      bookingForm.reset();
      bookingForm.classList.remove('was-validated');
    });
  }

  /* ---------- Newsletter ---------- */
  const newsForm = $('#newsForm');
  const newsMsg = $('#newsMsg');
  if (newsForm) {
    newsForm.addEventListener('submit', e => {
      e.preventDefault();
      const input = $('#newsEmail');
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
      newsMsg.textContent = ok ? 'You are on the list. Cheers!' : 'Enter a valid email address.';
      newsMsg.style.color = ok ? '#8fe3a1' : '#ff6b77';
      if (ok) newsForm.reset();
    });
  }
})();