// Gemini API Key ကို ဒီနေရာမှာ ထည့်ပါ
const API_KEY = "AQ.Ab8RN6JAkXFICfbkOqjXO47T5dV953RkxTSiXo-1ZBjerW3K4g";
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`;

const movieInput = document.getElementById("movieInput");
const generateBtn = document.getElementById("generateBtn");
const scriptOutput = document.getElementById("scriptOutput");
const loader = document.getElementById("loader");

generateBtn.addEventListener("click", generateRecap);

async function generateRecap() {
    const movie = movieInput.value.trim();
    if (!movie) {
        alert("ဇာတ်ကားနာမည် ရိုက်ထည့်ပါ!");
        return;
    }

    loader.style.display = "block";
    scriptOutput.textContent = "";
    generateBtn.disabled = true;

    const prompt = `You are a viral TikTok Movie Recap scriptwriter. Write a captivating recap script for the movie "${movie}". 
    Include:
    1. A 3-second hook at the beginning.
    2. Story summary with suspense.
    3. A dramatic ending.
    4. 5 relevant hashtags.
    Language: Burmese (if possible) or English. Keep it engaging and fast-paced.`;

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }]
            })
        });

        const data = await response.json();
        const text = data.candidates[0].content.parts[0].text;
        scriptOutput.textContent = text;
    } catch (error) {
        scriptOutput.textContent = "Error: " + error.message + "\nAPI Key သို့မဟုတ် အင်တာနက်ကို စစ်ဆေးပါ။";
    } finally {
        loader.style.display = "none";
        generateBtn.disabled = false;
    }
}
