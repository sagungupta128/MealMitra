/* ==========================================================================
   MealMitra — Main Interactive Script (Vanilla JavaScript)
   Handles:
     - Sticky header scroll elevation
     - Responsive mobile navigation menu
     - Scroll reveal entrance animations
     - Animated illustrative impact counters
     - Featured donation category filtering
     - Interactive donation details modal
     - Footer dynamic year
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initStickyHeader();
  initMobileMenu();
  initScrollReveal();
  initImpactCounters();
  initDonationFilters();
  initDonationModal();
  initFaqAccordion();
  initContactForm();
  initCurrentYear();
});

/* --------------------------------------------------------------------------
   1. Sticky Header Scroll State
   -------------------------------------------------------------------------- */
function initStickyHeader() {
  const header = document.getElementById('siteHeader');
  if (!header) return;

  const updateHeader = () => {
    if (window.scrollY > 18) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });
}

/* --------------------------------------------------------------------------
   2. Responsive Mobile Menu
   -------------------------------------------------------------------------- */
function initMobileMenu() {
  const toggle = document.getElementById('menuToggle');
  const menu = document.getElementById('mobileMenu');
  if (!toggle || !menu) return;

  const closeMenu = () => {
    toggle.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    menu.hidden = true;
  };

  const openMenu = () => {
    toggle.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    menu.hidden = false;
  };

  toggle.addEventListener('click', () => {
    const isOpen = toggle.getAttribute('aria-expanded') === 'true';
    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  // Close menu when clicking a link inside it
  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  // Close menu on Escape key
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !menu.hidden) {
      closeMenu();
      toggle.focus();
    }
  });

  // Close mobile menu automatically when resizing back to desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth > 960 && !menu.hidden) {
      closeMenu();
    }
  });
}

/* --------------------------------------------------------------------------
   3. Scroll Reveal Animations
   -------------------------------------------------------------------------- */
function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -30px 0px' }
  );

  elements.forEach((el) => observer.observe(el));
}

/* --------------------------------------------------------------------------
   4. Animated Impact Statistics Counters (Illustrative Demo Numbers)
   -------------------------------------------------------------------------- */
function initImpactCounters() {
  const counters = document.querySelectorAll('.counter');
  if (!counters.length) return;

  const formatValue = (num, suffix) => `${num.toLocaleString('en-IN')}${suffix}`;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const animateCounter = (el) => {
    const target = Number(el.dataset.target || 0);
    const suffix = el.dataset.suffix || '';

    if (prefersReducedMotion) {
      el.textContent = formatValue(target, suffix);
      return;
    }

    const duration = 1400;
    const startTime = performance.now();

    const step = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic for a natural finish
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = formatValue(current, suffix);

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = formatValue(target, suffix);
      }
    };

    requestAnimationFrame(step);
  };

  if (!('IntersectionObserver' in window)) {
    counters.forEach(animateCounter);
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.35 }
  );

  counters.forEach((counter) => observer.observe(counter));
}

/* --------------------------------------------------------------------------
   5. Featured Food Donations Category Filter
   -------------------------------------------------------------------------- */
function initDonationFilters() {
  const filterButtons = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.donation-card');
  if (!filterButtons.length || !cards.length) return;

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.dataset.filter;

      filterButtons.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-selected', String(isActive));
      });

      cards.forEach((card) => {
        const category = card.dataset.category;
        const shouldShow = selected === 'all' || category === selected;
        card.classList.toggle('is-hidden', !shouldShow);
      });
    });
  });
}

/* --------------------------------------------------------------------------
   6. Donation Details Modal
   -------------------------------------------------------------------------- */
function initDonationModal() {
  const modal = document.getElementById('donationModal');
  const closeBtn = document.getElementById('modalClose');
  const dismissBtn = document.getElementById('modalDismiss');
  const detailButtons = document.querySelectorAll('.view-details-btn');

  if (!modal || !detailButtons.length) return;

  const modalImage = document.getElementById('modalImage');
  const modalCategory = document.getElementById('modalCategory');
  const modalTitle = document.getElementById('modalTitle');
  const modalStatus = document.getElementById('modalStatus');
  const modalDonor = document.getElementById('modalDonor');
  const modalQuantity = document.getElementById('modalQuantity');
  const modalLocation = document.getElementById('modalLocation');
  const modalWindow = document.getElementById('modalWindow');
  const modalNotes = document.getElementById('modalNotes');

  let lastTrigger = null;

  const openModal = (button) => {
    lastTrigger = button;
    const data = button.dataset;

    modalImage.src = data.image || '';
    modalImage.alt = data.title || 'Sample food donation';
    modalCategory.textContent = data.category || '';
    modalTitle.textContent = data.title || '';
    modalDonor.textContent = data.donor || '';
    modalQuantity.textContent = data.quantity || '';
    modalLocation.textContent = data.location || '';
    modalWindow.textContent = data.window || '';
    modalNotes.textContent = data.notes || '';

    const statusText = data.status || 'Available';
    const isSoon = statusText.toLowerCase().includes('today');
    modalStatus.className = `status-badge ${isSoon ? 'status-soon' : 'status-available'}`;
    modalStatus.textContent = '';
    const dot = document.createElement('span');
    dot.className = 'status-dot';
    dot.setAttribute('aria-hidden', 'true');
    modalStatus.appendChild(dot);
    modalStatus.appendChild(document.createTextNode(statusText));

    modal.hidden = false;
    document.body.classList.add('modal-open');
    closeBtn.focus();
  };

  const closeModal = () => {
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  };

  detailButtons.forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn));
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (dismissBtn) dismissBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', (event) => {
    if (event.target === modal) {
      closeModal();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) {
      closeModal();
    }
  });
}

/* --------------------------------------------------------------------------
   7. Footer Current Year
   -------------------------------------------------------------------------- */
function initCurrentYear() {
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

/* --------------------------------------------------------------------------
   8. Interactive FAQ Accordion (How It Works & Contact Pages)
   -------------------------------------------------------------------------- */
function initFaqAccordion() {
  const accordions = document.querySelectorAll('[data-faq-accordion]');
  if (!accordions.length) return;

  accordions.forEach((accordion) => {
    const items = accordion.querySelectorAll('.faq-item');

    items.forEach((item) => {
      const trigger = item.querySelector('.faq-trigger');
      const panel = item.querySelector('.faq-panel');
      if (!trigger || !panel) return;

      trigger.addEventListener('click', () => {
        const isExpanded = trigger.getAttribute('aria-expanded') === 'true';

        // Close other items in the same accordion for clean readability
        items.forEach((otherItem) => {
          if (otherItem === item) return;
          const otherTrigger = otherItem.querySelector('.faq-trigger');
          const otherPanel = otherItem.querySelector('.faq-panel');
          if (otherTrigger && otherPanel) {
            otherTrigger.setAttribute('aria-expanded', 'false');
            otherPanel.hidden = true;
            otherItem.classList.remove('open');
          }
        });

        // Toggle current item
        trigger.setAttribute('aria-expanded', String(!isExpanded));
        panel.hidden = isExpanded;
        item.classList.toggle('open', !isExpanded);
      });
    });
  });
}

/* --------------------------------------------------------------------------
   9. Contact Form Validation & Demo Submission (Contact Page)
   -------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById('contactForm');
  const alertBox = document.getElementById('formAlert');
  const successCard = document.getElementById('formSuccessCard');
  const sendAnotherBtn = document.getElementById('sendAnotherBtn');
  if (!form || !alertBox || !successCard) return;

  const fields = {
    fullName: {
      input: document.getElementById('fullName'),
      error: document.getElementById('fullNameError'),
      validate: (value) => {
        if (!value) return 'Please enter your full name.';
        if (value.length < 2) return 'Please enter at least 2 characters for your name.';
        return '';
      },
    },
    email: {
      input: document.getElementById('email'),
      error: document.getElementById('emailError'),
      validate: (value) => {
        if (!value) return 'Please enter your email address.';
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!emailRegex.test(value)) return 'Please enter a valid email address (e.g., name@example.com).';
        return '';
      },
    },
    subject: {
      input: document.getElementById('subject'),
      error: document.getElementById('subjectError'),
      validate: (value) => {
        if (!value) return 'Please enter a subject for your message.';
        if (value.length < 3) return 'Subject should be at least 3 characters long.';
        return '';
      },
    },
    userType: {
      input: document.getElementById('userType'),
      error: document.getElementById('userTypeError'),
      validate: (value) => {
        if (!value) return 'Please select your role (Donor, NGO, or Other).';
        return '';
      },
    },
    message: {
      input: document.getElementById('message'),
      error: document.getElementById('messageError'),
      validate: (value) => {
        if (!value) return 'Please write a short message before submitting.';
        if (value.length < 10) return 'Please provide at least 10 characters so we can understand your request.';
        return '';
      },
    },
  };

  const setAlert = (type, text) => {
    if (!text) {
      alertBox.hidden = true;
      alertBox.textContent = '';
      alertBox.className = 'form-alert';
      return;
    }
    alertBox.hidden = false;
    alertBox.className = `form-alert ${type}`;
    alertBox.textContent = text;
  };

  const validateField = (key) => {
    const field = fields[key];
    if (!field || !field.input || !field.error) return true;

    const value = field.input.value.trim();
    const errorMessage = field.validate(value);

    if (errorMessage) {
      field.input.classList.add('is-invalid');
      field.input.classList.remove('is-valid');
      field.input.setAttribute('aria-invalid', 'true');
      field.error.textContent = errorMessage;
      field.error.hidden = false;
      return false;
    }

    field.input.classList.remove('is-invalid');
    field.input.classList.add('is-valid');
    field.input.removeAttribute('aria-invalid');
    field.error.textContent = '';
    field.error.hidden = true;
    return true;
  };

  const clearValidationState = () => {
    Object.values(fields).forEach((field) => {
      if (!field.input || !field.error) return;
      field.input.classList.remove('is-invalid', 'is-valid');
      field.input.removeAttribute('aria-invalid');
      field.error.textContent = '';
      field.error.hidden = true;
    });
    setAlert('', '');
  };

  // Validate dynamically on blur and clear errors while typing
  Object.keys(fields).forEach((key) => {
    const field = fields[key];
    if (!field.input) return;

    field.input.addEventListener('blur', () => {
      if (field.input.value.trim() !== '') {
        validateField(key);
      }
    });

    field.input.addEventListener('input', () => {
      if (field.input.classList.contains('is-invalid')) {
        validateField(key);
      }
    });

    if (field.input.tagName === 'SELECT') {
      field.input.addEventListener('change', () => validateField(key));
    }
  });

  form.addEventListener('reset', () => {
    setTimeout(clearValidationState, 0);
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    let allValid = true;
    let firstInvalid = null;

    Object.keys(fields).forEach((key) => {
      const valid = validateField(key);
      if (!valid) {
        allValid = false;
        if (!firstInvalid && fields[key].input) {
          firstInvalid = fields[key].input;
        }
      }
    });

    if (!allValid) {
      setAlert('error', 'Please fix the highlighted fields before submitting your demo message.');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // Show client-side demo submission confirmation only (no backend/email)
    const confirmName = document.getElementById('confirmName');
    const confirmEmail = document.getElementById('confirmEmail');
    const confirmRole = document.getElementById('confirmRole');
    const confirmSubject = document.getElementById('confirmSubject');

    if (confirmName) confirmName.textContent = fields.fullName.input.value.trim();
    if (confirmEmail) confirmEmail.textContent = fields.email.input.value.trim();
    if (confirmRole) confirmRole.textContent = fields.userType.input.value;
    if (confirmSubject) confirmSubject.textContent = fields.subject.input.value.trim();

    setAlert('success', 'Validation passed! Displaying demo confirmation below (no real message was sent).');
    form.hidden = true;
    successCard.hidden = false;
  });

  if (sendAnotherBtn) {
    sendAnotherBtn.addEventListener('click', () => {
      form.reset();
      clearValidationState();
      successCard.hidden = true;
      form.hidden = false;
      if (fields.fullName.input) fields.fullName.input.focus();
    });
  }
}
