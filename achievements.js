
// ===== BSD PUBLIC ACHIEVEMENTS ARCHIVE =====

function escapeAchievementHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

async function loadPublicAchievements() {

    const container = document.getElementById("public-achievements");

    if (!container) return;

    const { data, error } = await window.supabaseClient
        .from("achievements")
        .select("title, event, recognition, description, achievement_year")
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Public achievements error:", error);
        container.innerHTML =
            "<p>Unable to retrieve achievement records.</p>";
        return;
    }

    if (!data || data.length === 0) {
        container.innerHTML =
            "<p>No achievement records available.</p>";
        return;
    }

    container.innerHTML = data.map((achievement, index) => `
        <div class="achievement-entry">

            <span class="achievement-number">
                ${String(index + 1).padStart(2, "0")}
            </span>

            <div>
                <h3>${escapeAchievementHTML(achievement.title)}</h3>

                <p>
                    ${escapeAchievementHTML(achievement.recognition)}
                    — ${escapeAchievementHTML(achievement.event)}
                </p>

                ${achievement.description ? `
                    <p class="achievement-description">
                        ${escapeAchievementHTML(achievement.description)}
                    </p>
                ` : ""}

                ${achievement.achievement_year ? `
                    <span class="achievement-year">
                        ${escapeAchievementHTML(achievement.achievement_year)}
                    </span>
                ` : ""}

            </div>

        </div>
    `).join("");
}

loadPublicAchievements();
