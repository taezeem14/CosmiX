#!/usr/bin/env node
/**
 * Parse Hipparcos catalog (hip_main.dat) into compact binary format
 * Usage: node scripts/parse-hipparcos.js [path-to-hip_main.dat]
 * 
 * Downloads from: https://cdsarc.u-strasbg.fr/ftp/cats/I/239/hip_main.dat
 * 
 * Output: public/data/stars.bin
 * Format: Float32Array with 6 floats per star:
 *   [hipId, ra_degrees, dec_degrees, vmag, bv_color_index, parallax_mas]
 */

const fs = require('fs');
const path = require('path');

const inputPath = process.argv[2] || path.join(__dirname, '..', 'hip_main.dat');
const outputPath = path.join(__dirname, '..', 'public', 'data', 'stars.bin');

if (!fs.existsSync(inputPath)) {
  console.log('hip_main.dat not found. Generating synthetic star catalog...');
  generateSyntheticCatalog();
  process.exit(0);
}

console.log(`Parsing ${inputPath}...`);
const data = fs.readFileSync(inputPath, 'utf8');
const lines = data.split('\n').filter(l => l.trim().length > 0);

const stars = [];

for (const line of lines) {
  try {
    const hipId = parseInt(line.substring(8, 14).trim());
    const ra = parseFloat(line.substring(51, 63).trim());   // degrees
    const dec = parseFloat(line.substring(64, 76).trim());  // degrees
    const vmag = parseFloat(line.substring(41, 46).trim());
    const bv = parseFloat(line.substring(245, 251).trim());
    const parallax = parseFloat(line.substring(79, 86).trim());

    if (isNaN(hipId) || isNaN(ra) || isNaN(dec) || isNaN(vmag)) continue;
    if (vmag > 8.5) continue; // Magnitude cutoff

    stars.push({
      hipId,
      ra,
      dec,
      vmag,
      bv: isNaN(bv) ? 0.65 : bv,
      parallax: isNaN(parallax) ? 0 : parallax,
    });
  } catch (e) {
    continue;
  }
}

console.log(`Parsed ${stars.length} stars`);

// Write binary
const buffer = new Float32Array(stars.length * 6);
stars.forEach((s, i) => {
  const o = i * 6;
  buffer[o] = s.hipId;
  buffer[o + 1] = s.ra;
  buffer[o + 2] = s.dec;
  buffer[o + 3] = s.vmag;
  buffer[o + 4] = s.bv;
  buffer[o + 5] = s.parallax;
});

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, Buffer.from(buffer.buffer));
console.log(`Written ${outputPath} (${(buffer.byteLength / 1024).toFixed(1)} KB, ${stars.length} stars)`);

function generateSyntheticCatalog() {
  console.log('Generating synthetic catalog with ~9000 stars...');
  
  // Bright stars with real data
  const brightStars = [
    [32349,101.287,-16.716,-1.46,0.01,379.21],
    [30438,95.988,-52.696,-0.74,0.15,10.55],
    [69673,213.915,19.182,-0.05,1.23,88.85],
    [91262,279.235,38.784,0.03,0.00,130.23],
    [24436,78.634,-8.202,0.13,-0.03,3.78],
    [37279,114.826,5.225,0.34,0.42,285.93],
    [27989,88.793,7.407,0.42,1.85,4.51],
    [7588,37.954,89.264,1.98,0.60,7.56],
    [11767,68.980,16.509,0.85,1.54,48.94],
    [80763,247.352,-26.432,0.96,1.83,5.40],
    [62956,201.298,-11.161,0.97,-0.23,12.44],
    [37826,116.329,28.026,1.14,1.00,96.54],
    [102098,310.358,45.280,1.25,0.09,1.01],
    [97649,297.696,8.868,0.77,0.22,194.95],
    [14135,79.172,45.998,0.08,0.80,77.29],
    [45238,152.093,11.967,1.35,-0.11,42.09],
    [109268,344.413,-29.622,1.16,0.09,130.08],
    [54061,165.932,61.751,1.79,1.07,26.38],
  ];

  // Add procedural stars
  function seededRandom(seed) {
    let s = seed;
    return function() {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  const rng = seededRandom(42);
  for (let i = 0; i < 9000; i++) {
    const ra = rng() * 360;
    const dec = Math.asin(2 * rng() - 1) * (180 / Math.PI);
    const mag = 2.5 + rng() * 5.5;
    const bv = -0.3 + rng() * 2.3;
    const parallax = 1 + rng() * 50;
    brightStars.push([120000 + i, ra, dec, mag, bv, parallax]);
  }

  const buffer = new Float32Array(brightStars.length * 6);
  brightStars.forEach(([hipId, ra, dec, mag, bv, parallax], i) => {
    const o = i * 6;
    buffer[o] = hipId;
    buffer[o+1] = ra;
    buffer[o+2] = dec;
    buffer[o+3] = mag;
    buffer[o+4] = bv;
    buffer[o+5] = parallax;
  });

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, Buffer.from(buffer.buffer));
  console.log(`Written synthetic catalog: ${outputPath} (${(buffer.byteLength / 1024).toFixed(1)} KB, ${brightStars.length} stars)`);
}
