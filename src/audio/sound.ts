/**
 * Plays every sound. Files under src/assets/sound are found automatically: "fx/meow.mp3" is played with sound.play('meow').
 * To replace one, overwrite the file and keep its name.
 */
const files = import.meta.glob('../assets/sound/**/*.mp3', { query: '?url', import: 'default', eager: true }) as Record<string, string>;
const urls = new Map(Object.entries(files).map(([path, url]) => [path.replace(/^.*\/sound\//, '').replace('.mp3', ''), url]));

export type Tune = 'home' | 'living_room' | 'bedtime';
/** How far each tune runs before it starts again, in seconds. The files carry on for another half second, to cover the join. A replaced tune should do the same. */
const TUNE_LENGTH: Record<Tune, number> = { home: 96 * (60 / 126), living_room: 128 * (60 / 92), bedtime: 48 * (60 / 72) };
const MUSIC_LEVEL = 0.42;

export interface PlayOptions { /** Where it happens in the room, for left and right. */ x?: number; volume?: number; /** 1 is normal, 1.1 a little higher. */ rate?: number }

async function bytes(url: string): Promise<ArrayBuffer> {
  if (!url.startsWith('data:')) return (await fetch(url)).arrayBuffer();
  const raw = atob(url.slice(url.indexOf(',') + 1)), out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out.buffer;
}

class SoundPlayer {
  /** Everything asked for, for tests. */
  onPlay: ((name: string) => void) | null = null;
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private music!: GainNode;
  private readonly buffers = new Map<string, AudioBuffer>();
  private readonly recent = new Map<string, number>();
  private readonly loops = new Map<string, { gain: GainNode; source: AudioBufferSourceNode; level: number }>();
  private tune: { name: Tune; gain: GainNode; next: number } | null = null;
  private wanted: Tune | null = null;
  private muted = false;
  private hidden = false;
  private ear = { x: 0, half: 960 };

  get names() { return [...urls.keys()]; }
  get on() { return !this.muted; }

  /** Browsers only allow sound after the first touch, so this is called on every one until it works. */
  unlock() {
    if (!this.ctx) {
      try { this.ctx = new AudioContext({ latencyHint: 'interactive' }); } catch { return; }
      this.master = this.ctx.createGain();
      // Stops several sounds at once from getting too loud.
      const calm = this.ctx.createDynamicsCompressor();
      calm.threshold.value = -14; calm.ratio.value = 5;
      this.master.connect(calm).connect(this.ctx.destination);
      this.master.gain.value = this.muted ? 0 : 1;
      this.music = this.ctx.createGain();
      this.music.connect(this.master);
      void this.load();
    }
    if (this.ctx.state !== 'running' && !this.hidden) void this.ctx.resume().catch(() => {});
  }

  private async load() {
    // Effects first, so that they are ready for the first taps. Then whichever tune is wanted.
    await Promise.all([...urls.keys()].filter((k) => k.startsWith('fx/')).map((k) => this.decode(k)));
    void this.loadTune();
  }
  private async decode(key: string) {
    try { this.buffers.set(key, await this.ctx!.decodeAudioData(await bytes(urls.get(key)!))); } catch { console.warn(`Could not read sound "${key}"`); }
  }
  /** Tunes are big once unpacked, so only the one being played is kept. */
  private async loadTune() {
    const key = 'music/' + this.wanted;
    if (!this.ctx || !this.wanted || this.buffers.has(key)) return;
    await this.decode(key);
    for (const k of this.buffers.keys()) if (k.startsWith('music/') && k !== 'music/' + this.wanted) this.buffers.delete(k);
  }

  /** What the player can see, so that sounds come from the right side. */
  listen(x: number, half: number) { this.ear = { x, half }; }

  play(name: string, { x, volume = 1, rate = 1 }: PlayOptions = {}) {
    this.onPlay?.(name);
    if (!urls.has('fx/' + name)) throw new Error(`There is no sound called "${name}"`);
    const { ctx } = this, buffer = this.buffers.get('fx/' + name);
    if (!ctx || ctx.state !== 'running' || !buffer || this.muted) return;
    if (ctx.currentTime - (this.recent.get(name) ?? -1) < 0.05) return;
    this.recent.set(name, ctx.currentTime);
    const source = ctx.createBufferSource(), gain = ctx.createGain(), pan = ctx.createStereoPanner();
    source.buffer = buffer;
    // Never quite the same twice.
    source.playbackRate.value = rate * (0.97 + Math.random() * 0.06);
    const side = x === undefined ? 0 : (x - this.ear.x) / this.ear.half;
    pan.pan.value = Math.max(-0.7, Math.min(0.7, side * 0.6));
    gain.gain.value = volume / Math.max(1, Math.abs(side) ** 2);
    source.connect(gain).connect(pan).connect(this.master);
    source.start();
  }

  /** A sound that goes on and on. Set the level every frame; 0 stops it. */
  hold(name: string, level: number) {
    const { ctx } = this, old = this.loops.get(name);
    if (!ctx || (!old && level <= 0.001)) return;
    if (!old) {
      const buffer = this.buffers.get('fx/' + name);
      if (!buffer || ctx.state !== 'running') return;
      const source = ctx.createBufferSource(), gain = ctx.createGain();
      source.buffer = buffer; source.loop = true;
      gain.gain.value = 0;
      source.connect(gain).connect(this.master);
      source.start();
      this.loops.set(name, { gain, source, level: 0 });
    } else if (Math.abs(old.level - level) > 0.01 || (level <= 0.001 && old.level > 0)) {
      old.level = level;
      old.gain.gain.setTargetAtTime(level, ctx.currentTime, 0.12);
      if (level <= 0.001) { this.loops.delete(name); old.source.stop(ctx.currentTime + 0.7); }
    }
  }

  setTune(name: Tune | null) {
    if (this.wanted === name) return;
    this.wanted = name;
    if (this.tune && this.ctx) { const g = this.tune.gain; g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.35); setTimeout(() => g.disconnect(), 2500); }
    this.tune = null;
    void this.loadTune();
  }

  /** Called now and then to line up the next time round. Each pass overlaps the last by a moment, so there is no gap. */
  update() {
    const { ctx } = this;
    if (!ctx || ctx.state !== 'running' || !this.wanted) return;
    const buffer = this.buffers.get('music/' + this.wanted);
    if (!buffer) return;
    if (!this.tune) {
      const gain = ctx.createGain();
      gain.gain.value = 0;
      gain.gain.setTargetAtTime(MUSIC_LEVEL, ctx.currentTime, 0.5);
      gain.connect(this.music);
      this.tune = { name: this.wanted, gain, next: ctx.currentTime + 0.05 };
    }
    if (this.tune.next - ctx.currentTime > 1) return;
    const at = Math.max(this.tune.next, ctx.currentTime), length = Math.abs(buffer.duration - 0.5 - TUNE_LENGTH[this.wanted]) < 0.2 ? TUNE_LENGTH[this.wanted] : buffer.duration - 0.5, blend = 0.012;
    const source = ctx.createBufferSource(), fade = ctx.createGain();
    source.buffer = buffer;
    fade.gain.setValueAtTime(0, at);
    fade.gain.linearRampToValueAtTime(1, at + blend);
    fade.gain.setValueAtTime(1, at + length);
    fade.gain.linearRampToValueAtTime(0, at + length + blend);
    source.connect(fade).connect(this.tune.gain);
    source.start(at);
    source.stop(at + length + blend);
    this.tune.next = at + length;
  }

  setOn(on: boolean) { this.muted = !on; if (this.ctx) this.master.gain.setTargetAtTime(on ? 1 : 0, this.ctx.currentTime, 0.04); }
  /** The app has gone to the background, or come back. */
  setHidden(hidden: boolean) { this.hidden = hidden; if (this.ctx) void (hidden ? this.ctx.suspend() : this.ctx.resume()).catch(() => {}); }
}

export const sound = new SoundPlayer();
