// Dashboard functionality for parent panel

document.addEventListener("DOMContentLoaded", () => {
    initDashboard();
    initCharts();
});

function initDashboard() {
    const sidebarLinks = document.querySelectorAll(".sidebar-link");
    const dashboardSections = document.querySelectorAll(".dashboard-section");

    // Sidebar navigation
    sidebarLinks.forEach((link) => {
        link.addEventListener("click", function(e) {
            e.preventDefault();

            // Remove active class from all links and sections
            sidebarLinks.forEach((l) => l.classList.remove("active"));
            dashboardSections.forEach((s) => s.classList.remove("active"));

            // Add active class to clicked link
            this.classList.add("active");

            // Show corresponding section
            const targetSection = this.dataset.section;
            const section = document.getElementById(targetSection);
            if (section) {
                section.classList.add("active");
            }
        });
    });

    // Load and display saved progress
    loadDashboardData();

    // Update progress bars with animation
    animateProgressBars();
}

function initCharts() {
    const weeklyChart = document.getElementById("weeklyChart");
    if (weeklyChart) {
        // Create a simple bar chart using CSS
        createWeeklyChart(weeklyChart);
    }
}

function createWeeklyChart(container) {
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const data = [30, 45, 25, 60, 40, 35, 50]; // Minutes of learning per day

    container.innerHTML = "";
    container.style.cssText = `
        display: flex;
        align-items: end;
        justify-content: space-around;
        height: 200px;
        padding: 20px;
        background: white;
        border-radius: 10px;
    `;

    days.forEach((day, index) => {
        const barContainer = document.createElement("div");
        barContainer.style.cssText = `
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 10px;
        `;

        const bar = document.createElement("div");
        const height = (data[index] / Math.max(...data)) * 120;
        bar.style.cssText = `
            width: 30px;
            height: ${height}px;
            background: linear-gradient(to top, #ff6b6b, #4ecdc4);
            border-radius: 5px;
            transition: all 0.3s ease;
            cursor: pointer;
        `;

        const label = document.createElement("span");
        label.textContent = day;
        label.style.cssText = `
            font-size: 0.8rem;
            color: #666;
            font-weight: bold;
        `;

        const value = document.createElement("span");
        value.textContent = data[index] + "m";
        value.style.cssText = `
            font-size: 0.7rem;
            color: #999;
        `;

        // Add hover effect
        bar.addEventListener("mouseenter", function() {
            this.style.transform = "scale(1.1)";
            this.style.boxShadow = "0 5px 15px rgba(0,0,0,0.2)";
        });

        bar.addEventListener("mouseleave", function() {
            this.style.transform = "scale(1)";
            this.style.boxShadow = "none";
        });

        barContainer.appendChild(value);
        barContainer.appendChild(bar);
        barContainer.appendChild(label);
        container.appendChild(barContainer);
    });
}

function loadDashboardData() {
    // Load progress from localStorage
    const savedProgress = JSON.parse(
        localStorage.getItem("kidlearn_progress") || "{}"
    );

    // Update module progress bars
    Object.keys(savedProgress).forEach((module) => {
        const progressItem = document.querySelector(
            `[data-module="${module}"] .progress-fill`
        );
        if (progressItem) {
            progressItem.style.width = savedProgress[module] + "%";
        }
    });

    // Calculate and display overall stats
    updateOverallStats(savedProgress);
}

function updateOverallStats(progressData) {
    const modules = Object.keys(progressData);
    const totalModules = 6; // Total number of modules
    const completedModules = modules.filter(
        (module) => progressData[module] >= 90
    ).length;
    const averageProgress =
        modules.length > 0 ?
        Math.round(
            Object.values(progressData).reduce((a, b) => a + b, 0) /
            modules.length
        ) :
        0;

    // Update stat cards
    const statCards = document.querySelectorAll(".stat-card");
    if (statCards.length >= 4) {
        // Update modules started
        const modulesStartedCard = statCards[3].querySelector("h3");
        if (modulesStartedCard) {
            modulesStartedCard.textContent = `${modules.length}/${totalModules}`;
        }

        // Update average score
        const averageScoreCard = statCards[2].querySelector("h3");
        if (averageScoreCard) {
            averageScoreCard.textContent = averageProgress + "%";
        }
    }
}

function animateProgressBars() {
    const progressBars = document.querySelectorAll(".progress-fill");

    progressBars.forEach((bar, index) => {
        const targetWidth = bar.style.width;
        bar.style.width = "0%";

        setTimeout(() => {
            bar.style.transition = "width 1s ease";
            bar.style.width = targetWidth;
        }, index * 200);
    });
}

// Simulate real-time updates
function simulateRealTimeUpdates() {
    setInterval(() => {
        // Update learning time
        const learningTimeCard = document.querySelector(".stat-card h3");
        if (learningTimeCard && learningTimeCard.textContent.includes("mins")) {
            const currentTime = Number.parseInt(learningTimeCard.textContent);
            learningTimeCard.textContent =
                currentTime + Math.floor(Math.random() * 5) + " mins";
        }

        // Update activities completed
        const activitiesCard = document.querySelectorAll(".stat-card h3")[1];
        if (activitiesCard && !activitiesCard.textContent.includes("%")) {
            const currentActivities = Number.parseInt(activitiesCard.textContent);
            if (Math.random() > 0.8) {
                // 20% chance to increment
                activitiesCard.textContent = currentActivities + 1;
            }
        }
    }, 30000); // Update every 30 seconds
}

// Start real-time updates
simulateRealTimeUpdates();

// Export functions for use in other scripts
window.dashboardUtils = {
    loadDashboardData,
    updateOverallStats,
    animateProgressBars,
};