document.getElementById("careerForm").addEventListener("submit", function (e) {
    e.preventDefault();

    const errorBox = document.getElementById("formError");
    const loading = document.getElementById("loading");

    // Get input values and trim whitespace
    const nameStr = document.getElementById("name").value.trim();
    const educationStr = document.getElementById("education").value.trim();
    const interestStr = document.getElementById("interest").value.trim();
    const skillsStr = document.getElementById("skills").value.trim();
    const timeStr = document.getElementById("learning_time").value.trim();
    const goalStr = document.getElementById("goal").value.trim();
    const locationStr = document.getElementById("location").value.trim();

    // ─────────────────────────────────────────────
    // VALIDATION
    // ─────────────────────────────────────────────
    
    // Clear previous errors
    errorBox.classList.add("hidden");
    errorBox.innerHTML = "";

    // Rule 1: All required fields must be filled
    if (!nameStr || !educationStr || !interestStr || !skillsStr || !timeStr || !goalStr) {
        errorBox.innerHTML = "⚠️ Please fill in all required fields.";
        errorBox.classList.remove("hidden");
        return; 
    }

    // Rule 2: Valid Name (at least 2 letters)
    if (nameStr.length < 2) {
        errorBox.innerHTML = "⚠️ Please enter a valid name (at least 2 characters).";
        errorBox.classList.remove("hidden");
        return;
    }

    // Rule 3: Valid Goal Description
    if (goalStr.length < 5) {
        errorBox.innerHTML = "⚠️ Your career goal is too short. Please be a bit more descriptive (e.g., 'Become a Senior Data Scientist').";
        errorBox.classList.remove("hidden");
        return;
    }

    // Rule 4: Gibberish Detection (Keyboard mashing)
    // 1. Checks for 5 or more consonants in a row (e.g., 'hdfgh', 'fgdgdg')
    // 2. Checks for the same letter repeated 4+ times (e.g., 'aaaa')
    const gibberishRegex = /[bcdfghjklmnpqrstvwxyz]{5,}|([a-z])\1{3,}/i;
    
    if (gibberishRegex.test(nameStr) || 
        gibberishRegex.test(educationStr) || 
        gibberishRegex.test(interestStr) || 
        gibberishRegex.test(skillsStr) || 
        gibberishRegex.test(goalStr)) {
        
        errorBox.innerHTML = "⚠️ The data looks incorrect. Please enter valid inputs instead of random letters.";
        errorBox.classList.remove("hidden");
        return; 
    }

    // ─────────────────────────────────────────────
    // SUBMIT DATA
    // ─────────────────────────────────────────────

    // Show loading message on SAME page
    loading.classList.remove("hidden");
    loading.innerHTML = "⚡ Generating your roadmap...";

    // Build Data Object
    const data = {
        name: nameStr,
        education: educationStr,
        interest: interestStr,
        skills: skillsStr,
        availability: timeStr,
        goal: goalStr,
        location: locationStr
    };

    // Store data
    localStorage.setItem("careerData", JSON.stringify(data));

    // ✅ Redirect after short delay
    setTimeout(() => {
        window.location.href = "result.html";
    }, 1200);
});