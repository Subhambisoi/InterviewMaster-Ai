const mongoose = require("mongoose")

const interviewSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: true
    },
    role: {
        type: String,
        required: true
    },
    experienceLevel: {
        type: String,
        required: true
    },
    questions: [
        {
            questionText: { type: String, required: true },
            userAnswer: { type: String, default: "" },
            feedback: { type: String, default: "" },
            score: { type: Number, default: 0 }
        }
    ],
    overallFeedback: {
        type: String,
        default: ""
    },
    finalScore: {
        type: Number,
        default: 0
    },
    communicationScore: {
        type: Number,
        default: 0
    },
    confidenceScore: {
        type: Number,
        default: 0
    },
    areasToImprove: {
        type: [String],
        default: []
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
})

const interviewModel = mongoose.model("interviews", interviewSchema)
module.exports = interviewModel
