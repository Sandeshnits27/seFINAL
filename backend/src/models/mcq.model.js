const mongoose = require("mongoose");

const MCQSchema = new mongoose.Schema(
  {
    round: { type: String, required: true }, // "round1", "round2", etc.
    questionNumber: { type: Number, required: true },
    question: { type: String, required: true },
    options: [
      {
        id: { type: String, required: true }, // "A", "B", "C", "D"
        text: { type: String, required: true },
      },
    ],
    correctAnswer: { type: String, required: true }, // "A", "B", "C", or "D"
    marks: { type: Number, default: 1 },
    difficulty: { type: String, enum: ["easy", "medium", "hard"], default: "medium" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("MCQ", MCQSchema);
