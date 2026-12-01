
// ===== BSD DASHBOARD =====

async function checkAdminSession() {
    const { data, error } =
        await window.supabaseClient.auth.getUser();

    if (error || !data.user) {
        window.location.replace("admin.html");
        return false;
    }

    console.log("Dashboard access verified:", data.user.email);
    return true;
}

// ===== SAFE TEXT DISPLAY =====

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// ===== LOAD PROJECT RECORDS =====

async function loadAdminProjects() {
    const projectList = document.getElementById("admin-project-list");

    projectList.innerHTML =
        '<p class="loading-message">Retrieving archived records...</p>';

    const { data, error } = await window.supabaseClient
        .from("projects")
        .select("id, title, slug, category, status, featured, created_at")
        .order("created_at", { ascending: false });

    if (error) {
        console.error(error);
        projectList.innerHTML =
            '<p>Unable to retrieve archived records.</p>';
        return;
    }

    if (!data || data.length === 0) {
        projectList.innerHTML =
            '<p>No project records found.</p>';
        return;
    }

    projectList.innerHTML = data.map((project, index) => `
        <article class="admin-project-card">

            <p class="project-number">
                CASE FILE / ${String(index + 1).padStart(2, "0")}
            </p>

            <h3>${escapeHTML(project.title)}</h3>

            <p>${escapeHTML(project.category || "Uncategorised")}</p>

            <p>STATUS: ${escapeHTML(project.status || "Not specified")}</p>

            <p>SLUG: ${escapeHTML(project.slug)}</p>

            ${project.featured
                ? '<span class="featured-label">FEATURED</span>'
                : ""}

                <div class="admin-project-actions">

                  <button class="edit-project-btn"
                    data-id="${escapeHTML(project.id)}">
                    EDIT RECORD
                   </button>

                   <button class="delete-project-btn"
                      data-id="${escapeHTML(project.id)}">
                      DELETE RECORD
                   </button>
                  </div>
         </article>
    `).join("");
}

// ===== INITIALIZE DASHBOARD =====

async function initializeDashboard() {
    const isAdmin = await checkAdminSession();

    if (!isAdmin) return;

    await loadAdminProjects();
}

initializeDashboard();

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

// ===== ADD PROJECT NAVIGATION =====

document.getElementById("add-project-btn").addEventListener("click", () => {
    window.location.href = "add-project.html";
});


document.getElementById("admin-project-list").addEventListener("click", async (event) => {

    // EDIT RECORD
    const editButton = event.target.closest(".edit-project-btn");

    if (editButton) {
        const projectId = editButton.dataset.id;
        window.location.href = `edit-project.html?id=${encodeURIComponent(projectId)}`;
        return;
    }

    // DELETE RECORD
    const deleteButton = event.target.closest(".delete-project-btn");

    if (deleteButton) {
        const projectId = deleteButton.dataset.id;

        const confirmDelete = confirm(
            "Are you sure you want to permanently delete this project?"
        );

        if (!confirmDelete) return;

        const { error } = await window.supabaseClient
            .from("projects")
            .delete()
            .eq("id", projectId);

        if (error) {
            alert("Deletion failed: " + error.message);
            return;
        }

        alert("Project deleted successfully!");
        loadAdminProjects();
    }
});