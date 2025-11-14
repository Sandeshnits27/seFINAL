const mongoose = require("mongoose");

const ConfigSchema = new mongoose.Schema({
  round1Date: { type: Date, default: null },
  round2Date: { type: Date, default: null },
}, { timestamps: true });

module.exports = mongoose.model("Config", ConfigSchema);
