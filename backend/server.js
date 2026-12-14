const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");

const connectDB = require("./config/db");
const { isDBConnected } = connectDB;

const settingsRoutes = require("./routes/settingsRoutes");
const sportsRoutes = require("./routes/sportsRoutes");
const activityRoutes = require("./routes/activityRoutes");

dotenv.config();

const app = express();

// =======================
// DATABASE CONNECTION
// =======================

connectDB();

// =======================
// MIDDLEWARE
// =======================

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:5174",
      "https://nex-play-mu.vercel.app",
    ],
    credentials: true,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// =======================
// HEALTH CHECK
// =======================

app.get("/api/health", (req, res) => {
  res.status(isDBConnected() ? 200 : 503).json({
    status: isDBConnected() ? "ok" : "database_unavailable",
  });
});

// If MongoDB is down, answer straight away with a clear message
// instead of hanging (the frontend shows it to the user).
const ROUTES_WITHOUT_DB = ["/health", "/sports"];

app.use("/api", (req, res, next) => {
  if (
    isDBConnected() ||
    ROUTES_WITHOUT_DB.some((route) => req.path.startsWith(route))
  ) {
    return next();
  }

  return res.status(503).json({
    message:
      "The server can't reach the database right now. Please try again in a minute.",
  });
});

// =======================
// STATIC FILES
// =======================

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// =======================
// ROUTES
// =======================

const authRoutes = require("./routes/authRoutes");
const companyRoutes = require("./routes/companyRoutes");
const advertisementRoutes = require("./routes/advertisementRoutes");
const campaignRoutes = require("./routes/campaignRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const upcomingRoutes = require("./routes/upcomingRoutes");
const adminRoutes = require("./routes/adminRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const featuredContentRoutes = require("./routes/featuredContentRoutes");
const streamingPlatformRoutes = require("./routes/streamingPlatformRoutes");
const streamingAvailabilityRoutes = require("./routes/streamingAvailabilityRoutes");
const commentRoutes = require("./routes/commentRoutes");

// =======================
// SPRINT 4 - USER ROUTES
// =======================

const userRoutes = require("./routes/userRoutes");

// =======================
// SPRINT 4 - WATCHLIST
// =======================

const watchlistRoutes = require("./routes/watchlistRoutes");

// =======================
// API ROUTES
// =======================

app.use("/api/auth", authRoutes);

app.use("/api/company", companyRoutes);

app.use("/api/advertisements", advertisementRoutes);

app.use("/api/campaigns", campaignRoutes);

app.use("/api/dashboard", dashboardRoutes);

app.use("/api/analytics", analyticsRoutes);

app.use("/api/upcoming", upcomingRoutes);

app.use("/api/settings", settingsRoutes);

app.use("/api/sports", sportsRoutes);

app.use("/api/admin", adminRoutes);

app.use("/api/reviews", reviewRoutes);
app.use("/api/featured-content", featuredContentRoutes);
app.use("/api/streaming-platforms", streamingPlatformRoutes);
app.use("/api/streaming-availability", streamingAvailabilityRoutes);
app.use("/api/comments", commentRoutes);

// =======================
// SPRINT 4
// User Activity History
// =======================

app.use("/api/activity", activityRoutes);

// =======================
// SPRINT 4
// User Profile
// Favourite Genres
// Favourite Sports
// =======================

app.use("/api/users", userRoutes);

// =======================
// SPRINT 4
// Watchlist
// =======================

app.use("/api/watchlist", watchlistRoutes);

// =======================
// ROOT ROUTE
// =======================

app.get("/", (req, res) => {
  res.send("NexPlay Backend Running");
});

// =======================
// SERVER
// =======================

const PORT = process.env.PORT || 8000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});