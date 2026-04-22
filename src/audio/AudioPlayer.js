/**
 * AudioPlayer.js — Howler.js wrapper + Web Audio API waveform visualiser
 */
import { Howl } from 'howler';

const BAR_COUNT = 52;

export class AudioPlayer {
  constructor() {
    this.players = {};  // keyed by card id
    this.analysers = {};
    this.animationFrames = {};
  }

  loadFile(cardId, file, waveformEl, playBtn) {
    const url = URL.createObjectURL(file);

    // Stop existing player if any
    if (this.players[cardId]) {
      this.players[cardId].unload();
    }

    // Create Howl instance
    const howl = new Howl({
      src: [url],
      format: [file.name.split('.').pop()],
      html5: true,
      onload: () => {
        this._createWaveformBars(waveformEl);
        this._setupAnalyser(cardId, howl, waveformEl);
      },
      onend: () => {
        playBtn.textContent = '▶';
        this._stopVisualization(cardId);
      }
    });

    this.players[cardId] = howl;

    // Play/pause toggle
    playBtn.onclick = () => {
      if (howl.playing()) {
        howl.pause();
        playBtn.textContent = '▶';
        this._stopVisualization(cardId);
      } else {
        howl.play();
        playBtn.textContent = '❚❚';
        this._startVisualization(cardId, waveformEl);
      }
    };
  }

  _createWaveformBars(container) {
    container.innerHTML = '';
    for (let i = 0; i < BAR_COUNT; i++) {
      const bar = document.createElement('div');
      bar.className = 'waveform-bar';
      bar.style.height = `${2 + Math.random() * 20}px`;
      container.appendChild(bar);
    }
  }

  _setupAnalyser(cardId, howl, waveformEl) {
    try {
      // Access the underlying audio node
      const audioCtx = Howler.ctx;
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 128;

      // Connect Howler's internal node to analyser
      const sound = howl._sounds[0];
      if (sound && sound._node) {
        const source = audioCtx.createMediaElementSource(sound._node);
        source.connect(analyser);
        analyser.connect(audioCtx.destination);
        this.analysers[cardId] = analyser;
      }
    } catch (e) {
      // Fallback: static waveform only
      console.warn('Could not create analyser for card', cardId, e);
    }
  }

  _startVisualization(cardId, waveformEl) {
    const analyser = this.analysers[cardId];
    if (!analyser) return;

    const bars = waveformEl.querySelectorAll('.waveform-bar');
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      this.animationFrames[cardId] = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);

      const step = Math.floor(bufferLength / BAR_COUNT);
      for (let i = 0; i < BAR_COUNT && i < bars.length; i++) {
        const value = dataArray[i * step] || 0;
        const height = Math.max(2, (value / 255) * 38);
        bars[i].style.height = `${height}px`;
        bars[i].classList.toggle('active', value > 100);
      }
    };

    draw();
  }

  _stopVisualization(cardId) {
    if (this.animationFrames[cardId]) {
      cancelAnimationFrame(this.animationFrames[cardId]);
      delete this.animationFrames[cardId];
    }
  }

  destroy() {
    Object.values(this.players).forEach(h => h.unload());
    Object.values(this.animationFrames).forEach(id => cancelAnimationFrame(id));
    this.players = {};
    this.analysers = {};
    this.animationFrames = {};
  }
}
