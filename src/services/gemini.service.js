const { GoogleGenAI } = require("@google/genai");

// Helper to ensure Gemini API client is initialized
let aiClient = null;
function getAiClient() {
    if (!process.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY is not defined in the environment variables");
    }
    if (!aiClient) {
        aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    }
    return aiClient;
}

/**
 * Generates 5 interview questions based on role and experience.
 * @param {string} role 
 * @param {string} experienceLevel 
 * @returns {Promise<string[]>} List of generated questions
 */
async function generateQuestions(role, experienceLevel) {
    try {
        const ai = getAiClient();
        const prompt = `You are an expert interviewer. Generate a list of exactly 5 realistic, challenging, and relevant technical and behavioral interview questions for a candidate applying for the role of a "${role}" with an experience level of "${experienceLevel}".
Return the response as a JSON array of strings, like this: ["Question 1", "Question 2", "Question 3", "Question 4", "Question 5"].
Do not include any markdown formatting, backticks, or additional text, return ONLY the raw JSON array.`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json"
            }
        });

        const text = response.text || response.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) {
            throw new Error("Empty response from Gemini API");
        }

        const questions = JSON.parse(text.trim());
        if (!Array.isArray(questions) || questions.length === 0) {
            throw new Error("Invalid response format: expected array");
        }
        return questions;
    } catch (err) {
        console.error("Gemini generateQuestions error:", err.message);
        // Fallback standard questions
        return [
            `Describe a challenging project you worked on recently as a ${role} and how you handled key architectural choices.`,
            `Explain the core concepts of your primary stack and how you optimize performance in development.`,
            `How do you handle disagreement with your team lead or stakeholders regarding technical direction?`,
            `Describe a time when you had to debug a critical production issue. What tools and steps did you take?`,
            `What is your approach to writing clean, maintainable, and well-tested code in a collaborative environment?`
        ];
    }
}

/**
 * Evaluates candidate's performance in a mock interview.
 * @param {string} role 
 * @param {string} experienceLevel 
 * @param {Array<{questionText: string, userAnswer: string}>} QAs 
 * @returns {Promise<{finalScore: number, overallFeedback: string, questions: Array<{questionText: string, userAnswer: string, feedback: string, score: number}>}>}
 */
async function evaluateInterview(role, experienceLevel, QAs) {
    try {
        const ai = getAiClient();
        const formattedQAs = QAs.map((qa, index) => `Question ${index+1}: ${qa.questionText}\nCandidate Answer: ${qa.userAnswer}`).join("\n\n");
        
        const prompt = `You are a professional assessor reviewing a candidate's mock interview performance.
Role: "${role}"
Experience Level: "${experienceLevel}"

Here is the transcript of the interview questions and the candidate's answers:
${formattedQAs}

Analyze each answer, provide direct, constructive feedback for each specific answer, give it a score (out of 100), and calculate:
- finalScore (0-100)
- communicationScore (0-100 assessing clarity, grammar, and articulation)
- confidenceScore (0-100 assessing completeness, flow, and formatting of answers)
- areasToImprove (an array of 2-3 specific, actionable points of improvement/criticism)
- overall performance summary feedback.

Return ONLY a valid JSON object matching the following structure:
{
  "finalScore": 75,
  "communicationScore": 80,
  "confidenceScore": 85,
  "areasToImprove": ["Use more precise Technical terminologies", "Include metrics in project descriptions"],
  "overallFeedback": "Overall feedback summary...",
  "questions": [
    {
      "questionText": "Question 1 text...",
      "userAnswer": "Candidate's answer...",
      "feedback": "Feedback for question 1...",
      "score": 80
    }
  ]
}
Return only the raw JSON. No backticks, no markdown.`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json"
            }
        });

        const text = response.text || response.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) {
             throw new Error("Empty response from Gemini API");
        }

        return JSON.parse(text.trim());
    } catch (err) {
        console.error("Gemini evaluateInterview error:", err.message);
        // Fallback evaluation structure
        const scoredQuestions = QAs.map(qa => ({
            ...qa,
            feedback: "Answer received. Good attempt, but GenAI evaluation failed temporarily. Review syntax or check logs.",
            score: 70
        }));
        return {
            finalScore: 70,
            communicationScore: 70,
            confidenceScore: 70,
            areasToImprove: [
                "Practice structuring answers using the STAR method.",
                "Ensure technical terms correspond precisely to the select job role."
            ],
            overallFeedback: "The mock interview session was recorded. Detailed AI feedback could not be generated at this moment due to service limits.",
            questions: scoredQuestions
        };
    }
}

/**
 * Analyzes resume text against a Job Description.
 * @param {string} resumeText 
 * @param {string} jobDescription 
 * @returns {Promise<{atsScore: number, matchedKeywords: string[], missingKeywords: string[], feedback: string}>}
 */
async function analyzeResume(resumeText, jobDescription) {
    try {
        const ai = getAiClient();
        const prompt = `You are an expert ATS (Applicant Tracking System) parser and Talent Acquisition Consultant.
Analyze the following Resume against the Job Description.

Resume Content:
${resumeText}

Job Description:
${jobDescription}

Perform a rigorous check. Extract matched keywords/skills, missing keywords/skills, calculate a realistic ATS compatibility match score (0-100), and write detailed, constructive feedback on how the candidate can optimize their resume for this job description (e.g. key action verbs, structure, phrasing).
Return ONLY a valid JSON object matching this structure:
{
  "atsScore": 65,
  "matchedKeywords": ["React", "CSS", "Javascript"],
  "missingKeywords": ["Redux", "TypeScript", "Vite"],
  "feedback": "Your resume has a decent base but lacks TypeScript which is highly emphasized in the job description. Recommend adding projects focusing on..."
}
Return only the raw JSON. No backticks, no markdown.`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json"
            }
        });

        const text = response.text || response.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) {
            throw new Error("Empty response from Gemini API");
        }

        return JSON.parse(text.trim());
    } catch (err) {
        console.error("Gemini analyzeResume error:", err.message);
        return {
            atsScore: 50,
            matchedKeywords: ["Extracted skills"],
            missingKeywords: ["Required job skills"],
            feedback: "Failed to perform AI analysis. Please verify your GEMINI_API_KEY or connection."
        };
    }
}

module.exports = {
    generateQuestions,
    evaluateInterview,
    analyzeResume
};
