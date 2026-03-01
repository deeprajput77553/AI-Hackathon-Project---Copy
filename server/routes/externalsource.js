const express = require("express");
const fetch = require("node-fetch");
const router = express.Router();

// Unified fetch: Wikipedia + W3Schools + GeeksforGeeks
router.get("/sources/:topic", async (req, res) => {
  const topic = req.params.topic;

  try {
    const wikiRes = await fetch(`http://localhost:5000/api/sources/wikipedia/${encodeURIComponent(topic)}`);
    const w3Res = await fetch(`http://localhost:5000/api/sources/w3schools/${encodeURIComponent(topic)}`);
    const gfgRes = await fetch(`http://localhost:5000/api/sources/geeksforgeeks/${encodeURIComponent(topic)}`);

    const [wikipedia, w3schools, geeksforgeeks] = await Promise.all([
      wikiRes.json(),
      w3Res.json(),
      gfgRes.json(),
    ]);

    res.json({ wikipedia, w3schools, geeksforgeeks });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;