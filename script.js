const movieInput = document.getElementById("movieInput");
const generateBtn = document.getElementById("generateBtn");
const scriptOutput = document.getElementById("scriptOutput");
const loader = document.getElementById("loader");

// API Key ကို Browser ထဲမှာပဲ မေးပြီး သိမ်းထားမယ် (GitHub ပေါ် မတင်ရ)
function getApiKey() {
    let key = localStorage.getItem("gemini_api_key");
    if (!key) {
        key = prompt("Gemini API Key ကို ထည့်ပါ -");
        if (key) localStorage.setItem("gemini_api_key", key.trim());
    }
    return key ? key.trim() : "";
}

generateBtn.addEventListener("click", generateRecap);

async function generateRecap() {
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

    loader.style.display = "block";
    scriptOutput.textContent = "";
    generateBtn.disabled = true;

    const prompt = `You are a viral TikTok Movie Recap scriptwriter. Write a captivating recap script for the movie "${movie}". Include: 1. A 3-second hook. 2. Story summary with suspense. 3. Dramatic ending. 4. 5 hashtags. Language: Burmese.`;

    try {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lastest:generateContent?key=${apiKey}`,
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
            throw new Error("API ကနေ အဖြေ မပြန်လာပါ။ Key သို့မဟုတ် Model ကို စစ်ပါ။");
        }

        scriptOutput.textContent = data.candidates[0].content.parts[0].text;

    } catch (error) {
        scriptOutput.textContent = "Error: " + error.message;
    } finally {
        loader.style.display = "none";
        generateBtn.disabled = false;
    }
}
