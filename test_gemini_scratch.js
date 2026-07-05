const path = require('path');
const dotenv = require('dotenv');

// load environment variables from src/.env
dotenv.config({ path: path.join(__dirname, 'src', '.env') });

const { GoogleGenAI } = require("@google/genai");

async function checkKey() {
    console.log("Using API Key:", process.env.GEMINI_API_KEY);
    if (!process.env.GEMINI_API_KEY) {
        console.error("GEMINI_API_KEY is not defined.");
        process.exit(1);
    }
    
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: "Hello, reply with 'Working'",
        });
        console.log("Success! Response text:", response.text);
    } catch (err) {
        console.error("API Key check FAILED:", err.message || err);
    }
}

checkKey();
