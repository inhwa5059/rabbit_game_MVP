const SOUND_CUES = Object.freeze({
  jump: [{ frequency: 480, endFrequency: 690, duration: 0.11, type: 'triangle' }],
  carrot: [{ frequency: 720, endFrequency: 930, duration: 0.09, type: 'sine' }],
  golden: [
    { frequency: 700, duration: 0.12, delay: 0, type: 'sine' },
    { frequency: 930, duration: 0.14, delay: 0.09, type: 'triangle' },
    { frequency: 1240, duration: 0.2, delay: 0.18, type: 'sine' },
  ],
  stomp: [{ frequency: 280, endFrequency: 190, duration: 0.13, type: 'triangle' }],
  damage: [{ frequency: 210, endFrequency: 105, duration: 0.19, type: 'sawtooth' }],
  roundComplete: [
    { frequency: 520, duration: 0.13, delay: 0, type: 'triangle' },
    { frequency: 660, duration: 0.13, delay: 0.11, type: 'triangle' },
    { frequency: 790, duration: 0.22, delay: 0.22, type: 'sine' },
  ],
  gameOver: [{ frequency: 260, endFrequency: 130, duration: 0.35, type: 'triangle' }],
  ending: [
    { frequency: 523, duration: 0.15, delay: 0, type: 'sine' },
    { frequency: 659, duration: 0.15, delay: 0.13, type: 'sine' },
    { frequency: 784, duration: 0.15, delay: 0.26, type: 'sine' },
    { frequency: 1046, duration: 0.3, delay: 0.39, type: 'triangle' },
  ],
});

export class AudioManager {
  constructor() {
    this.context = null;
  }

  unlock() {
    if (typeof window === 'undefined') {
      return;
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      return;
    }

    if (!this.context) {
      this.context = new AudioContextClass();
    }
    if (this.context.state === 'suspended') {
      this.context.resume().catch((error) => {
        console.warn('Game audio could not be activated.', error);
      });
    }
  }

  play(cueName) {
    const cue = SOUND_CUES[cueName];
    if (!cue) {
      throw new RangeError(`Unknown sound cue: ${cueName}`);
    }
    if (!this.context || this.context.state !== 'running') {
      return;
    }

    for (const note of cue) {
      const startTime = this.context.currentTime + (note.delay || 0);
      const oscillator = this.context.createOscillator();
      const envelope = this.context.createGain();
      oscillator.type = note.type;
      oscillator.frequency.setValueAtTime(note.frequency, startTime);
      if (note.endFrequency) {
        oscillator.frequency.exponentialRampToValueAtTime(
          note.endFrequency,
          startTime + note.duration,
        );
      }

      envelope.gain.setValueAtTime(0.0001, startTime);
      envelope.gain.linearRampToValueAtTime(0.045, startTime + 0.012);
      envelope.gain.exponentialRampToValueAtTime(0.0001, startTime + note.duration);
      oscillator.connect(envelope);
      envelope.connect(this.context.destination);
      oscillator.start(startTime);
      oscillator.stop(startTime + note.duration + 0.01);
    }
  }
}

export const audioManager = new AudioManager();

export function bindAudioUnlock(scene) {
  const unlock = () => audioManager.unlock();
  scene.input.on('pointerdown', unlock);
  scene.input.keyboard.on('keydown', unlock);
  scene.events.once('shutdown', () => {
    scene.input.off('pointerdown', unlock);
    scene.input.keyboard.off('keydown', unlock);
  });
}
