// Database State
let inventory = [
    { id: 1, name: "Panadol", stock: 12, unit: "Pills" },
    { id: 2, name: "Amoxicillin", stock: 5, unit: "Capsules" }
];

let schedule = [
    { id: 1, medId: 1, time: "08:00 AM", taken: false },
    { id: 2, medId: 2, time: "01:00 PM", taken: false }
];

const conflicts = [[1, 2]];

// --- NAVIGATION LOGIC ---
const navItems = document.querySelectorAll('.nav-item:not(.add-btn)');
navItems.forEach(item => {
    item.addEventListener('click', () => {
        const targetView = item.getAttribute('data-view');
        
        // UI Updates
        navItems.forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');
        
        document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
        document.getElementById(targetView).classList.remove('hidden');

        if(targetView === 'inventoryView') renderInventory();
        if(targetView === 'homeView') renderSchedule();
    });
});

// --- ADD MEDICINE LOGIC ---
document.getElementById('mainAddBtn').addEventListener('click', () => {
    const name = prompt("Enter Medicine Name:");
    if (name) {
        const id = inventory.length + 1;
        inventory.push({ id, name, stock: 10, unit: "Pills" });
        schedule.push({ id: schedule.length + 1, medId: id, time: "10:00 PM", taken: false });
        showToast(`${name} added to cabinet!`);
        renderInventory();
    }
});

// --- CORE FUNCTIONS ---
function renderSchedule() {
    const container = document.getElementById('scheduleContainer');
    container.innerHTML = schedule.map(item => {
        const med = inventory.find(m => m.id === item.medId);
        return `
            <div class="schedule-card ${item.taken ? 'taken' : ''}">
                <div class="time-box">${item.time}</div>
                <div class="med-info"><strong>${med.name}</strong></div>
                <button class="take-btn" onclick="takeDose(${item.id}, ${item.medId})" ${item.taken ? 'disabled' : ''}>
                    ${item.taken ? '✓' : 'Take'}
                </button>
            </div>
        `;
    }).join('');
    updateAlertBadge();
}

function renderInventory() {
    const grid = document.getElementById('inventoryGrid');
    grid.innerHTML = inventory.map(med => `
        <div class="inv-card" onclick="refillMed(${med.id})">
            <i class="fa-solid fa-pills"></i>
            <h4>${med.name}</h4>
            <p class="stock-tag ${med.stock < 5 ? 'low' : ''}">${med.stock} Left</p>
        </div>
    `).join('');
}

function takeDose(schedId, medId) {
    const item = schedule.find(s => s.id === schedId);
    const med = inventory.find(m => m.id === medId);
    
    // Conflict Check
    const takenToday = schedule.filter(s => s.taken).map(s => s.medId);
    if (conflicts.some(pair => pair.includes(medId) && pair.some(id => takenToday.includes(id)))) {
        const warning = document.getElementById('interactionWarning');
        document.getElementById('warningMsg').innerText = "Interaction Warning! Taken too close to other medicine.";
        warning.classList.remove('hidden');
        setTimeout(() => warning.classList.add('hidden'), 5000);
    }

    item.taken = true;
    med.stock--;
    document.getElementById('streakVal').innerText = "6";
    document.getElementById('todayBar').style.height = "100%";
    showToast(`${med.name} dose recorded!`);
    renderSchedule();
}

function refillMed(id) {
    const med = inventory.find(m => m.id === id);
    med.stock += 10;
    showToast(`${med.name} stock refilled!`);
    renderInventory();
    updateAlertBadge();
}

function findNearestPharmacy() {
    const btn = document.getElementById('findBtn');
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Locating...';
    setTimeout(() => {
        btn.innerHTML = '<i class="fa-solid fa-check"></i> Found Nearby';
        document.getElementById('pharmacyResult').classList.remove('hidden');
    }, 1500);
}

function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.innerText = msg;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 3000);
}

function updateAlertBadge() {
    const count = inventory.filter(m => m.stock < 5).length;
    document.getElementById('alertCount').innerText = count;
}

window.onload = renderSchedule;