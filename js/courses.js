/**
 * THIRAN (திறன்) - Course Catalog & Details Controller
 * Handles course search, multi-filter criteria, syllabus expansion, and enrollment actions.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Check if on courses catalog page
    if (document.getElementById('coursesGrid')) {
        initCoursesCatalog();
    }

    // Check if on course details page
    if (document.getElementById('courseDetailsContainer')) {
        initCourseDetailsPage();
    }
});

/**
 * ==========================================================================
 * COURSES CATALOG PAGE LOGIC
 * ==========================================================================
 */
let allCourses = [];
let activeFilters = {
    search: '',
    category: 'all',
    level: 'all',
    price: 'all',
    sortBy: 'popular'
};

function initCoursesCatalog() {
    allCourses = getCourses();

    // Check URL parameters for search or category pre-filtering
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has('search')) {
        activeFilters.search = urlParams.get('search');
        const searchInput = document.getElementById('catalogSearchInput');
        if (searchInput) searchInput.value = activeFilters.search;
    }
    if (urlParams.has('category')) {
        activeFilters.category = urlParams.get('category');
    }

    initCategoryPills();
    initFilterDropdowns();
    initSearchInput();
    renderFilteredCourses();
}

/**
 * Search input with live debouncing
 */
function initSearchInput() {
    const searchInput = document.getElementById('catalogSearchInput');
    const searchForm = document.getElementById('catalogSearchForm');

    if (searchInput) {
        let debounceTimer;
        searchInput.addEventListener('input', (e) => {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
                activeFilters.search = e.target.value.trim();
                renderFilteredCourses();
            }, 250);
        });
    }

    if (searchForm) {
        searchForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (searchInput) {
                activeFilters.search = searchInput.value.trim();
                renderFilteredCourses();
            }
        });
    }
}

/**
 * Category filter pills
 */
function initCategoryPills() {
    const pillsContainer = document.getElementById('categoryPillsContainer');
    if (!pillsContainer) return;

    const pills = pillsContainer.querySelectorAll('.category-pill');
    pills.forEach(pill => {
        const cat = pill.dataset.category;
        if (cat === activeFilters.category) {
            pills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
        }

        pill.addEventListener('click', () => {
            pills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            activeFilters.category = cat;
            renderFilteredCourses();
        });
    });
}

/**
 * Filter dropdowns (Level, Price, Sorting)
 */
function initFilterDropdowns() {
    const levelSelect = document.getElementById('levelFilter');
    const priceSelect = document.getElementById('priceFilter');
    const sortSelect = document.getElementById('sortFilter');
    const resetBtn = document.getElementById('resetFiltersBtn');

    if (levelSelect) {
        levelSelect.addEventListener('change', (e) => {
            activeFilters.level = e.target.value;
            renderFilteredCourses();
        });
    }

    if (priceSelect) {
        priceSelect.addEventListener('change', (e) => {
            activeFilters.price = e.target.value;
            renderFilteredCourses();
        });
    }

    if (sortSelect) {
        sortSelect.addEventListener('change', (e) => {
            activeFilters.sortBy = e.target.value;
            renderFilteredCourses();
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            activeFilters = {
                search: '',
                category: 'all',
                level: 'all',
                price: 'all',
                sortBy: 'popular'
            };

            const searchInput = document.getElementById('catalogSearchInput');
            if (searchInput) searchInput.value = '';
            if (levelSelect) levelSelect.value = 'all';
            if (priceSelect) priceSelect.value = 'all';
            if (sortSelect) sortSelect.value = 'popular';

            const pills = document.querySelectorAll('.category-pill');
            pills.forEach(p => {
                p.classList.toggle('active', p.dataset.category === 'all');
            });

            renderFilteredCourses();
            showToast('All filters cleared', 'info', 1500);
        });
    }
}

/**
 * Render filtered course cards
 */
function renderFilteredCourses() {
    const grid = document.getElementById('coursesGrid');
    const resultsCount = document.getElementById('resultsCount');
    if (!grid) return;

    let filtered = [...allCourses];

    // Search filter (title, description, instructor)
    if (activeFilters.search) {
        const q = activeFilters.search.toLowerCase();
        filtered = filtered.filter(c => 
            c.title.toLowerCase().includes(q) ||
            c.description.toLowerCase().includes(q) ||
            c.category.toLowerCase().includes(q) ||
            c.instructor.name.toLowerCase().includes(q)
        );
    }

    // Category filter
    if (activeFilters.category && activeFilters.category !== 'all') {
        filtered = filtered.filter(c => c.category === activeFilters.category);
    }

    // Level filter
    if (activeFilters.level && activeFilters.level !== 'all') {
        filtered = filtered.filter(c => c.level.toLowerCase() === activeFilters.level.toLowerCase());
    }

    // Price filter
    if (activeFilters.price && activeFilters.price !== 'all') {
        if (activeFilters.price === 'free') {
            filtered = filtered.filter(c => c.isFree || c.price === 0);
        } else if (activeFilters.price === 'paid') {
            filtered = filtered.filter(c => !c.isFree && c.price > 0);
        }
    }

    // Sorting
    if (activeFilters.sortBy === 'popular') {
        filtered.sort((a, b) => (b.enrolledCount || 0) - (a.enrolledCount || 0));
    } else if (activeFilters.sortBy === 'rating') {
        filtered.sort((a, b) => b.rating - a.rating);
    } else if (activeFilters.sortBy === 'duration') {
        filtered.sort((a, b) => (b.totalHours || 0) - (a.totalHours || 0));
    } else if (activeFilters.sortBy === 'price-low') {
        filtered.sort((a, b) => (a.price || 0) - (b.price || 0));
    }

    // Update result count
    if (resultsCount) {
        resultsCount.innerHTML = `Showing <strong>${filtered.length}</strong> of ${allCourses.length} courses`;
    }

    // Empty state
    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="empty-catalog-state">
                <div class="empty-state-icon"><i class="fas fa-search"></i></div>
                <h3 class="empty-state-title">No Courses Found</h3>
                <p class="empty-state-text">We couldn't find any courses matching your search criteria. Try modifying your filters or search keywords.</p>
                <button class="btn btn-primary" onclick="document.getElementById('resetFiltersBtn').click()">
                    <i class="fas fa-redo"></i> Reset All Filters
                </button>
            </div>
        `;
        return;
    }

    // Render cards
    grid.innerHTML = filtered.map(course => generateCourseCardHtml(course)).join('');

    // Attach quick enroll events
    const quickEnrollBtns = grid.querySelectorAll('.quick-enroll-btn');
    quickEnrollBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const courseId = btn.dataset.courseId;
            enrollCourse(courseId);
        });
    });
}

/**
 * Generate Course Card HTML Component
 */
function generateCourseCardHtml(course) {
    const isEnrolled = isUserEnrolled(course.id);
    const badgeHtml = course.badge 
        ? `<span class="badge ${course.badge === 'Free Course' ? 'badge-success' : 'badge-featured'} course-badge-tag">${course.badge}</span>` 
        : '';

    const priceHtml = (course.isFree || course.price === 0)
        ? `<div class="course-pricing"><span class="price-free">Free</span></div>`
        : `<div class="course-pricing">
             <span class="price-current">₹${course.price.toLocaleString('en-IN')}</span>
             <span class="price-original">₹${course.originalPrice.toLocaleString('en-IN')}</span>
           </div>`;

    const ctaButtonHtml = isEnrolled
        ? `<a href="my-learning.html?id=${course.id}" class="btn btn-secondary btn-sm">
             <i class="fas fa-play-circle"></i> Continue
           </a>`
        : `<button class="btn btn-primary btn-sm quick-enroll-btn" data-course-id="${course.id}">
             <i class="fas fa-user-plus"></i> Enroll
           </button>`;

    return `
        <article class="course-card">
            <div class="course-card-thumb-wrap">
                <img src="${course.thumbnail}" alt="${course.title}" class="course-card-img" loading="lazy">
                ${badgeHtml}
                <span class="course-level-pill">${course.level}</span>
            </div>
            <div class="course-card-body">
                <span class="course-category-meta">${course.category}</span>
                <h3 class="course-card-title">
                    <a href="course-details.html?id=${course.id}">${course.title}</a>
                </h3>
                <p class="course-card-desc">${course.description}</p>
                
                <div class="course-instructor-row">
                    <img src="${course.instructor.avatar}" alt="${course.instructor.name}" class="course-instructor-avatar">
                    <span class="course-instructor-name">${course.instructor.name}</span>
                </div>

                <div class="course-meta-specs">
                    <span class="course-spec-item"><i class="far fa-clock"></i> ${course.duration}</span>
                    <span class="course-spec-item"><i class="far fa-file-video"></i> ${course.lessonCount} Lessons</span>
                </div>

                <div class="course-rating-row">
                    <div class="rating-stars">
                        ${renderStars(course.rating)}
                    </div>
                    <span class="rating-score">${course.rating.toFixed(1)}</span>
                    <span class="rating-count">(${course.reviewsCount.toLocaleString()})</span>
                </div>

                <div class="course-card-footer">
                    ${priceHtml}
                    <div class="course-card-actions">
                        <a href="course-details.html?id=${course.id}" class="btn btn-outline btn-sm">Details</a>
                        ${ctaButtonHtml}
                    </div>
                </div>
            </div>
        </article>
    `;
}

function renderStars(rating) {
    const full = Math.floor(rating);
    const half = rating % 1 >= 0.5 ? 1 : 0;
    const empty = 5 - full - half;
    return `${'<i class="fas fa-star"></i>'.repeat(full)}${half ? '<i class="fas fa-star-half-alt"></i>' : ''}${'<i class="far fa-star"></i>'.repeat(empty)}`;
}

/**
 * ==========================================================================
 * COURSE DETAILS PAGE LOGIC (course-details.html)
 * ==========================================================================
 */
function initCourseDetailsPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const courseId = urlParams.get('id') || 'c1'; // Fallback to first course

    const course = getCourseById(courseId);
    const container = document.getElementById('courseDetailsContainer');

    if (!course || !container) {
        if (container) {
            container.innerHTML = `
                <div class="container text-center" style="padding: 5rem 1rem;">
                    <h2>Course Not Found</h2>
                    <p style="margin: 1rem 0 2rem; color: var(--text-secondary);">The requested course could not be located in our catalog.</p>
                    <a href="courses.html" class="btn btn-primary"><i class="fas fa-arrow-left"></i> Browse All Courses</a>
                </div>
            `;
        }
        return;
    }

    const isEnrolled = isUserEnrolled(course.id);
    const priceDisplay = (course.isFree || course.price === 0)
        ? `<div class="sidebar-price-row"><span class="price-free" style="font-size: 2rem;">Free</span></div>`
        : `<div class="sidebar-price-row">
             <span class="sidebar-price-now">₹${course.price.toLocaleString('en-IN')}</span>
             <span class="sidebar-price-was">₹${course.originalPrice.toLocaleString('en-IN')}</span>
             <span class="sidebar-discount-pill">60% OFF</span>
           </div>`;

    const ctaButtonHtml = isEnrolled
        ? `<a href="my-learning.html?id=${course.id}" class="btn btn-secondary btn-lg sidebar-cta-btn">
             <i class="fas fa-play-circle"></i> Go to Classroom
           </a>`
        : `<button class="btn btn-primary btn-lg sidebar-cta-btn" id="detailsEnrollBtn">
             <i class="fas fa-graduation-cap"></i> Enroll in Course
           </button>`;

    // Generate modules & lessons HTML
    let syllabusHtml = '';
    course.modules.forEach((module, mIdx) => {
        const isOpen = mIdx === 0 ? 'open' : '';
        const lessonsHtml = module.lessons.map(lesson => `
            <div class="lesson-row-item">
                <div class="lesson-info">
                    <i class="fas fa-play-circle"></i>
                    <span>${lesson.title}</span>
                </div>
                <span class="lesson-duration">${lesson.duration}</span>
            </div>
        `).join('');

        syllabusHtml += `
            <div class="syllabus-module ${isOpen}">
                <div class="module-header">
                    <div class="module-title-wrap">
                        <i class="fas fa-folder-open" style="color: var(--primary-teal);"></i>
                        <span>${module.title}</span>
                    </div>
                    <div style="display: flex; align-items: center; gap: 1rem;">
                        <span class="module-lessons-count">${module.lessons.length} lessons</span>
                        <i class="fas fa-chevron-down module-chevron"></i>
                    </div>
                </div>
                <div class="module-content">
                    ${lessonsHtml}
                </div>
            </div>
        `;
    });

    // Outcomes HTML
    const outcomesHtml = course.outcomes.map(outcome => `
        <div class="outcome-item">
            <i class="fas fa-check-circle"></i>
            <span>${outcome}</span>
        </div>
    `).join('');

    container.innerHTML = `
        <!-- Hero Section -->
        <section class="details-hero">
            <div class="container">
                <div class="details-hero-content">
                    <div class="breadcrumb-nav">
                        <a href="index.html">Home</a>
                        <i class="fas fa-chevron-right" style="font-size: 0.7rem;"></i>
                        <a href="courses.html">Courses</a>
                        <i class="fas fa-chevron-right" style="font-size: 0.7rem;"></i>
                        <span>${course.category}</span>
                    </div>

                    <div class="details-tag-row">
                        <span class="badge badge-featured">${course.category}</span>
                        <span class="badge badge-primary">${course.level}</span>
                        ${course.badge ? `<span class="badge badge-success">${course.badge}</span>` : ''}
                    </div>

                    <h1 class="details-title">${course.title}</h1>
                    <p class="details-subtitle">${course.description}</p>

                    <div class="details-stats-bar">
                        <div class="details-instructor-badge">
                            <img src="${course.instructor.avatar}" alt="${course.instructor.name}">
                            <span>Taught by <strong>${course.instructor.name}</strong></span>
                        </div>
                        <div>
                            <span class="rating-stars">${renderStars(course.rating)}</span>
                            <strong>${course.rating.toFixed(1)}</strong> (${course.reviewsCount.toLocaleString()} reviews)
                        </div>
                        <div><i class="fas fa-user-graduate"></i> ${course.enrolledCount.toLocaleString()} students enrolled</div>
                        <div><i class="fas fa-globe"></i> English & Tamil Subtitles</div>
                    </div>
                </div>
            </div>
        </section>

        <!-- Two Column Main Body -->
        <section class="details-main-section">
            <div class="container">
                <div class="details-layout-grid">
                    <!-- Left Content -->
                    <div class="details-content-left">
                        <!-- What You'll Learn -->
                        <div class="details-content-block">
                            <h2 class="details-block-title">
                                <i class="fas fa-bullseye"></i> What You'll Learn in This Course
                            </h2>
                            <div class="outcomes-grid">
                                ${outcomesHtml}
                            </div>
                        </div>

                        <!-- Course Syllabus -->
                        <div class="details-content-block">
                            <h2 class="details-block-title">
                                <i class="fas fa-list-ul"></i> Course Curriculum & Syllabus
                            </h2>
                            <p style="color: var(--text-secondary); margin-bottom: 1.5rem; font-size: 0.92rem;">
                                ${course.modules.length} modules • ${course.lessonCount} comprehensive lessons • ${course.duration} total duration
                            </p>
                            <div class="syllabus-accordion" id="syllabusAccordion">
                                ${syllabusHtml}
                            </div>
                        </div>

                        <!-- Instructor Bio -->
                        <div class="details-content-block">
                            <h2 class="details-block-title">
                                <i class="fas fa-chalkboard-teacher"></i> Meet Your Instructor
                            </h2>
                            <div class="instructor-profile-box">
                                <img src="${course.instructor.avatar}" alt="${course.instructor.name}" class="instructor-lg-avatar">
                                <div class="instructor-profile-info">
                                    <h4>${course.instructor.name}</h4>
                                    <div class="instructor-profile-role">${course.instructor.role}</div>
                                    <p class="instructor-profile-bio">${course.instructor.bio}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Right Sticky Enrollment Card -->
                    <aside class="details-sidebar-sticky">
                        <div class="preview-media-box">
                            <img src="${course.thumbnail}" alt="${course.title}">
                            <button class="play-overlay-btn" id="previewPlayBtn" aria-label="Play course preview">
                                <i class="fas fa-play"></i>
                            </button>
                        </div>
                        <div class="sidebar-card-body">
                            ${priceDisplay}
                            ${ctaButtonHtml}
                            <div class="sidebar-guarantee-note">
                                <i class="fas fa-shield-alt" style="color: var(--primary-teal);"></i>
                                <span>30-Day Money-Back Guarantee • Full Lifetime Access</span>
                            </div>

                            <div class="course-includes-list">
                                <h4 class="includes-header">This course includes:</h4>
                                <div class="include-item">
                                    <i class="far fa-play-circle"></i>
                                    <span>${course.duration} on-demand video lessons</span>
                                </div>
                                <div class="include-item">
                                    <i class="far fa-file-code"></i>
                                    <span>Downloadable source code & notes</span>
                                </div>
                                <div class="include-item">
                                    <i class="fas fa-mobile-alt"></i>
                                    <span>Access on mobile, tablet & desktop</span>
                                </div>
                                <div class="include-item">
                                    <i class="fas fa-certificate"></i>
                                    <span>THIRAN Certificate of Completion</span>
                                </div>
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </section>
    `;

    // Accordion interaction
    const moduleHeaders = container.querySelectorAll('.module-header');
    moduleHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const module = header.closest('.syllabus-module');
            module.classList.toggle('open');
        });
    });

    // Enroll button click
    const enrollBtn = document.getElementById('detailsEnrollBtn');
    if (enrollBtn) {
        enrollBtn.addEventListener('click', () => {
            const success = enrollCourse(course.id);
            if (success) {
                setTimeout(() => {
                    window.location.href = `my-learning.html?id=${course.id}`;
                }, 1000);
            }
        });
    }

    // Preview play button toast
    const previewBtn = document.getElementById('previewPlayBtn');
    if (previewBtn) {
        previewBtn.addEventListener('click', () => {
            showToast(`Loading high-definition preview of "${course.title}"...`, 'info', 2500);
        });
    }
}
