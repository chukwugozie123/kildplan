// Login functionality
document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById("loginForm");
    const errorMessage = document.getElementById("errorMessage");
    const successMessage = document.getElementById("successMessage");
    const loginBtn = document.getElementById("loginBtn");

    loginForm.addEventListener("submit", async(e) => {
        e.preventDefault();

        const username = document.getElementById("username").value;
        const password = document.getElementById("password").value;

        // Show loading state
        loginBtn.disabled = true;
        loginBtn.textContent = "Signing in...";
        hideMessages();

        try {
            const response = await fetch("/api/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ username, password }),
            });

            const data = await response.json();

            if (response.ok) {
                // Store authentication token
                localStorage.setItem("kidlearn_token", data.token);
                localStorage.setItem("kidlearn_user", JSON.stringify(data.user));

                showSuccess("Login successful! Redirecting to dashboard...");

                // Redirect to dashboard after short delay
                setTimeout(() => {
                    window.location.href = "dashboard.html";
                }, 1500);
            } else {
                showError(data.message || "Login failed. Please try again.");
            }
        } catch (error) {
            console.error("Login error:", error);

            // Fallback for demo purposes (when server is not running)
            if (username === "parent@kidlearn.com" && password === "demo123") {
                const demoUser = {
                    id: 1,
                    username: "parent@kidlearn.com",
                    fullName: "Demo Parent",
                    email: "parent@kidlearn.com",
                };

                localStorage.setItem("kidlearn_token", "demo_token_123");
                localStorage.setItem("kidlearn_user", JSON.stringify(demoUser));

                showSuccess("Demo login successful! Redirecting to dashboard...");

                setTimeout(() => {
                    window.location.href = "dashboard.html";
                }, 1500);
            } else {
                showError(
                    "Network error. Please check your connection or use demo credentials."
                );
            }
        } finally {
            loginBtn.disabled = false;
            loginBtn.textContent = "Sign In 🚀";
        }
    });

    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.style.display = "block";
        successMessage.style.display = "none";
    }

    function showSuccess(message) {
        successMessage.textContent = message;
        successMessage.style.display = "block";
        errorMessage.style.display = "none";
    }

    function hideMessages() {
        errorMessage.style.display = "none";
        successMessage.style.display = "none";
    }

    // Check if user is already logged in
    const token = localStorage.getItem("kidlearn_token");
    if (token) {
        window.location.href = "dashboard.html";
    }
});