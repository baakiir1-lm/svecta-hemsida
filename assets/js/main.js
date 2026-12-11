/**
 * Svecta AB — Interactive Scripts
 * Navigation scroll state, mobile drawer, reveal animations,
 * service category filtering, FAQ accordion, and contact form handling.
 */

document.addEventListener('DOMContentLoaded', () => {
  initHeaderScroll();
  initMobileMenu();
  initScrollReveal();
  initServiceFilters();
  initFaqAccordion();
  initContactForm();
  initCurrentYear();
});

/* 1. Sticky Header Scroll State */
function initHeaderScroll() {
  const header = document.querySelector('.site-header--hero');
  if (!header) return;

  const updateHeader = () => {
    if (window.scrollY > 36) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  };

  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });
}

/* 2. Accessible Mobile Drawer */
function initMobileMenu() {
  const toggle = document.querySelector('[data-nav-toggle]');
  const menu = document.querySelector('[data-mobile-menu]');
  if (!toggle || !menu) return;

  const setOpen = (isOpen) => {
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Stäng meny' : 'Öppna meny');
    menu.classList.toggle('is-open', isOpen);
    menu.setAttribute('aria-hidden', String(!isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  };

  toggle.addEventListener('click', () => {
    const currentlyOpen = toggle.getAttribute('aria-expanded') === 'true';
    setOpen(!currentlyOpen);
  });

  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
}

/* 3. Scroll Reveal Animations */
function initScrollReveal() {
  const elements = document.querySelectorAll('[data-reveal]');
  if (!elements.length) return;

  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  elements.forEach((el) => observer.observe(el));
}

/* 4. Service Category Filter Tabs (tjanster.html) */
function initServiceFilters() {
  const buttons = document.querySelectorAll('[data-filter-btn]');
  const groups = document.querySelectorAll('[data-service-group]');
  if (!buttons.length || !groups.length) return;

  const applyFilter = (category) => {
    buttons.forEach((btn) => {
      const active = btn.dataset.filterBtn === category;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    groups.forEach((group) => {
      const show = category === 'alla' || group.dataset.serviceGroup === category;
      group.classList.toggle('is-hidden', !show);
    });
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => applyFilter(btn.dataset.filterBtn));
  });

  // Respect URL hash on arrival (#bygg or #digitalisering)
  const hash = window.location.hash.replace('#', '');
  if (hash === 'bygg' || hash === 'digitalisering') {
    applyFilter('alla');
  }
}

/* 5. FAQ Accordion (kontakt.html) */
function initFaqAccordion() {
  const triggers = document.querySelectorAll('[data-faq-trigger]');
  if (!triggers.length) return;

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;

      // Close sibling panels for crisp reading
      triggers.forEach((other) => {
        if (other !== trigger) {
          other.setAttribute('aria-expanded', 'false');
          const otherPanel = document.getElementById(other.getAttribute('aria-controls'));
          if (otherPanel) otherPanel.classList.remove('is-open');
        }
      });

      trigger.setAttribute('aria-expanded', String(!expanded));
      if (panel) panel.classList.toggle('is-open', !expanded);
    });
  });
}

/* 6. Contact Form Validation & Submission (kontakt.html) */
function initContactForm() {
  const form = document.querySelector('[data-contact-form]');
  if (!form) return;

  const subjectSelect = form.querySelector('#amne');
  const feedback = document.querySelector('[data-form-feedback]');
  const submitBtn = form.querySelector('button[type="submit"]');

  // Pre-select topic if passed via URL query (?amne=...)
  const params = new URLSearchParams(window.location.search);
  const preselectedTopic = params.get('amne');
  if (preselectedTopic && subjectSelect) {
    const match = Array.from(subjectSelect.options).find(
      (opt) => opt.value.toLowerCase() === preselectedTopic.toLowerCase()
    );
    if (match) subjectSelect.value = match.value;
  }

  const validateField = (field) => {
    const errorEl = form.querySelector(`[data-error-for="${field.id}"]`);
    let isValid = true;
    let message = '';

    const value = field.value.trim();

    if (field.hasAttribute('required')) {
      if (field.type === 'checkbox' && !field.checked) {
        isValid = false;
        message = 'Du behöver godkänna att vi behandlar dina uppgifter för att kunna svara.';
      } else if (field.type !== 'checkbox' && !value) {
        isValid = false;
        message = 'Detta fält är obligatoriskt.';
      }
    }

    if (isValid && field.type === 'email' && value) {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(value)) {
        isValid = false;
        message = 'Ange en giltig e-postadress.';
      }
    }

    if (field.type !== 'checkbox') {
      field.classList.toggle('is-invalid', !isValid);
    }

    if (errorEl) {
      errorEl.textContent = message;
      errorEl.classList.toggle('is-visible', !isValid);
    }

    return isValid;
  };

  const fields = Array.from(form.querySelectorAll('input, select, textarea'));
  fields.forEach((field) => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.classList.contains('is-invalid')) validateField(field);
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    let formValid = true;
    let firstInvalid = null;

    fields.forEach((field) => {
      if (!validateField(field)) {
        formValid = false;
        if (!firstInvalid) firstInvalid = field;
      }
    });

    if (!formValid) {
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const formData = {
      namn: form.querySelector('#namn').value.trim(),
      foretag: form.querySelector('#foretag').value.trim(),
      epost: form.querySelector('#epost').value.trim(),
      telefon: form.querySelector('#telefon').value.trim(),
      amne: subjectSelect ? subjectSelect.value : 'Allmän fråga',
      meddelande: form.querySelector('#meddelande').value.trim()
    };

    const endpoint = form.dataset.formEndpoint?.trim();
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Skickar förfrågan...';

    try {
      if (endpoint) {
        // Real submission if user configured Formspree, Web3Forms, or own API
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(formData)
        });
        if (!res.ok) throw new Error('Kunde inte skicka meddelandet.');

        showFeedback(
          feedback,
          'success',
          'Tack för ditt meddelande!',
          `Vi har tagit emot din förfrågan om <strong>${escapeHtml(formData.amne)}</strong> och återkommer till <strong>${escapeHtml(formData.epost)}</strong> så snart vi kan, normalt inom en arbetsdag.`
        );
        form.reset();
      } else {
        // Local / static preview mode: confirm & offer instant mailto launch
        const contactEmail = form.dataset.fallbackEmail || 'info@svecta.se';
        const mailSubject = encodeURIComponent(`[Svecta hemsida] ${formData.amne} – ${formData.namn}`);
        const mailBody = encodeURIComponent(
          `Namn: ${formData.namn}\n` +
          (formData.foretag ? `Företag: ${formData.foretag}\n` : '') +
          `E-post: ${formData.epost}\n` +
          (formData.telefon ? `Telefon: ${formData.telefon}\n` : '') +
          `Ämne: ${formData.amne}\n\n` +
          `Meddelande:\n${formData.meddelande}`
        );
        const mailtoUrl = `mailto:${contactEmail}?subject=${mailSubject}&body=${mailBody}`;

        showFeedback(
          feedback,
          'success',
          'Tack! Din förfrågan är redo att skickas',
          `Tack <strong>${escapeHtml(formData.namn)}</strong>! Formuläret är validerat för ämnet <strong>${escapeHtml(formData.amne)}</strong>. För att skicka direkt från din e-postklient kan du klicka nedan (eller koppla en formulärtjänst som Formspree i <code>kontakt.html</code> när sidan publiceras).`,
          `<div class="form-feedback-actions">
            <a class="btn btn--primary btn--sm" href="${mailtoUrl}">Öppna i e-postprogram</a>
          </div>`
        );
        form.reset();
      }
    } catch (err) {
      showFeedback(
        feedback,
        'error',
        'Något gick fel',
        'Meddelandet kunde tyvärr inte skickas just nu. Försök igen eller mejla oss direkt på <a href="mailto:info@svecta.se" style="text-decoration:underline;">info@svecta.se</a>.'
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnText;
    }
  });
}

function showFeedback(el, type, title, messageHtml, extraHtml = '') {
  if (!el) return;
  el.className = `form-feedback is-${type}`;
  el.innerHTML = `<h3>${title}</h3><p>${messageHtml}</p>${extraHtml}`;
  el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, (m) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[m]);
}

/* 7. Dynamic Footer Year */
function initCurrentYear() {
  const year = new Date().getFullYear();
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = String(year);
  });
}
