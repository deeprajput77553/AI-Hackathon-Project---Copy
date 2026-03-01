const express = require("express");
const fetch = require("node-fetch");
const router = express.Router();
const PDFDocument = require("pdfkit");
const History = require("../models/History");

// ---------------- Generate Study Notes ----------------
router.post("/study", async (req, res) => {
  try {
    const { topic, category } = req.body;

    const response = await fetch("http://127.0.0.1:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama3",
       prompt: `
Write concise beginner-friendly study notes on: ${topic}.
Only include key points.
Do NOT include long explanations, stories, or extra commentary.
Use bullet points if necessary.
        `,
        stream: false
      })
    });

    const data = await response.json();
    const notes = data.response;

    const newEntry = new History({ topic, notes, category });
    await newEntry.save();

    res.json({ result: notes });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "AI Notes Error" });
  }
});

// ---------------- PDF Generation ----------------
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
    res.json(allHistory); // Send array of { _id, topic, notes, category, createdAt }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "History Error" });
  }
});

// ---------------- Delete History Item ----------------
router.delete("/history/:id", async (req, res) => {
  try {
    const deleted = await History.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Item not found" });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Delete History Error" });
  }
});

// ---------------- AI Code Generation ----------------
router.post("/study/code", async (req, res) => {
  try {
    const { topic, language } = req.body;

    const response = await fetch("http://127.0.0.1:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama3",
        prompt: `
Write ONLY the ${language} code for the following task: ${topic}.
Do NOT include any explanations, text, greetings, comments outside the code, or alternative solutions.
Only output the code as it should be written.
You may include inline comments INSIDE the code if necessary.
Wrap the code in a single set of triple backticks.
        `,
        stream: false
      })
    });

    const data = await response.json();
    res.json({ code: data.response });

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Code Generation Error" });
  }
});
module.exports = router;