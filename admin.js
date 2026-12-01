
// ===== BSD ADMIN AUTHENTICATION =====

const loginForm = document.getElementById("admin-login-form");
const loginMessage = document.getElementById("login-message");

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("admin-email").value.trim();
    const password = document.getElementById("admin-password").value;
    const loginButton = loginForm.querySelector("button");

    loginButton.disabled = true;
    loginButton.textContent = "AUTHENTICATING...";

    loginMessage.textContent = "";

    const { data, error } = await window.supabaseClient.auth
        .signInWithPassword({
            email: email,
            password: password
        });

    if (error) {
        loginMessage.textContent = "Authentication failed. Check your credentials.";
        console.error("Login error:", error.message);

        loginButton.disabled = false;
        loginButton.textContent = "AUTHENTICATE →";
        return;
    }

    loginMessage.textContent = "Authentication successful. Access granted.";

    console.log("Admin authenticated:", data.user.email);

    loginButton.textContent = "ACCESS GRANTED"


    loginMessage.textContent = "Authentication successful. Access granted.";

console.log("Admin authenticated:", data.user.email);

loginButton.textContent = "ACCESS GRANTED";

setTimeout(() => {
    window.location.href = "dashboard.html";
}, 800);
});

;