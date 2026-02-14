const express = require("express");
const router = express.Router();
const axios = require("axios");
const PDFDocument = require("pdfkit");
const History = require("../models/History"); // your model

// ---------------- AI Notes Generation ----------------
router.post("/study", async (req, res) => {
  try {
    const { topic, category } = req.body; // GET CATEGORY FROM FRONTEND

    // Call Python AI service
    const response = await axios.post("http://127.0.0.1:8000/predict", { topic });
    const notes = response.data.result;

    // Save to MongoDB with category
    const newEntry = new History({ topic, notes, category }); // ADD CATEGORY
    await newEntry.save();

    res.json({ result: notes });

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "AI Service or DB Error" });
  }
});

// ---------------- PDF Export ----------------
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
    console.log(err);
    res.status(500).json({ error: "PDF Generation Error" });
  }
});

// ---------------- Fetch History ----------------
router.get("/history", async (req, res) => {
  try {
    const allHistory = await History.find().sort({ createdAt: -1 });
    res.json(allHistory); // now includes category
    
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Could not fetch history" });
  }
});
// ---------------- AI Code Generation ----------------
router.post("/study/code", async (req, res) => {
  try {
    const { topic, language } = req.body;

    const response = await axios.post("http://127.0.0.1:8001/code", { topic, language });
    
    res.json({ code: response.data.code });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Code AI Service Error" });
  }
});



module.exports = router;
