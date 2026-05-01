'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useUserStore from '../../store/userStore';
import { ACHIEVEMENTS, checkAchievements } from '../../lib/gamification/achievements';

export default function AchievementToast() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    // Listen for achievement unlocks
    const interval = setInterval(() => {
      const unlocked = checkAchievements(useUserStore);
      if (unlocked.length > 0) {
        setToasts(prev => [...prev, ...unlocked]);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (toasts.length > 0) {
      const timer = setTimeout(() => {
        setToasts(prev => prev.slice(1));
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toasts]);

  return (
    <div className="achievement-toast-container">
      <AnimatePresence>
        {toasts.map((achievement, i) => (
          <motion.div
            key={`${achievement.id}-${i}`}
            className="achievement-toast"
            initial={{ y: 100, opacity: 0, scale: 0.8 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 100, opacity: 0, scale: 0.8 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            <span className="achievement-icon">{achievement.icon}</span>
            <div className="achievement-info">
              <span className="achievement-title">Achievement Unlocked!</span>
              <span className="achievement-name">{achievement.name}</span>
              <span className="achievement-xp">+{achievement.xp} XP</span>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
