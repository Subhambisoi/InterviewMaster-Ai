const { Router } = require("express");
const multer = require("multer");
const authMiddleware = require("../middleware/auth.middleware");
const aiController = require("../controllers/ai.controller");

const aiRouter = Router();
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Protect all AI routes using authentication middleware
aiRouter.use(authMiddleware);

aiRouter.post("/generate-questions", aiController.generateQuestionsController);
aiRouter.post("/submit-interview", aiController.submitInterviewController);
aiRouter.post("/analyze-resume", upload.single("resume"), aiController.analyzeResumeController);
aiRouter.get("/history", aiController.getUserHistoryController);

module.exports = aiRouter;
