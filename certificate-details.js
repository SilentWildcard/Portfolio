
// ===== BSD CERTIFICATE DETAILS =====

document.addEventListener("DOMContentLoaded", loadCertificateDetails);

async function loadCertificateDetails() {

    const params = new URLSearchParams(window.location.search);
    const certificateId = params.get("id");

    if (!certificateId) {
        document.getElementById("detail-title").textContent =
            "Record Not Found.";
        return;
    }

    const { data, error } = await window.supabaseClient
        .from("certificates")
        .select("*")
        .eq("id", certificateId)
        .single();

    if (error || !data) {
        console.error("Certificate details error:", error);
        document.getElementById("detail-title").textContent =
            "Unable to Load Record.";
        return;
    }

    document.title = `${data.title} | The Book`;

    document.getElementById("detail-title").innerHTML =
        `${escapeHTML(data.title)} <span>Record.</span>`;

   document.getElementById("detail-name").textContent =
    data.title || "";

document.getElementById("detail-issuer").textContent =
    data.issuer || "Not specified";

document.getElementById("detail-category").textContent =
    data.category || "Not specified";

document.getElementById("detail-date").textContent =
    data.issue_date || "Not specified";

document.getElementById("detail-id").textContent =
    data.certificate_id || "Not provided";

document.getElementById("detail-description").textContent =
    data.description || "No additional description available.";

    const preview = document.getElementById("detail-preview");

    if (data.image_url) {

        const isPDF = data.image_url.toLowerCase().includes(".pdf");

        preview.innerHTML = isPDF
            ? `<a href="${escapeHTML(data.image_url)}"
                 target="_blank"
                 rel="noopener">VIEW FULL CERTIFICATE PDF →</a>`
            : `<img src="${escapeHTML(data.image_url)}"
                    alt="${escapeHTML(data.title)}"
                    style="width:100%; height:auto;">`;

    } else {
        preview.textContent = "No certificate file available.";
    }
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}
