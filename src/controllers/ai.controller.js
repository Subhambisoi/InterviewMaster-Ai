const geminiService = require("../services/gemini.service");
const interviewModel = require("../models/interview.model");
const resumeModel = require("../models/resume.model");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");

/**
 * Parses buffer based on mime type to extract raw text content of resume files
 */
async function parseResumeBuffer(buffer, mimeType) {
    if (mimeType === "application/pdf") {
        const data = await pdfParse(buffer);
        return data.text;
    } else if (
        mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
        mimeType === "application/msword"
    ) {
        const data = await mammoth.extractRawText({ buffer });
        return data.value;
    } else {
        // Fallback to plain text
        return buffer.toString("utf-8");
    }
}

/**
 * Endpoint to generate mock interview questions
 */
async function generateQuestionsController(req, res) {
    const { role, experienceLevel } = req.body;
    if (!role || !experienceLevel) {
        return res.status(400).json({ message: "Please provide a role and experienceLevel" });
    }
    
    try {
        const questions = await geminiService.generateQuestions(role, experienceLevel);
        return res.status(200).json({ questions });
    } catch (err) {
        return res.status(500).json({ message: "Error generating questions: " + err.message });
    }
}

/**
 * Endpoint to submit candidates' answers and evaluate mock interview performance
 */
async function submitInterviewController(req, res) {
    const userId = req.user.id;
    const { role, experienceLevel, QAs } = req.body;
    
    if (!role || !experienceLevel || !QAs || !Array.isArray(QAs)) {
        return res.status(400).json({ message: "Please provide role, experienceLevel, and QAs array" });
    }
    
    try {
        const evaluation = await geminiService.evaluateInterview(role, experienceLevel, QAs);
        
        // Save evaluation block to DB
        const interview = await interviewModel.create({
            userId,
            role,
            experienceLevel,
            questions: evaluation.questions,
            overallFeedback: evaluation.overallFeedback,
            finalScore: evaluation.finalScore,
            communicationScore: evaluation.communicationScore || 70,
            confidenceScore: evaluation.confidenceScore || 70,
            areasToImprove: evaluation.areasToImprove || []
        });
        
        return res.status(201).json({
            message: "Mock interview evaluated and saved successfully",
            interview
        });
    } catch (err) {
        return res.status(500).json({ message: "Error evaluating interview: " + err.message });
    }
}

/**
 * Endpoint to scan resume against job description for ATS rating
 */
async function analyzeResumeController(req, res) {
    const userId = req.user.id;
    const jobDescription = req.body.jobDescription;
    
    if (!jobDescription) {
        return res.status(400).json({ message: "Please provide a jobDescription" });
    }
    
    try {
        let resumeText = "";
        let filename = "";
        
        if (req.file) {
            resumeText = await parseResumeBuffer(req.file.buffer, req.file.mimetype);
            filename = req.file.originalname;
        } else if (req.body.resumeText) {
            resumeText = req.body.resumeText;
            filename = "pasted_text.txt";
        } else {
            return res.status(400).json({ message: "Please upload a resume file or provide resumeText" });
        }
        
        if (!resumeText.trim()) {
            return res.status(400).json({ message: "Parsed resume text is empty" });
        }
        
        const analysis = await geminiService.analyzeResume(resumeText, jobDescription);
        
        const resumeAnalysis = await resumeModel.create({
            userId,
            filename,
            jobDescription,
            atsScore: analysis.atsScore,
            matchedKeywords: analysis.matchedKeywords || [],
            missingKeywords: analysis.missingKeywords || [],
            feedback: analysis.feedback
        });
        
        return res.status(201).json({
            message: "Resume analyzed successfully",
            analysis: resumeAnalysis
        });
    } catch (err) {
        return res.status(500).json({ message: "Error analyzing resume: " + err.message });
    }
}

/**
 * Endpoint to fetch previous histories (interviews + resume scans) for Dashboard
 */
async function getUserHistoryController(req, res) {
    const userId = req.user.id;
    try {
        const interviews = await interviewModel.find({ userId }).sort({ createdAt: -1 });
        const resumes = await resumeModel.find({ userId }).sort({ createdAt: -1 });
        return res.status(200).json({
            interviews,
            resumes
        });
    } catch (err) {
        return res.status(500).json({ message: "Error retrieving history: " + err.message });
    }
}

module.exports = {
    generateQuestionsController,
    submitInterviewController,
    analyzeResumeController,
    getUserHistoryController
};
