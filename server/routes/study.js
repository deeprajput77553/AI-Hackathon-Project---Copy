const express = require("express");
const router = express.Router();
const axios = require("axios");

router.post("/study", async (req, res) => {
  try {
    const { topic } = req.body;

    const response = await axios.post(
      "http://127.0.0.1:8000/predict",
      { topic: topic }
    );

    res.json({
      result: response.data.result
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "AI Service Error" });
  }
});

module.exports = router;
