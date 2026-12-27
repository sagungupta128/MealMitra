/* ==========================================================================
   MealMitra — Reusable Demo Data Module (Vanilla JavaScript)
   --------------------------------------------------------------------------
   IMPORTANT NOTICE:
   All records below are ILLUSTRATIVE DEMONSTRATION DATA only.
   They do not represent real donor contributions, NGOs, or live pickups.
   Data is stored in browser localStorage strictly for frontend preview.
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEYS = {
    DONATIONS: 'mealmitra_donations',
    NOTIFICATIONS: 'mealmitra_donor_notifications',
    REQUESTS: 'mealmitra_requests',
    NGO_NOTIFICATIONS: 'mealmitra_ngo_notifications',
    NGO_PROFILES: 'mealmitra_ngo_profiles',
  };

  const DEFAULT_DEMO_DONOR = {
    name: 'Green Leaf Kitchen',
    email: 'donor@mealmitra.example',
    contactPerson: 'Rohan Mehta',
    contactNumber: '+91 98765 00100',
  };

  /* Helper to generate clean YYYY-MM-DD dates relative to today */
  function offsetDate(daysFromToday) {
    const d = new Date();
    d.setDate(d.getDate() + daysFromToday);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /* ------------------------------------------------------------------------
     Seeded Demo Donation Records (8 realistic entries across all 4 statuses)
       - Available : 3
       - Requested : 2
       - Collected : 2
       - Expired   : 1
     ------------------------------------------------------------------------ */
  const DEMO_DONATIONS = [
    {
      id: 'MM-DON-101',
      foodName: 'Spiced Biryani Meal Boxes',
      category: 'Cooked Meals',
      description: 'Freshly prepared event batch packed in sealed biodegradable trays garnished with fresh mint.',
      storageInstructions: 'Keep warm above 60°C or serve within 3 hours of pickup.',
      quantityValue: 25,
      quantityUnit: 'Boxes',
      quantity: '25 meal boxes',
      estimatedMeals: 25,
      estimatedKg: 12.5,
      pickupLocation: 'Indiranagar, Bengaluru',
      postedDate: offsetDate(0),
      preparationDate: offsetDate(0),
      expiryDate: offsetDate(0),
      pickupDate: offsetDate(0),
      pickupStartTime: '18:30',
      pickupEndTime: '20:30',
      pickupWindow: '6:30 PM – 8:30 PM',
      contactPerson: DEFAULT_DEMO_DONOR.contactPerson,
      contactNumber: DEFAULT_DEMO_DONOR.contactNumber,
      donorName: DEFAULT_DEMO_DONOR.name,
      donorEmail: DEFAULT_DEMO_DONOR.email,
      status: 'Available',
      requestedBy: null,
      notes: 'Freshly prepared event batch packed in sealed biodegradable trays. Keep warm until distribution.',
      isDemoData: true,
    },
    {
      id: 'MM-DON-102',
      foodName: 'Fresh Artisan Croissants',
      category: 'Bakery',
      description: 'Day-fresh golden croissants baked this morning. Contains wheat/gluten and dairy.',
      storageInstructions: 'Store in a cool, dry place inside closed kraft bakery boxes.',
      quantityValue: 18,
      quantityUnit: 'Packets',
      quantity: '18 assorted packs',
      estimatedMeals: 36,
      estimatedKg: 7.2,
      pickupLocation: 'Koramangala 4th Block, Bengaluru',
      postedDate: offsetDate(0),
      preparationDate: offsetDate(0),
      expiryDate: offsetDate(1),
      pickupDate: offsetDate(0),
      pickupStartTime: '19:00',
      pickupEndTime: '21:00',
      pickupWindow: '7:00 PM – 9:00 PM',
      contactPerson: DEFAULT_DEMO_DONOR.contactPerson,
      contactNumber: DEFAULT_DEMO_DONOR.contactNumber,
      donorName: DEFAULT_DEMO_DONOR.name,
      donorEmail: DEFAULT_DEMO_DONOR.email,
      status: 'Available',
      requestedBy: null,
      notes: 'Baked this morning. Contains wheat/gluten and dairy. Packed in clean kraft bakery boxes.',
      isDemoData: true,
    },
    {
      id: 'MM-DON-103',
      foodName: 'Seasonal Vegetable Crates',
      category: 'Vegetables',
      description: 'Unsold grade-A farm produce including tomatoes, spinach bunches, carrots, and bell peppers.',
      storageInstructions: 'Keep shaded and cool; rinse thoroughly before cooking.',
      quantityValue: 32,
      quantityUnit: 'Kg',
      quantity: '32 kg assorted',
      estimatedMeals: 64,
      estimatedKg: 32.0,
      pickupLocation: 'Jayanagar East, Bengaluru',
      postedDate: offsetDate(-1),
      preparationDate: offsetDate(-1),
      expiryDate: offsetDate(2),
      pickupDate: offsetDate(0),
      pickupStartTime: '16:00',
      pickupEndTime: '19:00',
      pickupWindow: '4:00 PM – 7:00 PM',
      contactPerson: DEFAULT_DEMO_DONOR.contactPerson,
      contactNumber: DEFAULT_DEMO_DONOR.contactNumber,
      donorName: DEFAULT_DEMO_DONOR.name,
      donorEmail: DEFAULT_DEMO_DONOR.email,
      status: 'Available',
      requestedBy: null,
      notes: 'Unsold farm produce (tomatoes, spinach, carrots, peppers). Suitable for community kitchens.',
      isDemoData: true,
    },
    {
      id: 'MM-DON-104',
      foodName: 'Cafe Catering Wraps & Sandwiches',
      category: 'Packaged Food',
      description: 'Unused corporate catering batch, individually wrapped in parchment sleeves.',
      storageInstructions: 'Keep chilled below 5°C until distribution.',
      quantityValue: 40,
      quantityUnit: 'Packets',
      quantity: '40 wrapped sets',
      estimatedMeals: 40,
      estimatedKg: 11.0,
      pickupLocation: 'MG Road, Bengaluru',
      postedDate: offsetDate(-1),
      preparationDate: offsetDate(-1),
      expiryDate: offsetDate(0),
      pickupDate: offsetDate(0),
      pickupStartTime: '17:00',
      pickupEndTime: '18:30',
      pickupWindow: '5:00 PM – 6:30 PM',
      contactPerson: DEFAULT_DEMO_DONOR.contactPerson,
      contactNumber: DEFAULT_DEMO_DONOR.contactNumber,
      donorName: DEFAULT_DEMO_DONOR.name,
      donorEmail: DEFAULT_DEMO_DONOR.email,
      status: 'Requested',
      requestedBy: 'Asha Community Kitchen (Demo NGO)',
      notes: 'Unused corporate catering batch. Chilled and individually wrapped in parchment sleeves.',
      isDemoData: true,
    },
    {
      id: 'MM-DON-105',
      foodName: 'Vegetable Pulao & Dal Trays',
      category: 'Cooked Meals',
      description: 'Vegetarian lunch surplus packed in covered stainless-steel catering trays.',
      storageInstructions: 'Keep covered and hot; reheat thoroughly if serving later.',
      quantityValue: 30,
      quantityUnit: 'Meals',
      quantity: '30 meal portions',
      estimatedMeals: 30,
      estimatedKg: 15.0,
      pickupLocation: 'HSR Layout, Bengaluru',
      postedDate: offsetDate(-1),
      preparationDate: offsetDate(-1),
      expiryDate: offsetDate(0),
      pickupDate: offsetDate(0),
      pickupStartTime: '18:00',
      pickupEndTime: '19:30',
      pickupWindow: '6:00 PM – 7:30 PM',
      contactPerson: DEFAULT_DEMO_DONOR.contactPerson,
      contactNumber: DEFAULT_DEMO_DONOR.contactNumber,
      donorName: DEFAULT_DEMO_DONOR.name,
      donorEmail: DEFAULT_DEMO_DONOR.email,
      status: 'Requested',
      requestedBy: 'HopePlate Foundation (Demo NGO)',
      notes: 'Vegetarian lunch surplus stored in covered stainless-steel catering trays.',
      isDemoData: true,
    },
    {
      id: 'MM-DON-106',
      foodName: 'Whole-Wheat Sandwich Loaves',
      category: 'Bakery',
      description: 'Sealed bakery loaves picked up and distributed across local evening meal programs.',
      storageInstructions: 'Store sealed in dry crates away from sunlight.',
      quantityValue: 22,
      quantityUnit: 'Packets',
      quantity: '22 loaves',
      estimatedMeals: 66,
      estimatedKg: 13.2,
      pickupLocation: 'Indiranagar, Bengaluru',
      postedDate: offsetDate(-3),
      preparationDate: offsetDate(-3),
      expiryDate: offsetDate(-1),
      pickupDate: offsetDate(-3),
      pickupStartTime: '17:30',
      pickupEndTime: '19:00',
      pickupWindow: '5:30 PM – 7:00 PM',
      contactPerson: DEFAULT_DEMO_DONOR.contactPerson,
      contactNumber: DEFAULT_DEMO_DONOR.contactNumber,
      donorName: DEFAULT_DEMO_DONOR.name,
      donorEmail: DEFAULT_DEMO_DONOR.email,
      status: 'Collected',
      requestedBy: 'Asha Community Kitchen (Demo NGO)',
      notes: 'Picked up on schedule and shared across local evening meal programs.',
      isDemoData: true,
    },
    {
      id: 'MM-DON-107',
      foodName: 'Fresh Fruit Salad Bowls',
      category: 'Fruits',
      description: 'Refrigerated cut fruit packs including apple, papaya, and melon.',
      storageInstructions: 'Keep refrigerated below 4°C at all times.',
      quantityValue: 28,
      quantityUnit: 'Boxes',
      quantity: '28 bowls',
      estimatedMeals: 28,
      estimatedKg: 8.4,
      pickupLocation: 'Whitefield, Bengaluru',
      postedDate: offsetDate(-4),
      preparationDate: offsetDate(-4),
      expiryDate: offsetDate(-3),
      pickupDate: offsetDate(-4),
      pickupStartTime: '14:00',
      pickupEndTime: '16:00',
      pickupWindow: '2:00 PM – 4:00 PM',
      contactPerson: DEFAULT_DEMO_DONOR.contactPerson,
      contactNumber: DEFAULT_DEMO_DONOR.contactNumber,
      donorName: DEFAULT_DEMO_DONOR.name,
      donorEmail: DEFAULT_DEMO_DONOR.email,
      status: 'Collected',
      requestedBy: 'Seva Meal Trust (Demo NGO)',
      notes: 'Refrigerated cut fruit packs collected safely within the pickup window.',
      isDemoData: true,
    },
    {
      id: 'MM-DON-108',
      foodName: 'Event Buffet Pastries',
      category: 'Bakery',
      description: 'Assorted pastry boxes unclaimed before the expiry window passed.',
      storageInstructions: 'Do not consume past expiry date — marked expired per safety policy.',
      quantityValue: 12,
      quantityUnit: 'Boxes',
      quantity: '12 boxes',
      estimatedMeals: 24,
      estimatedKg: 4.8,
      pickupLocation: 'Ulsoor, Bengaluru',
      postedDate: offsetDate(-5),
      preparationDate: offsetDate(-5),
      expiryDate: offsetDate(-4),
      pickupDate: offsetDate(-5),
      pickupStartTime: '20:00',
      pickupEndTime: '21:30',
      pickupWindow: '8:00 PM – 9:30 PM',
      contactPerson: DEFAULT_DEMO_DONOR.contactPerson,
      contactNumber: DEFAULT_DEMO_DONOR.contactNumber,
      donorName: DEFAULT_DEMO_DONOR.name,
      donorEmail: DEFAULT_DEMO_DONOR.email,
      status: 'Expired',
      requestedBy: null,
      notes: 'Unclaimed before expiry window passed. Marked expired per food safety policy.',
      isDemoData: true,
    },
  ];

  const DEMO_NOTIFICATIONS = [
    {
      id: 'notif-1',
      title: 'Pickup request received',
      message: 'Asha Community Kitchen (Demo NGO) requested Cafe Catering Wraps & Sandwiches.',
      time: '18 mins ago',
      unread: true,
    },
    {
      id: 'notif-2',
      title: 'Second NGO request pending',
      message: 'HopePlate Foundation (Demo NGO) requested Vegetable Pulao & Dal Trays.',
      time: '1 hour ago',
      unread: true,
    },
    {
      id: 'notif-3',
      title: 'Donation collected',
      message: 'Whole-Wheat Sandwich Loaves was marked Collected. Thank you for sharing!',
      time: '3 days ago',
      unread: false,
    },
  ];

  /* ------------------------------------------------------------------------
     Seeded Demo NGO Request Records (illustrative demo data)
       - 3 requests owned by built-in NGO demo (ngo@mealmitra.example)
       - 1 request owned by another demo NGO (hopeplate@mealmitra.example)
         to verify strict per-NGO email filtering.
     ------------------------------------------------------------------------ */
  const DEMO_REQUESTS = [
    {
      id: 'MM-REQ-201',
      donationId: 'MM-DON-104',
      foodName: 'Cafe Catering Wraps & Sandwiches',
      quantityRequested: '40 Packets',
      requestDate: offsetDate(-1),
      pickupLocation: 'MG Road, Bengaluru',
      pickupWindow: '5:00 PM – 6:30 PM',
      donorName: 'Green Leaf Kitchen',
      donorEmail: 'donor@mealmitra.example',
      ngoName: 'Asha Community Kitchen',
      ngoEmail: 'ngo@mealmitra.example',
      status: 'Pending',
      notes: 'Evening shelter distribution batch.',
      isDemoData: true,
    },
    {
      id: 'MM-REQ-202',
      donationId: 'MM-DON-102',
      foodName: 'Fresh Artisan Croissants',
      quantityRequested: '12 Packets',
      requestDate: offsetDate(0),
      pickupLocation: 'Koramangala 4th Block, Bengaluru',
      pickupWindow: '7:00 PM – 9:00 PM',
      donorName: 'Green Leaf Kitchen',
      donorEmail: 'donor@mealmitra.example',
      ngoName: 'Asha Community Kitchen',
      ngoEmail: 'ngo@mealmitra.example',
      status: 'Approved',
      notes: 'Approved for morning breakfast program pickup.',
      isDemoData: true,
    },
    {
      id: 'MM-REQ-203',
      donationId: 'MM-DON-106',
      foodName: 'Whole-Wheat Sandwich Loaves',
      quantityRequested: '22 Packets',
      requestDate: offsetDate(-3),
      pickupLocation: 'Indiranagar, Bengaluru',
      pickupWindow: '5:30 PM – 7:00 PM',
      donorName: 'Green Leaf Kitchen',
      donorEmail: 'donor@mealmitra.example',
      ngoName: 'Asha Community Kitchen',
      ngoEmail: 'ngo@mealmitra.example',
      status: 'Completed',
      notes: 'Collected on time and shared with local families.',
      isDemoData: true,
    },
    {
      id: 'MM-REQ-204',
      donationId: 'MM-DON-105',
      foodName: 'Vegetable Pulao & Dal Trays',
      quantityRequested: '30 Meals',
      requestDate: offsetDate(-1),
      pickupLocation: 'HSR Layout, Bengaluru',
      pickupWindow: '6:00 PM – 7:30 PM',
      donorName: 'Green Leaf Kitchen',
      donorEmail: 'donor@mealmitra.example',
      ngoName: 'HopePlate Foundation',
      ngoEmail: 'hopeplate@mealmitra.example',
      status: 'Pending',
      notes: 'Demo request belonging to another NGO account.',
      isDemoData: true,
    },
  ];

  const DEMO_NGO_NOTIFICATIONS = [
    {
      id: 'ngo-notif-1',
      title: 'Request approved for pickup',
      message: 'Green Leaf Kitchen approved your request for Fresh Artisan Croissants (12 Packets).',
      time: '12 mins ago',
      unread: true,
    },
    {
      id: 'ngo-notif-2',
      title: 'New surplus food nearby',
      message: 'Spiced Biryani Meal Boxes (25 meal boxes) is Available in Indiranagar.',
      time: '45 mins ago',
      unread: true,
    },
    {
      id: 'ngo-notif-3',
      title: 'Collection completed',
      message: 'Whole-Wheat Sandwich Loaves pickup has been recorded as Completed.',
      time: '3 days ago',
      unread: false,
    },
  ];

  /* ------------------------------------------------------------------------
     Storage Helpers
     ------------------------------------------------------------------------ */
  function readJSON(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed !== null ? parsed : fallback;
    } catch (error) {
      console.warn('MealMitra data read error:', error);
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.warn('MealMitra data write error:', error);
      return false;
    }
  }

  /* Safely backfill donor ownership & metadata on older Phase 5 demo seeds */
  function migrateLegacyDemoRecords(list) {
    let changed = false;
    const seedById = {};
    DEMO_DONATIONS.forEach((s) => { seedById[s.id] = s; });

    const migrated = list.map((item) => {
      if (!item || !item.isDemoData) return item;
      const seed = seedById[item.id];
      if (!seed) return item;

      let needsUpdate = false;
      const next = Object.assign({}, item);
      const backfillKeys = [
        'donorEmail', 'donorName', 'description', 'storageInstructions',
        'preparationDate', 'pickupDate', 'pickupStartTime', 'pickupEndTime',
        'quantityValue', 'quantityUnit', 'contactPerson', 'contactNumber',
      ];
      backfillKeys.forEach((key) => {
        if (next[key] === undefined || next[key] === null || next[key] === '') {
          next[key] = seed[key];
          needsUpdate = true;
        }
      });
      if (needsUpdate) {
        changed = true;
        return next;
      }
      return item;
    });

    if (changed) {
      writeJSON(STORAGE_KEYS.DONATIONS, migrated);
    }
    return migrated;
  }

  function ensureDemoData() {
    const existing = readJSON(STORAGE_KEYS.DONATIONS, null);
    if (!Array.isArray(existing)) {
      writeJSON(STORAGE_KEYS.DONATIONS, DEMO_DONATIONS);
    } else {
      migrateLegacyDemoRecords(existing);
    }
    const existingNotifs = readJSON(STORAGE_KEYS.NOTIFICATIONS, null);
    if (!Array.isArray(existingNotifs)) {
      writeJSON(STORAGE_KEYS.NOTIFICATIONS, DEMO_NOTIFICATIONS);
    }
    const existingReqs = readJSON(STORAGE_KEYS.REQUESTS, null);
    if (!Array.isArray(existingReqs)) {
      writeJSON(STORAGE_KEYS.REQUESTS, DEMO_REQUESTS);
    }
    const existingNgoNotifs = readJSON(STORAGE_KEYS.NGO_NOTIFICATIONS, null);
    if (!Array.isArray(existingNgoNotifs)) {
      writeJSON(STORAGE_KEYS.NGO_NOTIFICATIONS, DEMO_NGO_NOTIFICATIONS);
    }
  }

  function getDonations() {
    ensureDemoData();
    const list = readJSON(STORAGE_KEYS.DONATIONS, []);
    return Array.isArray(list) ? list : [];
  }

  function getDonationsByDonor(donorEmail) {
    if (!donorEmail || typeof donorEmail !== 'string') return [];
    const normalized = donorEmail.trim().toLowerCase();
    return getDonations().filter(
      (item) => typeof item.donorEmail === 'string' && item.donorEmail.trim().toLowerCase() === normalized
    );
  }

  function saveDonations(list) {
    return writeJSON(STORAGE_KEYS.DONATIONS, Array.isArray(list) ? list : []);
  }

  /* Generate a unique donation ID without colliding with existing records */
  function generateDonationId(existingList) {
    const list = Array.isArray(existingList) ? existingList : getDonations();
    let maxNum = 100;
    list.forEach((item) => {
      const match = String((item && item.id) || '').match(/^MM-DON-(\d+)$/);
      if (match) {
        const n = Number(match[1]);
        if (n > maxNum) maxNum = n;
      }
    });
    return `MM-DON-${maxNum + 1}`;
  }

  /* Safely prepend a new donation record without overwriting existing records */
  function addDonation(record) {
    const current = getDonations();
    const id = record.id || generateDonationId(current);
    const savedRecord = Object.assign({}, record, { id });
    const updated = [savedRecord, ...current];
    const ok = saveDonations(updated);
    return ok ? savedRecord : null;
  }

  /* Safely update an existing Available donation while preserving ID & ownership */
  function updateDonation(id, updatedData, ownerEmail) {
    const list = getDonations();
    const index = list.findIndex((item) => item && item.id === id);
    if (index === -1) {
      return { ok: false, reason: 'not_found' };
    }

    const existing = list[index];
    if (ownerEmail) {
      const expected = String(existing.donorEmail || '').trim().toLowerCase();
      if (expected !== ownerEmail.trim().toLowerCase()) {
        return { ok: false, reason: 'unauthorized' };
      }
    }

    if (existing.status !== 'Available') {
      return { ok: false, reason: 'locked' };
    }

    /* Whitelist immutable fields so ID, ownership, and status cannot be tampered with */
    const nextRecord = Object.assign({}, existing, updatedData, {
      id: existing.id,
      donorEmail: existing.donorEmail,
      donorName: existing.donorName,
      postedDate: existing.postedDate,
      status: existing.status,
      requestedBy: existing.requestedBy,
      isDemoData: existing.isDemoData,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString(),
    });

    list[index] = nextRecord;
    const saved = saveDonations(list);
    if (!saved) {
      return { ok: false, reason: 'storage_error' };
    }
    return { ok: true, record: nextRecord };
  }

  /* Safely delete a single donation owned by the specified donor */
  function deleteDonation(id, ownerEmail) {
    const list = getDonations();
    const index = list.findIndex((item) => item && item.id === id);
    if (index === -1) {
      return { ok: false, reason: 'not_found' };
    }

    const target = list[index];
    if (ownerEmail) {
      const expected = String(target.donorEmail || '').trim().toLowerCase();
      if (expected !== ownerEmail.trim().toLowerCase()) {
        return { ok: false, reason: 'unauthorized' };
      }
    }

    const updated = list.filter((item) => item && item.id !== id);
    const saved = saveDonations(updated);
    if (!saved) {
      return { ok: false, reason: 'storage_error' };
    }
    return { ok: true, removed: target };
  }

  /* Convert 24h HH:MM time string to readable 12h format (e.g. "17:30" -> "5:30 PM") */
  function formatTime12h(timeStr) {
    if (!timeStr || typeof timeStr !== 'string') return '';
    const parts = timeStr.split(':');
    if (parts.length < 2) return timeStr;
    const hour24 = Number(parts[0]);
    const minutes = parts[1];
    if (Number.isNaN(hour24)) return timeStr;
    const period = hour24 >= 12 ? 'PM' : 'AM';
    const hour12 = hour24 % 12 || 12;
    return `${hour12}:${minutes} ${period}`;
  }

  function getDonationById(id) {
    return getDonations().find((item) => item.id === id) || null;
  }

  function getDemoNotifications() {
    ensureDemoData();
    const list = readJSON(STORAGE_KEYS.NOTIFICATIONS, []);
    return Array.isArray(list) ? list : [];
  }

  /* ------------------------------------------------------------------------
     NGO Read Helpers & Request Ownership Filtering (Phase 8)
     ------------------------------------------------------------------------ */
  function getAvailableDonations() {
    return getDonations().filter((item) => item && item.status === 'Available');
  }

  function getRequests() {
    ensureDemoData();
    const list = readJSON(STORAGE_KEYS.REQUESTS, []);
    return Array.isArray(list) ? list : [];
  }

  function saveRequests(list) {
    return writeJSON(STORAGE_KEYS.REQUESTS, Array.isArray(list) ? list : []);
  }

  function getRequestsByNgo(ngoEmail) {
    if (!ngoEmail || typeof ngoEmail !== 'string') return [];
    const normalized = ngoEmail.trim().toLowerCase();
    return getRequests().filter(
      (req) => typeof req.ngoEmail === 'string' && req.ngoEmail.trim().toLowerCase() === normalized
    );
  }

  function getRequestsByDonation(donationId) {
    if (!donationId) return [];
    return getRequests().filter((req) => req && req.donationId === donationId);
  }

  /* Strict per-donor request listing (Phase 12) */
  function getRequestsByDonor(donorEmail) {
    if (!donorEmail || typeof donorEmail !== 'string') return [];
    const normalized = donorEmail.trim().toLowerCase();
    return getRequests().filter(
      (req) => typeof req.donorEmail === 'string' && req.donorEmail.trim().toLowerCase() === normalized
    );
  }

  function computeDonorRequestStats(requests) {
    const list = Array.isArray(requests) ? requests : [];
    return {
      total: list.length,
      pending: list.filter((r) => r.status === 'Pending').length,
      approved: list.filter((r) => r.status === 'Approved').length,
      rejected: list.filter((r) => r.status === 'Rejected').length,
      completed: list.filter((r) => r.status === 'Completed').length,
      cancelled: list.filter((r) => r.status === 'Cancelled').length,
    };
  }

  /* Ownership-verified status transitions for Donor Request Management */
  const VALID_DONOR_TRANSITIONS = {
    Pending: ['Approved', 'Rejected'],
    Approved: ['Completed'],
  };

  function updateRequestStatus(requestId, newStatus, donorEmail, donorNote) {
    if (!requestId || !newStatus || !donorEmail) {
      return { ok: false, reason: 'invalid' };
    }

    const reqList = getRequests();
    const index = reqList.findIndex((r) => r && r.id === requestId);
    if (index === -1) {
      return { ok: false, reason: 'not_found' };
    }

    const existing = reqList[index];
    const expectedDonor = String(existing.donorEmail || '').trim().toLowerCase();
    if (expectedDonor !== donorEmail.trim().toLowerCase()) {
      return { ok: false, reason: 'unauthorized' };
    }

    const allowedNext = VALID_DONOR_TRANSITIONS[existing.status] || [];
    if (!allowedNext.includes(newStatus)) {
      return { ok: false, reason: 'invalid_transition' };
    }

    const nowIso = new Date().toISOString();
    const stampField = newStatus === 'Approved'
      ? 'approvedAt'
      : newStatus === 'Rejected'
        ? 'rejectedAt'
        : 'completedAt';

    const updatedRequest = Object.assign({}, existing, {
      id: existing.id,
      donationId: existing.donationId,
      donorEmail: existing.donorEmail,
      donorName: existing.donorName,
      ngoEmail: existing.ngoEmail,
      ngoName: existing.ngoName,
      quantityRequested: existing.quantityRequested,
      requestDate: existing.requestDate,
      status: newStatus,
      donorResponseNote: donorNote ? String(donorNote).trim() : (existing.donorResponseNote || ''),
      updatedAt: nowIso,
    });
    updatedRequest[stampField] = nowIso;

    reqList[index] = updatedRequest;
    if (!saveRequests(reqList)) {
      return { ok: false, reason: 'storage_error' };
    }

    /* Safely keep the owning donor's linked donation status in sync */
    let donationSynced = false;
    const donations = getDonations();
    const dIndex = donations.findIndex((d) => d && d.id === existing.donationId);
    if (dIndex !== -1) {
      const don = donations[dIndex];
      const donOwner = String(don.donorEmail || '').trim().toLowerCase();
      if (donOwner === expectedDonor) {
        if (newStatus === 'Approved' && don.status === 'Available') {
          donations[dIndex] = Object.assign({}, don, {
            status: 'Requested',
            requestedBy: existing.ngoName || 'NGO Partner',
          });
          donationSynced = saveDonations(donations);
        } else if (newStatus === 'Completed' && (don.status === 'Available' || don.status === 'Requested')) {
          donations[dIndex] = Object.assign({}, don, {
            status: 'Collected',
            requestedBy: existing.ngoName || don.requestedBy || 'NGO Partner',
          });
          donationSynced = saveDonations(donations);
        } else if (newStatus === 'Rejected' && don.status === 'Requested') {
          const otherActive = reqList.some(
            (r) =>
              r &&
              r.id !== existing.id &&
              r.donationId === existing.donationId &&
              (r.status === 'Pending' || r.status === 'Approved')
          );
          if (!otherActive) {
            donations[dIndex] = Object.assign({}, don, {
              status: 'Available',
              requestedBy: null,
            });
            donationSynced = saveDonations(donations);
          }
        }
      }
    }

    return { ok: true, request: updatedRequest, donationSynced };
  }

  function hasActiveRequest(ngoEmail, donationId) {
    if (!ngoEmail || !donationId) return false;
    const normalized = ngoEmail.trim().toLowerCase();
    return getRequests().some(
      (req) =>
        req &&
        req.donationId === donationId &&
        typeof req.ngoEmail === 'string' &&
        req.ngoEmail.trim().toLowerCase() === normalized &&
        (req.status === 'Pending' || req.status === 'Approved')
    );
  }

  function generateRequestId(existingList) {
    const list = Array.isArray(existingList) ? existingList : getRequests();
    let maxNum = 200;
    list.forEach((item) => {
      const match = String((item && item.id) || '').match(/^MM-REQ-(\d+)$/);
      if (match) {
        const n = Number(match[1]);
        if (n > maxNum) maxNum = n;
      }
    });
    return `MM-REQ-${maxNum + 1}`;
  }

  function isDateExpired(isoDate) {
    if (!isoDate) return false;
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return String(isoDate) < `${y}-${m}-${d}`;
  }

  /* Safely create a new NGO request WITHOUT modifying the donor's donation record */
  function addRequest(requestData) {
    if (!requestData || !requestData.donationId || !requestData.ngoEmail) {
      return { ok: false, reason: 'invalid' };
    }

    const donation = getDonationById(requestData.donationId);
    if (!donation) {
      return { ok: false, reason: 'not_found' };
    }
    if (donation.status !== 'Available') {
      return { ok: false, reason: 'unavailable' };
    }
    if (isDateExpired(donation.expiryDate)) {
      return { ok: false, reason: 'expired' };
    }

    const qtyNum = Number(requestData.quantityRequestedValue);
    if (Number.isNaN(qtyNum) || qtyNum <= 0) {
      return { ok: false, reason: 'invalid_qty' };
    }

    const maxQty = Number(donation.quantityValue);
    if (!Number.isNaN(maxQty) && maxQty > 0 && qtyNum > maxQty) {
      return { ok: false, reason: 'exceeds_qty', maxQty };
    }

    if (hasActiveRequest(requestData.ngoEmail, requestData.donationId)) {
      return { ok: false, reason: 'duplicate' };
    }

    const list = getRequests();
    const unit = donation.quantityUnit || requestData.quantityRequestedUnit || 'Units';
    const newReq = {
      id: generateRequestId(list),
      donationId: donation.id,
      foodName: donation.foodName,
      category: donation.category || '',
      quantityRequestedValue: qtyNum,
      quantityRequestedUnit: unit,
      quantityRequested: `${qtyNum} ${unit}`,
      requestDate: offsetDate(0),
      pickupLocation: donation.pickupLocation || '',
      pickupDate: donation.pickupDate || donation.postedDate || offsetDate(0),
      pickupWindow: donation.pickupWindow || 'Flexible',
      donorName: donation.donorName || 'Partner Donor',
      donorEmail: donation.donorEmail || '',
      ngoName: requestData.ngoName || 'NGO Partner',
      ngoEmail: requestData.ngoEmail.trim().toLowerCase(),
      status: 'Pending',
      notes: String(requestData.notes || '').trim(),
      isDemoData: false,
      createdAt: new Date().toISOString(),
    };

    const ok = saveRequests([newReq, ...list]);
    if (!ok) {
      return { ok: false, reason: 'storage_error' };
    }
    return { ok: true, request: newReq };
  }

  /* Safely cancel ONLY the owning NGO's Pending request (no donor mutation) */
  function cancelRequest(requestId, ngoEmail) {
    if (!requestId || !ngoEmail) {
      return { ok: false, reason: 'invalid' };
    }
    const list = getRequests();
    const index = list.findIndex((req) => req && req.id === requestId);
    if (index === -1) {
      return { ok: false, reason: 'not_found' };
    }

    const existing = list[index];
    const expectedOwner = String(existing.ngoEmail || '').trim().toLowerCase();
    if (expectedOwner !== ngoEmail.trim().toLowerCase()) {
      return { ok: false, reason: 'unauthorized' };
    }

    if (existing.status !== 'Pending') {
      return { ok: false, reason: 'locked' };
    }

    const updatedRecord = Object.assign({}, existing, {
      id: existing.id,
      donationId: existing.donationId,
      ngoEmail: existing.ngoEmail,
      ngoName: existing.ngoName,
      donorEmail: existing.donorEmail,
      donorName: existing.donorName,
      status: 'Cancelled',
      cancelledAt: new Date().toISOString(),
    });

    list[index] = updatedRecord;
    const saved = saveRequests(list);
    if (!saved) {
      return { ok: false, reason: 'storage_error' };
    }
    return { ok: true, request: updatedRecord };
  }

  function getNgoDemoNotifications() {
    ensureDemoData();
    const list = readJSON(STORAGE_KEYS.NGO_NOTIFICATIONS, []);
    return Array.isArray(list) ? list : [];
  }

  function computeNgoStats(availableDonations, ngoRequests) {
    const availList = Array.isArray(availableDonations) ? availableDonations : [];
    const reqList = Array.isArray(ngoRequests) ? ngoRequests : [];
    return {
      availableFood: availList.length,
      totalRequests: reqList.length,
      approvedRequests: reqList.filter((r) => r.status === 'Approved').length,
      completedCollections: reqList.filter((r) => r.status === 'Completed').length,
      pendingRequests: reqList.filter((r) => r.status === 'Pending').length,
    };
  }

  /* ------------------------------------------------------------------------
     NGO Profile Storage Helpers (Phase 11 — keyed strictly by ngoEmail)
     ------------------------------------------------------------------------ */
  const DEFAULT_DEMO_NGO_PROFILE = {
    email: 'ngo@mealmitra.example',
    organizationName: 'Asha Community Kitchen',
    contactPerson: 'Meera Nair',
    phone: '+91 98450 11223',
    address: '44 Harmony Road, Indiranagar',
    city: 'Bengaluru',
    state: 'Karnataka',
    pinCode: '560038',
    description: 'Community-led kitchen sharing freshly rescued meals, produce, and bakery items with local shelters and families.',
    createdAt: '2026-10-15T09:30:00.000Z',
    isDemoData: true,
  };

  function readNgoProfilesMap() {
    const map = readJSON(STORAGE_KEYS.NGO_PROFILES, null);
    if (map && typeof map === 'object' && !Array.isArray(map)) {
      return map;
    }
    const seeded = {};
    seeded[DEFAULT_DEMO_NGO_PROFILE.email] = Object.assign({}, DEFAULT_DEMO_NGO_PROFILE);
    writeJSON(STORAGE_KEYS.NGO_PROFILES, seeded);
    return seeded;
  }

  function findAccountCreatedAt(email) {
    const normalized = String(email || '').trim().toLowerCase();
    const users = readJSON('mealmitra_demo_users', []);
    if (Array.isArray(users)) {
      const match = users.find(
        (u) => u && typeof u.email === 'string' && u.email.trim().toLowerCase() === normalized
      );
      if (match && match.createdAt) return match.createdAt;
    }
    return null;
  }

  function getNgoProfile(ngoEmail, fallbackUser) {
    if (!ngoEmail || typeof ngoEmail !== 'string') return null;
    const normalized = ngoEmail.trim().toLowerCase();
    const map = readNgoProfilesMap();
    if (map[normalized]) {
      return Object.assign({}, map[normalized], { email: normalized });
    }
    return {
      email: normalized,
      organizationName: (fallbackUser && fallbackUser.name) || 'NGO Partner',
      contactPerson: '',
      phone: '',
      address: '',
      city: '',
      state: '',
      pinCode: '',
      description: '',
      createdAt: findAccountCreatedAt(normalized) || (fallbackUser && fallbackUser.loggedInAt) || null,
      updatedAt: null,
      isDemoData: false,
    };
  }

  function saveNgoProfile(ngoEmail, profileData) {
    if (!ngoEmail || typeof ngoEmail !== 'string' || !profileData) {
      return { ok: false, reason: 'invalid' };
    }
    const normalized = ngoEmail.trim().toLowerCase();
    const map = readNgoProfilesMap();
    const existing = map[normalized] || {};

    /* Preserve immutable email ownership & creation date */
    const nextProfile = {
      email: normalized,
      organizationName: String(profileData.organizationName || '').trim(),
      contactPerson: String(profileData.contactPerson || '').trim(),
      phone: String(profileData.phone || '').trim(),
      address: String(profileData.address || '').trim(),
      city: String(profileData.city || '').trim(),
      state: String(profileData.state || '').trim(),
      pinCode: String(profileData.pinCode || '').trim(),
      description: String(profileData.description || '').trim(),
      createdAt: existing.createdAt || profileData.createdAt || findAccountCreatedAt(normalized) || null,
      updatedAt: new Date().toISOString(),
      isDemoData: Boolean(existing.isDemoData),
    };

    map[normalized] = nextProfile;
    const saved = writeJSON(STORAGE_KEYS.NGO_PROFILES, map);
    if (!saved) {
      return { ok: false, reason: 'storage_error' };
    }
    return { ok: true, profile: nextProfile };
  }

  /* ------------------------------------------------------------------------
     Derived Donor Statistics (always consistent with donation records)
     ------------------------------------------------------------------------ */
  function computeDonorStats(donations) {
    const list = Array.isArray(donations) ? donations : [];
    const collectedItems = list.filter((item) => item.status === 'Collected');
    const ngos = new Set(
      list
        .filter((item) => item.status === 'Collected' || item.status === 'Requested')
        .map((item) => item.requestedBy)
        .filter(Boolean)
    );

    const mealsShared = collectedItems.reduce(
      (sum, item) => sum + (Number(item.estimatedMeals) || 0),
      0
    );
    const kgRescued = collectedItems.reduce(
      (sum, item) => sum + (Number(item.estimatedKg) || 0),
      0
    );

    return {
      total: list.length,
      available: list.filter((item) => item.status === 'Available').length,
      completed: collectedItems.length,
      pending: list.filter((item) => item.status === 'Requested').length,
      expired: list.filter((item) => item.status === 'Expired').length,
      mealsShared,
      kgRescued: Math.round(kgRescued * 10) / 10,
      ngosReached: ngos.size,
    };
  }

  /* Clean readable date formatter (e.g. "27 Dec 2026") */
  function formatDisplayDate(isoDate) {
    if (!isoDate) return '—';
    const parts = String(isoDate).split('-');
    if (parts.length !== 3) return String(isoDate);
    const dateObj = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (Number.isNaN(dateObj.getTime())) return String(isoDate);
    return dateObj.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  window.MealMitraData = {
    STORAGE_KEYS,
    DEFAULT_DEMO_DONOR,
    DEMO_DONATIONS,
    DEMO_NOTIFICATIONS,
    DEMO_REQUESTS,
    DEMO_NGO_NOTIFICATIONS,
    ensureDemoData,
    getDonations,
    getAvailableDonations,
    getDonationsByDonor,
    saveDonations,
    addDonation,
    updateDonation,
    deleteDonation,
    generateDonationId,
    getDonationById,
    getRequests,
    saveRequests,
    getRequestsByNgo,
    getRequestsByDonor,
    getRequestsByDonation,
    computeDonorRequestStats,
    updateRequestStatus,
    hasActiveRequest,
    generateRequestId,
    isDateExpired,
    addRequest,
    cancelRequest,
    getDemoNotifications,
    getNgoDemoNotifications,
    getNgoProfile,
    saveNgoProfile,
    computeDonorStats,
    computeNgoStats,
    formatDisplayDate,
    formatTime12h,
  };
})();
