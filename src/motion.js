import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makers, setMain } from './objects.js';

// One loop drives the 3D objects, the parallax layers and the pointer effects.
// Returns a function that stops everything.
export function startMotion(mainColor) {
  setMain(mainColor); let alive = true; const off = new AbortController(), signal = off.signal;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  let W, H, soft = scrollY, mx = 0, my = 0, cx = 0, cy = 0, drawn = false;
  const pars = $$('[data-par]'), links = $$('#nav a'), fill = $('.fill'), line = $('.line');
  const words = $$('.big span'), big = $('.big'), sky = $('#sky');

  // 3D: each object sits on its .slot box, so it moves and resizes with the layout
  let gl, scene, cam, objs = [];
  const D = 10, VH = 2 * D * Math.tan(15 * Math.PI / 180);
  const pose = { workspace: [.3, -.42], briefcase: [.22, .5], cap: [.5, -.3], plane: [.95, .5] };
  try {
    gl = new THREE.WebGLRenderer({ canvas: $('#gl'), alpha: true, antialias: true });
    gl.setPixelRatio(Math.min(devicePixelRatio, 1.75)); gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.1;
    scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(30, 1, .1, 60); cam.position.z = D;
    scene.environment = new THREE.PMREMGenerator(gl).fromScene(new RoomEnvironment(), .04).texture;
    const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(4, 6, 8); scene.add(key);
    const rim = new THREE.DirectionalLight(mainColor, 5); rim.position.set(-6, 2, -4); scene.add(rim);
    objs = $$('.slot').map(el => { const o = makers[el.dataset.obj](); scene.add(o); return { el, o, r: pose[el.dataset.obj] }; });
  } catch (e) { gl = null; console.warn('3D unavailable', e); }

  function measure() {
    W = innerWidth; H = innerHeight;
    if (gl) { gl.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); }
  }

  function frame(now) {
    if (!alive) return; requestAnimationFrame(frame);
    const y = scrollY; soft = still || Math.abs(y - soft) > H * 4 ? y : soft + (y - soft) * .12;
    cx += (mx - cx) * .05; cy += (my - cy) * .05;
    if (gl) {
      let any = false;
      for (const { el, o, r } of objs) {
        const b = el.getBoundingClientRect(), on = b.bottom > -40 && b.top < H + 40; o.visible = on; if (!on) continue; any = true;
        const mid = (b.top + b.height / 2) / H, away = still ? 0 : clamp(Math.abs(mid - .5) * 1.5 - .15), turn = still ? 0 : mid - .5;
        const px = Math.min(b.height, b.width) * .5 * (1 - away * .3);
        o.scale.setScalar(px / H * VH);
        o.position.set(((b.left + b.width / 2) / W - .5) * VH * W / H, (.5 - mid) * VH + (still ? 0 : Math.sin(now * .0009) * .05), 0);
        o.rotation.set(r[0] + turn * .5 + cy * .12, r[1] + turn * 1.5 + cx * .3 + (still ? 0 : Math.sin(now * .0005) * .12), turn * -.25 + (el.dataset.obj === 'plane' ? .3 : 0));
      }
      if (any || drawn) gl.render(scene, cam); drawn = any;
    }
    if (!still) {
      sky.style.setProperty('--shift', `${Math.sin(soft / H * .7) * 22}vw`);
      const l = line.getBoundingClientRect(); if (l.top < H && l.bottom > 0) fill.style.transform = `scaleY(${clamp((H * .65 - l.top) / l.height)})`;
      if (soft < H * 1.3) pars.forEach(e => { const p = +e.dataset.par; e.style.transform = `translate3d(${-cx * p * 50}px,${soft * p}px,0)` + (e.className === 'who' ? ` scale(${1 + soft / H * .12})` : ''); });
      const b = big.getBoundingClientRect(); if (b.top < H && b.bottom > 0) { const q = (H * .85 - b.top) / (b.height + H * .2) * words.length; words.forEach((w, n) => { w.style.opacity = clamp(q - n, .28, 1); }); }
    }
  }
  function nav() {
    let cur = 'home'; for (const l of links) { const e = $(l.hash); if (e.getBoundingClientRect().top < H * .5) cur = e.id; }
    links.forEach(l => l.hash === '#' + cur ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'));
  }
  addEventListener('scroll', nav, { passive: true, signal });
  if (!still && matchMedia('(hover:hover)').matches) {
    // glow follows the pointer; magnets lean toward it; tilt surfaces turn in 3D
    const glow = $('#glow'); let held = null; const release = () => { if (held) { held.style.transform = ''; held = null; } };
    addEventListener('pointermove', e => {
      mx = e.clientX / W * 2 - 1; my = e.clientY / H * 2 - 1; glow.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`; glow.style.opacity = 1;
      const spot = e.target.closest?.('[data-spot]'); if (spot) { const b = spot.getBoundingClientRect(); spot.style.setProperty('--x', `${e.clientX - b.left}px`); spot.style.setProperty('--y', `${e.clientY - b.top}px`); }
      const el = e.target.closest?.('[data-magnet],[data-tilt]'); if (el !== held) release(); if (!el) return; held = el;
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, yy = (e.clientY - r.top) / r.height - .5;
      el.style.transform = 'magnet' in el.dataset ? `translate(${x * 14}px,${yy * 12}px)` : `perspective(900px) rotateX(${-yy * 9}deg) rotateY(${x * 11}deg)`;
    }, { passive: true, signal });
  }
  let lw = 0;
  addEventListener('resize', () => { if (innerWidth !== lw || Math.abs(innerHeight - H) > 120) { lw = innerWidth; measure(); nav(); } }, { signal });
  measure(); nav(); requestAnimationFrame(frame);
  return () => { alive = false; off.abort(); gl?.dispose(); };
}
