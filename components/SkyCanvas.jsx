'use client';
import { useRef, useEffect, useCallback, memo } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass';
import useSkyStore from '../store/skyStore';
import useUserStore from '../store/userStore';
import { loadStarCatalog, STAR_NAMES, estimateSpectralType } from '../lib/astronomy/starCatalog';
import { CONSTELLATION_DATA } from '../lib/astronomy/constellations';
import { computePlanetPositions } from '../lib/astronomy/planets';
import { computeLST, equatorialToHorizontal, horizontalToCartesian, bvToTemperature, parallaxToLightYears } from '../lib/astronomy/coordinates';
import { checkAchievements } from '../lib/gamification/achievements';
import { XP_EVENTS } from '../lib/gamification/xpSystem';

const RADIUS = 400;

const SkyCanvas = memo(function SkyCanvas() {
  const containerRef = useRef(null);
  const rendererRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const composerRef = useRef(null);
  const controlsRef = useRef(null);
  const starPointsRef = useRef(null);
  const starDataRef = useRef(null);
  const planetMeshesRef = useRef({});
  const constellationLinesRef = useRef(null);
  const gridRef = useRef(null);
  const clockRef = useRef(new THREE.Clock());
  const raycasterRef = useRef(new THREE.Raycaster());
  const mouseRef = useRef(new THREE.Vector2());
  const selectionRingRef = useRef(null);
  const labelsRef = useRef([]);
  const animFrameRef = useRef(null);

  const initScene = useCallback(() => {
    if (!containerRef.current) return;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000005);
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 0, 0.001);
    cameraRef.current = camera;

    // Controls — rotation only
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.rotateSpeed = -0.3;
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controlsRef.current = controls;

    // Sky Dome
    const skyGeo = new THREE.SphereGeometry(RADIUS + 50, 64, 64);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: { time: { value: 0 } },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        void main() {
          vec3 deepNavy = vec3(0.02, 0.04, 0.10);
          vec3 black = vec3(0.0, 0.0, 0.02);
          float elevation = vUv.y;
          float horizonGlow = smoothstep(0.0, 0.3, elevation);
          vec3 skyColor = mix(deepNavy, black, horizonGlow);
          float scatterBand = exp(-pow((elevation - 0.05) * 10.0, 2.0));
          skyColor += vec3(0.02, 0.03, 0.06) * scatterBand;
          gl_FragColor = vec4(skyColor, 1.0);
        }
      `,
    });
    scene.add(new THREE.Mesh(skyGeo, skyMat));

    // Milky Way band (procedural)
    createMilkyWay(scene);

    // Horizon circle
    createHorizonGrid(scene);

    // Post-processing
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.8, 0.4, 0.2);
    composer.addPass(bloom);
    composerRef.current = composer;

    // Selection ring
    const ringGeo = new THREE.RingGeometry(3, 4, 32);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x00D4FF, side: THREE.DoubleSide, transparent: true, opacity: 0.7 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.visible = false;
    scene.add(ring);
    selectionRingRef.current = ring;

    // Handle resize
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      composer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    // Mouse click handler
    const onClick = (e) => handleClick(e);
    renderer.domElement.addEventListener('click', onClick);

    return () => {
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('click', onClick);
      renderer.dispose();
      if (containerRef.current && renderer.domElement.parentNode === containerRef.current) {
        containerRef.current.removeChild(renderer.domElement);
      }
    };
  }, []);

  function createMilkyWay(scene) {
    const mwGeo = new THREE.SphereGeometry(RADIUS - 10, 64, 32);
    const mwMat = new THREE.ShaderMaterial({
      transparent: true,
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {},
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vPos;
        void main() {
          vUv = uv;
          vPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        varying vec3 vPos;
        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
        float noise(vec2 p) {
          vec2 i = floor(p); vec2 f = fract(p);
          f = f*f*(3.0-2.0*f);
          return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y);
        }
        float fbm(vec2 p) {
          float f = 0.0; float w = 0.5;
          for(int i=0;i<5;i++) { f += w*noise(p); p*=2.0; w*=0.5; }
          return f;
        }
        void main() {
          // Galactic plane band
          float galLat = asin(vPos.y / length(vPos));
          float band = exp(-galLat * galLat * 8.0);
          float n = fbm(vUv * 20.0);
          float alpha = band * n * 0.3;
          vec3 color = mix(vec3(0.6,0.5,0.4), vec3(0.7,0.8,1.0), n);
          gl_FragColor = vec4(color, alpha * 0.4);
        }
      `,
    });
    scene.add(new THREE.Mesh(mwGeo, mwMat));
  }

  function createHorizonGrid(scene) {
    // Horizon circle
    const pts = [];
    for (let i = 0; i <= 360; i++) {
      const a = (i * Math.PI) / 180;
      pts.push(new THREE.Vector3(RADIUS * Math.sin(a), 0, -RADIUS * Math.cos(a)));
    }
    const horizonGeo = new THREE.BufferGeometry().setFromPoints(pts);
    const horizonMat = new THREE.LineBasicMaterial({ color: 0x1a3a5c, transparent: true, opacity: 0.4 });
    scene.add(new THREE.Line(horizonGeo, horizonMat));

    // Cardinal direction labels
    const directions = [
      { label: 'N', az: 0 }, { label: 'E', az: 90 },
      { label: 'S', az: 180 }, { label: 'W', az: 270 },
      { label: 'NE', az: 45 }, { label: 'SE', az: 135 },
      { label: 'SW', az: 225 }, { label: 'NW', az: 315 },
    ];

    directions.forEach(({ label, az }) => {
      const canvas = document.createElement('canvas');
      canvas.width = 64; canvas.height = 32;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = label.length === 1 ? '#00D4FF' : '#4a7a9c';
      ctx.font = label.length === 1 ? 'bold 24px Space Grotesk, sans-serif' : '16px Space Grotesk, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 32, 16);

      const texture = new THREE.CanvasTexture(canvas);
      const spriteMat = new THREE.SpriteMaterial({ map: texture, transparent: true, opacity: 0.8 });
      const sprite = new THREE.Sprite(spriteMat);
      const r = RADIUS - 20;
      const azRad = (az * Math.PI) / 180;
      sprite.position.set(r * Math.sin(azRad), -5, -r * Math.cos(azRad));
      sprite.scale.set(20, 10, 1);
      scene.add(sprite);
    });

    // Altitude grid lines at 30° and 60°
    [30, 60].forEach((alt) => {
      const gridPts = [];
      for (let i = 0; i <= 360; i++) {
        const az = (i * Math.PI) / 180;
        const altRad = (alt * Math.PI) / 180;
        const r = RADIUS;
        gridPts.push(new THREE.Vector3(
          r * Math.cos(altRad) * Math.sin(az),
          r * Math.sin(altRad),
          -r * Math.cos(altRad) * Math.cos(az)
        ));
      }
      const gridGeo = new THREE.BufferGeometry().setFromPoints(gridPts);
      const gridMat = new THREE.LineDashedMaterial({ color: 0x1a3a5c, transparent: true, opacity: 0.15, dashSize: 5, gapSize: 5 });
      const gridLine = new THREE.Line(gridGeo, gridMat);
      gridLine.computeLineDistances();
      scene.add(gridLine);
    });

    gridRef.current = true;
  }

  function handleClick(e) {
    if (!rendererRef.current || !cameraRef.current || !sceneRef.current) return;

    const rect = rendererRef.current.domElement.getBoundingClientRect();
    mouseRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouseRef.current.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    const raycaster = raycasterRef.current;
    raycaster.setFromCamera(mouseRef.current, cameraRef.current);
    raycaster.params.Points.threshold = 5;

    // Check planets first (spheres)
    const planetMeshes = Object.values(planetMeshesRef.current).filter(Boolean);
    const planetHits = raycaster.intersectObjects(planetMeshes);
    if (planetHits.length > 0) {
      const planetObj = planetHits[0].object;
      if (planetObj.userData?.planetData) {
        selectObjectHandler(planetObj.userData.planetData);
        return;
      }
    }

    // Check stars
    if (starPointsRef.current && starDataRef.current) {
      raycaster.params.Points.threshold = 8;
      const starHits = raycaster.intersectObject(starPointsRef.current);
      if (starHits.length > 0) {
        const idx = starHits[0].index;
        const star = starDataRef.current.stars[idx];
        if (star) {
          selectObjectHandler({
            type: 'star',
            id: `HIP${star.hipId}`,
            name: star.name || `HIP ${star.hipId}`,
            bayer: star.bayer,
            hipId: star.hipId,
            ra: star.ra,
            dec: star.dec,
            magnitude: star.magnitude,
            colorIndex: star.colorIndex,
            parallax: star.parallax,
            spectralType: estimateSpectralType(star.colorIndex),
            temperature: bvToTemperature(star.colorIndex),
            distanceLY: parallaxToLightYears(star.parallax),
          });
          return;
        }
      }
    }
  }

  function selectObjectHandler(obj) {
    useSkyStore.getState().selectObject(obj);

    // Gamification
    const userStore = useUserStore;
    const isNew = userStore.getState().discoverObject(obj.id);

    if (isNew) {
      if (obj.type === 'star') {
        const xpEvent = obj.name && STAR_NAMES[obj.hipId] ? XP_EVENTS.CLICK_NAMED_STAR : XP_EVENTS.CLICK_STAR_FIRST;
        userStore.getState().addXP(xpEvent.xp, xpEvent.reason);
      } else if (obj.type === 'planet') {
        userStore.getState().addXP(XP_EVENTS.CLICK_PLANET_FIRST.xp, XP_EVENTS.CLICK_PLANET_FIRST.reason);
      }
    }

    checkAchievements(userStore);

    // Move selection ring
    if (selectionRingRef.current && obj.altitude !== undefined) {
      const pos = horizontalToCartesian(obj.altitude, obj.azimuth, RADIUS - 5);
      selectionRingRef.current.position.set(pos.x, pos.y, pos.z);
      selectionRingRef.current.lookAt(0, 0, 0);
      selectionRingRef.current.visible = true;
    }
  }

  const updateStars = useCallback((starData, lst, latitude) => {
    if (!sceneRef.current || !starData) return;

    const { stars, magnitudes, colorIndices, starCount } = starData;
    const positions = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
      const { altitude, azimuth } = equatorialToHorizontal(stars[i].ra, stars[i].dec, latitude, lst);
      const pos = horizontalToCartesian(altitude, azimuth, RADIUS);
      positions[i * 3] = pos.x;
      positions[i * 3 + 1] = pos.y;
      positions[i * 3 + 2] = pos.z;
    }

    if (!starPointsRef.current) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('magnitude', new THREE.BufferAttribute(magnitudes, 1));
      geometry.setAttribute('colorIndex', new THREE.BufferAttribute(colorIndices, 1));

      const material = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          time: { value: 0 },
          pixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
        },
        vertexShader: `
          attribute float magnitude;
          attribute float colorIndex;
          uniform float time;
          uniform float pixelRatio;
          varying vec3 vColor;
          varying float vMagnitude;
          vec3 bvToRgb(float bv) {
            float t = clamp(bv, -0.4, 2.0);
            vec3 color;
            color.r = 0.92 + 0.08 * t;
            color.g = 0.89 - 0.18 * abs(t - 0.3);
            color.b = 1.0 - clamp(t * 0.8, 0.0, 0.6);
            return clamp(color, 0.0, 1.0);
          }
          void main() {
            vColor = bvToRgb(colorIndex);
            vMagnitude = magnitude;
            float size = clamp((6.5 - magnitude) * 2.0, 0.5, 12.0) * pixelRatio;
            if (magnitude < 2.5) {
              size += sin(time * 3.0 + position.x * 100.0) * 0.3;
            }
            gl_PointSize = size;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          varying vec3 vColor;
          varying float vMagnitude;
          void main() {
            vec2 uv = gl_PointCoord - 0.5;
            float dist = length(uv);
            if (dist > 0.5) discard;
            float alpha = 1.0 - smoothstep(0.1, 0.5, dist);
            if (vMagnitude < 2.0) {
              float spike = max(0.0, 1.0 - abs(uv.x) * 20.0) * max(0.0, 1.0 - abs(uv.y) * 20.0);
              alpha = max(alpha, spike * 0.4);
            }
            gl_FragColor = vec4(vColor * (1.0 + max(0.0, 1.0 - vMagnitude) * 0.5), alpha);
          }
        `,
      });

      const points = new THREE.Points(geometry, material);
      sceneRef.current.add(points);
      starPointsRef.current = points;
    } else {
      starPointsRef.current.geometry.attributes.position.array.set(positions);
      starPointsRef.current.geometry.attributes.position.needsUpdate = true;
    }
  }, []);

  const updatePlanets = useCallback((planets) => {
    if (!sceneRef.current) return;

    planets.forEach((planet) => {
      const pos = horizontalToCartesian(planet.altitude, planet.azimuth, RADIUS - 20);

      if (!planetMeshesRef.current[planet.name]) {
        const size = Math.max(2, planet.renderSize * 100);
        const geo = new THREE.SphereGeometry(size, 16, 16);
        const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(planet.color) });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.userData.planetData = planet;
        sceneRef.current.add(mesh);
        planetMeshesRef.current[planet.name] = mesh;

        // Label
        const canvas = document.createElement('canvas');
        canvas.width = 128; canvas.height = 32;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = planet.color;
        ctx.font = '18px Space Grotesk, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${planet.symbol} ${planet.name}`, 64, 22);
        const tex = new THREE.CanvasTexture(canvas);
        const spMat = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.9 });
        const sprite = new THREE.Sprite(spMat);
        sprite.scale.set(30, 8, 1);
        mesh.add(sprite);
        sprite.position.set(0, size + 5, 0);
      }

      const mesh = planetMeshesRef.current[planet.name];
      mesh.position.set(pos.x, pos.y, pos.z);
      mesh.userData.planetData = { ...planet };
    });
  }, []);

  const updateConstellations = useCallback((lst, latitude) => {
    if (!sceneRef.current || !starDataRef.current) return;

    // Remove old constellation lines
    if (constellationLinesRef.current) {
      sceneRef.current.remove(constellationLinesRef.current);
      constellationLinesRef.current.geometry?.dispose();
      constellationLinesRef.current.material?.dispose();
    }

    const starMap = {};
    starDataRef.current.stars.forEach((s) => {
      starMap[s.hipId] = s;
    });

    const linePoints = [];

    CONSTELLATION_DATA.forEach((c) => {
      c.lines.forEach(([hip1, hip2]) => {
        const s1 = starMap[hip1];
        const s2 = starMap[hip2];
        if (s1 && s2) {
          const { altitude: a1, azimuth: az1 } = equatorialToHorizontal(s1.ra, s1.dec, latitude, lst);
          const { altitude: a2, azimuth: az2 } = equatorialToHorizontal(s2.ra, s2.dec, latitude, lst);
          const p1 = horizontalToCartesian(a1, az1, RADIUS - 2);
          const p2 = horizontalToCartesian(a2, az2, RADIUS - 2);
          linePoints.push(new THREE.Vector3(p1.x, p1.y, p1.z));
          linePoints.push(new THREE.Vector3(p2.x, p2.y, p2.z));
        }
      });
    });

    if (linePoints.length > 0) {
      const geo = new THREE.BufferGeometry().setFromPoints(linePoints);
      const mat = new THREE.LineBasicMaterial({ color: 0x00D4FF, transparent: true, opacity: 0.25 });
      const lines = new THREE.LineSegments(geo, mat);
      sceneRef.current.add(lines);
      constellationLinesRef.current = lines;
    }
  }, []);

  // Main init and render loop
  useEffect(() => {
    const cleanup = initScene();

    let starData = null;

    // Load stars
    loadStarCatalog().then((data) => {
      starData = data;
      starDataRef.current = data;
      useSkyStore.getState().setStarsLoaded(true);
    });

    // Render loop
    const animate = () => {
      animFrameRef.current = requestAnimationFrame(animate);

      const delta = clockRef.current.getDelta();
      const elapsed = clockRef.current.getElapsedTime();

      // Advance simulation time
      useSkyStore.getState().advanceTime(delta * 1000);

      const { simulationTime, observer, layers } = useSkyStore.getState();
      const lst = computeLST(simulationTime, observer.longitude);

      // Update controls
      if (controlsRef.current) controlsRef.current.update();

      // Update star positions
      if (starData && layers.stars) {
        updateStars(starData, lst, observer.latitude);
        if (starPointsRef.current) {
          starPointsRef.current.material.uniforms.time.value = elapsed;
          starPointsRef.current.visible = true;
        }
      } else if (starPointsRef.current) {
        starPointsRef.current.visible = false;
      }

      // Update planets
      if (layers.planets) {
        const planets = computePlanetPositions(simulationTime, observer.latitude, observer.longitude);
        updatePlanets(planets);
        Object.values(planetMeshesRef.current).forEach((m) => { if (m) m.visible = true; });
      } else {
        Object.values(planetMeshesRef.current).forEach((m) => { if (m) m.visible = false; });
      }

      // Update constellations
      if (layers.constellations && starData) {
        updateConstellations(lst, observer.latitude);
        if (constellationLinesRef.current) constellationLinesRef.current.visible = true;
      } else if (constellationLinesRef.current) {
        constellationLinesRef.current.visible = false;
      }

      // Selection ring animation
      if (selectionRingRef.current && selectionRingRef.current.visible) {
        selectionRingRef.current.material.opacity = 0.5 + Math.sin(elapsed * 3) * 0.3;
        selectionRingRef.current.rotation.z = elapsed * 0.5;
      }

      // Render
      if (composerRef.current) {
        composerRef.current.render();
      }
    };

    animate();

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (cleanup) cleanup();
    };
  }, [initScene, updateStars, updatePlanets, updateConstellations]);

  return (
    <div
      ref={containerRef}
      id="sky-canvas-container"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 0,
        cursor: 'grab',
      }}
    />
  );
});

export default SkyCanvas;
