// ===== POMODORO.JS =====

const POMO_MSGS = [
  "¡Tú puedes, campeón! 🔥",
  "Cada minuto cuenta para tu futuro.",
  "Tu mascota está orgullosa de ti. 🐥",
  "Solo concéntrate un poco más.",
  "¡Estamos volando! Sigue así.",
  "Tu futuro yo te lo agradecerá.",
  "Los grandes logros nacen de pequeños momentos.",
  "Respira y enfócate. Vas muy bien.",
  "¡Ya pasó casi la mitad!",
  "Tu constancia construye tu éxito."
];

const POMO_MODES = {
  foco: 25 * 60,
  corto: 5 * 60,
  largo: 15 * 60
};

let pomoDuration  = POMO_MODES.foco;
let pomoRemaining = pomoDuration;
let pomoRunning   = false;
let pomoInterval  = null;
let currentMode   = 'foco';

function setPomoMode(mode) {
  if (pomoRunning) return;
  currentMode = mode;
  pomoDuration = POMO_MODES[mode];
  pomoRemaining = pomoDuration;
  updateTimerDisplay();
  document.querySelectorAll('.pomo-mode-btn').forEach(b => b.classList.remove('active'));
  document.querySelector(`.pomo-mode-btn[data-mode="${mode}"]`)?.classList.add('active');
  document.getElementById('timer-label').textContent =
    mode === 'foco' ? 'Sesión de enfoque' : mode === 'corto' ? 'Descanso corto' : 'Descanso largo';
}

function updateTimerDisplay() {
  const m = Math.floor(pomoRemaining / 60).toString().padStart(2, '0');
  const s = (pomoRemaining % 60).toString().padStart(2, '0');
  document.getElementById('timer-display').textContent = `${m}:${s}`;
}

function startPomo() {
  if (pomoRunning) {
    // Pause
    clearInterval(pomoInterval);
    pomoRunning = false;
    document.getElementById('btn-start').textContent = 'Reanudar';
    document.getElementById('tomato-body').classList.remove('running');
  } else {
    // Start / Resume
    pomoRunning = true;
    document.getElementById('btn-start').textContent = 'Pausar';
    document.getElementById('tomato-body').classList.add('running');
    pomoInterval = setInterval(() => {
      if (pomoRemaining <= 0) {
        clearInterval(pomoInterval);
        pomoRunning = false;
        showReward();
        pomoRemaining = pomoDuration;
        return;
      }
      pomoRemaining--;
      updateTimerDisplay();
      // Change mascot message every minute
      if (pomoRemaining % 60 === 0) {
        showRandomPomoMsg();
      }
    }, 1000);
  }
}

function showRandomPomoMsg() {
  const el = document.getElementById('pomo-msg');
  if (el) el.textContent = POMO_MSGS[Math.floor(Math.random() * POMO_MSGS.length)];
}

function resetPomo() {
  clearInterval(pomoInterval);
  pomoRunning = false;
  pomoRemaining = pomoDuration;
  updateTimerDisplay();
  document.getElementById('btn-start').textContent = 'Iniciar';
  document.getElementById('tomato-body').classList.remove('running');
  document.getElementById('timer-label').textContent = 'Sesión de enfoque';
  const el = document.getElementById('pomo-msg');
  if (el) el.textContent = 'Cuando estés listo, empezamos. 🍅';
}

// Show reward modal (defined in main app JS, called here too)
function showReward() {
  if (typeof window.openRewardModal === 'function') {
    window.openRewardModal();
  } else {
    const modal = document.getElementById('reward-modal');
    if (modal) { modal.classList.add('open'); spawnConfetti(); }
  }
}

function spawnConfetti() {
  const container = document.getElementById('confetti');
  if (!container) return;
  container.innerHTML = '';
  const colors = ['#FFD54F','#3F51B5','#FF8C00','#4CAF50','#E91E63','#00BCD4','#E53935'];
  for (let i = 0; i < 35; i++) {
    const p = document.createElement('div');
    p.className = 'confetti-piece';
    p.style.left = Math.random() * 100 + '%';
    p.style.top  = Math.random() * 20 + '%';
    p.style.background = colors[Math.floor(Math.random() * colors.length)];
    p.style.animationDelay    = Math.random() * 0.8 + 's';
    p.style.animationDuration = (1 + Math.random() * 0.8) + 's';
    p.style.transform = `rotate(${Math.random() * 360}deg)`;
    container.appendChild(p);
  }
}

function closeReward() {
  const modal = document.getElementById('reward-modal');
  if (modal) modal.classList.remove('open');
  const conf = document.getElementById('confetti');
  if (conf) conf.innerHTML = '';
  resetPomo();
}

// Rotate mascot message every 30s while on pomodoro tab
function startMascotRotation() {
  showRandomPomoMsg();
  setInterval(() => {
    if (!pomoRunning) showRandomPomoMsg();
  }, 30000);
}

document.addEventListener('DOMContentLoaded', () => {
  updateTimerDisplay();
  startMascotRotation();
  // Set default mode button active
  const defaultBtn = document.querySelector('.pomo-mode-btn[data-mode="foco"]');
  if (defaultBtn) defaultBtn.classList.add('active');
});
