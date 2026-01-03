// Main JavaScript file for KidLearn website

document.addEventListener("DOMContentLoaded", () => {
    // Mobile Navigation Toggle
    const hamburger = document.querySelector(".hamburger");
    const navMenu = document.querySelector(".nav-menu");

    if (hamburger && navMenu) {
        hamburger.addEventListener("click", () => {
            hamburger.classList.toggle("active");
            navMenu.classList.toggle("active");
        });

        // Close mobile menu when clicking on a link
        document.querySelectorAll(".nav-link").forEach((link) => {
            link.addEventListener("click", () => {
                hamburger.classList.remove("active");
                navMenu.classList.remove("active");
            });
        });
    }

    // Module Cards Click Handler
    const moduleCards = document.querySelectorAll(".module-card");
    moduleCards.forEach((card) => {
        card.addEventListener("click", function(e) {
            if (this.tagName.toLowerCase() === "a") {
                // Add click animation for anchor links
                this.style.transform = "scale(0.95)";
                setTimeout(() => {
                    this.style.transform = "";
                }, 150);
                return;
            }

            const module = this.dataset.module;
            // Add click animation
            this.style.transform = "scale(0.95)";
            setTimeout(() => {
                this.style.transform = "";
                // Navigate to module detail page
                window.location.href = "module-detail.html?module=" + module;
            }, 150);
        });
    });

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener("click", function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute("href"));
            if (target) {
                target.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                });
            }
        });
    });

    // Add loading animation to buttons
    document.querySelectorAll(".btn").forEach((btn) => {
        btn.addEventListener("click", function(e) {
            // Don't add loading if it's a navigation link
            if (
                this.getAttribute("href") &&
                this.getAttribute("href").startsWith("#")
            ) {
                return;
            }

            this.style.transform = "scale(0.95)";
            setTimeout(() => {
                this.style.transform = "";
            }, 150);
        });
    });

    // Intersection Observer for animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px",
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = "1";
                entry.target.style.transform = "translateY(0)";
            }
        });
    }, observerOptions);

    // Observe elements for animation
    document
        .querySelectorAll(".feature-card, .module-card, .stat-card")
        .forEach((el) => {
            el.style.opacity = "0";
            el.style.transform = "translateY(20px)";
            el.style.transition = "opacity 0.6s ease, transform 0.6s ease";
            observer.observe(el);
        });
});

// Utility function to show notifications
function showNotification(message, type = "success") {
    const notification = document.createElement("div");
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === "success" ? "#45b7aa" : "#ff6b6b"};
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        font-weight: bold;
        z-index: 10000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
    `;

    document.body.appendChild(notification);

    // Animate in
    setTimeout(() => {
        notification.style.transform = "translateX(0)";
    }, 100);

    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.transform = "translateX(100%)";
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Function to play sound (placeholder - would need actual audio files)
function playSound(soundName) {
    console.log(`Playing sound: ${soundName}`);
    // In a real implementation, you would play actual audio files
    // const audio = new Audio(`sounds/${soundName}.mp3`);
    // audio.play();
}

// Function to save progress to localStorage
function saveProgress(module, progress) {
    const savedProgress = JSON.parse(
        localStorage.getItem("kidlearn_progress") || "{}"
    );
    savedProgress[module] = progress;
    localStorage.setItem("kidlearn_progress", JSON.stringify(savedProgress));
}

// Function to load progress from localStorage
function loadProgress(module) {
    const savedProgress = JSON.parse(
        localStorage.getItem("kidlearn_progress") || "{}"
    );
    return savedProgress[module] || 0;
}