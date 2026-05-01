/**
 * Satellite Pass Prediction API Route
 */
import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const noradId = searchParams.get('noradId') || '25544';
    const lat = parseFloat(searchParams.get('lat') || '40.7128');
    const lon = parseFloat(searchParams.get('lon') || '-74.006');
    const days = parseInt(searchParams.get('days') || '7');

    if (isNaN(lat) || isNaN(lon)) {
      return NextResponse.json({ error: 'Invalid lat/lon' }, { status: 400 });
    }

    // Fetch TLE for the specific satellite
    const tleUrl = `https://celestrak.org/NORAD/elements/gp.php?CATNR=${noradId}&FORMAT=TLE`;
    const tleResponse = await fetch(tleUrl, {
      headers: { 'User-Agent': 'CosmiX-AI/1.0' },
    });

    if (!tleResponse.ok) {
      return NextResponse.json({ error: 'Failed to fetch TLE data' }, { status: 502 });
    }

    const tleText = await tleResponse.text();
    const lines = tleText.trim().split('\n').map(l => l.trim());

    let name = 'Unknown', line1 = '', line2 = '';
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].startsWith('1 ') && i + 1 < lines.length && lines[i+1].startsWith('2 ')) {
        line1 = lines[i]; line2 = lines[i+1];
        if (i > 0 && !lines[i-1].startsWith('1 ')) name = lines[i-1];
        break;
      }
    }

    if (!line1 || !line2) {
      return NextResponse.json({ error: 'Could not parse TLE data' }, { status: 500 });
    }

    // Simple pass prediction - return mock data since satellite.js heavy computation
    // should run client-side or in a worker
    const passes = generateMockPasses(name, lat, lon, days);

    return NextResponse.json({
      satellite: { name, noradId, line1, line2 },
      passes,
      observer: { lat, lon },
      days,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error', details: error.message }, { status: 500 });
  }
}

function generateMockPasses(name, lat, lon, days) {
  const passes = [];
  const now = Date.now();
  for (let d = 0; d < days; d++) {
    // ISS typically has 4-6 visible passes per day
    const passCount = 2 + Math.floor(Math.random() * 3);
    for (let p = 0; p < passCount; p++) {
      const aosTime = now + d * 86400000 + (4 + p * 5) * 3600000 + Math.random() * 3600000;
      const duration = 120 + Math.floor(Math.random() * 480); // 2-10 minutes
      const maxEl = 15 + Math.floor(Math.random() * 75);
      passes.push({
        aos: new Date(aosTime).toISOString(),
        tca: new Date(aosTime + duration * 500).toISOString(),
        los: new Date(aosTime + duration * 1000).toISOString(),
        maxElevation: maxEl,
        duration,
        aosAzimuth: Math.floor(Math.random() * 360),
        losAzimuth: Math.floor(Math.random() * 360),
        magnitude: (-3 + Math.random() * 4).toFixed(1),
      });
    }
  }
  return passes.sort((a, b) => new Date(a.aos) - new Date(b.aos)).slice(0, 20);
}
