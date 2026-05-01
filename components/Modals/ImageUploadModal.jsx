'use client';
import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { identifyImage } from '../../lib/ai/explainClient';
import useSkyStore from '../../store/skyStore';

export default function ImageUploadModal({ isOpen, onClose }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleFile = (f) => {
    if (f && f.size > 5 * 1024 * 1024) {
      setError('Image too large. Maximum 5MB.');
      return;
    }
    setFile(f);
    setError(null);
    if (f) {
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target.result);
      reader.readAsDataURL(f);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const f = e.dataTransfer?.files?.[0];
    if (f) handleFile(f);
  };

  const analyze = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const data = await identifyImage(file);
      setResults(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
        <motion.div
          className="modal-content image-modal"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="modal-header">
            <h2 className="modal-title">📸 AI Sky Identification</h2>
            <button className="modal-close" onClick={onClose}>✕</button>
          </div>

          <div
            className="image-dropzone"
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            {preview ? (
              <img src={preview} alt="Preview" className="image-preview" />
            ) : (
              <div className="dropzone-text">
                <span className="dropzone-icon">🌌</span>
                <p>Drag & drop a night sky photo</p>
                <p className="dropzone-sub">or click to browse (JPEG/PNG/WEBP, max 5MB)</p>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              style={{ display: 'none' }}
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </div>

          {error && <div className="image-error">{error}</div>}

          {file && !results && (
            <button className="image-analyze-btn" onClick={analyze} disabled={loading}>
              {loading ? '⏳ Analyzing...' : '🔭 Identify Objects'}
            </button>
          )}

          {results && (
            <div className="image-results">
              <p className="image-scene">{results.scene_description}</p>
              <div className="image-objects">
                {results.objects?.map((obj, i) => (
                  <button
                    key={i}
                    className="image-object-item"
                    onClick={() => {
                      useSkyStore.getState().selectObject({ type: obj.type, name: obj.name, id: obj.name.toUpperCase() });
                      onClose();
                    }}
                  >
                    <span className="image-obj-name">{obj.name}</span>
                    <span className="image-obj-type">{obj.type}</span>
                    <span className="image-obj-confidence">{Math.round(obj.confidence * 100)}%</span>
                  </button>
                ))}
              </div>
              <button className="image-reset" onClick={() => { setFile(null); setPreview(null); setResults(null); }}>
                Upload Another
              </button>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
