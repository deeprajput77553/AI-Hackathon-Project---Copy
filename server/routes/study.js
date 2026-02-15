const express = require("express");
const router = express.Router();
const axios = require("axios");
const PDFDocument = require("pdfkit");
const History = require("../models/History");

// ---------------- Generate Study Notes ----------------
router.post("/study", async (req, res) => {
  try {
    const { topic, category } = req.body;

    const response = await axios.post("http://127.0.0.1:8000/predict", { topic });
    const notes = response.data.result;

    const newEntry = new History({ topic, notes, category });
    await newEntry.save();

    res.json({ result: notes });

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "AI Notes Error" });
  }
});

// ---------------- PDF ----------------
router.post("/study/pdf", async (req, res) => {
  try {
    const { topic, notes } = req.body;

    const doc = new PDFDocument();
    const filename = `${topic.replace(/ /g, "_")}.pdf`;

    res.setHeader("Content-disposition", `attachment; filename=${filename}`);
    res.setHeader("Content-type", "application/pdf");

    doc.pipe(res);
    doc.fontSize(20).text(`Topic: ${topic}`, { underline: true });
    doc.moveDown();
    doc.fontSize(14).text(notes);
    doc.end();

  } catch (err) {
    res.status(500).json({ error: "PDF Error" });
  }
});

// ---------------- History ----------------
router.get("/history", async (req, res) => {
  try {
    const allHistory = await History.find().sort({ createdAt: -1 });
    res.json(allHistory);
  } catch (err) {
    res.status(500).json({ error: "History Error" });
  }
});

// ---------------- AI Code Generation ----------------
router.post("/study/code", async (req, res) => {
  try {
    const { topic, language } = req.body;

    // Call Python AI service for code
    const response = await axios.post("http://127.0.0.1:8000/code", { topic, language });
    const code = response.data.result;

    res.json({ code });

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Code Generation Error" });
  }
});
module.exports = router;
