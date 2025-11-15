const Submission = require("../models/submission.model");
const User = require("../models/user.model");
const Team = require("../models/team.model");
const RoundScore = require("../models/roundScore.model");
const MCQ = require("../models/mcq.model");
const CodingQuestion = require("../models/codingQuestion.model");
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
  try {
    const userId = req.userId;
    if (!userId) {
      console.warn("[getQuestions] Not authenticated - no userId in request");
      return res.status(401).json({ error: "Not authenticated. Please log in." });
    }
    console.log("[getQuestions] Fetching for userId:", userId, "round:", req.params.round);

    const user = await User.findById(userId);
    if (!user) {
      console.warn("[getQuestions] User not found for userId:", userId);
      return res.status(404).json({ error: "User not found" });
    }

    const round = req.params.round || "round1";

    // MCQs: return public version (no correctAnswer)
    const mcqDocs = await MCQ.find({ round, isActive: true }).sort({ questionNumber: 1 }).lean();
    const mcqs = mcqDocs.map((m) => {
      const { correctAnswer, __v, ...rest } = m;
      return rest;
    });

    // Coding questions: available only to users who belong to a team
    if (!user.team) {
      return res.json({ mcqs, coding: [] });
    }

    const codingDocs = await CodingQuestion.find({ round, isActive: true }).sort({ questionNumber: 1 }).lean();
    const coding = codingDocs.map((q) => {
      const publicTests = (q.testCases || []).filter((t) => !t.isHidden).map((t) => ({ input: t.input }));
      const { testCases, __v, ...rest } = q;
      return { ...rest, testCases: publicTests };
    });

    res.json({ mcqs, coding });
  } catch (err) {
    console.error("[getQuestions] error:", err.message || err);
    res.status(500).json({ error: err.message });
  }
};

exports.saveSubmission = async (req, res) => {
  try {
    // Use authenticated userId (set by auth middleware) to avoid anonymous submissions
    const userId = req.userId;
    if (!userId) return res.status(401).json({ error: "Not authenticated" });

    const { round, answers, submittedAt } = req.body;
    const doc = new Submission({ userId, round, answers, submittedAt: submittedAt || new Date() });
    await doc.save();
    res.status(201).json({ ok: true, id: doc._id });
  } catch (err) {
    console.error("saveSubmission error:", err);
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

// ===== Round 1 Assessment =====

// Start a round (initialize RoundScore record)
exports.startRound = async (req, res) => {
  try {
    const userId = req.userId;
    const { round } = req.body;

    if (!userId) return res.status(401).json({ error: "Not authenticated" });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    if (!user.team) return res.status(400).json({ error: "User is not part of a team" });
    if (!user.team) return res.status(400).json({ error: "User is not part of a team" });

    // Prevent multiple team starts: if any RoundScore exists for this team & round, block
    const existingForTeam = await RoundScore.findOne({ teamId: user.team, round });
    if (existingForTeam) {
      return res.status(400).json({ error: "Team has already started this round" });
    }

    // Create RoundScore records for all team members so the team participates once
    const team = await Team.findById(user.team).populate('members.user', '_id');
    const members = team?.members?.map((m) => m.user).filter(Boolean) || [];
    // ensure leader included
    if (!members.find((m) => String(m._id) === String(team.leader))) members.push(team.leader);

    const created = [];
    for (const member of members) {
      const memberId = member._id ? member._id : member;
      const rs = new RoundScore({
        userId: memberId,
        teamId: user.team,
        round,
        status: "in_progress",
        startedAt: new Date(),
      });
      await rs.save();
      created.push(rs);
    }

    res.status(201).json({ ok: true, createdCount: created.length, scores: created });
  } catch (err) {
    console.error("startRound error:", err);
    res.status(500).json({ error: err.message });
  }
};

// Submit MCQ answers for a round
exports.submitMCQAnswers = async (req, res) => {
  try {
    const userId = req.userId;
    const { round, answers } = req.body; // answers is { questionId: "answerA", ... }

    if (!userId) return res.status(401).json({ error: "Not authenticated" });

    let score = await RoundScore.findOne({ userId, round });
    if (!score) {
      return res.status(404).json({ error: "Round not started" });
    }

    // Validate and score MCQs
    let correct = 0;
    const mcqIds = Object.keys(answers || {});

    for (const mcqId of mcqIds) {
      const mcq = await MCQ.findById(mcqId);
      if (!mcq) continue;
      if (answers[mcqId] === mcq.correctAnswer) {
        correct += 1;
      }
    }

    // Each MCQ is worth 2 marks as per scoring rules
    score.mcqAttempted = mcqIds.length;
    score.mcqCorrect = correct;
    score.mcqScore = correct * 2;
    score.mcqAnswers = new Map(Object.entries(answers || {}));

    // Recompute total as mcq + coding (avoid double counting on repeated submits)
    score.totalScore = (score.mcqScore || 0) + (score.codingScore || 0);

    await score.save();
    res.json({
      ok: true,
      score: {
        mcqAttempted: score.mcqAttempted,
        mcqCorrect: score.mcqCorrect,
        mcqScore: score.mcqScore,
        totalScore: score.totalScore,
      },
    });
  } catch (err) {
    console.error("submitMCQAnswers error:", err);
    res.status(500).json({ error: err.message });
  }
};

// Submit coding solution
exports.submitCodingAnswer = async (req, res) => {
  try {
    const userId = req.userId;
    const { round, questionId, code, language, testsPassed, testsFailed } = req.body;

    if (!userId) return res.status(401).json({ error: "Not authenticated" });

    let score = await RoundScore.findOne({ userId, round });
    if (!score) {
      return res.status(404).json({ error: "Round not started" });
    }

    const question = await CodingQuestion.findById(questionId);
    if (!question) return res.status(404).json({ error: "Question not found" });

    // Use explicit 10 marks per coding question by default (or use question.marks if set)
    const marks = question.marks || 10;
    // Simple scoring: if no tests failed, award full marks
    const isFullScore = typeof testsFailed !== 'undefined' && testsFailed === 0;
    const earnedScore = isFullScore
      ? marks
      : (typeof testsPassed === 'number' && typeof testsFailed === 'number' && testsPassed + testsFailed > 0)
      ? Math.floor((testsPassed / (testsPassed + testsFailed)) * marks)
      : 0;

    const submission = {
      questionId,
      language,
      code,
      testsPassed,
      testsFailed,
      score: earnedScore,
      submittedAt: new Date(),
    };

    score.codingSubmissions.push(submission);
    score.codingAttempted = (score.codingAttempted || 0) + 1;
    if (isFullScore) score.codingPassed = (score.codingPassed || 0) + 1;
    score.codingScore = (score.codingScore || 0) + earnedScore;

    // Recompute total as mcq + coding
    score.totalScore = (score.mcqScore || 0) + (score.codingScore || 0);

    await score.save();

    res.json({
      ok: true,
      score: {
        codingAttempted: score.codingAttempted,
        codingPassed: score.codingPassed,
        codingScore: score.codingScore,
        earnedScore,
      },
    });
  } catch (err) {
    console.error("submitCodingAnswer error:", err);
    res.status(500).json({ error: err.message });
  }
};

// Submit/complete round (finalize score)
exports.submitRound = async (req, res) => {
  try {
    const userId = req.userId;
    const { round } = req.body;

    if (!userId) return res.status(401).json({ error: "Not authenticated" });

    let score = await RoundScore.findOne({ userId, round });
    if (!score) {
      return res.status(404).json({ error: "Round not started" });
    }

    score.status = "submitted";
    score.submittedAt = new Date();
    if (score.startedAt) {
      score.duration = Math.floor((score.submittedAt - score.startedAt) / 1000); // in seconds
    }

    // Compute normalized score based on total possible marks for this round
    const mcqCount = await MCQ.countDocuments({ round, isActive: true });
    const codingCount = await CodingQuestion.countDocuments({ round, isActive: true });
    const totalPossible = (mcqCount * 2) + (codingCount * 10);

    const normalized = totalPossible > 0 ? Math.round(((score.totalScore || 0) / totalPossible) * 10 * 100) / 100 : 0;
    score.normalizedScore = normalized;

    await score.save();

    res.json({
      ok: true,
      score: {
        totalScore: score.totalScore,
        normalizedScore: score.normalizedScore,
        mcqScore: score.mcqScore,
        codingScore: score.codingScore,
        status: score.status,
      },
    });
  } catch (err) {
    console.error("submitRound error:", err);
    res.status(500).json({ error: err.message });
  }
};

// Get user's score for a round
exports.getUserRoundScore = async (req, res) => {
  try {
    const userId = req.userId;
    const { round } = req.params;

    if (!userId) return res.status(401).json({ error: "Not authenticated" });

    const score = await RoundScore.findOne({ userId, round }).populate("userId", "name email");

    if (!score) {
      return res.json({ found: false });
    }

    res.json({ found: true, score });
  } catch (err) {
    console.error("getUserRoundScore error:", err);
    res.status(500).json({ error: err.message });
  }
};

// Get team scores for a round (leader can view)
exports.getTeamRoundScores = async (req, res) => {
  try {
    const userId = req.userId;
    const { round } = req.params;

    if (!userId) return res.status(401).json({ error: "Not authenticated" });

    const user = await User.findById(userId);
    if (!user || !user.team) {
      return res.status(400).json({ error: "User not part of a team" });
    }

    const scores = await RoundScore.find({ teamId: user.team, round }).populate("userId", "name email");

    // Compute total possible marks for normalization
    const mcqCount = await MCQ.countDocuments({ round, isActive: true });
    const codingCount = await CodingQuestion.countDocuments({ round, isActive: true });
    const totalPossible = (mcqCount * 2) + (codingCount * 10);

    // Map scores to plain objects and compute normalized for each
    const scoresWithNormalized = scores.map((s) => {
      const obj = s.toObject ? s.toObject() : s;
      obj.normalizedScore = totalPossible > 0 ? Math.round(((obj.totalScore || 0) / totalPossible) * 10 * 100) / 100 : 0;
      return obj;
    });

    const teamTotalRaw = scoresWithNormalized.reduce((sum, s) => sum + (s.totalScore || 0), 0);
    const teamSumNormalized = scoresWithNormalized.reduce((sum, s) => sum + (s.normalizedScore || 0), 0);
    const teamAvgNormalized = scoresWithNormalized.length ? Math.round((teamSumNormalized / scoresWithNormalized.length) * 100) / 100 : 0;
    const submittedCount = scoresWithNormalized.filter((s) => s.status === "submitted").length;

    res.json({
      scores: scoresWithNormalized,
      teamTotalRaw,
      teamSumNormalized,
      teamAvgNormalized,
      submittedCount,
      totalPossible,
    });
  } catch (err) {
    console.error("getTeamRoundScores error:", err);
    res.status(500).json({ error: err.message });
  }
};