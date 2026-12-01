

// ===================================
// BSD PORTFOLIO — INTERACTIVE SYSTEM
// ===================================

// 1. LIVE SYSTEM CLOCK

function updateClock() {
    const now = new Date();

    const time = now.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });

    document.title = `The Book | ${time}`;
}

setInterval(updateClock, 1000);
updateClock();


// 2. SCROLL REVEAL ANIMATION

const sections = document.querySelectorAll('section');

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, {
    threshold: 0.15
});

sections.forEach(section => {
    section.classList.add('reveal');
    observer.observe(section);
});


// 3. ACTIVE NAVIGATION HIGHLIGHT

const navLinks = document.querySelectorAll('.navbar nav a');

window.addEventListener('scroll', () => {
    let current = '';

    sections.forEach(section => {
        const sectionTop = section.offsetTop - 150;

        if (window.scrollY >= sectionTop) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');

        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});


// ===== SUPABASE PROJECT GALLERY =====

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function safeURL(value) {
    if (!value) return "";

    try {
        const url = new URL(value);
        return ["https:", "http:"].includes(url.protocol)
            ? url.href
            : "";
    } catch {
        return "";
    }
}

async function loadProjects() {
    const projectGrid = document.getElementById("project-grid");

    if (!projectGrid) return;

    projectGrid.innerHTML =
        '<p class="loading-message">Retrieving classified records...</p>';

    const { data, error } = await window.supabaseClient
        .from("projects")
        .select(`
            id,
            title,
            slug,
            category,
            description,
            tech_stack,
            status,
            featured,
            cover_image,
            github_url,
            live_url,
            created_at
        `)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Could not retrieve projects:", error.message);
        projectGrid.innerHTML =
            '<p class="loading-message">Unable to retrieve classified records.</p>';
        return;
    }

    if (!data || data.length === 0) {
        projectGrid.innerHTML =
            '<p class="loading-message">No project records found.</p>';
        return;
    }

    projectGrid.innerHTML = data.map((project, index) => {
        const technologies = Array.isArray(project.tech_stack)
            ? project.tech_stack
            : [];

        const imageURL = safeURL(project.cover_image);
        const githubURL = safeURL(project.github_url);
        const liveURL = safeURL(project.live_url);

        return `
            <article class="project-card">

                ${imageURL ? `
                    <img
                        src="${escapeHTML(imageURL)}"
                        alt="${escapeHTML(project.title)}"
                        class="project-image"
                        loading="lazy"
                    >
                ` : ""}

                <div class="project-number">
                    CASE FILE / ${String(index + 1).padStart(2, "0")}
                </div>

                ${project.featured ? `
                    <span class="featured-label">FEATURED</span>
                ` : ""}

                <h3>${escapeHTML(project.title)}</h3>

                ${project.category ? `
                    <p class="project-category">
                        ${escapeHTML(project.category)}
                    </p>
                ` : ""}

                <p>${escapeHTML(project.description || "No description available.")}</p>

                <div class="project-tech">
                    ${technologies.map(tech =>
                        `<span>${escapeHTML(tech)}</span>`
                    ).join("")}
                </div>

                <div class="project-links">
                    ${githubURL ? `
                        <a class="project-link"
                           href="${escapeHTML(githubURL)}"
                           target="_blank"
                           rel="noopener noreferrer">
                            GITHUB ↗
                        </a>
                    ` : ""}

                    ${liveURL ? `
                        <a class="project-link"
                           href="${escapeHTML(liveURL)}"
                           target="_blank"
                           rel="noopener noreferrer">
                            LIVE PROJECT ↗
                        </a>
                    ` : ""}
                </div>

            </article>
        `;
    }).join("");

    console.log("Supabase projects loaded:", data.length);
}

// Load projects when the page is ready
loadProjects();
