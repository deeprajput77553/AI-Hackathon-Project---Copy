// index.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./db");

// Import your routes
const studyRoute = require("./routes/study");
const externalRoute = require("./routes/externalsource");
const sourceRoute = require("./routes/source");

const app = express();

// Middleware
app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());

// Connect to MongoDB
connectDB();

// Routes
app.use("/api", studyRoute);
app.use("/api", externalRoute);
app.use("/api", sourceRoute);

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server Running on ${PORT}`));