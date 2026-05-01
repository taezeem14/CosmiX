/**
 * Coordinate conversion utilities for CosmiX AI
 * Handles Equatorial → Horizontal → Cartesian transformations
 */

/**
 * Convert degrees to radians
 */
export function degToRad(deg) {
  return deg * (Math.PI / 180);
}

/**
 * Convert radians to degrees
 */
export function radToDeg(rad) {
  return rad * (180 / Math.PI);
}

/**
 * Compute Local Sidereal Time (LST) in degrees
 * @param {Date} date - Current date/time
 * @param {number} longitude - Observer longitude in degrees (East positive)
 * @returns {number} LST in degrees [0, 360)
 */
export function computeLST(date, longitude) {
  // Julian Date
  const JD =
    date.getTime() / 86400000 + 2440587.5;

  // Centuries since J2000
  const T = (JD - 2451545.0) / 36525.0;

  // Greenwich Mean Sidereal Time (degrees)
  let GMST =
    280.46061837 +
    360.98564736629 * (JD - 2451545.0) +
    0.000387933 * T * T -
    (T * T * T) / 38710000.0;

  // Normalize to [0, 360)
  GMST = ((GMST % 360) + 360) % 360;

  // Local Sidereal Time
  let LST = GMST + longitude;
  LST = ((LST % 360) + 360) % 360;

  return LST;
}

/**
 * Convert Equatorial (RA/Dec) to Horizontal (Alt/Az)
 * @param {number} ra - Right Ascension in degrees
 * @param {number} dec - Declination in degrees
 * @param {number} latitude - Observer latitude in degrees
 * @param {number} lst - Local Sidereal Time in degrees
 * @returns {{altitude: number, azimuth: number}} in degrees
 */
export function equatorialToHorizontal(ra, dec, latitude, lst) {
  const ha = degToRad(((lst - ra + 360) % 360)); // Hour Angle in radians
  const decRad = degToRad(dec);
  const latRad = degToRad(latitude);

  // Altitude
  const sinAlt =
    Math.sin(decRad) * Math.sin(latRad) +
    Math.cos(decRad) * Math.cos(latRad) * Math.cos(ha);
  const altitude = Math.asin(Math.max(-1, Math.min(1, sinAlt)));

  // Azimuth
  const cosAz =
    (Math.sin(decRad) - Math.sin(altitude) * Math.sin(latRad)) /
    (Math.cos(altitude) * Math.cos(latRad));
  let azimuth = Math.acos(Math.max(-1, Math.min(1, cosAz)));

  if (Math.sin(ha) > 0) {
    azimuth = 2 * Math.PI - azimuth;
  }

  return {
    altitude: radToDeg(altitude),
    azimuth: radToDeg(azimuth),
  };
}

/**
 * Convert Horizontal (Alt/Az) to 3D Cartesian coordinates
 * for Three.js scene placement
 * @param {number} altDeg - Altitude in degrees
 * @param {number} azDeg - Azimuth in degrees
 * @param {number} radius - Distance from origin (default: 100)
 * @returns {{x: number, y: number, z: number}}
 */
export function horizontalToCartesian(altDeg, azDeg, radius = 100) {
  const alt = degToRad(altDeg);
  const az = degToRad(azDeg);

  return {
    x: radius * Math.cos(alt) * Math.sin(az),
    y: radius * Math.sin(alt),
    z: -radius * Math.cos(alt) * Math.cos(az),
  };
}

/**
 * Convert RA/Dec to Cartesian directly using observer position
 */
export function equatorialToCartesian(ra, dec, latitude, lst, radius = 100) {
  const { altitude, azimuth } = equatorialToHorizontal(ra, dec, latitude, lst);
  return {
    ...horizontalToCartesian(altitude, azimuth, radius),
    altitude,
    azimuth,
  };
}

/**
 * Format RA from degrees to hh mm ss string
 */
export function formatRA(raDeg) {
  let hours = raDeg / 15;
  const h = Math.floor(hours);
  const m = Math.floor((hours - h) * 60);
  const s = ((hours - h) * 60 - m) * 60;
  return `${h.toString().padStart(2, '0')}h ${m.toString().padStart(2, '0')}m ${s.toFixed(1).padStart(4, '0')}s`;
}

/**
 * Format Dec from degrees to dd mm ss string
 */
export function formatDec(decDeg) {
  const sign = decDeg >= 0 ? '+' : '-';
  const abs = Math.abs(decDeg);
  const d = Math.floor(abs);
  const m = Math.floor((abs - d) * 60);
  const s = ((abs - d) * 60 - m) * 60;
  return `${sign}${d.toString().padStart(2, '0')}° ${m.toString().padStart(2, '0')}' ${s.toFixed(1).padStart(4, '0')}"`;
}

/**
 * Format altitude/azimuth
 */
export function formatAltAz(alt, az) {
  return `Alt: ${alt.toFixed(1)}° Az: ${az.toFixed(1)}°`;
}

/**
 * Convert B-V color index to approximate temperature in Kelvin
 */
export function bvToTemperature(bv) {
  // Ballesteros formula
  const t = 4600 * (1 / (0.92 * bv + 1.7) + 1 / (0.92 * bv + 0.62));
  return Math.round(t);
}

/**
 * Convert Hipparcos parallax to distance in light-years
 * @param {number} parallax - parallax in milliarcseconds
 */
export function parallaxToLightYears(parallax) {
  if (parallax <= 0) return null;
  const parsecs = 1000 / parallax;
  return parsecs * 3.26156;
}

/**
 * Compute rise, transit, set times for a celestial object
 * (simplified - assumes object RA/Dec doesn't change significantly during the day)
 */
export function computeRiseTransitSet(ra, dec, latitude, longitude, date) {
  const cosH0 = (Math.sin(degToRad(-0.5667)) - Math.sin(degToRad(latitude)) * Math.sin(degToRad(dec))) /
    (Math.cos(degToRad(latitude)) * Math.cos(degToRad(dec)));

  const neverRises = cosH0 > 1;
  const neverSets = cosH0 < -1;

  if (neverRises) return { neverRises: true };
  if (neverSets) return { neverSets: true };

  const H0 = radToDeg(Math.acos(cosH0)); // Hour angle at rise/set in degrees

  // Transit time (when object is highest)
  const lstTransit = ra; // LST at transit = RA
  const midnight = new Date(date);
  midnight.setHours(0, 0, 0, 0);

  // Approximate times by finding when LST matches
  const transitLST = ra;
  const riseLST = ((transitLST - H0) + 360) % 360;
  const setLST = (transitLST + H0) % 360;

  // Convert LST to local time (approximate)
  const lstNow = computeLST(midnight, longitude);

  function lstToTime(targetLST) {
    let diff = ((targetLST - lstNow) + 360) % 360;
    const hours = diff / 15.04107; // sidereal hours to solar hours
    return new Date(midnight.getTime() + hours * 3600000);
  }

  return {
    rise: lstToTime(riseLST),
    transit: lstToTime(transitLST),
    set: lstToTime(setLST),
  };
}

/**
 * Apply precession correction for dates far from J2000
 * Uses simplified IAU 2006 model
 */
export function applyPrecession(ra, dec, fromEpoch, toEpoch) {
  // Years from J2000
  const T = (fromEpoch - 2000) / 100;
  const t = (toEpoch - fromEpoch) / 100;

  // Precession angles in arcseconds
  const zetaA = (2306.2181 + 1.39656 * T) * t + 0.30188 * t * t + 0.017998 * t * t * t;
  const zA = (2306.2181 + 1.39656 * T) * t + 1.09468 * t * t + 0.018203 * t * t * t;
  const thetaA = (2004.3109 - 0.85330 * T) * t - 0.42665 * t * t - 0.041833 * t * t * t;

  // Convert to radians
  const zeta = degToRad(zetaA / 3600);
  const z = degToRad(zA / 3600);
  const theta = degToRad(thetaA / 3600);

  const raRad = degToRad(ra);
  const decRad = degToRad(dec);

  const A = Math.cos(decRad) * Math.sin(raRad + zeta);
  const B = Math.cos(theta) * Math.cos(decRad) * Math.cos(raRad + zeta) - Math.sin(theta) * Math.sin(decRad);
  const C = Math.sin(theta) * Math.cos(decRad) * Math.cos(raRad + zeta) + Math.cos(theta) * Math.sin(decRad);

  let newRA = radToDeg(Math.atan2(A, B)) + radToDeg(z);
  newRA = ((newRA % 360) + 360) % 360;
  const newDec = radToDeg(Math.asin(Math.max(-1, Math.min(1, C))));

  return { ra: newRA, dec: newDec };
}
