const express = require("express");
const cookieParser = require("cookie-parser");
const authRoutes = require("./routes/authRoutes");
const documentRoutes = require("./routes/documentRoutes");

const app = express();

app.use(express.json());
app.use(cookieParser());

app.get("/health", (_req, res) => {
  res.status(200).json({
    service: "onecheck-lab-authz",
    status: "ok"
  });
});

app.use("/auth", authRoutes);
app.use("/", documentRoutes);

module.exports = app;
