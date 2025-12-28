/* ==========================================================================
   CONFIG & DATA
   ========================================================================== */
const CONFIG = {
    user: {
        name: "Huỳnh Bình An", class: "Novice Scholar",
        level: 5, avatar: "https://ui-avatars.com/api/?name=H+A&background=00ffcc&color=000&size=128"
    },
    // Danh sách "Boss" đã cập nhật đầy đủ
    leaderboard: [
        { rank: 1, name: "Elon Musk", title: "Tech Titan", score: 1000000, tier: "rank-s" },
        { rank: 2, name: "Cristiano Ronaldo", title: "The GOAT", score: 985000, tier: "rank-s" },
        { rank: 3, name: "Faker", title: "Demon King", score: 920000, tier: "rank-s" },
        { rank: 50, name: "Lisa", title: "Global Star", score: 750000, tier: "rank-s" },
        { rank: 120, name: "Nguyễn Thành Trung", title: "Axie Founder", score: 480000, tier: "rank-s" },
        { rank: 1000, name: "Karina (Aespa)", title: "AI Visual", score: 420000, tier: "rank-a" },
        { rank: 2000, name: "Hanni (NewJeans)", title: "Gucci Amb", score: 350000, tier: "rank-a" },
        { rank: 5000, name: "Lê Quang Liêm", title: "Grandmaster", score: 320000, tier: "rank-a" },
        { rank: 8000, name: "Sơn Tùng M-TP", title: "V-Pop Prince", score: 250000, tier: "rank-a" },
        { rank: 12000, name: "Minju (ILLIT)", title: "Super Rookie", score: 210000, tier: "rank-a" },
        { rank: 30000, name: "Levi (GAM)", title: "Captain", score: 140000, tier: "rank-a" },
        { rank: 45000, name: "Hiếu PC", title: "Cyber Security", score: 120000, tier: "rank-a" },
        { rank: 150000, name: "Khánh Vy", title: "MC/Polyglot", score: 75000, tier: "rank-b" },
        { rank: 350000, name: "Hannah (Japan)", title: "Vlogger", score: 55000, tier: "rank-b" },
        { rank: 4500000000, name: "Average Joe", title: "Citizen", score: 10000, tier: "" }
    ]
};

const DEFAULT_DB = {
    lastLoginDate: "",
    stats: { FIN: 0, PHY: 0, INT: 0, SOC: 0, SKL: 0 },
    quests: {
        FIN: { 
            name: "TÀI CHÍNH", color: "#ffd700",
            daily: [ { id: "f_d1", text: "Không tiêu hoang", xp: 5, done: false }, { id: "f_d2", text: "Kiếm thêm thu nhập", xp: 10, done: false } ],
            oneTime: [ { id: "f_m1", text: "Tiết kiệm > 5tr", xp: 1000, done: false }, { id: "f_l1", text: "Net Worth $10k", xp: 50000, done: false } ],
            badHabits: [ { id: "f_b1", text: "Mua đồ vô bổ", xp: -50 } ]
        },
        PHY: { 
            name: "THỂ CHẤT", color: "#ff3366",
            daily: [ { id: "p_d1", text: "Hít đất 30 cái", xp: 5, done: false }, { id: "p_d2", text: "Không nước ngọt", xp: 5, done: false } ],
            oneTime: [ { id: "p_m1", text: "Bench Press 40kg", xp: 2000, done: false }, { id: "p_l1", text: "Body Fat 12%", xp: 20000, done: false } ],
            badHabits: [ { id: "p_b1", text: "Thức khuya sau 1h", xp: -20 }, { id: "p_b2", text: "Bỏ tập", xp: -15 } ]
        },
        INT: { 
            name: "TRÍ TUỆ", color: "#00e5ff",
            daily: [ { id: "i_d1", text: "Học Anh Văn 30p", xp: 10, done: false }, { id: "i_d2", text: "Đọc sách", xp: 10, done: false } ],
            oneTime: [ { id: "i_m1", text: "IELTS 6.5", xp: 5000, done: false }, { id: "i_l1", text: "Tốt nghiệp ĐH", xp: 10000, done: false } ],
            badHabits: [ { id: "i_b1", text: "Lướt TikTok > 1h", xp: -25 } ]
        },
        SOC: { 
            name: "XÃ HỘI", color: "#b388ff",
            daily: [ { id: "s_d1", text: "Giao tiếp tự tin", xp: 10, done: false } ],
            oneTime: [ { id: "s_m1", text: "Có người yêu", xp: 15000, done: false } ],
            badHabits: [ { id: "s_b1", text: "Ru rú trong phòng cả ngày", xp: -15 } ]
        },
        SKL: { 
            name: "KỸ NĂNG", color: "#76ff03",
            daily: [ { id: "k_d1", text: "Viết lách/Code 30p", xp: 10, done: false } ],
            oneTime: [ { id: "k_m1", text: "Hoàn thành 1 project", xp: 2000, done: false } ],
            badHabits: [ { id: "k_b1", text: "Trì hoãn công việc", xp: -20 } ]
        }
    }
};

/* ==========================================================================
   CORE FUNCTIONS
   ========================================================================== */
let myData = {}; 
let currentStatKey = "";
let currentTab = "daily";
let myChart = null; // Biến giữ biểu đồ

function loadData() {
    const stored = localStorage.getItem("myLifeRPG_V4_Hardcore");
    if (stored) {
        myData = JSON.parse(stored);
        checkDailyReset(); // Kiểm tra hao mòn và reset
    } else {
        myData = JSON.parse(JSON.stringify(DEFAULT_DB));
        myData.lastLoginDate = new Date().toDateString();
        saveData();
    }
}

function saveData() {
    localStorage.setItem("myLifeRPG_V4_Hardcore", JSON.stringify(myData));
    renderProfile(); 
}

// === LOGIC HAO MÒN (DECAY SYSTEM) ===
function checkDailyReset() {
    const today = new Date().toDateString();
    if (myData.lastLoginDate !== today) {
        // 1. Reset Daily Quests
        for (const key in myData.quests) {
            if (myData.quests[key].daily) {
                myData.quests[key].daily.forEach(q => q.done = false);
            }
            
            // 2. HAO MÒN: Trừ 0.5% tổng điểm tích lũy mỗi ngày trôi qua
            // Để ép người dùng phải duy trì phong độ
            if(myData.stats[key] > 0) {
                const decay = Math.ceil(myData.stats[key] * 0.005); // 0.5%
                myData.stats[key] -= decay;
                console.log(`Decay ${key}: -${decay} pts`);
            }
        }
        
        myData.lastLoginDate = today;
        saveData();
        alert("⚠️ NGÀY MỚI: Chỉ số đã bị hao mòn nhẹ (0.5%). Hãy cày lại để bù đắp!");
    }
}

/* ==========================================================================
   GAMEPLAY LOGIC
   ========================================================================== */
function toggleQuest(catKey, type, index) {
    const quest = myData.quests[catKey][type][index];
    const isCompleting = !quest.done; 
    quest.done = isCompleting;

    if (type === 'daily') {
        if (isCompleting) myData.stats[catKey] += quest.xp;
        else myData.stats[catKey] -= quest.xp;
    }
    saveData();
    switchTab(currentTab);
}

// Logic cho Bad Habits (Bấm là trừ luôn, không có undo)
function triggerBadHabit(catKey, index) {
    if(confirm("Bạn lỡ phạm phải thói quen xấu này? Sẽ bị TRỪ ĐIỂM!")) {
        const habit = myData.quests[catKey].badHabits[index];
        myData.stats[catKey] += habit.xp; // habit.xp là số âm
        if(myData.stats[catKey] < 0) myData.stats[catKey] = 0; // Không âm
        
        saveData();
        alert(`Đã phạt: ${habit.xp} điểm ${catKey}`);
    }
}

function addNewQuest() {
    const nameInput = document.getElementById("new-quest-input");
    const xpInput = document.getElementById("new-quest-xp");
    const text = nameInput.value.trim();
    let xpValue = parseInt(xpInput.value);

    if (!text) return alert("Nhập tên nhiệm vụ!");
    if (!xpValue) xpValue = 10;

    const newQuest = {
        id: currentStatKey + '_' + Date.now(),
        text: text,
        xp: xpValue,
        done: false,
        isCustom: true
    };

    // Nếu đang ở tab Bad Habits, đảm bảo XP là số âm
    if (currentTab === 'badHabits') {
        newQuest.xp = -Math.abs(xpValue);
    }

    myData.quests[currentStatKey][currentTab].push(newQuest);
    saveData();
    nameInput.value = "";
    switchTab(currentTab);
}

function deleteQuest(index) {
    if(confirm("Xóa nhiệm vụ này?")) {
        myData.quests[currentStatKey][currentTab].splice(index, 1);
        saveData();
        switchTab(currentTab);
    }
}

/* ==========================================================================
   CALCULATION & RENDER
   ========================================================================== */
function calculateScore(catKey) {
    let score = myData.stats[catKey] || 0; 
    if (myData.quests[catKey].oneTime) {
        myData.quests[catKey].oneTime.forEach(q => {
            if (q.done) score += q.xp;
        });
    }
    return score;
}

function calculateOverallCP() {
    let total = 0;
    ['FIN', 'PHY', 'INT', 'SOC', 'SKL'].forEach(c => total += calculateScore(c));
    return Math.floor(total / 5);
}

function formatNumber(num) { return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, "."); }

function renderProfile() {
    if (!document.getElementById("profile-name")) return;

    const overallCP = calculateOverallCP();
    document.getElementById("profile-name").innerText = CONFIG.user.name;
    document.getElementById("profile-class").innerText = CONFIG.user.class;
    document.getElementById("profile-level").innerText = Math.floor(overallCP / 2000) + 1;
    document.getElementById("profile-score").innerText = formatNumber(overallCP);

    const grid = document.getElementById("stats-grid");
    grid.innerHTML = "";

    // Data cho biểu đồ
    const chartData = [];
    const chartLabels = [];

    for (const key in myData.quests) {
        const catData = myData.quests[key];
        const currentScore = calculateScore(key);
        
        // Push data vào mảng vẽ biểu đồ
        chartLabels.push(catData.name);
        chartData.push(currentScore);

        const displayPercent = Math.min((currentScore / 10000) * 100, 100); 
        
        grid.innerHTML += `
            <div class="stat-card" data-type="${key}" onclick="openModal('${key}')">
                <div style="display:flex; justify-content:space-between; color:${catData.color}; font-weight:bold;">
                    <span>${catData.name}</span>
                    <span>${formatNumber(currentScore)} pts</span>
                </div>
                <div class="progress-bg">
                    <div class="progress-fill" style="width:${displayPercent}%; background-color:${catData.color}"></div>
                </div>
            </div>
        `;
    }

    // VẼ BIỂU ĐỒ RADAR
    renderChart(chartLabels, chartData);
}

function renderChart(labels, data) {
    const ctx = document.getElementById('statsChart');
    if(!ctx) return;

    if (myChart) myChart.destroy(); // Xóa biểu đồ cũ để vẽ lại

    myChart = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Stats Profile',
                data: data,
                backgroundColor: 'rgba(0, 255, 204, 0.2)',
                borderColor: '#00ffcc',
                pointBackgroundColor: '#fff',
                pointBorderColor: '#00ffcc',
                borderWidth: 2
            }]
        },
        options: {
            maintainAspectRatio: false,
            scales: {
                r: {
                    angleLines: { color: '#333' },
                    grid: { color: '#333' },
                    pointLabels: { color: '#e0e0e0', font: { size: 12 } },
                    ticks: { display: false, backdropColor: 'transparent' }
                }
            },
            plugins: {
                legend: { display: false }
            }
        }
    });
}

// ... (renderLeaderboard giữ nguyên như cũ) ...
function renderLeaderboard() {
    const list = document.getElementById("leaderboard-list");
    if (!list) return;
    const userEntry = { rank: 999, name: CONFIG.user.name + " (YOU)", title: CONFIG.user.class, score: calculateOverallCP(), isUser: true };
    const displayList = [...CONFIG.leaderboard, userEntry].sort((a,b) => b.score - a.score);
    list.innerHTML = "";
    displayList.forEach(p => {
        const rowClass = p.isUser ? "background: rgba(0, 255, 204, 0.1); border: 1px solid var(--accent-color);" : "";
        let rankColor = "#888";
        if(p.tier === 'rank-s') rankColor = "#ffd700";
        if(p.tier === 'rank-a') rankColor = "#ff3366";
        if(p.tier === 'rank-b') rankColor = "#00e5ff";

        list.innerHTML += `
            <tr style="${rowClass}">
                <td style="color:${rankColor}; font-weight:bold;">#${p.isUser && p.score < 10000 ? "???" : p.rank}</td>
                <td>
                    <div style="font-weight:bold; font-size:1.1rem">${p.name}</div>
                    <div style="font-size:0.8rem; color:#666">${p.title}</div>
                </td>
                <td style="text-align:right; font-weight:bold; color:var(--accent-color)">${formatNumber(p.score)}</td>
            </tr>
        `;
    });
}

/* ==========================================================================
   MODAL LOGIC
   ========================================================================== */
function openModal(key) {
    currentStatKey = key;
    const data = myData.quests[key];
    document.getElementById("modal-title").innerText = data.name;
    document.getElementById("modal-title").style.color = data.color;
    document.getElementById("quest-modal").style.display = "block";
    switchTab('daily');
}

function switchTab(type) {
    currentTab = type;
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    
    // Logic highlight tab
    if(type === 'daily') document.getElementById('tab-short').classList.add('active');
    else if(type === 'oneTime') document.getElementById('tab-medium').classList.add('active');
    else document.getElementById('tab-bad').classList.add('active');

    const addBox = document.getElementById("add-quest-container");
    const container = document.getElementById("quest-list");
    container.innerHTML = "";

    // Ẩn/Hiện ô Add Quest
    if(addBox) addBox.style.display = "flex"; 

    // Render List
    const list = myData.quests[currentStatKey][type];
    
    if (!list || list.length === 0) {
        container.innerHTML = "<div style='color:#666; text-align:center; padding:20px'>Trống</div>";
        return;
    }

    list.forEach((q, index) => {
        const deleteBtn = `<span onclick="deleteQuest(${index})" style="color:#444; cursor:pointer; margin-left:10px; font-size:12px; float:right;">[X]</span>`;
        
        // Render khác nhau cho Bad Habits
        if (type === 'badHabits') {
            container.innerHTML += `
                <div class="quest-item bad-habit-item" onclick="triggerBadHabit('${currentStatKey}', ${index})">
                    <div style="flex:1">
                        <div style="font-weight:bold;">${q.text}</div>
                        <div class="quest-reward" style="color:var(--danger-color)">${q.xp} CP (Penalty)</div>
                    </div>
                </div>
            `;
        } else {
            // Render cho Daily/Milestone
            container.innerHTML += `
                <div class="quest-item" style="${q.done ? 'opacity:0.5' : ''}">
                    <div style="flex:1">
                        <div style="font-weight:bold; ${q.done ? 'text-decoration:line-through' : ''}">
                            ${q.text} ${deleteBtn}
                        </div>
                        <div class="quest-reward">+${formatNumber(q.xp)} ${type === 'daily' ? 'XP' : 'CP'}</div>
                    </div>
                    <input type="checkbox" class="quest-check" 
                        ${q.done ? "checked" : ""} 
                        onchange="toggleQuest('${currentStatKey}', '${type}', ${index})">
                </div>
            `;
        }
    });
}

function closeModal() { document.getElementById("quest-modal").style.display = "none"; }

window.onload = function() {
    loadData();
    renderProfile();
    renderLeaderboard();
    const closeBtn = document.querySelector(".close-btn");
    if(closeBtn) closeBtn.onclick = closeModal;
    window.onclick = function(e) { if(e.target == document.getElementById("quest-modal")) closeModal(); }
};