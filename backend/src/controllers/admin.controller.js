const User = require("../models/user.model");
const Team = require("../models/team.model");
const Admin = require("../models/admin.model");
const Invite = require("../models/invite.model");
const Config = require("../models/config.model");
const MCQ = require("../models/mcq.model");
const CodingQuestion = require("../models/codingQuestion.model");
const RoundScore = require("../models/roundScore.model");
const Submission = require("../models/submission.model");

exports.getStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalTeams = await Team.countDocuments();
    const totalInvites = await Invite.countDocuments({ status: "pending" });
    const acceptedInvites = await Invite.countDocuments({ status: "accepted" });

    const recentUsers = await User.find()
      .select("name email createdAt")
      .sort({ createdAt: -1 })
      .limit(5);

    const recentTeams = await Team.find()
      .select("name members createdAt")
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      stats: {
        totalUsers,
        totalTeams,
        totalInvites,
        acceptedInvites,
      },
      recentUsers,
      recentTeams,
    });
  } catch (err) {
    console.error("getStats error:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;

    const users = await User.find()
      .select("-passwordHash")
      .populate("team")
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await User.countDocuments();

    res.json({
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error("getAllUsers error:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.getAllTeams = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;

    const teams = await Team.find()
      .populate("leader", "name email")
      .populate("members.user", "name email")
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await Team.countDocuments();

    res.json({
      teams,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error("getAllTeams error:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.getPendingInvites = async (req, res) => {
  try {
    const invites = await Invite.find({ status: "pending" })
      .populate("team", "name")
      .populate("from", "name email")
      .populate("to", "name email")
      .sort({ createdAt: -1 });

    res.json({ invites });
  } catch (err) {
    console.error("getPendingInvites error:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { userId } = req.body;

    const user = await User.findByIdAndDelete(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    res.json({ ok: true, message: "User deleted" });
  } catch (err) {
    console.error("deleteUser error:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.deleteTeam = async (req, res) => {
  try {
    const { teamId } = req.body;

    const team = await Team.findByIdAndDelete(teamId);
    if (!team) return res.status(404).json({ error: "Team not found" });

    await User.updateMany({ team: teamId }, { team: null });

    res.json({ ok: true, message: "Team deleted" });
  } catch (err) {
    console.error("deleteTeam error:", err);
    res.status(500).json({ error: err.message });
  }
};

exports.updateUserRole = async (req, res) => {
  try {
    const { userId, role } = req.body;

    const admin = await Admin.findOneAndUpdate(
      { user: userId },
      { role },
      { upsert: true, new: true }
    );

    res.json({ ok: true, admin });
  } catch (err) {
    console.error("updateUserRole error:", err);
    res.status(500).json({ error: err.message });
  }
};

// Get configured round dates
exports.getRoundDates = async (req, res) => {
  try {
    let cfg = await Config.findOne();
    if (!cfg) cfg = await Config.create({});
    res.json({ round1Date: cfg.round1Date, round2Date: cfg.round2Date });
  } catch (err) {
    console.error("getRoundDates error:", err);
    res.status(500).json({ error: err.message });
  }
};

// Set round dates (admin only)
exports.setRoundDates = async (req, res) => {
  try {
    const { round1Date, round2Date } = req.body;
    let cfg = await Config.findOne();
    if (!cfg) {
      cfg = new Config({ round1Date, round2Date });
    } else {
      cfg.round1Date = round1Date || cfg.round1Date;
      cfg.round2Date = round2Date || cfg.round2Date;
    }
    await cfg.save();
    res.json({ ok: true, round1Date: cfg.round1Date, round2Date: cfg.round2Date });
  } catch (err) {
    console.error("setRoundDates error:", err);
    res.status(500).json({ error: err.message });
  }
};

// List round2 submissions for admin review
exports.getRound2Submissions = async (req, res) => {
  try {
    const submissions = await Submission.find({ round: "round2" }).sort({ createdAt: -1 }).limit(200);

    const results = [];
    for (const s of submissions) {
      const user = await User.findById(s.userId).select("name email team");
      let team = null;
      if (user && user.team) team = await Team.findById(user.team).select("name");
      results.push({
        id: s._id,
        createdAt: s.createdAt,
        user: user ? { _id: user._id, name: user.name, email: user.email } : null,
        team: team ? { _id: team._id, name: team.name } : null,
        answers: s.answers,
      });
    }

    res.json({ submissions: results });
  } catch (err) {
    console.error("getRound2Submissions error:", err);
    res.status(500).json({ error: err.message });
  }
};

// ===== MCQ Management =====

// Create MCQ
exports.createMCQ = async (req, res) => {
  try {
    const { round, questionNumber, question, options, correctAnswer, marks, difficulty } = req.body;

    const mcq = new MCQ({
      round,
      questionNumber,
      question,
      options,
      correctAnswer,
      marks: marks || 1,
      difficulty: difficulty || "medium",
    });

    await mcq.save();
    res.status(201).json({ ok: true, mcq });
  } catch (err) {
    console.error("createMCQ error:", err);
    res.status(500).json({ error: err.message });
  }
};

// Get MCQs for a round
exports.getMCQsByRound = async (req, res) => {
  try {
    const { round } = req.params;
    const mcqs = await MCQ.find({ round, isActive: true }).sort({ questionNumber: 1 });
    res.json({ mcqs });
  } catch (err) {
    console.error("getMCQsByRound error:", err);
    res.status(500).json({ error: err.message });
  }
};

// Get all MCQs (for admin, includes correct answers)
exports.getAllMCQs = async (req, res) => {
  try {
    const { round } = req.query;
    const query = round ? { round } : {};
    const mcqs = await MCQ.find(query).sort({ round: 1, questionNumber: 1 });
    res.json({ mcqs });
  } catch (err) {
    console.error("getAllMCQs error:", err);
    res.status(500).json({ error: err.message });
  }
};

// Update MCQ
exports.updateMCQ = async (req, res) => {
  try {
    const { mcqId } = req.params;
    const { question, options, correctAnswer, marks, difficulty, isActive } = req.body;

    const mcq = await MCQ.findByIdAndUpdate(
      mcqId,
      { question, options, correctAnswer, marks, difficulty, isActive },
      { new: true }
    );

    if (!mcq) return res.status(404).json({ error: "MCQ not found" });
    res.json({ ok: true, mcq });
  } catch (err) {
    console.error("updateMCQ error:", err);
    res.status(500).json({ error: err.message });
  }
};

// Delete MCQ
exports.deleteMCQ = async (req, res) => {
  try {
    const { mcqId } = req.params;
    await MCQ.findByIdAndDelete(mcqId);
    res.json({ ok: true, message: "MCQ deleted" });
  } catch (err) {
    console.error("deleteMCQ error:", err);
    res.status(500).json({ error: err.message });
  }
};

// ===== Coding Question Management =====

// Create Coding Question
exports.createCodingQuestion = async (req, res) => {
  try {
    const { round, questionNumber, title, description, examples, testCases, marks, difficulty, timeLimit, memoryLimit, languages } = req.body;

    const cq = new CodingQuestion({
      round,
      questionNumber,
      title,
      description,
      examples,
      testCases,
      marks: marks || 10,
      difficulty: difficulty || "medium",
      timeLimit: timeLimit || 60,
      memoryLimit: memoryLimit || 256,
      languages: languages || ["javascript", "python", "java", "cpp"],
    });

    await cq.save();
    res.status(201).json({ ok: true, codingQuestion: cq });
  } catch (err) {
    console.error("createCodingQuestion error:", err);
    res.status(500).json({ error: err.message });
  }
};

// Get coding questions by round
exports.getCodingQuestionsByRound = async (req, res) => {
  try {
    const { round } = req.params;
    const questions = await CodingQuestion.find({ round, isActive: true }).sort({ questionNumber: 1 });
    
    // Remove hidden test cases and expected outputs for participants
    const filtered = questions.map(q => {
      const obj = q.toObject();
      obj.testCases = obj.testCases.filter(tc => !tc.isHidden);
      obj.testCases = obj.testCases.map(tc => {
        const { expectedOutput, ...rest } = tc;
        return rest;
      });
      return obj;
    });
    
    res.json({ questions: filtered });
  } catch (err) {
    console.error("getCodingQuestionsByRound error:", err);
    res.status(500).json({ error: err.message });
  }
};

// Get all coding questions (admin view with hidden test cases)
exports.getAllCodingQuestions = async (req, res) => {
  try {
    const { round } = req.query;
    const query = round ? { round } : {};
    const questions = await CodingQuestion.find(query).sort({ round: 1, questionNumber: 1 });
    res.json({ questions });
  } catch (err) {
    console.error("getAllCodingQuestions error:", err);
    res.status(500).json({ error: err.message });
  }
};

// Update Coding Question
exports.updateCodingQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;
    const updates = req.body;

    const cq = await CodingQuestion.findByIdAndUpdate(questionId, updates, { new: true });

    if (!cq) return res.status(404).json({ error: "Coding question not found" });
    res.json({ ok: true, codingQuestion: cq });
  } catch (err) {
    console.error("updateCodingQuestion error:", err);
    res.status(500).json({ error: err.message });
  }
};

// Delete Coding Question
exports.deleteCodingQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;
    await CodingQuestion.findByIdAndDelete(questionId);
    res.json({ ok: true, message: "Coding question deleted" });
  } catch (err) {
    console.error("deleteCodingQuestion error:", err);
    res.status(500).json({ error: err.message });
  }
};

// Get all round scores (admin view)
exports.getRoundScores = async (req, res) => {
  try {
    const { round, teamId, page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const query = round ? { round } : {};
    if (teamId) query.teamId = teamId;

    const scores = await RoundScore.find(query)
      .populate("userId", "name email")
      .populate("teamId", "name")
      .sort({ totalScore: -1, submittedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await RoundScore.countDocuments(query);

    res.json({
      scores,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error("getRoundScores error:", err);
    res.status(500).json({ error: err.message });
  }
};