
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
            .order("featured", { ascending: false })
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
    <a href="certificate-details.html?id=${encodeURIComponent(certificate.id)}"
       class="certificate-card-link">

        <article class="certificate-card ${certificate.featured ? "featured-certificate" : ""}">

            <div class="card-top">
                <span>BSD ARCHIVES</span>
                <span>RECORD / ${escapeCertificateHTML((certificate.category || "FILE").toUpperCase())}</span>
            </div>

            <div class="certificate-preview">
                <img
                    src="${escapeCertificateHTML(certificate.image_url || "")}"
                    alt="${escapeCertificateHTML(certificate.title)}"
                    loading="lazy"
                >
            </div>

            <div class="certificate-info">

                <p class="eyebrow">
                    ${escapeCertificateHTML(
                        (certificate.subcategory || certificate.category || "CERTIFICATE")
                        .replace(/_/g, " ").toUpperCase()
                    )}
                </p>

                <h3>${escapeCertificateHTML(certificate.title)}</h3>

                <p>${escapeCertificateHTML(certificate.issuer || "ISSUER NOT SPECIFIED")}</p>

                ${certificate.certificate_id ? `
                    <p>RECORD ID: ${escapeCertificateHTML(certificate.certificate_id)}</p>
                ` : ""}

                ${certificate.issue_date ? `
                    <p>ISSUED: ${escapeCertificateHTML(certificate.issue_date)}</p>
                ` : ""}

            </div>

            <div class="card-bottom">
                <span>CLASSIFIED RECORD</span>
                <span>THE BOOK</span>
            </div>

        </article>
    </a>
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
