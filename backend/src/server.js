const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const path = require("path");
const cookieParser = require("cookie-parser");

const connectDB = require("../connectdb/db.connect");
const authRoutes = require("./routes/auth.routes");
const teamRoutes = require("./routes/team.routes");
const inviteRoutes = require("./routes/invite.routes");
const adminRoutes = require("./routes/admin.routes");
const participationRoutes = require("./routes/participation.routes");

const app = express();

// CORS: allow specific origin with credentials
const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:5173",
  "http://127.0.0.1:3000",
  "http://127.0.0.1:5173",
];

app.use(cors({
  origin: process.env.FRONTEND_ORIGIN || 'http://localhost:3000',
  credentials: true,
}));

app.use(cookieParser());
app.use(bodyParser.json());

// API Routes
app.use("/api", authRoutes);
app.use("/api", teamRoutes);
app.use("/api", inviteRoutes);
app.use("/api", adminRoutes);
app.use("/api", participationRoutes);

// Health check
app.get("/health", (req, res) => {
  res.json({ ok: true });
});

// Serve static files (optional)
app.use(express.static(path.join(__dirname, "../../dist")));
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../../dist", "index.html"));
});

// serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, "..", "uploads")));

const PORT = process.env.PORT || 5000;
connectDB(process.env.MONGO_URI).then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}).catch(err => {
  console.error("Failed to connect DB:", err);
  process.exit(1);
});