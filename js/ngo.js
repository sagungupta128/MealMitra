/* ==========================================================================
   MealMitra — NGO Dashboard Controller (Vanilla JavaScript)
   Handles:
     - Demo session & strict NGO role guard
       (unauthenticated -> ../login.html, donor -> ../donor/dashboard.html)
     - Dynamic NGO name, email, initials & role display
     - Dynamic KPI stats from shared mealmitra_donations & mealmitra_requests
     - Strict per-NGO request filtering (ngoEmail)
     - Read-only Recent Available Food Listings table & details modal
     - Demo notifications popover, responsive sidebar drawer & logout
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Authentication & Role Guard
     ------------------------------------------------------------------------ */
  function enforceNgoSession() {
    const auth = window.MealMitraAuth;
    const user = auth && typeof auth.getCurrentUser === 'function'
      ? auth.getCurrentUser()
      : readCurrentUserFallback();

    if (!user || !user.email || !user.role) {
      window.location.replace('../login.html');
      return null;
    }

    if (user.role !== 'ngo') {
      if (user.role === 'donor') {
        window.location.replace('../donor/dashboard.html');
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
    const parts = String(name || 'NGO')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (!parts.length) return 'NG';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function getRequestStatusClass(status) {
    switch (status) {
      case 'Approved': return 'badge-available';
      case 'Pending': return 'badge-requested';
      case 'Completed': return 'badge-collected';
      case 'Rejected': return 'badge-expired';
      case 'Cancelled': return 'badge-expired';
      default: return 'badge-requested';
    }
  }

  function formatQty(item) {
    if (item.quantityValue !== undefined && item.quantityUnit) {
      return `${item.quantityValue} ${item.quantityUnit}`;
    }
    return item.quantity || '—';
  }

  /* ------------------------------------------------------------------------
     3. Populate NGO User Header & Profile
     ------------------------------------------------------------------------ */
  function renderNgoProfile(user) {
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setText('ngoWelcomeHeading', `Welcome back, ${user.name}`);
    setText('ngoProfileName', user.name);
    setText('ngoProfileRole', 'NGO');
    setText('ngoProfileInitials', getInitials(user.name));
    setText('ngoIntroEmail', user.email);
    setText('ngoDashYear', String(new Date().getFullYear()));
  }

  /* ------------------------------------------------------------------------
     4. Render Dynamic KPI Statistics
     ------------------------------------------------------------------------ */
  function renderNgoStats(stats) {
    const setVal = (id, v) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(v);
    };
    setVal('ngoStatAvailable', stats.availableFood);
    setVal('ngoStatTotalReq', stats.totalRequests);
    setVal('ngoStatApproved', stats.approvedRequests);
    setVal('ngoStatCompleted', stats.completedCollections);
  }

  /* ------------------------------------------------------------------------
     5. Render Recent Requests (filtered strictly by logged-in NGO email)
     ------------------------------------------------------------------------ */
  function renderRecentRequests(requests) {
    const tbody = document.getElementById('ngoRecentRequestsBody');
    const wrap = document.getElementById('ngoRequestsTableWrap');
    const empty = document.getElementById('ngoRequestsEmpty');
    if (!tbody || !wrap || !empty) return;

    tbody.innerHTML = '';

    const sorted = requests.slice().sort((a, b) =>
      String(b.requestDate || '').localeCompare(String(a.requestDate || ''))
      || String(b.id || '').localeCompare(String(a.id || ''))
    );

    if (!sorted.length) {
      wrap.hidden = true;
      empty.hidden = false;
      return;
    }

    wrap.hidden = false;
    empty.hidden = true;

    sorted.slice(0, 5).forEach((req) => {
      const tr = document.createElement('tr');

      const nameTd = document.createElement('td');
      const nameSpan = document.createElement('span');
      nameSpan.className = 'food-cell-name';
      nameSpan.textContent = req.foodName || 'Food Donation';
      const idSpan = document.createElement('span');
      idSpan.className = 'food-cell-cat';
      idSpan.textContent = req.id || '';
      nameTd.appendChild(nameSpan);
      nameTd.appendChild(idSpan);

      const dateTd = document.createElement('td');
      dateTd.textContent = window.MealMitraData.formatDisplayDate(req.requestDate);

      const qtyTd = document.createElement('td');
      qtyTd.textContent = req.quantityRequested || '—';

      const statusTd = document.createElement('td');
      const pill = document.createElement('span');
      pill.className = `status-pill ${getRequestStatusClass(req.status)}`;
      pill.textContent = req.status || 'Pending';
      statusTd.appendChild(pill);

      const donorTd = document.createElement('td');
      donorTd.textContent = req.donorName || 'Partner Donor';

      tr.appendChild(nameTd);
      tr.appendChild(dateTd);
      tr.appendChild(qtyTd);
      tr.appendChild(statusTd);
      tr.appendChild(donorTd);
      tbody.appendChild(tr);
    });
  }

  /* ------------------------------------------------------------------------
     6. Render Recent Available Food Donations (Read-Only for NGO)
     ------------------------------------------------------------------------ */
  function renderAvailableDonations(donations, onViewDetails) {
    const tbody = document.getElementById('ngoAvailableBody');
    const wrap = document.getElementById('ngoAvailableTableWrap');
    const empty = document.getElementById('ngoAvailableEmpty');
    if (!tbody || !wrap || !empty) return;

    tbody.innerHTML = '';

    const sorted = donations.slice().sort((a, b) =>
      String(b.postedDate || '').localeCompare(String(a.postedDate || ''))
      || String(b.id || '').localeCompare(String(a.id || ''))
    );

    if (!sorted.length) {
      wrap.hidden = true;
      empty.hidden = false;
      return;
    }

    wrap.hidden = false;
    empty.hidden = true;

    sorted.slice(0, 6).forEach((item) => {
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
      qtyTd.textContent = formatQty(item);

      const locTd = document.createElement('td');
      locTd.textContent = item.pickupLocation || '—';

      const expiryTd = document.createElement('td');
      expiryTd.textContent = window.MealMitraData.formatDisplayDate(item.expiryDate);

      const donorTd = document.createElement('td');
      donorTd.textContent = item.donorName || 'Partner Donor';

      const statusTd = document.createElement('td');
      const pill = document.createElement('span');
      pill.className = 'status-pill badge-available';
      pill.textContent = item.status;
      statusTd.appendChild(pill);

      const actTd = document.createElement('td');
      const viewBtn = document.createElement('button');
      viewBtn.type = 'button';
      viewBtn.className = 'table-action-btn';
      viewBtn.textContent = 'View Details';
      viewBtn.addEventListener('click', () => onViewDetails(item, viewBtn));
      actTd.appendChild(viewBtn);

      tr.appendChild(nameTd);
      tr.appendChild(catTd);
      tr.appendChild(qtyTd);
      tr.appendChild(locTd);
      tr.appendChild(expiryTd);
      tr.appendChild(donorTd);
      tr.appendChild(statusTd);
      tr.appendChild(actTd);
      tbody.appendChild(tr);
    });
  }

  /* ------------------------------------------------------------------------
     7. Read-Only Donation Details Modal
     ------------------------------------------------------------------------ */
  function initNgoDetailModal() {
    const modal = document.getElementById('ngoDetailModal');
    const closeBtn = document.getElementById('ngoDetailCloseBtn');
    const dismissBtn = document.getElementById('ngoDetailDismissBtn');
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
      setText('ngoDetailCategory', item.category || 'Food Donation');
      setText('ngoDetailTitle', item.foodName || 'Food Donation');
      setText('ngoDetailId', item.id || '—');
      setText('ngoDetailDonor', item.donorName || 'Partner Donor');
      setText('ngoDetailQuantity', formatQty(item));
      setText('ngoDetailLocation', item.pickupLocation || '—');
      setText('ngoDetailExpiry', window.MealMitraData.formatDisplayDate(item.expiryDate));
      setText(
        'ngoDetailWindow',
        `${window.MealMitraData.formatDisplayDate(item.pickupDate || item.postedDate)} · ${item.pickupWindow || 'Flexible'}`
      );
      setText(
        'ngoDetailContact',
        item.contactPerson && item.contactNumber
          ? `${item.contactPerson} (${item.contactNumber})`
          : (item.contactPerson || item.contactNumber || '—')
      );
      setText('ngoDetailDescription', item.description || item.notes || 'No description provided.');
      setText('ngoDetailStorage', item.storageInstructions || 'Follow safe food handling guidelines.');

      const statusEl = document.getElementById('ngoDetailStatus');
      if (statusEl) {
        statusEl.className = 'status-pill badge-available';
        statusEl.textContent = item.status || 'Available';
      }

      modal.hidden = false;
      document.body.classList.add('modal-open');
      if (closeBtn) closeBtn.focus();
    };
  }

  /* ------------------------------------------------------------------------
     8. NGO Demo Notifications Popover
     ------------------------------------------------------------------------ */
  function initNgoNotifications() {
    const toggle = document.getElementById('ngoNotifToggle');
    const popover = document.getElementById('ngoNotifPopover');
    const list = document.getElementById('ngoNotifList');
    const dot = document.getElementById('ngoNotifDot');
    if (!toggle || !popover || !list) return;

    const isDemoNgo = String(currentUser.email || '').trim().toLowerCase() === 'ngo@mealmitra.example';
    const notifications = isDemoNgo ? window.MealMitraData.getNgoDemoNotifications() : [];
    if (dot) dot.hidden = !notifications.some((n) => n.unread);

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
      if (willOpen && dot) dot.hidden = true;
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
     9. Responsive Sidebar Drawer & Logout
     ------------------------------------------------------------------------ */
  function initSidebarAndLogout() {
    const sidebar = document.getElementById('dashboardSidebar');
    const toggle = document.getElementById('sidebarToggle');
    const closeBtn = document.getElementById('sidebarClose');
    const backdrop = document.getElementById('sidebarBackdrop');
    const logoutBtn = document.getElementById('ngoLogoutBtn');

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
     10. Browse Food Page Controller (ngo/browse-food.html)
     ------------------------------------------------------------------------ */
  function getCategoryImage(category) {
    switch (category) {
      case 'Cooked Meals': return '../assets/images/donation-biryani.jpg';
      case 'Bakery': return '../assets/images/donation-bakery.jpg';
      case 'Fruits':
      case 'Vegetables':
      case 'Fresh Produce':
        return '../assets/images/donation-produce.jpg';
      case 'Packaged Food':
      case 'Packaged':
        return '../assets/images/donation-wraps.jpg';
      default:
        return '../assets/images/hero-food-sharing.jpg';
    }
  }

  function initBrowseFoodPage(user) {
    const grid = document.getElementById('browseCardsGrid');
    if (!grid) return;

    const ngoEmail = user.email.trim().toLowerCase();
    const countBadge = document.getElementById('browseCountBadge');
    const alertBox = document.getElementById('browseAlert');
    const emptyState = document.getElementById('browseEmptyState');

    const nameSearch = document.getElementById('browseNameSearch');
    const locationSearch = document.getElementById('browseLocationSearch');
    const categoryFilter = document.getElementById('browseCategoryFilter');
    const sortSelect = document.getElementById('browseSort');
    const clearBtn = document.getElementById('browseClearBtn');
    const emptyClearBtn = document.getElementById('browseEmptyClearBtn');

    const detailModal = document.getElementById('browseDetailModal');
    const detailRequestBtn = document.getElementById('bdRequestBtn');
    const requestModal = document.getElementById('requestFoodModal');
    const requestForm = document.getElementById('requestFoodForm');
    const reqAlert = document.getElementById('requestFormAlert');
    const reqQtyInput = document.getElementById('reqQuantityInput');
    const reqQtyError = document.getElementById('reqQuantityError');
    const reqNoteInput = document.getElementById('reqNoteInput');

    let lastTrigger = null;
    let activeDetailItem = null;
    let activeRequestItem = null;

    const setAlert = (box, type, msg) => {
      if (!box) return;
      if (!msg) {
        box.hidden = true;
        box.textContent = '';
        box.className = 'form-alert';
        return;
      }
      box.hidden = false;
      box.className = `form-alert ${type}`;
      box.textContent = msg;
    };

    const openModal = (modalEl, trigger) => {
      if (!modalEl) return;
      lastTrigger = trigger || null;
      modalEl.hidden = false;
      document.body.classList.add('modal-open');
      const focusEl = modalEl.querySelector('button, input, textarea');
      if (focusEl) focusEl.focus();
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

    document.querySelectorAll('[data-close-browse-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeModal(document.getElementById(btn.getAttribute('data-close-browse-modal')));
      });
    });

    [detailModal, requestModal].forEach((m) => {
      if (!m) return;
      m.addEventListener('click', (event) => {
        if (event.target === m) closeModal(m);
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      [detailModal, requestModal].forEach((m) => {
        if (m && !m.hidden) closeModal(m);
      });
    });

    const openDetails = (item, trigger) => {
      activeDetailItem = item;
      const setText = (id, v) => {
        const el = document.getElementById(id);
        if (el) el.textContent = v;
      };

      const img = document.getElementById('bdImage');
      if (img) {
        img.src = getCategoryImage(item.category);
        img.alt = `${item.foodName} (${item.category})`;
      }

      setText('bdCategory', item.category || 'Food Donation');
      setText('bdTitle', item.foodName || 'Food Donation');
      setText('bdId', item.id || '—');
      setText('bdQuantity', formatQty(item));
      setText('bdPrepDate', window.MealMitraData.formatDisplayDate(item.preparationDate || item.postedDate));
      setText('bdExpiry', window.MealMitraData.formatDisplayDate(item.expiryDate));
      setText('bdLocation', item.pickupLocation || '—');
      setText('bdPickupDate', window.MealMitraData.formatDisplayDate(item.pickupDate || item.postedDate));
      setText('bdPickupTime', item.pickupWindow || 'Flexible');
      setText('bdDonor', item.donorName || 'Partner Donor');
      setText(
        'bdContact',
        item.contactPerson && item.contactNumber
          ? `${item.contactPerson} · ${item.contactNumber}`
          : (item.contactPerson || item.contactNumber || '—')
      );
      setText('bdDescription', item.description || item.notes || 'No description provided.');
      setText('bdStorage', item.storageInstructions || 'Follow safe food handling guidelines.');

      const expired = window.MealMitraData.isDateExpired(item.expiryDate);
      const requested = window.MealMitraData.hasActiveRequest(ngoEmail, item.id);
      const statusEl = document.getElementById('bdStatus');
      if (statusEl) {
        if (expired) {
          statusEl.className = 'status-pill badge-expired';
          statusEl.textContent = 'Expired';
        } else if (requested) {
          statusEl.className = 'status-pill badge-requested';
          statusEl.textContent = 'Requested';
        } else {
          statusEl.className = 'status-pill badge-available';
          statusEl.textContent = item.status;
        }
      }

      if (detailRequestBtn) {
        const disabled = expired || requested || item.status !== 'Available';
        detailRequestBtn.disabled = disabled;
        detailRequestBtn.textContent = requested
          ? 'Already Requested'
          : expired
            ? 'Expired Listing'
            : 'Request Food';
      }

      openModal(detailModal, trigger);
    };

    const openRequest = (item, trigger) => {
      activeRequestItem = item;
      setAlert(reqAlert, '', '');
      if (reqQtyError) {
        reqQtyError.textContent = '';
        reqQtyError.hidden = true;
      }
      if (reqQtyInput) {
        reqQtyInput.classList.remove('is-invalid', 'is-valid');
        reqQtyInput.removeAttribute('aria-invalid');
        const availVal = Number(item.quantityValue);
        reqQtyInput.value = !Number.isNaN(availVal) && availVal > 0 ? String(availVal) : '';
        reqQtyInput.max = !Number.isNaN(availVal) && availVal > 0 ? String(availVal) : '';
      }
      if (reqNoteInput) reqNoteInput.value = '';

      const setText = (id, v) => {
        const el = document.getElementById(id);
        if (el) el.textContent = v;
      };
      setText('reqFoodName', item.foodName || 'Food Donation');
      setText('reqAvailableQty', formatQty(item));
      setText('reqDonorName', item.donorName || 'Partner Donor');
      setText('reqUnitLabel', item.quantityUnit || 'Units');
      document.getElementById('reqDonationId').value = item.id;

      if (detailModal && !detailModal.hidden) {
        detailModal.hidden = true;
      }
      openModal(requestModal, trigger);
    };

    if (detailRequestBtn) {
      detailRequestBtn.addEventListener('click', () => {
        if (activeDetailItem) openRequest(activeDetailItem, detailRequestBtn);
      });
    }

    if (requestForm) {
      requestForm.addEventListener('submit', (event) => {
        event.preventDefault();
        setAlert(reqAlert, '', '');

        if (!activeRequestItem) return;
        const rawVal = reqQtyInput ? reqQtyInput.value.trim() : '';
        const qtyNum = Number(rawVal);
        const maxQty = Number(activeRequestItem.quantityValue);

        if (rawVal === '' || Number.isNaN(qtyNum) || qtyNum <= 0) {
          reqQtyInput.classList.add('is-invalid');
          reqQtyInput.setAttribute('aria-invalid', 'true');
          reqQtyError.textContent = 'Requested quantity must be greater than zero.';
          reqQtyError.hidden = false;
          reqQtyInput.focus();
          return;
        }

        if (!Number.isNaN(maxQty) && maxQty > 0 && qtyNum > maxQty) {
          reqQtyInput.classList.add('is-invalid');
          reqQtyInput.setAttribute('aria-invalid', 'true');
          reqQtyError.textContent = `Requested quantity cannot exceed available quantity (${maxQty} ${activeRequestItem.quantityUnit || ''}).`;
          reqQtyError.hidden = false;
          reqQtyInput.focus();
          return;
        }

        reqQtyInput.classList.remove('is-invalid');
        reqQtyError.hidden = true;

        const res = window.MealMitraData.addRequest({
          donationId: activeRequestItem.id,
          quantityRequestedValue: qtyNum,
          quantityRequestedUnit: activeRequestItem.quantityUnit || 'Units',
          ngoName: user.name,
          ngoEmail,
          notes: reqNoteInput ? reqNoteInput.value.trim() : '',
        });

        if (!res.ok) {
          const msgs = {
            duplicate: 'Your NGO already has an active request for this donation.',
            expired: 'This food listing has expired and can no longer be requested.',
            unavailable: 'This food listing is no longer available.',
            exceeds_qty: `Quantity cannot exceed available stock (${res.maxQty}).`,
            invalid_qty: 'Please enter a valid quantity greater than zero.',
          };
          setAlert(reqAlert, 'error', msgs[res.reason] || 'Could not submit request. Please try again.');
          return;
        }

        closeModal(requestModal);
        setAlert(
          alertBox,
          'success',
          `Request submitted (${res.request.id}) for "${res.request.foodName}" — ${res.request.quantityRequested}.`
        );
        renderBrowseCards();
      });
    }

    const getFiltered = () => {
      const nameQ = (nameSearch ? nameSearch.value : '').trim().toLowerCase();
      const locQ = (locationSearch ? locationSearch.value : '').trim().toLowerCase();
      const cat = categoryFilter ? categoryFilter.value : 'All';
      const sortMode = sortSelect ? sortSelect.value : 'newest';

      let list = window.MealMitraData.getAvailableDonations().filter((item) => {
        const matchName = !nameQ || String(item.foodName || '').toLowerCase().includes(nameQ);
        const matchLoc = !locQ || String(item.pickupLocation || '').toLowerCase().includes(locQ);
        const matchCat = cat === 'All' || item.category === cat;
        return matchName && matchLoc && matchCat;
      });

      list = list.slice().sort((a, b) => {
        if (sortMode === 'expiry') {
          return String(a.expiryDate || '9999-12-31').localeCompare(String(b.expiryDate || '9999-12-31'));
        }
        return String(b.postedDate || '').localeCompare(String(a.postedDate || ''))
          || String(b.createdAt || b.id).localeCompare(String(a.createdAt || a.id));
      });
      return list;
    };

    const renderBrowseCards = () => {
      const items = getFiltered();
      if (countBadge) {
        countBadge.textContent = `${items.length} available listing${items.length === 1 ? '' : 's'}`;
      }

      grid.innerHTML = '';
      if (!items.length) {
        grid.hidden = true;
        if (emptyState) emptyState.hidden = false;
        return;
      }

      grid.hidden = false;
      if (emptyState) emptyState.hidden = true;

      items.forEach((item) => {
        const expired = window.MealMitraData.isDateExpired(item.expiryDate);
        const alreadyRequested = window.MealMitraData.hasActiveRequest(ngoEmail, item.id);

        const card = document.createElement('article');
        card.className = 'browse-card';

        /* Media */
        const media = document.createElement('div');
        media.className = 'browse-card-media';
        const img = document.createElement('img');
        img.src = getCategoryImage(item.category);
        img.alt = `${item.foodName} — ${item.category}`;
        img.loading = 'lazy';
        const catChip = document.createElement('span');
        catChip.className = 'category-chip';
        catChip.textContent = item.category || 'Food';
        const statusPill = document.createElement('span');
        if (expired) {
          statusPill.className = 'status-pill badge-expired';
          statusPill.textContent = 'Expired';
        } else if (alreadyRequested) {
          statusPill.className = 'status-pill badge-requested';
          statusPill.textContent = 'Requested';
        } else {
          statusPill.className = 'status-pill badge-available';
          statusPill.textContent = item.status;
        }
        media.appendChild(img);
        media.appendChild(catChip);
        media.appendChild(statusPill);

        /* Body */
        const body = document.createElement('div');
        body.className = 'browse-card-body';

        const title = document.createElement('h3');
        title.className = 'browse-card-title';
        title.textContent = item.foodName;

        const donor = document.createElement('p');
        donor.className = 'browse-card-donor';
        donor.textContent = `By ${item.donorName || 'Partner Donor'}`;

        const desc = document.createElement('p');
        desc.className = 'browse-card-desc';
        desc.textContent = item.description || item.notes || '';

        const dl = document.createElement('dl');
        dl.className = 'browse-meta-grid';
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
        addMeta('Quantity', formatQty(item));
        addMeta('Location', item.pickupLocation || '—');
        addMeta('Prepared', window.MealMitraData.formatDisplayDate(item.preparationDate || item.postedDate));
        addMeta('Expiry', window.MealMitraData.formatDisplayDate(item.expiryDate));
        addMeta(
          'Pickup Schedule',
          `${window.MealMitraData.formatDisplayDate(item.pickupDate || item.postedDate)} · ${item.pickupWindow || 'Flexible'}`,
          true
        );

        const actions = document.createElement('div');
        actions.className = 'browse-card-actions';

        const viewBtn = document.createElement('button');
        viewBtn.type = 'button';
        viewBtn.className = 'btn btn-outline';
        viewBtn.textContent = 'View Details';
        viewBtn.addEventListener('click', () => openDetails(item, viewBtn));

        const reqBtn = document.createElement('button');
        reqBtn.type = 'button';
        reqBtn.className = 'btn btn-primary';
        if (alreadyRequested) {
          reqBtn.disabled = true;
          reqBtn.textContent = 'Requested';
        } else if (expired) {
          reqBtn.disabled = true;
          reqBtn.textContent = 'Expired';
        } else {
          reqBtn.textContent = 'Request Food';
          reqBtn.addEventListener('click', () => openRequest(item, reqBtn));
        }

        actions.appendChild(viewBtn);
        actions.appendChild(reqBtn);

        body.appendChild(title);
        body.appendChild(donor);
        body.appendChild(desc);
        body.appendChild(dl);
        body.appendChild(actions);

        card.appendChild(media);
        card.appendChild(body);
        grid.appendChild(card);
      });
    };

    const resetFilters = () => {
      if (nameSearch) nameSearch.value = '';
      if (locationSearch) locationSearch.value = '';
      if (categoryFilter) categoryFilter.value = 'All';
      if (sortSelect) sortSelect.value = 'newest';
      renderBrowseCards();
    };

    if (nameSearch) nameSearch.addEventListener('input', renderBrowseCards);
    if (locationSearch) locationSearch.addEventListener('input', renderBrowseCards);
    if (categoryFilter) categoryFilter.addEventListener('change', renderBrowseCards);
    if (sortSelect) sortSelect.addEventListener('change', renderBrowseCards);
    if (clearBtn) clearBtn.addEventListener('click', resetFilters);
    if (emptyClearBtn) emptyClearBtn.addEventListener('click', resetFilters);

    renderBrowseCards();
  }

  /* ------------------------------------------------------------------------
     11. My Requests Page Controller (ngo/my-requests.html)
     ------------------------------------------------------------------------ */
  function initMyRequestsPage(user) {
    const tableBody = document.getElementById('myReqTableBody');
    const cardsContainer = document.getElementById('myReqCardsContainer');
    if (!tableBody || !cardsContainer) return;

    const ngoEmail = user.email.trim().toLowerCase();
    const ownerEmailEl = document.getElementById('reqOwnerEmail');
    if (ownerEmailEl) ownerEmailEl.textContent = user.email;

    const tableContainer = document.getElementById('myReqTableContainer');
    const emptyState = document.getElementById('myReqEmptyState');
    const emptyTitle = document.getElementById('myReqEmptyTitle');
    const emptyText = document.getElementById('myReqEmptyText');
    const emptyBrowseBtn = document.getElementById('myReqEmptyBrowseBtn');
    const emptyClearBtn = document.getElementById('myReqEmptyClearBtn');
    const countLabel = document.getElementById('myReqCountLabel');
    const alertBox = document.getElementById('myReqAlert');

    const searchInput = document.getElementById('myReqSearch');
    const clearBtn = document.getElementById('myReqClearBtn');
    const filterButtons = document.querySelectorAll('[data-req-filter]');

    const detailModal = document.getElementById('reqDetailModal');
    const detailCancelBtn = document.getElementById('rdCancelReqBtn');
    const cancelModal = document.getElementById('cancelReqModal');
    const confirmCancelBtn = document.getElementById('confirmCancelReqBtn');

    let activeFilter = 'All';
    let searchTerm = '';
    let activeDetailReq = null;
    let pendingCancelId = null;
    let lastTrigger = null;

    const showAlert = (type, message) => {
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

    const openModal = (modalEl, trigger) => {
      if (!modalEl) return;
      lastTrigger = trigger || null;
      modalEl.hidden = false;
      document.body.classList.add('modal-open');
      const focusEl = modalEl.querySelector('button');
      if (focusEl) focusEl.focus();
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

    document.querySelectorAll('[data-close-req-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeModal(document.getElementById(btn.getAttribute('data-close-req-modal')));
      });
    });

    [detailModal, cancelModal].forEach((m) => {
      if (!m) return;
      m.addEventListener('click', (event) => {
        if (event.target === m) closeModal(m);
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      [detailModal, cancelModal].forEach((m) => {
        if (m && !m.hidden) closeModal(m);
      });
    });

    const renderReqStats = (list) => {
      const setVal = (id, v) => {
        const el = document.getElementById(id);
        if (el) el.textContent = String(v);
      };
      setVal('reqStatTotal', list.length);
      setVal('reqStatPending', list.filter((r) => r.status === 'Pending').length);
      setVal('reqStatApproved', list.filter((r) => r.status === 'Approved').length);
      setVal('reqStatCompleted', list.filter((r) => r.status === 'Completed').length);
      setVal('reqStatCancelled', list.filter((r) => r.status === 'Cancelled').length);
    };

    const openCancelModal = (req, trigger) => {
      if (String(req.ngoEmail || '').trim().toLowerCase() !== ngoEmail) {
        showAlert('error', 'Unauthorized: you cannot cancel another NGO’s request.');
        return;
      }
      if (req.status !== 'Pending') {
        showAlert('error', 'Only Pending requests can be cancelled.');
        return;
      }
      pendingCancelId = req.id;
      document.getElementById('cancelTargetId').textContent = req.id;
      document.getElementById('cancelTargetName').textContent = req.foodName;
      if (detailModal && !detailModal.hidden) {
        detailModal.hidden = true;
      }
      openModal(cancelModal, trigger);
    };

    const openDetailsModal = (req, trigger) => {
      activeDetailReq = req;
      const donation = window.MealMitraData.getDonationById(req.donationId);
      const setText = (id, v) => {
        const el = document.getElementById(id);
        if (el) el.textContent = v;
      };
      setText('rdTitle', req.foodName || 'Food Donation');
      setText('rdId', req.id || '—');
      setText('rdDonationId', req.donationId || '—');
      setText('rdQuantity', req.quantityRequested || '—');
      setText('rdDate', window.MealMitraData.formatDisplayDate(req.requestDate));
      setText('rdDonor', req.donorName || (donation && donation.donorName) || 'Partner Donor');
      setText(
        'rdDonorContact',
        donation && donation.contactNumber
          ? `${donation.contactPerson || donation.donorName} · ${donation.contactNumber}`
          : (req.donorEmail || '—')
      );
      setText('rdLocation', req.pickupLocation || (donation && donation.pickupLocation) || '—');
      setText('rdWindow', req.pickupWindow || (donation && donation.pickupWindow) || 'Flexible');
      setText('rdNotes', req.notes || 'No coordination notes provided.');

      const respBlock = document.getElementById('rdResponseBlock');
      const respNote = document.getElementById('rdResponseNote');
      if (respBlock && respNote) {
        if (req.donorResponseNote) {
          respBlock.hidden = false;
          respNote.textContent = req.donorResponseNote;
        } else {
          respBlock.hidden = true;
          respNote.textContent = '';
        }
      }

      const statusEl = document.getElementById('rdStatus');
      if (statusEl) {
        statusEl.className = `status-pill ${getRequestStatusClass(req.status)}`;
        statusEl.textContent = req.status || 'Pending';
      }

      if (detailCancelBtn) {
        detailCancelBtn.hidden = req.status !== 'Pending';
      }

      openModal(detailModal, trigger);
    };

    if (detailCancelBtn) {
      detailCancelBtn.addEventListener('click', () => {
        if (activeDetailReq) openCancelModal(activeDetailReq, detailCancelBtn);
      });
    }

    if (confirmCancelBtn) {
      confirmCancelBtn.addEventListener('click', () => {
        if (!pendingCancelId) return;
        const result = window.MealMitraData.cancelRequest(pendingCancelId, ngoEmail);
        pendingCancelId = null;
        closeModal(cancelModal);

        if (!result.ok) {
          const msg = result.reason === 'locked'
            ? 'Only Pending requests can be cancelled.'
            : result.reason === 'unauthorized'
              ? 'Unauthorized: you cannot cancel another NGO’s request.'
              : 'Unable to cancel this request.';
          showAlert('error', msg);
          return;
        }

        showAlert('success', `Request ${result.request.id} ("${result.request.foodName}") has been cancelled.`);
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

      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'action-chip-btn btn-delete';
      cancelBtn.textContent = 'Cancel';
      const canCancel = req.status === 'Pending';
      cancelBtn.disabled = !canCancel;
      cancelBtn.title = canCancel
        ? 'Cancel this Pending request'
        : `Cannot cancel a ${req.status} request`;
      if (!canCancel) {
        cancelBtn.setAttribute('aria-label', `Cancel disabled for ${req.id} (${req.status})`);
      }
      cancelBtn.addEventListener('click', () => openCancelModal(req, cancelBtn));

      wrap.appendChild(viewBtn);
      wrap.appendChild(cancelBtn);
      return wrap;
    };

    const renderAll = () => {
      const allMine = window.MealMitraData.getRequestsByNgo(ngoEmail);
      renderReqStats(allMine);

      const q = searchTerm.trim().toLowerCase();
      const visible = allMine
        .filter((req) => {
          const matchStatus = activeFilter === 'All' || req.status === activeFilter;
          const matchQuery = !q
            || String(req.foodName || '').toLowerCase().includes(q)
            || String(req.id || '').toLowerCase().includes(q);
          return matchStatus && matchQuery;
        })
        .sort((a, b) =>
          String(b.requestDate || '').localeCompare(String(a.requestDate || ''))
          || String(b.createdAt || b.id).localeCompare(String(a.createdAt || a.id))
        );

      if (countLabel) {
        countLabel.textContent = `Showing ${visible.length} of ${allMine.length} request${allMine.length === 1 ? '' : 's'}`;
      }

      tableBody.innerHTML = '';
      cardsContainer.innerHTML = '';

      if (!visible.length) {
        if (tableContainer) tableContainer.hidden = true;
        cardsContainer.hidden = true;
        if (emptyState) emptyState.hidden = false;

        const hasFilters = activeFilter !== 'All' || q !== '';
        if (!allMine.length) {
          emptyTitle.textContent = 'No food requests yet';
          emptyText.textContent = 'Browse available surplus food donations to submit your NGO’s first pickup request.';
          if (emptyBrowseBtn) emptyBrowseBtn.hidden = false;
          if (emptyClearBtn) emptyClearBtn.hidden = true;
        } else if (hasFilters) {
          emptyTitle.textContent = 'No matching requests';
          emptyText.textContent = 'Try another food name, request ID, or clear the active status filter.';
          if (emptyBrowseBtn) emptyBrowseBtn.hidden = true;
          if (emptyClearBtn) emptyClearBtn.hidden = false;
        }
        return;
      }

      if (tableContainer) tableContainer.hidden = false;
      cardsContainer.hidden = false;
      if (emptyState) emptyState.hidden = true;

      visible.forEach((req) => {
        /* Desktop Row */
        const tr = document.createElement('tr');

        const idTd = document.createElement('td');
        const idSpan = document.createElement('span');
        idSpan.className = 'food-cell-name';
        idSpan.textContent = req.id;
        idTd.appendChild(idSpan);

        const nameTd = document.createElement('td');
        nameTd.textContent = req.foodName || '—';

        const donorTd = document.createElement('td');
        donorTd.textContent = req.donorName || 'Partner Donor';

        const qtyTd = document.createElement('td');
        qtyTd.textContent = req.quantityRequested || '—';

        const dateTd = document.createElement('td');
        dateTd.textContent = window.MealMitraData.formatDisplayDate(req.requestDate);

        const pickupTd = document.createElement('td');
        const locSpan = document.createElement('span');
        locSpan.className = 'pickup-cell-main';
        locSpan.textContent = req.pickupLocation || '—';
        const winSpan = document.createElement('span');
        winSpan.className = 'food-cell-cat';
        winSpan.textContent = req.pickupWindow || 'Flexible';
        pickupTd.appendChild(locSpan);
        pickupTd.appendChild(winSpan);

        const statusTd = document.createElement('td');
        const pill = document.createElement('span');
        pill.className = `status-pill ${getRequestStatusClass(req.status)}`;
        pill.textContent = req.status || 'Pending';
        statusTd.appendChild(pill);

        const actTd = document.createElement('td');
        actTd.appendChild(buildActions(req));

        tr.appendChild(idTd);
        tr.appendChild(nameTd);
        tr.appendChild(donorTd);
        tr.appendChild(qtyTd);
        tr.appendChild(dateTd);
        tr.appendChild(pickupTd);
        tr.appendChild(statusTd);
        tr.appendChild(actTd);
        tableBody.appendChild(tr);

        /* Mobile Card */
        const card = document.createElement('article');
        card.className = 'donation-mobile-card';

        const hdr = document.createElement('div');
        hdr.className = 'dmc-header';
        const titleWrap = document.createElement('div');
        const h3 = document.createElement('h3');
        h3.className = 'dmc-title';
        h3.textContent = req.foodName || 'Food Donation';
        const subP = document.createElement('p');
        subP.className = 'dmc-category';
        subP.textContent = `${req.id} · ${req.donorName || 'Partner Donor'}`;
        titleWrap.appendChild(h3);
        titleWrap.appendChild(subP);

        const mobPill = document.createElement('span');
        mobPill.className = `status-pill ${getRequestStatusClass(req.status)}`;
        mobPill.textContent = req.status || 'Pending';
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
        addMeta('Qty Requested', req.quantityRequested || '—');
        addMeta('Request Date', window.MealMitraData.formatDisplayDate(req.requestDate));
        addMeta('Location', req.pickupLocation || '—');
        addMeta('Pickup Window', req.pickupWindow || 'Flexible');

        const mobActions = buildActions(req);
        mobActions.className = 'dmc-actions';

        card.appendChild(hdr);
        card.appendChild(dl);
        card.appendChild(mobActions);
        cardsContainer.appendChild(card);
      });
    };

    const resetFilters = () => {
      searchTerm = '';
      activeFilter = 'All';
      if (searchInput) searchInput.value = '';
      filterButtons.forEach((b) => {
        const isAll = b.getAttribute('data-req-filter') === 'All';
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
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.getAttribute('data-req-filter') || 'All';
        filterButtons.forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle('active', isActive);
          b.setAttribute('aria-selected', String(isActive));
        });
        renderAll();
      });
    });
    if (clearBtn) clearBtn.addEventListener('click', resetFilters);
    if (emptyClearBtn) emptyClearBtn.addEventListener('click', resetFilters);

    renderAll();
  }

  /* ------------------------------------------------------------------------
     12. NGO Profile Page Controller (ngo/profile.html)
     ------------------------------------------------------------------------ */
  function initNgoProfilePage(user) {
    const viewMode = document.getElementById('profileViewMode');
    const editForm = document.getElementById('profileEditForm');
    if (!viewMode || !editForm) return;

    const ngoEmail = user.email.trim().toLowerCase();
    const alertBox = document.getElementById('profileAlert');
    const editBtn = document.getElementById('editProfileBtn');
    const cancelBtn = document.getElementById('cancelProfileBtn');
    const modeSubtitle = document.getElementById('profileModeSubtitle');

    const PHONE_REGEX = /^[+]?[\d\s\-()]{7,18}$/;
    const PIN_REGEX = /^[1-9]\d{5}$/;

    const inputs = {
      organizationName: { el: document.getElementById('profOrgName'), err: document.getElementById('profOrgNameError') },
      contactPerson: { el: document.getElementById('profContactPerson'), err: document.getElementById('profContactPersonError') },
      email: { el: document.getElementById('profEmail'), err: null },
      phone: { el: document.getElementById('profPhone'), err: document.getElementById('profPhoneError') },
      address: { el: document.getElementById('profAddress'), err: document.getElementById('profAddressError') },
      city: { el: document.getElementById('profCity'), err: document.getElementById('profCityError') },
      state: { el: document.getElementById('profState'), err: document.getElementById('profStateError') },
      pinCode: { el: document.getElementById('profPinCode'), err: document.getElementById('profPinCodeError') },
      description: { el: document.getElementById('profDescription'), err: document.getElementById('profDescriptionError') },
    };

    const showAlert = (type, message) => {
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

    const formatIsoTimestamp = (iso) => {
      if (!iso) return 'Demo account';
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return 'Demo account';
      return d.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    };

    const setFieldState = (el, errEl, message) => {
      if (errEl) {
        errEl.textContent = message || '';
        errEl.hidden = !message;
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

    const clearAllFieldStates = () => {
      Object.values(inputs).forEach(({ el, err }) => {
        if (el) {
          el.classList.remove('is-invalid', 'is-valid');
          el.removeAttribute('aria-invalid');
        }
        if (err) {
          err.textContent = '';
          err.hidden = true;
        }
      });
    };

    let activeProfile = window.MealMitraData.getNgoProfile(ngoEmail, user);

    const renderProfile = (profile) => {
      activeProfile = profile;
      const setText = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
      };
      const displayVal = (v) => (v && String(v).trim() ? String(v).trim() : 'Not provided yet');

      /* Sync summary card & topbar chip */
      const orgName = profile.organizationName || user.name || 'NGO Partner';
      setText('cardAvatarInitials', getInitials(orgName));
      setText('cardOrgName', orgName);
      setText('cardOrgEmail', profile.email);
      setText('cardMemberSince', formatIsoTimestamp(profile.createdAt));
      setText('cardLastUpdated', profile.updatedAt ? formatIsoTimestamp(profile.updatedAt) : 'Not edited yet');
      setText('ngoProfileName', orgName);
      setText('ngoProfileInitials', getInitials(orgName));

      /* Quick request stats for this NGO */
      const myReqs = window.MealMitraData.getRequestsByNgo(ngoEmail);
      setText('profStatRequests', String(myReqs.length));
      setText('profStatApproved', String(myReqs.filter((r) => r.status === 'Approved').length));
      setText('profStatCompleted', String(myReqs.filter((r) => r.status === 'Completed').length));

      /* Read-only detail grid */
      setText('viewOrgName', displayVal(profile.organizationName));
      setText('viewContactPerson', displayVal(profile.contactPerson));
      setText('viewEmail', profile.email);
      setText('viewPhone', displayVal(profile.phone));
      setText('viewAddress', displayVal(profile.address));
      setText('viewCity', displayVal(profile.city));
      setText('viewState', displayVal(profile.state));
      setText('viewPinCode', displayVal(profile.pinCode));
      setText('viewDescription', displayVal(profile.description));

      /* Populate form inputs */
      inputs.organizationName.el.value = profile.organizationName || '';
      inputs.contactPerson.el.value = profile.contactPerson || '';
      inputs.email.el.value = profile.email;
      inputs.phone.el.value = profile.phone || '';
      inputs.address.el.value = profile.address || '';
      inputs.city.el.value = profile.city || '';
      inputs.state.el.value = profile.state || '';
      inputs.pinCode.el.value = profile.pinCode || '';
      inputs.description.el.value = profile.description || '';
    };

    const setEditing = (isEditing) => {
      viewMode.hidden = isEditing;
      editForm.hidden = !isEditing;
      if (editBtn) editBtn.hidden = isEditing;
      if (modeSubtitle) {
        modeSubtitle.textContent = isEditing
          ? 'Update your permitted details below and click Save Changes.'
          : 'Review your current organization and contact information.';
      }
      if (isEditing) {
        clearAllFieldStates();
        showAlert('', '');
        renderProfile(activeProfile);
        inputs.organizationName.el.focus();
      }
    };

    if (editBtn) {
      editBtn.addEventListener('click', () => setEditing(true));
    }
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        clearAllFieldStates();
        setEditing(false);
        showAlert('', '');
      });
    }

    const validators = {
      organizationName: (v) => (v.length < 2 ? 'Organization name must be at least 2 characters.' : ''),
      contactPerson: (v) => (v.length < 2 ? 'Contact person name must be at least 2 characters.' : ''),
      phone: (v) => {
        if (!v) return 'Please enter a phone number.';
        const digits = v.replace(/\D/g, '');
        if (!PHONE_REGEX.test(v) || digits.length < 7 || digits.length > 15) {
          return 'Enter a valid phone number (7–15 digits).';
        }
        return '';
      },
      address: (v) => (v.length < 5 ? 'Please enter a complete street address.' : ''),
      city: (v) => (v.length < 2 ? 'Please enter a valid city name.' : ''),
      state: (v) => (v.length < 2 ? 'Please enter a valid state name.' : ''),
      pinCode: (v) => {
        if (!v) return 'Please enter a 6-digit PIN code.';
        if (!PIN_REGEX.test(v)) return 'PIN code must be a valid 6-digit number (e.g., 560038).';
        return '';
      },
      description: (v) => (v.length < 10 ? 'Description must be at least 10 characters.' : ''),
    };

    Object.keys(validators).forEach((key) => {
      const cfg = inputs[key];
      if (!cfg || !cfg.el) return;
      cfg.el.addEventListener('input', () => {
        if (cfg.el.classList.contains('is-invalid')) {
          const msg = validators[key](cfg.el.value.trim());
          setFieldState(cfg.el, cfg.err, msg);
        }
      });
    });

    editForm.addEventListener('submit', (event) => {
      event.preventDefault();
      showAlert('', '');

      let allValid = true;
      Object.keys(validators).forEach((key) => {
        const cfg = inputs[key];
        const msg = validators[key](cfg.el.value.trim());
        setFieldState(cfg.el, cfg.err, msg);
        if (msg) allValid = false;
      });

      if (!allValid) {
        showAlert('error', 'Please fix the highlighted fields before saving your profile.');
        const firstInvalid = editForm.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const result = window.MealMitraData.saveNgoProfile(ngoEmail, {
        organizationName: inputs.organizationName.el.value.trim(),
        contactPerson: inputs.contactPerson.el.value.trim(),
        phone: inputs.phone.el.value.trim(),
        address: inputs.address.el.value.trim(),
        city: inputs.city.el.value.trim(),
        state: inputs.state.el.value.trim(),
        pinCode: inputs.pinCode.el.value.trim(),
        description: inputs.description.el.value.trim(),
      });

      if (!result.ok) {
        showAlert('error', 'Could not save profile changes to localStorage. Please try again.');
        return;
      }

      /* Keep current demo session display name in sync (email & role untouched) */
      if (window.MealMitraAuth && typeof window.MealMitraAuth.setCurrentUser === 'function') {
        window.MealMitraAuth.setCurrentUser({
          name: result.profile.organizationName,
          email: ngoEmail,
          role: 'ngo',
          isDemoAccount: Boolean(user.isDemoAccount),
        });
      }

      renderProfile(result.profile);
      setEditing(false);
      showAlert('success', 'Your NGO profile has been updated and saved locally.');
    });

    renderProfile(activeProfile);
  }

  /* ------------------------------------------------------------------------
     Boot NGO Workspace Pages
     ------------------------------------------------------------------------ */
  const currentUser = enforceNgoSession();
  if (!currentUser) return;

  document.addEventListener('DOMContentLoaded', () => {
    renderNgoProfile(currentUser);
    initSidebarAndLogout();
    initNgoNotifications();

    const availBody = document.getElementById('ngoAvailableBody');
    if (availBody) {
      const openDetails = initNgoDetailModal();
      const availableDonations = window.MealMitraData.getAvailableDonations();
      const myRequests = window.MealMitraData.getRequestsByNgo(currentUser.email);
      const stats = window.MealMitraData.computeNgoStats(availableDonations, myRequests);

      renderNgoStats(stats);
      renderRecentRequests(myRequests);
      renderAvailableDonations(availableDonations, openDetails);
    }

    initBrowseFoodPage(currentUser);
    initMyRequestsPage(currentUser);
    initNgoProfilePage(currentUser);
  });
})();
