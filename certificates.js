
document.addEventListener("DOMContentLoaded", () => {
    loadCertificates();
});

async function loadCertificates() {
    const categories = [
        "competition",
        "learning",
        "event"
    ];

    for (const category of categories) {
        const container = document.querySelector(
            `#${category === "competition" ? "competitions" : category === "learning" ? "learning" : "events"} .certificate-grid`
        );

        if (!container) continue;

        const { data, error } = await window.supabaseClient
            .from("certificates")
            .select("*")
            .eq("category", category)
            .order("issue_date", { ascending: false });

        if (error) {
            console.error("Certificate loading error:", error);
            container.innerHTML = "<p>Unable to load certificates.</p>";
            continue;
        }

        if (!data || data.length === 0) {
            container.innerHTML = "<p>No certificates added yet.</p>";
            continue;
        }

        container.innerHTML = data.map(certificate => `
            <article class="certificate-card">
                <div class="certificate-preview">
                    <img
                        src="${escapeCertificateHTML(certificate.image_url || "")}"
                        alt="${escapeCertificateHTML(certificate.title)}"
                        loading="lazy"
                    >
                </div>

                <div class="certificate-info">
                    <p class="eyebrow">${escapeCertificateHTML(certificate.category)}</p>
                    <h3>${escapeCertificateHTML(certificate.title)}</h3>
                    <p>${escapeCertificateHTML(certificate.issuer || "")}</p>

                    ${certificate.certificate_id ? `
                        <p>Certificate ID: ${escapeCertificateHTML(certificate.certificate_id)}</p>
                    ` : ""}

                    ${certificate.issue_date ? `
                        <p>${escapeCertificateHTML(certificate.issue_date)}</p>
                    ` : ""}
                </div>
            </article>
        `).join("");
    }
}

function escapeCertificateHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}
