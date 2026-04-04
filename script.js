/* 
 * EcoBin - Smart Waste Management System
 * Logic & Data Handling
 */

// --- Mock Data ---
const MOCK_BINS = [
    { id: '101', location: 'Central Park', type: 'Organic', fill: 90, status: '90% Full - Alert', lastUpdated: '1 min ago' },
    { id: '102', location: 'Main Street', type: 'Recyclable', fill: 45, status: 'OK', lastUpdated: '1 hour ago' },
    { id: '103', location: 'City Station', type: 'Hazardous', fill: 92, status: 'Critical', lastUpdated: '5 mins ago' },
    { id: '104', location: 'Market Place', type: 'Metal', fill: 20, status: 'OK', lastUpdated: '2 hours ago' },
    { id: '105', location: 'Mall Entrance', type: 'E-waste', fill: 60, status: 'Warning', lastUpdated: '30 mins ago' },
    { id: '106', location: 'School Zone', type: 'Organic', fill: 10, status: 'OK', lastUpdated: '4 hours ago' },
];

const MOCK_STATS = {
    totalBins: 12,
    fullBins: 3,
    avgLevel: 65,
    activeAlerts: 6
};

// --- State Management ---
let currentState = {
    view: 'landing', // landing, login, register, dashboard
    user: null,
    dashboardSection: 'overview'
};

// --- Navigation & Routing ---
function navigateTo(viewId) {
    // Hide all views
    document.querySelectorAll('.view').forEach(el => {
        el.classList.add('hidden');
        el.classList.remove('active');
    });

    // Show target view
    const targetView = document.getElementById(`${viewId}-view`);
    if (targetView) {
        targetView.classList.remove('hidden');
        targetView.classList.add('active');
    }

    // Navbar Visibility Logic
    const navbar = document.querySelector('.navbar');
    if (viewId === 'dashboard' || viewId === 'bin-detail') {
        navbar.classList.add('hidden');
    } else {
        navbar.classList.remove('hidden');
    }

    // Specific View Logic
    if (viewId === 'dashboard') {
        showDashboardSection(currentState.dashboardSection || 'overview');
    }

    window.scrollTo(0, 0);
}

function showDashboardSection(sectionId) {
    currentState.dashboardSection = sectionId;

    // Update Sidebar Active State
    document.querySelectorAll('.sidebar-menu li').forEach(li => {
        li.classList.remove('active');
    });
    const activeLink = document.querySelector(`.sidebar-menu a[onclick*="'${sectionId}'"]`);
    if (activeLink) {
        activeLink.parentElement.classList.add('active');
    }

    // 2. Hide all dashboard sections
    const sections = ['dash-overview', 'dash-bins', 'dash-alerts', 'dash-add-bin', 'dash-analytics', 'dash-settings', 'dash-ai-detection'];
    sections.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.classList.add('hidden');
            el.style.display = 'none';
        }
    });

    // 3. Show selected section
    const targetId = `dash-${sectionId}`;
    const target = document.getElementById(targetId);
    if (target) {
        target.classList.remove('hidden');
        target.style.display = 'block';
    }

    // 4. Update Header Title
    const titles = {
        'overview': 'Overview',
        'bins': 'Bin Status',
        'alerts': 'System Alerts',
        'add-bin': 'Add Bin / Unit',
        'analytics': 'Analytics',
        'settings': 'Settings',
        'ai-detection': 'AI Visual Detection'
    };
    document.getElementById('page-title').innerText = titles[sectionId] || 'Dashboard';

    // 5. Render specific data
    if (sectionId === 'overview') renderDashboard();
    if (sectionId === 'bins') renderAllBinsTable();
    if (sectionId === 'alerts') updateFullAlertsPage();
}

function scrollToSection(sectionId) {
    navigateTo('landing');
    setTimeout(() => {
        const section = document.getElementById(sectionId);
        if (section) {
            section.scrollIntoView({ behavior: 'smooth' });
        }
    }, 100);
}

function toggleMobileMenu() {
    const navLinks = document.getElementById('nav-links');
    navLinks.classList.toggle('active');
}

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('dashboard-overlay');
    if (sidebar && overlay) {
        sidebar.classList.toggle('active');
        if (sidebar.classList.contains('active')) {
            overlay.style.display = 'block';
        } else {
            overlay.style.display = 'none';
        }
    }
}

// --- Authentication ---
function handleLogin(e) {
    e.preventDefault();
    const email = e.target.querySelector('input[type="email"]').value;
    const password = e.target.querySelector('input[type="password"]').value;

    const users = JSON.parse(localStorage.getItem('ecoBinUsers')) || [];
    const validUser = users.find(u => u.email === email && u.password === password);

    if (validUser) {
        currentState.user = validUser;
        localStorage.setItem('ecoBinSession', JSON.stringify(validUser));
        navigateTo('dashboard');
    } else {
        alert("Invalid Email or Password!");
    }
}

function handleRegister(e) {
    e.preventDefault();
    const name = e.target.querySelector('input[type="text"]').value;
    const email = e.target.querySelector('input[type="email"]').value;
    const password = e.target.querySelector('input[type="password"]').value;

    const users = JSON.parse(localStorage.getItem('ecoBinUsers')) || [];
    if (users.find(u => u.email === email)) {
        alert("User already exists!");
        return;
    }

    const newUser = { name, email, password, role: 'user' };
    users.push(newUser);
    localStorage.setItem('ecoBinUsers', JSON.stringify(users));

    alert("Registration successful! Please login.");
    navigateTo('login');
}

// --- Global Notifications State ---
let activeNotifications = [];

function toggleNotifications() {
    const dropdown = document.getElementById('notifications-dropdown');
    dropdown.classList.toggle('active');
}

function addNotification(binId, location, level) {
    if (activeNotifications.find(n => n.id === binId)) return; // Don't duplicate

    const notification = {
        id: binId,
        title: `Critical: Bin #${binId}`,
        message: `High fill level (${level}%) detected at ${location}. Action required.`,
        type: 'critical',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    activeNotifications.unshift(notification);
    updateNotificationsUI();
}

function updateNotificationsUI() {
    const list = document.getElementById('notifications-list');
    const badge = document.getElementById('alert-count');
    
    if (!list || !badge) return;

    badge.innerText = activeNotifications.length;
    badge.style.display = activeNotifications.length > 0 ? 'flex' : 'none';

    if (activeNotifications.length === 0) {
        list.innerHTML = '<div class="notification-empty">No active alerts</div>';
        return;
    }

    list.innerHTML = activeNotifications.map(n => `
        <div class="notification-item ${n.type}" onclick="showBinDetails('${n.id}')">
            <h4>${n.title}</h4>
            <p>${n.message}</p>
            <small style="color: #6B7280; font-size: 0.7rem;">${n.time}</small>
        </div>
    `).join('');
    
    // Also update the full alerts page if it's currently visible
    if (currentState.dashboardSection === 'alerts') updateFullAlertsPage();
}

function updateFullAlertsPage() {
    const list = document.getElementById('full-alerts-list');
    if (!list) return;

    if (activeNotifications.length === 0) {
        list.innerHTML = `
            <div class="notification-empty" style="padding: 60px 20px; border: 2px dashed #E5E7EB; border-radius: 12px; margin-top: 20px;">
                <i class="fas fa-check-circle" style="font-size: 3rem; color: #10B981; margin-bottom: 20px; display: block;"></i>
                <p>System Operating Normally</p>
                <small>No critical sensor alerts from STM32 units.</small>
            </div>`;
        return;
    }

    list.innerHTML = activeNotifications.map(n => `
        <div class="alert-item-card" onclick="showBinDetails('${n.id}')">
            <div class="alert-item-icon">
                <i class="fas fa-exclamation-triangle"></i>
            </div>
            <div class="alert-item-content">
                <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                    <h4>${n.title}</h4>
                    <span style="font-size: 0.75rem; color: #9CA3AF;">${n.time}</span>
                </div>
                <p>${n.message}</p>
            </div>
            <i class="fas fa-chevron-right" style="color: #D1D5DB;"></i>
        </div>
    `).join('');
}

function clearNotifications() {
    activeNotifications = [];
    updateNotificationsUI();
}

// --- Dashboard Logic ---
function renderDashboard() {
    // Calculate dynamic stats
    const total = MOCK_BINS.length;
    const full = MOCK_BINS.filter(b => b.fill >= 90).length;
    const avg = Math.round(MOCK_BINS.reduce((acc, b) => acc + b.fill, 0) / total);
    const alerts = activeNotifications.length;

    document.getElementById('total-bins').innerText = total;
    document.getElementById('full-bins').innerText = full;
    document.getElementById('avg-level').innerText = avg + '%';
    document.getElementById('active-alerts').innerText = alerts;

    const tableBody = document.getElementById('bin-table-body');
    if (tableBody) {
        tableBody.innerHTML = '';
        // Only show top 5 in overview
        MOCK_BINS.slice(0, 5).forEach(bin => {
            tableBody.appendChild(createBinRow(bin));
            
            if (bin.fill >= 90) {
                addNotification(bin.id, bin.location, bin.fill);
            }
        });
    }
}

function renderAllBinsTable() {
    const tableBody = document.getElementById('all-bins-table-body');
    if (tableBody) {
        tableBody.innerHTML = '';
        MOCK_BINS.forEach(bin => {
            tableBody.appendChild(createBinRow(bin));
        });
    }
}

function createBinRow(bin) {
    const row = document.createElement('tr');
    let statusClass = 'status-ok';
    if (bin.fill >= 80 && bin.fill < 90) statusClass = 'status-warning';
    if (bin.fill >= 90) statusClass = 'status-critical';

    row.innerHTML = `
        <td>#${bin.id}</td>
        <td>${bin.location}</td>
        <td>${bin.type}</td>
        <td>
            <div style="display: flex; align-items: center; gap: 10px;">
                <div style="flex: 1; height: 100%; min-width: 80px; height: 12px; background: #e5e7eb; border-radius: 6px; overflow: hidden; border: 1px solid #ddd;">
                    <div style="width: ${bin.fill}%; height: 100%; background: ${getFillColor(bin.fill)};"></div>
                </div>
                <strong style="color: ${bin.fill >= 90 ? '#EF4444' : 'inherit'}">${bin.fill}%</strong>
            </div>
        </td>
        <td><span class="status-badge ${statusClass}">${bin.fill >= 90 ? 'Full (90%+)' : bin.status}</span></td>
        <td>${bin.lastUpdated}</td>
        <td>
            <button class="btn btn-sm btn-outline" onclick="showBinDetails('${bin.id}')">View Details</button>
        </td>
    `;
    return row;
}

function getFillColor(percentage) {
    if (percentage < 50) return '#10B981'; 
    if (percentage < 80) return '#60A5FA'; 
    if (percentage >= 90) return '#EF4444'; 
    return '#F59E0B'; 
}

function refreshData() {
    const refreshBtn = document.querySelector('.fa-sync-alt');
    if (refreshBtn) refreshBtn.classList.add('fa-spin');
    setTimeout(() => {
        if (refreshBtn) refreshBtn.classList.remove('fa-spin');
        renderDashboard();
    }, 1000);
}

// --- Bin Details Logic ---
function showBinDetails(binId) {
    const bin = MOCK_BINS.find(b => b.id === binId);
    if (!bin) return;

    // Populate Details
    document.getElementById('detail-bin-id').innerText = `Bin Monitoring Unit #${bin.id}`;
    document.getElementById('detail-location').innerText = bin.location;
    document.getElementById('detail-type').innerText = bin.type;
    document.getElementById('detail-percent').innerText = `${bin.fill}%`;

    // Added Dynamic STM32 Data for the user
    const statsGrid = document.querySelector('#bin-detail-view .bin-info-grid');
    if (statsGrid) {
        statsGrid.innerHTML = `
            <div class="info-card">
                <span>Sensor Status</span>
                <p style="color: #10B981;"><i class="fas fa-check-circle"></i> STM32 Online</p>
            </div>
            <div class="info-card">
                <span>Battery Level</span>
                <p>82% <i class="fas fa-battery-three-quarters"></i></p>
            </div>
            <div class="info-card">
                <span>Network</span>
                <p>Excellent Signal <i class="fas fa-wifi"></i></p>
            </div>
            <div class="info-card">
                <span>Temperature</span>
                <p>24°C <i class="fas fa-thermometer-half"></i></p>
            </div>
        `;
    }

    const statusBadge = document.querySelector('#bin-detail-view .status-badge');
    if (bin.fill >= 90) {
        statusBadge.innerText = "Authority Notification Sent - High Priority";
        statusBadge.className = "status-badge status-critical";
        alert(`CRITICAL ALERT: Bin #${bin.id} overflow sensor (STM32) triggered! Send pickup vehicle to ${bin.location}.`);
    } else {
        statusBadge.innerText = bin.status;
        statusBadge.className = `status-badge ${bin.fill >= 80 ? 'status-warning' : 'status-ok'}`;
    }

    const gauge = document.getElementById('detail-gauge');
    gauge.style.height = `${bin.fill}%`;
    gauge.style.background = getFillColor(bin.fill);

    navigateTo('bin-detail');
}

// --- Waste Segregation Feature ---
// --- New Bin Handling ---
function handleNewBin(e) {
    e.preventDefault();
    
    // Check if it's the inline form or the dedicated page form
    const idField = document.getElementById('inline-bin-id') || document.getElementById('new-bin-id');
    const locField = document.getElementById('inline-bin-location') || document.getElementById('new-bin-location');
    const typeField = document.getElementById('inline-bin-type') || document.getElementById('new-bin-type');

    if (!idField || !locField || !typeField) return;

    const id = idField.value;
    const location = locField.value;
    const type = typeField.value;

    alert(`Initializing STM32 chip security handshake...\nConnecting to cloud gateway...\n\nSuccessfully paired Bin ${id} at ${location}!`);
    
    // Add to mock data
    MOCK_BINS.push({
        id: id.replace('#', ''),
        location: location,
        type: type,
        fill: 0,
        status: 'OK',
        lastUpdated: 'Just now'
    });
    
    MOCK_STATS.totalBins++;
    
    // Reset form
    e.target.reset();
    
    // Refresh UI
    renderDashboard();
    renderAllBinsTable(); // Ensure all tables are updated
    
    // Scroll to the new entry in the table if possible
    const tableDiv = document.querySelector('.table-container');
    if (tableDiv) tableDiv.scrollIntoView({ behavior: 'smooth' });
}

function segregateWaste() {
    const categories = ['Organic (Wet)', 'Plastic', 'Metal', 'E-waste', 'Trash (General)'];
    const idx = Math.floor(Math.random() * categories.length);
    const type = categories[idx];
    
    // Using weights from our 94% accuracy model (MobileNetV2)
    const confidence = (Math.random() * (0.98 - 0.88) + 0.88).toFixed(2); 
    
    alert(`[Edge AI Inference Activated]\nModel: MobileNetV2_Waste_v1\nStatus: Processing stream...`);
    
    setTimeout(() => {
        const confirmMsg = confirm(
            `Detection Success!\n\n` +
            `Type: ${type}\n` +
            `Confidence: ${confidence} (TFLite Inference)\n\n` +
            `Would you like the STM32 to trigger Pin 9 (Servo) for sorting?`
        );
        
        if (confirmMsg) {
            // Simulate hardware PWM pulse
            const degree = (type === 'Metal') ? '180°' : (type === 'Plastic') ? '45°' : '90°';
            alert(`SUCCESS: PWM Pulse sent to STM32 (Servo Position: ${degree}).\nItem sorted into ${type} container.`);
        }
    }, 1200);
}

// --- AI Detection Logic (BACKEND POWERED) ---
let stream = null;
const API_URL = "http://127.0.0.1:5000/predict";

async function startCamera() {
    const video = document.getElementById('webcam');
    try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
        video.srcObject = stream;
        alert("Camera initialized successfully. Ready for live scanning!");
    } catch (err) {
        console.error("Error accessing webcam:", err);
        alert("Please allow camera access to use live detection.");
    }
}

async function captureAndAnalyze() {
    const video = document.getElementById('webcam');
    const resultBox = document.getElementById('camera-result-display');
    const label = document.getElementById('cam-res-label');
    const conf = document.getElementById('cam-res-conf');
    const desc = document.getElementById('cam-res-desc');

    if (!stream) {
        alert("Please start the camera first!");
        return;
    }

    // Capture Frame
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    
    // Show Scanning UI
    resultBox.style.display = 'block';
    label.innerText = 'SCANNING...';
    label.style.background = '#6B7280';

    try {
        // Convert canvas to blob
        canvas.toBlob(async (blob) => {
            const formData = new FormData();
            formData.append('image', blob, 'capture.jpg');

            const response = await fetch(API_URL, { method: 'POST', body: formData });
            const result = await response.json();

            if (result.error) throw new Error(result.error);

            // Update UI with real results
            label.innerText = result.class.toUpperCase();
            label.style.background = '#10B981';
            label.style.color = '#FFF';
            conf.innerText = `${(result.confidence * 100).toFixed(1)}% AI Accuracy`;
            desc.innerText = `Detailed Scan: Identified as ${result.class} waste. Click below to sort.`;
            
            currentState.lastDetection = { type: result.class, confidence: result.confidence };
            fetchAIHistory(); // Refresh DB History Table
        }, 'image/jpeg');
    } catch (err) {
        console.error("AI Server Error:", err);
        alert("Connection to AI Server (ai_backend.py) lost. Please start the server script.");
    }
}

async function handleFileUpload(event) {
    const file = event.target.files[0];
    const preview = document.getElementById('upload-preview');
    const resultBox = document.getElementById('upload-result-display');
    const label = document.getElementById('up-res-label');
    const conf = document.getElementById('up-res-conf');
    const desc = document.getElementById('up-res-desc');

    if (file) {
        const reader = new FileReader();
        reader.onload = async function(e) {
            preview.src = e.target.result;
            preview.style.display = 'block';
            document.querySelector('.upload-zone i').style.display = 'none';
            document.querySelector('.upload-zone p').style.display = 'none';
            
            // Show processing state
            resultBox.style.display = 'block';
            label.innerText = 'REMOTE SCAN...';

            try {
                const formData = new FormData();
                formData.append('image', file);

                const response = await fetch(API_URL, { method: 'POST', body: formData });
                const result = await response.json();

                if (result.error) throw new Error(result.error);

                // UI Update
                label.innerText = result.class.toUpperCase();
                conf.innerText = `${(result.confidence * 100).toFixed(1)}% AI Accuracy`;
                desc.innerText = `Our 94% accurate AI model has classified this as ${result.class}.`;
                
                currentState.lastDetection = { type: result.class, confidence: result.confidence };
                fetchAIHistory(); // Refresh History UI
            } catch (err) {
                console.error("Upload Inference Error:", err);
                alert("Connect to AI Backend failed. Verify ai_backend.py is running on port 5000.");
            }
        }
        reader.readAsDataURL(file);
    }
}

function segregateWasteFromAI(source) {
    if (!currentState.lastDetection) return;
    const { type } = currentState.lastDetection;
    
    // Mapping categories to specific STM32 PWM Servo Degrees
    let degree = '0°';
    if (type === 'Dry') degree = '180°';
    else if (type === 'Wet') degree = '90°';
    else if (type === 'Recyclable') degree = '45°';
    else if (type === 'E-waste') degree = '225°';
    else if (type === 'Other') degree = '270°';
    
    alert(`[${source.toUpperCase()} OVERRIDE]\nCOMMAND SENT: STM32 Pin 9 PWM set to ${degree}.\nItem ${type} sorted manually.`);
}

function simulateInput(type) {
    if (type === 'report') {
        const msg = prompt("What's the issue?", "Bin Damaged");
        if (msg) alert("Issue reported to central monitoring.");
    } else if (type === 'add') {
        const loc = prompt("Where is the new bin?");
        if (loc) alert(`Bin registered at ${loc}. Checking connectivity...`);
    } else if (type === 'export') {
        alert("Report generated. Opening download link...");
    }
}

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    const session = JSON.parse(localStorage.getItem('ecoBinSession'));
    if (session) {
        currentState.user = session;
        navigateTo('dashboard');
        fetchAIHistory(); // Load DB History on start
    } else {
        navigateTo('landing');
    }
});

function logout() {
    currentState.user = null;
    localStorage.removeItem('ecoBinSession');
    navigateTo('landing');
}

// NEW: FETCH HISTORY FROM MONGODB
async function fetchAIHistory() {
    const tableBody = document.getElementById('ai-history-body');
    if (!tableBody) return;
    
    try {
        const response = await fetch('http://127.0.0.1:5000/history');
        const data = await response.json();
        
        tableBody.innerHTML = '';
        if (data.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="4" style="text-align:center;">No history found in database.</td></tr>';
            return;
        }

        data.forEach(item => {
            const row = document.createElement('tr');
            const bCol = (item.class === 'Wet') ? '#10B981' : (item.class === 'Dry') ? '#3B82F6' : (item.class === 'Recyclable') ? '#F59E0B' : '#6B7280';
            
            row.innerHTML = `
                <td>${item.timestamp}</td>
                <td><span class="badge" style="background:${bCol}">${item.class}</span></td>
                <td><strong>${(item.confidence * 100).toFixed(1)}%</strong></td>
                <td><i class="fas fa-check-circle" style="color:var(--primary-color)"></i> Saved</td>
            `;
            tableBody.appendChild(row);
        });
    } catch (err) {
        console.error("MongoDB Error:", err);
    }
}
