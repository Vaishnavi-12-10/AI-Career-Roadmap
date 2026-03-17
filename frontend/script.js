document.getElementById("careerForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    const loading = document.getElementById("loading");
    const resultDiv = document.getElementById("result");

    loading.classList.remove("hidden");
    loading.innerHTML = "⚡ Generating smart career roadmap...";
    resultDiv.innerHTML = "";

    const data = {
        name: document.getElementById("name").value,
        education: document.getElementById("education").value,
        interest: document.getElementById("interest").value,
        skills: document.getElementById("skills").value,
        availability: document.getElementById("learning_time").value,
        goal: document.getElementById("goal").value,
        location: document.getElementById("location").value
    };

    try {
        const response = await fetch("/career-advice", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        // 🔍 Better error handling
        if (!response.ok) {
            const text = await response.text();
            console.error("Backend error:", text);

            alert("Backend error: " + text);   // ✅ ADD THIS LINE

            throw new Error("Server error");
        }

        const result = await response.json();
        console.log("API RESPONSE:", result);
        if (!result || typeof result !== "object") {
            throw new Error("Invalid JSON response");
        }

        loading.classList.add("hidden");

        if (result.error) {
            resultDiv.innerHTML = `
                <div class="error-box">
                    ⚠️ ${result.error}
                </div>
            `;
            return;
        }

        resultDiv.innerHTML = `

        <div class="result-card">
            <h3>👋 ${result.greeting || "Here's your personalized roadmap!"}</h3>
        </div>

        <div class="result-card">
            <h3>🎯 Career Path</h3>
            <p>${result.career_path || "Not available"}</p>
        </div>

        <div class="result-card">
            <h3>💼 Job Roles</h3>
            <ul>
                ${(result.job_roles || []).map(role => `<li>${role}</li>`).join("")}
            </ul>
        </div>

        <div class="result-card">
    <h3>🗺 Career Roadmap</h3>

    ${(result.roadmap || []).map(step => `
        
        <div style="margin-bottom:20px; padding:15px; background:#f3f4f6; border-radius:10px;">
            
            <b>Step ${step.step}: ${step.title}</b>
            <p>${step.description}</p>

            <p><b>What to learn:</b></p>
            <ul>
                ${(step.what_to_learn || []).map(t => `<li>${t}</li>`).join("")}
            </ul>

            <p><b>Resources:</b></p>
            <ul>
                ${(step.resources || []).map(r => `
                    <li>${r.name} (${r.platform})</li>
                `).join("")}
            </ul>

        </div>

    `).join("")}

</div>

        <div class="result-card">
            <h3>💰 Salary Range</h3>
            <p>${result.salary_range || "Not available"}</p>
        </div>

        `;

    } catch (error) {
        loading.classList.add("hidden");

        resultDiv.innerHTML = `
        <div class="error-box">
            ❌ ${error.message}
        </div>
    `;

        console.error("Error:", error);
    }
});