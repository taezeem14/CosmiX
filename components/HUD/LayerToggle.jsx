'use client';
import useSkyStore from '../../store/skyStore';

const LAYERS = [
  { key: 'stars', label: 'Stars', icon: '⭐' },
  { key: 'constellations', label: 'Lines', icon: '✨' },
  { key: 'planets', label: 'Planets', icon: '🪐' },
  { key: 'satellites', label: 'Satellites', icon: '🛰️' },
  { key: 'milkyWay', label: 'Milky Way', icon: '🌌' },
  { key: 'grid', label: 'Grid', icon: '📐' },
];

export default function LayerToggle() {
  const { layers, toggleLayer } = useSkyStore();

  return (
    <div className="layer-toggle">
      {LAYERS.map(({ key, label, icon }) => (
        <button
          key={key}
          className={`layer-btn ${layers[key] ? 'active' : ''}`}
          onClick={() => toggleLayer(key)}
          title={`Toggle ${label}`}
          id={`layer-toggle-${key}`}
        >
          <span className="layer-icon">{icon}</span>
          <span className="layer-label">{label}</span>
        </button>
      ))}
    </div>
  );
}
