/** Shared bus routes and map settings */
const BUS_CONFIG = {
  defaultBusId: "bus-1",

  buses: [
    { id: "bus-1", label: "Bus 1", route: "Campus → Uniworld 1" },
    { id: "bus-2", label: "Bus 2", route: "Campus → Uniworld 2" },
    { id: "bus-3", label: "Bus 3", route: "Campus → Uniworld 3" },
  ],

  /** Route endpoints (Scaler SST area, Bangalore) */
  stops: {
    campus: { name: "SST Campus", lat: 12.9082, lng: 77.6512 },
    uniworld1: { name: "Uniworld 1", lat: 12.935, lng: 77.678 },
    uniworld2: { name: "Uniworld 2", lat: 12.928, lng: 77.672 },
    uniworld3: { name: "Uniworld 3", lat: 12.922, lng: 77.665 },
  },

  /** How often the student map polls for updates (ms) */
  pollIntervalMs: 3000,

  /** Location considered stale after this many ms */
  staleAfterMs: 120000,

  getApiBase() {
    if (window.API_BASE) return window.API_BASE;
    return window.location.origin;
  },
};

window.BUS_CONFIG = BUS_CONFIG;
