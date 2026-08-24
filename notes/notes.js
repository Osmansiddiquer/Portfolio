/* ============================================================
   OSMAN.SYS — /notes/
   Minimal behavior for the notes pages: just theme cycling.
   (The homepage's script.js is intentionally NOT reused here —
   it wires up the boot screen, matrix rain, avatar buddy, and
   Snake game, all of which reach for DOM elements that don't
   exist on these pages.)
   ============================================================ */

const themes = ['', 'theme-amber', 'theme-blue', 'theme-pink'];
let themeIdx = 0;

function cycleTheme() {
  document.body.classList.remove(...themes.filter(t => t));
  themeIdx = (themeIdx + 1) % themes.length;
  if (themes[themeIdx]) document.body.classList.add(themes[themeIdx]);
}
