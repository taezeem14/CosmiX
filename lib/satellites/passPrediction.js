/**
 * Pass prediction algorithm for satellites
 */
import * as sat from 'satellite.js';

export function predictPasses(line1, line2, observerLat, observerLon, days = 7, minElevation = 15) {
  const satrec = sat.twoline2satrec(line1, line2);
  const observerGd = {
    latitude: sat.degreesToRadians(observerLat),
    longitude: sat.degreesToRadians(observerLon),
    height: 0,
  };

  const passes = [];
  const now = new Date();
  const endTime = new Date(now.getTime() + days * 86400000);
  const stepMs = 10000; // 10 second steps

  let inPass = false;
  let currentPass = null;

  for (let t = now.getTime(); t < endTime.getTime(); t += stepMs) {
    const date = new Date(t);
    const gmst = sat.gstime(date);
    const posVel = sat.propagate(satrec, date);
    if (!posVel.position || posVel.position === false) continue;

    const posEcf = sat.eciToEcf(posVel.position, gmst);
    const lookAngles = sat.ecfToLookAngles(observerGd, posEcf);
    const elDeg = lookAngles.elevation * (180 / Math.PI);
    const azDeg = lookAngles.azimuth * (180 / Math.PI);

    if (elDeg > 10) {
      if (!inPass) {
        inPass = true;
        currentPass = {
          aos: date,
          aosAzimuth: azDeg,
          maxElevation: elDeg,
          tcaTime: date,
          losTime: date,
          losAzimuth: azDeg,
        };
      }
      if (elDeg > currentPass.maxElevation) {
        currentPass.maxElevation = elDeg;
        currentPass.tcaTime = date;
      }
      currentPass.losTime = date;
      currentPass.losAzimuth = azDeg;
    } else if (inPass) {
      inPass = false;
      if (currentPass.maxElevation >= minElevation) {
        currentPass.duration = Math.round((currentPass.losTime - currentPass.aos) / 1000);
        passes.push(currentPass);
      }
      currentPass = null;
    }
  }

  return passes.slice(0, 20); // Cap at 20 passes
}
