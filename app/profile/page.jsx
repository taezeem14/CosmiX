'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import useUserStore from '../../store/userStore';
import { ACHIEVEMENTS } from '../../lib/gamification/achievements';

export default function ProfilePage() {
  const { xp, level, discoveredCount, achievements, totalTimeSpent, sessionsCount, watchlist } = useUserStore();
  const progress = useUserStore((s) => s.getXPProgress());

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cosmos-black)', color: 'var(--text-primary)', padding: '40px 20px', fontFamily: 'var(--font-primary)' }}>
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        <Link href="/" style={{ color: 'var(--accent-cyan)', textDecoration: 'none', fontSize: 14, marginBottom: 20, display: 'inline-block' }}>← Back to Sky</Link>

        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 800, background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-violet))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 8 }}>
          Explorer Profile
        </h1>

        {/* Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, margin: '24px 0' }}>
          {[
            { label: 'Level', value: level, color: 'var(--accent-gold)' },
            { label: 'Total XP', value: xp.toLocaleString(), color: 'var(--xp-orange)' },
            { label: 'Objects Discovered', value: discoveredCount, color: 'var(--accent-cyan)' },
            { label: 'Sessions', value: sessionsCount, color: 'var(--accent-violet)' },
          ].map(({ label, value, color }) => (
            <div key={label} className="panel" style={{ padding: 20, textAlign: 'center' }}>
              <div style={{ fontSize: 28, fontWeight: 800, fontFamily: 'var(--font-display)', color }}>{value}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{label}</div>
            </div>
          ))}
        </div>

        {/* XP Progress */}
        <div className="panel" style={{ padding: 20, marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14 }}>
            <span style={{ color: 'var(--accent-gold)', fontWeight: 600 }}>Level {level}</span>
            <span style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 12 }}>{progress.current} / {progress.needed} XP</span>
          </div>
          <div style={{ height: 8, background: 'rgba(100,160,255,0.1)', borderRadius: 4, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${progress.percentage}%`, background: 'linear-gradient(90deg, var(--xp-orange), var(--accent-gold))', borderRadius: 4, transition: 'width 0.5s ease-out' }} />
          </div>
        </div>

        {/* Achievements */}
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>Achievements</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, marginBottom: 32 }}>
          {ACHIEVEMENTS.map((a) => {
            const unlocked = achievements.includes(a.id);
            return (
              <div key={a.id} className="panel" style={{ padding: 16, opacity: unlocked ? 1 : 0.4, display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: 28 }}>{a.icon}</span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{a.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{a.description}</div>
                  <div style={{ fontSize: 11, color: 'var(--accent-gold)', marginTop: 2 }}>+{a.xp} XP</div>
                </div>
                {unlocked && <span style={{ marginLeft: 'auto', color: 'var(--satellite-green)', fontSize: 18 }}>✓</span>}
              </div>
            );
          })}
        </div>

        {/* Time Spent */}
        <div className="panel" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 16, marginBottom: 8 }}>Time Spent Stargazing</h3>
          <div style={{ fontSize: 24, fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)' }}>
            {Math.floor(totalTimeSpent / 3600000)}h {Math.floor((totalTimeSpent % 3600000) / 60000)}m
          </div>
        </div>
      </div>
    </div>
  );
}
