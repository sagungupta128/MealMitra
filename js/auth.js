/* ==========================================================================
   MealMitra — Demo Authentication Script (Vanilla JavaScript)
   --------------------------------------------------------------------------
   IMPORTANT NOTICE:
   This module provides FRONTEND-ONLY DEMONSTRATION authentication using
   browser localStorage. It is NOT secure, production-ready authentication.
     - No backend, server, database, or real user session exists.
     - Plaintext passwords are NEVER saved to localStorage.
     - Only demo profile metadata (name, email, role, timestamp) is stored
       so later phases (Donor & NGO dashboards) can personalize the UI.
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEYS = {
    USERS: 'mealmitra_demo_users',
    CURRENT_USER: 'mealmitra_current_user',
  };

  /* Built-in demo accounts for quick testing (no real passwords stored) */
  const DEMO_ACCOUNTS = [
    {
      name: 'Green Leaf Kitchen',
      email: 'donor@mealmitra.example',
      role: 'donor',
      isDemoAccount: true,
    },
    {
      name: 'Asha Community Kitchen',
      email: 'ngo@mealmitra.example',
      role: 'ngo',
      isDemoAccount: true,
    },
  ];

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const MIN_PASSWORD_LENGTH = 8;

  /* ------------------------------------------------------------------------
     Storage Helpers
     ------------------------------------------------------------------------ */
  function readStorageJSON(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed !== null ? parsed : fallback;
    } catch (error) {
      console.warn('MealMitra demo storage read error:', error);
      return fallback;
    }
  }

  function writeStorageJSON(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.warn('MealMitra demo storage write error:', error);
      return false;
    }
  }

  function getRegisteredUsers() {
    const users = readStorageJSON(STORAGE_KEYS.USERS, []);
    return Array.isArray(users) ? users : [];
  }

  function getCurrentUser() {
    return readStorageJSON(STORAGE_KEYS.CURRENT_USER, null);
  }

  function setCurrentUser(profile) {
    /* Store only safe demo display fields — NEVER a password */
    const session = {
      name: profile.name,
      email: profile.email.toLowerCase(),
      role: profile.role,
      isDemoAccount: Boolean(profile.isDemoAccount),
      loggedInAt: new Date().toISOString(),
    };
    return writeStorageJSON(STORAGE_KEYS.CURRENT_USER, session);
  }

  function findAccountByEmail(email) {
    const normalized = email.trim().toLowerCase();
    const builtIn = DEMO_ACCOUNTS.find((acct) => acct.email.toLowerCase() === normalized);
    if (builtIn) return builtIn;

    const registered = getRegisteredUsers().find(
      (acct) => typeof acct.email === 'string' && acct.email.toLowerCase() === normalized
    );
    return registered || null;
  }

  function getDashboardPath(role) {
    return role === 'ngo' ? 'ngo/dashboard.html' : 'donor/dashboard.html';
  }

  /* ------------------------------------------------------------------------
     Reusable Logout Function (works from root or donor/ & ngo/ subfolders)
     ------------------------------------------------------------------------ */
  function logout(redirectUrl) {
    try {
      window.localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    } catch (error) {
      console.warn('MealMitra demo storage clear error:', error);
    }

    if (redirectUrl) {
      window.location.href = redirectUrl;
      return;
    }

    const path = window.location.pathname.replace(/\\/g, '/').toLowerCase();
    const isNestedPage = path.includes('/donor/') || path.includes('/ngo/');
    window.location.href = isNestedPage ? '../login.html' : 'login.html';
  }

  /* Expose helpers globally for later dashboard phases */
  window.MealMitraAuth = {
    STORAGE_KEYS,
    DEMO_ACCOUNTS,
    getRegisteredUsers,
    getCurrentUser,
    setCurrentUser,
    getDashboardPath,
    logout,
  };
  window.logoutUser = logout;

  /* ------------------------------------------------------------------------
     UI Validation Helpers
     ------------------------------------------------------------------------ */
  function showAlert(alertEl, type, message) {
    if (!alertEl) return;
    if (!message) {
      alertEl.hidden = true;
      alertEl.textContent = '';
      alertEl.className = 'form-alert';
      return;
    }
    alertEl.hidden = false;
    alertEl.className = `form-alert ${type}`;
    alertEl.textContent = message;
  }

  function setFieldError(inputEl, errorEl, message) {
    if (errorEl) {
      errorEl.textContent = message || '';
      errorEl.hidden = !message;
    }
    if (inputEl) {
      if (message) {
        inputEl.classList.add('is-invalid');
        inputEl.classList.remove('is-valid');
        inputEl.setAttribute('aria-invalid', 'true');
      } else {
        inputEl.classList.remove('is-invalid');
        inputEl.classList.add('is-valid');
        inputEl.removeAttribute('aria-invalid');
      }
    }
  }

  function clearFieldState(inputEl, errorEl) {
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.hidden = true;
    }
    if (inputEl) {
      inputEl.classList.remove('is-invalid', 'is-valid');
      inputEl.removeAttribute('aria-invalid');
    }
  }

  function getSelectedRole(form) {
    const checked = form.querySelector('input[name="role"]:checked');
    return checked ? checked.value : '';
  }

  /* ------------------------------------------------------------------------
     Show / Hide Password Toggles
     ------------------------------------------------------------------------ */
  function initPasswordToggles() {
    const buttons = document.querySelectorAll('[data-toggle-password]');
    buttons.forEach((btn) => {
      const targetId = btn.getAttribute('data-toggle-password');
      const input = document.getElementById(targetId);
      if (!input) return;

      btn.addEventListener('click', () => {
        const isHidden = input.type === 'password';
        input.type = isHidden ? 'text' : 'password';
        btn.setAttribute('aria-pressed', String(isHidden));
        btn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
        btn.classList.toggle('is-showing', isHidden);

        const textLabel = btn.querySelector('.toggle-text');
        if (textLabel) {
          textLabel.textContent = isHidden ? 'Hide' : 'Show';
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Demo Terms Modal on Signup Page
     ------------------------------------------------------------------------ */
  function initTermsModal() {
    const modal = document.getElementById('termsModal');
    const openBtn = document.getElementById('openTermsBtn');
    const closeBtns = document.querySelectorAll('[data-close-terms]');
    if (!modal || !openBtn) return;

    const openModal = (event) => {
      event.preventDefault();
      modal.hidden = false;
      document.body.classList.add('modal-open');
      const firstClose = modal.querySelector('[data-close-terms]');
      if (firstClose) firstClose.focus();
    };

    const closeModal = () => {
      modal.hidden = true;
      document.body.classList.remove('modal-open');
      openBtn.focus();
    };

    openBtn.addEventListener('click', openModal);
    closeBtns.forEach((btn) => btn.addEventListener('click', closeModal));
    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeModal();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !modal.hidden) closeModal();
    });
  }

  /* ------------------------------------------------------------------------
     LOGIN PAGE CONTROLLER (login.html)
     ------------------------------------------------------------------------ */
  function initLoginForm() {
    const form = document.getElementById('loginForm');
    if (!form) return;

    const alertBox = document.getElementById('loginAlert');
    const emailInput = document.getElementById('loginEmail');
    const emailError = document.getElementById('loginEmailError');
    const passwordInput = document.getElementById('loginPassword');
    const passwordError = document.getElementById('loginPasswordError');
    const roleError = document.getElementById('loginRoleError');
    const submitBtn = document.getElementById('loginSubmitBtn');
    const demoButtons = document.querySelectorAll('[data-demo-role]');

    /* Optional quick session notice if already signed in */
    const existingSession = getCurrentUser();
    if (existingSession && existingSession.email && existingSession.role) {
      const target = getDashboardPath(existingSession.role);
      const sessionBanner = document.getElementById('activeSessionBanner');
      const sessionText = document.getElementById('activeSessionText');
      const sessionLink = document.getElementById('activeSessionLink');
      const sessionLogoutBtn = document.getElementById('activeSessionLogout');

      if (sessionBanner && sessionText && sessionLink) {
        sessionText.textContent = `Signed in as ${existingSession.name} (${existingSession.role.toUpperCase()} demo).`;
        sessionLink.setAttribute('href', target);
        sessionBanner.hidden = false;
      }
      if (sessionLogoutBtn) {
        sessionLogoutBtn.addEventListener('click', () => logout('login.html'));
      }
    }

    /* Quick-fill demo account buttons */
    demoButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const role = btn.getAttribute('data-demo-role');
        const account = DEMO_ACCOUNTS.find((acct) => acct.role === role);
        if (!account) return;

        const radio = form.querySelector(`input[name="role"][value="${role}"]`);
        if (radio) radio.checked = true;

        emailInput.value = account.email;
        /* Placeholder demo password — never saved anywhere */
        passwordInput.value = 'DemoPass123';

        clearFieldState(emailInput, emailError);
        clearFieldState(passwordInput, passwordError);
        if (roleError) {
          roleError.textContent = '';
          roleError.hidden = true;
        }

        demoButtons.forEach((b) => b.classList.toggle('is-selected', b === btn));
        showAlert(
          alertBox,
          'success',
          `${account.name} (${role.toUpperCase()}) demo selected. Click Login to continue.`
        );
      });
    });

    const validateEmail = () => {
      const value = emailInput.value.trim();
      if (!value) {
        setFieldError(emailInput, emailError, 'Please enter your email address.');
        return false;
      }
      if (!EMAIL_REGEX.test(value)) {
        setFieldError(emailInput, emailError, 'Please enter a valid email address.');
        return false;
      }
      setFieldError(emailInput, emailError, '');
      return true;
    };

    const validatePassword = () => {
      const value = passwordInput.value;
      if (!value) {
        setFieldError(passwordInput, passwordError, 'Please enter your password.');
        return false;
      }
      if (value.length < MIN_PASSWORD_LENGTH) {
        setFieldError(
          passwordInput,
          passwordError,
          `Demo password must be at least ${MIN_PASSWORD_LENGTH} characters.`
        );
        return false;
      }
      setFieldError(passwordInput, passwordError, '');
      return true;
    };

    const validateRole = () => {
      const role = getSelectedRole(form);
      if (!role) {
        if (roleError) {
          roleError.textContent = 'Please select your account role (Donor or NGO).';
          roleError.hidden = false;
        }
        return false;
      }
      if (roleError) {
        roleError.textContent = '';
        roleError.hidden = true;
      }
      return true;
    };

    emailInput.addEventListener('blur', () => {
      if (emailInput.value.trim() !== '') validateEmail();
    });
    emailInput.addEventListener('input', () => {
      if (emailInput.classList.contains('is-invalid')) validateEmail();
    });
    passwordInput.addEventListener('input', () => {
      if (passwordInput.classList.contains('is-invalid')) validatePassword();
    });
    form.querySelectorAll('input[name="role"]').forEach((radio) => {
      radio.addEventListener('change', validateRole);
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      showAlert(alertBox, '', '');

      const roleValid = validateRole();
      const emailValid = validateEmail();
      const passwordValid = validatePassword();

      if (!roleValid || !emailValid || !passwordValid) {
        showAlert(alertBox, 'error', 'Please fix the highlighted fields and try again.');
        if (!emailValid) emailInput.focus();
        else if (!passwordValid) passwordInput.focus();
        return;
      }

      const selectedRole = getSelectedRole(form);
      const email = emailInput.value.trim().toLowerCase();
      const account = findAccountByEmail(email);

      if (!account) {
        setFieldError(emailInput, emailError, 'No demo account found for this email.');
        showAlert(
          alertBox,
          'error',
          'Account not found. Choose a Demo Account button above or create a new demo account.'
        );
        emailInput.focus();
        return;
      }

      if (account.role !== selectedRole) {
        const expectedLabel = account.role === 'ngo' ? 'NGO' : 'Donor';
        showAlert(
          alertBox,
          'error',
          `This email is registered as a ${expectedLabel} account. Please switch the role selector to ${expectedLabel}.`
        );
        return;
      }

      /* Save demo session WITHOUT storing password */
      const saved = setCurrentUser(account);
      if (!saved) {
        showAlert(
          alertBox,
          'error',
          'Unable to save demo session in localStorage. Please check your browser storage settings.'
        );
        return;
      }

      const redirectUrl = getDashboardPath(account.role);
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Redirecting...';
      }
      showAlert(
        alertBox,
        'success',
        `Welcome back, ${account.name}! Redirecting to your ${account.role.toUpperCase()} dashboard...`
      );

      window.setTimeout(() => {
        window.location.href = redirectUrl;
      }, 650);
    });
  }

  /* ------------------------------------------------------------------------
     SIGNUP PAGE CONTROLLER (signup.html)
     ------------------------------------------------------------------------ */
  function initSignupForm() {
    const form = document.getElementById('signupForm');
    if (!form) return;

    const alertBox = document.getElementById('signupAlert');
    const nameInput = document.getElementById('fullName');
    const nameError = document.getElementById('fullNameError');
    const emailInput = document.getElementById('signupEmail');
    const emailError = document.getElementById('signupEmailError');
    const passwordInput = document.getElementById('signupPassword');
    const passwordError = document.getElementById('signupPasswordError');
    const confirmInput = document.getElementById('confirmPassword');
    const confirmError = document.getElementById('confirmPasswordError');
    const roleError = document.getElementById('signupRoleError');
    const termsInput = document.getElementById('termsAccepted');
    const termsError = document.getElementById('termsError');
    const strengthHint = document.getElementById('passwordStrengthHint');
    const submitBtn = document.getElementById('signupSubmitBtn');

    /* Preselect role from optional URL query param (e.g. signup.html?role=ngo) */
    const params = new URLSearchParams(window.location.search);
    const requestedRole = params.get('role');
    if (requestedRole === 'donor' || requestedRole === 'ngo') {
      const radio = form.querySelector(`input[name="role"][value="${requestedRole}"]`);
      if (radio) radio.checked = true;
    }

    const validateName = () => {
      const value = nameInput.value.trim();
      if (!value) {
        setFieldError(nameInput, nameError, 'Please enter your full name.');
        return false;
      }
      if (value.length < 2) {
        setFieldError(nameInput, nameError, 'Full name must be at least 2 characters.');
        return false;
      }
      setFieldError(nameInput, nameError, '');
      return true;
    };

    const validateEmail = () => {
      const value = emailInput.value.trim();
      if (!value) {
        setFieldError(emailInput, emailError, 'Please enter your email address.');
        return false;
      }
      if (!EMAIL_REGEX.test(value)) {
        setFieldError(
          emailInput,
          emailError,
          'Please enter a valid email address (e.g., name@example.com).'
        );
        return false;
      }
      if (findAccountByEmail(value)) {
        setFieldError(
          emailInput,
          emailError,
          'An account with this email already exists. Please log in instead.'
        );
        return false;
      }
      setFieldError(emailInput, emailError, '');
      return true;
    };

    const updatePasswordHint = () => {
      if (!strengthHint) return;
      const len = passwordInput.value.length;
      if (len === 0) {
        strengthHint.textContent = 'Minimum 8 characters (never stored in browser storage).';
        strengthHint.className = 'field-hint';
      } else if (len < MIN_PASSWORD_LENGTH) {
        const remaining = MIN_PASSWORD_LENGTH - len;
        strengthHint.textContent = `Add ${remaining} more character${remaining === 1 ? '' : 's'} to reach 8.`;
        strengthHint.className = 'field-hint hint-warn';
      } else {
        strengthHint.textContent = 'Length requirement met (8+ characters).';
        strengthHint.className = 'field-hint hint-ok';
      }
    };

    const validatePassword = () => {
      const value = passwordInput.value;
      if (!value) {
        setFieldError(passwordInput, passwordError, 'Please create a password.');
        return false;
      }
      if (value.length < MIN_PASSWORD_LENGTH) {
        setFieldError(
          passwordInput,
          passwordError,
          `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`
        );
        return false;
      }
      setFieldError(passwordInput, passwordError, '');
      return true;
    };

    const validateConfirmPassword = () => {
      const value = confirmInput.value;
      if (!value) {
        setFieldError(confirmInput, confirmError, 'Please confirm your password.');
        return false;
      }
      if (value !== passwordInput.value) {
        setFieldError(confirmInput, confirmError, 'Passwords do not match.');
        return false;
      }
      setFieldError(confirmInput, confirmError, '');
      return true;
    };

    const validateRole = () => {
      const role = getSelectedRole(form);
      if (!role) {
        if (roleError) {
          roleError.textContent = 'Please select an account type (Donor or NGO).';
          roleError.hidden = false;
        }
        return false;
      }
      if (roleError) {
        roleError.textContent = '';
        roleError.hidden = true;
      }
      return true;
    };

    const validateTerms = () => {
      if (!termsInput.checked) {
        if (termsError) {
          termsError.textContent = 'Please accept the Terms & Conditions to continue.';
          termsError.hidden = false;
        }
        termsInput.setAttribute('aria-invalid', 'true');
        return false;
      }
      if (termsError) {
        termsError.textContent = '';
        termsError.hidden = true;
      }
      termsInput.removeAttribute('aria-invalid');
      return true;
    };

    /* Live feedback listeners */
    nameInput.addEventListener('blur', () => {
      if (nameInput.value.trim() !== '') validateName();
    });
    nameInput.addEventListener('input', () => {
      if (nameInput.classList.contains('is-invalid')) validateName();
    });

    emailInput.addEventListener('blur', () => {
      if (emailInput.value.trim() !== '') validateEmail();
    });
    emailInput.addEventListener('input', () => {
      if (emailInput.classList.contains('is-invalid')) validateEmail();
    });

    passwordInput.addEventListener('input', () => {
      updatePasswordHint();
      if (passwordInput.classList.contains('is-invalid')) validatePassword();
      if (confirmInput.value !== '' && confirmInput.classList.contains('is-invalid')) {
        validateConfirmPassword();
      }
    });

    confirmInput.addEventListener('input', () => {
      if (confirmInput.classList.contains('is-invalid') || confirmInput.value.length >= passwordInput.value.length) {
        validateConfirmPassword();
      }
    });

    form.querySelectorAll('input[name="role"]').forEach((radio) => {
      radio.addEventListener('change', validateRole);
    });
    termsInput.addEventListener('change', validateTerms);

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      showAlert(alertBox, '', '');

      const roleValid = validateRole();
      const nameValid = validateName();
      const emailValid = validateEmail();
      const passwordValid = validatePassword();
      const confirmValid = validateConfirmPassword();
      const termsValid = validateTerms();

      const allValid = roleValid && nameValid && emailValid && passwordValid && confirmValid && termsValid;
      if (!allValid) {
        showAlert(alertBox, 'error', 'Please review the highlighted fields before creating your account.');
        const firstInvalid = form.querySelector('.is-invalid, input[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const name = nameInput.value.trim();
      const email = emailInput.value.trim().toLowerCase();
      const role = getSelectedRole(form);

      /* Prevent duplicate registration (safety re-check) */
      const existingUsers = getRegisteredUsers();
      if (findAccountByEmail(email)) {
        setFieldError(emailInput, emailError, 'This email is already registered. Please log in instead.');
        showAlert(alertBox, 'error', 'Duplicate email detected. Please sign in or use a different email.');
        emailInput.focus();
        return;
      }

      /* Save ONLY non-sensitive demo profile metadata — NO plaintext password! */
      const newUser = {
        name,
        email,
        role,
        createdAt: new Date().toISOString(),
      };
      existingUsers.push(newUser);

      if (!writeStorageJSON(STORAGE_KEYS.USERS, existingUsers)) {
        showAlert(
          alertBox,
          'error',
          'Could not save your demo profile to localStorage. Please check browser privacy settings.'
        );
        return;
      }

      /* Start demo session immediately and redirect to matching role dashboard */
      setCurrentUser({ name, email, role, isDemoAccount: false });
      const redirectUrl = getDashboardPath(role);

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Creating Account...';
      }

      showAlert(
        alertBox,
        'success',
        `Account created for ${name} (${role.toUpperCase()})! Redirecting to your dashboard...`
      );

      window.setTimeout(() => {
        window.location.href = redirectUrl;
      }, 850);
    });
  }

  /* Initialize when DOM is ready */
  document.addEventListener('DOMContentLoaded', () => {
    initPasswordToggles();
    initTermsModal();
    initLoginForm();
    initSignupForm();
  });
})();
