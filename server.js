const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

/** @type {Record<string, { lat: number, lng: number, heading: number | null, speed: number | null, driverName: string, route: string, updatedAt: number, sharing: boolean }>} */
const busLocations = {};

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

app.post("/api/location", (req, res) => {
  const { busId, lat, lng, heading, speed, driverName, route, sharing } = req.body;

  if (!busId || typeof lat !== "number" || typeof lng !== "number") {
    return res.status(400).json({ error: "busId, lat, and lng are required" });
  }

  busLocations[busId] = {
    lat,
    lng,
    heading: heading ?? null,
    speed: speed ?? null,
    driverName: driverName || "Driver",
    route: route || "Campus Route",
    updatedAt: Date.now(),
    sharing: sharing !== false,
  };

  res.json({ ok: true });
});

app.get("/api/location/:busId", (req, res) => {
  const location = busLocations[req.params.busId];
  if (!location) {
    return res.status(404).json({ error: "No location for this bus yet" });
  }
  res.json(location);
});

app.get("/api/locations", (_req, res) => {
  res.json(busLocations);
});

app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`SST Bus Tracker running at http://localhost:${PORT}`);
  console.log(`  Home:          http://localhost:${PORT}/`);
  console.log(`  Student login: http://localhost:${PORT}/login.html`);
  console.log(`  Tracker:       http://localhost:${PORT}/mainpage.html`);
  console.log(`  Driver:        http://localhost:${PORT}/driver.html`);
});
