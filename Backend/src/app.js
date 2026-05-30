const express = require("express");
require("dotenv").config();
const cors = require("cors");
const cookieparser = require("cookie-parser");
const authRoutes = require("./routes/auth.routes");
const musicRoutes = require("./routes/music.routes");
const app = express();
app.use(express.json());

const allowedOrigins = process.env.CLIENT_ORIGINS?.split(",") || [];

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
};

app.use(cors(corsOptions));

app.use(cookieparser());

app.use("/api/auth/", authRoutes);
app.use("/api/music/", musicRoutes);

module.exports = app;
