
// PDF.js worker configuration
if (typeof pdfjsLib !== "undefined") {
    pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
}

// Supported skills
// Spring and Spring Boot are treated as separate skills without double counting.
const skills = [
    "spring boot",
    "machine learning",
    "problem solving",
    "rest api",
    "communication",
    "javascript",
    "hibernate",
    "python",
    "react",
    "mysql",
    "java",
    "spring",
    "sql",
    "html",
    "css",
    "git",
    "aws",
    "docker"
];

// Check whether a complete skill phrase exists
function containsSkill(text, skill) {
    const escapedSkill = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = escapedSkill.replace(/\s+/g, "\\s+");

    const regex = new RegExp(
        "(^|[^a-z0-9+#])" + pattern + "($|[^a-z0-9+#])",
        "i"
    );

    return regex.test(text);
}

// Upload Resume
async function handleResumeUpload() {
    const fileInput = document.getElementById("resumeFile");
    const file = fileInput.files[0];

    if (!file) return;

    const resume = document.getElementById("resume");
    const fileName = document.getElementById("fileName");

    fileName.innerText = "Uploading: " + file.name;

    try {
        if (file.name.toLowerCase().endsWith(".txt")) {
            resume.value = await file.text();

        } else if (file.name.toLowerCase().endsWith(".pdf")) {

            if (typeof pdfjsLib === "undefined") {
                throw new Error(
                    "PDF library not loaded. Check your internet connection."
                );
            }

            const pdfData = new Uint8Array(
                await file.arrayBuffer()
            );

            const pdf = await pdfjsLib.getDocument({
                data: pdfData
            }).promise;

            let extractedText = "";

            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const content = await page.getTextContent();

                extractedText += content.items
                    .map(item => item.str)
                    .join(" ") + "\n";
            }

            if (!extractedText.trim()) {
                throw new Error(
                    "No readable text found in PDF. Try a text-based PDF."
                );
            }

            resume.value = extractedText;

        } else {
            throw new Error("Please select a PDF or TXT file.");
        }

        fileName.innerText = "✅ Uploaded: " + file.name;

        alert("Resume uploaded successfully!");

    } catch (error) {
        console.error("Upload Error:", error);

        fileName.innerText = "❌ Upload failed";

        alert(error.message);
    }
}

// Analyze Resume
function analyzeResume() {
    const resume = document
        .getElementById("resume")
        .value
        .toLowerCase();

    const job = document
        .getElementById("job")
        .value
        .toLowerCase();

    if (!resume.trim()) {
        alert("Please upload or paste your resume!");
        return;
    }

    if (!job.trim()) {
        alert("Please enter the job description!");
        return;
    }

    // Identify required skills in the job description
    let jobSkills = skills.filter(skill =>
        containsSkill(job, skill)
    );

    // Avoid counting "Spring" separately when "Spring Boot" is required
    if (jobSkills.includes("spring boot")) {
        jobSkills = jobSkills.filter(skill => skill !== "spring");
    }

    if (jobSkills.length === 0) {
        alert(
            "No recognized skills found. Add skills such as Java, SQL, Python or Spring Boot."
        );
        return;
    }

    // Compare resume skills against job requirements
    const matched = [];
    const missing = [];

    jobSkills.forEach(skill => {
        if (containsSkill(resume, skill)) {
            matched.push(skill);
        } else {
            missing.push(skill);
        }
    });

    // Calculate actual match percentage
    const score = Math.round(
        (matched.length / jobSkills.length) * 100
    );

    // Display score
    document.getElementById("score").innerText =
        score + "%";

    document.getElementById("progressBar").style.width =
        score + "%";

    // Result message
    let message;

    if (score >= 80) {
        message = "Excellent Match! 🚀";
    } else if (score >= 50) {
        message = "Good Match! 👍";
    } else {
        message = "Needs Improvement! 💪";
    }

    document.getElementById("resultMessage").innerText =
        message;

    // Display matching skills
    document.getElementById("matchedSkills").innerHTML =
        matched.length > 0
            ? matched.map(skill =>
                `<span class="skill">${skill}</span>`
              ).join("")
            : "No matching skills found.";

    // Display missing skills
    document.getElementById("missingSkills").innerHTML =
        missing.length > 0
            ? missing.map(skill =>
                `<span class="skill missing">${skill}</span>`
              ).join("")
            : "No missing skills found! 🎉";

    // Generate suggestions
    const suggestions = [];

    if (missing.length > 0) {
        suggestions.push(
            "Improve your knowledge of: " + missing.join(", ")
        );
    }

    if (resume.length < 200) {
        suggestions.push(
            "Add more details about your education, projects and experience."
        );
    }

    if (!containsSkill(resume, "project")) {
        suggestions.push(
            "Add practical projects to demonstrate your technical skills."
        );
    }

    if (!containsSkill(resume, "achievement")) {
        suggestions.push(
            "Include achievements and measurable results in your resume."
        );
    }

    if (score >= 80) {
        suggestions.push(
            "Your resume matches most listed skills. Prepare for technical interviews!"
        );
    }

    if (suggestions.length === 0) {
        suggestions.push(
            "Keep your resume updated and tailor it to each job description."
        );
    }

    document.getElementById("suggestionsList").innerHTML =
        suggestions.map(item => `<li>${item}</li>`).join("");

    // Show results
    document.getElementById("results").classList.remove("hidden");

    document.getElementById("results").scrollIntoView({
        behavior: "smooth"
    });
}

// Reset Application
function resetAnalysis() {
    document.getElementById("resume").value = "";
    document.getElementById("job").value = "";
    document.getElementById("resumeFile").value = "";

    document.getElementById("fileName").innerText =
        "📁 No file selected";

    document.getElementById("results").classList.add("hidden");

    document.getElementById("score").innerText = "0%";

    document.getElementById("progressBar").style.width = "0%";

    document.getElementById("resultMessage").innerText = "";

    document.getElementById("matchedSkills").innerHTML = "";

    document.getElementById("missingSkills").innerHTML = "";

    document.getElementById("suggestionsList").innerHTML = "";
}
