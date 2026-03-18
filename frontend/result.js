window.onload = async function () {

    const loadingEl = document.getElementById("loading");
    const resultDiv = document.getElementById("result");

    const data = JSON.parse(localStorage.getItem("careerData") || "{}");

    /* ─────────────────────────────────────────────
       1. Robust JSON cleaner
       The LLM sometimes injects artifacts like:
         ```json … ```  or  "0.\n{"  between array items
    ───────────────────────────────────────────── */
    function cleanJson(raw) {
        let text = raw
            .replace(/```json/gi, "")        // strip code fences
            .replace(/```/g, "")
            .replace(/^\s*\d+\.\s*$/gm, "") // remove lines that are ONLY "0." or "1."
            .replace(/\d+\.\s*(?=[{["[{])/g, "") // remove inline "0. {" before braces/quotes
            .replace(/\{(\s*\n\s*)\{/g, "{") // collapse orphaned { left after removing 0. line
            .replace(/,\s*}/g, "}")          // trailing commas in objects
            .replace(/,\s*]/g, "]")          // trailing commas in arrays
            .trim();

        // Detect obvious truncation (JSON ends without closing the outer object)
        const openBraces  = (text.match(/\{/g) || []).length;
        const closeBraces = (text.match(/\}/g) || []).length;
        if (openBraces !== closeBraces) {
            console.warn(`Truncated JSON detected: ${openBraces} open vs ${closeBraces} close braces`);
        }

        return text;
    }

    /* ─────────────────────────────────────────────
       2. Fetch the API
    ───────────────────────────────────────────── */
    try {
        const response = await fetch("/career-advice", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        let result = await response.json();
        console.log("API RESPONSE:", result);

        // Handle raw_response envelope
        if (result.raw_response) {
            try {
                result = JSON.parse(cleanJson(result.raw_response));
            } catch (e) {
                console.error("JSON parse failed:", e);
                showError("Could not parse AI response. Please try again.");
                return;
            }
        }

        // Handle error from backend
        if (result.error) {
            showError(result.error);
            return;
        }

        // ✅ Render the beautiful UI
        loadingEl.style.display = "none";
        resultDiv.style.display = "block";
        resultDiv.innerHTML = buildResultHTML(result);

    } catch (error) {
        console.error(error);
        showError("Failed to reach the server. Is the backend running?");
    }

    /* ─────────────────────────────────────────────
       3. Error helper
    ───────────────────────────────────────────── */
    function showError(msg) {
        loadingEl.style.display = "none";
        resultDiv.style.display = "block";
        resultDiv.innerHTML = `
            <div class="error-banner">
                <div class="err-icon">⚠️</div>
                <h3>Something went wrong</h3>
                <p>${msg}</p>
            </div>
            <div class="back-btn-wrap">
                <a href="/" class="back-btn">← Try Again</a>
            </div>
        `;
    }

    /* ─────────────────────────────────────────────
       4. Build the full result HTML
    ───────────────────────────────────────────── */
    function buildResultHTML(r) {

        /* Greeting Hero */
        const greetingSection = `
            <div class="greeting-hero">
                <span class="greeting-emoji">🎉</span>
                <div class="greeting-text">${escHtml(r.greeting || "Your Career Roadmap is Ready!")}</div>
                <div class="career-path-badge">🎯 ${escHtml(r.career_path || "Career Path")}</div>
            </div>
        `;

        /* Phases / Roadmap */
        const phases = (r.phases || []);
        const phasesSection = phases.length ? `
            <div class="r-section">
                <div class="section-heading">
                    <span class="s-icon icon-purple">🗺️</span>
                    Career Roadmap — ${phases.length} Phase${phases.length > 1 ? "s" : ""}
                </div>
                <div class="phase-grid">
                    ${phases.map((phase, i) => buildPhaseCard(phase, i)).join("")}
                </div>
            </div>
        ` : "";

        /* Tools */
        const tools = (r.tools || []);
        const toolsSection = tools.length ? `
            <div class="r-section">
                <div class="section-heading">
                    <span class="s-icon icon-cyan">🧰</span>
                    Tools & Technologies
                </div>
                <div class="tools-flex">
                    ${tools.map(t => `<span class="tool-pill">${escHtml(t)}</span>`).join("")}
                </div>
            </div>
        ` : "";

        /* Projects */
        const projects = (r.projects || []);
        const projectsSection = projects.length ? `
            <div class="r-section">
                <div class="section-heading">
                    <span class="s-icon icon-blue">💡</span>
                    Hands-on Projects
                </div>
                <div class="projects-grid">
                    ${projects.map(p => `
                        <div class="project-card">
                            <div class="project-title">${escHtml(p.title || "")}</div>
                            <div class="project-desc">${escHtml(p.description || "")}</div>
                        </div>
                    `).join("")}
                </div>
            </div>
        ` : "";

        /* Timeline */
        const timeline = (r.timeline || []);
        const timelineSection = timeline.length ? `
            <div class="r-section">
                <div class="section-heading">
                    <span class="s-icon icon-green">📅</span>
                    Monthly Timeline
                </div>
                <div class="timeline">
                    ${timeline.map(t => `
                        <div class="tl-item">
                            <div class="tl-dot"></div>
                            <div class="tl-month">${escHtml(t.month || "")}</div>
                            <div class="tl-focus">${escHtml(t.focus || "")}</div>
                        </div>
                    `).join("")}
                </div>
            </div>
        ` : "";

        /* Tips */
        const tips = (r.tips || []);
        const tipsSection = tips.length ? `
            <div class="r-section">
                <div class="section-heading">
                    <span class="s-icon icon-amber">✨</span>
                    Pro Tips for Success
                </div>
                <div class="tips-list">
                    ${tips.map((tip, i) => `
                        <div class="tip-item">
                            <div class="tip-num">${i + 1}</div>
                            <div class="tip-text">${escHtml(tip)}</div>
                        </div>
                    `).join("")}
                </div>
            </div>
        ` : "";

        /* Back button */
        const backBtn = `
            <div class="back-btn-wrap">
                <a href="/" class="back-btn">← Generate Another Roadmap</a>
            </div>
        `;

        return greetingSection + phasesSection + toolsSection + projectsSection + timelineSection + tipsSection + backBtn;
    }

    /* ─────────────────────────────────────────────
       5. Build a single phase card
    ───────────────────────────────────────────── */
    function buildPhaseCard(phase, index) {
        const topicsHtml = (phase.topics || []).length
            ? `<div class="phase-sub-title">📚 Topics</div>
               <div class="tag-list">
                   ${(phase.topics).map(t => `<span class="tag">${escHtml(t)}</span>`).join("")}
               </div>`
            : "";

        const practiceHtml = (phase.practice || []).length
            ? `<div class="phase-sub-title">🛠 Practice</div>
               <ul class="bulleted-list">
                   ${(phase.practice).map(p => `<li>${escHtml(p)}</li>`).join("")}
               </ul>`
            : "";

        const goalHtml = phase.goal
            ? `<div class="phase-goal">
                   <span class="goal-icon">🎯</span>
                   <p>${escHtml(phase.goal)}</p>
               </div>`
            : "";

        return `
            <div class="phase-card">
                <div class="phase-header">
                    <div class="phase-number">${index + 1}</div>
                    <div class="phase-title-wrap">
                        <div class="phase-title">${escHtml(phase.phase_title || "")}</div>
                        ${phase.duration ? `<span class="phase-duration">⏱ ${escHtml(phase.duration)}</span>` : ""}
                    </div>
                </div>
                <div class="phase-body">
                    ${phase.description ? `<p class="phase-desc">${escHtml(phase.description)}</p>` : ""}
                    ${topicsHtml}
                    ${practiceHtml}
                    ${goalHtml}
                </div>
            </div>
        `;
    }

    /* ─────────────────────────────────────────────
       6. Escape HTML to prevent XSS
    ───────────────────────────────────────────── */
    function escHtml(str) {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }
};