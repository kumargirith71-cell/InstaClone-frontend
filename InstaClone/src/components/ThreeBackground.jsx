import { useEffect, useRef } from 'react';
import {
  AmbientLight,
  BufferAttribute,
  BufferGeometry,
  DirectionalLight,
  Group,
  IcosahedronGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OctahedronGeometry,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  TorusGeometry,
  TorusKnotGeometry,
  WebGLRenderer,
} from 'three';
import { useApp } from '../context/AppContext';

const MAX_PIXEL_RATIO = 1.5;

/**
 * Full-viewport ambient Three.js 3D background with floating geometric
 * white & royal-blue crystals, torus rings, and a subtle particle field.
 * Purely visual (pointer-events: none); pauses when tab is hidden and
 * respects prefers-reduced-motion.
 */
export function ThreeBackground() {
  const containerRef = useRef(null);
  const { theme } = useApp();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isLight = theme !== 'dark';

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
    const camera = new PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.z = 16;

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Lighting for crisp white & blue 3D shading
    const ambientLight = new AmbientLight(0xffffff, isLight ? 1.1 : 0.7);
    scene.add(ambientLight);

    const dirLight1 = new DirectionalLight(0x2563eb, isLight ? 1.8 : 2.2);
    dirLight1.position.set(10, 12, 10);
    scene.add(dirLight1);

    const dirLight2 = new DirectionalLight(0x38bdf8, isLight ? 1.4 : 1.6);
    dirLight2.position.set(-10, -8, 8);
    scene.add(dirLight2);

    // Group for mouse parallax
    const rootGroup = new Group();
    scene.add(rootGroup);

    // Materials (MeshStandardMaterial avoids expensive multi-pass clearcoat shaders on ambient crystals)
    const blueCrystalMat = new MeshStandardMaterial({
      color: isLight ? 0x3b82f6 : 0x2563eb,
      roughness: 0.18,
      metalness: 0.1,
      transparent: true,
      opacity: isLight ? 0.1 : 0.14,
    });

    const skyWireMat = new MeshBasicMaterial({
      color: isLight ? 0x2563eb : 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: isLight ? 0.08 : 0.12,
    });

    const whiteGlassMat = new MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.12,
      metalness: 0.05,
      transparent: true,
      opacity: isLight ? 0.18 : 0.08,
    });

    // Floating 3D Geometric Models (compact dimensions)
    const shapes = [];
    const configs = [
      { type: 'ico', pos: [-9.5, 4.5, -2], scale: 0.95, speed: [0.004, 0.006], mat: blueCrystalMat },
      { type: 'torus', pos: [9.2, -3.8, -3], scale: 0.85, speed: [0.005, -0.004], mat: skyWireMat },
      { type: 'octa', pos: [8.8, 5.2, -4], scale: 0.72, speed: [-0.004, 0.005], mat: whiteGlassMat },
      { type: 'ico', pos: [-8.5, -5.0, -3.5], scale: 0.7, speed: [0.003, -0.005], mat: skyWireMat },
      { type: 'torusKnot', pos: [0.5, 6.2, -6], scale: 0.52, speed: [0.003, 0.004], mat: blueCrystalMat },
      { type: 'octa', pos: [-2.5, -6.5, -5], scale: 0.62, speed: [-0.005, 0.003], mat: blueCrystalMat },
    ];

    configs.forEach((cfg, idx) => {
      let geo;
      if (cfg.type === 'ico') geo = new IcosahedronGeometry(1, 0);
      else if (cfg.type === 'torus') geo = new TorusGeometry(1, 0.28, 16, 48);
      else if (cfg.type === 'torusKnot') geo = new TorusKnotGeometry(1, 0.28, 64, 12);
      else geo = new OctahedronGeometry(1, 0);

      const mesh = new Mesh(geo, cfg.mat);
      mesh.position.set(...cfg.pos);
      mesh.scale.setScalar(cfg.scale);
      mesh.userData = {
        baseY: cfg.pos[1],
        speedX: cfg.speed[0],
        speedY: cfg.speed[1],
        phase: idx * 1.15,
      };
      rootGroup.add(mesh);
      shapes.push(mesh);
    });

    // Subtle 3D Particle Constellation
    const particleCount = 70;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 30;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 12 - 2;
    }
    const particleGeo = new BufferGeometry();
    particleGeo.setAttribute('position', new BufferAttribute(positions, 3));
    const particleMat = new PointsMaterial({
      color: isLight ? 0x2563eb : 0x60a5fa,
      size: 0.06,
      transparent: true,
      opacity: isLight ? 0.18 : 0.24,
    });
    const particles = new Points(particleGeo, particleMat);
    rootGroup.add(particles);

    const motionQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    let prefersReducedMotion = Boolean(motionQuery?.matches);

    // Mouse parallax tracking
    const mouse = { x: 0, y: 0 };
    const handleMouseMove = (e) => {
      if (prefersReducedMotion) return;
      mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.y = -(e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    let animId = null;
    let disposed = false;
    let isScrolling = false;
    let scrollIdleTimer = null;
    let elapsed = 0;
    let lastFrameTime = null;

    const renderStaticFrame = () => {
      if (disposed) return;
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
      if (disposed || isScrolling || document.visibilityState === 'hidden' || prefersReducedMotion) {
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

      shapes.forEach((mesh) => {
        mesh.rotation.x += mesh.userData.speedX * frameScale;
        mesh.rotation.y += mesh.userData.speedY * frameScale;
        mesh.position.y =
          mesh.userData.baseY + Math.sin(elapsed * 0.75 + mesh.userData.phase) * 0.45;
      });

      particles.rotation.y = elapsed * 0.025;
      particles.rotation.x = Math.sin(elapsed * 0.05) * 0.04;

      // Smoothly interpolate root group toward mouse position
      const lerpFactor = 1 - Math.pow(1 - 0.04, frameScale);
      rootGroup.rotation.y += (mouse.x * 0.08 - rootGroup.rotation.y) * lerpFactor;
      rootGroup.rotation.x += (mouse.y * 0.05 - rootGroup.rotation.x) * lerpFactor;

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    const startLoop = () => {
      if (disposed || animId !== null) return;
      if (isScrolling || document.visibilityState === 'hidden' || prefersReducedMotion) return;
      lastFrameTime = null;
      animId = requestAnimationFrame(animate);
    };

    const handleScroll = () => {
      if (disposed || prefersReducedMotion) return;
      if (!isScrolling) {
        isScrolling = true;
        stopLoop();
      }
      if (scrollIdleTimer !== null) {
        clearTimeout(scrollIdleTimer);
      }
      scrollIdleTimer = setTimeout(() => {
        scrollIdleTimer = null;
        isScrolling = false;
        startLoop();
      }, 180);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO));
      renderer.setSize(window.innerWidth, window.innerHeight);
      if (prefersReducedMotion || document.visibilityState === 'hidden') {
        renderStaticFrame();
      }
    };
    window.addEventListener('resize', handleResize);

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
      if (scrollIdleTimer !== null) {
        clearTimeout(scrollIdleTimer);
      }
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (motionQuery?.removeEventListener) {
        motionQuery.removeEventListener('change', handleMotionChange);
      }
      shapes.forEach((m) => m.geometry.dispose());
      blueCrystalMat.dispose();
      skyWireMat.dispose();
      whiteGlassMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      scene.clear();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [theme]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    />
  );
}

export default ThreeBackground;
