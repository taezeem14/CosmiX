'use client';
import { useState } from 'react';
import useSkyStore from '../../store/skyStore';

const SPEEDS = [
  { label: '◀◀', value: -1000 },
  { label: '◀', value: -100 },
  { label: '-10x', value: -10 },
  { label: '⏸', value: 0 },
  { label: '1x', value: 1 },
  { label: '10x', value: 10 },
  { label: '100x', value: 100 },
  { label: '▶▶', value: 1000 },
];

export default function TimeControls() {
  const { timeSpeed, setTimeSpeed, resetToNow, setSimulationTime } = useSkyStore();
  const [showTimeTravel, setShowTimeTravel] = useState(false);

  const stepDay = (direction) => {
    const current = useSkyStore.getState().simulationTime;
    setSimulationTime(new Date(current.getTime() + direction * 86400000));
  };

  return (
    <div className="time-controls">
      <div className="time-controls-row">
        <button className="tc-btn tc-now" onClick={resetToNow} title="Reset to now">
          NOW
        </button>
        <button className="tc-btn" onClick={() => stepDay(-1)} title="Step back 1 day">
          −1d
        </button>

        <div className="tc-speeds">
          {SPEEDS.map((s) => (
            <button
              key={s.value}
              className={`tc-speed-btn ${timeSpeed === s.value ? 'active' : ''}`}
              onClick={() => setTimeSpeed(s.value)}
              title={`Speed: ${s.value}x`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <button className="tc-btn" onClick={() => stepDay(1)} title="Step forward 1 day">
          +1d
        </button>
        <button className="tc-btn tc-timetravel" onClick={() => {
          const event = new CustomEvent('openTimeTravel');
          window.dispatchEvent(event);
        }} title="Time Travel">
          ⏳
        </button>
      </div>
    </div>
  );
}
