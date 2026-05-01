'use client';
import { useState, useEffect, useRef, useMemo } from 'react';
import Fuse from 'fuse.js';
import useSkyStore from '../../store/skyStore';
import { createStarIndex } from '../../lib/astronomy/starCatalog';
import { CONSTELLATION_INDEX } from '../../lib/astronomy/constellations';
import { PLANET_BODIES } from '../../lib/astronomy/planets';

export default function SearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef(null);
  const [searchIndex, setSearchIndex] = useState([]);

  useEffect(() => {
    // Build search index
    const planetItems = PLANET_BODIES.map(name => ({
      type: 'planet', id: name.toUpperCase(), name, searchText: name,
    }));
    const constellationItems = CONSTELLATION_INDEX;

    // We'll add stars when catalog loads — for now use planet + constellation data
    setSearchIndex([...planetItems, ...constellationItems]);
  }, []);

  const fuse = useMemo(() => {
    return new Fuse(searchIndex, {
      keys: ['name', 'searchText', 'abbreviation'],
      threshold: 0.3,
      limit: 10,
    });
  }, [searchIndex]);

  const handleSearch = (value) => {
    setQuery(value);
    if (value.trim().length < 1) {
      setResults([]);
      setIsOpen(false);
      return;
    }
    const r = fuse.search(value).slice(0, 8);
    setResults(r.map(x => x.item));
    setIsOpen(true);
  };

  const handleSelect = (item) => {
    setQuery('');
    setIsOpen(false);
    useSkyStore.getState().selectObject(item);
  };

  return (
    <div className="search-bar-container">
      <div className="search-bar">
        <span className="search-icon">🔭</span>
        <input
          ref={inputRef}
          type="text"
          placeholder="Search stars, planets, constellations..."
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={() => query.length > 0 && setIsOpen(true)}
          onBlur={() => setTimeout(() => setIsOpen(false), 200)}
          className="search-input"
          id="search-input"
        />
        {query && (
          <button className="search-clear" onClick={() => { setQuery(''); setIsOpen(false); }}>✕</button>
        )}
      </div>
      {isOpen && results.length > 0 && (
        <div className="search-results">
          {results.map((item) => (
            <button
              key={item.id}
              className="search-result-item"
              onClick={() => handleSelect(item)}
            >
              <span className="search-result-type">{item.type === 'star' ? '⭐' : item.type === 'planet' ? '🪐' : item.type === 'constellation' ? '✨' : '🛰️'}</span>
              <span className="search-result-name">{item.name}</span>
              <span className="search-result-badge">{item.type.toUpperCase()}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
