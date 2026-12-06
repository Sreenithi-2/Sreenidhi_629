/**
 * THIRAN (திறன்) - Authentication Controller
 * Handles Student Login, Registration, Form Validations, and Password Visibility.
 */

const API_BASE_URL = THIRAN_CONFIG.API_BASE_URL;

document.addEventListener('DOMContentLoaded', () => {
    initAuthSessionGuard();
    initPasswordToggles();
    initLoginForm();
    initRegisterForm();
});

/**
 * Determine safe post-login redirect target (defaults to dashboard.html)
 */
function getSafeRedirectTarget() {
    const urlParams = new URLSearchParams(window.location.search);
    const rawRedirect = (urlParams.get('redirect') || '').trim();
    if (!rawRedirect) return 'dashboard.html';

    // Disallow external URLs, protocol-relative URLs, javascript: URIs, or self-redirects to auth pages
    if (
        /^(https?:)?\/\//i.test(rawRedirect) ||
        /^javascript:/i.test(rawRedirect) ||
        rawRedirect.startsWith('/') ||
        rawRedirect.toLowerCase().includes('login.html') ||
        rawRedirect.toLowerCase().includes('register.html')
    ) {
        return 'dashboard.html';
    }
    return rawRedirect;
}

/**
 * Check on login.html page load whether a valid authenticated session already exists.
 * If already authenticated, redirect to dashboard.html instead of showing the login form.
 */
async function initAuthSessionGuard() {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return;

    const hasLocalSession = typeof hasValidLocalSession === 'function'
        ? hasValidLocalSession()
        : Boolean(typeof getCurrentUser === 'function' && getCurrentUser() && typeof getAuthToken === 'function' && getAuthToken());

    if (!hasLocalSession) {
        // Ensure navbar reflects logged-out guest state if partial keys existed
        if (typeof initNavbarAuth === 'function') {
            initNavbarAuth();
        }
        return;
    }

    const token = getAuthToken();
    const cachedUser = getCurrentUser();
    const sessionCheckingEl = document.getElementById('authSessionChecking');
    const authHeaderEl = document.querySelector('.auth-header');
    const authSwitchEl = document.querySelector('.auth-switch-text');
    const authNoticeEl = document.querySelector('.auth-demo-notice');

    const toggleFormVisibility = (showChecking) => {
        loginForm.style.display = showChecking ? 'none' : '';
        if (authHeaderEl) authHeaderEl.style.display = showChecking ? 'none' : '';
        if (authSwitchEl) authSwitchEl.style.display = showChecking ? 'none' : '';
        if (authNoticeEl) authNoticeEl.style.display = showChecking ? 'none' : '';
        if (sessionCheckingEl) sessionCheckingEl.style.display = showChecking ? 'block' : 'none';
    };

    // Hide login form immediately while verifying existing session
    toggleFormVisibility(true);

    const redirectTarget = getSafeRedirectTarget();

    try {
        const res = await fetch(`${API_BASE_URL}/auth/me`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (res.status === 401 || res.status === 403 || res.status === 404) {
            // Token is invalid, revoked, or user no longer exists -> clear stale session and show login form
            if (typeof clearAuthSession === 'function') {
                clearAuthSession();
            } else {
                localStorage.removeItem('thiran_current_user');
                localStorage.removeItem('thiran_auth_token');
                sessionStorage.clear();
            }
            if (typeof initNavbarAuth === 'function') {
                initNavbarAuth();
            }
            toggleFormVisibility(false);
            return;
        }

        if (res.ok) {
            const data = await res.json();
            if (data.success && data.user) {
                const resolvedId = data.user.id || data.user._id || cachedUser.id || '';
                const resolvedName = data.user.full_name || data.user.name || cachedUser.name || data.user.email || '';
                setCurrentUser({
                    ...cachedUser,
                    id: resolvedId,
                    _id: resolvedId,
                    name: resolvedName,
                    full_name: resolvedName,
                    email: data.user.email || cachedUser.email,
                    phone: data.user.phone || cachedUser.phone || '',
                    role: (data.user.role || cachedUser.role || 'student').toLowerCase()
                });
            }
        }

        // Valid session confirmed (or DB temporarily offline with valid non-expired JWT) -> redirect to dashboard
        window.location.replace(redirectTarget);
    } catch (_) {
        // Backend unreachable, but local session has non-expired JWT -> redirect to dashboard
        window.location.replace(redirectTarget);
    }
}

/**
 * Toggle password field visibility (Eye icon)
 */
function initPasswordToggles() {
    const toggleButtons = document.querySelectorAll('.password-toggle-btn');
    toggleButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const input = btn.previousElementSibling;
            if (input && (input.type === 'password' || input.type === 'text')) {
                const isPassword = input.type === 'password';
                input.type = isPassword ? 'text' : 'password';
                btn.innerHTML = isPassword 
                    ? '<i class="fas fa-eye-slash" aria-hidden="true"></i>' 
                    : '<i class="fas fa-eye" aria-hidden="true"></i>';
                btn.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
            }
        });
    });
}


/**
 * Safely parse API JSON responses, handling non-JSON gateway/cold-start responses gracefully.
 */
async function parseApiResponse(response) {
    const contentType = (response.headers && response.headers.get && response.headers.get('content-type')) || '';
    if (contentType.includes('application/json')) {
        try {
            return await response.json();
        } catch (_) {}
    }

    try {
        const text = await response.text();
        if (text) {
            try {
                return JSON.parse(text);
            } catch (_) {}
        }
    } catch (_) {}

    if (response.status >= 502 && response.status <= 504) {
        return {
            success: false,
            message: `Authentication service is waking up or temporarily unavailable (HTTP ${response.status}). Please try again in a few seconds.`
        };
    }

    return {
        success: false,
        message: `Unexpected server response (HTTP ${response.status}). Please try again.`
    };
}

/**
 * Handle Login Form Submission & Validation
 */
function initLoginForm() {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return;

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const emailInput = document.getElementById('loginEmail');
        const passwordInput = document.getElementById('loginPassword');
        let isValid = true;

        // Reset errors
        clearFieldErrors(loginForm);

        // Validate Email
        const email = emailInput.value.trim();
        if (!email) {
            showFieldError(emailInput, 'Please enter your email address');
            isValid = false;
        } else if (!validateEmail(email)) {
            showFieldError(emailInput, 'Please enter a valid email address');
            isValid = false;
        }

        // Validate Password
        const password = passwordInput.value;
        if (!password) {
            showFieldError(passwordInput, 'Please enter your password');
            isValid = false;
        }

        if (!isValid) return;

        // Attempt login
        const submitBtn = loginForm.querySelector('button[type="submit"]');
        const originalBtnHtml = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing in...';

        try {
            // Attempt API login via backend endpoint
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await parseApiResponse(response);

            if (response.ok && data.success && data.token && data.user) {
                // Store JWT token and authenticated user session consistently
                if (typeof setAuthToken === 'function') {
                    setAuthToken(data.token);
                } else {
                    localStorage.setItem('thiran_auth_token', data.token);
                }

                const resolvedId = data.user.id || data.user._id || '';
                const resolvedName = data.user.full_name || data.user.name || data.user.email || '';
                const resolvedRole = (data.user.role || 'student').toLowerCase();
                const loggedInUser = {
                    id: resolvedId,
                    _id: resolvedId,
                    name: resolvedName,
                    full_name: resolvedName,
                    email: data.user.email,
                    phone: data.user.phone || '',
                    role: resolvedRole,
                    avatar: data.user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(resolvedName)}&background=087E8B&color=fff&size=150`,
                    joinedDate: new Date(data.user.created_at || data.user.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
                    bio: data.user.bio || '',
                    weeklyHours: [2.0, 3.5, 1.8, 4.0, 4.5, 3.0, 4.0]
                };

                setCurrentUser(loggedInUser);
                if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
                    window.dispatchEvent(new CustomEvent('thiran:auth-change', { detail: { user: loggedInUser } }));
                }
                if (typeof initNavbarAuth === 'function') {
                    initNavbarAuth();
                }

                showToast(`Welcome back, ${loggedInUser.name}! Redirecting...`, 'success', 2000);

                const redirect = getSafeRedirectTarget();
                setTimeout(() => {
                    window.location.replace(redirect);
                }, 400);
            } else {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHtml;
                const errorMsg = (data && data.message)
                    ? data.message
                    : (response.status === 503
                        ? 'Service temporarily unavailable. Please try again shortly.'
                        : 'Invalid email or password.');
                if (response.status !== 503) {
                    showFieldError(passwordInput, errorMsg);
                }
                showToast(errorMsg, 'error');
            }
        } catch (networkError) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnHtml;
            const errorMsg = 'Unable to connect to authentication server. If the backend is starting up, please wait a few seconds and try again.';
            showToast(errorMsg, 'error');
        }
    });
}

/**
 * Handle Register Form Submission & Validation
 */
function initRegisterForm() {
    const registerForm = document.getElementById('registerForm');
    if (!registerForm) return;

    // Real-time password strength indicator
    const passwordInput = document.getElementById('regPassword');
    const strengthBar = document.getElementById('regPasswordStrength');
    const strengthFill = document.getElementById('regPasswordFill');

    if (passwordInput && strengthBar && strengthFill) {
        passwordInput.addEventListener('input', () => {
            const val = passwordInput.value;
            if (!val) {
                strengthBar.style.display = 'none';
                return;
            }
            strengthBar.style.display = 'block';

            let score = 0;
            if (val.length >= 6) score += 25;
            if (val.length >= 8) score += 25;
            if (/[0-9]/.test(val)) score += 25;
            if (/[^A-Za-z0-9]/.test(val)) score += 25;

            strengthFill.style.width = score + '%';
            if (score <= 25) {
                strengthFill.style.backgroundColor = 'var(--danger)';
            } else if (score <= 50) {
                strengthFill.style.backgroundColor = 'var(--warning)';
            } else if (score <= 75) {
                strengthFill.style.backgroundColor = 'var(--secondary-teal)';
            } else {
                strengthFill.style.backgroundColor = 'var(--success)';
            }
        });
    }

    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const nameInput = document.getElementById('regName');
        const emailInput = document.getElementById('regEmail');
        const phoneInput = document.getElementById('regPhone');
        const passwordInput = document.getElementById('regPassword');
        const confirmPasswordInput = document.getElementById('regConfirmPassword');
        const termsCheckbox = document.getElementById('regTerms');

        let isValid = true;
        clearFieldErrors(registerForm);

        // Name Validation
        if (!nameInput.value.trim()) {
            showFieldError(nameInput, 'Full name is required');
            isValid = false;
        } else if (nameInput.value.trim().length < 3) {
            showFieldError(nameInput, 'Name should be at least 3 characters');
            isValid = false;
        }

        // Email Validation
        const email = emailInput.value.trim();
        if (!email) {
            showFieldError(emailInput, 'Email address is required');
            isValid = false;
        } else if (!validateEmail(email)) {
            showFieldError(emailInput, 'Please enter a valid email format');
            isValid = false;
        }

        // Phone Validation (Optional format check)
        const phone = phoneInput.value.trim();
        if (phone && !/^[+0-9\s-]{8,15}$/.test(phone)) {
            showFieldError(phoneInput, 'Please enter a valid phone number');
            isValid = false;
        }

        // Password Validation
        const password = passwordInput.value;
        if (!password) {
            showFieldError(passwordInput, 'Password is required');
            isValid = false;
        } else if (password.length < 6) {
            showFieldError(passwordInput, 'Password must be at least 6 characters long');
            isValid = false;
        }

        // Confirm Password Match
        const confirmPassword = confirmPasswordInput.value;
        if (!confirmPassword) {
            showFieldError(confirmPasswordInput, 'Please confirm your password');
            isValid = false;
        } else if (password !== confirmPassword) {
            showFieldError(confirmPasswordInput, 'Passwords do not match');
            isValid = false;
        }

        // Terms and Conditions checkbox
        if (!termsCheckbox.checked) {
            showFieldError(termsCheckbox, 'You must agree to the Terms of Service');
            isValid = false;
        }

        if (!isValid) return;

        const submitBtn = registerForm.querySelector('button[type="submit"]');
        const originalBtnHtml = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating Account...';

        try {
            // Call backend Registration API
            const response = await fetch(`${API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    full_name: nameInput.value.trim(),
                    email: email,
                    phone: phone,
                    password: password,
                    confirm_password: confirmPassword
                })
            });

            const data = await parseApiResponse(response);

            if (response.ok && data.success && data.user) {
                // Auto login to obtain JWT token so session is valid immediately
                let authToken = data.token || null;
                if (!authToken) {
                    try {
                        const loginRes = await fetch(`${API_BASE_URL}/auth/login`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ email, password })
                        });
                        const loginData = await parseApiResponse(loginRes);
                        if (loginRes.ok && loginData.token) {
                            authToken = loginData.token;
                        }
                    } catch (_) {}
                }

                if (!authToken) {
                    showToast('Account created! Please sign in to continue.', 'success', 2500);
                    setTimeout(() => {
                        window.location.replace('login.html');
                    }, 1000);
                    return;
                }

                if (typeof setAuthToken === 'function') {
                    setAuthToken(authToken);
                } else {
                    localStorage.setItem('thiran_auth_token', authToken);
                }

                const resolvedId = data.user.id || data.user._id || '';
                const resolvedName = data.user.full_name || data.user.name || nameInput.value.trim() || data.user.email || '';
                const resolvedRole = (data.user.role || 'student').toLowerCase();
                const registeredUser = {
                    id: resolvedId,
                    _id: resolvedId,
                    name: resolvedName,
                    full_name: resolvedName,
                    email: data.user.email,
                    phone: data.user.phone || '',
                    role: resolvedRole,
                    avatar: data.user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(resolvedName)}&background=087E8B&color=fff&size=150`,
                    joinedDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
                    bio: '',
                    weeklyHours: [1.0, 2.0, 1.5, 3.0, 2.5, 4.0, 3.5]
                };

                setCurrentUser(registeredUser);
                if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
                    window.dispatchEvent(new CustomEvent('thiran:auth-change', { detail: { user: registeredUser } }));
                }
                if (typeof initNavbarAuth === 'function') {
                    initNavbarAuth();
                }

                showToast(`Welcome to THIRAN (திறன்), ${registeredUser.name}! Your account is ready.`, 'success', 2500);

                setTimeout(() => {
                    window.location.replace('dashboard.html');
                }, 800);
            } else {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHtml;
                const errorMsg = (data && data.message) ? data.message : 'Registration failed. Please try again.';
                if (response.status !== 503) {
                    showFieldError(emailInput, errorMsg);
                }
                showToast(errorMsg, 'error');
            }
        } catch (networkError) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnHtml;
            const errorMsg = 'Unable to connect to authentication server. If the backend is starting up, please wait a few seconds and try again.';
            showToast(errorMsg, 'error');
        }
    });
}

/**
 * Validation helpers
 */
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
}

function showFieldError(inputElement, message) {
    inputElement.classList.add('is-invalid');
    const formGroup = inputElement.closest('.form-group');
    if (formGroup) {
        let errorSpan = formGroup.querySelector('.field-error-msg');
        if (!errorSpan) {
            errorSpan = document.createElement('span');
            errorSpan.className = 'field-error-msg';
            formGroup.appendChild(errorSpan);
        }
        errorSpan.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
        errorSpan.classList.add('visible');
    }
}

function clearFieldErrors(form) {
    const invalidInputs = form.querySelectorAll('.is-invalid');
    invalidInputs.forEach(input => input.classList.remove('is-invalid'));

    const errorMsgs = form.querySelectorAll('.field-error-msg');
    errorMsgs.forEach(msg => {
        msg.classList.remove('visible');
        msg.innerHTML = '';
    });
}
