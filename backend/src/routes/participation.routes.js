const express = require("express");
const router = express.Router();
const controller = require("../controllers/participation.controller");
const authMw = require("../middleware/auth.middleware");

router.get("/questions/:round", authMw, controller.getQuestions);
router.post("/submissions", authMw, controller.saveSubmission);
// round2 submissions require authentication (leader verified in controller)
router.post("/submissions/round2", authMw, controller.saveRound2Submission);
router.get("/submissions/:userId", controller.getSubmissionsByUser);
// Get Round2 submission for the authenticated user's team
router.get("/submissions/round2/myteam", authMw, controller.getRound2ForTeam);

// ===== Round 1 Assessment Routes =====
// Start a round (create RoundScore record)
router.post("/assessment/start", authMw, controller.startRound);

// Submit MCQ answers
router.post("/assessment/mcq-answers", authMw, controller.submitMCQAnswers);

// Submit coding solution
router.post("/assessment/coding-answer", authMw, controller.submitCodingAnswer);

// Submit/complete round
router.post("/assessment/submit", authMw, controller.submitRound);

// Get user's round score
router.get("/assessment/score/:round", authMw, controller.getUserRoundScore);

// Get team's round scores (leader can view all team members' scores)
router.get("/assessment/team-scores/:round", authMw, controller.getTeamRoundScores);

module.exports = router;