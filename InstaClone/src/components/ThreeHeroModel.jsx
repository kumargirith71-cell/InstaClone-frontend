import { useEffect, useRef } from 'react';
import {
  AmbientLight,
  DirectionalLight,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PointLight,
  Scene,
  SphereGeometry,
  TorusGeometry,
  TorusKnotGeometry,
  WebGLRenderer,
} from 'three';

const MAX_PIXEL_RATIO = 1.5;

/**
 * Interactive 3D Three.js centerpiece sculpture:
 * A sleek white & royal-blue TorusKnot core surrounded by orbiting
 * glass spheres and a wireframe orbital ring. Responds to mouse hover,
 * pauses when tab is hidden, and respects prefers-reduced-motion.
 */
export function ThreeHeroModel({ width = 320, height = 320 }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const scene = new Scene();
    const camera = new PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 6.2;

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Studio Lighting
    const ambient = new AmbientLight(0xffffff, 1.0);
    scene.add(ambient);

    const keyLight = new DirectionalLight(0x2563eb, 2.8);
    keyLight.position.set(5, 6, 6);
    scene.add(keyLight);

    const rimLight = new DirectionalLight(0x38bdf8, 2.2);
    rimLight.position.set(-6, -4, 4);
    scene.add(rimLight);

    const topLight = new PointLight(0xffffff, 2.0, 20);
    topLight.position.set(0, 4, 4);
    scene.add(topLight);

    const modelGroup = new Group();
    scene.add(modelGroup);

    // Main 3D TorusKnot Sculpture (Royal Blue Glossy, compact & subtle opacity)
    const knotGeo = new TorusKnotGeometry(0.85, 0.26, 128, 24);
    const knotMat = new MeshPhysicalMaterial({
      color: 0x2563eb,
      roughness: 0.15,
      metalness: 0.25,
      transparent: true,
      opacity: 0.68,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    });
    const knotMesh = new Mesh(knotGeo, knotMat);
    modelGroup.add(knotMesh);

    // Outer Wireframe Halo Ring
    const ringGeo = new TorusGeometry(1.55, 0.025, 16, 80);
    const ringMat = new MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.28,
    });
    const ringMesh = new Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 3;
    modelGroup.add(ringMesh);

    // Second tilted ring
    const ring2Geo = new TorusGeometry(1.75, 0.015, 12, 80);
    const ring2Mat = new MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.34,
    });
    const ring2Mesh = new Mesh(ring2Geo, ring2Mat);
    ring2Mesh.rotation.y = Math.PI / 4;
    ring2Mesh.rotation.x = -Math.PI / 4;
    modelGroup.add(ring2Mesh);

    // Orbiting White & Sky-Blue Satellites
    const satGeo = new SphereGeometry(0.12, 24, 24);
    const whiteSatMat = new MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.1,
      metalness: 0.1,
      transparent: true,
      opacity: 0.72,
      clearcoat: 1.0,
    });
    const blueSatMat = new MeshPhysicalMaterial({
      color: 0x38bdf8,
      roughness: 0.15,
      metalness: 0.2,
      transparent: true,
      opacity: 0.72,
      clearcoat: 1.0,
    });

    const sat1 = new Mesh(satGeo, whiteSatMat);
    const sat2 = new Mesh(satGeo, blueSatMat);
    const sat3 = new Mesh(satGeo, whiteSatMat);
    sat3.scale.setScalar(0.75);
    modelGroup.add(sat1, sat2, sat3);

    const motionQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    let prefersReducedMotion = Boolean(motionQuery?.matches);

    // Hover interaction
    const pointer = { x: 0, y: 0, hovered: false };
    const onMove = (e) => {
      if (prefersReducedMotion) return;
      const rect = container.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.y = -((e.clientY - rect.top) / rect.height - 0.5) * 2;
      pointer.hovered = true;
    };
    const onLeave = () => {
      pointer.hovered = false;
    };
    container.addEventListener('mousemove', onMove, { passive: true });
    container.addEventListener('mouseleave', onLeave);

    let animId = null;
    let disposed = false;
    let elapsed = 0;
    let lastFrameTime = null;

    const updateScene = (t, frameScale = 1) => {
      knotMesh.rotation.x = t * 0.45;
      knotMesh.rotation.y = t * 0.6;

      ringMesh.rotation.z = t * 0.35;
      ring2Mesh.rotation.z = -t * 0.25;

      // Orbit satellites (tighter orbital radius)
      sat1.position.set(Math.cos(t * 1.1) * 1.55, Math.sin(t * 1.1) * 0.85, Math.sin(t * 1.1) * 1.0);
      sat2.position.set(Math.cos(t * 0.9 + 2.2) * 1.75, Math.sin(t * 0.9 + 2.2) * -0.95, Math.cos(t * 0.9) * 0.85);
      sat3.position.set(Math.sin(t * 1.3 + 4.1) * 1.35, Math.cos(t * 1.3 + 4.1) * 1.35, Math.cos(t * 1.3) * 0.65);

      const targetX = pointer.hovered ? pointer.y * 0.45 : Math.sin(t * 0.4) * 0.1;
      const targetY = pointer.hovered ? pointer.x * 0.55 : Math.cos(t * 0.4) * 0.1;
      const lerpFactor = 1 - Math.pow(1 - 0.08, frameScale);
      modelGroup.rotation.x += (targetX - modelGroup.rotation.x) * lerpFactor;
      modelGroup.rotation.y += (targetY - modelGroup.rotation.y) * lerpFactor;
    };

    const renderStaticFrame = () => {
      if (disposed) return;
      updateScene(elapsed, 1);
      renderer.render(scene, camera);
    };

    const stopLoop = () => {
      if (animId !== null) {
        cancelAnimationFrame(animId);
        animId = null;
      }
      lastFrameTime = null;
    };

    const animate = (now) => {
      if (disposed || document.visibilityState === 'hidden' || prefersReducedMotion) {
        animId = null;
        lastFrameTime = null;
        return;
      }

      if (lastFrameTime === null) {
        lastFrameTime = now;
      }
      const delta = Math.min(Math.max((now - lastFrameTime) / 1000, 0), 0.1);
      lastFrameTime = now;
      elapsed += delta;
      const frameScale = delta > 0 ? delta * 60 : 1;

      updateScene(elapsed, frameScale);
      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    const startLoop = () => {
      if (disposed || animId !== null) return;
      if (document.visibilityState === 'hidden' || prefersReducedMotion) return;
      lastFrameTime = null;
      animId = requestAnimationFrame(animate);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        stopLoop();
      } else if (prefersReducedMotion) {
        renderStaticFrame();
      } else {
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const handleMotionChange = (event) => {
      prefersReducedMotion = event.matches;
      if (prefersReducedMotion) {
        stopLoop();
        renderStaticFrame();
      } else if (document.visibilityState !== 'hidden') {
        startLoop();
      }
    };
    if (motionQuery?.addEventListener) {
      motionQuery.addEventListener('change', handleMotionChange);
    }

    if (prefersReducedMotion || document.visibilityState === 'hidden') {
      renderStaticFrame();
    } else {
      startLoop();
    }

    return () => {
      disposed = true;
      stopLoop();
      container.removeEventListener('mousemove', onMove);
      container.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (motionQuery?.removeEventListener) {
        motionQuery.removeEventListener('change', handleMotionChange);
      }
      knotGeo.dispose();
      knotMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      satGeo.dispose();
      whiteSatMat.dispose();
      blueSatMat.dispose();
      scene.clear();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [width, height]);

  return (
    <div
      ref={mountRef}
      style={{
        width: `${width}px`,
        height: `${height}px`,
        cursor: 'grab',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    />
  );
}

export default ThreeHeroModel;
