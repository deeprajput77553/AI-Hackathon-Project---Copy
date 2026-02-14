const mongoose = require("mongoose");

const HistorySchema = new mongoose.Schema({
  topic: { type: String, required: true },
  notes: { type: String, required: true },
  category: { type: String, default: "General" }, // NEW
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("History", HistorySchema);
