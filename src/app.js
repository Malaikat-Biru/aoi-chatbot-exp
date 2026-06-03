import "dotenv/config";
import express from "express";
import cors from "cors";
import multer from "multer";
import mainRouter from "./routes/main.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api", mainRouter);

// check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "Server is running!" });
});

export default app;
