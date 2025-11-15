const mongoose = require("mongoose");

const CodingQuestionSchema = new mongoose.Schema(
  {
    round: { type: String, required: true }, // "round1", "round2", etc.
    questionNumber: { type: Number, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    examples: [
      {
        input: { type: String, required: true },
        output: { type: String, required: true },
        explanation: { type: String },
      },
    ],
    testCases: [
      {
        input: { type: String, required: true },
        expectedOutput: { type: String, required: true },
        isHidden: { type: Boolean, default: false }, // Hidden from users
      },
    ],
    marks: { type: Number, default: 10 },
    difficulty: { type: String, enum: ["easy", "medium", "hard"], default: "medium" },
    timeLimit: { type: Number, default: 60 }, // in seconds
    memoryLimit: { type: Number, default: 256 }, // in MB
    languages: { type: [String], default: ["javascript", "python", "java", "cpp"] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("CodingQuestion", CodingQuestionSchema);
