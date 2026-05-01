import { create } from 'zustand';

const useSkyStore = create((set, get) => ({
  // Observer location
  observer: {
    latitude: 40.7128,
    longitude: -74.006,
    name: 'New York, NY',
  },
  setObserver: (obs) => set({ observer: obs }),

  // Simulation time
  simulationTime: new Date(),
  timeSpeed: 1, // 1 = real-time, 0 = paused, >1 = fast-forward, <0 = reverse
  isLive: true,
  setSimulationTime: (time) => set({ simulationTime: time, isLive: false }),
  setTimeSpeed: (speed) => set({ timeSpeed: speed }),
  resetToNow: () => set({ simulationTime: new Date(), timeSpeed: 1, isLive: true }),
  advanceTime: (deltaMs) => {
    const state = get();
    if (state.timeSpeed === 0) return;
    const newTime = new Date(state.simulationTime.getTime() + deltaMs * state.timeSpeed);
    const isLive = state.timeSpeed === 1 && Math.abs(newTime.getTime() - Date.now()) < 10000;
    set({ simulationTime: newTime, isLive });
  },

  // Selected object
  selectedObject: null,
  selectObject: (obj) => set({ selectedObject: obj }),
  clearSelection: () => set({ selectedObject: null }),

  // Layer visibility
  layers: {
    stars: true,
    constellations: true,
    constellationBoundaries: false,
    planets: true,
    satellites: false,
    milkyWay: true,
    grid: false,
    labels: true,
  },
  toggleLayer: (layer) =>
    set((state) => ({
      layers: { ...state.layers, [layer]: !state.layers[layer] },
    })),
  setLayer: (layer, value) =>
    set((state) => ({
      layers: { ...state.layers, [layer]: value },
    })),

  // Search
  searchQuery: '',
  searchResults: [],
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSearchResults: (results) => set({ searchResults: results }),

  // Camera target for animation
  cameraTarget: null,
  setCameraTarget: (target) => set({ cameraTarget: target }),

  // Time travel mode
  isTimeTraveling: false,
  setTimeTraveling: (val) => set({ isTimeTraveling: val }),

  // Location permission
  locationGranted: false,
  setLocationGranted: (val) => set({ locationGranted: val }),

  // Satellite data
  satellitePositions: [],
  setSatellitePositions: (positions) => set({ satellitePositions: positions }),

  // Loaded data flags
  starsLoaded: false,
  constellationsLoaded: false,
  setStarsLoaded: (val) => set({ starsLoaded: val }),
  setConstellationsLoaded: (val) => set({ constellationsLoaded: val }),
}));

export default useSkyStore;
