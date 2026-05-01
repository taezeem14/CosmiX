/**
 * TLE API Route - Fetches and caches TLE data from CelesTrak
 */
import { NextResponse } from 'next/server';

const TLE_URLS = {
  iss: 'https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=TLE',
  starlink: 'https://celestrak.org/NORAD/elements/gp.php?GROUP=starlink&FORMAT=tle',
  active: 'https://celestrak.org/NORAD/elements/gp.php?GROUP=active&FORMAT=tle',
  stations: 'https://celestrak.org/NORAD/elements/gp.php?GROUP=stations&FORMAT=tle',
};

// In-memory cache
const cache = new Map();
const CACHE_DURATION = parseInt(process.env.TLE_CACHE_DURATION_MS || '7200000'); // 2 hours

function parseTLEText(text) {
  const lines = text.trim().split('\n').map(l => l.trim()).filter(l => l.length > 0);
  const satellites = [];
  for (let i = 0; i < lines.length; i++) {
    if (i + 2 < lines.length && !lines[i].startsWith('1 ') && !lines[i].startsWith('2 ')) {
      const name = lines[i];
      const line1 = lines[i + 1];
      const line2 = lines[i + 2];
      if (line1.startsWith('1 ') && line2.startsWith('2 ')) {
        const noradId = parseInt(line1.substring(2, 7).trim());
        satellites.push({ name, line1, line2, noradId });
        i += 2;
        continue;
      }
    }
    if (lines[i].startsWith('1 ') && i + 1 < lines.length && lines[i + 1].startsWith('2 ')) {
      const line1 = lines[i];
      const line2 = lines[i + 1];
      const noradId = parseInt(line1.substring(2, 7).trim());
      satellites.push({ name: `SAT-${noradId}`, line1, line2, noradId });
      i += 1;
    }
  }
  return satellites;
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const group = searchParams.get('group') || 'iss';

    const url = TLE_URLS[group];
    if (!url) {
      return NextResponse.json({ error: `Invalid group: ${group}. Valid: ${Object.keys(TLE_URLS).join(', ')}` }, { status: 400 });
    }

    // Check cache
    const cacheKey = `tle_${group}`;
    const cached = cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      return NextResponse.json({ satellites: cached.data, cached: true, group });
    }

    // Fetch from CelesTrak
    const response = await fetch(url, {
      headers: { 'User-Agent': 'CosmiX-AI/1.0' },
      next: { revalidate: 7200 },
    });

    if (!response.ok) {
      // Return cached data if available even if stale
      if (cached) {
        return NextResponse.json({ satellites: cached.data, cached: true, stale: true, group });
      }
      return NextResponse.json({ error: 'Failed to fetch TLE data from CelesTrak' }, { status: 502 });
    }

    const text = await response.text();
    const satellites = parseTLEText(text);

    // Cache the result
    cache.set(cacheKey, { data: satellites, timestamp: Date.now() });

    return NextResponse.json({ satellites, cached: false, group, count: satellites.length });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error', details: error.message }, { status: 500 });
  }
}
