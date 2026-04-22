/**
 * particles.js — 300 billboard particle sprites with custom ShaderMaterial
 * Self-contained: creates its own WebGLRenderer, Scene, PerspectiveCamera
 * Renders into a fixed background div (#particle-bg)
 */
import * as THREE from 'three';
import particleVertexShader from './shaders/particle.vert.glsl';
import particleFragmentShader from './shaders/particle.frag.glsl';

const PARTICLE_COUNT = 300;
const SPREAD = 2000;

// Particle color palette: purples, teals, pinks, whites
const PALETTE = [
  [0.769, 0.627, 0.847],  // #c4a0d8 lilac
  [0.659, 0.494, 0.784],  // #a87dc8 lilac-mid
  [0.302, 0.910, 0.831],  // #4de8d4 teal
  [0.941, 0.533, 0.784],  // #f088c8 pink
  [0.831, 0.784, 0.925],  // #d4c8ec soft lavender
  [1.0, 1.0, 1.0],        // white
  [0.871, 0.749, 0.941],  // #deb4f0 light purple
  [0.376, 0.831, 0.784],  // #60d4c8 lighter teal
];

export class Particles {
  constructor() {
    this.mouseX = 0;
    this.mouseY = 0;
    this.renderer = null;
    this.camera = null;
    this.scene = null;
    this.points = null;
    this.material = null;
    this.originalPositions = null;
  }

  /**
   * Initialize the particle system into a container element.
   * @param {HTMLElement} container  - #particle-bg div
   */
  init(container) {
    const w = window.innerWidth;
    const h = window.innerHeight;

    // ── Renderer ──
    this.renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: true
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x060410, 1);
    this.renderer.domElement.style.position = 'fixed';
    this.renderer.domElement.style.top = '0';
    this.renderer.domElement.style.left = '0';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    // ── Camera ──
    this.camera = new THREE.PerspectiveCamera(60, w / h, 1, 10000);
    this.camera.position.set(0, 0, 0);

    // ── Scene ──
    this.scene = new THREE.Scene();

    // ── Build particles ──
    this._buildParticles();
  }

  _buildParticles() {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const sizes = new Float32Array(PARTICLE_COUNT);
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    const alphas = new Float32Array(PARTICLE_COUNT);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Distribute in a large sphere
      positions[i * 3] = (Math.random() - 0.5) * SPREAD;
      positions[i * 3 + 1] = (Math.random() - 0.5) * SPREAD;
      positions[i * 3 + 2] = (Math.random() - 0.5) * SPREAD - 200;

      // Varying sizes 2-8
      sizes[i] = 2 + Math.random() * 6;

      // Random color from palette
      const c = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      colors[i * 3] = c[0];
      colors[i * 3 + 1] = c[1];
      colors[i * 3 + 2] = c[2];

      // Varying alpha
      alphas[i] = 0.3 + Math.random() * 0.7;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));

    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
        uTime: { value: 0 }
      },
      vertexShader: particleVertexShader,
      fragmentShader: particleFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    this.points = new THREE.Points(geometry, this.material);
    this.scene.add(this.points);

    // Store original positions for parallax
    this.originalPositions = new Float32Array(positions);
  }

  setMouse(nx, ny) {
    this.mouseX = nx;
    this.mouseY = ny;
  }

  update(time) {
    if (!this.material || !this.points) return;

    this.material.uniforms.uTime.value = time;

    // Mouse parallax
    const positions = this.points.geometry.attributes.position.array;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const depth = (this.originalPositions[i * 3 + 2] + SPREAD / 2) / SPREAD; // 0-1
      const parallaxStrength = depth * 30;
      positions[i * 3] = this.originalPositions[i * 3] + this.mouseX * parallaxStrength;
      positions[i * 3 + 1] = this.originalPositions[i * 3 + 1] + this.mouseY * parallaxStrength;
    }
    this.points.geometry.attributes.position.needsUpdate = true;

    // Render
    this.renderer.render(this.scene, this.camera);
  }

  onResize() {
    if (!this.renderer || !this.camera) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.material.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 2);
  }
}
