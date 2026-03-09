import { Viewer } from './viewer.js';
import { MotionBlender } from './blender.js';
import { searchCompoundPrompt, getAllMotions, getCategories, getMotionsByCategory } from './motionDB.js';
import { exportToGLTF, exportToGLTFJson } from './exporter.js';
import { ModelUploader } from './modelUploader.js';

let viewer, blender, modelUploader;
let currentSequence = [];

function init() {
  const viewerContainer = document.getElementById('viewer-container');
  viewer = new Viewer(viewerContainer);
  blender = new MotionBlender(viewer.mixer);
  modelUploader = new ModelUploader(viewer);

  setupEventListeners();
  setupExamples();
  setupModelUpload();
  animateParticles();
}

function setupEventListeners() {
  const promptInput = document.getElementById('prompt-input');
  const generateBtn = document.getElementById('generate-btn');
  const exportGlbBtn = document.getElementById('export-glb');
  const exportGltfBtn = document.getElementById('export-gltf');
  const speedSlider = document.getElementById('speed-slider');
  const speedValue = document.getElementById('speed-value');
  const restartBtn = document.getElementById('restart-btn');
  const skeletonToggle = document.getElementById('skeleton-toggle');
  const resetCamBtn = document.getElementById('reset-cam');

  generateBtn.addEventListener('click', () => generateAnimation());
  promptInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); generateAnimation(); }
  });

  exportGlbBtn.addEventListener('click', () => {
    exportToGLTF(viewer.scene, viewer.getAnimationClips());
  });
  exportGltfBtn.addEventListener('click', () => {
    exportToGLTFJson(viewer.scene, viewer.getAnimationClips());
  });

  speedSlider.addEventListener('input', (e) => {
    const speed = parseFloat(e.target.value);
    viewer.setSpeed(speed);
    speedValue.textContent = speed.toFixed(1) + 'x';
  });

  restartBtn.addEventListener('click', () => blender.restart());
  skeletonToggle.addEventListener('click', () => viewer.toggleSkeleton());
  resetCamBtn.addEventListener('click', () => viewer.resetCamera());

  // Nav scroll
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(link.getAttribute('href'));
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  });
}

function setupModelUpload() {
  const uploadArea = document.getElementById('model-upload-area');
  const fileInput = document.getElementById('model-file-input');
  const uploadStatus = document.getElementById('upload-status');
  const removeBtn = document.getElementById('remove-model');
  if (!uploadArea) return;

  uploadArea.addEventListener('click', () => fileInput.click());
  uploadArea.addEventListener('dragover', (e) => { e.preventDefault(); uploadArea.classList.add('drag-over'); });
  uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('drag-over'));
  uploadArea.addEventListener('drop', (e) => {
    e.preventDefault(); uploadArea.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file) handleModelUpload(file);
  });
  fileInput.addEventListener('change', (e) => {
    if (e.target.files[0]) handleModelUpload(e.target.files[0]);
  });
  removeBtn.addEventListener('click', () => {
    modelUploader.removeUserModel();
    blender = new MotionBlender(viewer.mixer);
    uploadStatus.style.display = 'none';
    uploadArea.style.display = 'flex';
  });
}

async function handleModelUpload(file) {
  const uploadArea = document.getElementById('model-upload-area');
  const uploadStatus = document.getElementById('upload-status');
  const statusContent = document.getElementById('upload-status-content');

  uploadArea.innerHTML = '<span class="btn-spinner"></span> Loading model...';
  try {
    const result = await modelUploader.loadFromFile(file);
    const stats = modelUploader.getMappingStats();
    blender = new MotionBlender(viewer.userMixer || viewer.mixer);
    uploadArea.style.display = 'none';
    uploadStatus.style.display = 'block';
    statusContent.innerHTML = `
      <strong>✅ ${file.name}</strong> loaded<br/>
      <span class="upload-stat">🦴 ${stats.mapped}/${stats.total} bones mapped (${stats.percentage}%)</span><br/>
      <span class="upload-stat">🎯 ${stats.exact} exact · ${stats.alias} alias · ${stats.fuzzy} fuzzy</span>
    `;
  } catch (err) {
    uploadArea.innerHTML = `<span class="upload-icon">❌</span><span>${err.message}</span><br/><span class="upload-hint">Click to try again</span>`;
    setTimeout(() => {
      uploadArea.innerHTML = '<span class="upload-icon">📂</span><span>Drop your .GLB / .GLTF model here</span><span class="upload-hint">or click to browse · Mixamo, Blender, Ready Player Me supported</span>';
    }, 3000);
  }
}

function setupExamples() {
  document.querySelectorAll('.example-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.getElementById('prompt-input').value = chip.textContent.trim();
      generateAnimation();
    });
  });
}

async function generateAnimation() {
  const prompt = document.getElementById('prompt-input').value.trim();
  if (!prompt) return;

  const generateBtn = document.getElementById('generate-btn');
  const resultsPanel = document.getElementById('results-panel');
  const exportPanel = document.getElementById('export-panel');

  // Loading state
  generateBtn.disabled = true;
  generateBtn.innerHTML = '<span class="btn-spinner"></span> Generating...';
  resultsPanel.innerHTML = '<div class="loading-bar"><div class="loading-bar-fill"></div></div>';
  resultsPanel.style.display = 'block';

  // Simulate brief processing
  await new Promise(r => setTimeout(r, 800));

  const segments = searchCompoundPrompt(prompt);
  currentSequence = [];
  let html = '<h3 class="results-title">🎯 Motion Sequence</h3><div class="timeline">';

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    const best = seg.results[0];
    if (best) {
      currentSequence.push(best.motion);
      html += `
        <div class="timeline-item" style="animation-delay: ${i * 0.15}s">
          <div class="timeline-dot"></div>
          <div class="timeline-content">
            <div class="motion-badge">${best.motion.category}</div>
            <h4>${best.motion.name}</h4>
            <p>${best.motion.description}</p>
            <div class="motion-meta">
              <span>⏱️ ${best.motion.duration}s</span>
              <span>🎯 Score: ${best.score}</span>
              <span>🔍 "${seg.query}"</span>
            </div>
            ${seg.results.length > 1 ? `<div class="alt-motions">Alt: ${seg.results.slice(1).map(r => r.motion.name).join(', ')}</div>` : ''}
          </div>
        </div>`;
    } else {
      html += `
        <div class="timeline-item no-match" style="animation-delay: ${i * 0.15}s">
          <div class="timeline-dot"></div>
          <div class="timeline-content">
            <h4>No match found</h4>
            <p>No motion matched "${seg.query}"</p>
          </div>
        </div>`;
    }
  }
  html += '</div>';

  if (currentSequence.length > 0) {
    // If user model loaded, use retargeted blender
    const activeMixer = modelUploader.isModelLoaded() ? (viewer.userMixer || viewer.mixer) : viewer.mixer;
    blender = new MotionBlender(activeMixer);
    const totalDuration = blender.loadMotionSequence(currentSequence, modelUploader.isModelLoaded() ? modelUploader : null);
    blender.play();
    const modelNote = modelUploader.isModelLoaded() ? ' · 🧍 Custom model' : '';
    html += `<div class="sequence-summary">Total: ${currentSequence.length} motions · ${totalDuration.toFixed(1)}s duration${modelNote}</div>`;
    exportPanel.style.display = 'flex';
  }

  resultsPanel.innerHTML = html;
  generateBtn.disabled = false;
  generateBtn.innerHTML = '<span class="btn-icon">⚡</span> Generate Animation';
}

function animateParticles() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = document.getElementById('hero').offsetHeight;

  const particles = Array.from({ length: 60 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    vx: (Math.random() - 0.5) * 0.5,
    vy: (Math.random() - 0.5) * 0.5,
    r: Math.random() * 2 + 0.5,
    alpha: Math.random() * 0.5 + 0.1
  }));

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of particles) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(136, 102, 255, ${p.alpha})`;
      ctx.fill();
    }
    // Lines between close particles
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(136, 102, 255, ${0.1 * (1 - dist / 120)})`;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }
  draw();

  window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = document.getElementById('hero').offsetHeight;
  });
}

document.addEventListener('DOMContentLoaded', init);
