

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

    <a class="project-link project-link-details"
       href="project-details.html?id=${encodeURIComponent(project.id)}">
        OPEN CASE FILE →
    </a>

    ${githubURL ? `
        <a class="project-link project-link-github"
           href="${escapeHTML(githubURL)}"
           target="_blank"
           rel="noopener noreferrer">
            <i class="fa-brands fa-github"></i>
GITHUB REPOSITORY ↗
        </a>
    ` : ""}

    ${liveURL ? `
        <a class="project-link project-link-live"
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



/* ===== BSD SHIMMERING STAR TRAIL ===== */

const starCanvas = document.getElementById("star-trail");
const starCtx = starCanvas.getContext("2d");

let stars = [];
let lastStarTime = 0;

function resizeStarCanvas() {
    const dpr = window.devicePixelRatio || 1;

    starCanvas.width = innerWidth * dpr;
    starCanvas.height = innerHeight * dpr;
    starCanvas.style.width = innerWidth + "px";
    starCanvas.style.height = innerHeight + "px";

    starCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

resizeStarCanvas();
window.addEventListener("resize", resizeStarCanvas);

document.addEventListener("pointermove", (e) => {
    const now = performance.now();
    if (now - lastStarTime < 12) return;

    lastStarTime = now;

    // Main shimmering particles
    for (let i = 0; i < 2; i++) {
        stars.push({
            x: e.clientX + (Math.random() - 0.5) * 12,
            y: e.clientY + (Math.random() - 0.5) * 12,
            size: Math.random() * 2.5 + 0.7,
            life: 1,
            decay: Math.random() * 0.012 + 0.012,
            driftX: (Math.random() - 0.5) * 1.5,
            driftY: (Math.random() - 0.5) * 1.5,
            phase: Math.random() * Math.PI * 2,
            type: "particle"
        });
    }

    // Occasional shooting star
    if (Math.random() > 0.72) {
        stars.push({
            x: e.clientX,
            y: e.clientY,
            size: Math.random() * 2 + 1,
            life: 1,
            decay: 0.018,
            driftX: -2.5,
            driftY: -2,
            phase: 0,
            type: "streak"
        });
    }

    // Occasional sparkle burst
    if (Math.random() > 0.94) {
        for (let i = 0; i < 5; i++) {
            const angle = Math.random() * Math.PI * 2;

            stars.push({
                x: e.clientX,
                y: e.clientY,
                size: Math.random() * 2 + 1,
                life: 1,
                decay: 0.025,
                driftX: Math.cos(angle) * 2,
                driftY: Math.sin(angle) * 2,
                phase: Math.random() * 6,
                type: "particle"
            });
        }
    }
});

function drawSparkle(x, y, size, alpha) {
    starCtx.save();
    starCtx.globalAlpha = alpha;
    starCtx.strokeStyle = "#ffffff";
    starCtx.lineWidth = 0.8;
    starCtx.shadowBlur = 15;
    starCtx.shadowColor = "#c7d9ff";

    starCtx.beginPath();
    starCtx.moveTo(x - size * 2, y);
    starCtx.lineTo(x + size * 2, y);
    starCtx.moveTo(x, y - size * 2);
    starCtx.lineTo(x, y + size * 2);
    starCtx.stroke();

    starCtx.restore();
}

function animateStars() {
    starCtx.clearRect(0, 0, innerWidth, innerHeight);

    const now = performance.now() * 0.004;

    stars.forEach(star => {
        star.life -= star.decay;
        star.x += star.driftX;
        star.y += star.driftY;

        const shimmer = 0.55 + Math.sin(now + star.phase) * 0.45;
        const alpha = Math.max(0, star.life * shimmer);

        starCtx.save();
        starCtx.globalAlpha = alpha;
        starCtx.fillStyle = "#e8efff";
        starCtx.shadowBlur = star.type === "streak" ? 22 : 16;
        starCtx.shadowColor = "#a8c5ff";

        if (star.type === "streak") {
            const gradient = starCtx.createLinearGradient(
                star.x, star.y,
                star.x - 35, star.y - 25
            );

            gradient.addColorStop(0, "#ffffff");
            gradient.addColorStop(1, "transparent");

            starCtx.strokeStyle = gradient;
            starCtx.lineWidth = star.size;
            starCtx.beginPath();
            starCtx.moveTo(star.x, star.y);
            starCtx.lineTo(star.x - 35, star.y - 25);
            starCtx.stroke();
        } else {
            starCtx.beginPath();
            starCtx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            starCtx.fill();

            if (star.size > 2 && star.life > 0.45) {
                drawSparkle(star.x, star.y, star.size, alpha);
            }
        }

        starCtx.restore();
    });

    stars = stars.filter(star => star.life > 0);

    requestAnimationFrame(animateStars);
}

animateStars();


/* =====================================
   BSD — FLASHLIGHT CONTROLLER
===================================== */

document.querySelectorAll(".torch-section").forEach(section => {
    const character = section.querySelector(".character-reveal");

    if (!character) return;

    section.addEventListener("pointermove", (event) => {
        const rect = section.getBoundingClientRect();

        character.style.setProperty(
            "--torch-x",
            `${event.clientX - rect.left}px`
        );

        character.style.setProperty(
            "--torch-y",
            `${event.clientY - rect.top}px`
        );
    });

    section.addEventListener("pointerleave", () => {
        character.style.setProperty("--torch-x", "-500px");
        character.style.setProperty("--torch-y", "-500px");
    });
});
