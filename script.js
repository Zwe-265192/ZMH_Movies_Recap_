const movieInput = document.getElementById("movieInput");
const languageSelect = document.getElementById("languageSelect");
const styleSelect = document.getElementById("styleSelect");
const generateBtn = document.getElementById("generateBtn");
const scriptOutput = document.getElementById("scriptOutput");
const loader = document.getElementById("loader");
const actionButtons = document.getElementById("actionButtons");
const copyBtn = document.getElementById("copyBtn");
const downloadBtn = document.getElementById("downloadBtn");
const historyList = document.getElementById("historyList");

let currentScript = "";

// API Key ကို Browser ထဲမှာပဲ မေးပြီး သိမ်းထားမယ်
function getApiKey() {
    let key = localStorage.getItem("gemini_api_key");
    if (!key) {
        key = prompt("Gemini API Key ကို ထည့်ပါ -");
        if (key) localStorage.setItem("gemini_api_key", key.trim());
    }
    return key ? key.trim() : "";
}

// Copy Button
copyBtn.addEventListener("click", () => {
    if (!currentScript) return;
    navigator.clipboard.writeText(currentScript).then(() => {
        copyBtn.textContent = "✅ Copied!";
        setTimeout(() => copyBtn.textContent = "📋 Copy Script", 2000);
    });
});

// Download TXT
downloadBtn.addEventListener("click", () => {
    if (!currentScript) return;
    const blob = new Blob([currentScript], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ZMH_Movie_Recap_Script.txt";
    a.click();
    URL.revokeObjectURL(url);
});

// History
function loadHistory() {
    const history = JSON.parse(localStorage.getItem("recap_history") || "[]");
    historyList.innerHTML = "";
    history.slice().reverse().forEach(item => {
        const div = document.createElement("div");
        div.className = "history-item";
        div.textContent = `🎬 ${item.movie} (${item.style})`;
        div.addEventListener("click", () => {
            scriptOutput.textContent = item.script;
            currentScript = item.script;
            actionButtons.style.display = "flex";
        });
        historyList.appendChild(div);
    });
}

function saveHistory(movie, style, script) {
    let history = JSON.parse(localStorage.getItem("recap_history") || "[]");
    history.push({ movie, style, script });
    if (history.length > 10) history = history.slice(-10);
    localStorage.setItem("recap_history", JSON.stringify(history));
    loadHistory();
}

// Generate Script
generateBtn.addEventListener("click", async () => {
    const movie = movieInput.value.trim();
    if (!movie) {
        alert("ဇာတ်ကားနာမည် ရိုက်ထည့်ပါ!");
        return;
    }

    const apiKey = getApiKey();
    if (!apiKey) {
        scriptOutput.textContent = "API Key မထည့်ရသေးပါ။";
        return;
    }

    const language = languageSelect.value;
    const style = styleSelect.value;

    loader.style.display = "block";
    scriptOutput.textContent = "";
    actionButtons.style.display = "none";
    generateBtn.disabled = true;

    const prompt = `You are a viral TikTok Movie Recap scriptwriter. Write a captivating recap script for the movie "${movie}" in a "${style}" style. 
Write entirely in ${language} language.
Include:
1. 3-second HOOK at the beginning.
2. SCENE BREAKDOWN (Scene 1, Scene 2, Scene 3) describing the story with suspense.
3. VOICEOVER SCRIPT (natural spoken tone for TikTok voiceover).
4. DRAMATIC ENDING.
5. 5 viral Hashtags.
Format clearly with headings.`;

    try {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${apiKey}`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }]
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error?.message || "API Error");
        }

        if (!data.candidates || !data.candidates[0]) {
            throw new Error("API ကနေ အဖြေ မပြန်လာပါ။");
        }

        currentScript = data.candidates[0].content.parts[0].text;
        scriptOutput.textContent = currentScript;
        actionButtons.style.display = "flex";
        saveHistory(movie, style, currentScript);

    } catch (error) {
        scriptOutput.textContent = "Error: " + error.message;
    } finally {
        loader.style.display = "none";
        generateBtn.disabled = false;
    }
});

// Load History on Start
loadHistory();
