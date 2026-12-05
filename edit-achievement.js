
// ===== BSD ACHIEVEMENT EDITOR =====

const params = new URLSearchParams(window.location.search);
const achievementId = params.get("id");

const form = document.getElementById("edit-achievement-form");
const message = document.getElementById("achievement-message");

// ===== VERIFY ADMIN SESSION =====

async function checkAdminSession() {
    const { data, error } =
        await window.supabaseClient.auth.getUser();

    if (error || !data.user) {
        window.location.replace("admin.html");
        return false;
    }

    return true;
}

// ===== LOAD EXISTING ACHIEVEMENT =====

async function loadAchievement() {

    if (!achievementId) {
        message.textContent = "No achievement ID provided.";
        form.querySelector('button[type="submit"]').disabled = true;
        return;
    }

    const { data, error } = await window.supabaseClient
        .from("achievements")
        .select("*")
        .eq("id", achievementId)
        .single();

    if (error || !data) {
        console.error(error);
        message.textContent = "Unable to load achievement.";
        form.querySelector('button[type="submit"]').disabled = true;
        return;
    }

    document.getElementById("achievement-title").value = data.title || "";
    document.getElementById("achievement-event").value = data.event || "";
    document.getElementById("achievement-recognition").value = data.recognition || "";
    document.getElementById("achievement-description").value = data.description || "";
    document.getElementById("achievement-year").value = data.achievement_year || "";
    document.getElementById("achievement-order").value = data.display_order ?? 0;
}

// ===== UPDATE ACHIEVEMENT =====

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const submitButton = form.querySelector('button[type="submit"]');

    submitButton.disabled = true;
    submitButton.textContent = "UPDATING...";

    const updatedAchievement = {
        title: document.getElementById("achievement-title").value.trim(),
        event: document.getElementById("achievement-event").value.trim(),
        recognition: document.getElementById("achievement-recognition").value.trim(),
        description: document.getElementById("achievement-description").value.trim(),
        achievement_year:
            Number(document.getElementById("achievement-year").value) || null,
        display_order:
            Number(document.getElementById("achievement-order").value) || 0
    };

    const { error } = await window.supabaseClient
        .from("achievements")
        .update(updatedAchievement)
        .eq("id", achievementId);

    if (error) {
        console.error(error);
        message.textContent = "Update failed: " + error.message;

        submitButton.disabled = false;
        submitButton.textContent = "UPDATE RECORD →";
        return;
    }

    message.textContent = "Achievement updated successfully.";

    submitButton.disabled = false;
    submitButton.textContent = "UPDATE RECORD →";
});

// ===== INITIALIZE =====

async function initializeEditor() {
    const isAdmin = await checkAdminSession();

    if (!isAdmin) return;

    await loadAchievement();
}

initializeEditor();
