// ── STORAGE — localStorage helpers ────────────────

function loadActiveLots() {
  try { return JSON.parse(localStorage.getItem('brexa_active') || '{}'); } catch(e) { return {}; }
}
function saveActiveLots() {
  localStorage.setItem('brexa_active', JSON.stringify(activeLots));
}
function loadDB() {
  try { return JSON.parse(localStorage.getItem('brexa_db') || '{}'); } catch(e) { return {}; }
}
function saveDB(db) {
  localStorage.setItem('brexa_db', JSON.stringify(db));
}
function loadCompleted() {
  try { return JSON.parse(localStorage.getItem('brexa_completed') || '[]'); } catch(e) { return []; }
}
function saveCompleted() {
  localStorage.setItem('brexa_completed', JSON.stringify(completedLots));
}