
// =========================================
// HERPATH AI - CV UPLOAD AND AI ANALYSIS
// =========================================

const API_URL = "http://127.0.0.1:5000/api";

const cvFile = document.getElementById("cvFile");
const fileMessage = document.getElementById("fileMessage");
const continueBtn = document.getElementById("continueBtn");

// Validate selected PDF
cvFile.addEventListener("change", function () {

    const file = cvFile.files[0];

    if (!file) {
        fileMessage.textContent = "";
        return;
    }

    if (file.type !== "application/pdf") {
        fileMessage.textContent = "Please upload a PDF file.";
        cvFile.value = "";
        return;
    }

    fileMessage.textContent = "Selected: " + file.name;
});

// Upload and analyze CV
continueBtn.addEventListener("click", async function () {

    const file = cvFile.files[0];

    // Continue without CV
    if (!file) {
        window.location.href = "dashboard.html";
        return;
    }

    const formData = new FormData();
    formData.append("cv", file);

    continueBtn.disabled = true;
    continueBtn.textContent = "Analyzing CV...";
    fileMessage.textContent = "Please wait. HerPath AI is analyzing your CV.";

    try {

        const response = await fetch(`${API_URL}/analyze-cv`, {
            method: "POST",
            credentials: "include",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "CV analysis failed.");
        }

        // Save results for the results page
        sessionStorage.setItem(
            "herpathCVAnalysis",
            JSON.stringify(data.analysis)
        );

        window.location.href = "cv-results.html";

    } catch (error) {

        console.error("CV Analysis Error:", error);

        fileMessage.textContent = error.message;

        continueBtn.disabled = false;
        continueBtn.textContent = "Continue";
    }
});
