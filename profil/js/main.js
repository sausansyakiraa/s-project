/* ==========================================================================
   SAUSAN SYAKIRA R — PERSONAL PROFILE
   Vanilla JavaScript (tanpa framework / build tool)
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ------------------------------------------------------------------------
     1. DATA MATA KULIAH SEMESTER 5
     ------------------------------------------------------------------------ */
  const COURSES = [
    {
      name: 'Manajemen Basis Data & Praktikum',
      sks: 3,
      room: 'R.4.12',
      day: 'Senin',
      time: '12:40 - 15:10',
      lecturer: 'Wildan Budiawan Zulfikar, S.T., M.Kom.'
    },
    {
      name: 'Jaringan Komputer & Praktikum',
      sks: 3,
      room: 'R.4.11',
      day: 'Rabu',
      time: '07:00 - 09:30',
      lecturer: 'Cecep Nurul Alam, M.T.'
    },
    {
      name: 'Pengembangan Aplikasi Mobile & Praktikum',
      sks: 3,
      room: 'R.4.01',
      day: 'Selasa',
      time: '15:30 - 18:00',
      lecturer: 'H. Aldy Rialdy Atmadja, M.T.'
    },
    {
      name: 'Pengembangan Aplikasi Web & Praktikum',
      sks: 3,
      room: 'R.4.05',
      day: 'Jumat',
      time: '07:00 - 09:30',
      lecturer: 'Muhammad Deden Firdaus, S.T., M.Kom.'
    },
    {
      name: 'Interaksi Manusia dan Komputer',
      sks: 3,
      room: 'R.4.01',
      day: 'Kamis',
      time: '07:00 - 09:30',
      lecturer: 'Dr. Cepy Slamet, S.T., M.Kom.'
    },
    {
      name: 'Intelegensia Buatan',
      sks: 3,
      room: 'R.4.12',
      day: 'Jumat',
      time: '12:40 - 15:10',
      lecturer: 'Jumadi, S.T., M.Cs.'
    },
    {
      name: 'Manajemen Proyek Perangkat Lunak',
      sks: 3,
      room: 'R.4.01',
      day: 'Senin',
      time: '15:30 - 18:00',
      lecturer: 'Agung Wahana, S.E., M.T.'
    }
  ];

  const WEEKDAYS_ORDER = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];
  const INDONESIAN_DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const TODAY_NAME = INDONESIAN_DAYS[new Date().getDay()];

  /* ------------------------------------------------------------------------
     2. HELPER UTILITIES
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ------------------------------------------------------------------------
     3. DARK MODE TOGGLE (localStorage + prefers-color-scheme)
     ------------------------------------------------------------------------ */
  function initThemeToggle() {
    const toggleBtn = document.getElementById('theme-toggle');
    if (!toggleBtn) return;

    const root = document.documentElement;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    function applyTheme(theme) {
      const isDark = theme === 'dark';
      if (isDark) {
        root.setAttribute('data-theme', 'dark');
      } else {
        root.removeAttribute('data-theme');
      }
      toggleBtn.setAttribute('aria-pressed', String(isDark));
      toggleBtn.setAttribute('aria-label', isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap');
    }

    // Sinkronkan state awal tombol
    const initialDark = root.getAttribute('data-theme') === 'dark';
    applyTheme(initialDark ? 'dark' : 'light');

    toggleBtn.addEventListener('click', () => {
      const nextTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme);
      try {
        localStorage.setItem('ssr-theme', nextTheme);
      } catch (e) {
        // Abaikan jika storage tidak tersedia
      }
    });

    // Ikuti perubahan sistem jika user belum memilih secara manual
    mediaQuery.addEventListener('change', (e) => {
      let saved = null;
      try {
        saved = localStorage.getItem('ssr-theme');
      } catch (err) {
        saved = null;
      }
      if (!saved) {
        applyTheme(e.matches ? 'dark' : 'light');
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. MOBILE NAVIGATION & ACTIVE SECTION HIGHLIGHT (IntersectionObserver)
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const nav = document.getElementById('primary-nav');
    const toggleBtn = document.getElementById('nav-toggle');
    const navLinks = document.querySelectorAll('[data-nav-link]');

    function closeMenu() {
      if (!nav || !toggleBtn) return;
      nav.classList.remove('is-open');
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.setAttribute('aria-label', 'Buka menu navigasi');
    }

    if (nav && toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const isOpen = nav.classList.toggle('is-open');
        toggleBtn.setAttribute('aria-expanded', String(isOpen));
        toggleBtn.setAttribute('aria-label', isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi');
      });

      navLinks.forEach((link) => {
        link.addEventListener('click', closeMenu);
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && nav.classList.contains('is-open')) {
          closeMenu();
          toggleBtn.focus();
        }
      });

      document.addEventListener('click', (e) => {
        if (
          nav.classList.contains('is-open') &&
          !nav.contains(e.target) &&
          !toggleBtn.contains(e.target)
        ) {
          closeMenu();
        }
      });
    }

    // Highlight menu aktif sesuai section yang terlihat
    const sections = Array.from(navLinks)
      .map((link) => {
        const id = link.getAttribute('href');
        return id && id.startsWith('#') ? document.querySelector(id) : null;
      })
      .filter(Boolean);

    if ('IntersectionObserver' in window && sections.length > 0) {
      const sectionObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = '#' + entry.target.id;
              navLinks.forEach((link) => {
                link.classList.toggle('is-active', link.getAttribute('href') === id);
              });
            }
          });
        },
        {
          rootMargin: '-35% 0px -55% 0px',
          threshold: 0
        }
      );

      sections.forEach((sec) => sectionObserver.observe(sec));
    }
  }

  /* ------------------------------------------------------------------------
     5. PROFILE PHOTO FALLBACK ("SS")
     ------------------------------------------------------------------------ */
  function initPhotoFallback() {
    const img = document.getElementById('profile-photo-img');
    const fallback = document.getElementById('profile-photo-fallback');
    if (!img || !fallback) return;

    function showFallback() {
      const picture = img.closest('picture');
      if (picture) picture.hidden = true;
      fallback.hidden = false;
    }

    img.addEventListener('error', showFallback);

    if (img.complete && img.naturalWidth === 0) {
      showFallback();
    }
  }

  /* ------------------------------------------------------------------------
     6. TYPEWRITER EFFECT DI HERO
     ------------------------------------------------------------------------ */
  function initTypewriter() {
    const target = document.getElementById('typewriter-text');
    if (!target) return;

    const phrases = [
      'Mahasiswa Teknik Informatika',
      'Selalu Ingin Belajar',
      'Penjelajah Dunia Teknologi'
    ];

    // Jika user mengaktifkan prefers-reduced-motion, tampilkan statis
    if (prefersReducedMotion) {
      target.textContent = phrases[0];
      return;
    }

    let phraseIndex = 0;
    let charIndex = phrases[0].length;
    let isDeleting = false;

    function tick() {
      const current = phrases[phraseIndex];

      if (isDeleting) {
        charIndex -= 1;
        target.textContent = current.slice(0, charIndex);
      } else {
        charIndex += 1;
        target.textContent = current.slice(0, charIndex);
      }

      let delay = isDeleting ? 40 : 75;

      if (!isDeleting && charIndex === current.length) {
        delay = 2200;
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        delay = 380;
      }

      window.setTimeout(tick, delay);
    }

    window.setTimeout(() => {
      isDeleting = true;
      tick();
    }, 2200);
  }

  /* ------------------------------------------------------------------------
     7. SCROLL REVEAL & COUNTER COUNT-UP (IntersectionObserver)
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    const items = document.querySelectorAll('[data-reveal]');
    if (!items.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = entry.target.getAttribute('data-reveal-delay');
            if (delay) {
              entry.target.style.transitionDelay = delay + 'ms';
            }
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -36px 0px'
      }
    );

    items.forEach((el) => revealObserver.observe(el));
  }

  function initCounters() {
    const counters = document.querySelectorAll('[data-count-target]');
    if (!counters.length || prefersReducedMotion || !('IntersectionObserver' in window)) {
      return;
    }

    function animateCount(el) {
      const target = Number(el.getAttribute('data-count-target'));
      if (Number.isNaN(target)) return;

      const duration = target > 100 ? 1100 : 750;
      const startTime = performance.now();
      const startValue = target > 1000 ? target - 24 : 0;

      function step(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(startValue + (target - startValue) * eased);
        el.textContent = String(current);
        if (progress < 1) {
          requestAnimationFrame(step);
        }
      }

      requestAnimationFrame(step);
    }

    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );

    counters.forEach((el) => counterObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     8. MATA KULIAH: FILTER, PENCARIAN, TOGGLE GRID / JADWAL MINGGUAN
     ------------------------------------------------------------------------ */
  function initCourses() {
    const container = document.getElementById('courses-container');
    const emptyState = document.getElementById('courses-empty');
    const summaryEl = document.getElementById('courses-summary');
    const searchInput = document.getElementById('course-search');
    const dayButtons = document.querySelectorAll('.day-filter__btn');
    const viewButtons = document.querySelectorAll('.view-toggle__btn');
    const resetBtn = document.getElementById('reset-course-filter');

    if (!container) return;

    const state = {
      day: 'Semua',
      query: '',
      view: 'grid'
    };

    function getFilteredCourses() {
      const q = state.query.trim().toLowerCase();
      return COURSES.filter((course) => {
        const matchDay = state.day === 'Semua' || course.day === state.day;
        const matchQuery =
          !q ||
          course.name.toLowerCase().includes(q) ||
          course.lecturer.toLowerCase().includes(q) ||
          course.room.toLowerCase().includes(q);
        return matchDay && matchQuery;
      });
    }

    function updateSummary(list) {
      if (!summaryEl) return;
      const totalSks = list.reduce((sum, item) => sum + item.sks, 0);
      summaryEl.innerHTML =
        'Menampilkan <strong>' +
        list.length +
        '</strong> mata kuliah &middot; <strong>' +
        totalSks +
        ' SKS</strong>';
    }

    function renderGrid(list) {
      container.className = 'courses-grid';
      container.innerHTML = list
        .map((course, idx) => {
          const isToday = course.day === TODAY_NAME;
          const delayStyle = prefersReducedMotion ? '' : ' style="animation-delay:' + idx * 45 + 'ms"';
          return (
            '<article class="course-card' +
            (isToday ? ' course-card--today' : '') +
            '"' +
            delayStyle +
            '>' +
            '  <div class="course-card__badges">' +
            '    <span class="badge badge--day">' +
            escapeHtml(course.day) +
            '</span>' +
            '    <span class="badge badge--sks">' +
            escapeHtml(course.sks) +
            ' SKS</span>' +
            (isToday ? '    <span class="badge badge--today">Hari ini</span>' : '') +
            '  </div>' +
            '  <h3 class="course-card__title">' +
            escapeHtml(course.name) +
            '</h3>' +
            '  <div class="course-card__meta">' +
            '    <div class="course-card__row">' +
            '      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>' +
            '      <span>' +
            escapeHtml(course.time) +
            ' &middot; ' +
            escapeHtml(course.room) +
            '</span>' +
            '    </div>' +
            '    <div class="course-card__row">' +
            '      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>' +
            '      <span>' +
            escapeHtml(course.lecturer) +
            '</span>' +
            '    </div>' +
            '  </div>' +
            '</article>'
          );
        })
        .join('');
    }

    function renderSchedule(list) {
      container.className = 'courses-schedule';
      const daysToRender = state.day === 'Semua' ? WEEKDAYS_ORDER : [state.day];

      container.innerHTML = daysToRender
        .map((day, idx) => {
          const isToday = day === TODAY_NAME;
          const dayCourses = list
            .filter((c) => c.day === day)
            .sort((a, b) => a.time.localeCompare(b.time));
          const delayStyle = prefersReducedMotion ? '' : ' style="animation-delay:' + idx * 45 + 'ms"';

          const itemsMarkup = dayCourses.length
            ? '<div class="schedule-col__list">' +
              dayCourses
                .map(
                  (c) =>
                    '<article class="schedule-item">' +
                    '  <span class="schedule-item__time">' +
                    escapeHtml(c.time) +
                    ' &middot; ' +
                    escapeHtml(c.room) +
                    '</span>' +
                    '  <h4 class="schedule-item__title">' +
                    escapeHtml(c.name) +
                    '</h4>' +
                    '  <p class="schedule-item__sub">' +
                    escapeHtml(c.sks) +
                    ' SKS &middot; ' +
                    escapeHtml(c.lecturer) +
                    '</p>' +
                    '</article>'
                )
                .join('') +
              '</div>'
            : '<p class="schedule-col__empty">Tidak ada jadwal</p>';

          return (
            '<div class="schedule-col' +
            (isToday ? ' schedule-col--today' : '') +
            '"' +
            delayStyle +
            '>' +
            '  <div class="schedule-col__header">' +
            '    <h3 class="schedule-col__day">' +
            escapeHtml(day) +
            '</h3>' +
            (isToday ? '<span class="badge badge--today">Hari ini</span>' : '') +
            '  </div>' +
            itemsMarkup +
            '</div>'
          );
        })
        .join('');
    }

    function render() {
      const filtered = getFilteredCourses();
      updateSummary(filtered);

      if (filtered.length === 0) {
        container.innerHTML = '';
        if (emptyState) emptyState.hidden = false;
        return;
      }

      if (emptyState) emptyState.hidden = true;

      if (state.view === 'schedule') {
        renderSchedule(filtered);
      } else {
        renderGrid(filtered);
      }
    }

    // Event: Filter hari
    dayButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.day = btn.getAttribute('data-day') || 'Semua';
        dayButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        render();
      });
    });

    // Event: Pencarian
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.query = e.target.value;
        render();
      });
    }

    // Event: Toggle Grid / Jadwal Mingguan
    viewButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.view = btn.getAttribute('data-view') || 'grid';
        viewButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        render();
      });
    });

    // Event: Reset filter dari empty state
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state.day = 'Semua';
        state.query = '';
        if (searchInput) searchInput.value = '';
        dayButtons.forEach((b) => {
          const isAll = b.getAttribute('data-day') === 'Semua';
          b.classList.toggle('is-active', isAll);
          b.setAttribute('aria-selected', String(isAll));
        });
        render();
      });
    }

    // Render awal
    render();
  }

  /* ------------------------------------------------------------------------
     9. SALIN EMAIL DENGAN FEEDBACK "Tersalin!"
     ------------------------------------------------------------------------ */
  function initCopyEmail() {
    const copyBtn = document.getElementById('copy-email-btn');
    const copyLabel = document.getElementById('copy-email-label');
    if (!copyBtn || !copyLabel) return;

    let resetTimer = null;

    function showCopiedFeedback() {
      copyLabel.textContent = 'Tersalin!';
      copyBtn.classList.add('is-copied');
      if (resetTimer) window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        copyLabel.textContent = 'Salin email';
        copyBtn.classList.remove('is-copied');
      }, 2200);
    }

    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.getAttribute('data-email') || 'sausansyakiraa@gmail.com';
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          const temp = document.createElement('textarea');
          temp.value = email;
          temp.setAttribute('readonly', '');
          temp.style.position = 'fixed';
          temp.style.opacity = '0';
          document.body.appendChild(temp);
          temp.select();
          document.execCommand('copy');
          document.body.removeChild(temp);
        }
        showCopiedFeedback();
      } catch (e) {
        showCopiedFeedback();
      }
    });
  }

  /* ------------------------------------------------------------------------
     10. SCROLL PROGRESS BAR, NAVBAR SHADOW, BACK TO TOP
     ------------------------------------------------------------------------ */
  function initScrollEffects() {
    const progressBar = document.getElementById('scroll-progress-bar');
    const navbar = document.getElementById('navbar');
    const backToTop = document.getElementById('back-to-top');

    let ticking = false;

    function updateOnScroll() {
      const scrollY = window.scrollY || window.pageYOffset;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0;

      if (progressBar) {
        progressBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      }

      if (navbar) {
        navbar.classList.toggle('is-scrolled', scrollY > 12);
      }

      if (backToTop) {
        if (scrollY > 420) {
          backToTop.hidden = false;
          requestAnimationFrame(() => backToTop.classList.add('is-visible'));
        } else {
          backToTop.classList.remove('is-visible');
          window.setTimeout(() => {
            if (window.scrollY <= 420) backToTop.hidden = true;
          }, 250);
        }
      }

      ticking = false;
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          requestAnimationFrame(updateOnScroll);
          ticking = true;
        }
      },
      { passive: true }
    );

    if (backToTop) {
      backToTop.addEventListener('click', () => {
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
      });
    }

    updateOnScroll();
  }

  /* ------------------------------------------------------------------------
     11. EFEK TOMBOL (RIPPLE + MAGNETIC RINGAN DI DESKTOP)
     ------------------------------------------------------------------------ */
  function initButtonEffects() {
    if (prefersReducedMotion) return;

    // Ripple saat tombol diklik
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.btn');
      if (!btn) return;

      const rect = btn.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const ripple = document.createElement('span');
      ripple.className = 'btn__ripple';
      ripple.style.width = size + 'px';
      ripple.style.height = size + 'px';
      ripple.style.left = e.clientX - rect.left - size / 2 + 'px';
      ripple.style.top = e.clientY - rect.top - size / 2 + 'px';

      btn.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());
    });

    // Magnetic ringan hanya untuk pointer mouse
    if (!hasFinePointer) return;

    const magneticBtns = document.querySelectorAll('[data-magnetic]');
    magneticBtns.forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.14;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.14;
        btn.style.transform = 'translate(' + x.toFixed(1) + 'px, ' + y.toFixed(1) + 'px)';
      });

      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     12. CUSTOM CURSOR HALUS (HANYA DESKTOP MOUSE)
     ------------------------------------------------------------------------ */
  function initCustomCursor() {
    if (!hasFinePointer || prefersReducedMotion) return;

    const dot = document.getElementById('cursor-dot');
    const ring = document.getElementById('cursor-ring');
    if (!dot || !ring) return;

    document.documentElement.classList.add('has-custom-cursor');

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let visible = false;

    const interactiveSelector = 'a, button, input, .bento__card, .course-card, .project-card';

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.transform = 'translate3d(' + mouseX + 'px, ' + mouseY + 'px, 0)';

      if (!visible) {
        visible = true;
        ringX = mouseX;
        ringY = mouseY;
        dot.classList.add('is-visible');
        ring.classList.add('is-visible');
      }

      const isInteractive = Boolean(e.target.closest(interactiveSelector));
      ring.classList.toggle('is-hover', isInteractive);
    });

    document.addEventListener('mouseleave', () => {
      visible = false;
      dot.classList.remove('is-visible');
      ring.classList.remove('is-visible');
    });

    function animateRing() {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      ring.style.transform = 'translate3d(' + ringX.toFixed(1) + 'px, ' + ringY.toFixed(1) + 'px, 0)';
      requestAnimationFrame(animateRing);
    }

    requestAnimationFrame(animateRing);
  }

  /* ------------------------------------------------------------------------
     INIT SEMUA FITUR SAAT DOM SIAP
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initNavigation();
    initPhotoFallback();
    initTypewriter();
    initScrollReveal();
    initCounters();
    initCourses();
    initCopyEmail();
    initScrollEffects();
    initButtonEffects();
    initCustomCursor();
  });
})();
