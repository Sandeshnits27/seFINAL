const connectDB = require("../connectdb/db.connect");
const mongoose = require("mongoose");
const Submission = require("../src/models/submission.model");

async function run() {
  try {
    await connectDB();
    console.log("Connected to DB. Scanning submissions...");

    const subs = await Submission.find({}).lean();
    let changed = 0;
    for (const s of subs) {
      const uid = s.userId;
      const valid = uid && mongoose.Types.ObjectId.isValid(String(uid));
      if (!valid) {
        // Flag orphan/anonymous submission
        await Submission.findByIdAndUpdate(s._id, {
          originalUserId: uid || null,
          userId: null,
          guest: true,
          flag: "orphan",
        });
        changed++;
        if (changed % 50 === 0) console.log(`${changed} flagged so far...`);
      }
    }

    console.log(`Done. Flagged ${changed} orphan/anonymous submissions.`);
    process.exit(0);
  } catch (err) {
    console.error("Migration error:", err);
    process.exit(2);
  }
}

run();
