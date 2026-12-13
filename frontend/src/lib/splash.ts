// Fades out the start-up splash from index.html once it has shown for SHOW_MS (counted from page load),
// so every open or refresh shows "ImpactMesh AI" for about 2-3 seconds before the app.
const SHOW_MS = 2200
const FADE_MS = 450

export function hideSplash() {
  const splash = document.getElementById('splash')
  if (!splash) return
  const wait = Math.max(0, SHOW_MS - performance.now())
  window.setTimeout(() => {
    splash.classList.add('splash-out')
    window.setTimeout(() => splash.remove(), FADE_MS)
  }, wait)
}
