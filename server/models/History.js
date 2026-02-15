const mongoose = require("mongoose");

const HistorySchema = new mongoose.Schema({
  topic: String,
  notes: String,
  category: String
}, { timestamps: true });

module.exports = mongoose.model("History", HistorySchema);
