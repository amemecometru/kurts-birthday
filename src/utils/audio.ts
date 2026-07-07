/**
 * Web Audio Synth for Kurt's Birthday Constellation
 * Synthesizes high-quality cinematic sound effects completely in-browser.
 */

class AudioSynthEngine {
  private ctx: AudioContext | null = null;
  private ambientOscs: { osc: OscillatorNode; gain: GainNode }[] = [];
  private ambientGain: GainNode | null = null;
  private muted: boolean = false;
  private ambientFilter: BiquadFilterNode | null = null;
  private shimmerGain: GainNode | null = null;
  private densityValue: number = 1100;

  init() {
    if (this.ctx) return;
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    this.ctx = new AudioContextClass();
  }

  setMute(isMuted: boolean) {
    this.muted = isMuted;
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setValueAtTime(isMuted ? 0 : 0.1, this.ctx.currentTime);
    }
  }

  isMuted() {
    return this.muted;
  }

  // Plays a deep night breeze/cricket synthesizer drone
  playAmbient() {
    this.init();
    if (!this.ctx || this.muted) return;

    try {
      // Create master ambient gain
      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      this.ambientGain.connect(this.ctx.destination);

      // Low wind drone (deep low frequency triangle wave)
      const droneOsc = this.ctx.createOscillator();
      droneOsc.type = 'triangle';
      droneOsc.frequency.setValueAtTime(73.42, this.ctx.currentTime); // D2 note
      
      this.ambientFilter = this.ctx.createBiquadFilter();
      this.ambientFilter.type = 'lowpass';
      // Cutoff frequency starts dependent on density
      const initialCutoff = 150 + ((this.densityValue - 400) / 1800) * 450;
      this.ambientFilter.frequency.setValueAtTime(initialCutoff, this.ctx.currentTime);

      const droneGain = this.ctx.createGain();
      droneGain.gain.setValueAtTime(0.4, this.ctx.currentTime);

      droneOsc.connect(this.ambientFilter);
      this.ambientFilter.connect(droneGain);
      droneGain.connect(this.ambientGain);

      // LFO to slowly sweep the wind volume
      const windLfo = this.ctx.createOscillator();
      windLfo.type = 'sine';
      windLfo.frequency.setValueAtTime(0.15, this.ctx.currentTime); // very slow sweep

      const windLfoGain = this.ctx.createGain();
      windLfoGain.gain.setValueAtTime(0.2, this.ctx.currentTime);

      windLfo.connect(windLfoGain);
      windLfoGain.connect(droneGain.gain);

      // Space Shimmer Synth (harmonic glistening)
      const shimmerOsc = this.ctx.createOscillator();
      shimmerOsc.type = 'sine';
      shimmerOsc.frequency.setValueAtTime(293.66, this.ctx.currentTime); // D4 note

      const vibrato = this.ctx.createOscillator();
      vibrato.type = 'sine';
      vibrato.frequency.setValueAtTime(1.5, this.ctx.currentTime); // gentle 1.5Hz drift
      const vibratoGain = this.ctx.createGain();
      vibratoGain.gain.setValueAtTime(1.5, this.ctx.currentTime);
      vibrato.connect(vibratoGain);
      vibratoGain.connect(shimmerOsc.frequency);

      this.shimmerGain = this.ctx.createGain();
      const initialShimmerVol = ((this.densityValue - 400) / 1800) * 0.15;
      this.shimmerGain.gain.setValueAtTime(initialShimmerVol, this.ctx.currentTime);

      const shimmerFilter = this.ctx.createBiquadFilter();
      shimmerFilter.type = 'bandpass';
      shimmerFilter.frequency.setValueAtTime(600, this.ctx.currentTime);
      shimmerFilter.Q.setValueAtTime(1.0, this.ctx.currentTime);

      shimmerOsc.connect(shimmerFilter);
      shimmerFilter.connect(this.shimmerGain);
      this.shimmerGain.connect(this.ambientGain);

      // Crickets synthesizer (high frequency short chirps)
      const cricketTimer = setInterval(() => {
        if (this.muted || !this.ctx || this.ctx.state === 'suspended') return;
        if (Math.random() > 0.4) {
          this.synthesizeCricketChirp();
        }
      }, 3000);

      droneOsc.start();
      windLfo.start();
      shimmerOsc.start();
      vibrato.start();

      this.ambientOscs.push({ osc: droneOsc, gain: droneGain });
      this.ambientOscs.push({ osc: shimmerOsc, gain: this.shimmerGain });
      this.ambientOscs.push({ osc: vibrato, gain: vibratoGain as any });
      this.ambientOscs.push({ osc: windLfo, gain: windLfoGain as any });
      
      // Keep track of setInterval to clear on stop
      (this as any).cricketInterval = cricketTimer;
    } catch (e) {
      console.warn('Audio Ambient setup failed', e);
    }
  }

  private synthesizeCricketChirp() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(3200, now);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(3200, now);
    filter.Q.setValueAtTime(10, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, now);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    // Chirp pattern (rapid pulse)
    let time = now;
    for (let i = 0; i < 4; i++) {
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(0.005, time + 0.05);
      gain.gain.setValueAtTime(0.005, time + 0.08);
      gain.gain.linearRampToValueAtTime(0, time + 0.12);
      time += 0.15;
    }

    osc.start(now);
    osc.stop(time);
  }

  updateAmbientIntensity(densityValue: number) {
    this.densityValue = densityValue;
    if (!this.ctx || this.muted) return;

    const t = this.ctx.currentTime;
    const intensity = Math.min(Math.max((densityValue - 400) / 1800, 0), 1);

    // 1. Brighten/open the filter cutoff for the ambient drone (airy space wind)
    if (this.ambientFilter) {
      const targetCutoff = 150 + intensity * 600; // 150Hz to 750Hz
      this.ambientFilter.frequency.exponentialRampToValueAtTime(targetCutoff, t + 0.5);
    }

    // 2. Increase the stardust shimmer soundscape volume
    if (this.shimmerGain) {
      const targetShimmerVol = intensity * 0.28; // up to 0.28 gain for heavy stardust
      this.shimmerGain.gain.linearRampToValueAtTime(targetShimmerVol, t + 0.4);
    }
  }

  stopAmbient() {
    this.ambientOscs.forEach(({ osc }) => {
      try {
        osc.stop();
      } catch (e) {}
    });
    this.ambientOscs = [];
    this.shimmerGain = null;
    this.ambientFilter = null;
    if ((this as any).cricketInterval) {
      clearInterval((this as any).cricketInterval);
    }
  }

  // Synthesizes a burning sparkling fuse
  playFuse() {
    this.init();
    if (!this.ctx || this.muted) return () => {};

    const now = this.ctx.currentTime;
    
    // Generate white noise for sparkler crackle
    const bufferSize = this.ctx.sampleRate * 2; // 2 seconds
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noiseNode = this.ctx.createBufferSource();
    noiseNode.buffer = buffer;
    noiseNode.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(4500, now);
    filter.Q.setValueAtTime(15, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);

    // Crackle modulator (rapid volume steps)
    const modulator = this.ctx.createOscillator();
    modulator.type = 'sawtooth';
    modulator.frequency.setValueAtTime(40, now); // rapid ticking

    const modulatorGain = this.ctx.createGain();
    modulatorGain.gain.setValueAtTime(0.03, now);

    modulator.connect(modulatorGain);
    modulatorGain.connect(gain.gain);

    noiseNode.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noiseNode.start(now);
    modulator.start(now);

    return () => {
      // Stop function returned to component to stop fuse audio
      try {
        noiseNode.stop();
        modulator.stop();
      } catch (e) {}
    };
  }

  // Synthesizes a rocket whistle launch whoosh
  playLaunch() {
    this.init();
    if (!this.ctx || this.muted) return;

    const now = this.ctx.currentTime;
    const duration = 1.8;

    // Screaming whistle
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(300, now);
    // Sweet sweep upwards
    osc.frequency.exponentialRampToValueAtTime(3500, now + duration * 0.8);
    osc.frequency.linearRampToValueAtTime(150, now + duration);

    // Whistle frequency vibration
    const vib = this.ctx.createOscillator();
    vib.type = 'sine';
    vib.frequency.setValueAtTime(45, now);
    const vibGain = this.ctx.createGain();
    vibGain.gain.setValueAtTime(30, now);

    vib.connect(vibGain);
    vibGain.connect(osc.frequency);

    // Whooshing gas noise
    const bufferSize = this.ctx.sampleRate * duration;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(800, now);
    noiseFilter.frequency.exponentialRampToValueAtTime(1800, now + duration * 0.6);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.12, now);
    noiseGain.gain.linearRampToValueAtTime(0.0, now + duration);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.ctx.destination);

    // Whistle gain
    const oscGain = this.ctx.createGain();
    oscGain.gain.setValueAtTime(0.0, now);
    oscGain.gain.linearRampToValueAtTime(0.07, now + 0.2);
    oscGain.gain.exponentialRampToValueAtTime(0.08, now + duration * 0.6);
    oscGain.gain.linearRampToValueAtTime(0.0, now + duration);

    osc.connect(oscGain);
    oscGain.connect(this.ctx.destination);

    vib.start(now);
    osc.start(now);
    noise.start(now);

    vib.stop(now + duration);
    osc.stop(now + duration);
    noise.stop(now + duration);
  }

  // Synthesizes a massive fireworks explosion (deep bass + crackle)
  playExplosion() {
    this.init();
    if (!this.ctx || this.muted) return;

    const now = this.ctx.currentTime;

    // 1. Bass Boom (Sub drop)
    const subOsc = this.ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(140, now);
    subOsc.frequency.exponentialRampToValueAtTime(25, now + 0.6);

    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(0.7, now);
    subGain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);

    subOsc.connect(subGain);
    subGain.connect(this.ctx.destination);
    subOsc.start(now);
    subOsc.stop(now + 0.9);

    // 2. High Explosive White Noise Burst
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const lowpass = this.ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(250, now);
    lowpass.frequency.exponentialRampToValueAtTime(80, now + 1.2);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.8, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 1.2);

    noise.connect(lowpass);
    lowpass.connect(noiseGain);
    noiseGain.connect(this.ctx.destination);

    noise.start(now);
    noise.stop(now + 1.5);

    // 3. Crackling Aftermath Sparkles (Echo/Delay chimes)
    setTimeout(() => {
      if (this.muted || !this.ctx) return;
      this.playCrackleSparkles();
    }, 150);
  }

  private playCrackleSparkles() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;

    for (let i = 0; i < 15; i++) {
      const delay = Math.random() * 0.8;
      const pitch = 1500 + Math.random() * 2000;
      
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(pitch, now + delay);

      const oscGain = this.ctx.createGain();
      oscGain.gain.setValueAtTime(0, now + delay);
      oscGain.gain.linearRampToValueAtTime(0.015, now + delay + 0.01);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.15);

      osc.connect(oscGain);
      oscGain.connect(this.ctx.destination);

      osc.start(now + delay);
      osc.stop(now + delay + 0.2);
    }
  }

  // Celestial high-pitch star bell chime
  playChime(frequency: number = 800) {
    this.init();
    if (!this.ctx || this.muted) return;

    const now = this.ctx.currentTime;
    
    // Multi-harmonic bell sound
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(frequency, now);

    osc2.type = 'sine';
    // Harmonic multiplier for metallic bell sound
    osc2.frequency.setValueAtTime(frequency * 1.5, now);

    const gain1 = this.ctx.createGain();
    gain1.gain.setValueAtTime(0, now);
    gain1.gain.linearRampToValueAtTime(0.03, now + 0.02);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

    const gain2 = this.ctx.createGain();
    gain2.gain.setValueAtTime(0, now);
    gain2.gain.linearRampToValueAtTime(0.015, now + 0.01);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    // Reverb filter simulation
    const delay = this.ctx.createDelay();
    delay.delayTime.setValueAtTime(0.12, now);
    const feedback = this.ctx.createGain();
    feedback.gain.setValueAtTime(0.3, now);

    osc1.connect(gain1);
    osc2.connect(gain2);

    gain1.connect(this.ctx.destination);
    gain2.connect(this.ctx.destination);

    // Feed gain into delay line
    gain1.connect(delay);
    delay.connect(feedback);
    feedback.connect(delay); // loop back
    feedback.connect(this.ctx.destination);

    osc1.start(now);
    osc2.start(now);

    osc1.stop(now + 1.0);
    osc2.stop(now + 1.0);
  }

  // Laser shot synthesizer for the Spacebar trigger
  playLaser() {
    this.init();
    if (!this.ctx || this.muted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.15);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1200, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.2);
  }

  // Cash register cha-ching sound for government tax events
  playChaching() {
    this.init();
    if (!this.ctx || this.muted) return;

    const now = this.ctx.currentTime;
    
    // High metal chime 1
    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(2200, now);
    osc1.frequency.setValueAtTime(2900, now + 0.08);

    // High metal chime 2
    const osc2 = this.ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(4400, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.03, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.6);
    osc2.stop(now + 0.6);
  }

  // Alternating pitch alarm siren for tax alerts
  playAlarm() {
    this.init();
    if (!this.ctx || this.muted) return;

    const now = this.ctx.currentTime;
    
    // Low alert warning horn
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(260, now);
    
    // LFO to create rapid wailing pitch
    const lfo = this.ctx.createOscillator();
    lfo.type = 'square';
    lfo.frequency.setValueAtTime(6, now); // 6 Hz toggle

    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(80, now); // toggle offset (+/- 80Hz)

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    osc.connect(gain);
    gain.connect(this.ctx.destination);

    lfo.start(now);
    osc.start(now);
    
    lfo.stop(now + 1.2);
    osc.stop(now + 1.2);
  }

  // Synthesized stubby dog bark sound for Barky Dog stage
  playBark() {
    this.init();
    if (!this.ctx || this.muted) return;

    const now = this.ctx.currentTime;
    
    // Low resonant bandpass filtered noise
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(70, now + 0.12);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(200, now);
    filter.Q.setValueAtTime(5, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.18);
  }

  // Active solo sound sources so we can terminate them early if needed
  private soloOscs: { osc: OscillatorNode; stopTime: number }[] = [];

  playBootsySolo() {
    this.init();
    if (!this.ctx || this.muted) return;

    const now = this.ctx.currentTime;
    this.stopBootsySolo();

    // Rubbery, envelope-filtered ("auto-wah") funky bass solo note player
    const playBassNote = (freq: number, startTime: number, duration: number, slideTo?: number) => {
      if (!this.ctx) return;
      
      const tOsc = this.ctx.createOscillator();
      tOsc.type = 'triangle';
      tOsc.frequency.setValueAtTime(freq, startTime);

      const sOsc = this.ctx.createOscillator();
      sOsc.type = 'sawtooth';
      sOsc.frequency.setValueAtTime(freq, startTime);

      if (slideTo) {
        tOsc.frequency.exponentialRampToValueAtTime(slideTo, startTime + duration * 0.8);
        sOsc.frequency.exponentialRampToValueAtTime(slideTo, startTime + duration * 0.8);
      }

      // Envelope Wah-wah Filter
      const bFilter = this.ctx.createBiquadFilter();
      bFilter.type = 'lowpass';
      bFilter.Q.setValueAtTime(14, startTime); // juicy high Q resonance
      // Sweep the filter frequency down from high-to-low for that "QUACK" auto-wah sound
      bFilter.frequency.setValueAtTime(1800, startTime);
      bFilter.frequency.exponentialRampToValueAtTime(160, startTime + duration * 0.65);

      const tGain = this.ctx.createGain();
      tGain.gain.setValueAtTime(0, startTime);
      tGain.gain.linearRampToValueAtTime(0.24, startTime + 0.02);
      tGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      const sGain = this.ctx.createGain();
      sGain.gain.setValueAtTime(0, startTime);
      sGain.gain.linearRampToValueAtTime(0.09, startTime + 0.02); // grit oscillator slightly quieter
      sGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      tOsc.connect(bFilter);
      sOsc.connect(bFilter);
      
      const noteGain = this.ctx.createGain();
      noteGain.gain.setValueAtTime(0.7, startTime);

      bFilter.connect(noteGain);
      noteGain.connect(this.ctx.destination);

      tOsc.start(startTime);
      sOsc.start(startTime);
      tOsc.stop(startTime + duration);
      sOsc.stop(startTime + duration);

      this.soloOscs.push({ osc: tOsc, stopTime: startTime + duration });
      this.soloOscs.push({ osc: sOsc, stopTime: startTime + duration });
    };

    // A groovy 4-bar syncopated Cincinnati funk bassline!
    // E1 = 41.2Hz, E2 = 82.4Hz, A1 = 55Hz, G1 = 49Hz, B1 = 61.7Hz, D2 = 73.4Hz, A2 = 110Hz
    const groove = [
      { f: 82.4, t: 0.0, d: 0.22, slide: 41.2 }, // E2 to E1 slide
      { f: 41.2, t: 0.3, d: 0.15 },              // punchy E1
      { f: 55.0, t: 0.5, d: 0.20 },              // A1
      { f: 61.7, t: 0.8, d: 0.12 },              // B1
      { f: 73.4, t: 1.0, d: 0.18, slide: 82.4 }, // D2 to E2 slide
      { f: 82.4, t: 1.3, d: 0.25 },              // High E2 "quack"
      
      { f: 41.2, t: 1.8, d: 0.20 },              // E1 return
      { f: 49.0, t: 2.1, d: 0.15 },              // G1
      { f: 55.0, t: 2.3, d: 0.15 },              // A1
      { f: 110.0, t: 2.5, d: 0.25 },             // High A2 slap!
      { f: 73.4, t: 2.9, d: 0.15 },              // D2
      
      { f: 82.4, t: 3.3, d: 0.24, slide: 41.2 }, // E2 to E1 slide down
      { f: 41.2, t: 3.6, d: 0.18 },              // E1
      { f: 61.7, t: 3.9, d: 0.15 },              // B1
      { f: 73.4, t: 4.1, d: 0.15 },              // D2
      { f: 82.4, t: 4.3, d: 0.35 },              // E2 sustain quack
      
      { f: 98.0, t: 4.8, d: 0.20, slide: 110.0 },// G2 to A2 slide up
      { f: 55.0, t: 5.2, d: 0.18 },              // A1 slap body
      { f: 49.0, t: 5.5, d: 0.15 },              // G1
      { f: 41.2, t: 5.8, d: 0.40 }               // Final big resonant low E1
    ];

    groove.forEach(note => {
      playBassNote(note.f, now + note.t, note.d, note.slide);
    });
  }

  stopBootsySolo() {
    this.soloOscs.forEach(({ osc }) => {
      try {
        osc.stop();
      } catch (e) {}
    });
    this.soloOscs = [];
  }
}

export const AudioEngine = new AudioSynthEngine();
