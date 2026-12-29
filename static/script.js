
// FocusGuard v2.0
// Developed by Nitin

let selectedMinutes = 25;
let timeLeft = 25 * 60;
let interval = null;
let endTime = 0;

let sessions = Number(
    localStorage.getItem("sessions") || 0
);

if (!Number.isFinite(sessions) || sessions < 0) {
    sessions = 0;
}

document.getElementById("sessions").textContent = sessions;


// =========================
// Focus Timer
// =========================

function updateDisplay() {

    let minutes = Math.floor(timeLeft / 60);
    let seconds = timeLeft % 60;

    document.getElementById("timer").textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");

    let totalTime = selectedMinutes * 60;

    let progress =
        ((totalTime - timeLeft) / totalTime) * 100;

    document.getElementById("progress").value = progress;
}


function setTimer(minutes) {

    selectedMinutes = minutes;
    resetTimer();
}


function startTimer() {

    if (interval !== null) return;

    if (timeLeft === 0) {
        resetTimer();
    }

    endTime = Date.now() + timeLeft * 1000;

    document.getElementById("status").textContent =
        selectedMinutes === 5
            ? "Enjoy your break!"
            : "Stay Focused!";

    interval = setInterval(function () {

        timeLeft = Math.max(
            0,
            Math.ceil((endTime - Date.now()) / 1000)
        );

        updateDisplay();

        if (timeLeft === 0) {
            completeSession();
        }

    }, 200);
}


function completeSession() {

    if (interval === null) return;

    clearInterval(interval);
    interval = null;

    timeLeft = 0;

    updateDisplay();

    if (selectedMinutes !== 5) {

        sessions++;

        localStorage.setItem("sessions", sessions);

        document.getElementById("sessions").textContent =
            sessions;

        showAchievements();
    }

    document.getElementById("status").textContent =
        selectedMinutes === 5
            ? "Break complete!"
            : "Session complete! Take a break.";
}


function pauseTimer() {

    if (interval !== null) {

        timeLeft = Math.max(
            0,
            Math.ceil((endTime - Date.now()) / 1000)
        );

        if (timeLeft === 0) {
            completeSession();
            return;
        }
    }

    clearInterval(interval);
    interval = null;

    updateDisplay();

    document.getElementById("status").textContent =
        "Paused";
}


function resetTimer() {

    clearInterval(interval);
    interval = null;

    timeLeft = selectedMinutes * 60;

    updateDisplay();

    document.getElementById("status").textContent =
        "Ready to focus";
}


// =========================
// Theme Customization
// =========================

function changeTheme(theme) {

    if (!["dark", "light", "neon"].includes(theme)) {
        theme = "dark";
    }

    document.body.classList.remove("light", "neon");

    if (theme !== "dark") {
        document.body.classList.add(theme);
    }

    localStorage.setItem("theme", theme);
}


changeTheme(
    localStorage.getItem("theme") || "dark"
);


// =========================
// Smart Study Planner
// =========================

function generatePlan() {

    let selected = document.querySelectorAll(
        ".subject input:checked"
    );

    let subjects = Array.from(selected)
        .map(item => item.value);

    let minutes = Number(
        document.getElementById("studyMinutes").value
    );

    let output = document.getElementById("studyPlan");

    output.replaceChildren();

    if (subjects.length === 0) {

        output.textContent =
            "Please select at least one subject.";

        return;
    }

    if (!Number.isInteger(minutes) ||
        minutes < subjects.length ||
        minutes > 720) {

        output.textContent =
            "Please enter valid study time.";

        return;
    }

    let base = Math.floor(
        minutes / subjects.length
    );

    let extra = minutes % subjects.length;

    subjects.forEach(function (subject, index) {

        let time = base + (index < extra ? 1 : 0);

        let item = document.createElement("div");

        item.className = "plan-item";

        item.textContent =
            "📖 " + subject + " — " + time + " minutes";

        output.appendChild(item);

    });
}


// =========================
// Achievements
// =========================

function showAchievements() {

    let badges = [

        {
            icon: "🏅",
            name: "First Focus",
            goal: 1
        },

        {
            icon: "⭐",
            name: "Focus Builder",
            goal: 5
        },

        {
            icon: "🏆",
            name: "Focus Master",
            goal: 10
        },

        {
            icon: "💎",
            name: "Focus Champion",
            goal: 25
        }

    ];

    let container =
        document.getElementById("achievements");

    container.replaceChildren();

    badges.forEach(function (badge) {

        let unlocked = sessions >= badge.goal;

        let item = document.createElement("div");

        item.className = unlocked
            ? "achievement unlocked"
            : "achievement";

        let icon = document.createElement("div");

        icon.className = "badge-icon";
        icon.textContent = badge.icon;

        let name = document.createElement("div");

        name.className = "badge-name";
        name.textContent = badge.name;

        let status = document.createElement("div");

        status.className = "badge-status";

        status.textContent = unlocked
            ? "Unlocked ✓"
            : "Locked — " + badge.goal + " sessions";

        item.append(icon, name, status);

        container.appendChild(item);

    });
}


// Initialize Application

updateDisplay();
showAchievements();
