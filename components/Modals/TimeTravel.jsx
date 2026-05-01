'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useSkyStore from '../../store/skyStore';
import useUserStore from '../../store/userStore';

const NOTABLE_EVENTS = [
  { name: "Halley's Comet 1910", date: '1910-04-20', description: 'Halley\'s Comet at its closest approach to Earth' },
  { name: 'Apollo 11 Launch', date: '1969-07-16', description: 'First crewed mission to land on the Moon' },
  { name: 'Total Solar Eclipse 2024', date: '2024-04-08', description: 'Total solar eclipse across North America' },
  { name: 'Supernova 1987A', date: '1987-02-23', description: 'Brightest supernova since Kepler\'s in 1604' },
  { name: 'Battle of Gaugamela', date: '-0330-10-01', description: 'Alexander the Great sees the sky before battle' },
  { name: 'Great Fire of London', date: '1666-09-02', description: 'The night sky above London\'s great fire' },
  { name: 'Tunguska Event', date: '1908-06-30', description: 'Massive airburst over Siberia' },
  { name: 'Y2K Midnight', date: '2000-01-01', description: 'The sky at the turn of the millennium' },
  { name: 'Galileo\'s First Observation', date: '1610-01-07', description: 'Galileo first observed Jupiter\'s moons' },
  { name: 'Solar Eclipse of Thales', date: '-0584-05-28', description: 'Predicted by Thales of Miletus' },
];

export default function TimeTravelModal({ isOpen, onClose }) {
  const { setSimulationTime, setTimeTraveling } = useSkyStore();
  const { addTimeTravelDate } = useUserStore();
  const [year, setYear] = useState(2024);
  const [month, setMonth] = useState(1);
  const [day, setDay] = useState(1);
  const [hour, setHour] = useState(22);

  const handleTravel = (dateStr) => {
    let date;
    if (dateStr.startsWith('-')) {
      // BCE date
      const parts = dateStr.split('-').filter(Boolean);
      const y = -parseInt(parts[0]);
      date = new Date(y, parseInt(parts[1]) - 1, parseInt(parts[2]));
      date.setFullYear(y);
    } else {
      date = new Date(dateStr + 'T22:00:00');
    }
    setSimulationTime(date);
    setTimeTraveling(true);
    addTimeTravelDate(dateStr);
    onClose();
  };

  const handleCustomTravel = () => {
    const date = new Date(year, month - 1, day, hour, 0, 0);
    if (year < 0) date.setFullYear(year);
    setSimulationTime(date);
    setTimeTraveling(true);
    addTimeTravelDate(`${year}-${month}-${day}`);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
        <motion.div
          className="modal-content timetravel-modal"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="modal-header">
            <h2 className="modal-title">⏳ Time Travel</h2>
            <button className="modal-close" onClick={onClose}>✕</button>
          </div>

          <p className="modal-subtitle">See the sky from any moment in history</p>

          {/* Year slider */}
          <div className="tt-slider-section">
            <label className="tt-slider-label">Year: {year < 0 ? `${Math.abs(year)} BCE` : `${year} CE`}</label>
            <input
              type="range"
              min={-1000}
              max={3000}
              value={year}
              onChange={(e) => setYear(parseInt(e.target.value))}
              className="tt-slider"
            />
            <div className="tt-custom-date">
              <input type="number" value={year} onChange={(e) => setYear(parseInt(e.target.value) || 0)} className="tt-input" placeholder="Year" />
              <input type="number" min={1} max={12} value={month} onChange={(e) => setMonth(parseInt(e.target.value) || 1)} className="tt-input" placeholder="Month" />
              <input type="number" min={1} max={31} value={day} onChange={(e) => setDay(parseInt(e.target.value) || 1)} className="tt-input" placeholder="Day" />
              <input type="number" min={0} max={23} value={hour} onChange={(e) => setHour(parseInt(e.target.value) || 0)} className="tt-input" placeholder="Hour" />
              <button className="tt-go-btn" onClick={handleCustomTravel}>Go</button>
            </div>
          </div>

          {/* Notable events */}
          <div className="tt-events">
            <h3 className="tt-events-title">Notable Events</h3>
            <div className="tt-events-grid">
              {NOTABLE_EVENTS.map((evt) => (
                <button key={evt.date} className="tt-event-card" onClick={() => handleTravel(evt.date)}>
                  <span className="tt-event-name">{evt.name}</span>
                  <span className="tt-event-desc">{evt.description}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="tt-note">
            ⚠️ Note: Constellation lines show modern IAU patterns. Historical cultures may have seen different patterns.
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
