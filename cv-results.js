
// =========================================
// HERPATH AI - DISPLAY CV ANALYSIS RESULTS
// =========================================

const savedAnalysis = sessionStorage.getItem("herpathCVAnalysis");

if (!savedAnalysis) {

    alert("No CV analysis found. Please upload your CV first.");
    window.location.href = "cv-analysis.html";

} else {

    const analysis = JSON.parse(savedAnalysis);

    // Display overall feedback
    document.getElementById("overallFeedback").textContent =
        analysis.overall_feedback || "No feedback available.";

    // Display lists
    function displayList(elementId, items) {

        const list = document.getElementById(elementId);

        list.innerHTML = "";

        if (!Array.isArray(items) || items.length === 0) {
            const item = document.createElement("li");
            item.textContent = "No information available.";
            list.appendChild(item);
            return;
        }

        items.forEach(function (value) {
            const item = document.createElement("li");
            item.textContent = value;
            list.appendChild(item);
        });
    }

    displayList("strengths", analysis.strengths);
    displayList("weaknesses", analysis.weaknesses);
    displayList("skillsIdentified", analysis.skills_identified);
    displayList("improvements", analysis.improvements);
    displayList("careerSuggestions", analysis.career_suggestions);

    // Display final summary
    document.getElementById("finalSummary").textContent =
        analysis.summary || "No final summary available.";
}
