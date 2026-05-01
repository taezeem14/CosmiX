/**
 * Star catalog loader for CosmiX AI
 */

export const STAR_NAMES = {
  677: 'Alpheratz', 7588: 'Polaris', 11767: 'Aldebaran', 24436: 'Rigel',
  27989: 'Betelgeuse', 30438: 'Canopus', 32349: 'Sirius', 37279: 'Procyon',
  37826: 'Pollux', 45238: 'Regulus', 54061: 'Dubhe', 62956: 'Spica',
  69673: 'Arcturus', 71683: 'Alpha Centauri A', 80763: 'Antares',
  91262: 'Vega', 97649: 'Altair', 102098: 'Deneb', 109268: 'Fomalhaut',
  14135: 'Capella', 36850: 'Castor', 57632: 'Denebola', 113368: 'Markab',
  113963: 'Scheat', 65474: 'Kochab', 33579: 'Adhara', 34444: 'Wezen',
  86032: 'Kaus Australis', 85927: 'Sargas', 100751: 'Peacock',
  107315: 'Alnair', 95947: 'Albireo', 72607: 'Unukalhai',
  84012: 'Rasalhague', 9884: 'Mirfak', 4427: 'Mirach', 746: 'Caph',
  3179: 'Schedar', 5447: 'Achernar', 8102: 'Hamal', 15863: 'Elnath',
};

export const BAYER_DESIGNATIONS = {
  677: 'α And', 7588: 'α UMi', 11767: 'α Tau', 24436: 'β Ori',
  27989: 'α Ori', 30438: 'α Car', 32349: 'α CMa', 37279: 'α CMi',
  37826: 'β Gem', 45238: 'α Leo', 54061: 'α UMa', 62956: 'α Vir',
  69673: 'α Boo', 80763: 'α Sco', 91262: 'α Lyr', 97649: 'α Aql',
  102098: 'α Cyg', 109268: 'α PsA', 14135: 'α Aur',
};

export function estimateSpectralType(bv) {
  if (bv < -0.3) return 'O';
  if (bv < -0.02) return 'B';
  if (bv < 0.3) return 'A';
  if (bv < 0.58) return 'F';
  if (bv < 0.81) return 'G';
  if (bv < 1.4) return 'K';
  return 'M';
}

export function parseStarBinary(buffer) {
  const floats = new Float32Array(buffer);
  const FIELDS = 6;
  const starCount = floats.length / FIELDS;
  const stars = [];
  const magnitudes = new Float32Array(starCount);
  const colorIndices = new Float32Array(starCount);

  for (let i = 0; i < starCount; i++) {
    const o = i * FIELDS;
    const hipId = Math.round(floats[o]);
    const ra = floats[o + 1];
    const dec = floats[o + 2];
    const mag = floats[o + 3];
    const bv = floats[o + 4];
    const parallax = floats[o + 5];
    magnitudes[i] = mag;
    colorIndices[i] = bv;
    stars.push({ hipId, ra, dec, magnitude: mag, colorIndex: bv, parallax, name: STAR_NAMES[hipId] || null, bayer: BAYER_DESIGNATIONS[hipId] || null });
  }
  return { stars, magnitudes, colorIndices, starCount };
}

export function createStarIndex(stars) {
  return stars.filter(s => s.name || s.magnitude < 5).map(s => ({
    type: 'star', id: `HIP${s.hipId}`, name: s.name || `HIP ${s.hipId}`,
    bayer: s.bayer, magnitude: s.magnitude, ra: s.ra, dec: s.dec, hipId: s.hipId,
    searchText: [s.name, s.bayer, `HIP ${s.hipId}`].filter(Boolean).join(' '),
  }));
}

function mulberry32(seed) {
  return function() {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

export function generateFallbackStars() {
  const bright = [
    [32349,101.287,-16.716,-1.46,0.01,379.21],[30438,95.988,-52.696,-0.74,0.15,10.55],
    [69673,213.915,19.182,-0.05,1.23,88.85],[71683,219.902,-60.834,-0.01,0.71,742.12],
    [91262,279.235,38.784,0.03,0.00,130.23],[24436,78.634,-8.202,0.13,-0.03,3.78],
    [37279,114.826,5.225,0.34,0.42,285.93],[27989,88.793,7.407,0.42,1.85,4.51],
    [7588,37.954,89.264,1.98,0.60,7.56],[11767,68.980,16.509,0.85,1.54,48.94],
    [80763,247.352,-26.432,0.96,1.83,5.40],[62956,201.298,-11.161,0.97,-0.23,12.44],
    [37826,116.329,28.026,1.14,1.00,96.54],[109268,344.413,-29.622,1.16,0.09,130.08],
    [102098,310.358,45.280,1.25,0.09,1.01],[97649,297.696,8.868,0.77,0.22,194.95],
    [45238,152.093,11.967,1.35,-0.11,42.09],[54061,165.932,61.751,1.79,1.07,26.38],
    [14135,79.172,45.998,0.08,0.80,77.29],[57632,177.265,14.572,2.14,0.09,90.16],
    [36850,113.650,31.888,1.58,0.03,63.27],[677,2.097,29.091,2.06,-0.11,33.60],
    [113368,346.190,15.205,2.49,1.67,24.46],[113963,345.944,28.083,2.42,1.66,16.37],
    [5447,24.429,-57.237,0.46,-0.16,22.68],[8102,31.793,23.462,2.00,1.15,43.56],
    [9884,51.081,49.861,1.79,-0.05,5.51],[15863,81.573,28.608,1.65,-0.13,24.89],
    [33579,104.656,-28.972,1.50,-0.21,7.57],[34444,107.098,-26.393,1.84,0.67,7.93],
    [65474,222.676,74.156,2.08,1.47,25.79],[3179,10.127,56.537,2.23,1.17,14.27],
    [100751,306.412,-56.735,1.94,-0.20,17.80],[86032,276.043,-34.384,1.85,-0.03,22.55],
  ];
  const rng = mulberry32(42);
  for (let i = 0; i < 9000; i++) {
    const ra = rng() * 360;
    const dec = Math.asin(2 * rng() - 1) * (180 / Math.PI);
    bright.push([120000 + i, ra, dec, 2.5 + rng() * 5.5, -0.3 + rng() * 2.3, 1 + rng() * 50]);
  }
  const stars = [], magnitudes = new Float32Array(bright.length), colorIndices = new Float32Array(bright.length);
  bright.forEach(([hipId, ra, dec, mag, bv, parallax], i) => {
    magnitudes[i] = mag; colorIndices[i] = bv;
    stars.push({ hipId, ra, dec, magnitude: mag, colorIndex: bv, parallax, name: STAR_NAMES[hipId] || null, bayer: BAYER_DESIGNATIONS[hipId] || null });
  });
  return { stars, magnitudes, colorIndices, starCount: bright.length };
}

export async function loadStarCatalog() {
  try {
    const r = await fetch('/data/stars.bin');
    if (!r.ok) return generateFallbackStars();
    return parseStarBinary(await r.arrayBuffer());
  } catch { return generateFallbackStars(); }
}
