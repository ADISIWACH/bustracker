(function () {
  const config = window.BUS_CONFIG;
  const busSelect = document.getElementById("busSelect");
  const driverNameInput = document.getElementById("driverName");
  const shareBtn = document.getElementById("shareBtn");
  const shareStatus = document.getElementById("shareStatus");
  const coordText = document.getElementById("coordText");
  const speedText = document.getElementById("speedText");

  let map = null;
  let marker = null;
  let watchId = null;
  let isSharing = false;
  let lastPosition = null;

  config.buses.forEach((bus) => {
    const opt = document.createElement("option");
    opt.value = bus.id;
    opt.textContent = `${bus.label} — ${bus.route}`;
    busSelect.appendChild(opt);
  });

  function initMap() {
    const center = [config.stops.campus.lat, config.stops.campus.lng];
    map = L.map("driverMap", { zoomControl: true }).setView(center, 14);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    const icon = L.divIcon({
      className: "bus-marker-wrap",
      html: '<div class="bus-marker-icon" style="width:18px;height:18px;"></div>',
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });
    marker = L.marker(center, { icon }).addTo(map);
  }

  async function sendLocation(position) {
    const bus = config.buses.find((b) => b.id === busSelect.value);
    const payload = {
      busId: busSelect.value,
      lat: position.coords.latitude,
      lng: position.coords.longitude,
      heading: position.coords.heading,
      speed: position.coords.speed,
      driverName: driverNameInput.value.trim() || "Driver",
      route: bus ? bus.route : "Campus Route",
      sharing: true,
    };

    const res = await fetch(`${config.getApiBase()}/api/location`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) throw new Error("Failed to send location");
    lastPosition = payload;
  }

  async function stopSharing() {
    if (lastPosition) {
      await fetch(`${config.getApiBase()}/api/location`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...lastPosition, sharing: false }),
      }).catch(() => {});
    }
  }

  function onPosition(position) {
    const { latitude, longitude, speed } = position.coords;
    const latLng = [latitude, longitude];

    marker.setLatLng(latLng);
    map.panTo(latLng, { animate: true, duration: 0.5 });

    coordText.textContent = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
    speedText.textContent =
      speed != null && !Number.isNaN(speed)
        ? `${(speed * 3.6).toFixed(0)} km/h`
        : "";

    sendLocation(position).catch(() => {
      shareStatus.textContent = "Could not reach server";
      shareStatus.className = "share-status error";
    });
  }

  function onError(err) {
    let msg = "Location error";
    if (err.code === 1) msg = "Location permission denied";
    else if (err.code === 2) msg = "GPS unavailable";
    else if (err.code === 3) msg = "GPS timeout";
    shareStatus.textContent = msg;
    shareStatus.className = "share-status error";
  }

  function startSharing() {
    if (!navigator.geolocation) {
      shareStatus.textContent = "Geolocation not supported";
      shareStatus.className = "share-status error";
      return;
    }

    isSharing = true;
    shareBtn.textContent = "Stop sharing location";
    shareBtn.classList.add("sharing");
    shareStatus.textContent = "Sharing live location…";
    shareStatus.className = "share-status active";

    watchId = navigator.geolocation.watchPosition(onPosition, onError, {
      enableHighAccuracy: true,
      maximumAge: 5000,
      timeout: 15000,
    });
  }

  async function toggleSharing() {
    if (isSharing) {
      isSharing = false;
      if (watchId != null) navigator.geolocation.clearWatch(watchId);
      watchId = null;
      await stopSharing();
      shareBtn.textContent = "Start sharing location";
      shareBtn.classList.remove("sharing");
      shareStatus.textContent = "GPS off";
      shareStatus.className = "share-status idle";
      coordText.textContent = "Sharing stopped";
      speedText.textContent = "";
      return;
    }
    startSharing();
  }

  shareBtn.addEventListener("click", toggleSharing);
  initMap();
})();
