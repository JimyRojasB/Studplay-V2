// --- Navigation ---
function goTo(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('screen-' + screenId).classList.add('active');
}

function loginAndEnter() {
  goTo('app');
  switchTab('inicio');
}

function togglePass() {
  const inp = document.getElementById('inp-pass');
  inp.type = inp.type === 'password' ? 'text' : 'password';
}

// --- Tab switching ---
function switchTab(tab) {
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => {
    n.classList.remove('active');
    const dot = n.querySelector('.nav-dot');
    if (dot) dot.remove();
  });
  document.getElementById('tab-' + tab).classList.add('active');
  const navBtn = document.querySelector(`.nav-item[data-tab="${tab}"]`);
  if (navBtn) {
    navBtn.classList.add('active');
    const dot = document.createElement('div');
    dot.className = 'nav-dot';
    navBtn.appendChild(dot);
  }
}

// --- Tasks ---
function toggleTask(el) {
  const check = el.querySelector('.task-check');
  if (check.classList.contains('done')) {
    check.classList.remove('done');
    check.textContent = '';
  } else {
    check.classList.add('done');
    check.textContent = '✓';
  }
}

// --- Pomodoro ---
let pomoDuration = 25 * 60;
let pomoRemaining = pomoDuration;
let pomoRunning = false;
let pomoInterval = null;
const msgs = ["¡Tú puedes!", "Estamos avanzando.", "Solo concéntrate un poco más.", "Cada minuto cuenta.", "Tu futuro yo te lo agradecerá."];

function startPomo() {
  if (pomoRunning) {
    clearInterval(pomoInterval);
    pomoRunning = false;
    document.getElementById('btn-start').textContent = 'Iniciar';
    document.getElementById('timer-circle').classList.remove('running');
    document.getElementById('timer-label').textContent = 'Mantén el foco';
  } else {
    pomoRunning = true;
    document.getElementById('btn-start').textContent = 'Pausar';
    document.getElementById('timer-circle').classList.add('running');
    pomoInterval = setInterval(() => {
      if (pomoRemaining <= 0) {
        clearInterval(pomoInterval);
        pomoRunning = false;
        document.getElementById('btn-start').textContent = 'Reiniciar';
        showReward();
        pomoRemaining = pomoDuration;
        return;
      }
      pomoRemaining--;
      const m = Math.floor(pomoRemaining / 60).toString().padStart(2,'0');
      const s = (pomoRemaining % 60).toString().padStart(2,'0');
      document.getElementById('timer-display').textContent = `${m}:${s}`;
      if (pomoRemaining % 60 === 0) {
        document.getElementById('pomo-msg').textContent = msgs[Math.floor(Math.random() * msgs.length)];
      }
    }, 1000);
  }
}

// --- Reward modal ---
function showReward() {
  if (pomoInterval) { clearInterval(pomoInterval); pomoRunning = false; }
  const modal = document.getElementById('reward-modal');
  modal.classList.add('open');
  spawnConfetti();
}

function closeReward() {
  document.getElementById('reward-modal').classList.remove('open');
  document.getElementById('confetti').innerHTML = '';
  document.getElementById('timer-display').textContent = '25:00';
  document.getElementById('btn-start').textContent = 'Iniciar';
  document.getElementById('timer-circle').classList.remove('running');
  document.getElementById('pomo-msg').textContent = 'Cuando estés listo, empezamos.';
  pomoRemaining = pomoDuration;
  pomoRunning = false;
}

function spawnConfetti() {
  const container = document.getElementById('confetti');
  container.innerHTML = '';
  const colors = ['#FFD54F','#3F51B5','#FF8C00','#4CAF50','#E91E63','#00BCD4'];
  for (let i = 0; i < 30; i++) {
    const p = document.createElement('div');
    p.className = 'confetti-piece';
    p.style.left = Math.random() * 100 + '%';
    p.style.top = Math.random() * 30 + '%';
    p.style.background = colors[Math.floor(Math.random() * colors.length)];
    p.style.animationDelay = Math.random() * 0.8 + 's';
    p.style.animationDuration = (1 + Math.random() * 0.8) + 's';
    p.style.transform = `rotate(${Math.random() * 360}deg)`;
    container.appendChild(p);
  }
}
