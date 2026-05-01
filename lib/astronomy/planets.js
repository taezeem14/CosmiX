/**
 * Planet ephemeris using astronomy-engine
 */
import * as Astronomy from 'astronomy-engine';

const PLANET_DATA = {
  Sun: { symbol: '☉', color: '#FFD700', size: 0.05 },
  Moon: { symbol: '☽', color: '#E8E8E0', size: 0.04 },
  Mercury: { symbol: '☿', color: '#B5B5B5', size: 0.01 },
  Venus: { symbol: '♀', color: '#FFE4B5', size: 0.015 },
  Mars: { symbol: '♂', color: '#FF4500', size: 0.012 },
  Jupiter: { symbol: '♃', color: '#D4A574', size: 0.03 },
  Saturn: { symbol: '♄', color: '#F4D03F', size: 0.025 },
  Uranus: { symbol: '♅', color: '#87CEEB', size: 0.018 },
  Neptune: { symbol: '♆', color: '#4169E1', size: 0.016 },
  Pluto: { symbol: '♇', color: '#DEB887', size: 0.008 },
};

const PLANET_BODIES = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];

export function computePlanetPositions(date, latitude, longitude) {
  const astroTime = Astronomy.MakeTime(date);
  const observer = new Astronomy.Observer(latitude, longitude, 0);
  const results = [];

  for (const name of PLANET_BODIES) {
    try {
      const body = Astronomy.Body[name];
      let equ, hor;

      if (name === 'Sun') {
        equ = Astronomy.Equator(body, astroTime, observer, true, true);
        hor = Astronomy.Horizon(astroTime, observer, equ.ra, equ.dec, 'normal');
      } else if (name === 'Moon') {
        equ = Astronomy.Equator(body, astroTime, observer, true, true);
        hor = Astronomy.Horizon(astroTime, observer, equ.ra, equ.dec, 'normal');
      } else {
        equ = Astronomy.Equator(body, astroTime, observer, true, true);
        hor = Astronomy.Horizon(astroTime, observer, equ.ra, equ.dec, 'normal');
      }

      const data = PLANET_DATA[name];
      const ra = equ.ra * 15; // hours to degrees
      const dec = equ.dec;

      let illumination = null;
      try {
        illumination = Astronomy.Illumination(body, astroTime);
      } catch(e) { /* some bodies don't support this */ }

      results.push({
        type: 'planet',
        id: name.toUpperCase(),
        name,
        symbol: data.symbol,
        color: data.color,
        renderSize: data.size,
        ra,
        dec,
        altitude: hor.altitude,
        azimuth: hor.azimuth,
        distance: equ.dist, // AU
        distanceKm: equ.dist * 149597870.7,
        magnitude: illumination?.mag ?? null,
        phaseAngle: illumination?.phase_angle ?? null,
        phaseFraction: illumination?.phase_fraction ?? null,
        angularDiameter: null,
        searchText: name,
      });
    } catch (e) {
      console.warn(`Failed to compute position for ${name}:`, e);
    }
  }

  return results;
}

export function computePlanetRiseTransitSet(name, date, latitude, longitude) {
  try {
    const body = Astronomy.Body[name];
    const observer = new Astronomy.Observer(latitude, longitude, 0);
    const startTime = Astronomy.MakeTime(new Date(date.getFullYear(), date.getMonth(), date.getDate()));

    const rise = Astronomy.SearchRiseSet(body, observer, +1, startTime, 1);
    const set = Astronomy.SearchRiseSet(body, observer, -1, startTime, 1);

    // Transit approximation
    let transit = null;
    if (rise && set) {
      const mid = new Date((rise.date.getTime() + set.date.getTime()) / 2);
      if (set.date < rise.date) {
        transit = new Date(rise.date.getTime() + (set.date.getTime() + 86400000 - rise.date.getTime()) / 2);
      } else {
        transit = mid;
      }
    }

    return {
      rise: rise?.date || null,
      transit,
      set: set?.date || null,
    };
  } catch(e) {
    return { rise: null, transit: null, set: null };
  }
}

export function getMoonPhase(date) {
  const astroTime = Astronomy.MakeTime(date);
  const phase = Astronomy.MoonPhase(astroTime);
  let phaseName;
  if (phase < 22.5) phaseName = 'New Moon';
  else if (phase < 67.5) phaseName = 'Waxing Crescent';
  else if (phase < 112.5) phaseName = 'First Quarter';
  else if (phase < 157.5) phaseName = 'Waxing Gibbous';
  else if (phase < 202.5) phaseName = 'Full Moon';
  else if (phase < 247.5) phaseName = 'Waning Gibbous';
  else if (phase < 292.5) phaseName = 'Last Quarter';
  else if (phase < 337.5) phaseName = 'Waning Crescent';
  else phaseName = 'New Moon';
  return { angle: phase, name: phaseName };
}

export { PLANET_DATA, PLANET_BODIES };
