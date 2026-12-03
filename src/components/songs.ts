/**
 * Instant-start song player built on the Web Audio API.
 *
 * Why not <audio>: Chrome parks idle media players (dropping their decoder and
 * audio output), so a "preloaded" <audio> still needs a wake-up + seek before
 * any sound comes out. Here each song is decoded into memory once, up front,
 * and played from that buffer — nothing to wake up.
 *
 * The AudioContext starts suspended (browsers require a user gesture). It is
 * resumed on the visitor's first click / tap / key press anywhere on the page,
 * which also opens the system audio output early, so it's already awake by the
 * time the gator is clicked.
 */

type Ctx = AudioContext

let ctx: Ctx | null = null
let master: GainNode | null = null
const buffers = new Map<string, Promise<AudioBuffer | null>>()
let current: { source: AudioBufferSourceNode; token: number } | null = null
let token = 0

function getCtx(): Ctx | null {
  if (ctx) return ctx
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  ctx = new AC({ latencyHint: 'interactive' })
  master = ctx.createGain()
  master.connect(ctx.destination)
  // wake the audio output on the first real interaction with the page
  const wake = () => {
    ctx
      ?.resume()
      .then(() => keepAwakeWanted && !document.hidden && startKeepAwake())
      .catch(() => {})
    for (const ev of ['pointerdown', 'keydown', 'touchstart'] as const) window.removeEventListener(ev, wake, true)
  }
  for (const ev of ['pointerdown', 'keydown', 'touchstart'] as const) window.addEventListener(ev, wake, true)
  if (import.meta.env.DEV) (window as unknown as { __songs?: unknown }).__songs = { ctx, master, keepAwake: () => !!keepAwakeNode }
  return ctx
}

/** Download + decode the songs now (works before any user gesture). */
export function preloadSongs(urls: readonly string[]) {
  const c = getCtx()
  if (!c) return
  for (const url of urls) {
    if (buffers.has(url)) continue
    buffers.set(
      url,
      fetch(url)
        .then((r) => r.arrayBuffer())
        .then((data) => c.decodeAudioData(data))
        .catch((err) => {
          console.warn('[songs] could not load', url, err)
          return null
        }),
    )
  }
}

/**
 * Play `url` from the start. `onEnded` fires when it finishes on its own (not
 * when stopped). Returns false if Web Audio isn't available / the song failed.
 * Must be called from a user gesture (click) the first time.
 */
export async function playSong(url: string, onEnded: () => void): Promise<boolean> {
  const c = getCtx()
  if (!c || !master) return false
  stopSong()
  const mine = ++token
  // resume inside the click (no await before this call keeps the gesture valid)
  const resumed = c.state === 'running' ? Promise.resolve() : c.resume()
  preloadSongs([url])
  const buf = await buffers.get(url)!
  await resumed.catch(() => {})
  if (!buf || mine !== token) return mine !== token // superseded = not a failure
  const source = c.createBufferSource()
  source.buffer = buf
  // 40 ms fade-in so the first sample never pops
  const fade = c.createGain()
  fade.gain.setValueAtTime(0, c.currentTime)
  fade.gain.linearRampToValueAtTime(1, c.currentTime + 0.04)
  source.connect(fade).connect(master)
  source.onended = () => {
    if (current?.source === source) {
      current = null
      onEnded()
    }
  }
  source.start()
  current = { source, token: mine }
  return true
}

export function stopSong() {
  token++
  if (!current) return
  const { source } = current
  current = null
  source.onended = null
  try {
    source.stop()
  } catch {
    /* already stopped */
  }
  source.disconnect()
}

/* ------------------------------------------------------------------------- */
/*  Keep-awake: MacBook speakers (and many Bluetooth / monitor outputs) power  */
/*  down after a stretch of pure digital silence, and the first moments of     */
/*  sound after that come out choppy while they wake. While the gator is near  */
/*  the screen we feed the output an extremely faint noise (about −80 dBFS:    */
/*  inaudible, and under Chrome's "playing audio" tab-icon threshold of about  */
/*  −72 dBFS) so it never sees pure silence and stays awake.                   */
/* ------------------------------------------------------------------------- */

let keepAwakeNode: AudioBufferSourceNode | null = null
let keepAwakeWanted = false

function startKeepAwake() {
  const c = ctx
  if (!c || keepAwakeNode || c.state !== 'running') return
  const len = c.sampleRate // 1 s, looped
  const buf = c.createBuffer(1, len, c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 1e-4
  const src = c.createBufferSource()
  src.buffer = buf
  src.loop = true
  src.connect(c.destination)
  src.start()
  keepAwakeNode = src
}

function stopKeepAwake() {
  if (!keepAwakeNode) return
  try {
    keepAwakeNode.stop()
  } catch {
    /* already stopped */
  }
  keepAwakeNode.disconnect()
  keepAwakeNode = null
}

/** Turn the keep-awake signal on/off (it only runs once audio has been unlocked by a click). */
export function keepSpeakersAwake(on: boolean) {
  keepAwakeWanted = on
  if (on && !document.hidden) startKeepAwake()
  else stopKeepAwake()
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopKeepAwake()
    else if (keepAwakeWanted) startKeepAwake()
  })
}

