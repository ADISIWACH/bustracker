(function () {
  if (!window.SSTAuth || !SSTAuth.requireLogin()) return;

  const savedName = SSTAuth.getLoggedInStudent();
  if (savedName) {
    const heading = document.querySelector(".greeting h1");
    if (heading) heading.textContent = savedName.toUpperCase();
  }

  const hour = new Date().getHours();
  const greetingEl = document.getElementById("greetingTime");
  if (greetingEl) {
    let greeting = "Good evening";
    if (hour < 12) greeting = "Good morning";
    else if (hour < 17) greeting = "Good afternoon";
    greetingEl.textContent = greeting;
  }

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => SSTAuth.logout());
  }

  const config = window.BUS_CONFIG;
  const busId = config.defaultBusId;

  const updStat = document.querySelector(".upd-stat");
  const statusPill = document.querySelector(".status-pill");
  const routeFill = document.querySelector(".route-fill");

  let map = null;
  let busMarker = null;
  let routeLine = null;
  let pollTimer = null;

  function createBusIcon() {
    return L.divIcon({
      className: "live-bus-marker",
      html: `<div class="live-bus-pin">
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="#fff" viewBox="0 0 16 16">
          <path d="M5 11a1 1 0 1 1-2 0 1 1 0 0 1 2 0m8 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0m-6-1a1 1 0 1 0 0 2h2a1 1 0 1 0 0-2zm1-6c-1.876 0-3.426.109-4.552.226A.5.5 0 0 0 3 4.723v3.554a.5.5 0 0 0 .448.497C4.574 8.891 6.124 9 8 9s3.426-.109 4.552-.226A.5.5 0 0 0 13 8.277V4.723a.5.5 0 0 0-.448-.497A44 44 0 0 0 8 4m0-1c-1.837 0-3.353.107-4.448.22a.5.5 0 1 1-.104-.994A44 44 0 0 1 8 2c1.876 0 3.426.109 4.552.226a.5.5 0 1 1-.104.994A43 43 0 0 0 8 3"/>
          <path d="M15 8a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1V2.64c0-1.188-.845-2.232-2.064-2.372A44 44 0 0 0 8 0C5.9 0 4.208.136 3.064.268 1.845.408 1 1.452 1 2.64V4a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1v3.5c0 .818.393 1.544 1 2v2a.5.5 0 0 0 .5.5h2a.5.5 0 0 0 .5-.5V14h6v1.5a.5.5 0 0 0 .5.5h2a.5.5 0 0 0 .5-.5v-2c.607-.456 1-1.182 1-2zM8 1c2.056 0 3.71.134 4.822.261.676.078 1.178.66 1.178 1.379v8.86a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 11.5V2.64c0-.72.502-1.301 1.178-1.379A43 43 0 0 1 8 1"/>
        </svg>
      </div>`,
      iconSize: [36, 36],
      iconAnchor: [18, 18],
    });
  }

  function initMap() {
    const campus = config.stops.campus;
    const dest = config.stops.uniworld1;

    map = L.map("liveMap", {
      zoomControl: true,
      scrollWheelZoom: true,
    }).setView([campus.lat, campus.lng], 13);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);

    L.marker([campus.lat, campus.lng])
      .addTo(map)
      .bindPopup(`<strong>${campus.name}</strong>`);

    L.marker([dest.lat, dest.lng])
      .addTo(map)
      .bindPopup(`<strong>${dest.name}</strong>`);

    routeLine = L.polyline(
      [
        [campus.lat, campus.lng],
        [dest.lat, dest.lng],
      ],
      { color: "#F0A73C", weight: 4, opacity: 0.7, dashArray: "8 8" }
    ).addTo(map);

    map.fitBounds(routeLine.getBounds(), { padding: [30, 30] });

    busMarker = L.marker([campus.lat, campus.lng], { icon: createBusIcon() })
      .addTo(map)
      .bindPopup("Waiting for driver location…");
  }

  function formatTimeAgo(ms) {
    const sec = Math.floor(ms / 1000);
    if (sec < 10) return "just now";
    if (sec < 60) return `${sec}s ago`;
    const min = Math.floor(sec / 60);
    return `${min}m ago`;
  }

  function updateRouteProgress(lat, lng) {
    const campus = config.stops.campus;
    const dest = config.stops.uniworld1;
    const total = haversine(campus.lat, campus.lng, dest.lat, dest.lng);
    const fromCampus = haversine(campus.lat, campus.lng, lat, lng);
    const pct = Math.min(100, Math.max(0, Math.round((fromCampus / total) * 100)));
    if (routeFill) routeFill.style.width = `${pct}%`;
  }

  function haversine(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function setStatus(mode, text) {
    if (!statusPill) return;
    statusPill.innerHTML =
      mode === "live"
        ? `<span class="status-dot"></span> ${text}`
        : `<span class="status-dot offline"></span> ${text}`;
    statusPill.style.color = mode === "live" ? "var(--green)" : "var(--slate)";
    statusPill.style.background =
      mode === "live" ? "rgba(63, 166, 110, 0.12)" : "rgba(107, 114, 128, 0.12)";
  }

  async function pollLocation() {
    try {
      const res = await fetch(`${config.getApiBase()}/api/location/${busId}`);
      if (!res.ok) throw new Error("not found");
      const data = await res.json();
      const age = Date.now() - data.updatedAt;
      const isLive = data.sharing && age < config.staleAfterMs;

      busMarker.setLatLng([data.lat, data.lng]);
      busMarker.setPopupContent(
        `<strong>Bus 1</strong><br>${data.driverName}<br><small>${data.route}</small>`
      );

      updateRouteProgress(data.lat, data.lng);

      if (isLive) {
        setStatus("live", "En route");
        updStat.textContent = `Last updated ${formatTimeAgo(age)}`;
      } else {
        setStatus("offline", "Not sharing");
        updStat.textContent = "Driver is not sharing location";
      }
    } catch {
      setStatus("offline", "Waiting for driver");
      updStat.textContent = "No live location yet — ask driver to open driver page";
    }
  }

  initMap();
  pollLocation();
  pollTimer = setInterval(pollLocation, config.pollIntervalMs);

  window.addEventListener("beforeunload", () => clearInterval(pollTimer));
})();
