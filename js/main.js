// main.js
window.addEventListener('error', e => console.error('Global Error:', e));
window.addEventListener('unhandledrejection', e => console.error('Promise Error:', e));

import { createScrollController, createAnimationLoop } from './animation.js?v=9';

// Import visual effects
import { initCursorTrail } from './cursor-trail.js?v=2';
import { initHoverEffects } from './hover-effects.js?v=2';
import { initTransitions } from './transitions.js?v=4';

const canvas = document.getElementById('moon-canvas');
const labels = document.getElementById('labels');
const work = document.getElementById('work');

// Navigation first: the Projects/Photography labels must appear on scroll
// even if Three.js, the CDN or WebGL fails below.
const scrollState = createScrollController(labels, work);

// Initialize visual effects
initCursorTrail();
initHoverEffects();
initTransitions();

async function startMoon() {
  // Loaded lazily so a failed three.js download cannot take the page's links with it
  const [{ createScene, createBloomComposer, updateSceneTheme }, { loadPortfolioModel }] =
    await Promise.all([import('./scene.js?v=3'), import('./loader.js?v=3')]);

  const { scene, camera, renderer, keyLight, fillLight, ambientLight } = createScene(canvas);
  const { composer, bloomPass } = createBloomComposer(renderer, scene, camera);

  updateSceneTheme(scene, { keyLight, fillLight, ambientLight }, 'dark');
  bloomPass.strength = 0.15;

  let activeModel = null;

  createAnimationLoop({
    composer,
    renderer,
    scene,
    camera,
    getMoon: () => activeModel,
    scrollState,
    keyLight,
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(window.innerWidth, window.innerHeight);
    bloomPass.setSize(window.innerWidth, window.innerHeight);
  });

  activeModel = await loadPortfolioModel(scene, 'moon', {
    renderer,
  });
  canvas.classList.add('ready');
}

// The moon is decoration: let the page finish loading before fetching it
function start() {
  startMoon().catch((err) => console.error('Moon scene failed to start:', err));
}
if (document.readyState === 'complete') start();
else window.addEventListener('load', start, { once: true });
