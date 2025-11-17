// Dashboard functionality
const CURRENT_USER_KEY = 'parental_guardian_current_user';
const SETTINGS_KEY = 'parental_guardian_settings';

function getCurrentUser() {
    return JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
}

function saveSettings(settings) {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

function getSettings() {
    return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {
        filters: {
            categories: ['adult', 'violence', 'gambling'],
            customWebsites: []
        },
        screenTime: {
            dailyLimit: 2,
            schedules: {
                study: { start: '18:00', end: '20:00' },
                sleep: { start: '21:00', end: '06:00' }
            }
        }
    };
}

function updateUsers(updatedUser) {
    const users = JSON.parse(localStorage.getItem('parental_guardian_users')) || [];
    const index = users.findIndex(u => u.id === updatedUser.id);
    if (index !== -1) {
        users[index] = updatedUser;
        localStorage.setItem('parental_guardian_users', JSON.stringify(users));
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedUser));
    }
}

// Navigation
function showSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Remove active class from all menu items
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Show selected section
    document.getElementById(`${sectionName}-section`).classList.add('active');
    
    // Activate corresponding menu item
    event.target.classList.add('active');
    
    // Load section data
    loadSectionData(sectionName);
}

function loadSectionData(sectionName) {
    const user = getCurrentUser();
    
    switch(sectionName) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'children':
            loadChildrenData();
            break;
        case 'filtering':
            loadFilterSettings();
            break;
        case 'screentime':
            loadScreenTimeSettings();
            break;
    }
}

function loadDashboardData() {
    const user = getCurrentUser();
    
    document.getElementById('totalChildren').textContent = user.children?.length || 0;
    document.getElementById('blocksToday').textContent = Math.floor(Math.random() * 10);
    document.getElementById('avgScreenTime').textContent = '2.5h';
    document.getElementById('suspiciousActivities').textContent = Math.floor(Math.random() * 3);
}

// Children Management
function showAddChildForm() {
    document.getElementById('addChildForm').classList.remove('hidden');
}

function hideAddChildForm() {
    document.getElementById('addChildForm').classList.add('hidden');
    document.getElementById('addChildFormElement').reset();
}

function loadChildrenData() {
    const user = getCurrentUser();
    const container = document.getElementById('childrenList');
    
    if (!user.children || user.children.length === 0) {
        container.innerHTML = '<p>Belum ada profil anak. Tambah anak terlebih dahulu.</p>';
        return;
    }
    
    container.innerHTML = user.children.map(child => `
        <div class="child-card">
            <div class="child-header">
                <div class="child-name">${child.name}</div>
                <div class="child-age">${child.age} tahun</div>
            </div>
            <div class="child-stats">
                <div class="stat">
                    <div>Screen Time</div>
                    <div class="stat-value">${child.screenTime || '2h 30m'}</div>
                </div>
                <div class="stat">
                    <div>Blokir Hari Ini</div>
                    <div class="stat-value">${child.blocksToday || '3'}</div>
                </div>
                <div class="stat">
                    <div>Aktivitas</div>
                    <div class="stat-value">${child.activities || 'Normal'}</div>
                </div>
                <div class="stat">
                    <div>Status</div>
                    <div class="stat-value" style="color: ${child.status === 'Aman' ? '#28a745' : '#dc3545'}">
                        ${child.status || 'Aman'}
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

document.getElementById('addChildFormElement').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const user = getCurrentUser();
    const childData = {
        id: Date.now(),
        name: document.getElementById('childName').value,
        age: parseInt(document.getElementById('childAge').value),
        deviceId: document.getElementById('childDeviceId').value,
        createdAt: new Date().toISOString(),
        screenTime: '0h 0m',
        blocksToday: 0,
        activities: 'Normal',
        status: 'Aman'
    };
    
    if (!user.children) {
        user.children = [];
    }
    
    user.children.push(childData);
    updateUsers(user);
    
    hideAddChildForm();
    loadChildrenData();
    loadDashboardData();
    showAlert('Profil anak berhasil ditambahkan!', 'success');
});

// Filter Management
function loadFilterSettings() {
    const settings = getSettings();
    
    // Set checkbox states
    document.querySelectorAll('input[name="category"]').forEach(checkbox => {
        checkbox.checked = settings.filters.categories.includes(checkbox.value);
    });
    
    // Load custom websites
    const websitesList = document.getElementById('customWebsitesList');
    websitesList.innerHTML = settings.filters.customWebsites.map(website => `
        <div class="website-item">
            <span>${website}</span>
            <button class="btn-secondary" onclick="removeCustomWebsite('${website}')">Hapus</button>
        </div>
    `).join('');
}

function addCustomWebsite() {
    const urlInput = document.getElementById('websiteUrl');
    const url = urlInput.value.trim();
    
    if (!url) {
        showAlert('Masukkan URL website!', 'error');
        return;
    }
    
    const settings = getSettings();
    
    if (!settings.filters.customWebsites.includes(url)) {
        settings.filters.customWebsites.push(url);
        saveSettings(settings);
        loadFilterSettings();
        urlInput.value = '';
        showAlert('Website berhasil ditambahkan ke daftar blokir!', 'success');
    } else {
        showAlert('Website sudah ada dalam daftar!', 'error');
    }
}

function removeCustomWebsite(website) {
    const settings = getSettings();
    settings.filters.customWebsites = settings.filters.customWebsites.filter(w => w !== website);
    saveSettings(settings);
    loadFilterSettings();
    showAlert('Website dihapus dari daftar blokir!', 'success');
}

function saveFilterSettings() {
    const settings = getSettings();
    
    // Save categories
    settings.filters.categories = Array.from(document.querySelectorAll('input[name="category"]:checked'))
        .map(checkbox => checkbox.value);
    
    saveSettings(settings);
    showAlert('Pengaturan filter berhasil disimpan!', 'success');
}

// Screen Time Management
function loadScreenTimeSettings() {
    const settings = getSettings();
    
    document.getElementById('dailyLimit').value = settings.screenTime.dailyLimit;
    document.getElementById('studyStart').value = settings.screenTime.schedules.study.start;
    document.getElementById('studyEnd').value = settings.screenTime.schedules.study.end;
    document.getElementById('sleepStart').value = settings.screenTime.schedules.sleep.start;
    document.getElementById('sleepEnd').value = settings.screenTime.schedules.sleep.end;
}

function saveScreenTimeSettings() {
    const settings = getSettings();
    
    settings.screenTime.dailyLimit = parseInt(document.getElementById('dailyLimit').value);
    settings.screenTime.schedules.study.start = document.getElementById('studyStart').value;
    settings.screenTime.schedules.study.end = document.getElementById('studyEnd').value;
    settings.screenTime.schedules.sleep.start = document.getElementById('sleepStart').value;
    settings.screenTime.schedules.sleep.end = document.getElementById('sleepEnd').value;
    
    saveSettings(settings);
    showAlert('Pengaturan screen time berhasil disimpan!', 'success');
}

// Reports
function generateDailyReport() {
    const user = getCurrentUser();
    const settings = getSettings();
    
    const report = `
        <div class="report-card">
            <h3>Laporan Harian - ${new Date().toLocaleDateString('id-ID')}</h3>
            <div class="report-stats">
                <p><strong>Total Anak:</strong> ${user.children?.length || 0}</p>
                <p><strong>Website Diblokir:</strong> ${settings.filters.customWebsites.length + 3}</p>
                <p><strong>Rata-rata Screen Time:</strong> 2.5 jam</p>
                <p><strong>Aktivitas Mencurigakan:</strong> 0</p>
            </div>
            <div class="report-actions">
                <button class="btn-primary" onclick="downloadReport()">Download PDF</button>
            </div>
        </div>
    `;
    
    document.getElementById('reportContent').innerHTML = report;
}

function generateWeeklyReport() {
    const report = `
        <div class="report-card">
            <h3>Laporan Mingguan - ${new Date().toLocaleDateString('id-ID')}</h3>
            <div class="report-stats">
                <p><strong>Trend Screen Time:</strong> Stabil</p>
                <p><strong>Website Paling Sering Diblokir:</strong> youtube.com, tiktok.com</p>
                <p><strong>Waktu Puncak Aktivitas:</strong> 18:00-21:00</p>
                <p><strong>Rekomendasi:</strong> Pertahankan pengaturan saat ini</p>
            </div>
            <div class="report-actions">
                <button class="btn-primary" onclick="downloadReport()">Download PDF</button>
            </div>
        </div>
    `;
    
    document.getElementById('reportContent').innerHTML = report;
}

function downloadReport() {
    showAlert('Fitur download akan segera tersedia!', 'success');
}

// Utility Functions
function showAlert(message, type) {
    const alert = document.createElement('div');
    alert.className = `alert ${type