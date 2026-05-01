'use client';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useSkyStore from '../../store/skyStore';
import useUserStore from '../../store/userStore';
import { formatRA, formatDec } from '../../lib/astronomy/coordinates';
import { streamExplanation } from '../../lib/ai/explainClient';

export default function ObjectPanel() {
  const { selectedObject, clearSelection } = useSkyStore();
  const { addToWatchlist, removeFromWatchlist, isInWatchlist } = useUserStore();
  const [aiMode, setAiMode] = useState('scientific');
  const [aiText, setAiText] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const abortRef = useRef(null);

  useEffect(() => {
    if (selectedObject) {
      generateExplanation(selectedObject, aiMode);
    }
    return () => { if (abortRef.current) abortRef.current.abort(); };
  }, [selectedObject]);

  const generateExplanation = async (obj, mode) => {
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setAiLoading(true);
    setAiText('');

    try {
      await streamExplanation(
        obj.type,
        obj,
        mode,
        (text) => setAiText(text),
        controller.signal
      );
    } catch (e) {
      if (e.name !== 'AbortError') {
        setAiText('Unable to generate explanation. Check your connection and API key configuration.');
      }
    } finally {
      setAiLoading(false);
    }
  };

  const toggleMode = () => {
    const newMode = aiMode === 'scientific' ? 'genz' : 'scientific';
    setAiMode(newMode);
    if (selectedObject) generateExplanation(selectedObject, newMode);
  };

  if (!selectedObject) return null;

  const obj = selectedObject;
  const inWatchlist = isInWatchlist(obj.id);
  const typeBadgeColor = obj.type === 'star' ? 'var(--accent-cyan)' : obj.type === 'planet' ? 'var(--planet-amber)' : obj.type === 'satellite' ? 'var(--satellite-green)' : 'var(--accent-violet)';

  return (
    <AnimatePresence>
      <motion.div
        key="object-panel"
        className="object-panel"
        initial={{ x: 400, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 400, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        {/* Header */}
        <div className="op-header">
          <div className="op-header-top">
            <span className="op-type-badge" style={{ background: typeBadgeColor }}>
              {obj.type?.toUpperCase()}
            </span>
            <button className="op-close" onClick={clearSelection}>✕</button>
          </div>
          <h2 className="op-name">{obj.symbol || ''} {obj.name}</h2>
          {obj.bayer && <p className="op-bayer">{obj.bayer}</p>}
        </div>

        {/* Stats */}
        <div className="op-stats">
          {obj.type === 'star' && <StarStats obj={obj} />}
          {obj.type === 'planet' && <PlanetStats obj={obj} />}
          {obj.type === 'constellation' && <ConstellationStats obj={obj} />}
          {obj.type === 'satellite' && <SatelliteStats obj={obj} />}
        </div>

        {/* AI Explanation */}
        <div className="op-ai">
          <div className="op-ai-header">
            <span className="op-ai-title">AI Explanation</span>
            <button className={`op-ai-mode ${aiMode}`} onClick={toggleMode}>
              {aiMode === 'scientific' ? '🔬 Scientific' : '😤 Gen Z'}
            </button>
          </div>
          <div className="op-ai-text">
            {aiLoading && !aiText && <div className="op-ai-loading"><span className="pulse">✦</span> Thinking...</div>}
            {aiText && <p className="ai-explanation">{aiText}</p>}
          </div>
          <button className="op-ai-regen" onClick={() => generateExplanation(obj, aiMode)}>
            ↻ Generate New Angle
          </button>
        </div>

        {/* Actions */}
        <div className="op-actions">
          <button
            className={`op-action-btn ${inWatchlist ? 'active' : ''}`}
            onClick={() => inWatchlist ? removeFromWatchlist(obj.id) : addToWatchlist(obj.id)}
          >
            {inWatchlist ? '★ Watching' : '☆ Watchlist'}
          </button>
          <button className="op-action-btn" onClick={() => {
            const url = `${window.location.origin}?obj=${encodeURIComponent(obj.id)}&time=${useSkyStore.getState().simulationTime.toISOString()}`;
            navigator.clipboard.writeText(url);
          }}>
            🔗 Share
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

function StatRow({ label, value }) {
  if (value === null || value === undefined) return null;
  return (
    <div className="stat-row">
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
    </div>
  );
}

function StarStats({ obj }) {
  return (
    <>
      {obj.hipId && <StatRow label="HIP ID" value={obj.hipId} />}
      <StatRow label="Right Ascension" value={formatRA(obj.ra)} />
      <StatRow label="Declination" value={formatDec(obj.dec)} />
      <StatRow label="Visual Magnitude" value={obj.magnitude?.toFixed(2)} />
      <StatRow label="Spectral Type" value={obj.spectralType} />
      <StatRow label="Temperature" value={obj.temperature ? `${obj.temperature.toLocaleString()} K` : null} />
      <StatRow label="B-V Color Index" value={obj.colorIndex?.toFixed(3)} />
      <StatRow label="Distance" value={obj.distanceLY ? `${obj.distanceLY.toFixed(1)} ly` : 'Unknown'} />
      {obj.altitude !== undefined && <StatRow label="Altitude" value={`${obj.altitude.toFixed(1)}°`} />}
      {obj.azimuth !== undefined && <StatRow label="Azimuth" value={`${obj.azimuth.toFixed(1)}°`} />}
    </>
  );
}

function PlanetStats({ obj }) {
  return (
    <>
      <StatRow label="Right Ascension" value={formatRA(obj.ra)} />
      <StatRow label="Declination" value={formatDec(obj.dec)} />
      <StatRow label="Altitude" value={`${obj.altitude?.toFixed(1)}°`} />
      <StatRow label="Azimuth" value={`${obj.azimuth?.toFixed(1)}°`} />
      <StatRow label="Distance" value={obj.distance ? `${obj.distance.toFixed(4)} AU` : null} />
      <StatRow label="Distance (km)" value={obj.distanceKm ? `${(obj.distanceKm).toLocaleString(undefined, {maximumFractionDigits: 0})} km` : null} />
      <StatRow label="Magnitude" value={obj.magnitude?.toFixed(1)} />
      <StatRow label="Phase" value={obj.phaseFraction ? `${(obj.phaseFraction * 100).toFixed(1)}%` : null} />
    </>
  );
}

function ConstellationStats({ obj }) {
  return (
    <>
      <StatRow label="Abbreviation" value={obj.abbreviation} />
      <StatRow label="Mythology" value="" />
      {obj.mythology && <p className="constellation-myth">{obj.mythology}</p>}
    </>
  );
}

function SatelliteStats({ obj }) {
  return (
    <>
      <StatRow label="NORAD ID" value={obj.noradId} />
      <StatRow label="Latitude" value={obj.latitude ? `${obj.latitude.toFixed(4)}°` : null} />
      <StatRow label="Longitude" value={obj.longitude ? `${obj.longitude.toFixed(4)}°` : null} />
      <StatRow label="Altitude" value={obj.altitude ? `${obj.altitude.toFixed(1)} km` : null} />
      <StatRow label="Velocity" value={obj.velocity ? `${obj.velocity.toFixed(2)} km/s` : null} />
    </>
  );
}
