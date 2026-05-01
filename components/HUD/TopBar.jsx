'use client';
import { useEffect, useState } from 'react';
import useSkyStore from '../../store/skyStore';
import useUserStore from '../../store/userStore';

export default function TopBar() {
  const { observer, simulationTime, isLive, isTimeTraveling } = useSkyStore();
  const { level } = useUserStore();
  const [timeStr, setTimeStr] = useState('');
  const [dateStr, setDateStr] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      const t = useSkyStore.getState().simulationTime;
      setTimeStr(t.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setDateStr(t.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }));
    }, 250);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="topbar">
      <div className="topbar-left">
        <div className="topbar-logo">
          <span className="logo-icon">✦</span>
          <span className="logo-text">CosmiX AI</span>
          {level > 1 && <span className="level-badge">Lv.{level}</span>}
        </div>
      </div>
      <div className="topbar-center">
        <div className="topbar-time">
          <span className="time-display">{timeStr}</span>
          {isLive && <span className="live-badge">● LIVE</span>}
          {isTimeTraveling && <span className="timetravel-badge">⏳ TIME TRAVEL</span>}
        </div>
        <div className="topbar-date">{dateStr}</div>
      </div>
      <div className="topbar-right">
        <div className="topbar-location">
          <span className="location-icon">📍</span>
          <span className="location-text">{observer.name || `${observer.latitude.toFixed(2)}°, ${observer.longitude.toFixed(2)}°`}</span>
        </div>
      </div>
    </div>
  );
}
