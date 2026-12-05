

// ===== BSD PROJECT REGISTRATION =====

const projectForm = document.getElementById("project-form");
const formMessage = document.getElementById("project-form-message");

async function initializeProjectForm() {

    // Verify admin session
    const { data, error } =
        await window.supabaseClient.auth.getUser();

    if (error || !data.user) {
        window.location.replace("admin.html");
        return;
    }

    console.log("Admin verified:", data.user.email);

    // Handle project submission
    projectForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const submitButton = projectForm.querySelector(
            'button[type="submit"]'
        );

        submitButton.disabled = true;
        submitButton.textContent = "SAVING RECORD...";

        formMessage.textContent = "Registering project...";

        try {
            const project = {
                title: document.getElementById("project-title").value.trim(),
                slug: document.getElementById("project-slug").value.trim(),
                category: document.getElementById("project-category").value.trim() || null,
                description: document.getElementById("project-description").value.trim() || null,

                tech_stack: document.getElementById("project-tech").value
                    .split(",")
                    .map(tech => tech.trim())
                    .filter(Boolean),

                status: document.getElementById("project-status").value,

                cover_image: null,
                github_url: document.getElementById("project-github").value.trim() || null,
                live_url: document.getElementById("project-live").value.trim() || null,

                featured: document.getElementById("project-featured").checked
            };

            // Upload selected cover image
            const coverFile = coverFileInput.files[0];

            console.log("Selected cover file:", coverFile);
            console.log("All selected files:", coverFileInput.files);

            if (coverFile) {
                project.cover_image = await uploadProjectImage(coverFile);
            }

            // Insert project into database
            const { error: insertError } =
                await window.supabaseClient
                    .from("projects")
                    .insert([project]);

            if (insertError) {
                throw insertError;
            }

            formMessage.textContent =
                "SUCCESS! Project added to the archive.";

            projectForm.reset();

            imagePreview.style.display = "none";
            imagePreview.src = "";

        } catch (error) {

            console.error("Project registration error:", error);

            formMessage.textContent =
                "ERROR: " + error.message;

        } finally {

            submitButton.disabled = false;
            submitButton.textContent = "SAVE PROJECT RECORD →";
        }
    });
}

// ===== IMAGE UPLOAD FUNCTION =====

async function uploadProjectImage(file) {

    if (!file) return null;

    const fileExt = file.name.split(".").pop().toLowerCase();
    const fileName = `${crypto.randomUUID()}.${fileExt}`;
    const filePath = `project-covers/${fileName}`;

    const { error } = await window.supabaseClient
        .storage
        .from("Project images")
        .upload(filePath, file);

    if (error) {
        throw error;
    }

    const { data } = window.supabaseClient
        .storage
        .from("Project images")
        .getPublicUrl(filePath);

    return data.publicUrl;
}

// ===== IMAGE PREVIEW =====

const coverFileInput = document.getElementById("project-cover-file");
const imagePreview = document.getElementById("project-image-preview");

coverFileInput.addEventListener("change", () => {

    const file = coverFileInput.files[0];

    if (!file) {
        imagePreview.style.display = "none";
        imagePreview.src = "";
        return;
    }

    if (!file.type.startsWith("image/")) {
        alert("Please select a valid image.");
        coverFileInput.value = "";
        imagePreview.style.display = "none";
        return;
    }

    imagePreview.src = URL.createObjectURL(file);
    imagePreview.style.display = "block";
});

// Initialize form
initializeProjectForm();
