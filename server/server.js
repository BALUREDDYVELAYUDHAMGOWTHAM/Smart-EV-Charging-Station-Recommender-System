const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");
const axios = require("axios");
require("dotenv").config();
const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: "evuser",
  host: "localhost",
  database: "ev_charging",
  password: "evpassword",
  port: 5432,
});

const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(403).json({ message: "Invalid token" });
  }
};

app.get("/", (req, res) => {
  res.send("Backend Running Successfully");
});

// ---------------- STATIONS ----------------
app.get("/stations", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM stations");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("Database Error");
  }
});

// ---------------- ROUTE ----------------
app.post("/route", async (req, res) => {
  const { start, end } = req.body;

  try {
    const response = await axios.post(
      "https://api.openrouteservice.org/v2/directions/driving-car/geojson",
      {
        coordinates: [
          [start[1], start[0]],
          [end[1], end[0]],
        ],
        radiuses: [1000, 1000],
      },
      {
        headers: {
          Authorization: "eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6IjkzOGJiMmU3MzE5YTQxZGI5YjRhNGMyODg1NzdiMzkzIiwiaCI6Im11cm11cjY0In0=",
          "Content-Type": "application/json",
        },
      }
    );

    res.json(response.data);
  } catch (error) {
    console.error(error.response?.data || error.message);
    res.status(500).json({ error: "Route failed" });
  }
});

// ---------------- GEOCODE (FIXES CORS) ----------------
app.get("/geocode", async (req, res) => {
  const { q } = req.query;

  if (!q) {
    return res.status(400).json({ error: "Query missing" });
  }

  try {
    const response = await axios.get(
      "https://nominatim.openstreetmap.org/search",
      {
        params: {
          q,
          format: "json",
          limit: 1,
        },
        headers: {
          "User-Agent": "ev-smart-app", // required by Nominatim
        },
      }
    );

    res.json(response.data);
  } catch (error) {
    console.error("Geocode error:", error.message);
    res.status(500).json({ error: "Geocoding failed" });
  }
});
// ---------------- TRIPS ----------------

// Save trip
app.post("/trips", async (req, res) => {
  const {
    source_name,
    destination_name,
    source_lat,
    source_lng,
    dest_lat,
    dest_lng,
    distance_km,
    duration_minutes,
  } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO trips 
      (source_name, destination_name, source_lat, source_lng, dest_lat, dest_lng, distance_km, duration_minutes)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      RETURNING *`,
      [
        source_name,
        destination_name,
        source_lat,
        source_lng,
        dest_lat,
        dest_lng,
        distance_km,
        duration_minutes,
      ]
    );

    res.json(result.rows[0]);
  } catch (err) {

    // 🔥 Handle duplicate constraint
    if (err.code === "23505") {
      return res.status(409).json({
        message: "Trip already exists",
      });
    }

    console.error(err);
    res.status(500).json({ message: "Trip save failed" });
  }
});

// Get trips
app.get("/trips", async (req, res) => {
  const result = await pool.query(
    "SELECT * FROM trips ORDER BY created_at DESC"
  );
  res.json(result.rows);
});

// Delete trip
app.delete("/trips/:id", async (req, res) => {
  await pool.query("DELETE FROM trips WHERE id=$1", [
    req.params.id,
  ]);
  res.json({ message: "Trip deleted" });
});

app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});

const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

app.post("/signup", async (req, res) => {
  const { first_name, last_name, email, phone, password } = req.body;

  try {
    const existing = await pool.query(
      "SELECT * FROM users WHERE email=$1",
      [email]
    );

    if (existing.rows.length > 0) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO users (first_name, last_name, email, phone, password_hash)
       VALUES ($1,$2,$3,$4,$5)
       RETURNING id, first_name, last_name, email`,
      [first_name, last_name, email, phone, hashedPassword]
    );

    res.json(result.rows[0]);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Signup failed" });
  }
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await pool.query(
      "SELECT * FROM users WHERE email=$1",
      [email]
    );

    if (user.rows.length === 0) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const validPassword = await bcrypt.compare(
      password,
      user.rows[0].password_hash
    );

    if (!validPassword) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user.rows[0].id, email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({ token });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Login failed" });
  }
});

//           PROFILE

app.get("/profile", authenticate, async (req, res) => {
  try {
    const user = await pool.query(
      "SELECT id, first_name, last_name, email, phone, created_at FROM users WHERE id=$1",
      [req.user.id]
    );

    const tripStats = await pool.query(
      `SELECT 
        COUNT(*) as total_trips,
        COALESCE(SUM(distance_km),0) as total_distance,
        COALESCE(SUM(duration_minutes),0) as total_duration
       FROM trips`
    );

    res.json({
      user: user.rows[0],
      stats: tripStats.rows[0],
    });

  } catch (err) {
    res.status(500).json({ message: "Profile fetch failed" });
  }
});