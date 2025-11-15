const mongoose = require("mongoose");

const RoundScoreSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    teamId: { type: mongoose.Schema.Types.ObjectId, ref: "Team", required: true },
    round: { type: String, required: true }, // "round1", "round2", etc.
    
    // MCQ Scores
    mcqAttempted: { type: Number, default: 0 },
    mcqCorrect: { type: Number, default: 0 },
    mcqScore: { type: Number, default: 0 },
    mcqAnswers: { type: Map, of: String }, // { questionId: "answerA", ... }
    
    // Coding Scores
    codingAttempted: { type: Number, default: 0 },
    codingPassed: { type: Number, default: 0 },
    codingScore: { type: Number, default: 0 },
    codingSubmissions: [
      {
        questionId: { type: mongoose.Schema.Types.ObjectId, ref: "CodingQuestion" },
        language: { type: String },
        code: { type: String },
        testsPassed: { type: Number, default: 0 },
        testsFailed: { type: Number, default: 0 },
        score: { type: Number, default: 0 },
        submittedAt: { type: Date, default: Date.now },
      },
    ],
    
    // Total Score
    totalScore: { type: Number, default: 0 },
    // Normalized score scaled to 10-point scale (0-10)
    normalizedScore: { type: Number, default: 0 },
    rank: { type: Number },
    
    // Status
    startedAt: { type: Date },
    submittedAt: { type: Date },
    duration: { type: Number }, // in seconds
    status: { type: String, enum: ["not_started", "in_progress", "submitted"], default: "not_started" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("RoundScore", RoundScoreSchema);
