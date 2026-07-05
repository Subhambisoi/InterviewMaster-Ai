const mongoose = require("mongoose")

const resumeSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: true
    },
    filename: {
        type: String,
        required: false
    },
    jobDescription: {
        type: String,
        required: true
    },
    atsScore: {
        type: Number,
        required: true
    },
    matchedKeywords: {
        type: [String],
        default: []
    },
    missingKeywords: {
        type: [String],
        default: []
    },
    feedback: {
        type: String,
        default: ""
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
})

const resumeModel = mongoose.model("resumes", resumeSchema)
module.exports = resumeModel
