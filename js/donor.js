/* ==========================================================================
   MealMitra — Donor Dashboard Controller (Vanilla JavaScript)
   Handles:
     - Demo session guard (redirects unauthenticated or non-donor users)
     - Populating welcome header, user avatar initials, and role badge
     - Rendering KPI statistics & impact metrics from js/data.js
     - Rendering Donation Activity table with status filter pills & empty state
     - Donation detail modal preview
     - Demo notifications popover
     - Mobile sidebar drawer & logout using window.logoutUser()
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Authentication & Role Guard
     ------------------------------------------------------------------------ */
  function enforceDonorSession() {
    const auth = window.MealMitraAuth;
    const user = auth && typeof auth.getCurrentUser === 'function'
      ? auth.getCurrentUser()
      : readCurrentUserFallback();

    if (!user || !user.email || !user.role) {
      window.location.replace('../login.html');
      return null;
    }

    if (user.role !== 'donor') {
      if (user.role === 'ngo') {
        window.location.replace('../ngo/dashboard.html');
      } else {
        window.location.replace('../login.html');
      }
      return null;
    }

    return user;
  }

  function readCurrentUserFallback() {
    try {
      const raw = window.localStorage.getItem('mealmitra_current_user');
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  /* ------------------------------------------------------------------------
     2. Utility Helpers
     ------------------------------------------------------------------------ */
  function getInitials(name) {
    const parts = String(name || 'Donor')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (!parts.length) return 'DN';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function getStatusClass(status) {
    switch (status) {
      case 'Available': return 'badge-available';
      case 'Requested': return 'badge-requested';
      case 'Collected': return 'badge-collected';
      case 'Expired': return 'badge-expired';
      default: return 'badge-available';
    }
  }

  /* ------------------------------------------------------------------------
     3. Populate User Header & Profile
     ------------------------------------------------------------------------ */
  function renderUserProfile(user) {
    const welcomeEl = document.getElementById('welcomeHeading');
    const nameEl = document.getElementById('profileName');
    const roleEl = document.getElementById('profileRole');
    const initialsEl = document.getElementById('profileInitials');
    const yearEl = document.getElementById('dashYear');

    if (welcomeEl) welcomeEl.textContent = `Welcome back, ${user.name}`;
    if (nameEl) nameEl.textContent = user.name;
    if (roleEl) roleEl.textContent = 'Donor';
    if (initialsEl) initialsEl.textContent = getInitials(user.name);
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     4. Render KPI Stats & Donation Impact Metrics
     ------------------------------------------------------------------------ */
  function renderStats(stats) {
    const totalEl = document.getElementById('statTotal');
    const totalFootEl = document.getElementById('statTotalFoot');
    const availableEl = document.getElementById('statAvailable');
    const completedEl = document.getElementById('statCompleted');
    const pendingEl = document.getElementById('statPending');

    const impactMealsEl = document.getElementById('impactMeals');
    const impactCompletedEl = document.getElementById('impactCompleted');
    const impactCommunityEl = document.getElementById('impactCommunity');
    const impactCommunityNoteEl = document.getElementById('impactCommunityNote');

    if (totalEl) totalEl.textContent = String(stats.total);
    if (totalFootEl) {
      totalFootEl.textContent = stats.expired > 0
        ? `Includes ${stats.expired} expired demo ${stats.expired === 1 ? 'record' : 'records'}`
        : 'All demo donation entries';
    }
    if (availableEl) availableEl.textContent = String(stats.available);
    if (completedEl) completedEl.textContent = String(stats.completed);
    if (pendingEl) pendingEl.textContent = String(stats.pending);

    if (impactMealsEl) impactMealsEl.textContent = stats.mealsShared.toLocaleString('en-IN');
    if (impactCompletedEl) impactCompletedEl.textContent = String(stats.completed);
    if (impactCommunityEl) impactCommunityEl.textContent = `${stats.kgRescued} kg`;
    if (impactCommunityNoteEl) {
      impactCommunityNoteEl.textContent = stats.ngosReached > 0
        ? `Across ${stats.ngosReached} demo NGO ${stats.ngosReached === 1 ? 'partner' : 'partners'}`
        : 'Est. food diverted';
    }
  }

  /* ------------------------------------------------------------------------
     5. Render Donation Activity Table (Safe DOM Creation)
     ------------------------------------------------------------------------ */
  function renderTable(donations, activeFilter, onViewDetails) {
    const tbody = document.getElementById('donationTableBody');
    const tableContainer = document.getElementById('tableContainer');
    const emptyState = document.getElementById('emptyState');
    const emptyTitle = document.getElementById('emptyStateTitle');
    const emptyText = document.getElementById('emptyStateText');
    if (!tbody || !tableContainer || !emptyState) return;

    const filtered = activeFilter === 'All'
      ? donations
      : donations.filter((item) => item.status === activeFilter);

    tbody.innerHTML = '';

    if (!filtered.length) {
      tableContainer.hidden = true;
      emptyState.hidden = false;
      if (emptyTitle && emptyText) {
        if (!donations.length) {
          emptyTitle.textContent = 'No donations posted yet';
          emptyText.textContent = 'When you share surplus food, your listings and pickup statuses will appear here.';
        } else {
          emptyTitle.textContent = `No "${activeFilter}" donations`;
          emptyText.textContent = 'Try selecting another status filter or add a new surplus food donation.';
        }
      }
      return;
    }

    tableContainer.hidden = false;
    emptyState.hidden = true;

    filtered.forEach((item) => {
      const tr = document.createElement('tr');

      /* Food Name + Category */
      const foodTd = document.createElement('td');
      const nameSpan = document.createElement('span');
      nameSpan.className = 'food-cell-name';
      nameSpan.textContent = item.foodName;
      const catSpan = document.createElement('span');
      catSpan.className = 'food-cell-cat';
      catSpan.textContent = item.category || 'Food Donation';
      foodTd.appendChild(nameSpan);
      foodTd.appendChild(catSpan);

      /* Quantity */
      const qtyTd = document.createElement('td');
      qtyTd.textContent = item.quantity || '—';

      /* Pickup Location */
      const locTd = document.createElement('td');
      locTd.textContent = item.pickupLocation || '—';

      /* Posted Date */
      const dateTd = document.createElement('td');
      dateTd.textContent = window.MealMitraData.formatDisplayDate(item.postedDate);

      /* Status Badge */
      const statusTd = document.createElement('td');
      const badge = document.createElement('span');
      badge.className = `status-pill ${getStatusClass(item.status)}`;
      badge.textContent = item.status;
      statusTd.appendChild(badge);

      /* Action Button */
      const actionTd = document.createElement('td');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'table-action-btn';
      btn.textContent = 'View';
      btn.addEventListener('click', () => onViewDetails(item, btn));
      actionTd.appendChild(btn);

      tr.appendChild(foodTd);
      tr.appendChild(qtyTd);
      tr.appendChild(locTd);
      tr.appendChild(dateTd);
      tr.appendChild(statusTd);
      tr.appendChild(actionTd);
      tbody.appendChild(tr);
    });
  }

  /* ------------------------------------------------------------------------
     6. Donation Detail Modal
     ------------------------------------------------------------------------ */
  function initDetailModal() {
    const modal = document.getElementById('donationDetailModal');
    const closeBtn = document.getElementById('detailCloseBtn');
    const dismissBtn = document.getElementById('detailDismissBtn');
    if (!modal) return () => {};

    let lastTrigger = null;

    const closeModal = () => {
      modal.hidden = true;
      document.body.classList.remove('modal-open');
      if (lastTrigger) {
        lastTrigger.focus();
        lastTrigger = null;
      }
    };

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (dismissBtn) dismissBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeModal();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !modal.hidden) closeModal();
    });

    return (item, triggerBtn) => {
      lastTrigger = triggerBtn;
      const setText = (id, value) => {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
      };

      setText('detailCategory', item.category || 'Food Donation');
      setText('detailTitle', item.foodName || 'Donation');
      setText('detailId', item.id || '—');
      setText('detailQuantity', item.quantity || '—');
      setText('detailLocation', item.pickupLocation || '—');
      setText('detailPosted', window.MealMitraData.formatDisplayDate(item.postedDate));
      setText('detailExpiry', window.MealMitraData.formatDisplayDate(item.expiryDate));
      setText('detailWindow', item.pickupWindow || 'Flexible');
      setText('detailNotes', item.notes || '');

      const statusEl = document.getElementById('detailStatus');
      if (statusEl) {
        statusEl.className = `status-pill ${getStatusClass(item.status)}`;
        statusEl.textContent = item.status;
      }

      const requesterEl = document.getElementById('detailRequester');
      if (requesterEl) {
        if (item.requestedBy) {
          requesterEl.hidden = false;
          requesterEl.textContent = `NGO Partner: ${item.requestedBy}`;
        } else {
          requesterEl.hidden = true;
          requesterEl.textContent = '';
        }
      }

      modal.hidden = false;
      document.body.classList.add('modal-open');
      if (closeBtn) closeBtn.focus();
    };
  }

  /* ------------------------------------------------------------------------
     7. Notifications Popover
     ------------------------------------------------------------------------ */
  function initNotifications() {
    const toggle = document.getElementById('notifToggle');
    const popover = document.getElementById('notifPopover');
    const list = document.getElementById('notifList');
    const dot = document.getElementById('notifDot');
    if (!toggle || !popover || !list) return;

    const isDemoDonor = String(currentUser.email || '').trim().toLowerCase() === 'donor@mealmitra.example';
    const notifications = isDemoDonor ? window.MealMitraData.getDemoNotifications() : [];
    const hasUnread = notifications.some((n) => n.unread);
    if (dot) dot.hidden = !hasUnread;

    list.innerHTML = '';
    if (!notifications.length) {
      const emptyLi = document.createElement('li');
      emptyLi.className = 'notif-item';
      const msg = document.createElement('p');
      msg.className = 'notif-item-message';
      msg.textContent = 'No new notifications yet.';
      emptyLi.appendChild(msg);
      list.appendChild(emptyLi);
    } else {
      notifications.forEach((note) => {
        const li = document.createElement('li');
        li.className = `notif-item${note.unread ? ' unread' : ''}`;

        const title = document.createElement('p');
        title.className = 'notif-item-title';
        title.textContent = note.title;

        const msg = document.createElement('p');
        msg.className = 'notif-item-message';
        msg.textContent = note.message;

        const time = document.createElement('span');
        time.className = 'notif-item-time';
        time.textContent = note.time;

        li.appendChild(title);
        li.appendChild(msg);
        li.appendChild(time);
        list.appendChild(li);
      });
    }

    const closePopover = () => {
      popover.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
    };

    toggle.addEventListener('click', (event) => {
      event.stopPropagation();
      const willOpen = popover.hidden;
      popover.hidden = !willOpen;
      toggle.setAttribute('aria-expanded', String(willOpen));
      if (willOpen && dot) {
        dot.hidden = true;
      }
    });

    document.addEventListener('click', (event) => {
      if (!popover.hidden && !popover.contains(event.target) && event.target !== toggle) {
        closePopover();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !popover.hidden) {
        closePopover();
        toggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. Responsive Sidebar Drawer & Logout Binding
     ------------------------------------------------------------------------ */
  function initSidebarAndLogout() {
    const sidebar = document.getElementById('dashboardSidebar');
    const toggle = document.getElementById('sidebarToggle');
    const closeBtn = document.getElementById('sidebarClose');
    const backdrop = document.getElementById('sidebarBackdrop');
    const logoutBtn = document.getElementById('sidebarLogoutBtn');

    const closeSidebar = () => {
      if (!sidebar || !backdrop || !toggle) return;
      sidebar.classList.remove('open');
      backdrop.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
    };

    const openSidebar = () => {
      if (!sidebar || !backdrop || !toggle) return;
      sidebar.classList.add('open');
      backdrop.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
    };

    if (toggle) toggle.addEventListener('click', openSidebar);
    if (closeBtn) closeBtn.addEventListener('click', closeSidebar);
    if (backdrop) backdrop.addEventListener('click', closeSidebar);

    window.addEventListener('resize', () => {
      if (window.innerWidth > 960 && backdrop && !backdrop.hidden) {
        closeSidebar();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && sidebar && sidebar.classList.contains('open')) {
        closeSidebar();
      }
    });

    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        if (typeof window.logoutUser === 'function') {
          window.logoutUser();
        } else {
          window.localStorage.removeItem('mealmitra_current_user');
          window.location.href = '../login.html';
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     9. Add Donation Page Controller (donor/add-donation.html)
     ------------------------------------------------------------------------ */
  function getTodayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function initAddDonationPage(user) {
    const form = document.getElementById('addDonationForm');
    if (!form) return;

    const alertBox = document.getElementById('donationFormAlert');
    const successCard = document.getElementById('donationSuccessCard');
    const postAnotherBtn = document.getElementById('postAnotherBtn');
    const countdownEl = document.getElementById('redirectCountdown');

    /* Populate "Posting As" panel and prefill contact person */
    const postingName = document.getElementById('postingDonorName');
    const postingEmail = document.getElementById('postingDonorEmail');
    const contactPersonInput = document.getElementById('contactPerson');
    if (postingName) postingName.textContent = user.name;
    if (postingEmail) postingEmail.textContent = user.email;
    if (contactPersonInput && !contactPersonInput.value) {
      contactPersonInput.value = user.name;
    }

    /* Default dates to today for faster entry */
    const todayISO = getTodayISO();
    const prepDateInput = document.getElementById('preparationDate');
    const expiryDateInput = document.getElementById('expiryDate');
    const pickupDateInput = document.getElementById('pickupDate');
    if (prepDateInput && !prepDateInput.value) prepDateInput.value = todayISO;
    if (expiryDateInput && !expiryDateInput.value) expiryDateInput.value = todayISO;
    if (pickupDateInput && !pickupDateInput.value) pickupDateInput.value = todayISO;

    /* Optional Food Image Preview & Validation */
    const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB
    const fileInput = document.getElementById('foodImage');
    const uploadZone = document.getElementById('uploadZone');
    const uploadPlaceholder = document.getElementById('uploadPlaceholder');
    const uploadPreviewWrap = document.getElementById('uploadPreviewWrap');
    const uploadPreviewImg = document.getElementById('uploadPreviewImg');
    const uploadFileName = document.getElementById('uploadFileName');
    const uploadError = document.getElementById('foodImageError');
    const removeImgBtn = document.getElementById('removeImageBtn');

    let selectedImageMeta = null;
    let activeObjectUrl = null;

    const clearImagePreview = () => {
      if (activeObjectUrl) {
        URL.revokeObjectURL(activeObjectUrl);
        activeObjectUrl = null;
      }
      if (fileInput) fileInput.value = '';
      if (uploadPreviewImg) uploadPreviewImg.src = '';
      if (uploadFileName) uploadFileName.textContent = '';
      if (uploadPreviewWrap) uploadPreviewWrap.hidden = true;
      if (uploadPlaceholder) uploadPlaceholder.hidden = false;
      if (uploadZone) uploadZone.classList.remove('is-invalid');
      if (uploadError) {
        uploadError.textContent = '';
        uploadError.hidden = true;
      }
      selectedImageMeta = null;
    };

    const validateAndPreviewImage = () => {
      if (!fileInput || !fileInput.files || !fileInput.files.length) {
        clearImagePreview();
        return true;
      }
      const file = fileInput.files[0];

      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        clearImagePreview();
        if (uploadZone) uploadZone.classList.add('is-invalid');
        if (uploadError) {
          uploadError.textContent = 'Unsupported file type. Please choose JPG, PNG, WebP, or GIF.';
          uploadError.hidden = false;
        }
        return false;
      }

      if (file.size > MAX_IMAGE_BYTES) {
        clearImagePreview();
        if (uploadZone) uploadZone.classList.add('is-invalid');
        if (uploadError) {
          uploadError.textContent = 'Image is too large. Maximum allowed demo preview size is 2 MB.';
          uploadError.hidden = false;
        }
        return false;
      }

      if (activeObjectUrl) URL.revokeObjectURL(activeObjectUrl);
      activeObjectUrl = URL.createObjectURL(file);

      if (uploadPreviewImg) uploadPreviewImg.src = activeObjectUrl;
      if (uploadFileName) uploadFileName.textContent = file.name;
      if (uploadPlaceholder) uploadPlaceholder.hidden = true;
      if (uploadPreviewWrap) uploadPreviewWrap.hidden = false;
      if (uploadZone) uploadZone.classList.remove('is-invalid');
      if (uploadError) {
        uploadError.textContent = '';
        uploadError.hidden = true;
      }

      selectedImageMeta = { name: file.name, type: file.type, size: file.size };
      return true;
    };

    if (fileInput) {
      fileInput.addEventListener('change', validateAndPreviewImage);
    }
    if (removeImgBtn) {
      removeImgBtn.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        clearImagePreview();
      });
    }

    /* Field Validation Map */
    const setAlert = (type, message) => {
      if (!alertBox) return;
      if (!message) {
        alertBox.hidden = true;
        alertBox.textContent = '';
        alertBox.className = 'form-alert';
        return;
      }
      alertBox.hidden = false;
      alertBox.className = `form-alert ${type}`;
      alertBox.textContent = message;
    };

    const setFieldState = (el, errorEl, message) => {
      if (errorEl) {
        errorEl.textContent = message || '';
        errorEl.hidden = !message;
      }
      if (el) {
        if (message) {
          el.classList.add('is-invalid');
          el.classList.remove('is-valid');
          el.setAttribute('aria-invalid', 'true');
        } else {
          el.classList.remove('is-invalid');
          el.classList.add('is-valid');
          el.removeAttribute('aria-invalid');
        }
      }
    };

    const clearFieldState = (el, errorEl) => {
      if (errorEl) {
        errorEl.textContent = '';
        errorEl.hidden = true;
      }
      if (el) {
        el.classList.remove('is-invalid', 'is-valid');
        el.removeAttribute('aria-invalid');
      }
    };

    const PHONE_REGEX = /^[+]?[\d\s\-()]{7,18}$/;

    const validators = {
      foodName: {
        el: document.getElementById('foodName'),
        err: document.getElementById('foodNameError'),
        check: (v) => {
          if (!v) return 'Please enter the food name.';
          if (v.length < 3) return 'Food name must be at least 3 characters.';
          return '';
        },
      },
      foodCategory: {
        el: document.getElementById('foodCategory'),
        err: document.getElementById('foodCategoryError'),
        check: (v) => (!v ? 'Please select a food category.' : ''),
      },
      foodDescription: {
        el: document.getElementById('foodDescription'),
        err: document.getElementById('foodDescriptionError'),
        check: (v) => {
          if (!v) return 'Please provide a brief description of the food.';
          if (v.length < 10) return 'Description must be at least 10 characters.';
          return '';
        },
      },
      quantity: {
        el: document.getElementById('quantity'),
        err: document.getElementById('quantityError'),
        check: (v) => {
          if (v === '') return 'Please enter a quantity.';
          const num = Number(v);
          if (Number.isNaN(num) || num <= 0) return 'Quantity must be greater than zero.';
          return '';
        },
      },
      quantityUnit: {
        el: document.getElementById('quantityUnit'),
        err: document.getElementById('quantityUnitError'),
        check: (v) => (!v ? 'Please choose a quantity unit.' : ''),
      },
      preparationDate: {
        el: prepDateInput,
        err: document.getElementById('preparationDateError'),
        check: (v) => (!v ? 'Please select the preparation date.' : ''),
      },
      expiryDate: {
        el: expiryDateInput,
        err: document.getElementById('expiryDateError'),
        check: (v) => {
          if (!v) return 'Please select the expiry date.';
          const prep = prepDateInput ? prepDateInput.value : '';
          if (prep && v < prep) return 'Expiry date cannot be earlier than preparation date.';
          return '';
        },
      },
      storageInstructions: {
        el: document.getElementById('storageInstructions'),
        err: document.getElementById('storageInstructionsError'),
        check: (v) => {
          if (!v) return 'Please enter storage instructions.';
          if (v.length < 5) return 'Storage instructions should be at least 5 characters.';
          return '';
        },
      },
      pickupLocation: {
        el: document.getElementById('pickupLocation'),
        err: document.getElementById('pickupLocationError'),
        check: (v) => {
          if (!v) return 'Please enter the pickup location.';
          if (v.length < 5) return 'Please enter a clearer pickup address or area.';
          return '';
        },
      },
      pickupDate: {
        el: pickupDateInput,
        err: document.getElementById('pickupDateError'),
        check: (v) => {
          if (!v) return 'Please select a pickup date.';
          const parsed = new Date(`${v}T00:00:00`);
          if (Number.isNaN(parsed.getTime())) return 'Please enter a valid pickup date.';
          if (v < todayISO) return 'Pickup date cannot be in the past.';
          return '';
        },
      },
      pickupStartTime: {
        el: document.getElementById('pickupStartTime'),
        err: document.getElementById('pickupStartTimeError'),
        check: (v) => (!v ? 'Select start time.' : ''),
      },
      pickupEndTime: {
        el: document.getElementById('pickupEndTime'),
        err: document.getElementById('pickupEndTimeError'),
        check: (v) => {
          if (!v) return 'Select end time.';
          const start = validators.pickupStartTime.el ? validators.pickupStartTime.el.value : '';
          if (start && v <= start) return 'End time must be after start time.';
          return '';
        },
      },
      contactPerson: {
        el: contactPersonInput,
        err: document.getElementById('contactPersonError'),
        check: (v) => {
          if (!v) return 'Please enter a contact person name.';
          if (v.length < 2) return 'Name must be at least 2 characters.';
          return '';
        },
      },
      contactNumber: {
        el: document.getElementById('contactNumber'),
        err: document.getElementById('contactNumberError'),
        check: (v) => {
          if (!v) return 'Please enter a contact phone number.';
          const digits = v.replace(/\D/g, '');
          if (!PHONE_REGEX.test(v) || digits.length < 7 || digits.length > 15) {
            return 'Please enter a valid phone number (7–15 digits).';
          }
          return '';
        },
      },
    };

    const safetyConfirmInput = document.getElementById('safetyConfirm');
    const safetyConfirmError = document.getElementById('safetyConfirmError');

    const validateKey = (key) => {
      const cfg = validators[key];
      if (!cfg || !cfg.el) return true;
      const msg = cfg.check(cfg.el.value.trim());
      setFieldState(cfg.el, cfg.err, msg);
      return !msg;
    };

    const validateSafetyConfirm = () => {
      if (!safetyConfirmInput || !safetyConfirmInput.checked) {
        if (safetyConfirmError) {
          safetyConfirmError.textContent = 'Please confirm that the food is safe, hygienically prepared, and suitable for consumption.';
          safetyConfirmError.hidden = false;
        }
        if (safetyConfirmInput) safetyConfirmInput.setAttribute('aria-invalid', 'true');
        return false;
      }
      if (safetyConfirmError) {
        safetyConfirmError.textContent = '';
        safetyConfirmError.hidden = true;
      }
      safetyConfirmInput.removeAttribute('aria-invalid');
      return true;
    };

    /* Live clearing / re-validation */
    Object.keys(validators).forEach((key) => {
      const cfg = validators[key];
      if (!cfg.el) return;
      const eventName = cfg.el.tagName === 'SELECT' || cfg.el.type === 'date' || cfg.el.type === 'time'
        ? 'change'
        : 'input';

      cfg.el.addEventListener(eventName, () => {
        if (cfg.el.classList.contains('is-invalid') || eventName === 'change') {
          validateKey(key);
        }
        /* Re-check coupled fields */
        if (key === 'preparationDate' && validators.expiryDate.el.value) {
          validateKey('expiryDate');
        }
        if (key === 'pickupStartTime' && validators.pickupEndTime.el.value) {
          validateKey('pickupEndTime');
        }
      });
    });

    if (safetyConfirmInput) {
      safetyConfirmInput.addEventListener('change', validateSafetyConfirm);
    }

    /* Reset Handling */
    let redirectTimer = null;
    let countdownInterval = null;

    const clearTimers = () => {
      if (redirectTimer) clearTimeout(redirectTimer);
      if (countdownInterval) clearInterval(countdownInterval);
      redirectTimer = null;
      countdownInterval = null;
    };

    form.addEventListener('reset', () => {
      window.setTimeout(() => {
        Object.values(validators).forEach((cfg) => clearFieldState(cfg.el, cfg.err));
        if (safetyConfirmError) {
          safetyConfirmError.textContent = '';
          safetyConfirmError.hidden = true;
        }
        if (safetyConfirmInput) safetyConfirmInput.removeAttribute('aria-invalid');
        clearImagePreview();
        setAlert('', '');
        if (prepDateInput) prepDateInput.value = todayISO;
        if (expiryDateInput) expiryDateInput.value = todayISO;
        if (pickupDateInput) pickupDateInput.value = todayISO;
        if (contactPersonInput) contactPersonInput.value = user.name;
      }, 0);
    });

    /* Estimate meal count & kg consistently for dashboard impact cards */
    const estimateImpact = (qtyNum, unit) => {
      switch (unit) {
        case 'Meals':
          return { meals: Math.round(qtyNum), kg: Math.round(qtyNum * 0.45 * 10) / 10 };
        case 'Kg':
          return { meals: Math.round(qtyNum * 2), kg: Math.round(qtyNum * 10) / 10 };
        case 'Packets':
          return { meals: Math.round(qtyNum), kg: Math.round(qtyNum * 0.35 * 10) / 10 };
        case 'Boxes':
          return { meals: Math.round(qtyNum * 2), kg: Math.round(qtyNum * 0.9 * 10) / 10 };
        default:
          return { meals: Math.round(qtyNum), kg: Math.round(qtyNum * 0.4 * 10) / 10 };
      }
    };

    /* Submit Handling */
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      clearTimers();
      setAlert('', '');

      let allValid = true;
      Object.keys(validators).forEach((key) => {
        if (!validateKey(key)) allValid = false;
      });
      if (!validateSafetyConfirm()) allValid = false;
      if (fileInput && fileInput.files && fileInput.files.length && !selectedImageMeta) {
        if (!validateAndPreviewImage()) allValid = false;
      }

      if (!allValid) {
        setAlert('error', 'Please fix the highlighted fields before posting your donation.');
        const firstInvalid = form.querySelector('.is-invalid, input[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const qtyNum = Number(validators.quantity.el.value);
      const unit = validators.quantityUnit.el.value;
      const startRaw = validators.pickupStartTime.el.value;
      const endRaw = validators.pickupEndTime.el.value;
      const startFormatted = window.MealMitraData.formatTime12h(startRaw);
      const endFormatted = window.MealMitraData.formatTime12h(endRaw);
      const est = estimateImpact(qtyNum, unit);
      const descriptionText = validators.foodDescription.el.value.trim();
      const storageText = validators.storageInstructions.el.value.trim();

      const newRecord = {
        foodName: validators.foodName.el.value.trim(),
        category: validators.foodCategory.el.value,
        description: descriptionText,
        storageInstructions: storageText,
        notes: `${descriptionText} Storage: ${storageText}`,
        quantityValue: qtyNum,
        quantityUnit: unit,
        quantity: `${qtyNum} ${unit.toLowerCase()}`,
        estimatedMeals: est.meals,
        estimatedKg: est.kg,
        preparationDate: validators.preparationDate.el.value,
        postedDate: todayISO,
        expiryDate: validators.expiryDate.el.value,
        pickupLocation: validators.pickupLocation.el.value.trim(),
        pickupDate: validators.pickupDate.el.value,
        pickupStartTime: startRaw,
        pickupEndTime: endRaw,
        pickupWindow: `${startFormatted} – ${endFormatted}`,
        contactPerson: validators.contactPerson.el.value.trim(),
        contactNumber: validators.contactNumber.el.value.trim(),
        donorName: user.name,
        donorEmail: user.email,
        hasImagePreview: Boolean(selectedImageMeta),
        imageName: selectedImageMeta ? selectedImageMeta.name : null,
        status: 'Available',
        requestedBy: null,
        isDemoData: false,
        createdAt: new Date().toISOString(),
      };

      const saved = window.MealMitraData.addDonation(newRecord);
      if (!saved) {
        setAlert('error', 'Could not save donation to localStorage. Please check browser storage settings.');
        return;
      }

      /* Populate success confirmation summary */
      const setSummary = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
      };
      setSummary('postedId', saved.id);
      setSummary('postedName', saved.foodName);
      setSummary('postedQty', saved.quantity);
      setSummary('postedWindow', `${window.MealMitraData.formatDisplayDate(saved.pickupDate)}, ${saved.pickupWindow}`);

      setAlert('success', `Donation "${saved.foodName}" saved to local demo storage!`);
      form.hidden = true;
      if (successCard) successCard.hidden = false;

      /* Redirect to dashboard.html (my-donations.html is reserved for a later phase) */
      let secondsLeft = 3;
      if (countdownEl) {
        countdownEl.textContent = `Redirecting to your Donor Dashboard in ${secondsLeft} seconds...`;
      }
      countdownInterval = window.setInterval(() => {
        secondsLeft -= 1;
        if (countdownEl && secondsLeft > 0) {
          countdownEl.textContent = `Redirecting to your Donor Dashboard in ${secondsLeft} second${secondsLeft === 1 ? '' : 's'}...`;
        }
      }, 1000);

      redirectTimer = window.setTimeout(() => {
        clearTimers();
        window.location.href = 'dashboard.html';
      }, 3000);
    });

    if (postAnotherBtn) {
      postAnotherBtn.addEventListener('click', () => {
        clearTimers();
        form.reset();
        if (successCard) successCard.hidden = true;
        form.hidden = false;
        setAlert('', '');
        if (validators.foodName.el) validators.foodName.el.focus();
      });
    }
  }

  /* ------------------------------------------------------------------------
     10. My Donations Page Controller (donor/my-donations.html)
     ------------------------------------------------------------------------ */
  function initMyDonationsPage(user) {
    const tableBody = document.getElementById('myDonationsTableBody');
    const cardsContainer = document.getElementById('myDonationsCardsContainer');
    if (!tableBody || !cardsContainer) return;

    const ownerEmail = user.email.trim().toLowerCase();
    const ownerEmailLabel = document.getElementById('ownerEmailLabel');
    if (ownerEmailLabel) ownerEmailLabel.textContent = user.email;

    const tableContainer = document.getElementById('myTableContainer');
    const emptyState = document.getElementById('myEmptyState');
    const emptyTitle = document.getElementById('myEmptyTitle');
    const emptyText = document.getElementById('myEmptyText');
    const emptyAddBtn = document.getElementById('myEmptyAddBtn');
    const emptyClearBtn = document.getElementById('myEmptyClearBtn');
    const resultCountLabel = document.getElementById('resultCountLabel');
    const alertBox = document.getElementById('myDonationsAlert');

    const searchInput = document.getElementById('donationSearch');
    const sortSelect = document.getElementById('donationSort');
    const clearFiltersBtn = document.getElementById('clearFiltersBtn');
    const filterButtons = document.querySelectorAll('[data-my-filter]');

    let activeFilter = 'All';
    let searchTerm = '';
    let sortMode = 'newest';
    let pendingDeleteId = null;
    let lastModalTrigger = null;

    const showPageAlert = (type, message) => {
      if (!alertBox) return;
      if (!message) {
        alertBox.hidden = true;
        alertBox.textContent = '';
        alertBox.className = 'form-alert';
        return;
      }
      alertBox.hidden = false;
      alertBox.className = `form-alert ${type}`;
      alertBox.textContent = message;
    };

    /* Accessible Modal Close Bindings */
    const openModal = (modalEl, trigger) => {
      if (!modalEl) return;
      lastModalTrigger = trigger || null;
      modalEl.hidden = false;
      document.body.classList.add('modal-open');
      const focusTarget = modalEl.querySelector('button, input, select, textarea');
      if (focusTarget) focusTarget.focus();
    };

    const closeModal = (modalEl) => {
      if (!modalEl || modalEl.hidden) return;
      modalEl.hidden = true;
      document.body.classList.remove('modal-open');
      if (lastModalTrigger) {
        lastModalTrigger.focus();
        lastModalTrigger = null;
      }
    };

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-close-modal');
        closeModal(document.getElementById(targetId));
      });
    });

    ['myDetailModal', 'editDonationModal', 'deleteConfirmModal'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('click', (event) => {
        if (event.target === el) closeModal(el);
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      ['myDetailModal', 'editDonationModal', 'deleteConfirmModal'].forEach((id) => {
        const el = document.getElementById(id);
        if (el && !el.hidden) closeModal(el);
      });
    });

    /* Update 5 Dynamic Stats for Logged-in Donor Only */
    const renderMyStats = (list) => {
      const s = window.MealMitraData.computeDonorStats(list);
      const setVal = (id, v) => {
        const el = document.getElementById(id);
        if (el) el.textContent = String(v);
      };
      setVal('myStatTotal', s.total);
      setVal('myStatAvailable', s.available);
      setVal('myStatRequested', s.pending);
      setVal('myStatCollected', s.completed);
      setVal('myStatExpired', s.expired);
    };

    /* Format Quantity cleanly with Unit */
    const formatQtyWithUnit = (item) => {
      if (item.quantityValue !== undefined && item.quantityUnit) {
        return `${item.quantityValue} ${item.quantityUnit}`;
      }
      return item.quantity || '—';
    };

    /* Details Modal */
    const openDetailsModal = (item, trigger) => {
      const setText = (id, value) => {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
      };
      setText('mdCategory', item.category || 'Food Donation');
      setText('mdTitle', item.foodName || 'Donation');
      setText('mdId', item.id || '—');
      setText('mdQuantity', formatQtyWithUnit(item));
      setText('mdPosted', window.MealMitraData.formatDisplayDate(item.postedDate));
      setText('mdPrepDate', window.MealMitraData.formatDisplayDate(item.preparationDate || item.postedDate));
      setText('mdExpiry', window.MealMitraData.formatDisplayDate(item.expiryDate));
      setText('mdLocation', item.pickupLocation || '—');
      setText(
        'mdPickupSchedule',
        `${window.MealMitraData.formatDisplayDate(item.pickupDate || item.postedDate)} · ${item.pickupWindow || 'Flexible'}`
      );
      setText('mdContactPerson', item.contactPerson || item.donorName || '—');
      setText('mdContactNumber', item.contactNumber || '—');
      setText('mdDescription', item.description || item.notes || 'No description provided.');
      setText('mdStorage', item.storageInstructions || 'Follow safe food handling guidelines.');

      const statusEl = document.getElementById('mdStatus');
      if (statusEl) {
        statusEl.className = `status-pill ${getStatusClass(item.status)}`;
        statusEl.textContent = item.status;
      }

      const reqEl = document.getElementById('mdRequester');
      if (reqEl) {
        if (item.requestedBy) {
          reqEl.hidden = false;
          reqEl.textContent = `NGO Partner: ${item.requestedBy}`;
        } else {
          reqEl.hidden = true;
          reqEl.textContent = '';
        }
      }

      openModal(document.getElementById('myDetailModal'), trigger);
    };

    /* Edit Modal Setup */
    const editModal = document.getElementById('editDonationModal');
    const editForm = document.getElementById('editDonationForm');
    const editAlert = document.getElementById('editFormAlert');
    let editingOriginalRecord = null;

    const PHONE_REGEX = /^[+]?[\d\s\-()]{7,18}$/;

    const setEditAlert = (type, message) => {
      if (!editAlert) return;
      if (!message) {
        editAlert.hidden = true;
        editAlert.textContent = '';
        editAlert.className = 'form-alert';
        return;
      }
      editAlert.hidden = false;
      editAlert.className = `form-alert ${type}`;
      editAlert.textContent = message;
    };

    const editFieldMap = {
      foodName: { el: document.getElementById('editFoodName'), err: document.getElementById('editFoodNameError') },
      category: { el: document.getElementById('editCategory'), err: document.getElementById('editCategoryError') },
      description: { el: document.getElementById('editDescription'), err: document.getElementById('editDescriptionError') },
      quantity: { el: document.getElementById('editQuantity'), err: document.getElementById('editQuantityError') },
      quantityUnit: { el: document.getElementById('editQuantityUnit'), err: document.getElementById('editQuantityUnitError') },
      expiryDate: { el: document.getElementById('editExpiryDate'), err: document.getElementById('editExpiryDateError') },
      pickupDate: { el: document.getElementById('editPickupDate'), err: document.getElementById('editPickupDateError') },
      storage: { el: document.getElementById('editStorage'), err: document.getElementById('editStorageError') },
      pickupLocation: { el: document.getElementById('editPickupLocation'), err: document.getElementById('editPickupLocationError') },
      startTime: { el: document.getElementById('editStartTime'), err: document.getElementById('editStartTimeError') },
      endTime: { el: document.getElementById('editEndTime'), err: document.getElementById('editEndTimeError') },
      contactPerson: { el: document.getElementById('editContactPerson'), err: document.getElementById('editContactPersonError') },
      contactNumber: { el: document.getElementById('editContactNumber'), err: document.getElementById('editContactNumberError') },
    };

    const clearEditErrors = () => {
      Object.values(editFieldMap).forEach(({ el, err }) => {
        if (el) {
          el.classList.remove('is-invalid', 'is-valid');
          el.removeAttribute('aria-invalid');
        }
        if (err) {
          err.textContent = '';
          err.hidden = true;
        }
      });
      setEditAlert('', '');
    };

    const openEditModal = (item, trigger) => {
      if (item.status !== 'Available') {
        showPageAlert('error', 'Only donations with status "Available" can be edited.');
        return;
      }
      if (String(item.donorEmail || '').trim().toLowerCase() !== ownerEmail) {
        showPageAlert('error', 'You can only edit donations belonging to your account.');
        return;
      }

      editingOriginalRecord = item;
      clearEditErrors();

      document.getElementById('editDonationId').value = item.id;
      document.getElementById('editIdDisplay').textContent = item.id;
      editFieldMap.foodName.el.value = item.foodName || '';
      editFieldMap.category.el.value = item.category || 'Cooked Meals';
      editFieldMap.description.el.value = item.description || item.notes || '';
      editFieldMap.quantity.el.value = item.quantityValue !== undefined ? item.quantityValue : '';
      editFieldMap.quantityUnit.el.value = item.quantityUnit || 'Meals';
      editFieldMap.expiryDate.el.value = item.expiryDate || '';
      editFieldMap.pickupDate.el.value = item.pickupDate || item.postedDate || '';
      editFieldMap.storage.el.value = item.storageInstructions || '';
      editFieldMap.pickupLocation.el.value = item.pickupLocation || '';
      editFieldMap.startTime.el.value = item.pickupStartTime || '';
      editFieldMap.endTime.el.value = item.pickupEndTime || '';
      editFieldMap.contactPerson.el.value = item.contactPerson || user.name || '';
      editFieldMap.contactNumber.el.value = item.contactNumber || '';

      openModal(editModal, trigger);
    };

    const estimateImpactLocal = (qtyNum, unit) => {
      switch (unit) {
        case 'Meals': return { meals: Math.round(qtyNum), kg: Math.round(qtyNum * 0.45 * 10) / 10 };
        case 'Kg': return { meals: Math.round(qtyNum * 2), kg: Math.round(qtyNum * 10) / 10 };
        case 'Packets': return { meals: Math.round(qtyNum), kg: Math.round(qtyNum * 0.35 * 10) / 10 };
        case 'Boxes': return { meals: Math.round(qtyNum * 2), kg: Math.round(qtyNum * 0.9 * 10) / 10 };
        default: return { meals: Math.round(qtyNum), kg: Math.round(qtyNum * 0.4 * 10) / 10 };
      }
    };

    if (editForm) {
      editForm.addEventListener('submit', (event) => {
        event.preventDefault();
        clearEditErrors();

        const setErr = (key, msg) => {
          const { el, err } = editFieldMap[key];
          if (msg) {
            if (el) {
              el.classList.add('is-invalid');
              el.setAttribute('aria-invalid', 'true');
            }
            if (err) {
              err.textContent = msg;
              err.hidden = false;
            }
            return false;
          }
          if (el) {
            el.classList.remove('is-invalid');
            el.classList.add('is-valid');
          }
          return true;
        };

        const foodName = editFieldMap.foodName.el.value.trim();
        const category = editFieldMap.category.el.value;
        const description = editFieldMap.description.el.value.trim();
        const qtyRaw = editFieldMap.quantity.el.value.trim();
        const qtyNum = Number(qtyRaw);
        const unit = editFieldMap.quantityUnit.el.value;
        const expiryDate = editFieldMap.expiryDate.el.value;
        const pickupDate = editFieldMap.pickupDate.el.value;
        const storage = editFieldMap.storage.el.value.trim();
        const location = editFieldMap.pickupLocation.el.value.trim();
        const startTime = editFieldMap.startTime.el.value;
        const endTime = editFieldMap.endTime.el.value;
        const contactPerson = editFieldMap.contactPerson.el.value.trim();
        const contactNumber = editFieldMap.contactNumber.el.value.trim();
        const prepDate = editingOriginalRecord ? editingOriginalRecord.preparationDate : '';

        let valid = true;
        valid = setErr('foodName', foodName.length < 3 ? 'Enter at least 3 characters.' : '') && valid;
        valid = setErr('category', !category ? 'Choose a category.' : '') && valid;
        valid = setErr('description', description.length < 10 ? 'Enter at least 10 characters.' : '') && valid;
        valid = setErr('quantity', qtyRaw === '' || Number.isNaN(qtyNum) || qtyNum <= 0 ? 'Quantity must be greater than zero.' : '') && valid;
        valid = setErr('quantityUnit', !unit ? 'Choose a unit.' : '') && valid;
        valid = setErr('expiryDate', !expiryDate ? 'Select expiry date.' : (prepDate && expiryDate < prepDate ? 'Expiry cannot precede preparation date.' : '')) && valid;
        valid = setErr('pickupDate', !pickupDate ? 'Select pickup date.' : '') && valid;
        valid = setErr('storage', storage.length < 5 ? 'Enter at least 5 characters.' : '') && valid;
        valid = setErr('pickupLocation', location.length < 5 ? 'Enter a valid pickup location.' : '') && valid;
        valid = setErr('startTime', !startTime ? 'Select start time.' : '') && valid;
        valid = setErr('endTime', !endTime ? 'Select end time.' : (startTime && endTime <= startTime ? 'End time must be after start time.' : '')) && valid;
        valid = setErr('contactPerson', contactPerson.length < 2 ? 'Enter contact person name.' : '') && valid;

        const digits = contactNumber.replace(/\D/g, '');
        valid = setErr(
          'contactNumber',
          !PHONE_REGEX.test(contactNumber) || digits.length < 7 || digits.length > 15
            ? 'Enter a valid phone number (7–15 digits).'
            : ''
        ) && valid;

        if (!valid) {
          setEditAlert('error', 'Please fix the highlighted fields before saving changes.');
          return;
        }

        const est = estimateImpactLocal(qtyNum, unit);
        const startFmt = window.MealMitraData.formatTime12h(startTime);
        const endFmt = window.MealMitraData.formatTime12h(endTime);

        const result = window.MealMitraData.updateDonation(
          document.getElementById('editDonationId').value,
          {
            foodName,
            category,
            description,
            storageInstructions: storage,
            notes: `${description} Storage: ${storage}`,
            quantityValue: qtyNum,
            quantityUnit: unit,
            quantity: `${qtyNum} ${unit.toLowerCase()}`,
            estimatedMeals: est.meals,
            estimatedKg: est.kg,
            expiryDate,
            pickupDate,
            pickupLocation: location,
            pickupStartTime: startTime,
            pickupEndTime: endTime,
            pickupWindow: `${startFmt} – ${endFmt}`,
            contactPerson,
            contactNumber,
          },
          ownerEmail
        );

        if (!result.ok) {
          const msg = result.reason === 'locked'
            ? 'This donation is no longer Available and cannot be edited.'
            : result.reason === 'unauthorized'
              ? 'Unauthorized: you cannot edit another donor’s record.'
              : 'Could not save changes. Please try again.';
          setEditAlert('error', msg);
          return;
        }

        closeModal(editModal);
        showPageAlert('success', `Updated "${result.record.foodName}" (${result.record.id}).`);
        renderAll();
      });
    }

    /* Delete Confirmation Modal Setup */
    const deleteModal = document.getElementById('deleteConfirmModal');
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');

    const openDeleteModal = (item, trigger) => {
      if (String(item.donorEmail || '').trim().toLowerCase() !== ownerEmail) {
        showPageAlert('error', 'You can only delete donations belonging to your account.');
        return;
      }
      pendingDeleteId = item.id;
      document.getElementById('deleteTargetName').textContent = item.foodName;
      document.getElementById('deleteTargetId').textContent = item.id;
      openModal(deleteModal, trigger);
    };

    if (confirmDeleteBtn) {
      confirmDeleteBtn.addEventListener('click', () => {
        if (!pendingDeleteId) return;
        const result = window.MealMitraData.deleteDonation(pendingDeleteId, ownerEmail);
        pendingDeleteId = null;
        closeModal(deleteModal);

        if (!result.ok) {
          showPageAlert(
            'error',
            result.reason === 'unauthorized'
              ? 'Unauthorized: you cannot delete another donor’s donation.'
              : 'Could not delete the donation record.'
          );
          return;
        }

        showPageAlert('success', `Deleted "${result.removed.foodName}" (${result.removed.id}).`);
        renderAll();
      });
    }

    /* Filtering & Sorting Pipeline */
    const getVisibleDonations = (ownerList) => {
      const q = searchTerm.trim().toLowerCase();
      let list = ownerList.filter((item) => {
        const matchesStatus = activeFilter === 'All' || item.status === activeFilter;
        const matchesQuery = !q || String(item.foodName || '').toLowerCase().includes(q);
        return matchesStatus && matchesQuery;
      });

      const dateVal = (d) => (d ? String(d) : '');
      list = list.slice().sort((a, b) => {
        if (sortMode === 'oldest') {
          return dateVal(a.postedDate).localeCompare(dateVal(b.postedDate))
            || String(a.id).localeCompare(String(b.id));
        }
        if (sortMode === 'expiry') {
          return dateVal(a.expiryDate || '9999-12-31').localeCompare(dateVal(b.expiryDate || '9999-12-31'));
        }
        // newest first
        return dateVal(b.postedDate).localeCompare(dateVal(a.postedDate))
          || String(b.createdAt || b.id).localeCompare(String(a.createdAt || a.id));
      });
      return list;
    };

    const buildActionButtons = (item) => {
      const wrap = document.createElement('div');
      wrap.className = 'row-actions';

      const viewBtn = document.createElement('button');
      viewBtn.type = 'button';
      viewBtn.className = 'action-chip-btn';
      viewBtn.textContent = 'View Details';
      viewBtn.addEventListener('click', () => openDetailsModal(item, viewBtn));

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'action-chip-btn btn-edit';
      editBtn.textContent = 'Edit';
      const canEdit = item.status === 'Available';
      editBtn.disabled = !canEdit;
      editBtn.title = canEdit ? 'Edit this Available donation' : 'Only Available donations can be edited';
      if (!canEdit) editBtn.setAttribute('aria-label', `Edit disabled for ${item.foodName} (${item.status})`);
      editBtn.addEventListener('click', () => openEditModal(item, editBtn));

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'action-chip-btn btn-delete';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', () => openDeleteModal(item, delBtn));

      wrap.appendChild(viewBtn);
      wrap.appendChild(editBtn);
      wrap.appendChild(delBtn);
      return wrap;
    };

    /* Main Render */
    const renderAll = () => {
      const ownerList = window.MealMitraData.getDonationsByDonor(ownerEmail);
      renderMyStats(ownerList);

      const visible = getVisibleDonations(ownerList);
      if (resultCountLabel) {
        resultCountLabel.textContent = `Showing ${visible.length} of ${ownerList.length} donation${ownerList.length === 1 ? '' : 's'}`;
      }

      tableBody.innerHTML = '';
      cardsContainer.innerHTML = '';

      if (!visible.length) {
        if (tableContainer) tableContainer.hidden = true;
        cardsContainer.hidden = true;
        if (emptyState) emptyState.hidden = false;

        const hasFilters = activeFilter !== 'All' || searchTerm.trim() !== '';
        if (!ownerList.length) {
          emptyTitle.textContent = 'You haven’t posted any donations yet';
          emptyText.textContent = 'Share your first surplus food listing to help nearby NGOs and track your impact here.';
          if (emptyAddBtn) emptyAddBtn.hidden = false;
          if (emptyClearBtn) emptyClearBtn.hidden = true;
        } else if (hasFilters) {
          emptyTitle.textContent = 'No matching donations';
          emptyText.textContent = 'Try adjusting your search or clearing the active status filter.';
          if (emptyAddBtn) emptyAddBtn.hidden = true;
          if (emptyClearBtn) emptyClearBtn.hidden = false;
        }
        return;
      }

      if (tableContainer) tableContainer.hidden = false;
      cardsContainer.hidden = false;
      if (emptyState) emptyState.hidden = true;

      visible.forEach((item) => {
        /* Desktop Row */
        const tr = document.createElement('tr');

        const nameTd = document.createElement('td');
        const nameSpan = document.createElement('span');
        nameSpan.className = 'food-cell-name';
        nameSpan.textContent = item.foodName;
        const idSpan = document.createElement('span');
        idSpan.className = 'food-cell-cat';
        idSpan.textContent = item.id;
        nameTd.appendChild(nameSpan);
        nameTd.appendChild(idSpan);

        const catTd = document.createElement('td');
        catTd.textContent = item.category || '—';

        const qtyTd = document.createElement('td');
        qtyTd.textContent = formatQtyWithUnit(item);

        const locTd = document.createElement('td');
        locTd.textContent = item.pickupLocation || '—';

        const postedTd = document.createElement('td');
        postedTd.textContent = window.MealMitraData.formatDisplayDate(item.postedDate);

        const expiryTd = document.createElement('td');
        expiryTd.textContent = window.MealMitraData.formatDisplayDate(item.expiryDate);

        const windowTd = document.createElement('td');
        windowTd.textContent = item.pickupWindow || '—';

        const statusTd = document.createElement('td');
        const pill = document.createElement('span');
        pill.className = `status-pill ${getStatusClass(item.status)}`;
        pill.textContent = item.status;
        statusTd.appendChild(pill);

        const actTd = document.createElement('td');
        actTd.appendChild(buildActionButtons(item));

        tr.appendChild(nameTd);
        tr.appendChild(catTd);
        tr.appendChild(qtyTd);
        tr.appendChild(locTd);
        tr.appendChild(postedTd);
        tr.appendChild(expiryTd);
        tr.appendChild(windowTd);
        tr.appendChild(statusTd);
        tr.appendChild(actTd);
        tableBody.appendChild(tr);

        /* Mobile Stacked Card */
        const card = document.createElement('article');
        card.className = 'donation-mobile-card';

        const hdr = document.createElement('div');
        hdr.className = 'dmc-header';
        const titleWrap = document.createElement('div');
        const h3 = document.createElement('h3');
        h3.className = 'dmc-title';
        h3.textContent = item.foodName;
        const catP = document.createElement('p');
        catP.className = 'dmc-category';
        catP.textContent = `${item.category || 'Food'} · ${item.id}`;
        titleWrap.appendChild(h3);
        titleWrap.appendChild(catP);

        const mobPill = document.createElement('span');
        mobPill.className = `status-pill ${getStatusClass(item.status)}`;
        mobPill.textContent = item.status;

        hdr.appendChild(titleWrap);
        hdr.appendChild(mobPill);

        const dl = document.createElement('dl');
        dl.className = 'dmc-meta';
        const addMeta = (label, value) => {
          const d = document.createElement('div');
          const dt = document.createElement('dt');
          dt.textContent = label;
          const dd = document.createElement('dd');
          dd.textContent = value;
          d.appendChild(dt);
          d.appendChild(dd);
          dl.appendChild(d);
        };
        addMeta('Quantity', formatQtyWithUnit(item));
        addMeta('Location', item.pickupLocation || '—');
        addMeta('Posted', window.MealMitraData.formatDisplayDate(item.postedDate));
        addMeta('Expiry', window.MealMitraData.formatDisplayDate(item.expiryDate));
        addMeta('Pickup Window', item.pickupWindow || '—');

        const mobActions = buildActionButtons(item);
        mobActions.className = 'dmc-actions';

        card.appendChild(hdr);
        card.appendChild(dl);
        card.appendChild(mobActions);
        cardsContainer.appendChild(card);
      });
    };

    /* Filter, Search, Sort & Clear Events */
    const resetFilters = () => {
      searchTerm = '';
      activeFilter = 'All';
      sortMode = 'newest';
      if (searchInput) searchInput.value = '';
      if (sortSelect) sortSelect.value = 'newest';
      filterButtons.forEach((b) => {
        const isAll = b.getAttribute('data-my-filter') === 'All';
        b.classList.toggle('active', isAll);
        b.setAttribute('aria-selected', String(isAll));
      });
      renderAll();
    };

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        searchTerm = searchInput.value;
        renderAll();
      });
    }
    if (sortSelect) {
      sortSelect.addEventListener('change', () => {
        sortMode = sortSelect.value;
        renderAll();
      });
    }
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.getAttribute('data-my-filter') || 'All';
        filterButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });
        renderAll();
      });
    });
    if (clearFiltersBtn) clearFiltersBtn.addEventListener('click', resetFilters);
    if (emptyClearBtn) emptyClearBtn.addEventListener('click', resetFilters);

    renderAll();
  }

  /* ------------------------------------------------------------------------
     11. Donor Request Management Controller (donor/requests.html)
     ------------------------------------------------------------------------ */
  function getRequestBadgeClass(status) {
    switch (status) {
      case 'Approved': return 'badge-available';
      case 'Pending': return 'badge-requested';
      case 'Completed': return 'badge-collected';
      case 'Rejected': return 'badge-expired';
      case 'Cancelled': return 'badge-expired';
      default: return 'badge-requested';
    }
  }

  function initDonorRequestsPage(user) {
    const tableBody = document.getElementById('donorReqTableBody');
    const cardsWrap = document.getElementById('donorReqCardsWrap');
    if (!tableBody || !cardsWrap) return;

    const donorEmail = user.email.trim().toLowerCase();
    const ownerEl = document.getElementById('donorReqOwnerEmail');
    if (ownerEl) ownerEl.textContent = user.email;

    const tableWrap = document.getElementById('donorReqTableWrap');
    const emptyState = document.getElementById('donorReqEmpty');
    const emptyTitle = document.getElementById('donorReqEmptyTitle');
    const emptyText = document.getElementById('donorReqEmptyText');
    const emptyAddBtn = document.getElementById('donorReqEmptyAddBtn');
    const emptyClearBtn = document.getElementById('donorReqEmptyClearBtn');
    const countEl = document.getElementById('donorReqCount');
    const alertBox = document.getElementById('donorReqAlert');

    const searchInput = document.getElementById('donorReqSearch');
    const clearBtn = document.getElementById('donorReqClearBtn');
    const filterBtns = document.querySelectorAll('[data-dr-filter]');

    const detailModal = document.getElementById('drDetailModal');
    const detailApproveBtn = document.getElementById('drdApproveBtn');
    const detailRejectBtn = document.getElementById('drdRejectBtn');
    const detailCompleteBtn = document.getElementById('drdCompleteBtn');

    const actionModal = document.getElementById('drActionModal');
    const actionConfirmBtn = document.getElementById('draConfirmBtn');
    const actionNoteInput = document.getElementById('draNoteInput');

    let activeFilter = 'All';
    let searchTerm = '';
    let activeDetailReq = null;
    let pendingAction = null; // { requestId, nextStatus, foodName }
    let lastTrigger = null;

    const showAlert = (type, msg) => {
      if (!alertBox) return;
      if (!msg) {
        alertBox.hidden = true;
        alertBox.textContent = '';
        alertBox.className = 'form-alert';
        return;
      }
      alertBox.hidden = false;
      alertBox.className = `form-alert ${type}`;
      alertBox.textContent = msg;
    };

    const openModal = (modalEl, trigger) => {
      if (!modalEl) return;
      lastTrigger = trigger || null;
      modalEl.hidden = false;
      document.body.classList.add('modal-open');
      const focusTarget = modalEl.querySelector('button, textarea');
      if (focusTarget) focusTarget.focus();
    };

    const closeModal = (modalEl) => {
      if (!modalEl || modalEl.hidden) return;
      modalEl.hidden = true;
      document.body.classList.remove('modal-open');
      if (lastTrigger) {
        lastTrigger.focus();
        lastTrigger = null;
      }
    };

    document.querySelectorAll('[data-close-dr-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeModal(document.getElementById(btn.getAttribute('data-close-dr-modal')));
      });
    });

    [detailModal, actionModal].forEach((m) => {
      if (!m) return;
      m.addEventListener('click', (event) => {
        if (event.target === m) closeModal(m);
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      [detailModal, actionModal].forEach((m) => {
        if (m && !m.hidden) closeModal(m);
      });
    });

    /* Resolve read-only NGO contact info when available */
    const getNgoContactSummary = (req) => {
      const prof = window.MealMitraData.getNgoProfile(req.ngoEmail);
      const parts = [];
      if (prof && prof.contactPerson) parts.push(prof.contactPerson);
      if (prof && prof.phone) parts.push(prof.phone);
      if (!parts.length && req.ngoEmail) parts.push(req.ngoEmail);
      return parts.join(' · ') || '—';
    };

    const renderStats = (list) => {
      const s = window.MealMitraData.computeDonorRequestStats(list);
      const setVal = (id, v) => {
        const el = document.getElementById(id);
        if (el) el.textContent = String(v);
      };
      setVal('drStatTotal', s.total);
      setVal('drStatPending', s.pending);
      setVal('drStatApproved', s.approved);
      setVal('drStatCompleted', s.completed);
    };

    const openActionModal = (req, nextStatus, trigger) => {
      if (String(req.donorEmail || '').trim().toLowerCase() !== donorEmail) {
        showAlert('error', 'Unauthorized: you cannot manage requests for another donor’s listings.');
        return;
      }

      pendingAction = { requestId: req.id, nextStatus, foodName: req.foodName };
      if (actionNoteInput) actionNoteInput.value = '';

      const eyebrow = document.getElementById('draEyebrow');
      const title = document.getElementById('draTitle');
      const summary = document.getElementById('draSummary');

      if (nextStatus === 'Approved') {
        eyebrow.textContent = 'Approve Request';
        title.textContent = `Approve ${req.id}?`;
        summary.textContent = `Approve ${req.ngoName}'s request for ${req.quantityRequested} of "${req.foodName}".`;
        actionConfirmBtn.className = 'btn btn-primary';
        actionConfirmBtn.textContent = 'Approve Request';
      } else if (nextStatus === 'Rejected') {
        eyebrow.textContent = 'Reject Request';
        title.textContent = `Reject ${req.id}?`;
        summary.textContent = `Decline ${req.ngoName}'s request for "${req.foodName}". This cannot be undone.`;
        actionConfirmBtn.className = 'btn btn-danger';
        actionConfirmBtn.textContent = 'Reject Request';
      } else {
        eyebrow.textContent = 'Complete Pickup';
        title.textContent = `Mark ${req.id} Completed?`;
        summary.textContent = `Confirm that ${req.ngoName} collected "${req.foodName}". Your linked donation will be marked Collected.`;
        actionConfirmBtn.className = 'btn btn-primary';
        actionConfirmBtn.textContent = 'Mark Completed';
      }

      if (detailModal && !detailModal.hidden) detailModal.hidden = true;
      openModal(actionModal, trigger);
    };

    const openDetailsModal = (req, trigger) => {
      activeDetailReq = req;
      const setText = (id, v) => {
        const el = document.getElementById(id);
        if (el) el.textContent = v;
      };

      setText('drdTitle', req.foodName || 'Food Donation');
      setText('drdId', req.id || '—');
      setText('drdDonationId', req.donationId || '—');
      setText('drdNgoName', req.ngoName || 'NGO Partner');
      setText('drdNgoContact', getNgoContactSummary(req));
      setText('drdQuantity', req.quantityRequested || '—');
      setText('drdDate', window.MealMitraData.formatDisplayDate(req.requestDate));
      setText('drdLocation', req.pickupLocation || '—');
      setText('drdWindow', req.pickupWindow || 'Flexible');
      setText('drdNotes', req.notes || 'No coordination note provided.');

      const statusEl = document.getElementById('drdStatus');
      if (statusEl) {
        statusEl.className = `status-pill ${getRequestBadgeClass(req.status)}`;
        statusEl.textContent = req.status;
      }

      const respBlock = document.getElementById('drdResponseBlock');
      const respNote = document.getElementById('drdResponseNote');
      if (respBlock && respNote) {
        if (req.donorResponseNote) {
          respBlock.hidden = false;
          respNote.textContent = req.donorResponseNote;
        } else {
          respBlock.hidden = true;
          respNote.textContent = '';
        }
      }

      if (detailApproveBtn) detailApproveBtn.hidden = req.status !== 'Pending';
      if (detailRejectBtn) detailRejectBtn.hidden = req.status !== 'Pending';
      if (detailCompleteBtn) detailCompleteBtn.hidden = req.status !== 'Approved';

      openModal(detailModal, trigger);
    };

    if (detailApproveBtn) {
      detailApproveBtn.addEventListener('click', () => {
        if (activeDetailReq) openActionModal(activeDetailReq, 'Approved', detailApproveBtn);
      });
    }
    if (detailRejectBtn) {
      detailRejectBtn.addEventListener('click', () => {
        if (activeDetailReq) openActionModal(activeDetailReq, 'Rejected', detailRejectBtn);
      });
    }
    if (detailCompleteBtn) {
      detailCompleteBtn.addEventListener('click', () => {
        if (activeDetailReq) openActionModal(activeDetailReq, 'Completed', detailCompleteBtn);
      });
    }

    if (actionConfirmBtn) {
      actionConfirmBtn.addEventListener('click', () => {
        if (!pendingAction) return;
        const { requestId, nextStatus, foodName } = pendingAction;
        const note = actionNoteInput ? actionNoteInput.value.trim() : '';
        const res = window.MealMitraData.updateRequestStatus(requestId, nextStatus, donorEmail, note);
        pendingAction = null;
        closeModal(actionModal);

        if (!res.ok) {
          const msg = res.reason === 'invalid_transition'
            ? 'This request can no longer transition to the selected status.'
            : res.reason === 'unauthorized'
              ? 'Unauthorized: you cannot modify another donor’s request.'
              : 'Could not update request status.';
          showAlert('error', msg);
          return;
        }

        const syncedMsg = res.donationSynced ? ' Linked donation status updated.' : '';
        showAlert('success', `Request ${requestId} ("${foodName}") marked ${nextStatus}.${syncedMsg}`);
        renderAll();
      });
    }

    const buildActions = (req) => {
      const wrap = document.createElement('div');
      wrap.className = 'row-actions';

      const viewBtn = document.createElement('button');
      viewBtn.type = 'button';
      viewBtn.className = 'action-chip-btn';
      viewBtn.textContent = 'View Details';
      viewBtn.addEventListener('click', () => openDetailsModal(req, viewBtn));
      wrap.appendChild(viewBtn);

      if (req.status === 'Pending') {
        const approveBtn = document.createElement('button');
        approveBtn.type = 'button';
        approveBtn.className = 'action-chip-btn btn-approve';
        approveBtn.textContent = 'Approve';
        approveBtn.addEventListener('click', () => openActionModal(req, 'Approved', approveBtn));

        const rejectBtn = document.createElement('button');
        rejectBtn.type = 'button';
        rejectBtn.className = 'action-chip-btn btn-delete';
        rejectBtn.textContent = 'Reject';
        rejectBtn.addEventListener('click', () => openActionModal(req, 'Rejected', rejectBtn));

        wrap.appendChild(approveBtn);
        wrap.appendChild(rejectBtn);
      } else if (req.status === 'Approved') {
        const completeBtn = document.createElement('button');
        completeBtn.type = 'button';
        completeBtn.className = 'action-chip-btn btn-complete';
        completeBtn.textContent = 'Mark Completed';
        completeBtn.addEventListener('click', () => openActionModal(req, 'Completed', completeBtn));
        wrap.appendChild(completeBtn);
      }

      return wrap;
    };

    const renderAll = () => {
      const allMine = window.MealMitraData.getRequestsByDonor(donorEmail);
      renderStats(allMine);

      const q = searchTerm.trim().toLowerCase();
      const visible = allMine
        .filter((req) => {
          const matchStatus = activeFilter === 'All' || req.status === activeFilter;
          const matchQuery = !q
            || String(req.foodName || '').toLowerCase().includes(q)
            || String(req.id || '').toLowerCase().includes(q)
            || String(req.ngoName || '').toLowerCase().includes(q);
          return matchStatus && matchQuery;
        })
        .sort((a, b) =>
          String(b.requestDate || '').localeCompare(String(a.requestDate || ''))
          || String(b.createdAt || b.id).localeCompare(String(a.createdAt || a.id))
        );

      if (countEl) {
        countEl.textContent = `Showing ${visible.length} of ${allMine.length} request${allMine.length === 1 ? '' : 's'}`;
      }

      tableBody.innerHTML = '';
      cardsWrap.innerHTML = '';

      if (!visible.length) {
        if (tableWrap) tableWrap.hidden = true;
        cardsWrap.hidden = true;
        if (emptyState) emptyState.hidden = false;

        const hasFilters = activeFilter !== 'All' || q !== '';
        if (!allMine.length) {
          emptyTitle.textContent = 'No incoming requests yet';
          emptyText.textContent = 'When NGOs request pickup for your surplus food listings, they will appear here.';
          if (emptyAddBtn) emptyAddBtn.hidden = false;
          if (emptyClearBtn) emptyClearBtn.hidden = true;
        } else if (hasFilters) {
          emptyTitle.textContent = 'No matching requests';
          emptyText.textContent = 'Try adjusting your search term or clearing the active status filter.';
          if (emptyAddBtn) emptyAddBtn.hidden = true;
          if (emptyClearBtn) emptyClearBtn.hidden = false;
        }
        return;
      }

      if (tableWrap) tableWrap.hidden = false;
      cardsWrap.hidden = false;
      if (emptyState) emptyState.hidden = true;

      visible.forEach((req) => {
        const contactLine = getNgoContactSummary(req);

        /* Desktop Row */
        const tr = document.createElement('tr');

        const idTd = document.createElement('td');
        const idSpan = document.createElement('span');
        idSpan.className = 'food-cell-name';
        idSpan.textContent = req.id;
        idTd.appendChild(idSpan);

        const foodTd = document.createElement('td');
        foodTd.textContent = req.foodName || '—';

        const ngoTd = document.createElement('td');
        const ngoSpan = document.createElement('span');
        ngoSpan.className = 'pickup-cell-main';
        ngoSpan.textContent = req.ngoName || 'NGO Partner';
        const ngoSub = document.createElement('span');
        ngoSub.className = 'food-cell-cat';
        ngoSub.textContent = contactLine;
        ngoTd.appendChild(ngoSpan);
        ngoTd.appendChild(ngoSub);

        const qtyTd = document.createElement('td');
        qtyTd.textContent = req.quantityRequested || '—';

        const dateTd = document.createElement('td');
        dateTd.textContent = window.MealMitraData.formatDisplayDate(req.requestDate);

        const noteTd = document.createElement('td');
        noteTd.className = 'note-cell';
        noteTd.textContent = req.notes || '—';

        const statusTd = document.createElement('td');
        const pill = document.createElement('span');
        pill.className = `status-pill ${getRequestBadgeClass(req.status)}`;
        pill.textContent = req.status;
        statusTd.appendChild(pill);

        const actTd = document.createElement('td');
        actTd.appendChild(buildActions(req));

        tr.appendChild(idTd);
        tr.appendChild(foodTd);
        tr.appendChild(ngoTd);
        tr.appendChild(qtyTd);
        tr.appendChild(dateTd);
        tr.appendChild(noteTd);
        tr.appendChild(statusTd);
        tr.appendChild(actTd);
        tableBody.appendChild(tr);

        /* Mobile Card */
        const card = document.createElement('article');
        card.className = 'donation-mobile-card';

        const hdr = document.createElement('div');
        hdr.className = 'dmc-header';
        const tw = document.createElement('div');
        const h3 = document.createElement('h3');
        h3.className = 'dmc-title';
        h3.textContent = req.foodName || 'Food Donation';
        const sub = document.createElement('p');
        sub.className = 'dmc-category';
        sub.textContent = `${req.id} · ${req.ngoName || 'NGO Partner'}`;
        tw.appendChild(h3);
        tw.appendChild(sub);

        const mp = document.createElement('span');
        mp.className = `status-pill ${getRequestBadgeClass(req.status)}`;
        mp.textContent = req.status;
        hdr.appendChild(tw);
        hdr.appendChild(mp);

        const dl = document.createElement('dl');
        dl.className = 'dmc-meta';
        const addMeta = (label, val, full) => {
          const d = document.createElement('div');
          if (full) d.className = 'browse-meta-full';
          const dt = document.createElement('dt');
          dt.textContent = label;
          const dd = document.createElement('dd');
          dd.textContent = val;
          d.appendChild(dt);
          d.appendChild(dd);
          dl.appendChild(d);
        };
        addMeta('Qty Requested', req.quantityRequested || '—');
        addMeta('Request Date', window.MealMitraData.formatDisplayDate(req.requestDate));
        addMeta('NGO Contact', contactLine, true);
        addMeta('Note', req.notes || '—', true);

        const mobAct = buildActions(req);
        mobAct.className = 'dmc-actions';

        card.appendChild(hdr);
        card.appendChild(dl);
        card.appendChild(mobAct);
        cardsWrap.appendChild(card);
      });
    };

    const resetFilters = () => {
      searchTerm = '';
      activeFilter = 'All';
      if (searchInput) searchInput.value = '';
      filterBtns.forEach((b) => {
        const isAll = b.getAttribute('data-dr-filter') === 'All';
        b.classList.toggle('active', isAll);
        b.setAttribute('aria-selected', String(isAll));
      });
      renderAll();
    };

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        searchTerm = searchInput.value;
        renderAll();
      });
    }
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.getAttribute('data-dr-filter') || 'All';
        filterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });
        renderAll();
      });
    });
    if (clearBtn) clearBtn.addEventListener('click', resetFilters);
    if (emptyClearBtn) emptyClearBtn.addEventListener('click', resetFilters);

    renderAll();
  }

  /* ------------------------------------------------------------------------
     Boot Donor Workspace Pages
     ------------------------------------------------------------------------ */
  const currentUser = enforceDonorSession();
  if (!currentUser) return;

  document.addEventListener('DOMContentLoaded', () => {
    renderUserProfile(currentUser);
    initSidebarAndLogout();
    initNotifications();

    /* Initialize Dashboard overview only when on donor/dashboard.html */
    const tableBody = document.getElementById('donationTableBody');
    if (tableBody) {
      const openDetailModal = initDetailModal();
      const donations = window.MealMitraData.getDonationsByDonor(currentUser.email);
      const stats = window.MealMitraData.computeDonorStats(donations);
      renderStats(stats);

      let currentFilter = 'All';
      renderTable(donations, currentFilter, openDetailModal);

      const filterBtns = document.querySelectorAll('[data-status-filter]');
      filterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          currentFilter = btn.getAttribute('data-status-filter') || 'All';
          filterBtns.forEach((b) => {
            const isActive = b === btn;
            b.classList.toggle('active', isActive);
            b.setAttribute('aria-selected', String(isActive));
          });
          renderTable(donations, currentFilter, openDetailModal);
        });
      });
    }

    /* Initialize Add Donation form only when on donor/add-donation.html */
    initAddDonationPage(currentUser);

    /* Initialize My Donations page only when on donor/my-donations.html */
    initMyDonationsPage(currentUser);

    /* Initialize Incoming Requests page only when on donor/requests.html */
    initDonorRequestsPage(currentUser);
  });
})();
