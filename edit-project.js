
// ===== BSD PROJECT EDITOR =====

const editForm = document.getElementById("edit-project-form");
const editMessage = document.getElementById("edit-project-message");

const editCoverFileInput = document.getElementById("edit-project-cover-file");
const editImagePreview = document.getElementById("edit-project-image-preview");

const params = new URLSearchParams(window.location.search);
const projectId = params.get("id");

let currentProject = null; 

// ===== UPLOAD PROJECT IMAGE =====

async function uploadProjectImage(file) {
    if (!file) return null;

    const fileExt = file.name.split(".").pop().toLowerCase();
    const fileName = `${crypto.randomUUID()}.${fileExt}`;
    const filePath = `project-covers/${fileName}`;

    const { error } = await window.supabaseClient
        .storage
        .from("Project images")
        .upload(filePath, file);

    if (error) throw error;

    const { data } = window.supabaseClient
        .storage
        .from("Project images")
        .getPublicUrl(filePath);

    return data.publicUrl;
}

// ===== PREVIEW NEW PROJECT IMAGE =====

editCoverFileInput.addEventListener("change", () => {
    const file = editCoverFileInput.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("Please select a valid image.");
        editCoverFileInput.value = "";
        return;
    }

    editImagePreview.src = URL.createObjectURL(file);
    editImagePreview.style.display = "block";
});
async function initializeEditor() {

    // Verify admin session
    const { data: userData, error: userError } =
        await window.supabaseClient.auth.getUser();

    if (userError || !userData.user) {
        window.location.replace("admin.html");
        return;
    }

    if (!projectId) {
        editMessage.textContent = "No project ID provided.";
        editForm.hidden = true;
        return;
    }

    // Retrieve selected project
    const { data, error } = await window.supabaseClient
        .from("projects")
        .select("*")
        .eq("id", projectId)
        .single();

    if (error || !data) {
        console.error("Project retrieval error:", error);
        editMessage.textContent = "Unable to retrieve project record.";
        editForm.hidden = true;
        return;
    }

    currentProject = data;

    // Populate form fields
    document.getElementById("project-title").value = data.title || "";
    document.getElementById("project-slug").value = data.slug || "";
    document.getElementById("project-category").value = data.category || "";
    document.getElementById("project-description").value = data.description || "";

    document.getElementById("project-tech").value =
        Array.isArray(data.tech_stack)
            ? data.tech_stack.join(", ")
            : "";

    document.getElementById("project-status").value =
        data.status || "Completed";

    document.getElementById("project-cover").value = data.cover_image || "";
    // Display existing project cover
if (data.cover_image) {
    editImagePreview.src = data.cover_image;
    editImagePreview.style.display = "block";
} else {
    editImagePreview.style.display = "none";
}
    document.getElementById("project-github").value = data.github_url || "";
    document.getElementById("project-live").value = data.live_url || "";

    document.getElementById("project-featured").checked =
        Boolean(data.featured);

    console.log("Project loaded:", data.title);
}

// ===== UPDATE PROJECT =====

editForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (!currentProject) return;

    const submitButton = editForm.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = true;
    submitButton.textContent = "UPDATING RECORD...";

    editMessage.textContent = "Updating project...";

    try {

    // Keep existing image unless a replacement is selected
    let coverImageUrl = currentProject.cover_image || null;

    const selectedCoverFile = editCoverFileInput.files[0];

    if (selectedCoverFile) {
        coverImageUrl = await uploadProjectImage(selectedCoverFile);
    }

    const updatedProject = {
        title: document.getElementById("project-title").value.trim(),
        slug: document.getElementById("project-slug").value.trim(),
        category: document.getElementById("project-category").value.trim() || null,
        description: document.getElementById("project-description").value.trim() || null,

        tech_stack: document.getElementById("project-tech").value
            .split(",")
            .map(tech => tech.trim())
            .filter(Boolean),

        status: document.getElementById("project-status").value,
        cover_image: coverImageUrl,
        github_url: document.getElementById("project-github").value.trim() || null,
        live_url: document.getElementById("project-live").value.trim() || null,
        featured: document.getElementById("project-featured").checked
    };

        const { error } = await window.supabaseClient
            .from("projects")
            .update(updatedProject)
            .eq("id", projectId);

        if (error) throw error;

        editMessage.textContent =
            "SUCCESS! Project record updated.";

    } catch (error) {

        console.error("Project update error:", error);
        editMessage.textContent = "ERROR: " + error.message;

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = "UPDATE PROJECT RECORD →";
    }
});

initializeEditor();
