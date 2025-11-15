const express = require("express");
const router = express.Router();
const authMw = require("../middleware/auth.middleware");
const adminMw = require("../middleware/admin.middleware");
const Admin = require("../models/admin.model");
const adminController = require("../controllers/admin.controller");

// GET /api/admin/is-admin
router.get("/admin/is-admin", authMw, async (req, res) => {
  try {
    const a = await Admin.findOne({ user: req.userId });
    return res.json({ isAdmin: !!a, role: a ? a.role : null });
  } catch (err) {
    console.error("is-admin error:", err);
    return res.status(500).json({ error: "server error" });
  }
});

// GET /api/admin/stats
router.get("/admin/stats", authMw, adminMw, adminController.getStats);

// GET /api/admin/round-dates
router.get("/admin/round-dates", authMw, adminMw, adminController.getRoundDates);

// PUT /api/admin/round-dates
router.put("/admin/round-dates", authMw, adminMw, adminController.setRoundDates);

// GET /api/admin/round2-submissions
router.get("/admin/round2-submissions", authMw, adminMw, adminController.getRound2Submissions);

// GET /api/admin/users
router.get("/admin/users", authMw, adminMw, adminController.getAllUsers);

// GET /api/admin/teams
router.get("/admin/teams", authMw, adminMw, adminController.getAllTeams);

// GET /api/admin/invites
router.get("/admin/invites", authMw, adminMw, adminController.getPendingInvites);

// DELETE /api/admin/user
router.delete("/admin/user", authMw, adminMw, adminController.deleteUser);

// DELETE /api/admin/team
router.delete("/admin/team", authMw, adminMw, adminController.deleteTeam);

// PUT /api/admin/role
router.put("/admin/role", authMw, adminMw, adminController.updateUserRole);

// ===== MCQ Routes =====
// POST /api/admin/mcq
router.post("/admin/mcq", authMw, adminMw, adminController.createMCQ);

// GET /api/admin/mcqs
router.get("/admin/mcqs", authMw, adminMw, adminController.getAllMCQs);

// GET /api/admin/mcqs/:round (for public use, without correct answers)
router.get("/admin/mcqs/:round", adminController.getMCQsByRound);

// PUT /api/admin/mcq/:mcqId
router.put("/admin/mcq/:mcqId", authMw, adminMw, adminController.updateMCQ);

// DELETE /api/admin/mcq/:mcqId
router.delete("/admin/mcq/:mcqId", authMw, adminMw, adminController.deleteMCQ);

// ===== Coding Question Routes =====
// POST /api/admin/coding-question
router.post("/admin/coding-question", authMw, adminMw, adminController.createCodingQuestion);

// GET /api/admin/coding-questions
router.get("/admin/coding-questions", authMw, adminMw, adminController.getAllCodingQuestions);

// GET /api/admin/coding-questions/:round (for public use, without hidden test cases)
router.get("/admin/coding-questions/:round", adminController.getCodingQuestionsByRound);

// PUT /api/admin/coding-question/:questionId
router.put("/admin/coding-question/:questionId", authMw, adminMw, adminController.updateCodingQuestion);

// DELETE /api/admin/coding-question/:questionId
router.delete("/admin/coding-question/:questionId", authMw, adminMw, adminController.deleteCodingQuestion);

// ===== Round Score Routes =====
// GET /api/admin/round-scores
router.get("/admin/round-scores", authMw, adminMw, adminController.getRoundScores);

module.exports = router;