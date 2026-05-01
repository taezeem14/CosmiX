'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useSkyStore from '../../store/skyStore';

export default function PassPredictionModal({ isOpen, onClose }) {
  const { observer } = useSkyStore();
  const [passes, setPasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [satellite, setSatellite] = useState('ISS');

  useEffect(() => {
    if (isOpen) fetchPasses();
  }, [isOpen]);

  const fetchPasses = async () => {
    setLoading(true);
    try {
      const noradId = satellite === 'ISS' ? '25544' : '25544';
      const res = await fetch(`/api/satellites/passes?noradId=${noradId}&lat=${observer.latitude}&lon=${observer.longitude}&days=7`);
      const data = await res.json();
      setPasses(data.passes || []);
    } catch (e) {
      console.error('Failed to fetch passes:', e);
    } finally {
      setLoading(false);
    }
  };

  const requestNotification = (pass) => {
    if ('Notification' in window) {
      Notification.requestPermission().then(perm => {
        if (perm === 'granted') {
          const aosTime = new Date(pass.aos).getTime();
          const delay = aosTime - Date.now() - 300000; // 5 min before
          if (delay > 0) {
            setTimeout(() => {
              new Notification('CosmiX AI — Pass Alert! 🛰️', {
                body: `${satellite} pass in 5 minutes! Max elevation: ${pass.maxElevation}°`,
                icon: '/favicon.ico',
              });
            }, delay);
          }
          alert('Notification set! You\'ll be alerted 5 minutes before the pass.');
        }
      });
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
        <motion.div
          className="modal-content pass-modal"
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="modal-header">
            <h2 className="modal-title">🛰️ Satellite Pass Predictions</h2>
            <button className="modal-close" onClick={onClose}>✕</button>
          </div>

          <p className="modal-subtitle">Upcoming visible passes from {observer.name}</p>

          {loading ? (
            <div className="modal-loading">Loading passes...</div>
          ) : (
            <div className="pass-table-wrap">
              <table className="pass-table">
                <thead>
                  <tr>
                    <th>Date/Time</th>
                    <th>Max El.</th>
                    <th>Duration</th>
                    <th>Start Az</th>
                    <th>End Az</th>
                    <th>Mag</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {passes.map((pass, i) => (
                    <tr key={i} className="pass-row" onClick={() => {
                      const aosDate = new Date(pass.aos);
                      aosDate.setMinutes(aosDate.getMinutes() - 2);
                      useSkyStore.getState().setSimulationTime(aosDate);
                      onClose();
                    }}>
                      <td>{new Date(pass.aos).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</td>
                      <td className="pass-elevation">{pass.maxElevation}°</td>
                      <td>{Math.floor(pass.duration / 60)}m {pass.duration % 60}s</td>
                      <td>{pass.aosAzimuth}°</td>
                      <td>{pass.losAzimuth}°</td>
                      <td>{pass.magnitude}</td>
                      <td>
                        <button className="pass-notify-btn" onClick={(e) => { e.stopPropagation(); requestNotification(pass); }} title="Notify me">
                          🔔
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
