// Registration functionality
document.addEventListener("DOMContentLoaded", () => {
    const registerForm = document.getElementById("registerForm");
    const errorMessage = document.getElementById("errorMessage");
    const successMessage = document.getElementById("successMessage");
    const registerBtn = document.getElementById("registerBtn");

    registerForm.addEventListener("submit", async(e) => {
        e.preventDefault();

        const fullName = document.getElementById("fullName").value;
        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        // Validate passwords match
        if (password !== confirmPassword) {
            showError("Passwords do not match!");
            return;
        }

        // Show loading state
        registerBtn.disabled = true;
        registerBtn.textContent = "Creating Account...";
        hideMessages();

        try {
            const response = await fetch("/api/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ fullName, email, password }),
            });

            const data = await response.json();

            if (response.ok) {
                showSuccess("Account created successfully! Redirecting to login...");

                // Redirect to login after short delay
                setTimeout(() => {
                    window.location.href = "login.html";
                }, 2000);
            } else {
                showError(data.message || "Registration failed. Please try again.");
            }
        } catch (error) {
            console.error("Registration error:", error);
            showError("Network error. Please check your connection and try again.");
        } finally {
            registerBtn.disabled = false;
            registerBtn.textContent = "Create Account 🎉";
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
});