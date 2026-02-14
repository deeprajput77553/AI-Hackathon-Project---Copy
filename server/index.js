const express = require("express");
const cors = require("cors");
require("dotenv").config();

require("./db");


const studyRoute = require("./routes/study");

const app = express();

app.use(cors({
  origin: "http://localhost:3000"}));

app.use(express.json());

app.use("/api", studyRoute);

app.listen(5000, () => {
  console.log("Server Running on 5000");
});
