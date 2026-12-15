import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import viteConfig from '../../vite.config.js';

const readSource = (relativePath) =>
  readFile(new URL(`../${relativePath}`, import.meta.url), 'utf8');

describe('vite.config.js configuration', () => {
  it('uses lowercase publicDir and disables polling watcher', () => {
    assert.equal(viteConfig.publicDir, 'public');
    assert.equal(viteConfig.server?.watch?.usePolling, undefined);
    assert.equal(viteConfig.server?.watch?.interval, undefined);
  });

  it('defines Rolldown codeSplitting groups for three, react-vendor, and axios', () => {
    const groups = viteConfig.build?.rolldownOptions?.output?.codeSplitting?.groups;
    assert.ok(Array.isArray(groups), 'expected codeSplitting.groups array');

    const byName = new Map(groups.map((g) => [g.name, g]));
    assert.ok(byName.has('three-core'));
    assert.ok(byName.has('three'));
    assert.ok(byName.has('react-vendor'));
    assert.ok(byName.has('axios'));

    assert.match('/app/node_modules/three/build/three.core.js', byName.get('three-core').test);
    assert.match('D:\\app\\node_modules\\three\\build\\three.module.js', byName.get('three').test);
    assert.match('/app/node_modules/react-dom/client.js', byName.get('react-vendor').test);
    assert.match('D:\\app\\node_modules\\react-router-dom\\dist\\index.js', byName.get('react-vendor').test);
    assert.match('/app/node_modules/axios/dist/esm/axios.js', byName.get('axios').test);
  });
});

describe('src/main.jsx code splitting', () => {
  it('lazy-loads all route pages and ThreeBackground with Suspense', async () => {
    const source = await readSource('main.jsx');

    for (const target of [
      './App.jsx',
      './ViewStory.jsx',
      './Profile.jsx',
      './Explore.jsx',
      './components/AuthPage.jsx',
      './components/OAuth2RedirectHandler.jsx',
      './components/ThreeBackground',
    ]) {
      assert.ok(
        source.includes(`lazy(() => import('${target}'))`),
        `expected lazy import for ${target}`
      );
    }

    assert.ok(source.includes('<Suspense fallback={null}>'));
    assert.ok(source.includes('<ErrorBoundary>'));
    assert.ok(source.includes('<AppProvider>'));
    assert.ok(source.includes('<RouterProvider router={router} />'));
  });
});

describe('3D performance optimizations', () => {
  it('ThreeBackground pauses on hidden tab, respects reduced motion, caps DPR, and uses MeshStandardMaterial', async () => {
    const source = await readSource('components/ThreeBackground.jsx');

    assert.ok(source.includes("document.visibilityState === 'hidden'"));
    assert.ok(source.includes("'visibilitychange'"));
    assert.ok(source.includes("'(prefers-reduced-motion: reduce)'"));
    assert.ok(source.includes('1.5'));
    assert.ok(source.includes('MeshStandardMaterial'));
    assert.ok(!source.includes('MeshPhysicalMaterial'));
    assert.ok(source.includes('renderer.dispose()'));
  });

  it('ThreeHeroModel pauses on hidden tab, respects reduced motion, caps DPR, and disposes resources', async () => {
    const source = await readSource('components/ThreeHeroModel.jsx');

    assert.ok(source.includes("document.visibilityState === 'hidden'"));
    assert.ok(source.includes("'visibilitychange'"));
    assert.ok(source.includes("'(prefers-reduced-motion: reduce)'"));
    assert.ok(source.includes('1.5'));
    assert.ok(source.includes('renderer.dispose()'));
    assert.ok(source.includes('knotGeo.dispose()'));
    assert.ok(source.includes('satGeo.dispose()'));
  });
});
