import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const LEVELS = [
  0, 100, 250, 500, 1000, 1750, 2750, 4000, 5500, 7500,
  10000, 13000, 16500, 20500, 25000, 30000, 36000, 43000, 51000, 60000,
];

function getLevelFromXP(xp) {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (xp >= LEVELS[i]) return i + 1;
  }
  return 1;
}

function getXPForNextLevel(level) {
  if (level >= LEVELS.length) return LEVELS[LEVELS.length - 1] + 10000;
  return LEVELS[level]; // index = level means next level threshold
}

const useUserStore = create(
  persist(
    (set, get) => ({
      // XP & Level
      xp: 0,
      level: 1,
      recentXPGain: 0,

      // Discoveries
      discoveredObjects: [],
      discoveredCount: 0,

      // Achievements
      achievements: [],

      // Watchlist
      watchlist: [],

      // Stats
      totalTimeSpent: 0,
      sessionsCount: 0,
      timeTravelDatesVisited: [],
      lastLoginDate: null,

      // Add XP
      addXP: (amount, reason) => {
        const state = get();
        const newXP = state.xp + amount;
        const newLevel = getLevelFromXP(newXP);
        const leveledUp = newLevel > state.level;
        set({
          xp: newXP,
          level: newLevel,
          recentXPGain: amount,
        });
        return { leveledUp, newLevel, amount, reason };
      },

      clearRecentXPGain: () => set({ recentXPGain: 0 }),

      // Discover object
      discoverObject: (objectId) => {
        const state = get();
        if (state.discoveredObjects.includes(objectId)) return false;
        set({
          discoveredObjects: [...state.discoveredObjects, objectId],
          discoveredCount: state.discoveredCount + 1,
        });
        return true;
      },

      isDiscovered: (objectId) => get().discoveredObjects.includes(objectId),

      // Achievements
      unlockAchievement: (achievementId) => {
        const state = get();
        if (state.achievements.includes(achievementId)) return false;
        set({ achievements: [...state.achievements, achievementId] });
        return true;
      },

      hasAchievement: (achievementId) => get().achievements.includes(achievementId),

      // Watchlist
      addToWatchlist: (objectId) => {
        const state = get();
        if (state.watchlist.includes(objectId)) return;
        set({ watchlist: [...state.watchlist, objectId] });
      },

      removeFromWatchlist: (objectId) => {
        set((state) => ({
          watchlist: state.watchlist.filter((id) => id !== objectId),
        }));
      },

      isInWatchlist: (objectId) => get().watchlist.includes(objectId),

      // Time travel tracking
      addTimeTravelDate: (dateStr) => {
        const state = get();
        if (state.timeTravelDatesVisited.includes(dateStr)) return;
        set({
          timeTravelDatesVisited: [...state.timeTravelDatesVisited, dateStr],
        });
      },

      // Session tracking
      incrementSession: () => {
        const state = get();
        const today = new Date().toDateString();
        const isNewDay = state.lastLoginDate !== today;
        set({
          sessionsCount: state.sessionsCount + 1,
          lastLoginDate: today,
        });
        return isNewDay;
      },

      addTimeSpent: (ms) => {
        set((state) => ({ totalTimeSpent: state.totalTimeSpent + ms }));
      },

      // Level helpers
      getXPForNextLevel: () => getXPForNextLevel(get().level),
      getXPProgress: () => {
        const state = get();
        const currentLevelXP = LEVELS[state.level - 1] || 0;
        const nextLevelXP = getXPForNextLevel(state.level);
        return {
          current: state.xp - currentLevelXP,
          needed: nextLevelXP - currentLevelXP,
          percentage: ((state.xp - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100,
        };
      },
    }),
    {
      name: 'cosmix-user-data',
      partialize: (state) => ({
        xp: state.xp,
        level: state.level,
        discoveredObjects: state.discoveredObjects,
        discoveredCount: state.discoveredCount,
        achievements: state.achievements,
        watchlist: state.watchlist,
        totalTimeSpent: state.totalTimeSpent,
        sessionsCount: state.sessionsCount,
        timeTravelDatesVisited: state.timeTravelDatesVisited,
        lastLoginDate: state.lastLoginDate,
      }),
    }
  )
);

export default useUserStore;
