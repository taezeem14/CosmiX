'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useSkyStore from '../../store/skyStore';

export default function LocationModal({ isOpen, onClose }) {
  const { setObserver, setLocationGranted } = useSkyStore();
  const [lat, setLat] = useState('');
  const [lon, setLon] = useState('');
  const [loading, setLoading] = useState(false);

  const useGPS = async () => {
    setLoading(true);
    try {
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000 });
      });
      setObserver({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        name: `${position.coords.latitude.toFixed(2)}°, ${position.coords.longitude.toFixed(2)}°`,
      });
      setLocationGranted(true);
      onClose();
    } catch (e) {
      alert('Location access denied. Please enter coordinates manually.');
    } finally {
      setLoading(false);
    }
  };

  const useManual = () => {
    const latNum = parseFloat(lat);
    const lonNum = parseFloat(lon);
    if (isNaN(latNum) || isNaN(lonNum)) {
      alert('Please enter valid coordinates.');
      return;
    }
    setObserver({ latitude: latNum, longitude: lonNum, name: `${latNum.toFixed(2)}°, ${lonNum.toFixed(2)}°` });
    setLocationGranted(true);
    onClose();
  };

  const presets = [
    { name: 'New York', lat: 40.7128, lon: -74.006 },
    { name: 'London', lat: 51.5074, lon: -0.1278 },
    { name: 'Tokyo', lat: 35.6762, lon: 139.6503 },
    { name: 'Sydney', lat: -33.8688, lon: 151.2093 },
    { name: 'Delhi', lat: 28.6139, lon: 77.2090 },
    { name: 'São Paulo', lat: -23.5505, lon: -46.6333 },
  ];

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <motion.div
          className="modal-content location-modal"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        >
          <h2 className="modal-title">📍 Set Your Location</h2>
          <p className="modal-subtitle">CosmiX AI needs your location to show the sky above you</p>

          <button className="location-gps-btn" onClick={useGPS} disabled={loading}>
            {loading ? '⏳ Getting location...' : '🌍 Use My Location (GPS)'}
          </button>

          <div className="location-divider"><span>or enter manually</span></div>

          <div className="location-inputs">
            <input type="number" placeholder="Latitude (e.g. 40.71)" value={lat} onChange={(e) => setLat(e.target.value)} className="location-input" step="any" />
            <input type="number" placeholder="Longitude (e.g. -74.00)" value={lon} onChange={(e) => setLon(e.target.value)} className="location-input" step="any" />
            <button className="location-manual-btn" onClick={useManual}>Set Location</button>
          </div>

          <div className="location-presets">
            <p className="preset-label">Quick presets:</p>
            <div className="preset-grid">
              {presets.map(p => (
                <button key={p.name} className="preset-btn" onClick={() => {
                  setObserver({ latitude: p.lat, longitude: p.lon, name: p.name });
                  setLocationGranted(true);
                  onClose();
                }}>
                  {p.name}
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
