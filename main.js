/* ============================================================
   Minnan salonki – main.js
   ============================================================ */

'use strict';

/* ---------- HAMBURGER MENU ---------- */
(function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  if (!hamburger || !mobileMenu) return;

  const mobileLinks = mobileMenu.querySelectorAll('a');

  function openMenu() {
    mobileMenu.classList.add('open');
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    mobileMenu.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.contains('open');
    isOpen ? closeMenu() : openMenu();
  });

  mobileLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Sulje ESC-näppäimellä
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
      closeMenu();
      hamburger.focus();
    }
  });

  // Sulje klikatessa menun ulkopuolelle
  document.addEventListener('click', (e) => {
    if (
      mobileMenu.classList.contains('open') &&
      !mobileMenu.contains(e.target) &&
      !hamburger.contains(e.target)
    ) {
      closeMenu();
    }
  });
})();

/* ---------- NAVIGAATION SCROLL-VARJO ---------- */
(function initNavScroll() {
  const nav = document.querySelector('nav');
  if (!nav) return;

  let ticking = false;

  function updateNav() {
    if (window.scrollY > 40) {
      nav.style.boxShadow = '0 2px 20px rgba(30, 77, 43, 0.10)';
    } else {
      nav.style.boxShadow = 'none';
    }
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(updateNav);
      ticking = true;
    }
  }, { passive: true });
})();

/* ---------- SCROLL-ANIMAATIOT (fade-up) ---------- */
(function initScrollAnimations() {
  const fadeEls = document.querySelectorAll('.fade-up');
  if (!fadeEls.length) return;

  // Tarkista reduced motion
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    fadeEls.forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      // Laske elementin järjestys sen sisaruksien joukossa samassa sektiossa
      const section = entry.target.closest('section, div');
      const siblings = section
        ? [...section.querySelectorAll('.fade-up:not(.visible)')]
        : [entry.target];
      const idx = siblings.indexOf(entry.target);
      const delay = Math.max(0, idx) * 80;

      setTimeout(() => {
        entry.target.classList.add('visible');
      }, delay);

      observer.unobserve(entry.target);
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px'
  });

  fadeEls.forEach(el => observer.observe(el));
})();

/* ---------- YHTEYDENOTTOLOMAKE ---------- */
(function initContactForm() {
  const form = document.getElementById('contactForm');
  const formMessage = document.getElementById('formMessage');

  if (!form || !formMessage) return;

  // Kentät
  const nameInput    = document.getElementById('name');
  const phoneInput   = document.getElementById('phone');
  const messageInput = document.getElementById('message');
  const submitBtn    = form.querySelector('.btn-submit');

  /* -- Validointiapurit -- */
  function showFieldError(input, message) {
    input.style.borderColor = '#e88';
    input.style.boxShadow   = '0 0 0 3px rgba(220, 80, 80, 0.1)';
    input.setAttribute('aria-invalid', 'true');

    let hint = input.parentElement.querySelector('.field-error');
    if (!hint) {
      hint = document.createElement('span');
      hint.className  = 'field-error';
      hint.style.cssText = 'display:block;font-size:0.78rem;color:#a00;margin-top:0.3rem;';
      input.parentElement.appendChild(hint);
    }
    hint.textContent = message;
  }

  function clearFieldError(input) {
    input.style.borderColor = '';
    input.style.boxShadow   = '';
    input.removeAttribute('aria-invalid');

    const hint = input.parentElement.querySelector('.field-error');
    if (hint) hint.remove();
  }

  function validateName(value) {
    if (!value) return 'Kirjoita nimesi.';
    if (value.length < 2) return 'Nimen täytyy olla vähintään 2 merkkiä.';
    return null;
  }

  function validatePhone(value) {
    if (!value) return 'Kirjoita puhelinnumerosi.';
    const digits = value.replace(/\s/g, '');
    if (!/^\+?[\d]{6,15}$/.test(digits)) return 'Tarkista puhelinnumero.';
    return null;
  }

  function validateMessage(value) {
    if (!value) return 'Kirjoita viesti.';
    if (value.length < 5) return 'Viesti on liian lyhyt.';
    return null;
  }

  /* -- Live-validointi blur-tapahtumalla -- */
  nameInput.addEventListener('blur', () => {
    const err = validateName(nameInput.value.trim());
    err ? showFieldError(nameInput, err) : clearFieldError(nameInput);
  });

  phoneInput.addEventListener('blur', () => {
    const err = validatePhone(phoneInput.value.trim());
    err ? showFieldError(phoneInput, err) : clearFieldError(phoneInput);
  });

  messageInput.addEventListener('blur', () => {
    const err = validateMessage(messageInput.value.trim());
    err ? showFieldError(messageInput, err) : clearFieldError(messageInput);
  });

  /* -- Poista virhe kun käyttäjä alkaa kirjoittaa -- */
  [nameInput, phoneInput, messageInput].forEach(input => {
    input.addEventListener('input', () => clearFieldError(input));
  });

  /* -- Näytä lomakeviesti -- */
  function showFormMessage(type, text) {
    formMessage.className  = `form-message ${type}`;
    formMessage.textContent = text;
    formMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function hideFormMessage() {
    formMessage.className  = 'form-message';
    formMessage.textContent = '';
    formMessage.style.display = 'none';
  }

  /* -- Lähetys -- */
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideFormMessage();

    const nameVal    = nameInput.value.trim();
    const phoneVal   = phoneInput.value.trim();
    const messageVal = messageInput.value.trim();

    // Validoi kaikki pakolliset kentät
    const nameErr    = validateName(nameVal);
    const phoneErr   = validatePhone(phoneVal);
    const messageErr = validateMessage(messageVal);

    let hasError = false;

    if (nameErr) {
      showFieldError(nameInput, nameErr);
      hasError = true;
    }
    if (phoneErr) {
      showFieldError(phoneInput, phoneErr);
      hasError = true;
    }
    if (messageErr) {
      showFieldError(messageInput, messageErr);
      hasError = true;
    }

    if (hasError) {
      // Vie fokus ensimmäiseen virheelliseen kenttään
      const firstError = form.querySelector('[aria-invalid="true"]');
      if (firstError) firstError.focus();
      return;
    }

    // Lähetys
    submitBtn.disabled     = true;
    submitBtn.textContent  = 'Lähetetään...';

    try {
      const formData = new FormData(form);
      const response = await fetch(form.action, {
        method:  'POST',
        body:    formData,
        headers: { Accept: 'application/json' }
      });

      if (response.ok) {
        showFormMessage(
          'success',
          'Viesti lähetetty. Palataan asiaan saman arkipäivän aikana.'
        );
        form.reset();
        [nameInput, phoneInput, messageInput].forEach(clearFieldError);
      } else {
        const data = await response.json().catch(() => ({}));
        const serverMsg = data?.errors?.map(err => err.message).join(', ');
        throw new Error(serverMsg || 'Palvelinvirhe');
      }
    } catch (err) {
      console.error('Lomakkeen lähetys epäonnistui:', err);
      showFormMessage(
        'error',
        'Viestin lähetys epäonnistui. Soita suoraan numeroon 040 0450902.'
      );
    } finally {
      submitBtn.disabled    = false;
      submitBtn.textContent = 'Lähetä viesti';
    }
  });
})();

/* ---------- AKTIIVINEN NAVIGOINTILINKKI ---------- */
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('.nav-links a:not(.nav-cta)');

  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === `#${entry.target.id}`) {
          link.style.color = 'var(--green-dark)';
          link.style.fontWeight = '600';
        } else {
          link.style.color = '';
          link.style.fontWeight = '';
        }
      });
    });
  }, {
    rootMargin: '-40% 0px -55% 0px',
    threshold:  0
  });

  sections.forEach(section => observer.observe(section));
})();

/* ---------- LOGO BAR – HOVER-VÄRI ---------- */
(function initLogoBar() {
  const items = document.querySelectorAll('.logo-bar-item');
  if (!items.length) return;

  // CSS hoitaa hover-efektin, tässä lisätään keyboard-tuki
  items.forEach(item => {
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'img');

    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        item.classList.toggle('hovered');
      }
    });
  });
})();

/* ---------- MASONRY-GRID GALLERIA – KEYBOARD NAVIGATION ---------- */
(function initGallery() {
  const items = document.querySelectorAll('.masonry-item');
  if (!items.length) return;

  items.forEach(item => {
    item.setAttribute('tabindex', '0');

    // Näytä overlay myös fokuksessa
    item.addEventListener('focus', () => {
      const overlay = item.querySelector('.masonry-overlay');
      if (overlay) overlay.style.opacity = '1';
    });

    item.addEventListener('blur', () => {
      const overlay = item.querySelector('.masonry-overlay');
      if (overlay) overlay.style.opacity = '';
    });
  });
})();

/* ---------- SMOOTH SCROLL ANKKURILINKEILLE ---------- */
(function initSmoothScroll() {
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;

    const targetId = link.getAttribute('href').slice(1);
    if (!targetId) return;

    const target = document.getElementById(targetId);
    if (!target) return;

    e.preventDefault();

    const navHeight = document.querySelector('nav')?.offsetHeight ?? 68;
    const top = target.getBoundingClientRect().top + window.scrollY - navHeight - 16;

    window.scrollTo({ top, behavior: 'smooth' });
  });
})();