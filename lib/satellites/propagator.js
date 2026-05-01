/**
 * Satellite propagation using satellite.js
 */
import * as satellite from 'satellite.js';

export function propagateSatellite(satrec, date, observerGd) {
  const gmst = satellite.gstime(date);
  const posVel = satellite.propagate(satrec, date);

  if (!posVel.position || posVel.position === false) return null;

  const posEci = posVel.position;
  const velEci = posVel.velocity;

  // Convert to geodetic
  const posGd = satellite.eciToGeodetic(posEci, gmst);

  // Convert to look angles (az/el from observer)
  const posEcf = satellite.eciToEcf(posEci, gmst);
  const lookAngles = satellite.ecfToLookAngles(observerGd, posEcf);

  return {
    latitude: satellite.degreesLat(posGd.latitude),
    longitude: satellite.degreesLong(posGd.longitude),
    altitude: posGd.height, // km
    azimuth: lookAngles.azimuth * (180 / Math.PI),
    elevation: lookAngles.elevation * (180 / Math.PI),
    rangeSat: lookAngles.rangeSat, // km
    velocity: Math.sqrt(velEci.x ** 2 + velEci.y ** 2 + velEci.z ** 2),
  };
}

export function createSatrec(line1, line2) {
  return satellite.twoline2satrec(line1, line2);
}

export function propagateMultiple(satellites, date, observerLat, observerLon) {
  const observerGd = {
    latitude: satellite.degreesToRadians(observerLat),
    longitude: satellite.degreesToRadians(observerLon),
    height: 0,
  };

  return satellites.map(sat => {
    try {
      const satrec = satellite.twoline2satrec(sat.line1, sat.line2);
      const pos = propagateSatellite(satrec, date, observerGd);
      if (!pos) return null;
      return { ...sat, ...pos };
    } catch {
      return null;
    }
  }).filter(Boolean);
}
