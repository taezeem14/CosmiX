'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useUserStore from '../../store/userStore';

export default function XPBar() {
  const { xp, level, recentXPGain, clearRecentXPGain } = useUserStore();
  const progress = useUserStore((s) => s.getXPProgress());
  const [showGain, setShowGain] = useState(false);
  const [gainAmount, setGainAmount] = useState(0);

  useEffect(() => {
    if (recentXPGain > 0) {
      setGainAmount(recentXPGain);
      setShowGain(true);
      const timer = setTimeout(() => {
        setShowGain(false);
        clearRecentXPGain();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [recentXPGain, clearRecentXPGain]);

  return (
    <div className="xp-bar-container">
      <div className="xp-bar-info">
        <span className="xp-level">✦ Level {level}</span>
        <span className="xp-text">{progress.current} / {progress.needed} XP</span>
      </div>
      <div className="xp-bar-track">
        <motion.div
          className="xp-bar-fill"
          animate={{ width: `${Math.min(progress.percentage, 100)}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
      <AnimatePresence>
        {showGain && (
          <motion.div
            className="xp-gain-popup"
            initial={{ opacity: 1, y: 0 }}
            animate={{ opacity: 0, y: -40 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5 }}
          >
            +{gainAmount} XP
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
