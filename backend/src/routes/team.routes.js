const express = require("express");
const router = express.Router();
const authMw = require("../middleware/auth.middleware");
const teamController = require("../controllers/team.controller");

router.post("/team/invite", authMw, teamController.inviteMember);
router.post("/team/remove-member", authMw, teamController.removeMember);
router.post("/team/leave", authMw, teamController.leaveTeam);
router.get("/team/:id", authMw, teamController.getTeam);

module.exports = router;