/**
 * THIRAN (திறன்) - Student Dashboard & Profile Controller
 * Manages personalized dashboard analytics, weekly progress chart, recent enrollments, and profile updating.
 */

document.addEventListener('DOMContentLoaded', () => {
    initDashboardSidebar();

    // Check if on student dashboard
    if (document.getElementById('dashboardMainView')) {
        initDashboardView();
    }

    // Check if on student profile page
    if (document.getElementById('profileMainView')) {
        initProfileView();
    }
});

/**
 * Mobile sidebar drawer toggle and overlay
 */
function initDashboardSidebar() {
    const sidebar = document.querySelector('.dashboard-sidebar');
    const toggleBtn = document.querySelector('.mobile-sidebar-toggle-btn');
    const overlay = document.querySelector('.sidebar-overlay');
    const logoutBtns = document.querySelectorAll('.sidebar-logout-btn');

    // Immediately render authenticated user in sidebar
    const currentUser = getCurrentUser();
    if (currentUser) {
        renderSidebarUser(currentUser);
    }

    if (toggleBtn && sidebar && overlay) {
        toggleBtn.addEventListener('click', () => {
            sidebar.classList.add('mobile-open');
            overlay.classList.add('mobile-open');
        });

        overlay.addEventListener('click', () => {
            sidebar.classList.remove('mobile-open');
            overlay.classList.remove('mobile-open');
        });
    }

    logoutBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            logoutUser();
        });
    });
}

/**
 * ==========================================================================
 * DASHBOARD VIEW (dashboard.html)
 * ==========================================================================
 */
function initDashboardView() {
    // Route Protection: Redirect unauthenticated users to login
    if (typeof requireAuth === 'function' && !requireAuth('login.html')) {
        return;
    }

    const currentUser = getCurrentUser();
    if (!currentUser) {
        window.location.href = 'login.html?redirect=dashboard.html';
        return;
    }

    // Render sidebar user info dynamically
    renderSidebarUser(currentUser);

    // Update greeting & time of day
    renderGreeting(currentUser);

    // Render 4 Analytics Cards
    renderAnalyticsCards(currentUser);

    // Render Continue Learning Widget
    renderContinueLearning(currentUser);

    // Render Weekly Activity Bar Chart
    renderWeeklyChart(currentUser);

    // Render Recently Enrolled Courses
    renderRecentEnrollments(currentUser);

    // Render Recommended Courses
    renderRecommendedCourses();

    // Render Community Blogs (MongoDB Atlas Powered)
    initCommunityBlogs(currentUser);

    // Dynamic session verification & MongoDB profile synchronization (Module 05)
    if (typeof verifyUserSession === 'function') {
        verifyUserSession().then(syncedUser => {
            if (syncedUser) {
                renderSidebarUser(syncedUser);
                renderGreeting(syncedUser);
            }
        });
    }
}

/**
 * Render sidebar user profile (name, avatar, and role) dynamically
 */
function renderSidebarUser(user) {
    if (!user) return;
    const displayName = user.name || user.full_name || 'Student';
    const avatarUrl = user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=087E8B&color=fff`;

    // 1. Update elements by ID
    const sidebarNameEl = document.getElementById('sidebarUserName');
    const sidebarAvatarEl = document.getElementById('sidebarUserAvatar');

    if (sidebarNameEl) {
        sidebarNameEl.textContent = displayName;
    }
    if (sidebarAvatarEl) {
        sidebarAvatarEl.src = avatarUrl;
        sidebarAvatarEl.alt = displayName;
    }

    // 2. Also update any elements with class .sidebar-user-name or .sidebar-avatar in sidebar
    const allSidebarNames = document.querySelectorAll('.dashboard-sidebar .sidebar-user-name');
    allSidebarNames.forEach(el => {
        el.textContent = displayName;
    });

    const allSidebarAvatars = document.querySelectorAll('.dashboard-sidebar .sidebar-avatar');
    allSidebarAvatars.forEach(el => {
        el.src = avatarUrl;
        el.alt = displayName;
    });
}

function renderGreeting(user) {
    const greetingEl = document.getElementById('dashboardGreeting');
    const subtitleEl = document.getElementById('dashboardSubtitle');
    
    if (greetingEl) {
        const hour = new Date().getHours();
        let timeGreeting = 'Good morning';
        if (hour >= 12 && hour < 17) timeGreeting = 'Good afternoon';
        else if (hour >= 17) timeGreeting = 'Good evening';

        const fullName = user.name || user.full_name || 'Student';
        const firstName = fullName.trim().split(/\s+/)[0] || 'Student';

        greetingEl.innerHTML = `${timeGreeting}, ${firstName}! 👋`;
    }

    if (subtitleEl) {
        subtitleEl.textContent = 'Track your courses, finish your daily target, and unlock your potential with THIRAN.';
    }
}

function renderAnalyticsCards(user) {
    const analytics = getUserAnalytics(user.id);

    const enrolledEl = document.getElementById('statEnrolledCount');
    const completedEl = document.getElementById('statCompletedCount');
    const hoursEl = document.getElementById('statHoursLearned');
    const progressEl = document.getElementById('statAvgProgress');

    if (enrolledEl) enrolledEl.textContent = analytics.enrolledCount;
    if (completedEl) completedEl.textContent = analytics.completedCount;
    if (hoursEl) hoursEl.textContent = `${analytics.totalHours} hrs`;
    if (progressEl) progressEl.textContent = `${analytics.avgProgress}%`;
}

function renderContinueLearning(user) {
    const container = document.getElementById('continueLearningContainer');
    if (!container) return;

    const enrollments = getUserEnrollments(user.id);
    const inProgress = enrollments.filter(e => !e.isCompleted && e.progressPercent < 100);

    if (inProgress.length === 0 && enrollments.length > 0) {
        // All enrolled are completed
        const last = enrollments[0];
        const course = getCourseById(last.courseId);
        if (!course) return;

        container.innerHTML = `
            <div class="continue-course-card" style="border-left: 4px solid var(--success);">
                <img src="${course.thumbnail}" alt="${course.title}" class="continue-course-thumb">
                <div class="continue-course-info">
                    <div>
                        <span class="badge badge-success" style="margin-bottom: 0.35rem;">Course Completed! 🎓</span>
                        <h4 class="continue-course-title">${course.title}</h4>
                        <p class="continue-lesson-name">You have completed all lessons in this course.</p>
                    </div>
                    <div style="display: flex; gap: 0.5rem; margin-top: 0.5rem;">
                        <a href="my-learning.html?id=${course.id}" class="btn btn-secondary btn-sm">
                            <i class="fas fa-redo"></i> Review Course
                        </a>
                        <a href="courses.html" class="btn btn-primary btn-sm">
                            <i class="fas fa-plus"></i> Explore More
                        </a>
                    </div>
                </div>
            </div>
        `;
        return;
    }

    if (enrollments.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 2rem 1rem; color: var(--text-secondary);">
                <p style="margin-bottom: 1rem;">You have not enrolled in any courses yet.</p>
                <a href="courses.html" class="btn btn-primary btn-sm">
                    <i class="fas fa-compass"></i> Explore Courses Catalog
                </a>
            </div>
        `;
        return;
    }

    // Pick top in-progress course
    const activeEnrollment = inProgress[0];
    const course = getCourseById(activeEnrollment.courseId);
    if (!course) return;

    // Find lesson title
    let lessonTitle = 'Continue with your next lesson';
    if (activeEnrollment.lastAccessedLessonId && course.modules) {
        course.modules.forEach(m => {
            const found = m.lessons.find(l => l.id === activeEnrollment.lastAccessedLessonId);
            if (found) lessonTitle = found.title;
        });
    }

    container.innerHTML = `
        <div class="continue-course-card">
            <img src="${course.thumbnail}" alt="${course.title}" class="continue-course-thumb">
            <div class="continue-course-info">
                <div>
                    <h4 class="continue-course-title">${course.title}</h4>
                    <p class="continue-lesson-name"><i class="fas fa-play" style="font-size: 0.75rem; color: var(--primary-teal);"></i> ${lessonTitle}</p>
                </div>
                <div class="progress-container">
                    <div class="progress-header">
                        <span>Overall Progress</span>
                        <span>${activeEnrollment.progressPercent}%</span>
                    </div>
                    <div class="progress-bar-track">
                        <div class="progress-bar-fill" style="width: ${activeEnrollment.progressPercent}%"></div>
                    </div>
                </div>
                <div style="margin-top: 0.75rem;">
                    <a href="my-learning.html?id=${course.id}" class="btn btn-primary btn-sm">
                        <i class="fas fa-play"></i> Resume Learning
                    </a>
                </div>
            </div>
        </div>
    `;
}

function renderWeeklyChart(user) {
    const chartContainer = document.getElementById('weeklyChartContainer');
    if (!chartContainer) return;

    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const hours = user.weeklyHours || [2.5, 3.5, 1.8, 4.0, 5.2, 3.0, 4.5];
    const maxHour = Math.max(...hours, 6);

    chartContainer.innerHTML = days.map((day, idx) => {
        const h = hours[idx] || 0;
        const heightPct = Math.min(100, Math.round((h / maxHour) * 100));
        return `
            <div class="chart-bar-col" title="${day}: ${h} hours of learning">
                <div class="chart-bar-fill-wrap">
                    <div class="chart-bar-fill" style="height: ${heightPct}%"></div>
                </div>
                <span class="chart-day-label">${day}</span>
            </div>
        `;
    }).join('');
}

function renderRecentEnrollments(user) {
    const listContainer = document.getElementById('recentEnrollmentsList');
    if (!listContainer) return;

    const enrollments = getUserEnrollments(user.id);
    if (enrollments.length === 0) {
        listContainer.innerHTML = `<p style="color: var(--text-secondary); padding: 1rem 0;">No enrolled courses found.</p>`;
        return;
    }

    listContainer.innerHTML = enrollments.slice(0, 4).map(e => {
        const course = getCourseById(e.courseId);
        if (!course) return '';

        const statusTag = e.isCompleted || e.progressPercent >= 100
            ? `<span class="badge badge-success">Completed</span>`
            : `<span class="badge badge-primary">${e.progressPercent}% In Progress</span>`;

        return `
            <div style="display: flex; align-items: center; justify-content: space-between; padding: 0.85rem 0; border-bottom: 1px solid var(--border-light); gap: 1rem;">
                <div style="display: flex; align-items: center; gap: 0.85rem;">
                    <img src="${course.thumbnail}" alt="${course.title}" style="width: 48px; height: 38px; border-radius: var(--radius-sm); object-fit: cover;">
                    <div>
                        <a href="course-details.html?id=${course.id}" style="font-weight: 600; font-size: 0.92rem; color: var(--text-main); display: block;">
                            ${course.title}
                        </a>
                        <span style="font-size: 0.78rem; color: var(--text-secondary);">${course.instructor.name} • ${course.duration}</span>
                    </div>
                </div>
                <div style="display: flex; align-items: center; gap: 0.75rem;">
                    ${statusTag}
                    <a href="my-learning.html?id=${course.id}" class="btn btn-outline btn-sm" style="padding: 0.35rem 0.75rem; font-size: 0.8rem;">
                        <i class="fas fa-arrow-right"></i>
                    </a>
                </div>
            </div>
        `;
    }).join('');
}

function renderRecommendedCourses() {
    const container = document.getElementById('recommendedCoursesContainer');
    if (!container) return;

    const courses = getCourses();
    const recommended = courses.slice(2, 5); // Pick 3 high-impact courses

    container.innerHTML = recommended.map(course => `
        <div class="course-card" style="box-shadow: none;">
            <div class="course-card-thumb-wrap" style="height: 150px;">
                <img src="${course.thumbnail}" alt="${course.title}" class="course-card-img">
                <span class="course-level-pill">${course.level}</span>
            </div>
            <div class="course-card-body" style="padding: 1rem;">
                <span class="course-category-meta" style="font-size: 0.72rem;">${course.category}</span>
                <h4 style="font-size: 0.95rem; font-weight: 700; margin-bottom: 0.4rem; line-height: 1.3;">
                    <a href="course-details.html?id=${course.id}">${course.title}</a>
                </h4>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-top: auto; padding-top: 0.5rem;">
                    <span style="font-weight: 700; color: var(--primary-teal); font-size: 1rem;">
                        ${course.isFree ? 'Free' : `₹${course.price.toLocaleString('en-IN')}`}
                    </span>
                    <a href="course-details.html?id=${course.id}" class="btn btn-primary btn-sm" style="padding: 0.3rem 0.7rem; font-size: 0.78rem;">
                        View Details
                    </a>
                </div>
            </div>
        </div>
    `).join('');
}

/**
 * ==========================================================================
 * PROFILE VIEW (profile.html)
 * ==========================================================================
 */
function initProfileView() {
    // Route Protection: Redirect unauthenticated users to login
    if (typeof requireAuth === 'function' && !requireAuth('login.html')) {
        return;
    }

    const currentUser = getCurrentUser();
    if (!currentUser) {
        window.location.href = 'login.html?redirect=profile.html';
        return;
    }

    renderSidebarUser(currentUser);
    renderProfileCard(currentUser);
    initProfileForm(currentUser);
    initPasswordForm(currentUser);
    initResetDataButton();

    // Dynamic user profile sync with MongoDB Atlas (Module 05)
    if (typeof verifyUserSession === 'function') {
        verifyUserSession().then(syncedUser => {
            if (syncedUser) {
                renderSidebarUser(syncedUser);
                renderProfileCard(syncedUser);
            }
        });
    }
}

function renderProfileCard(user) {
    const avatarImg = document.getElementById('profileAvatarImg');
    const nameEl = document.getElementById('profileStudentName');
    const emailEl = document.getElementById('profileStudentEmail');
    const roleEl = document.getElementById('profileStudentRole');
    const joinedEl = document.getElementById('profileJoinedDate');

    const statEnrolled = document.getElementById('profileStatEnrolled');
    const statCompleted = document.getElementById('profileStatCompleted');
    const statHours = document.getElementById('profileStatHours');

    const displayName = user.name || user.full_name || 'Student';
    const avatarUrl = user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=087E8B&color=fff`;

    if (avatarImg) avatarImg.src = avatarUrl;
    if (nameEl) nameEl.textContent = displayName;
    if (emailEl) emailEl.textContent = user.email || '';
    if (roleEl) roleEl.textContent = user.role || 'Student';
    if (joinedEl) joinedEl.textContent = `Member since ${user.joinedDate || '2026'}`;

    const analytics = getUserAnalytics(user.id);
    if (statEnrolled) statEnrolled.textContent = analytics.enrolledCount;
    if (statCompleted) statCompleted.textContent = analytics.completedCount;
    if (statHours) statHours.textContent = analytics.totalHours;

    // Fill form fields
    const nameInput = document.getElementById('profileInputName');
    const emailInput = document.getElementById('profileInputEmail');
    const phoneInput = document.getElementById('profileInputPhone');
    const bioInput = document.getElementById('profileInputBio');

    if (nameInput) nameInput.value = displayName;
    if (emailInput) emailInput.value = user.email || '';
    if (phoneInput) phoneInput.value = user.phone || '';
    if (bioInput) bioInput.value = user.bio || '';
}

function initProfileForm(user) {
    const profileForm = document.getElementById('editProfileForm');
    if (!profileForm) return;

    profileForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const nameInput = document.getElementById('profileInputName');
        const phoneInput = document.getElementById('profileInputPhone');
        const bioInput = document.getElementById('profileInputBio');

        const newName = nameInput.value.trim();
        if (!newName) {
            showToast('Please provide your full name.', 'warning');
            return;
        }

        const success = updateUserProfile({
            name: newName,
            phone: phoneInput.value.trim(),
            bio: bioInput.value.trim()
        });

        if (success) {
            showToast('Profile information updated successfully! ✨', 'success');
            const updated = getCurrentUser();
            renderProfileCard(updated);
            renderSidebarUser(updated);
            // Refresh navbar badge
            if (typeof initNavbarAuth === 'function') {
                initNavbarAuth();
            }
        }
    });

    // Avatar selector button click simulation
    const avatarEditBtn = document.getElementById('profileAvatarEditBtn');
    if (avatarEditBtn) {
        avatarEditBtn.addEventListener('click', () => {
            const avatarPresets = [
                'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80',
                'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=250&q=80',
                'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=250&q=80',
                'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
                `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || user.full_name || 'Student')}&background=087E8B&color=fff&size=200`
            ];

            // Pick next avatar in rotation
            const currentIdx = avatarPresets.indexOf(user.avatar);
            const nextAvatar = avatarPresets[(currentIdx + 1) % avatarPresets.length];
            updateUserProfile({ avatar: nextAvatar });
            const updated = getCurrentUser();
            renderProfileCard(updated);
            renderSidebarUser(updated);
            if (typeof initNavbarAuth === 'function') initNavbarAuth();
            showToast('Updated student profile avatar picture!', 'info', 2000);
        });
    }
}

function initPasswordForm(user) {
    const passwordForm = document.getElementById('changePasswordForm');
    if (!passwordForm) return;

    passwordForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const currentPassInput = document.getElementById('currentPassword');
        const newPassInput = document.getElementById('newPassword');
        const confirmPassInput = document.getElementById('confirmNewPassword');

        const currentPass = currentPassInput.value;
        const newPass = newPassInput.value;
        const confirmPass = confirmPassInput.value;

        if (currentPass !== user.password) {
            showToast('Your current password does not match.', 'error');
            return;
        }

        if (newPass.length < 6) {
            showToast('New password must be at least 6 characters long.', 'warning');
            return;
        }

        if (newPass !== confirmPass) {
            showToast('New password and confirm password do not match.', 'error');
            return;
        }

        updateUserProfile({ password: newPass });
        showToast('Password updated successfully! Keep it safe.', 'success');
        passwordForm.reset();
    });
}

function initResetDataButton() {
    const resetBtn = document.getElementById('resetDemoDataBtn');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            if (confirm('Reset all demo data (courses, progress, enrollments) to default?')) {
                resetDemoData();
            }
        });
    }
}

/**
 * ==========================================================================
 * COMMUNITY BLOGS CONTROLLER (MongoDB Atlas Integration)
 * Complete CRUD: Create, Read, Update, Delete
 * ==========================================================================
 */
const BLOG_API_URL = THIRAN_CONFIG.BLOG_API_URL;

function initCommunityBlogs(currentUser) {
    const blogsSection = document.getElementById('communityBlogsSection');
    if (!blogsSection) return;

    const listContainer = document.getElementById('blogsListContainer');
    const loadingSpinner = document.getElementById('blogsLoadingSpinner');
    const scopeFilter = document.getElementById('blogScopeFilter');
    const categoryFilter = document.getElementById('blogCategoryFilter');
    const searchInput = document.getElementById('blogSearchInput');
    const btnOpenModal = document.getElementById('btnOpenCreateBlogModal');
    const blogModal = document.getElementById('blogModal');
    const btnCloseModal = document.getElementById('btnCloseBlogModal');
    const btnCancelModal = document.getElementById('btnCancelBlogModal');
    const blogForm = document.getElementById('blogPostForm');
    const modalTitle = document.getElementById('blogModalTitle');
    const blogEditIdInput = document.getElementById('blogEditId');
    const blogTitleInput = document.getElementById('blogInputTitle');
    const blogCategoryInput = document.getElementById('blogInputCategory');
    const blogContentInput = document.getElementById('blogInputContent');
    const blogIsPrivateInput = document.getElementById('blogInputIsPrivate');

    // Detail Modal Elements
    const detailModal = document.getElementById('blogDetailModal');
    const btnCloseDetail = document.getElementById('btnCloseBlogDetailModal');
    const btnCloseDetailBottom = document.getElementById('btnCloseBlogDetailBottom');

    // Fetch and render initial blogs
    fetchAndRenderBlogs();

    // Deep linking: Open article directly if ?blogId=... query parameter is in URL
    const urlParams = new URLSearchParams(window.location.search);
    const targetBlogId = urlParams.get('blogId');
    if (targetBlogId) {
        openBlogDetails(targetBlogId.trim());
    }

    // Search blogs by title (Module 04: Real-time dynamic search)
    let searchDebounceTimer = null;
    if (searchInput) {
        searchInput.addEventListener('input', () => {
            clearTimeout(searchDebounceTimer);
            searchDebounceTimer = setTimeout(() => {
                const cat = categoryFilter ? categoryFilter.value : 'All';
                fetchAndRenderBlogs(cat, searchInput.value.trim());
            }, 250);
        });
    }

    // Filter by Scope (Module 05: All Community Blogs vs My Articles Only)
    if (scopeFilter) {
        scopeFilter.addEventListener('change', () => {
            const cat = categoryFilter ? categoryFilter.value : 'All';
            const query = searchInput ? searchInput.value.trim() : '';
            fetchAndRenderBlogs(cat, query);
        });
    }

    // Filter by Category (Module 04: Category filter combined with search)
    if (categoryFilter) {
        categoryFilter.addEventListener('change', () => {
            const query = searchInput ? searchInput.value.trim() : '';
            fetchAndRenderBlogs(categoryFilter.value, query);
        });
    }

    // Open Create Modal
    if (btnOpenModal) {
        btnOpenModal.addEventListener('click', () => {
            blogEditIdInput.value = '';
            blogForm.reset();
            if (blogIsPrivateInput) blogIsPrivateInput.checked = false;
            modalTitle.innerHTML = '<i class="fas fa-pen-fancy" style="color: var(--primary-teal);"></i> <span>Create New Blog Post</span>';
            document.getElementById('btnSubmitBlogPost').innerHTML = '<i class="fas fa-paper-plane"></i> Publish to MongoDB';
            blogModal.style.display = 'flex';
        });
    }

    // Close Modals
    const closeBlogModal = () => { blogModal.style.display = 'none'; };
    if (btnCloseModal) btnCloseModal.addEventListener('click', closeBlogModal);
    if (btnCancelModal) btnCancelModal.addEventListener('click', closeBlogModal);
    if (blogModal) {
        blogModal.addEventListener('click', (e) => {
            if (e.target === blogModal) closeBlogModal();
        });
    }

    const closeDetailModal = () => { detailModal.style.display = 'none'; };
    if (btnCloseDetail) btnCloseDetail.addEventListener('click', closeDetailModal);
    if (btnCloseDetailBottom) btnCloseDetailBottom.addEventListener('click', closeDetailModal);
    if (detailModal) {
        detailModal.addEventListener('click', (e) => {
            if (e.target === detailModal) closeDetailModal();
        });
    }

    // Form Submit (Create or Update)
    if (blogForm) {
        blogForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const token = (typeof getAuthToken === 'function' ? getAuthToken() : null) || localStorage.getItem('thiran_auth_token');
            if (!token) {
                showToast('Please log in again to publish blogs.', 'warning');
                return;
            }

            const isEdit = Boolean(blogEditIdInput.value);
            const endpoint = isEdit ? `${BLOG_API_URL}/${blogEditIdInput.value}` : BLOG_API_URL;
            const method = isEdit ? 'PUT' : 'POST';

            const payload = {
                title: blogTitleInput.value.trim(),
                category: blogCategoryInput.value,
                content: blogContentInput.value.trim(),
                isPrivate: blogIsPrivateInput ? blogIsPrivateInput.checked : false
            };

            const submitBtn = document.getElementById('btnSubmitBlogPost');
            const originalBtnHtml = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';

            try {
                const response = await fetch(endpoint, {
                    method,
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(payload)
                });

                const data = await response.json();

                if (response.ok && data.success) {
                    showToast(isEdit ? 'Blog post updated in MongoDB!' : 'Blog post published to MongoDB Atlas!', 'success');
                    closeBlogModal();
                    fetchAndRenderBlogs(categoryFilter ? categoryFilter.value : 'All', searchInput ? searchInput.value.trim() : '');
                } else {
                    showToast(data.message || 'Failed to save blog post.', 'error');
                }
            } catch (err) {
                console.error('[Blog Save Error]', err);
                showToast('Failed to connect to backend API: ' + err.message, 'error');
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHtml;
            }
        });
    }

    // Helper: Fetch and render blogs from MongoDB (Supports User-Specific / My Blogs filter)
    async function fetchAndRenderBlogs(category = 'All', search = '') {
        if (!listContainer) return;
        if (loadingSpinner) loadingSpinner.style.display = 'block';

        const isMyBlogs = scopeFilter && scopeFilter.value === 'my';
        let url = isMyBlogs ? `${BLOG_API_URL}/my-blogs` : BLOG_API_URL;
        const queryParams = [];
        if (category && category !== 'All') {
            queryParams.push(`category=${encodeURIComponent(category)}`);
        }
        if (search && search.trim()) {
            queryParams.push(`search=${encodeURIComponent(search.trim())}`);
        }
        if (queryParams.length > 0) {
            url += `?${queryParams.join('&')}`;
        }

        const token = (typeof getAuthToken === 'function' ? getAuthToken() : null) || localStorage.getItem('thiran_auth_token');
        const reqHeaders = {};
        if (token) {
            reqHeaders['Authorization'] = `Bearer ${token}`;
        }

        try {
            const res = await fetch(url, { headers: reqHeaders });
            const data = await res.json();

            if (res.ok && data.success) {
                renderBlogCards(data.blogs || [], search, category);
            } else {
                listContainer.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 2rem; color: var(--text-secondary);">
                    <i class="fas fa-exclamation-circle" style="font-size: 1.5rem; color: var(--warning); margin-bottom: 0.5rem;"></i>
                    <p>${data.message || 'Unable to retrieve blogs at this time.'}</p>
                </div>`;
            }
        } catch (err) {
            console.warn('[Fetch Blogs Warning] Backend API offline or unreachable:', err.message);
            listContainer.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 2rem; color: var(--text-secondary); background: var(--surface-hover); border-radius: var(--radius-md);">
                <i class="fas fa-database" style="font-size: 1.5rem; color: var(--primary-teal); margin-bottom: 0.5rem;"></i>
                <p>MongoDB Backend is currently unreachable. Please check your backend connection to view community articles.</p>
            </div>`;
        } finally {
            if (loadingSpinner) loadingSpinner.style.display = 'none';
        }
    }

    // Helper: Safely decode JWT token payload without external libraries
    function getDecodedJwtToken() {
        const token = (typeof getAuthToken === 'function' ? getAuthToken() : null) || localStorage.getItem('thiran_auth_token');
        if (!token) return null;
        try {
            const parts = token.split('.');
            if (parts.length === 3) {
                const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
                const jsonPayload = decodeURIComponent(atob(base64).split('').map(c => {
                    return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
                }).join(''));
                return JSON.parse(jsonPayload);
            }
        } catch (_) {}
        return null;
    }

    // Helper: Render array of blogs as cards
    function renderBlogCards(blogs, currentSearch = '', currentCategory = 'All') {
        if (!blogs || blogs.length === 0) {
            if (currentSearch && currentSearch.trim()) {
                listContainer.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 3rem 1rem; color: var(--text-secondary); background: var(--surface-hover); border-radius: var(--radius-md); border: 1px dashed var(--border-color);">
                    <i class="fas fa-search" style="font-size: 2rem; color: var(--primary-teal); margin-bottom: 0.75rem;"></i>
                    <h4 style="font-size: 1.05rem; font-weight: 600; color: var(--text-main); margin-bottom: 0.35rem;">No Matching Articles Found</h4>
                    <p style="font-size: 0.85rem; max-width: 450px; margin: 0 auto 1.25rem;">No blog posts matched your search <strong>"${escapeHtml(currentSearch)}"</strong>${currentCategory && currentCategory !== 'All' ? ` in category <strong>"${escapeHtml(currentCategory)}"</strong>` : ''}.</p>
                    <button class="btn btn-outline btn-sm" id="btnClearBlogSearch">
                        <i class="fas fa-times"></i> Clear Search & Filters
                    </button>
                </div>`;
                const btnClear = document.getElementById('btnClearBlogSearch');
                if (btnClear) {
                    btnClear.addEventListener('click', () => {
                        if (searchInput) searchInput.value = '';
                        if (categoryFilter) categoryFilter.value = 'All';
                        fetchAndRenderBlogs('All', '');
                    });
                }
                return;
            }

            listContainer.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 3rem 1rem; color: var(--text-secondary); background: var(--surface-hover); border-radius: var(--radius-md); border: 1px dashed var(--border-color);">
                <i class="fas fa-feather" style="font-size: 2rem; color: var(--primary-teal); margin-bottom: 0.75rem;"></i>
                <h4 style="font-size: 1.05rem; font-weight: 600; color: var(--text-main); margin-bottom: 0.35rem;">No Articles in This Category Yet</h4>
                <p style="font-size: 0.85rem; max-width: 400px; margin: 0 auto 1.25rem;">Be the first student or instructor to publish a technical article or study note to MongoDB Atlas!</p>
                <button class="btn btn-primary btn-sm" onclick="document.getElementById('btnOpenCreateBlogModal').click()">
                    <i class="fas fa-pen"></i> Write First Article
                </button>
            </div>`;
            return;
        }

        const activeUser = (typeof getCurrentUser === 'function' ? getCurrentUser() : null) || currentUser || {};
        const decodedToken = getDecodedJwtToken() || {};

        // Collect all possible identifier representations for the current user
        const currentUserId = (
            decodedToken.id ||
            decodedToken._id ||
            decodedToken.userId ||
            activeUser.id ||
            activeUser._id ||
            ''
        ).toString().trim();

        const currentUserEmail = (
            decodedToken.email ||
            activeUser.email ||
            ''
        ).toString().trim().toLowerCase();

        const currentUserRole = (
            decodedToken.role ||
            activeUser.role ||
            'student'
        ).toString().trim().toLowerCase();

        listContainer.innerHTML = blogs.map(blog => {
            const blogId = blog.id || blog._id;
            const authorName = blog.author_name || (blog.author && blog.author.name) || 'Anonymous';
            const authorRole = blog.author_role || (blog.author && blog.author.role) || 'Student';

            // Extract author ID reliably from object, string, or number
            let authorId = '';
            if (blog.author_id !== undefined && blog.author_id !== null) {
                authorId = typeof blog.author_id === 'object'
                    ? (blog.author_id._id || blog.author_id.id || '').toString()
                    : blog.author_id.toString();
            } else if (blog.author !== undefined && blog.author !== null) {
                authorId = typeof blog.author === 'object'
                    ? (blog.author._id || blog.author.id || '').toString()
                    : blog.author.toString();
            } else if (blog.user_id !== undefined && blog.user_id !== null) {
                authorId = typeof blog.user_id === 'object'
                    ? (blog.user_id._id || blog.user_id.id || '').toString()
                    : blog.user_id.toString();
            }
            authorId = authorId.trim();

            // Extract author email safely
            let authorEmail = '';
            if (blog.author_email) {
                authorEmail = blog.author_email.toString().trim().toLowerCase();
            } else if (blog.author && typeof blog.author === 'object' && blog.author.email) {
                authorEmail = blog.author.email.toString().trim().toLowerCase();
            } else if (blog.user && typeof blog.user === 'object' && blog.user.email) {
                authorEmail = blog.user.email.toString().trim().toLowerCase();
            }

            // Determine author / admin ownership strictly by verified user ID or admin role
            const isIdMatch = Boolean(currentUserId && authorId && (currentUserId.toLowerCase() === authorId.toLowerCase()));
            const isAdmin = currentUserRole === 'admin';
            const isOwner = Boolean(isIdMatch || isAdmin);
            const createdDate = new Date(blog.createdAt || blog.created_at || Date.now()).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
            });
            const contentSnippet = (blog.content || '').substring(0, 115) + (blog.content && blog.content.length > 115 ? '...' : '');

            return `
            <div class="dashboard-panel-card" style="display: flex; flex-direction: column; justify-content: space-between; border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1.25rem; transition: transform 0.2s ease, box-shadow 0.2s ease; background: var(--card-bg);" onmouseenter="this.style.boxShadow='var(--shadow-md)'; this.style.borderColor='var(--primary-teal)'" onmouseleave="this.style.boxShadow='none'; this.style.borderColor='var(--border-color)'">
                <div>
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.65rem;">
                        <div style="display: flex; align-items: center; gap: 0.4rem; flex-wrap: wrap;">
                            <span style="font-size: 0.72rem; background: rgba(8, 126, 139, 0.1); color: var(--primary-teal); padding: 0.2rem 0.55rem; border-radius: 99px; font-weight: 600;">
                                ${escapeHtml(blog.category || 'General')}
                            </span>
                            ${(blog.isPrivate || blog.is_private) ? `
                            <span style="font-size: 0.7rem; background: rgba(220, 38, 38, 0.12); color: #DC2626; padding: 0.18rem 0.5rem; border-radius: 99px; font-weight: 600; display: inline-flex; align-items: center; gap: 0.25rem;">
                                <i class="fas fa-lock" style="font-size: 0.65rem;"></i> Private
                            </span>
                            ` : ''}
                        </div>
                        <span style="font-size: 0.75rem; color: var(--text-secondary);">${createdDate}</span>
                    </div>
                    <h4 style="font-size: 1.05rem; font-weight: 700; color: var(--text-main); margin-bottom: 0.5rem; line-height: 1.35;">
                        ${escapeHtml(blog.title)}
                    </h4>
                    <p style="font-size: 0.85rem; color: var(--text-secondary); line-height: 1.5; margin-bottom: 1rem;">
                        ${escapeHtml(contentSnippet)}
                    </p>
                </div>

                <div style="border-top: 1px solid var(--border-color); padding-top: 0.85rem; margin-top: auto;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
                        <div style="display: flex; align-items: center; gap: 0.5rem;">
                            <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(authorName)}&background=087E8B&color=fff&size=80" alt="${escapeHtml(authorName)}" style="width: 26px; height: 26px; border-radius: 50%; object-fit: cover;">
                            <span style="font-size: 0.82rem; font-weight: 600; color: var(--text-main);">${escapeHtml(authorName)}</span>
                        </div>
                        <span style="font-size: 0.72rem; color: var(--text-secondary); text-transform: capitalize;">${escapeHtml(authorRole)}</span>
                    </div>

                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <button class="btn btn-outline btn-sm btn-read-blog" data-id="${blogId}" style="font-size: 0.78rem; padding: 0.35rem 0.75rem;">
                            <i class="fas fa-book-open"></i> Read Article
                        </button>

                        ${isOwner ? `
                        <div style="display: flex; gap: 0.4rem;">
                            <button class="btn btn-sm btn-edit-blog" data-id="${blogId}" style="font-size: 0.75rem; padding: 0.35rem 0.6rem; background: var(--surface-hover); color: var(--primary-teal); border: 1px solid var(--border-color);" title="Edit blog">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-delete-blog" data-id="${blogId}" style="font-size: 0.75rem; padding: 0.35rem 0.6rem; background: var(--surface-hover); color: var(--danger); border: 1px solid var(--border-color);" title="Delete blog">
                                <i class="fas fa-trash-alt"></i>
                            </button>
                        </div>
                        ` : ''}
                    </div>
                </div>
            </div>
            `;
        }).join('');

        // Attach event listeners to card buttons
        listContainer.querySelectorAll('.btn-read-blog').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id') || btn.dataset.id;
                if (id) openBlogDetails(id.trim());
            });
        });

        listContainer.querySelectorAll('.btn-edit-blog').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id') || btn.dataset.id;
                if (id) openEditBlogModal(id.trim());
            });
        });

        listContainer.querySelectorAll('.btn-delete-blog').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id') || btn.dataset.id;
                if (id) deleteBlogPost(id.trim());
            });
        });
    }

    // Helper: Open blog detail view modal
    async function openBlogDetails(id) {
        if (!detailModal || !id) return;
        const cleanId = id.toString().trim();
        try {
            const token = (typeof getAuthToken === 'function' ? getAuthToken() : null) || localStorage.getItem('thiran_auth_token');
            const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
            const res = await fetch(`${BLOG_API_URL}/${cleanId}`, { headers });
            const data = await res.json();
            if (res.ok && data.success && data.blog) {
                const b = data.blog;
                document.getElementById('detailBlogTitle').textContent = b.title;
                document.getElementById('detailBlogCategory').textContent = b.category || 'General';
                document.getElementById('detailBlogDate').textContent = new Date(b.createdAt || b.created_at || Date.now()).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric'
                });

                // Private badge visibility
                const privateBadge = document.getElementById('detailBlogPrivateBadge');
                if (privateBadge) {
                    privateBadge.style.display = (b.isPrivate || b.is_private) ? 'inline-flex' : 'none';
                }

                const author = b.author_name || (b.author && b.author.name) || 'Anonymous';
                document.getElementById('detailBlogAuthorName').textContent = author;
                document.getElementById('detailBlogAuthorRole').textContent = (b.author_role || (b.author && b.author.role) || 'Student') + ' • THIRAN Community';
                document.getElementById('detailBlogAuthorAvatar').src = `https://ui-avatars.com/api/?name=${encodeURIComponent(author)}&background=087E8B&color=fff&size=100`;
                document.getElementById('detailBlogContent').textContent = b.content;

                // Ownership check for modal action buttons
                const activeUser = (typeof getCurrentUser === 'function' ? getCurrentUser() : null) || currentUser || {};
                const decodedToken = getDecodedJwtToken() || {};
                const currentUserId = (decodedToken.id || decodedToken._id || decodedToken.userId || activeUser.id || activeUser._id || '').toString().trim().toLowerCase();
                const currentUserEmail = (decodedToken.email || activeUser.email || '').toString().trim().toLowerCase();
                const currentUserName = (decodedToken.name || decodedToken.full_name || activeUser.name || activeUser.full_name || '').toString().trim().toLowerCase();
                const currentUserRole = (decodedToken.role || activeUser.role || 'student').toString().trim().toLowerCase();

                let authorId = (b.author_id || b.author || '').toString().trim().toLowerCase();
                let authorEmail = (b.author_email || '').toString().trim().toLowerCase();
                let authorNameLower = author.toString().trim().toLowerCase();

                // Ownership check for modal action buttons: strictly verified user ID or admin role
                const isIdMatch = Boolean(currentUserId && authorId && currentUserId === authorId);
                const isAdmin = currentUserRole === 'admin';
                const isOwner = Boolean(isIdMatch || isAdmin);

                const detailOwnerActions = document.getElementById('detailModalOwnerActions');
                const btnDetailEdit = document.getElementById('btnDetailEditBlog');
                const btnDetailDelete = document.getElementById('btnDetailDeleteBlog');

                if (detailOwnerActions) {
                    if (isOwner) {
                        detailOwnerActions.style.display = 'flex';
                        if (btnDetailEdit) {
                            btnDetailEdit.onclick = () => {
                                closeDetailModal();
                                openEditBlogModal(cleanId);
                            };
                        }
                        if (btnDetailDelete) {
                            btnDetailDelete.onclick = () => {
                                closeDetailModal();
                                deleteBlogPost(cleanId);
                            };
                        }
                    } else {
                        detailOwnerActions.style.display = 'none';
                    }
                }

                detailModal.style.display = 'flex';
            } else {
                showToast(data.message || 'Failed to fetch article details.', 'error');
            }
        } catch (err) {
            showToast('Error connecting to backend: ' + err.message, 'error');
        }
    }

    // Helper: Open edit blog modal
    async function openEditBlogModal(id) {
        try {
            const token = (typeof getAuthToken === 'function' ? getAuthToken() : null) || localStorage.getItem('thiran_auth_token');
            const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
            const res = await fetch(`${BLOG_API_URL}/${id}`, { headers });
            const data = await res.json();
            if (res.ok && data.success && data.blog) {
                const b = data.blog;
                blogEditIdInput.value = b.id || b._id;
                blogTitleInput.value = b.title;
                blogCategoryInput.value = b.category || 'General';
                blogContentInput.value = b.content;
                if (blogIsPrivateInput) {
                    blogIsPrivateInput.checked = Boolean(b.isPrivate || b.is_private);
                }
                modalTitle.innerHTML = '<i class="fas fa-edit" style="color: var(--primary-teal);"></i> <span>Edit Blog Post</span>';
                document.getElementById('btnSubmitBlogPost').innerHTML = '<i class="fas fa-save"></i> Save Changes to MongoDB';
                blogModal.style.display = 'flex';
            }
        } catch (err) {
            showToast('Failed to load blog for editing: ' + err.message, 'error');
        }
    }

    // Helper: Delete blog post
    async function deleteBlogPost(id) {
        if (!confirm('Are you sure you want to permanently delete this blog post from MongoDB Atlas?')) {
            return;
        }

        const token = (typeof getAuthToken === 'function' ? getAuthToken() : null) || localStorage.getItem('thiran_auth_token');
        if (!token) {
            showToast('Authentication token required to delete.', 'warning');
            return;
        }

        try {
            const res = await fetch(`${BLOG_API_URL}/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await res.json();
            if (res.ok && data.success) {
                showToast('Blog post deleted from MongoDB Atlas!', 'success');
                fetchAndRenderBlogs(categoryFilter ? categoryFilter.value : 'All', searchInput ? searchInput.value.trim() : '');
            } else {
                showToast(data.message || 'Failed to delete blog post.', 'error');
            }
        } catch (err) {
            showToast('Error deleting blog: ' + err.message, 'error');
        }
    }

    function escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}
