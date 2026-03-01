const express = require("express");
const router = express.Router();
const fetch = require("node-fetch"); // Ensure node-fetch v2
const cheerio = require("cheerio");

// ---------------- Fetch Wikipedia ----------------
router.get("/sources/wikipedia/:topic", async (req, res) => {
  const topic = req.params.topic;

  try {
    const wikiUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic)}`;
    const response = await fetch(wikiUrl);
    if (!response.ok) {
      return res.status(404).json({ error: `Page "${topic}" not found on Wikipedia.` });
    }

    const data = await response.json();
    res.json({
      wikipedia: {
        title: data.title,
        description: data.description,
        extract: data.extract,
        url: data.content_urls?.desktop?.page || wikiUrl,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ wikipedia: { error: err.message } });
  }
});

// ---------------- Fetch W3Schools ----------------
router.get("/sources/w3schools/:topic", async (req, res) => {
  const topic = req.params.topic;

  try {
    const url = `https://www.w3schools.com/${topic.toLowerCase()}/default.asp`;
    const response = await fetch(url);
    const html = await response.text();

    const $ = cheerio.load(html);
    const content = $("body").text().trim().substring(0, 1000); // First 1000 chars for brevity

    res.json({
      w3schools: {
        url,
        content,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ w3schools: { error: err.message } });
  }
});

// ---------------- Fetch GeeksforGeeks ----------------
router.get("/sources/geeksforgeeks/:topic", async (req, res) => {
  const topic = req.params.topic;
  try {
    const url = `https://www.geeksforgeeks.org/${topic.toLowerCase().replace(/ /g, "-")}/`;
    const response = await fetch(url);
    const html = await response.text();

    const $ = cheerio.load(html);
    const content = $("body").text().trim().substring(0, 1000);

    res.json({
      geeksforgeeks: {
        url,
        content,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ geeksforgeeks: { error: err.message } });
  }
});

module.exports = router;