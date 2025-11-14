const Submission = require("../models/submission.model");
const User = require("../models/user.model");
const Team = require("../models/team.model");
const fs = require("fs");
const path = require("path");

// For demo: simple in-memory or static questions — replace with DB or CMS later
const questionBank = {
  round1: {
    mcqs: [
      { id: "r1q1", question: "What is 2+2?", options: ["3", "4", "5", "22"] },
      { id: "r1q2", question: "Which is a programming language?", options: ["HTML", "CSS", "Python", "SQL"] },
    ],
    coding: { id: "r1c1", prompt: "Write a function to reverse a string." },
  },
  round2: {
    mcqs: [
      { id: "r2q1", question: "What is time complexity of binary search?", options: ["O(n)", "O(log n)", "O(n log n)", "O(1)"] },
      { id: "r2q2", question: "Which data structure uses FIFO?", options: ["Stack", "Queue", "Tree", "Graph"] },
    ],
    coding: { id: "r2c1", prompt: "Implement merge sort (brief explanation/code accepted)." },
  },
};

exports.getQuestions = async (req, res) => {
  const round = req.params.round;
  const q = questionBank[round] || { mcqs: [], coding: null };
  res.json(q);
};

exports.saveSubmission = async (req, res) => {
  try {
    const { userId, round, answers, submittedAt } = req.body;
    const doc = new Submission({ userId, round, answers, submittedAt });
    await doc.save();
    res.status(201).json({ ok: true, id: doc._id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err.message });
  }
};

// Save Round 2 submission which may include problemStatement and PPT (base64)
// Save Round 2 submission which may include problemStatement and PPT (base64)
// Uses authenticated user (req.userId) rather than trusting client-sent userId
exports.saveRound2Submission = async (req, res) => {
  try {
    const userId = req.userId; // set by auth middleware
    const { round, problemStatement, pptBase64, pptName } = req.body;

    if (!userId) return res.status(401).json({ error: "Not authenticated" });

    // verify user and that the user is the team leader
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    const team = user.team ? await Team.findById(user.team) : null;
    if (!team) return res.status(400).json({ error: "User has no team" });

    if (String(team.leader) !== String(user._id)) {
      return res.status(403).json({ error: "Only team leader can submit for round 2" });
    }

    const answers = { problemStatement: problemStatement || "" };

    if (pptBase64 && pptName) {
      // ensure uploads directory exists
      const uploadsDir = path.join(__dirname, "..", "..", "uploads");
      if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

      const safeName = `${Date.now()}-${pptName.replace(/[^a-zA-Z0-9.\-_]/g, "_")}`;
      const filePath = path.join(uploadsDir, safeName);
      const buffer = Buffer.from(pptBase64, "base64");
      await fs.promises.writeFile(filePath, buffer);
      // expose via /uploads/<name>
      answers.pptUrl = `/uploads/${safeName}`;
    }

    const doc = new Submission({ userId, round: round || "round2", answers, submittedAt: new Date() });
    await doc.save();
    res.status(201).json({ ok: true, id: doc._id, answers });
  } catch (err) {
    console.error("saveRound2Submission error:", err);
    res.status(500).json({ ok: false, error: err.message });
  }
};

exports.getSubmissionsByUser = async (req, res) => {
  try {
    const userId = req.params.userId;
    const docs = await Submission.find({ userId }).sort({ submittedAt: -1 });
    res.json(docs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err.message });
  }
};

// Get the latest round2 submission submitted by the team's leader for the authenticated user's team
exports.getRound2ForTeam = async (req, res) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ error: "Not authenticated" });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    const team = user.team ? await Team.findById(user.team) : null;
    if (!team) return res.status(400).json({ error: "User has no team" });

    const leaderId = String(team.leader);
    const sub = await Submission.findOne({ round: "round2", userId: leaderId }).sort({ createdAt: -1 });
    if (!sub) return res.json({ found: false });

    res.json({ found: true, submission: sub });
  } catch (err) {
    console.error("getRound2ForTeam error:", err);
    res.status(500).json({ error: err.message });
  }
};