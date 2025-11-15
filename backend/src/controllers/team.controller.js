const User = require("../models/user.model");
const Team = require("../models/team.model");

exports.inviteMember = async (req, res) => {
  try {
    const userId = req.userId;
    const { teamId, email, name } = req.body;

    if (!teamId || !email || !name) {
      return res.status(400).json({ error: "Missing fields" });
    }

    // Check if team exists and user is member
    const team = await Team.findById(teamId);
    if (!team) return res.status(404).json({ error: "Team not found" });

    const user = await User.findById(userId);
    const isMember = team.members.some(m => m.user?.toString() === userId);
    if (!isMember && user.email !== email) {
      return res.status(403).json({ error: "Not authorized" });
    }

    // Check max members (5)
    if (team.members.length >= 5) {
      return res.status(400).json({ error: "Team is at max capacity (5 members)" });
    }

    // Check if already exists
    const alreadyInTeam = team.members.some(m => m.email === email);
    if (alreadyInTeam) {
      return res.status(400).json({ error: "User already in team" });
    }

    // Add member
    team.members.push({ name, email });
    await team.save();

    res.json({ ok: true, team });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.removeMember = async (req, res) => {
  try {
    const userId = req.userId;
    const { teamId, memberEmail } = req.body;

    if (!teamId || !memberEmail) {
      return res.status(400).json({ error: "Missing fields" });
    }

    const team = await Team.findById(teamId);
    if (!team) return res.status(404).json({ error: "Team not found" });

    // Only team leader can remove members
    if (String(team.leader) !== String(userId)) {
      return res.status(403).json({ error: "Not authorized to remove members" });
    }

    team.members = team.members.filter(m => m.email !== memberEmail);
    await team.save();

    res.json({ ok: true, team });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// Member leaves team
exports.leaveTeam = async (req, res) => {
  try {
    const userId = req.userId;
    const { teamId } = req.body;

    if (!teamId) {
      return res.status(400).json({ error: "Missing teamId" });
    }

    const team = await Team.findById(teamId);
    if (!team) return res.status(404).json({ error: "Team not found" });

    // Cannot leave if you are the leader
    if (String(team.leader) === String(userId)) {
      return res.status(403).json({ error: "Team leader cannot leave. Transfer leadership or disband the team." });
    }

    // Find and remove the user from members
    const user = await User.findById(userId);
    const memberEmail = user?.email;

    team.members = team.members.filter(m => m.email !== memberEmail);
    await team.save();

    // Remove team reference from user
    user.team = null;
    await user.save();

    res.json({ ok: true, message: "Left team successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.getTeam = async (req, res) => {
  try {
    const teamId = req.params.id;
    const team = await Team.findById(teamId).populate("members.user");
    res.json({ team });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};