/**
 * Achievement definitions for CosmiX AI
 */

export const ACHIEVEMENTS = [
  { id: 'first_light', name: 'First Light', description: 'Click your first star', icon: '⭐', xp: 50,
    check: (state) => state.discoveredObjects.some(id => id.startsWith('HIP')) },
  { id: 'iss_spotter', name: 'ISS Spotter', description: 'Track ISS during a real pass', icon: '🛰️', xp: 200,
    check: (state) => state.discoveredObjects.includes('ISS') },
  { id: 'stargazer', name: 'Stargazer', description: 'Discover 50 unique stars', icon: '🌟', xp: 300,
    check: (state) => state.discoveredObjects.filter(id => id.startsWith('HIP')).length >= 50 },
  { id: 'time_lord', name: 'Time Lord', description: 'Travel to 10 different historical dates', icon: '⏳', xp: 150,
    check: (state) => (state.timeTravelDatesVisited?.length || 0) >= 10 },
  { id: 'the_planets', name: 'The Planets', description: 'View all 8 planets', icon: '🪐', xp: 400,
    check: (state) => {
      const planets = ['MERCURY','VENUS','MARS','JUPITER','SATURN','URANUS','NEPTUNE','PLUTO'];
      return planets.every(p => state.discoveredObjects.includes(p));
    }},
  { id: 'satellite_rain', name: 'Satellite Rain', description: 'Track 10 Starlink satellites', icon: '📡', xp: 250,
    check: (state) => state.discoveredObjects.filter(id => id.startsWith('STARLINK')).length >= 10 },
  { id: 'ancient_skies', name: 'Ancient Skies', description: 'View sky from year 1000 BCE', icon: '🏛️', xp: 200,
    check: (state) => state.timeTravelDatesVisited?.includes('1000BCE') },
  { id: 'eclipse_chaser', name: 'Eclipse Chaser', description: 'Simulate a solar eclipse', icon: '🌑', xp: 500,
    check: () => false },
  { id: 'night_owl', name: 'Night Owl', description: 'Use app for 60+ minutes', icon: '🦉', xp: 100,
    check: (state) => (state.totalTimeSpent || 0) >= 3600000 },
  { id: 'mythkeeper', name: 'Mythkeeper', description: 'Read mythology for all 88 constellations', icon: '📜', xp: 600,
    check: () => false },
];

export function checkAchievements(userStore) {
  const state = userStore.getState();
  const unlocked = [];
  for (const achievement of ACHIEVEMENTS) {
    if (!state.achievements.includes(achievement.id) && achievement.check(state)) {
      if (state.unlockAchievement(achievement.id)) {
        state.addXP(achievement.xp, `Achievement: ${achievement.name}`);
        unlocked.push(achievement);
      }
    }
  }
  return unlocked;
}

export function getAchievementById(id) {
  return ACHIEVEMENTS.find(a => a.id === id);
}
