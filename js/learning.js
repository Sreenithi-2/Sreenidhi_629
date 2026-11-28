/**
 * THIRAN (திறன்) - My Learning & Interactive Classroom Player Controller
 * Manages enrolled course list, dynamic curriculum playback, lesson navigation, 
 * lesson completion toggle, real-time progress recalculations, and note taking.
 */

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('myLearningContainer')) {
        initMyLearningPage();
    }
});

let currentCourse = null;
let currentEnrollment = null;
let activeLesson = null;
let currentTabFilter = 'all';

function initMyLearningPage() {
    if (typeof requireAuth === 'function' && !requireAuth('login.html')) {
        return;
    }
    const currentUser = getCurrentUser();
    if (!currentUser) {
        window.location.href = 'login.html?redirect=my-learning.html';
        return;
    }

    const urlParams = new URLSearchParams(window.location.search);
    const requestedCourseId = urlParams.get('id');

    if (requestedCourseId) {
        // If course ID provided in URL, load classroom player directly
        loadClassroomPlayer(requestedCourseId);
    } else {
        // Otherwise load course grid view with tabs
        renderEnrolledCoursesList('all');
        initLearningTabs();
    }
}

/**
 * Tab Navigation (All, In Progress, Completed)
 */
function initLearningTabs() {
    const tabs = document.querySelectorAll('.learning-tab-btn');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentTabFilter = tab.dataset.tab;
            renderEnrolledCoursesList(currentTabFilter);
        });
    });
}

/**
 * Render Enrolled Courses List Grid
 */
function renderEnrolledCoursesList(filter = 'all') {
    const container = document.getElementById('myLearningContainer');
    if (!container) return;

    const user = getCurrentUser();
    let enrollments = getUserEnrollments(user.id);

    if (filter === 'in-progress') {
        enrollments = enrollments.filter(e => !e.isCompleted && e.progressPercent < 100);
    } else if (filter === 'completed') {
        enrollments = enrollments.filter(e => e.isCompleted || e.progressPercent >= 100);
    }

    if (enrollments.length === 0) {
        let emptyMsg = "You don't have any enrolled courses yet.";
        if (filter === 'completed') emptyMsg = "You haven't completed any courses yet. Keep learning!";
        if (filter === 'in-progress') emptyMsg = "No courses currently in progress.";

        container.innerHTML = `
            <div class="empty-catalog-state" style="margin-top: 1.5rem;">
                <div class="empty-state-icon"><i class="fas fa-graduation-cap"></i></div>
                <h3 class="empty-state-title">No Courses to Display</h3>
                <p class="empty-state-text">${emptyMsg}</p>
                <a href="courses.html" class="btn btn-primary">
                    <i class="fas fa-search"></i> Browse All Courses
                </a>
            </div>
        `;
        return;
    }

    const coursesHtml = enrollments.map(e => {
        const course = getCourseById(e.courseId);
        if (!course) return '';

        const isComplete = e.isCompleted || e.progressPercent >= 100;
        const statusBadge = isComplete
            ? `<span class="badge badge-success"><i class="fas fa-check-circle"></i> Completed</span>`
            : `<span class="badge badge-primary"><i class="fas fa-spinner fa-spin"></i> In Progress</span>`;

        let totalLessons = 0;
        course.modules.forEach(m => totalLessons += m.lessons.length);
        const completedCount = e.completedLessonIds ? e.completedLessonIds.length : 0;

        return `
            <article class="course-card">
                <div class="course-card-thumb-wrap">
                    <img src="${course.thumbnail}" alt="${course.title}" class="course-card-img">
                    <span class="course-level-pill">${course.level}</span>
                    <div style="position: absolute; top: 12px; left: 12px;">
                        ${statusBadge}
                    </div>
                </div>
                <div class="course-card-body">
                    <span class="course-category-meta">${course.category}</span>
                    <h3 class="course-card-title">
                        <a href="javascript:void(0)" onclick="loadClassroomPlayer('${course.id}')">${course.title}</a>
                    </h3>
                    
                    <div class="course-instructor-row" style="margin-bottom: 0.85rem; padding-bottom: 0.5rem;">
                        <img src="${course.instructor.avatar}" alt="${course.instructor.name}" class="course-instructor-avatar">
                        <span class="course-instructor-name">${course.instructor.name}</span>
                    </div>

                    <!-- Progress Bar -->
                    <div class="progress-container" style="margin-bottom: 1.25rem;">
                        <div class="progress-header">
                            <span>Completed: <strong>${completedCount} / ${totalLessons}</strong> lessons</span>
                            <span><strong>${e.progressPercent}%</strong></span>
                        </div>
                        <div class="progress-bar-track">
                            <div class="progress-bar-fill" style="width: ${e.progressPercent}%;"></div>
                        </div>
                    </div>

                    <div class="course-card-footer" style="margin-top: auto;">
                        <span style="font-size: 0.84rem; color: var(--text-secondary);">
                            <i class="far fa-clock"></i> ${e.hoursLearned || 0} hrs spent
                        </span>
                        <button class="btn ${isComplete ? 'btn-secondary' : 'btn-primary'} btn-sm" onclick="loadClassroomPlayer('${course.id}')">
                            <i class="fas ${isComplete ? 'fa-redo' : 'fa-play'}"></i> ${isComplete ? 'Review Course' : 'Continue Learning'}
                        </button>
                    </div>
                </div>
            </article>
        `;
    }).join('');

    container.innerHTML = `
        <div class="courses-grid">
            ${coursesHtml}
        </div>
    `;
}

/**
 * ==========================================================================
 * CLASSROOM PLAYER INTERFACE
 * ==========================================================================
 */
function loadClassroomPlayer(courseId) {
    const course = getCourseById(courseId);
    if (!course) {
        showToast('Course not found', 'error');
        renderEnrolledCoursesList('all');
        return;
    }

    currentCourse = course;
    currentEnrollment = getCourseEnrollment(course.id);

    // If user is not enrolled yet, auto-enroll them so they can experience the classroom
    if (!currentEnrollment) {
        enrollCourse(course.id);
        currentEnrollment = getCourseEnrollment(course.id);
    }

    // Determine starting lesson
    let targetLesson = null;
    if (currentEnrollment.lastAccessedLessonId) {
        course.modules.forEach(m => {
            const found = m.lessons.find(l => l.id === currentEnrollment.lastAccessedLessonId);
            if (found) targetLesson = found;
        });
    }

    if (!targetLesson && course.modules[0] && course.modules[0].lessons[0]) {
        targetLesson = course.modules[0].lessons[0];
    }

    activeLesson = targetLesson;

    // Render Classroom DOM
    renderClassroomDom();
    selectLesson(activeLesson.id);
}

function renderClassroomDom() {
    const container = document.getElementById('myLearningContainer');
    const headerTitle = document.getElementById('myLearningHeaderTitle');
    const tabsNav = document.getElementById('myLearningTabsNav');

    if (tabsNav) tabsNav.style.display = 'none'; // Hide grid tabs when player is active
    if (headerTitle) {
        headerTitle.innerHTML = `
            <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem;">
                <div style="display: flex; align-items: center; gap: 0.85rem;">
                    <button class="btn btn-outline btn-sm" onclick="exitClassroomView()" title="Back to My Learning List">
                        <i class="fas fa-arrow-left"></i> All Courses
                    </button>
                    <div>
                        <h1 class="section-title" style="font-size: 1.5rem; margin-bottom: 0;">${currentCourse.title}</h1>
                        <span style="font-size: 0.85rem; color: var(--text-secondary);">${currentCourse.instructor.name}</span>
                    </div>
                </div>
                <div id="classroomCertificateBadge">
                    ${renderCertificateBadge()}
                </div>
            </div>
        `;
    }

    container.innerHTML = `
        <div class="classroom-container">
            <!-- Left Main Player Column -->
            <div class="player-main-col">
                <!-- Video Screen -->
                <div class="video-player-wrapper">
                    <video id="classroomVideo" class="video-screen" poster="${currentCourse.thumbnail}" preload="metadata">
                        <source src="${activeLesson ? activeLesson.videoUrl : ''}" type="video/mp4">
                        Your browser does not support HTML5 video streaming.
                    </video>

                    <!-- Custom Player Controls Bar -->
                    <div class="video-controls-overlay">
                        <div class="video-scrubber-bar" id="videoScrubber">
                            <div class="video-scrubber-fill" id="videoScrubberFill"></div>
                        </div>
                        <div class="video-buttons-row">
                            <div class="video-btn-group-left">
                                <button class="player-control-btn" id="videoPlayPauseBtn" aria-label="Play/Pause">
                                    <i class="fas fa-play"></i>
                                </button>
                                <button class="player-control-btn" id="videoReplayBtn" title="Rewind 10s">
                                    <i class="fas fa-undo"></i>
                                </button>
                                <span class="video-timecode" id="videoTimecode">00:00 / 28:00</span>
                            </div>
                            <div class="video-btn-group-right">
                                <button class="player-control-btn" id="videoVolumeBtn" title="Mute/Unmute">
                                    <i class="fas fa-volume-up"></i>
                                </button>
                                <button class="player-control-btn" id="videoSpeedBtn" title="Playback Speed" style="font-size: 0.85rem; font-weight: 700;">
                                    1x
                                </button>
                                <button class="player-control-btn" id="videoFullscreenBtn" title="Fullscreen">
                                    <i class="fas fa-expand"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Lesson Info & Navigation Bar -->
                <div class="lesson-playback-header">
                    <div class="lesson-playback-top">
                        <div>
                            <span class="active-lesson-module-tag" id="playerModuleTag">Module 1</span>
                            <h2 class="active-lesson-title" id="playerLessonTitle">${activeLesson ? activeLesson.title : ''}</h2>
                        </div>
                        <div class="lesson-nav-actions">
                            <button class="btn btn-outline btn-sm" id="prevLessonBtn">
                                <i class="fas fa-step-backward"></i> Previous
                            </button>
                            <button class="btn btn-primary btn-sm" id="completeLessonBtn">
                                <i class="fas fa-check"></i> <span id="completeBtnText">Mark as Completed</span>
                            </button>
                            <button class="btn btn-outline btn-sm" id="nextLessonBtn">
                                Next <i class="fas fa-step-forward"></i>
                            </button>
                        </div>
                    </div>

                    <!-- Lesson Tabs (Overview, Notes, Resources) -->
                    <div class="lesson-tabs-container">
                        <div class="lesson-tab-links">
                            <span class="lesson-tab-link active" data-tab="overview">Lesson Summary</span>
                            <span class="lesson-tab-link" data-tab="notes">My Study Notes</span>
                            <span class="lesson-tab-link" data-tab="resources">Downloadable Resources</span>
                        </div>
                        <div class="lesson-tab-content" id="lessonTabContent">
                            <p id="lessonSummaryText">${activeLesson ? activeLesson.summary : 'No summary provided.'}</p>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Right Playlist & Curriculum Sidebar -->
            <div class="classroom-playlist-card">
                <div class="playlist-header">
                    <h3 class="playlist-title">Course Curriculum</h3>
                    <div class="playlist-progress-wrap">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 0.4rem; font-weight: 600;">
                            <span>Progress</span>
                            <span id="playlistProgressPercent">${currentEnrollment.progressPercent}%</span>
                        </div>
                        <div class="progress-bar-track">
                            <div class="progress-bar-fill" id="playlistProgressBar" style="width: ${currentEnrollment.progressPercent}%;"></div>
                        </div>
                    </div>
                </div>
                <div class="playlist-items-scroll" id="playlistItemsScroll">
                    <!-- Rendered by renderPlaylist() -->
                </div>
            </div>
        </div>
    `;

    initVideoControls();
    initLessonNavigationButtons();
    initLessonTabs();
    renderPlaylist();
}

/**
 * Render Playlist in Curriculum Sidebar
 */
function renderPlaylist() {
    const playlistContainer = document.getElementById('playlistItemsScroll');
    if (!playlistContainer || !currentCourse) return;

    let html = '';
    currentCourse.modules.forEach((mod, mIdx) => {
        html += `
            <div class="playlist-module-group">
                <div class="playlist-module-title">
                    ${mod.title}
                </div>
        `;

        mod.lessons.forEach((les, lIdx) => {
            const isCompleted = currentEnrollment.completedLessonIds && currentEnrollment.completedLessonIds.includes(les.id);
            const isActive = activeLesson && activeLesson.id === les.id;

            html += `
                <div class="playlist-lesson-item ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}" 
                     onclick="selectLesson('${les.id}')" id="playlistItem_${les.id}">
                    <div class="lesson-checkbox-icon">
                        <i class="fas fa-check"></i>
                    </div>
                    <div class="playlist-lesson-details">
                        <div class="playlist-lesson-title">${les.title}</div>
                        <span class="playlist-lesson-duration"><i class="far fa-clock"></i> ${les.duration}</span>
                    </div>
                </div>
            `;
        });

        html += `</div>`;
    });

    playlistContainer.innerHTML = html;
}

/**
 * Select active lesson
 */
function selectLesson(lessonId) {
    if (!currentCourse) return;

    let foundLesson = null;
    let foundModule = null;

    currentCourse.modules.forEach(m => {
        m.lessons.forEach(l => {
            if (l.id === lessonId) {
                foundLesson = l;
                foundModule = m;
            }
        });
    });

    if (!foundLesson) return;
    activeLesson = foundLesson;

    // Update video screen
    const video = document.getElementById('classroomVideo');
    if (video) {
        video.src = foundLesson.videoUrl;
        video.load();
    }

    // Update text labels
    const titleEl = document.getElementById('playerLessonTitle');
    const modEl = document.getElementById('playerModuleTag');
    const summaryEl = document.getElementById('lessonSummaryText');

    if (titleEl) titleEl.textContent = foundLesson.title;
    if (modEl && foundModule) modEl.textContent = foundModule.title;
    if (summaryEl) summaryEl.textContent = foundLesson.summary || 'Understand the core concepts presented in this lesson through interactive practice.';

    // Update completion button state
    updateCompletionButtonState();

    // Re-render playlist items to highlight active
    renderPlaylist();

    // Load any saved study note
    loadLessonNote(foundLesson.id);
}

/**
 * Update Completion button appearance
 */
function updateCompletionButtonState() {
    const completeBtn = document.getElementById('completeLessonBtn');
    const completeBtnText = document.getElementById('completeBtnText');
    if (!completeBtn || !activeLesson) return;

    const isCompleted = currentEnrollment.completedLessonIds && currentEnrollment.completedLessonIds.includes(activeLesson.id);

    if (isCompleted) {
        completeBtn.className = 'btn btn-secondary btn-sm';
        completeBtn.innerHTML = '<i class="fas fa-check-circle" style="color: var(--success);"></i> Completed';
    } else {
        completeBtn.className = 'btn btn-primary btn-sm';
        completeBtn.innerHTML = '<i class="fas fa-check"></i> Mark as Completed';
    }
}

/**
 * Lesson Navigation (Previous, Next, Mark as Completed)
 */
function initLessonNavigationButtons() {
    const prevBtn = document.getElementById('prevLessonBtn');
    const nextBtn = document.getElementById('nextLessonBtn');
    const completeBtn = document.getElementById('completeLessonBtn');

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            navigateLesson(-1);
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            navigateLesson(1);
        });
    }

    if (completeBtn) {
        completeBtn.addEventListener('click', () => {
            if (!activeLesson || !currentCourse) return;

            const isCurrentlyCompleted = currentEnrollment.completedLessonIds && currentEnrollment.completedLessonIds.includes(activeLesson.id);
            const newState = !isCurrentlyCompleted;

            const updatedEnrollment = updateLessonProgress(currentCourse.id, activeLesson.id, newState);
            if (updatedEnrollment) {
                currentEnrollment = updatedEnrollment;
                updateCompletionButtonState();
                renderPlaylist();

                // Update progress percentages in playlist header
                const pctEl = document.getElementById('playlistProgressPercent');
                const barEl = document.getElementById('playlistProgressBar');
                if (pctEl) pctEl.textContent = `${updatedEnrollment.progressPercent}%`;
                if (barEl) barEl.style.width = `${updatedEnrollment.progressPercent}%`;

                // Update certificate badge if 100% completed
                const certBadge = document.getElementById('classroomCertificateBadge');
                if (certBadge) certBadge.innerHTML = renderCertificateBadge();

                if (newState) {
                    showToast(`Lesson completed! Progress: ${updatedEnrollment.progressPercent}% 🚀`, 'success', 2000);
                    if (updatedEnrollment.progressPercent >= 100) {
                        showToast(`Congratulations! You have completed "${currentCourse.title}"! 🎉 Certificate unlocked!`, 'success', 4000);
                    }
                } else {
                    showToast('Lesson marked as incomplete', 'info', 1800);
                }
            }
        });
    }
}

function navigateLesson(direction) {
    if (!currentCourse || !activeLesson) return;

    const allLessons = [];
    currentCourse.modules.forEach(m => {
        m.lessons.forEach(l => allLessons.push(l));
    });

    const currentIndex = allLessons.findIndex(l => l.id === activeLesson.id);
    const newIndex = currentIndex + direction;

    if (newIndex >= 0 && newIndex < allLessons.length) {
        selectLesson(allLessons[newIndex].id);
    } else if (newIndex < 0) {
        showToast('You are at the first lesson of this course', 'info', 1800);
    } else {
        showToast('You have reached the end of this course! Great job!', 'success', 2500);
    }
}

/**
 * Lesson Tabs (Overview, Notes, Resources)
 */
function initLessonTabs() {
    const tabLinks = document.querySelectorAll('.lesson-tab-link');
    const tabContent = document.getElementById('lessonTabContent');

    tabLinks.forEach(link => {
        link.addEventListener('click', () => {
            tabLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            const tab = link.dataset.tab;
            if (tab === 'overview') {
                tabContent.innerHTML = `
                    <p>${activeLesson ? activeLesson.summary : 'No summary provided.'}</p>
                    <div style="margin-top: 1rem; padding: 1rem; background: var(--surface-hover); border-radius: var(--radius-sm); border: 1px solid var(--border-color);">
                        <strong><i class="fas fa-lightbulb" style="color: var(--warning);"></i> Pro Tip:</strong> Review code snippets and test each exercise in your local IDE before marking the lesson as completed.
                    </div>
                `;
            } else if (tab === 'notes') {
                tabContent.innerHTML = `
                    <div>
                        <textarea class="lesson-notes-textarea" id="lessonNotesInput" placeholder="Write your personal study notes, reminders, and key takeaways for this lesson..."></textarea>
                        <button class="btn btn-primary btn-sm" id="saveNotesBtn">
                            <i class="fas fa-save"></i> Save Notes
                        </button>
                    </div>
                `;
                loadLessonNote(activeLesson.id);
                document.getElementById('saveNotesBtn').addEventListener('click', () => {
                    saveLessonNote(activeLesson.id);
                });
            } else if (tab === 'resources') {
                tabContent.innerHTML = `
                    <div style="display: flex; flex-direction: column; gap: 0.75rem;">
                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 1rem; background: var(--surface-hover); border-radius: var(--radius-sm); border: 1px solid var(--border-color);">
                            <span><i class="fas fa-file-pdf" style="color: #EF4444; margin-right: 0.5rem;"></i> ${activeLesson.title} - Cheat Sheet & Guide.pdf</span>
                            <button class="btn btn-outline btn-sm" onclick="showToast('Downloading cheat sheet...', 'info', 1800)">Download</button>
                        </div>
                        <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 1rem; background: var(--surface-hover); border-radius: var(--radius-sm); border: 1px solid var(--border-color);">
                            <span><i class="fas fa-file-code" style="color: var(--primary-teal); margin-right: 0.5rem;"></i> Exercise-Starter-Code.zip</span>
                            <button class="btn btn-outline btn-sm" onclick="showToast('Downloading starter assets...', 'info', 1800)">Download</button>
                        </div>
                    </div>
                `;
            }
        });
    });
}

/**
 * Notes persistence in LocalStorage
 */
function loadLessonNote(lessonId) {
    const input = document.getElementById('lessonNotesInput');
    if (!input) return;

    try {
        const allNotes = JSON.parse(localStorage.getItem(STORAGE_KEYS.LESSON_NOTES) || '{}');
        input.value = allNotes[lessonId] || '';
    } catch (e) {
        input.value = '';
    }
}

function saveLessonNote(lessonId) {
    const input = document.getElementById('lessonNotesInput');
    if (!input) return;

    try {
        const allNotes = JSON.parse(localStorage.getItem(STORAGE_KEYS.LESSON_NOTES) || '{}');
        allNotes[lessonId] = input.value.trim();
        localStorage.setItem(STORAGE_KEYS.LESSON_NOTES, JSON.stringify(allNotes));
        showToast('Study notes saved successfully to LocalStorage! 📝', 'success', 2000);
    } catch (e) {
        console.error('Error saving note:', e);
    }
}

/**
 * Video Player Controls simulation
 */
function initVideoControls() {
    const video = document.getElementById('classroomVideo');
    const playBtn = document.getElementById('videoPlayPauseBtn');
    const replayBtn = document.getElementById('videoReplayBtn');
    const volumeBtn = document.getElementById('videoVolumeBtn');
    const speedBtn = document.getElementById('videoSpeedBtn');
    const fullscreenBtn = document.getElementById('videoFullscreenBtn');
    const scrubber = document.getElementById('videoScrubber');
    const scrubberFill = document.getElementById('videoScrubberFill');
    const timecode = document.getElementById('videoTimecode');

    if (!video || !playBtn) return;

    playBtn.addEventListener('click', () => {
        if (video.paused) {
            video.play().then(() => {
                playBtn.innerHTML = '<i class="fas fa-pause"></i>';
            }).catch(err => {
                // If autoplay blocked or format
                playBtn.innerHTML = '<i class="fas fa-play"></i>';
            });
        } else {
            video.pause();
            playBtn.innerHTML = '<i class="fas fa-play"></i>';
        }
    });

    video.addEventListener('timeupdate', () => {
        if (video.duration) {
            const pct = (video.currentTime / video.duration) * 100;
            if (scrubberFill) scrubberFill.style.width = pct + '%';

            const curMin = Math.floor(video.currentTime / 60);
            const curSec = Math.floor(video.currentTime % 60);
            const durMin = Math.floor(video.duration / 60);
            const durSec = Math.floor(video.duration % 60);

            if (timecode) {
                timecode.textContent = `${String(curMin).padStart(2, '0')}:${String(curSec).padStart(2, '0')} / ${String(durMin).padStart(2, '0')}:${String(durSec).padStart(2, '0')}`;
            }
        }
    });

    if (replayBtn) {
        replayBtn.addEventListener('click', () => {
            video.currentTime = Math.max(0, video.currentTime - 10);
            showToast('Rewound 10 seconds', 'info', 1000);
        });
    }

    if (volumeBtn) {
        volumeBtn.addEventListener('click', () => {
            video.muted = !video.muted;
            volumeBtn.innerHTML = video.muted 
                ? '<i class="fas fa-volume-mute"></i>' 
                : '<i class="fas fa-volume-up"></i>';
        });
    }

    if (speedBtn) {
        const speeds = [1, 1.25, 1.5, 2, 0.75];
        let currentSpeedIdx = 0;
        speedBtn.addEventListener('click', () => {
            currentSpeedIdx = (currentSpeedIdx + 1) % speeds.length;
            const s = speeds[currentSpeedIdx];
            video.playbackRate = s;
            speedBtn.textContent = `${s}x`;
            showToast(`Playback speed: ${s}x`, 'info', 1000);
        });
    }

    if (fullscreenBtn) {
        fullscreenBtn.addEventListener('click', () => {
            if (!document.fullscreenElement) {
                video.closest('.video-player-wrapper').requestFullscreen().catch(() => {});
            } else {
                document.exitFullscreen().catch(() => {});
            }
        });
    }

    if (scrubber) {
        scrubber.addEventListener('click', (e) => {
            const rect = scrubber.getBoundingClientRect();
            const clickPos = (e.clientX - rect.left) / rect.width;
            if (video.duration) {
                video.currentTime = clickPos * video.duration;
            }
        });
    }
}

function renderCertificateBadge() {
    if (!currentEnrollment) return '';
    if (currentEnrollment.isCompleted || currentEnrollment.progressPercent >= 100) {
        return `
            <button class="btn btn-secondary btn-sm" onclick="showCertificateModal()">
                <i class="fas fa-award" style="color: var(--warning);"></i> View Certificate
            </button>
        `;
    }
    return '';
}

function showCertificateModal() {
    const user = getCurrentUser();
    alert(`🎓 THIRAN (திறன்) CERTIFICATE OF COMPLETION\n\nThis certifies that ${user.name} has successfully completed all coursework, exercises, and assessments for:\n\n"${currentCourse.title}"\n\nInstructor: ${currentCourse.instructor.name}\nDate: ${new Date().toLocaleDateString()}\nCredential ID: THIRAN-${currentCourse.id.toUpperCase()}-${user.id.toUpperCase()}`);
}

function exitClassroomView() {
    // Reset URL and reload grid view
    window.history.pushState({}, '', 'my-learning.html');
    const tabsNav = document.getElementById('myLearningTabsNav');
    const headerTitle = document.getElementById('myLearningHeaderTitle');

    if (tabsNav) tabsNav.style.display = 'flex';
    if (headerTitle) {
        headerTitle.innerHTML = `
            <span class="section-tag"><i class="fas fa-book-reader"></i> My Learning Space</span>
            <h1 class="section-title">Enrolled <span>Courses</span></h1>
            <p class="section-subtitle">Track your progress, resume ongoing courses, and review your completion milestones.</p>
        `;
    }

    renderEnrolledCoursesList('all');
}
