/**
 * THIRAN (திறன்) - Authentication Controller
 * Handles Student Login, Registration, Form Validations, and Password Visibility.
 */

const API_BASE_URL = 'http://localhost:5000/api';

document.addEventListener('DOMContentLoaded', () => {
    initPasswordToggles();
    initLoginForm();
    initRegisterForm();
});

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

            const data = await response.json();

            if (response.ok && data.success) {
                // Store JWT token
                if (data.token && typeof setAuthToken === 'function') {
                    setAuthToken(data.token);
                }

                // Format safe user for dashboard
                const resolvedName = data.user.full_name || data.user.name || 'Student';
                const resolvedId = data.user.id || data.user._id || '';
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
                    joinedDate: new Date(data.user.created_at || Date.now()).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
                    bio: 'Enthusiastic student on THIRAN (திறன்). Learning new skills to build the future!',
                    weeklyHours: [2.0, 3.5, 1.8, 4.0, 4.5, 3.0, 4.0]
                };

                setCurrentUser(loggedInUser);
                showToast(`Welcome back, ${loggedInUser.name}! Redirecting...`, 'success', 2500);

                const urlParams = new URLSearchParams(window.location.search);
                const redirect = urlParams.get('redirect') || 'dashboard.html';

                setTimeout(() => {
                    window.location.href = redirect;
                }, 1000);
            } else {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHtml;
                const errorMsg = data.message || 'Invalid email or password.';
                showFieldError(passwordInput, errorMsg);
                showToast(errorMsg, 'error');
            }
        } catch (networkError) {
            // Graceful fallback to local mock store if backend is offline
            console.warn('[THIRAN Auth] Backend API unreachable, falling back to local session store:', networkError.message);
            const result = loginUser(email, password);
            if (result.success) {
                showToast(`Welcome back, ${result.user.name}! Redirecting...`, 'success', 2500);
                const urlParams = new URLSearchParams(window.location.search);
                const redirect = urlParams.get('redirect') || 'dashboard.html';
                setTimeout(() => {
                    window.location.href = redirect;
                }, 1000);
            } else {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHtml;
                showFieldError(passwordInput, result.message);
                showToast(result.message, 'error');
            }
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

            const data = await response.json();

            if (response.ok && data.success) {
                // Auto login to obtain JWT token
                try {
                    const loginRes = await fetch(`${API_BASE_URL}/auth/login`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ email, password })
                    });
                    const loginData = await loginRes.json();
                    if (loginData.token && typeof setAuthToken === 'function') {
                        setAuthToken(loginData.token);
                    }
                } catch (_) {}

                const resolvedName = data.user.full_name || data.user.name || nameInput.value.trim() || 'Student';
                const resolvedId = data.user.id || data.user._id || '';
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
                    bio: 'Enthusiastic student on THIRAN (திறன்). Learning new skills to build the future!',
                    weeklyHours: [1.0, 2.0, 1.5, 3.0, 2.5, 4.0, 3.5]
                };

                setCurrentUser(registeredUser);
                showToast(`Welcome to THIRAN (திறன்), ${registeredUser.name}! Your account is ready.`, 'success', 3000);

                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1200);
            } else {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHtml;
                const errorMsg = data.message || 'Registration failed. Please try again.';
                showFieldError(emailInput, errorMsg);
                showToast(errorMsg, 'error');
            }
        } catch (networkError) {
            // Fallback to local storage if backend offline
            console.warn('[THIRAN Register] Backend API unreachable, falling back to local session store:', networkError.message);
            const result = registerUser({
                name: nameInput.value.trim(),
                email: email,
                phone: phone,
                password: password
            });

            if (result.success) {
                showToast(`Welcome to THIRAN (திறன்), ${result.user.name}! Your account is ready.`, 'success', 3000);
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1200);
            } else {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHtml;
                showFieldError(emailInput, result.message);
                showToast(result.message, 'error');
            }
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
