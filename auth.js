// Authentication utility functions
class AuthManager {
    static isLoggedIn() {
        const token = localStorage.getItem("kidlearn_token");
        return token !== null;
    }

    static getUser() {
        const userStr = localStorage.getItem("kidlearn_user");
        return userStr ? JSON.parse(userStr) : null;
    }

    static getToken() {
        return localStorage.getItem("kidlearn_token");
    }

    static logout() {
        localStorage.removeItem("kidlearn_token");
        localStorage.removeItem("kidlearn_user");
        window.location.href = "login.html";
    }

    static requireAuth() {
        if (!this.isLoggedIn()) {
            window.location.href = "login.html";
            return false;
        }
        return true;
    }

    static addLogoutButton() {
        // Add logout functionality to existing navigation
        const navMenu = document.querySelector(".nav-menu");
        if (navMenu && this.isLoggedIn()) {
            const logoutItem = document.createElement("li");
            logoutItem.className = "nav-item";
            logoutItem.innerHTML =
                '<a href="#" class="nav-link" id="logoutBtn">Logout</a>';
            navMenu.appendChild(logoutItem);

            document.getElementById("logoutBtn").addEventListener("click", (e) => {
                e.preventDefault();
                this.logout();
            });
        }
    }
}

// Auto-redirect if not authenticated (for protected pages)
if (window.location.pathname.includes("dashboard.html")) {
    AuthManager.requireAuth();
}