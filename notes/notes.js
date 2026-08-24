/* ============================================================
   OSMAN.SYS — /notes/
   Minimal behavior for the notes pages: theme cycling, plus just
   enough of the background-music logic (shared with script.js via
   the same localStorage key) that music doesn't just cut out the
   moment you leave the homepage.
   (script.js itself is intentionally NOT reused here — it also
   wires up the boot screen, matrix rain, avatar buddy, and Snake
   game, all of which reach for DOM elements that don't exist on
   these pages.)
   ============================================================ */

// ========== THEME CYCLING ==========
const themes = ['', 'theme-amber', 'theme-blue', 'theme-pink'];
let themeIdx = 0;

function cycleTheme() {
  document.body.classList.remove(...themes.filter(t => t));
  themeIdx = (themeIdx + 1) % themes.length;
  if (themes[themeIdx]) document.body.classList.add(themes[themeIdx]);
}

// ========== BACKGROUND MUSIC ==========
// This is a static multi-page site, not an SPA — the <audio> element
// doesn't survive a navigation, so true gapless playback isn't
// possible without turning the whole site into an SPA. What this does
// instead: persist on/off *and* playback position to localStorage
// (shared with the homepage's script.js via the same keys), so the
// next page's audio picks up within a couple seconds of where the
// last one left off, instead of jumping back to the start every time.
const MUSIC_KEY = 'osmansys_music_on';
const MUSIC_POS_KEY = 'osmansys_music_pos';
const bgMusic = document.getElementById('bg-music');
const BG_MUSIC_VOL = 0.15;
let musicOn = false;

function getStoredMusicPref() {
  try { return localStorage.getItem(MUSIC_KEY) === '1'; } catch (e) { return false; }
}
function setStoredMusicPref(on) {
  try { localStorage.setItem(MUSIC_KEY, on ? '1' : '0'); } catch (e) { /* ignore */ }
}
function getStoredMusicPos() {
  try { return parseFloat(localStorage.getItem(MUSIC_POS_KEY)) || 0; } catch (e) { return 0; }
}
function setStoredMusicPos(t) {
  try { localStorage.setItem(MUSIC_POS_KEY, String(t)); } catch (e) { /* ignore */ }
}

function setMusicLabel() {
  const btn = document.getElementById('music-btn');
  if (btn) btn.innerHTML = musicOn ? '♫ ON' : '♫ OFF';
}

const MUSIC_CREDIT = '♫ Now playing: "Hero\'s Shadow" — My Hero Academia';
let musicCreditTimer = null;
function showMusicCredit() {
  const el = document.getElementById('now-playing');
  if (!el) return;
  el.textContent = MUSIC_CREDIT;
  el.classList.add('show');
  clearTimeout(musicCreditTimer);
  musicCreditTimer = setTimeout(() => el.classList.remove('show'), 4000);
}

if (bgMusic) {
  setInterval(() => { if (musicOn && !bgMusic.paused) setStoredMusicPos(bgMusic.currentTime); }, 2000);
  window.addEventListener('pagehide', () => { if (musicOn) setStoredMusicPos(bgMusic.currentTime); });
}

function seekToStoredPosition() {
  const pos = getStoredMusicPos();
  if (!pos) return;
  if (bgMusic.readyState >= 1) {
    bgMusic.currentTime = pos % (bgMusic.duration || Infinity);
  } else {
    bgMusic.addEventListener('loadedmetadata', () => {
      bgMusic.currentTime = pos % (bgMusic.duration || Infinity);
    }, { once: true });
  }
}

function startMusic() {
  if (!bgMusic) return;
  bgMusic.volume = BG_MUSIC_VOL;
  seekToStoredPosition();
  const p = bgMusic.play();
  if (p && p.catch) p.catch(() => {}); // autoplay can still be blocked; the
                                        // gesture handler below retries it
  musicOn = true;
  setStoredMusicPref(true);
  setMusicLabel();
  showMusicCredit();
}

function toggleMusic() {
  if (musicOn) {
    bgMusic.pause();
    musicOn = false;
    setStoredMusicPref(false);
    setMusicLabel();
  } else {
    startMusic();
  }
}

// Retry on the first real interaction with this page, in case the
// carried-over "music should be on" preference got blocked by the
// browser's autoplay policy on this fresh page load.
function primeMusicOnFirstGesture(e) {
  if (musicOn && bgMusic && !bgMusic.paused) return;
  if (!getStoredMusicPref()) return;
  if (e && e.target && e.target.closest && e.target.closest('#music-btn')) return;
  window.removeEventListener('pointerdown', primeMusicOnFirstGesture);
  window.removeEventListener('keydown', primeMusicOnFirstGesture);
  startMusic();
}
window.addEventListener('pointerdown', primeMusicOnFirstGesture);
window.addEventListener('keydown', primeMusicOnFirstGesture);

window.addEventListener('DOMContentLoaded', () => {
  setMusicLabel();
  if (getStoredMusicPref()) startMusic();
});
