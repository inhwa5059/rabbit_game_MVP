const createMelody = (
  frequencies,
  { duration = 0.25, spacing = 0.31, type = 'sine' } = {},
) => frequencies.map((frequency, index) => ({
  frequency,
  duration,
  delay: index * spacing,
  type: index === frequencies.length - 1 ? 'triangle' : type,
}));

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
});

const MUSIC_CUES = Object.freeze({
  startMelody: createMelody([
    523, 659, 784, 659, 587, 698, 880, 698,
    523, 659, 784, 988, 880, 784, 659, 523,
  ]),
  roundClearMelody: createMelody([
    523, 659, 784, 1046, 880, 988, 1175, 1046,
    784, 880, 988, 1175, 1046, 988, 880, 1046,
  ]),
  gameOverMelody: createMelody(
    [392, 349, 330, 294, 262, 220, 196, 175],
    { duration: 0.28, spacing: 0.29, type: 'triangle' },
  ),
  endingMelody: createMelody([
    392, 494, 587, 659, 587, 494, 523, 659,
    784, 659, 587, 523, 587, 659, 784, 1046,
  ]),
});

export class AudioManager {
  constructor() {
    this.context = null;
    this.activeMusic = null;
  }

  unlock() {
    if (typeof window === 'undefined') {
      return Promise.resolve(false);
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      return Promise.resolve(false);
    }

    if (!this.context) {
      this.context = new AudioContextClass();
    }
    if (this.context.state !== 'running') {
      return this.context.resume().then(() => this.context.state === 'running').catch((error) => {
        console.warn('Game audio could not be activated.', error);
        return false;
      });
    }

    return Promise.resolve(true);
  }

  playMusicAfterUnlock(cueName) {
    return this.unlock().then((unlocked) => {
      if (unlocked) {
        this.playMusic(cueName);
      }
      return unlocked;
    });
  }

  play(cueName) {
    const cue = SOUND_CUES[cueName];
    if (!cue) {
      throw new RangeError(`Unknown sound effect: ${cueName}`);
    }
    if (!this.context || this.context.state !== 'running') {
      return;
    }

    this.scheduleCue(cue);
  }

  playMusic(cueName) {
    const cue = MUSIC_CUES[cueName];
    if (!cue) {
      throw new RangeError(`Unknown music cue: ${cueName}`);
    }

    this.stopMusic();
    if (!this.context || this.context.state !== 'running') {
      return false;
    }

    const track = { oscillators: new Set() };
    this.activeMusic = track;
    this.scheduleCue(cue, track);
    return true;
  }

  stopMusic() {
    const track = this.activeMusic;
    this.activeMusic = null;
    if (!track) {
      return;
    }

    for (const oscillator of track.oscillators) {
      oscillator.stop();
    }
    track.oscillators.clear();
  }

  scheduleCue(cue, track = null) {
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
      if (track) {
        track.oscillators.add(oscillator);
        oscillator.onended = () => {
          track.oscillators.delete(oscillator);
          if (this.activeMusic === track && track.oscillators.size === 0) {
            this.activeMusic = null;
          }
        };
      }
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
