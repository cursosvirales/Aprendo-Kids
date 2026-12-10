// Synthesized Web Audio sound effects, optional playful marimba loop, and Spanish Speech Synthesis

let audioCtx: AudioContext | null = null;
let musicInterval: number | null = null;
let musicStep = 0;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playCorrectSound(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99]; // C5, E5, G5 cheerful major triad
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + i * 0.07);
    gain.gain.setValueAtTime(0.001, now + i * 0.07);
    gain.gain.exponentialRampToValueAtTime(0.14, now + i * 0.07 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + i * 0.07);
    osc.stop(now + i * 0.07 + 0.26);
  });
}

export function playWrongSound(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  // Soft, gentle wooden marimba double-tap (encouraging, never harsh)
  const now = ctx.currentTime;
  [310, 260].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + i * 0.11);
    gain.gain.setValueAtTime(0.001, now + i * 0.11);
    gain.gain.exponentialRampToValueAtTime(0.1, now + i * 0.11 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + i * 0.11);
    osc.stop(now + i * 0.11 + 0.2);
  });
}

export function playPopSound(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(280, now);
  osc.frequency.exponentialRampToValueAtTime(860, now + 0.08);
  gain.gain.setValueAtTime(0.16, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.1);
}

export function playCelebrationSound(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + i * 0.09);
    gain.gain.setValueAtTime(0.001, now + i * 0.09);
    gain.gain.exponentialRampToValueAtTime(0.15, now + i * 0.09 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.38);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + i * 0.09);
    osc.stop(now + i * 0.09 + 0.4);
  });
}

export function playClickSound(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(620, now);
  gain.gain.setValueAtTime(0.04, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.055);
}

// Gentle pentatonic music-box loop for kids background music
const MELODY_NOTES = [
  523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 0,
  659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25, 0,
  587.33, 659.25, 783.99, 659.25, 523.25, 587.33, 659.25, 0,
  783.99, 659.25, 587.33, 523.25, 440.0, 523.25, 523.25, 0,
];

export function setBackgroundMusic(playing: boolean) {
  if (!playing) {
    if (musicInterval !== null) {
      window.clearInterval(musicInterval);
      musicInterval = null;
    }
    return;
  }

  if (musicInterval !== null) return;

  const tick = () => {
    const ctx = getAudioContext();
    if (!ctx || ctx.state !== 'running') return;
    const freq = MELODY_NOTES[musicStep % MELODY_NOTES.length];
    musicStep += 1;
    if (freq > 0) {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.032, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.36);
    }
  };

  tick();
  musicInterval = window.setInterval(tick, 420);
}

// Latin American Female Spanish Speech Synthesis
const LATAM_LOCALE_PRIORITY = [
  'es-mx',
  'es-419',
  'es-co',
  'es-us',
  'es-ar',
  'es-cl',
  'es-pe',
  'es-ve',
  'es-ec',
  'es-cr',
  'es-pa',
  'es-do',
  'es-gt',
  'es-uy',
  'es-py',
  'es-bo',
  'es-hn',
  'es-sv',
  'es-ni',
  'es-pr',
];

const FEMALE_VOICE_HINTS = [
  'paulina',
  'dalia',
  'sabina',
  'salome',
  'salomé',
  'elena',
  'catalina',
  'camila',
  'paloma',
  'angelica',
  'angélica',
  'jimena',
  'ximena',
  'valentina',
  'valeria',
  'sofia',
  'sofía',
  'andrea',
  'paola',
  'mariana',
  'daniela',
  'fernanda',
  'gabriela',
  'soledad',
  'monica',
  'mónica',
  'lucia',
  'lucía',
  'laura',
  'maria',
  'maría',
  'carmen',
  'helena',
  'sara',
  'rosa',
  'isabel',
  'beatriz',
  'elisa',
  'patricia',
  'claudia',
  'google español de estados unidos',
  'female',
  'mujer',
  'femenin',
];

const MALE_VOICE_HINTS = [
  'jorge',
  'juan',
  'diego',
  'carlos',
  'raul',
  'raúl',
  'pablo',
  'alvaro',
  'álvaro',
  'tomas',
  'tomás',
  'alonso',
  'gonzalo',
  'sebastian',
  'sebastián',
  'emilio',
  'ramon',
  'ramón',
  'enrique',
  'miguel',
  'luis',
  'andres',
  'andrés',
  'mateo',
  'dario',
  'darío',
  'sergio',
  'rodrigo',
  'pedro',
  'eduardo',
  'male',
  'hombre',
  'masculin',
];

let cachedVoices: SpeechSynthesisVoice[] = [];
let manualVoiceURI: string | null = null;

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  const refreshVoices = () => {
    cachedVoices = window.speechSynthesis.getVoices();
  };
  refreshVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
}

function scoreLatinFemaleVoice(voice: SpeechSynthesisVoice): number {
  const lang = voice.lang.toLowerCase().replace('_', '-');
  if (!lang.startsWith('es')) return -1000;

  const name = voice.name.toLowerCase();
  let score = 0;

  // Strongly prefer Latin American locales over Spain (es-ES)
  const latamIdx = LATAM_LOCALE_PRIORITY.findIndex((loc) => lang.startsWith(loc));
  if (latamIdx !== -1) {
    score += 120 - latamIdx * 2;
  } else if (lang === 'es') {
    score += 40;
  } else if (lang.startsWith('es-es')) {
    score += 10;
  }

  // Strongly prefer female voices and penalize male voices
  if (FEMALE_VOICE_HINTS.some((hint) => name.includes(hint))) {
    score += 90;
  }
  if (MALE_VOICE_HINTS.some((hint) => name.includes(hint))) {
    score -= 110;
  }

  // Prefer natural / neural / enhanced / Google / Microsoft voices
  if (name.includes('natural') || name.includes('neural') || name.includes('enhanced') || name.includes('premium')) {
    score += 25;
  }
  if (name.includes('google') || name.includes('microsoft')) {
    score += 15;
  }

  return score;
}

export function setPreferredVoiceURI(uri: string | null) {
  manualVoiceURI = uri || null;
}

export function getSpanishVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const voices = window.speechSynthesis.getVoices();
  if (voices.length) cachedVoices = voices;
  return cachedVoices
    .filter((v) => v.lang.toLowerCase().startsWith('es'))
    .sort((a, b) => scoreLatinFemaleVoice(b) - scoreLatinFemaleVoice(a));
}

export function getBestSpanishVoice(): SpeechSynthesisVoice | null {
  const spanishVoices = getSpanishVoices();
  if (!spanishVoices.length) return null;
  if (manualVoiceURI) {
    const chosen = spanishVoices.find((v) => v.voiceURI === manualVoiceURI);
    if (chosen) return chosen;
  }
  return spanishVoices[0];
}

export function speakSpanish(text: string, enabled: boolean) {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = getBestSpanishVoice();
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = 'es-MX';
    }
    utterance.rate = 0.94;
    utterance.pitch = 1.12;
    utterance.volume = 1;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Gracefully ignore speech synthesis errors in restricted environments
  }
}

export function speakOperation(a: number, b: number, enabled: boolean, includeResult = true) {
  const text = includeResult
    ? `${a} por ${b} es igual a ${a * b}`
    : `¿Cuánto es ${a} por ${b}?`;
  speakSpanish(text, enabled);
}

export function stopSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
