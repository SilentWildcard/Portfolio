
// ===== BSD ACHIEVEMENT REGISTRATION =====

// Verify admin session
async function checkAdminSession() {
    const { data, error } =
        await window.supabaseClient.auth.getUser();

    if (error || !data.user) {
        window.location.replace("admin.html");
        return false;
    }

    return true;
}

// ===== SUBMIT ACHIEVEMENT =====

const achievementForm =
    document.getElementById("achievement-form");

achievementForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const message =
        document.getElementById("achievement-message");

    const submitButton =
        achievementForm.querySelector('button[type="submit"]');

    submitButton.disabled = true;
    submitButton.textContent = "ARCHIVING...";

    const achievement = {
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
        .insert([achievement]);

    if (error) {
        console.error("Achievement error:", error.message);
        message.textContent = "Unable to archive achievement. " + error.message;
        submitButton.disabled = false;
        submitButton.textContent = "ARCHIVE ACHIEVEMENT →";
        return;
    }

    message.textContent = "Achievement successfully archived.";

    achievementForm.reset();
    document.getElementById("achievement-order").value = 0;

    submitButton.disabled = false;
    submitButton.textContent = "ARCHIVE ACHIEVEMENT →";
});

// ===== INITIALIZE =====

checkAdminSession();
