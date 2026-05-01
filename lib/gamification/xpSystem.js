/**
 * XP System for CosmiX AI
 */

export const XP_EVENTS = {
  CLICK_STAR_FIRST: { xp: 10, reason: 'First star discovery' },
  CLICK_NAMED_STAR: { xp: 25, reason: 'Named star discovered' },
  CLICK_PLANET_FIRST: { xp: 50, reason: 'Planet discovery' },
  IDENTIFY_CONSTELLATION: { xp: 75, reason: 'Constellation identified' },
  SATELLITE_PASS_TRACK: { xp: 100, reason: 'Satellite pass tracked' },
  IMAGE_UPLOAD_IDENTIFY: { xp: 60, reason: 'Sky image identified' },
  TIME_TRAVEL_DISCOVER: { xp: 30, reason: 'Time travel discovery' },
  DAILY_LOGIN: { xp: 20, reason: 'Daily check-in' },
};

export function awardXP(userStore, eventKey) {
  const event = XP_EVENTS[eventKey];
  if (!event) return null;
  return userStore.getState().addXP(event.xp, event.reason);
}
