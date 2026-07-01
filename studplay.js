// ===== STUDPLAY.JS — Navigation & Home =====

// --- Navigation ---
function goTo(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const target = document.getElementById('screen-' + screenId);
  if (target) target.classList.add('active');
}

function switchTab(tab) {
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => {
    n.classList.remove('active');
    const dot = n.querySelector('.nav-dot');
    if (dot) dot.remove();
  });
  const panel = document.getElementById('tab-' + tab);
  if (panel) panel.classList.add('active');
  const navBtn = document.querySelector(`.nav-item[data-tab="${tab}"]`);
  if (navBtn) {
    navBtn.classList.add('active');
    const dot = document.createElement('div'); dot.className = 'nav-dot';
    navBtn.appendChild(dot);
  }
  // Refresh dynamic data when switching tabs
  if (tab === 'tareas') { renderCourses(); renderTasks(); }
  if (tab === 'resumen') { renderStats(); }
  if (tab === 'mensajes') { renderMsgs(); }
  if (tab === 'pomodoro') { checkPomoTask(); }
}

window.addEventListener('DOMContentLoaded', () => {
  loadData();
  if (window.location.hash === '#app') {
    goTo('app'); switchTab('inicio');
  } else if (window.location.hash === '#pomodoro') {
    goTo('app'); switchTab('pomodoro');
  } else {
    goTo('welcome');
  }
  updateHomeCard();
  renderCourses();
  renderTasks();
});

// --- Users ---
const USERS_KEY = 'studplay_users';
let users = [];
function loadUsers() { try { users = JSON.parse(localStorage.getItem(USERS_KEY)) || []; } catch(e) { users = []; } }
function saveUsers() { localStorage.setItem(USERS_KEY, JSON.stringify(users)); }

function registerUser() {
  const email = (document.getElementById('reg-email').value || '').trim().toLowerCase();
  const pass  = document.getElementById('reg-pass').value || '';
  if (!email || !pass) { alert('Ingrese email y contraseña.'); return; }
  loadUsers();
  if (users.find(u => u.email === email)) { alert('Ya existe una cuenta con ese correo.'); return; }
  users.push({ email, pass }); saveUsers();
  alert('Cuenta creada. Ahora inicia sesión.'); goTo('login');
}

function loginAndEnter() {
  const email = (document.getElementById('inp-email').value || '').trim().toLowerCase();
  const pass  = document.getElementById('inp-pass').value || '';
  if (!email || !pass) { alert('Ingrese email y contraseña.'); return; }
  loadUsers();
  const user = users.find(u => u.email === email && u.pass === pass);
  if (!user) { alert('Credenciales incorrectas o usuario no registrado.'); return; }
  goTo('app'); switchTab('inicio');
}

function togglePass() {
  const inp = document.getElementById('inp-pass');
  inp.type = inp.type === 'password' ? 'text' : 'password';
}

// --- Courses & Tasks (shared with tasks.js logic, redefined here for SPA) ---
const COURSES_KEY = 'studplay_courses';
const TASKS_KEY   = 'studplay_tasks';
let courses = [];
let tasks   = [];

function seedDemoData() {
  if (localStorage.getItem('studplay_seeded')) return;
  localStorage.setItem('studplay_seeded', '1');
  if (localStorage.getItem(COURSES_KEY) !== null) return; // ya hay datos reales, no sobrescribir

  const demoCourses = [
    { id: 1001, name: 'Cálculo Diferencial', desc: 'Límites, derivadas y aplicaciones' },
    { id: 1002, name: 'Programación I', desc: 'Lógica y estructuras de datos' },
    { id: 1003, name: 'Historia Universal', desc: 'Siglo XX en adelante' }
  ];
  const demoTasks = [
    { id: 2001, title: 'Resolver guía de límites', due: '2026-07-02', courseId: 1001, done: true  },
    { id: 2002, title: 'Ejercicios de derivadas',   due: '2026-07-05', courseId: 1001, done: false },
    { id: 2003, title: 'Práctica de bucles for',    due: '2026-07-03', courseId: 1002, done: true  },
    { id: 2004, title: 'Proyecto: lista enlazada',  due: '2026-07-10', courseId: 1002, done: false },
    { id: 2005, title: 'Ensayo Guerra Fría',        due: '2026-07-04', courseId: 1003, done: true  },
    { id: 2006, title: 'Leer capítulo 8',           due: '2026-07-08', courseId: 1003, done: false }
  ];
  localStorage.setItem(COURSES_KEY, JSON.stringify(demoCourses));
  localStorage.setItem(TASKS_KEY, JSON.stringify(demoTasks));
  localStorage.setItem('studplay_pomos', '4');
}

function loadData() {
  seedDemoData();
  loadUsers();
  try { courses = JSON.parse(localStorage.getItem(COURSES_KEY)) || []; } catch(e) { courses = []; }
  try { tasks   = JSON.parse(localStorage.getItem(TASKS_KEY))   || []; } catch(e) { tasks   = []; }
}
function saveCourses() { localStorage.setItem(COURSES_KEY, JSON.stringify(courses)); }
function saveTasks()   { localStorage.setItem(TASKS_KEY,   JSON.stringify(tasks));   }

function openCourseModal() {
  document.getElementById('course-name').value = '';
  document.getElementById('course-desc').value = '';
  document.getElementById('course-modal').classList.add('open');
}
function closeCourseModal() { document.getElementById('course-modal').classList.remove('open'); }
function saveCourse() {
  const name = document.getElementById('course-name').value.trim();
  if (!name) { alert('Ingresa el nombre del curso.'); return; }
  courses.push({ id: Date.now(), name, desc: document.getElementById('course-desc').value.trim() });
  saveCourses(); renderCourses(); closeCourseModal();
}
function deleteCourse(id) {
  if (!confirm('¿Eliminar este curso y sus tareas?')) return;
  courses = courses.filter(c => c.id !== id);
  tasks   = tasks.filter(t => t.courseId !== id);
  saveCourses(); saveTasks(); renderCourses(); renderTasks();
}
function renderCourses() {
  const wrap = document.getElementById('courses-list'); if (!wrap) return;
  wrap.innerHTML = '';
  if (courses.length === 0) { wrap.innerHTML = '<div class="course-card">Sin cursos aún. Agrega uno.</div>'; return; }
  courses.forEach(c => {
    const pending = tasks.filter(t => t.courseId === c.id && !t.done).length;
    const card = document.createElement('div'); card.className = 'course-card';
    card.innerHTML = `
      <div class="course-title">${c.name}</div>
      <div class="course-desc">${c.desc||'Sin descripción'} · ${pending} pendiente(s)</div>
      <div style="margin-top:8px;display:flex;gap:8px;">
        <button class="btn-small" onclick="openTaskModal(${c.id})">+ Tarea</button>
        <button class="btn-small" style="color:#e53935" onclick="deleteCourse(${c.id})">Eliminar</button>
      </div>`;
    wrap.appendChild(card);
  });
}

let taskCourseId = null;
function openTaskModal(courseId) {
  const course = courses.find(c => c.id === courseId);
  if (!course && courses.length === 0) { alert('Primero crea un curso.'); return; }
  taskCourseId = courseId || courses[0].id;
  document.getElementById('task-title').value = '';
  document.getElementById('task-due').value   = '';
  const sel = document.getElementById('task-course');
  if (sel) {
    sel.innerHTML = '';
    courses.forEach(c => {
      const opt = document.createElement('option'); opt.value = c.id; opt.textContent = c.name;
      if (c.id === taskCourseId) opt.selected = true;
      sel.appendChild(opt);
    });
  }
  document.getElementById('task-modal').classList.add('open');
}
function closeTaskModal() { document.getElementById('task-modal').classList.remove('open'); }
function saveTask() {
  const title    = document.getElementById('task-title').value.trim();
  const due      = document.getElementById('task-due').value;
  const sel      = document.getElementById('task-course');
  const courseId = taskCourseId || (sel ? parseInt(sel.value, 10) : null);
  if (!title) { alert('Ingresa el título.'); return; }
  if (!courseId) { alert('Selecciona un curso.'); return; }
  tasks.push({ id: Date.now(), title, due, courseId, done: false });
  saveTasks(); renderTasks(); renderCourses(); closeTaskModal(); updateHomeCard();
}
function getCourseName(id) { const c = courses.find(x => x.id === id); return c ? c.name : 'Sin curso'; }

function renderTasks() {
  const wrap = document.getElementById('tasks-list'); if (!wrap) return;
  wrap.innerHTML = '';
  if (tasks.length === 0) { wrap.innerHTML = '<div class="course-card">No hay tareas. Agrega una.</div>'; return; }
  tasks.forEach(t => {
    const row = document.createElement('div'); row.className = 'task-row';
    row.innerHTML = `
      <div style="display:flex;align-items:center;flex:1;">
        <div class="task-check${t.done?' done':''}" onclick="toggleTask(${t.id})">${t.done?'✓':''}</div>
        <div class="task-info">
          <div class="task-name" style="${t.done?'text-decoration:line-through;opacity:0.5;':''}">${t.title}</div>
          <div class="task-meta">${getCourseName(t.courseId)}${t.due?' · '+t.due:''}</div>
        </div>
      </div>
      <div class="task-actions">
        <button class="btn-small" onclick="startPomoTask(${t.id})">⏱️</button>
        <button class="btn-small" onclick="deleteTask(${t.id})">🗑️</button>
      </div>`;
    wrap.appendChild(row);
  });
}
function toggleTask(id) {
  const t = tasks.find(x => x.id === id); if (!t) return;
  t.done = !t.done; saveTasks(); renderTasks(); updateHomeCard();
}
function deleteTask(id) {
  if (!confirm('¿Eliminar esta tarea?')) return;
  tasks = tasks.filter(x => x.id !== id); saveTasks(); renderTasks(); updateHomeCard();
}
function startPomoTask(id) {
  const t = tasks.find(x => x.id === id); if (!t) return;
  localStorage.setItem('studplay_pomo_task', JSON.stringify({ id: t.id, title: t.title }));
  switchTab('pomodoro');
}

// --- Pomodoro task banner ---
function checkPomoTask() {
  try {
    const stored = localStorage.getItem('studplay_pomo_task');
    if (!stored) return;
    const t = JSON.parse(stored);
    const lbl = document.getElementById('timer-label');
    const msg = document.getElementById('pomo-msg');
    if (lbl) lbl.textContent = `Tarea: ${t.title}`;
    if (msg) msg.textContent = `Enfócate en: ${t.title} 🍅`;
  } catch(e) {}
}

// --- Home card: update mascot based on level ---
function getDoneCount() { return tasks.filter(t => t.done).length; }
function getLevel(n) {
  if (n >= 15) return 5;
  if (n >= 10) return 4;
  if (n >= 6)  return 3;
  if (n >= 3)  return 2;
  return 1;
}
function updateHomeCard() {
  const done  = getDoneCount();
  const lvl   = getLevel(done);
  const img   = document.getElementById('home-mascot-img');
  const lvlEl = document.getElementById('home-level-label');
  if (img) img.src = `mas-n${lvl}.jpg`;
  if (lvlEl) lvlEl.textContent = `NIVEL ${lvl}`;
  // XP bar
  const xpFill = document.getElementById('xp-fill');
  const xpNum  = document.getElementById('xp-num');
  const xp = done * 50;
  const next = lvl * 300;
  if (xpFill) xpFill.style.width = Math.min(100, (xp % next) / next * 100) + '%';
  if (xpNum)  xpNum.textContent  = `${xp % next} / ${next}`;
  // Also update resumen mascot
  const resMascot = document.getElementById('resumen-mascot-img');
  if (resMascot) resMascot.src = `mas-n${lvl}.jpg`;
}

// --- Stats for resumen tab ---
function renderStats() {
  const done  = getDoneCount();
  const pomos = parseInt(localStorage.getItem('studplay_pomos') || '0');
  const xp    = done * 50 + pomos * 30;
  const el = id => document.getElementById(id);
  if (el('stat-tasks'))  el('stat-tasks').textContent  = done;
  if (el('stat-pomos'))  el('stat-pomos').textContent  = pomos;
  if (el('stat-xp'))     el('stat-xp').textContent     = xp;
  updateHomeCard();
}

// --- Messages tab: random motivational from mascot ---
const MOTIVATIONAL_MSGS = [
  { time: 'Hace 1 min', text: '¡Tu pollito te extraña un poco! Vuelve pronto. 🐥' },
  { time: 'Hace 5 min', text: '¿Intentamos un Pomodoro juntos? 🍅' },
  { time: 'Hace 20 min', text: 'Solo falta una tarea para subir de nivel. ¡Tú puedes!' },
  { time: 'Hace 1h', text: 'Hoy podemos avanzar aunque sea 10 minutos. Cada paso cuenta.' },
  { time: 'Hace 2h', text: 'Los grandes logros nacen de pequeños momentos de enfoque.' },
  { time: 'Hace 3h', text: '¡Estoy listo para estudiar contigo! Cuando quieras, empezamos.' },
  { time: 'Hace 4h', text: 'Tu constancia de hoy construye el éxito de mañana. 🌟' },
  { time: 'Hace 5h', text: 'Recuerda descansar también. Un pollito descansado estudia mejor. 💤' },
  { time: 'Ayer', text: 'Revisé tus tareas y tienes pendientes importantes. ¡Vamos!' },
  { time: 'Ayer', text: 'Tu mascota ha crecido gracias a tu esfuerzo. ¡Sigue así! 🌱' },
];

function renderMsgs() {
  const lvl = getLevel(getDoneCount());
  const banner = document.getElementById('msg-mascot-img');
  if (banner) banner.src = `mas-n${lvl}.jpg`;

  // Shuffle and pick 5
  const shuffled = [...MOTIVATIONAL_MSGS].sort(() => Math.random() - 0.5).slice(0, 5);
  const list = document.getElementById('msg-list');
  if (!list) return;
  list.innerHTML = '';
  shuffled.forEach(m => {
    const item = document.createElement('div'); item.className = 'msg-item';
    item.innerHTML = `
      <img src="mas-n${lvl}.jpg" class="msg-mascot" alt="mascota">
      <div class="msg-content">
        <div class="msg-meta">${m.time} · Study Chick</div>
        <div class="msg-text">${m.text}</div>
      </div>`;
    list.appendChild(item);
  });
}

// --- Reward modal ---
window.openRewardModal = function() {
  const lvl = getLevel(getDoneCount());
  const img = document.getElementById('reward-mascot-img');
  if (img) img.src = `mas-n${lvl}.jpg`;
  const modal = document.getElementById('reward-modal');
  if (modal) { modal.classList.add('open'); spawnConfetti(); }
  // Count pomodoro
  const pomos = parseInt(localStorage.getItem('studplay_pomos') || '0');
  localStorage.setItem('studplay_pomos', pomos + 1);
};

function spawnConfetti() {
  const c = document.getElementById('confetti'); if (!c) return;
  c.innerHTML = '';
  const colors = ['#FFD54F','#3F51B5','#FF8C00','#4CAF50','#E91E63','#00BCD4','#E53935'];
  for (let i = 0; i < 35; i++) {
    const p = document.createElement('div'); p.className = 'confetti-piece';
    p.style.left = Math.random()*100+'%'; p.style.top = Math.random()*20+'%';
    p.style.background = colors[Math.floor(Math.random()*colors.length)];
    p.style.animationDelay = Math.random()*0.8+'s';
    p.style.animationDuration = (1+Math.random()*0.8)+'s';
    p.style.transform = `rotate(${Math.random()*360}deg)`;
    c.appendChild(p);
  }
}
