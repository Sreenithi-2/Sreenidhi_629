/**
 * THIRAN (திறன்) - Main Application Controller
 * Handles common page navigation, session-aware navbar rendering, theme toggles, and mobile drawer.
 */

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initNavbarAuth();
    initGlobalEvents();
    syncAuthenticatedUser();
});

// Listen for dynamic auth state changes from any component or page
window.addEventListener('thiran:auth-change', () => {
    initNavbarAuth();
});

/**
 * Verifies active session with backend API and updates cached user details
 */
async function syncAuthenticatedUser() {
    if (typeof getAuthToken !== 'function') return;
    const token = getAuthToken();
    const isExpired = typeof isTokenExpired === 'function' ? isTokenExpired(token) : false;

    if (!token || isExpired) {
        if (typeof getCurrentUser === 'function' && (getCurrentUser() || token)) {
            if (typeof clearAuthSession === 'function') {
                clearAuthSession();
            } else {
                localStorage.removeItem('thiran_current_user');
                localStorage.removeItem('thiran_auth_token');
            }
            initNavbarAuth();
            if (
                window.location.pathname.includes('dashboard.html') ||
                window.location.pathname.includes('profile.html') ||
                window.location.pathname.includes('my-learning.html')
            ) {
                window.location.href = 'login.html';
            }
        }
        return;
    }

    try {
        const response = await fetch('http://localhost:5000/api/auth/me', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.status === 401 || response.status === 403 || response.status === 404) {
            // Token has been revoked, invalid, or expired on backend
            console.warn('[THIRAN Auth] Session is no longer valid on backend. Clearing local session.');
            if (typeof clearAuthSession === 'function') {
                clearAuthSession();
            } else {
                localStorage.removeItem('thiran_current_user');
                localStorage.removeItem('thiran_auth_token');
                sessionStorage.clear();
            }
            initNavbarAuth();
            if (
                window.location.pathname.includes('dashboard.html') ||
                window.location.pathname.includes('profile.html') ||
                window.location.pathname.includes('my-learning.html')
            ) {
                window.location.href = 'login.html';
            }
            return;
        }

        const data = await response.json();
        if (response.ok && data.success && data.user) {
            const current = getCurrentUser() || {};
            const resolvedId = data.user.id || data.user._id || current.id || '';
            const fullName = data.user.full_name || data.user.name || current.name || data.user.email || '';
            const updatedUser = {
                ...current,
                id: resolvedId,
                _id: resolvedId,
                name: fullName,
                full_name: fullName,
                email: data.user.email || current.email,
                phone: data.user.phone || current.phone || '',
                role: (data.user.role || current.role || 'student').toLowerCase(),
                avatar: current.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=087E8B&color=fff&size=150`
            };
            setCurrentUser(updatedUser);
            initNavbarAuth();
        }
    } catch (_) {
        // Backend offline, preserve offline session
    }
}

/**
 * Initialize responsive navigation menu and active page indicator
 */
function initNavigation() {
    const mobileToggle = document.querySelector('.mobile-nav-toggle');
    const navMenu = document.querySelector('.nav-menu');

    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener('click', () => {
            const isOpen = navMenu.classList.toggle('open');
            mobileToggle.innerHTML = isOpen 
                ? '<i class="fas fa-times" aria-hidden="true"></i>' 
                : '<i class="fas fa-bars" aria-hidden="true"></i>';
            mobileToggle.setAttribute('aria-expanded', isOpen);
        });

        // Close mobile menu on outside click
        document.addEventListener('click', (e) => {
            if (!navMenu.contains(e.target) && !mobileToggle.contains(e.target) && navMenu.classList.contains('open')) {
                navMenu.classList.remove('open');
                mobileToggle.innerHTML = '<i class="fas fa-bars" aria-hidden="true"></i>';
                mobileToggle.setAttribute('aria-expanded', 'false');
            }
        });
    }

    // Set active link based on current path
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPath || (currentPath === '' && href === 'index.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });

    // Theme toggle buttons
    const themeToggles = document.querySelectorAll('.theme-toggle-btn');
    themeToggles.forEach(btn => {
        btn.addEventListener('click', () => {
            toggleTheme();
        });
    });
}

/**
 * Render authentication status in Navbar
 * Shows user profile avatar & dropdown if logged in, or Login/Register buttons if guest.
 */
function initNavbarAuth() {
    const navActions = document.querySelector('.nav-actions');
    if (!navActions) return;

    const isAuthenticated = typeof hasValidLocalSession === 'function'
        ? hasValidLocalSession()
        : Boolean(typeof getCurrentUser === 'function' && getCurrentUser() && typeof getAuthToken === 'function' && getAuthToken());
    const currentUser = isAuthenticated ? getCurrentUser() : null;

    // Preserve existing theme toggle button
    let themeToggleHtml = `
        <button class="theme-toggle-btn" aria-label="Toggle Dark/Light Mode" title="Toggle Theme">
            <i class="fas fa-moon"></i>
        </button>
    `;

    if (currentUser) {
        // User is logged in with a valid session
        const fullName = currentUser.name || currentUser.full_name || currentUser.email || '';
        const firstName = fullName.trim().split(/\s+/)[0] || fullName;
        const userEmail = currentUser.email || '';
        const avatarUrl = currentUser.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=087E8B&color=fff`;
        navActions.innerHTML = `
            ${themeToggleHtml}
            <div class="nav-user-dropdown" id="navUserDropdown">
                <button class="nav-user-btn" id="navUserBtn" aria-expanded="false">
                    <img src="${avatarUrl}" alt="${fullName}" class="nav-user-avatar">
                    <span class="nav-user-name">${firstName}</span>
                    <i class="fas fa-chevron-down" style="font-size: 0.75rem; color: var(--text-secondary);"></i>
                </button>
                <div class="nav-dropdown-menu" id="navDropdownMenu">
                    <div class="dropdown-header">
                        <div class="dropdown-user-name">${fullName}</div>
                        <div class="dropdown-user-email">${userEmail}</div>
                    </div>
                    <a href="dashboard.html" class="dropdown-item">
                        <i class="fas fa-th-large"></i> Dashboard
                    </a>
                    <a href="my-learning.html" class="dropdown-item">
                        <i class="fas fa-graduation-cap"></i> My Learning
                    </a>
                    <a href="courses.html" class="dropdown-item">
                        <i class="fas fa-book-open"></i> Browse Courses
                    </a>
                    <a href="profile.html" class="dropdown-item">
                        <i class="fas fa-user-circle"></i> Student Profile
                    </a>
                    <button class="dropdown-item logout-btn" id="dropdownLogoutBtn">
                        <i class="fas fa-sign-out-alt"></i> Logout
                    </button>
                </div>
            </div>
            <button class="mobile-nav-toggle" aria-label="Toggle navigation menu" aria-expanded="false">
                <i class="fas fa-bars"></i>
            </button>
        `;

        // Dropdown toggle event
        const userBtn = document.getElementById('navUserBtn');
        const dropdownMenu = document.getElementById('navDropdownMenu');
        const logoutBtn = document.getElementById('dropdownLogoutBtn');

        if (userBtn && dropdownMenu) {
            userBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const isShown = dropdownMenu.classList.toggle('show');
                userBtn.setAttribute('aria-expanded', isShown);
            });

            document.addEventListener('click', () => {
                dropdownMenu.classList.remove('show');
                userBtn.setAttribute('aria-expanded', 'false');
            });
        }

        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                logoutUser();
            });
        }
    } else {
        // Guest user
        navActions.innerHTML = `
            ${themeToggleHtml}
            <a href="login.html" class="btn btn-outline btn-sm">
                <i class="fas fa-sign-in-alt"></i> Login
            </a>
            <a href="register.html" class="btn btn-primary btn-sm">
                <i class="fas fa-user-plus"></i> Get Started
            </a>
            <button class="mobile-nav-toggle" aria-label="Toggle navigation menu" aria-expanded="false">
                <i class="fas fa-bars"></i>
            </button>
        `;
    }

    // Re-bind theme button & mobile toggle
    const themeBtn = navActions.querySelector('.theme-toggle-btn');
    if (themeBtn) {
        themeBtn.addEventListener('click', toggleTheme);
        const currentTheme = localStorage.getItem(STORAGE_KEYS.THEME) || 'light';
        updateThemeToggles(currentTheme);
    }

    const mobileToggle = navActions.querySelector('.mobile-nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener('click', () => {
            const isOpen = navMenu.classList.toggle('open');
            mobileToggle.innerHTML = isOpen 
                ? '<i class="fas fa-times"></i>' 
                : '<i class="fas fa-bars"></i>';
        });
    }
}

/**
 * Global interactions: search bars, newsletter, smooth scrolling
 */
function initGlobalEvents() {
    // Hero course search handler
    const heroSearchForm = document.getElementById('heroSearchForm');
    const heroSearchInput = document.getElementById('heroSearchInput');

    if (heroSearchForm && heroSearchInput) {
        heroSearchForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const query = heroSearchInput.value.trim();
            if (query) {
                window.location.href = `courses.html?search=${encodeURIComponent(query)}`;
            } else {
                window.location.href = 'courses.html';
            }
        });
    }

    // Newsletter subscription form
    const newsletterForms = document.querySelectorAll('.newsletter-form');
    newsletterForms.forEach(form => {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = form.querySelector('input[type="email"]');
            if (input && input.value) {
                showToast(`Thank you for subscribing with ${input.value}! Weekly insights will arrive in your inbox.`, 'success');
                input.value = '';
            }
        });
    });
}
