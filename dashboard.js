
// ===== BSD DASHBOARD AUTHENTICATION =====

async function checkAdminSession() {
    const { data, error } =
        await window.supabaseClient.auth.getUser();

    if (error || !data.user) {
        window.location.replace("admin.html");
        return;
    }

    console.log("Dashboard access verified:", data.user.email);
}

checkAdminSession();

// ===== LOGOUT =====

document.getElementById("logout-btn").addEventListener("click", async () => {
    const { error } =
        await window.supabaseClient.auth.signOut();

    if (error) {
        document.getElementById("dashboard-message").textContent =
            "Logout failed. Please try again.";
        return;
    }

    window.location.replace("admin.html");
});

// ===== ADD PROJECT BUTTON =====

document.getElementById("add-project-btn").addEventListener("click", () => {
    document.getElementById("dashboard-message").textContent =
        "Project creation module is coming next.";
});
