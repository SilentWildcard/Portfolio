
// ===== BSD PROJECT DETAILS =====

const detailsContainer = document.getElementById(
    "project-details-content"
);

const params = new URLSearchParams(window.location.search);
const projectId = params.get("id");

// Escape HTML to safely display database content
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// Allow only HTTP and HTTPS links
function safeURL(url) {
    if (!url) return null;

    try {
        const parsed = new URL(url);

        return ["http:", "https:"].includes(parsed.protocol)
            ? parsed.href
            : null;
    } catch {
        return null;
    }
}

// ===== FETCH PROJECT =====

async function loadProjectDetails() {

    if (!projectId) {
        detailsContainer.textContent =
            "No case file ID provided.";
        return;
    }

    const { data, error } = await window.supabaseClient
        .from("projects")
        .select("*")
        .eq("id", projectId)
        .single();

    if (error || !data) {
        console.error("Project details error:", error);

        detailsContainer.textContent =
            "Unable to retrieve this case file.";

        return;
    }

    const project = data;

    const githubURL = safeURL(project.github_url);
    const liveURL = safeURL(project.live_url);
    const imageURL = safeURL(project.cover_image);

    const techStack = Array.isArray(project.tech_stack)
        ? project.tech_stack
        : [];

    detailsContainer.innerHTML = `
        <article class="case-file-details">

            <div class="case-file-heading">
                <p class="eyebrow">
                    CASE ID: ${escapeHTML(project.id)}
                </p>

                <h1>
                    ${escapeHTML(project.title)}
                </h1>

                <p class="case-file-category">
                    ${escapeHTML(project.category || "Unclassified")}
                </p>
            </div>

            ${imageURL ? `
                <div class="case-file-cover">
                    <img
                        src="${escapeHTML(imageURL)}"
                        alt="${escapeHTML(project.title)} cover"
                    >
                </div>
            ` : ""}

            <section class="case-file-section">
                <h2>01 / CASE DESCRIPTION</h2>

                <p>
                    ${escapeHTML(
                        project.description || "No description available."
                    )}
                </p>
            </section>

            <section class="case-file-section">
                <h2>02 / TECHNOLOGY RECORD</h2>

                <div class="case-file-tech">
                    ${techStack.length
                        ? techStack.map(tech =>
                            `<span>${escapeHTML(tech)}</span>`
                          ).join("")
                        : "<span>No technologies recorded.</span>"
                    }
                </div>
            </section>

            <section class="case-file-section">
                <h2>03 / PROJECT STATUS</h2>

                <p>${escapeHTML(project.status || "Unknown")}</p>
            </section>

            <section class="case-file-links">
    ${githubURL ? `
        <a class="project-link" href="${escapeHTML(githubURL)}"
           target="_blank"
           rel="noopener noreferrer">
            VIEW SOURCE CODE →
        </a>
    ` : ""}

    ${liveURL ? `
        <a class="project-link" href="${escapeHTML(liveURL)}"
           target="_blank"
           rel="noopener noreferrer">
            ACCESS LIVE PROJECT →
        </a>
    ` : ""}
</section>

        </article>
    `;
}

loadProjectDetails();
