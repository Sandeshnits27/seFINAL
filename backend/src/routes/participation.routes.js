const express = require("express");
const router = express.Router();
const controller = require("../controllers/participation.controller");
const authMw = require("../middleware/auth.middleware");

router.get("/questions/:round", controller.getQuestions);
router.post("/submissions", controller.saveSubmission);
// round2 submissions require authentication (leader verified in controller)
router.post("/submissions/round2", authMw, controller.saveRound2Submission);
router.get("/submissions/:userId", controller.getSubmissionsByUser);
// Get Round2 submission for the authenticated user's team
router.get("/submissions/round2/myteam", authMw, controller.getRound2ForTeam);

module.exports = router;