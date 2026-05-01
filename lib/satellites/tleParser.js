/**
 * TLE parser for satellite data
 */

export function parseTLEText(text) {
  const lines = text.trim().split('\n').map(l => l.trim()).filter(l => l.length > 0);
  const satellites = [];

  for (let i = 0; i < lines.length; i++) {
    // Try to detect TLE groups (name + line1 + line2)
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
    // Two-line format without name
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
