'use client';
import { useState, useEffect, Suspense } from 'react';
import dynamic from 'next/dynamic';
import useSkyStore from '../store/skyStore';
import useUserStore from '../store/userStore';
import TopBar from '../components/HUD/TopBar';
import TimeControls from '../components/HUD/TimeControls';
import SearchBar from '../components/HUD/SearchBar';
import LayerToggle from '../components/HUD/LayerToggle';
import ObjectPanel from '../components/Panels/ObjectPanel';
import XPBar from '../components/Panels/XPBar';
import AchievementToast from '../components/Panels/AchievementToast';
import LocationModal from '../components/Modals/LocationModal';

// Lazy-load heavy modals
const PassPredictionModal = dynamic(() => import('../components/Modals/PassPredictionModal'), { ssr: false });
const ImageUploadModal = dynamic(() => import('../components/Modals/ImageUploadModal'), { ssr: false });
const TimeTravelModal = dynamic(() => import('../components/Modals/TimeTravel'), { ssr: false });

// SkyCanvas must be client-only (Three.js)
const SkyCanvas = dynamic(() => import('../components/SkyCanvas'), {
  ssr: false,
  loading: () => (
    <div className="sky-loading">
      <div className="sky-loading-inner">
        <div className="loading-star">✦</div>
        <h1 className="loading-title">CosmiX AI</h1>
        <p className="loading-subtitle">Initializing the universe...</p>
        <div className="loading-bar"><div className="loading-bar-fill" /></div>
      </div>
    </div>
  ),
});

export default function HomePage() {
  const [showLocation, setShowLocation] = useState(false);
  const [showPasses, setShowPasses] = useState(false);
  const [showImageUpload, setShowImageUpload] = useState(false);
  const [showTimeTravel, setShowTimeTravel] = useState(false);
  const { locationGranted, isTimeTraveling } = useSkyStore();

  // Show location modal on first load
  useEffect(() => {
    if (!locationGranted) {
      const timer = setTimeout(() => setShowLocation(true), 1500);
      return () => clearTimeout(timer);
    }
  }, [locationGranted]);

  // Track session
  useEffect(() => {
    const isNewDay = useUserStore.getState().incrementSession();
    if (isNewDay) {
      useUserStore.getState().addXP(20, 'Daily check-in');
    }

    // Track time spent
    const interval = setInterval(() => {
      useUserStore.getState().addTimeSpent(10000);
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  // Listen for time travel event from TimeControls
  useEffect(() => {
    const handler = () => setShowTimeTravel(true);
    window.addEventListener('openTimeTravel', handler);
    return () => window.removeEventListener('openTimeTravel', handler);
  }, []);

  // Parse URL params for shared objects
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const objId = params.get('obj');
    const time = params.get('time');
    if (time) {
      useSkyStore.getState().setSimulationTime(new Date(time));
    }
    if (objId) {
      useSkyStore.getState().selectObject({ type: 'unknown', id: objId, name: decodeURIComponent(objId) });
    }
  }, []);

  return (
    <main className={`app-container ${isTimeTraveling ? 'time-travel-mode' : ''}`}>
      {/* 3D Sky Canvas */}
      <SkyCanvas />

      {/* HUD Overlay */}
      <div className="hud-overlay">
        <TopBar />

        <div className="hud-left">
          <SearchBar />
          <LayerToggle />

          <div className="hud-tools">
            <button className="tool-btn" onClick={() => setShowPasses(true)} title="Satellite Passes">
              🛰️ <span>Passes</span>
            </button>
            <button className="tool-btn" onClick={() => setShowImageUpload(true)} title="AI Sky ID">
              📸 <span>Sky ID</span>
            </button>
            <button className="tool-btn" onClick={() => setShowLocation(true)} title="Change Location">
              📍 <span>Location</span>
            </button>
          </div>
        </div>

        <div className="hud-bottom">
          <TimeControls />
          <XPBar />
        </div>

        <ObjectPanel />
        <AchievementToast />
      </div>

      {/* Modals */}
      <LocationModal isOpen={showLocation} onClose={() => setShowLocation(false)} />
      <PassPredictionModal isOpen={showPasses} onClose={() => setShowPasses(false)} />
      <ImageUploadModal isOpen={showImageUpload} onClose={() => setShowImageUpload(false)} />
      <TimeTravelModal isOpen={showTimeTravel} onClose={() => setShowTimeTravel(false)} />
    </main>
  );
}
