/* ===========================================
   奇美醫院內科課表 - JavaScript 功能
   整合 Firebase Realtime Database
   =========================================== */

// =============== 全域變數 ===============
let isAdminLoggedIn = false;
let currentSlide = 0;
let autoSlideInterval = null;

// 管理員密碼
const ADMIN_PASSWORD = '123';

// 公告資料 (從 Firebase 載入，若 Firebase 未設定則使用空陣列)
let announcements = [];

// 預設公告 (當 Firebase 資料庫為空時使用)
const defaultAnnouncements = [
    {
        type: 'info',
        text: '歡迎使用內科課表系統！請管理員登入後新增公告。',
        date: new Date().toISOString().split('T')[0].replace(/-/g, '/'),
        icon: 'fa-solid fa-circle-info'
    }
];

// 月份課表資料
const scheduleData = [
    // 2026年
    { year: 2026, month: 2, name: 'February', file: '2026February.html', colorClass: 'bg-february' },
    { year: 2026, month: 1, name: 'January', file: '2026January.html', colorClass: 'bg-january' },
    // 2025年
    { year: 2025, month: 12, name: 'December', file: 'December.html', colorClass: 'bg-december' },
    { year: 2025, month: 11, name: 'November', file: 'November.html', colorClass: 'bg-november' },
    { year: 2025, month: 10, name: 'October', file: 'October.html', colorClass: 'bg-october' },
    { year: 2025, month: 9, name: 'September', file: 'September.html', colorClass: 'bg-september' },
    { year: 2025, month: 8, name: 'August', file: 'August.html', colorClass: 'bg-august' },
    { year: 2025, month: 7, name: 'July', file: 'July.html', colorClass: 'bg-july' },
    { year: 2025, month: 6, name: 'June', file: 'June.html', colorClass: 'bg-june' },
    { year: 2025, month: 5, name: 'May', file: 'May.html', colorClass: 'bg-may' },
];

// =============== Firebase 判斷 ===============
function isFirebaseReady() {
    return typeof firebase !== 'undefined' &&
        typeof database !== 'undefined' &&
        database !== null;
}

// =============== 初始化 ===============
document.addEventListener('DOMContentLoaded', function () {
    // 初始化公告 (從 Firebase 或本地)
    initAnnouncements();

    // 初始化月份課表
    initScheduleGrid();

    // 初始化 Modal 功能
    initModals();

    // 初始化管理員功能
    initAdminFeatures();

    // 檢查是否已登入
    checkAdminSession();
});

// =============== 公告資料載入 ===============
function initAnnouncements() {
    if (isFirebaseReady()) {
        // 從 Firebase 載入公告
        loadAnnouncementsFromFirebase();
    } else {
        // Firebase 未設定，使用預設公告
        console.log('Firebase 未設定，使用預設公告');
        announcements = [...defaultAnnouncements];
        initAnnouncementCarousel();
    }
}

function loadAnnouncementsFromFirebase() {
    const announcementsRef = database.ref('announcements');

    // 監聽資料變化（即時同步）
    announcementsRef.on('value', (snapshot) => {
        const data = snapshot.val();

        if (data) {
            // 轉換 Firebase 物件為陣列
            announcements = Object.keys(data).map(key => ({
                id: key,
                ...data[key]
            }));

            // 按日期排序（最新的在前）
            announcements.sort((a, b) => new Date(b.date) - new Date(a.date));
        } else {
            // 資料庫為空，使用預設
            announcements = [...defaultAnnouncements];
        }

        // 重新渲染列表
        currentSlide = 0;
        renderAnnouncementList();

        // 如果編輯 Modal 開著，也更新編輯列表
        if (document.getElementById('announcement-edit-modal').classList.contains('show')) {
            renderAnnouncementEditList();
        }
    }, (error) => {
        console.error('Firebase 讀取失敗:', error);
        announcements = [...defaultAnnouncements];
        initAnnouncementCarousel();
    });
}

// =============== 公告列表功能 ===============
function initAnnouncementCarousel() {
    renderAnnouncementList();
}

function renderAnnouncementList() {
    console.log('開始渲染公告列表...');
    const listContainer = document.getElementById('announcement-slides');
    const controlsContainer = document.querySelector('.carousel-controls');

    if (!listContainer) {
        console.error('找不到 announcement-slides 容器！');
        return;
    }

    console.log('目前公告數量:', announcements.length);
    console.log('公告資料:', announcements);

    // 隱藏不必要的控制按鈕
    if (controlsContainer) {
        controlsContainer.style.display = 'none';
    }

    // 清空現有內容
    listContainer.innerHTML = '';

    // 設定列表樣式容器
    listContainer.className = 'announcement-list-container';

    // 顯示所有資料，包含可能無內容的項目 (防呆)
    const validAnnouncements = announcements;

    if (validAnnouncements.length === 0) {
        listContainer.innerHTML = `
            <div class="announcement-item info">
                <i class="fa-solid fa-circle-info icon"></i>
                <div class="item-content">
                    <span class="text">目前沒有公告</span>
                </div>
            </div>
        `;
        return;
    }

    // 建立列表項目
    validAnnouncements.forEach((announcement, index) => {
        const item = document.createElement('div');
        // 安全獲取屬性
        const type = announcement.type || 'info';
        const text = announcement.text || '(無內容)';
        const dateStr = announcement.date || '----/--/--';
        const icon = announcement.icon || getTypeIcon(type);

        item.className = `announcement-item ${type}`;

        item.innerHTML = `
            <div class="item-header">
                <i class="${icon} icon"></i>
                <span class="type-tag">${getTypeName(type)}</span>
            </div>
            <div class="item-content">
                <span class="text">${text}</span>
                <span class="date">${dateStr}</span>
            </div>
        `;
        listContainer.appendChild(item);
    });
}

// 舊的輪播函數不再需要
function updateSlides() { }
function nextSlide() { }
function prevSlide() { }
function goToSlide(index) { }
function startAutoSlide() { }
function resetAutoSlide() { }

// =============== 月份課表功能 ===============
function initScheduleGrid() {
    const recentContainer = document.getElementById('recent-schedules');
    const archiveContainer = document.getElementById('archive-schedules');

    if (!recentContainer || !archiveContainer) return;

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;

    const recentSchedules = scheduleData.slice(0, 6);
    const archiveSchedules = scheduleData.slice(6);

    recentContainer.innerHTML = recentSchedules.map(schedule =>
        createMonthCard(schedule, currentYear, currentMonth)
    ).join('');

    if (archiveSchedules.length > 0) {
        archiveContainer.innerHTML = archiveSchedules.map(schedule =>
            createMonthCard(schedule, currentYear, currentMonth)
        ).join('');
    } else {
        document.querySelector('.archive-group').style.display = 'none';
    }

    const archiveToggle = document.getElementById('archive-toggle');
    if (archiveToggle) {
        archiveToggle.addEventListener('click', function () {
            const archiveGrid = document.getElementById('archive-schedules');
            const isVisible = archiveGrid.style.display !== 'none';
            archiveGrid.style.display = isVisible ? 'none' : 'grid';
            this.classList.toggle('open', !isVisible);
        });
    }
}

function createMonthCard(schedule, currentYear, currentMonth) {
    const isCurrent = schedule.year === currentYear && schedule.month === currentMonth;
    const monthColorClasses = {
        1: 'bg-january', 2: 'bg-february', 3: 'bg-march', 4: 'bg-april',
        5: 'bg-may', 6: 'bg-june', 7: 'bg-july', 8: 'bg-august',
        9: 'bg-september', 10: 'bg-october', 11: 'bg-november', 12: 'bg-december'
    };

    return `
        <a href="${schedule.file}" class="month-card ${monthColorClasses[schedule.month]} ${isCurrent ? 'current' : ''}">
            <span class="month-number">${schedule.month}</span>
            <span class="month-name">${schedule.name}</span>
            <span class="month-year">${schedule.year}</span>
        </a>
    `;
}

// =============== Modal 功能 ===============
function initModals() {
    const openModalButtons = document.querySelectorAll('[data-modal-target]');
    openModalButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            const modalId = button.getAttribute('data-modal-target');
            const modal = document.getElementById(modalId);
            if (modal) {
                modal.classList.add('show');
            }
        });
    });

    document.querySelectorAll('.modal-close').forEach(closeBtn => {
        closeBtn.addEventListener('click', () => {
            closeBtn.closest('.modal').classList.remove('show');
        });
    });

    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('show');
            }
        });
    });
}

// =============== 管理員功能 ===============
function initAdminFeatures() {
    const adminBtn = document.getElementById('admin-btn');
    const adminModal = document.getElementById('admin-modal');
    const loginForm = document.getElementById('admin-login-form');
    const editBtn = document.getElementById('edit-announcement-btn');
    const editModal = document.getElementById('announcement-edit-modal');

    if (adminBtn) {
        adminBtn.addEventListener('click', () => {
            if (isAdminLoggedIn) {
                if (confirm('確定要登出管理員嗎？')) {
                    logoutAdmin();
                }
            } else {
                adminModal.classList.add('show');
            }
        });
    }

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const password = document.getElementById('admin-password').value;

            if (password === ADMIN_PASSWORD) {
                loginAdmin();
                adminModal.classList.remove('show');
                document.getElementById('admin-password').value = '';
                document.getElementById('login-error').textContent = '';
            } else {
                document.getElementById('login-error').textContent = '密碼錯誤，請重試';
            }
        });
    }

    if (editBtn) {
        editBtn.addEventListener('click', () => {
            renderAnnouncementEditList();
            editModal.classList.add('show');
        });
    }
}

function checkAdminSession() {
    if (sessionStorage.getItem('adminLoggedIn') === 'true') {
        loginAdmin();
    }
}

function loginAdmin() {
    isAdminLoggedIn = true;
    sessionStorage.setItem('adminLoggedIn', 'true');

    document.getElementById('admin-btn').classList.add('logged-in');
    document.querySelectorAll('.admin-only').forEach(el => {
        el.style.display = 'inline-flex';
    });
}

function logoutAdmin() {
    isAdminLoggedIn = false;
    sessionStorage.removeItem('adminLoggedIn');

    document.getElementById('admin-btn').classList.remove('logged-in');
    document.querySelectorAll('.admin-only').forEach(el => {
        el.style.display = 'none';
    });
}

// =============== 公告編輯功能 ===============
function renderAnnouncementEditList() {
    const listContainer = document.getElementById('announcement-list-edit');
    if (!listContainer) return;

    if (announcements.length === 0) {
        listContainer.innerHTML = '<p style="text-align:center;color:#999;padding:1rem;">目前沒有公告</p>';
        return;
    }

    listContainer.innerHTML = announcements.map((ann, index) => `
        <div class="announcement-edit-item" data-id="${ann.id || index}">
            <span class="type-badge ${ann.type}">${getTypeName(ann.type)}</span>
            <span class="text">${ann.text}</span>
            <button class="delete-btn" onclick="deleteAnnouncement('${ann.id || index}')">
                <i class="fa-solid fa-trash"></i>
            </button>
        </div>
    `).join('');
}

function getTypeName(type) {
    const names = {
        'info': '一般',
        'warning': '重要',
        'success': '好消息'
    };
    return names[type] || type;
}

function getTypeIcon(type) {
    const icons = {
        'info': 'fa-solid fa-circle-info',
        'warning': 'fa-solid fa-bell',
        'success': 'fa-solid fa-circle-check'
    };
    return icons[type] || 'fa-solid fa-circle-info';
}

function addAnnouncement() {
    const typeSelect = document.getElementById('new-announcement-type');
    const textInput = document.getElementById('new-announcement-text');

    if (!textInput.value.trim()) {
        alert('請輸入公告內容');
        return;
    }

    const today = new Date();
    const dateStr = `${today.getFullYear()}/${String(today.getMonth() + 1).padStart(2, '0')}/${String(today.getDate()).padStart(2, '0')}`;

    const newAnnouncement = {
        type: typeSelect.value,
        text: textInput.value.trim(),
        date: dateStr,
        icon: getTypeIcon(typeSelect.value),
        createdAt: Date.now()
    };

    if (isFirebaseReady()) {
        // 儲存到 Firebase
        database.ref('announcements').push(newAnnouncement)
            .then(() => {
                textInput.value = '';
                typeSelect.value = 'info';
                // Firebase 的 on('value') 監聽器會自動更新 UI
            })
            .catch(error => {
                alert('新增公告失敗：' + error.message);
            });
    } else {
        // 本地模式
        announcements.unshift({ ...newAnnouncement, id: Date.now().toString() });
        textInput.value = '';
        typeSelect.value = 'info';
        renderAnnouncementEditList();
        renderAnnouncementList();
    }
}

function deleteAnnouncement(id) {
    if (!confirm('確定要刪除這則公告嗎？')) return;

    if (isFirebaseReady()) {
        // 從 Firebase 刪除
        database.ref('announcements/' + id).remove()
            .catch(error => {
                alert('刪除失敗：' + error.message);
            });
    } else {
        // 本地模式
        const index = parseInt(id);
        if (!isNaN(index)) {
            announcements.splice(index, 1);
        } else {
            announcements = announcements.filter(a => a.id !== id);
        }
        renderAnnouncementEditList();
        renderAnnouncementList();
    }
}

function saveAnnouncements() {
    // 在 Firebase 模式下，資料已即時儲存
    // 此函數主要用於關閉 Modal 並顯示確認訊息
    document.getElementById('announcement-edit-modal').classList.remove('show');

    if (isFirebaseReady()) {
        alert('公告已儲存至雲端資料庫！所有使用者都能看到更新。');
    } else {
        alert('公告已儲存（本地模式）。\n\n注意：請設定 Firebase 以啟用雲端儲存功能。');
    }
}
