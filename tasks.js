// ===== TASKS.JS =====
const COURSES_KEY = 'studplay_courses';
const TASKS_KEY   = 'studplay_tasks';
let courses = [];
let tasks   = [];

function loadData() {
  try { courses = JSON.parse(localStorage.getItem(COURSES_KEY)) || []; } catch(e) { courses = []; }
  try { tasks   = JSON.parse(localStorage.getItem(TASKS_KEY))   || []; } catch(e) { tasks   = []; }
}
function saveCourses() { localStorage.setItem(COURSES_KEY, JSON.stringify(courses)); }
function saveTasks()   { localStorage.setItem(TASKS_KEY,   JSON.stringify(tasks));   }

// ---- COURSES ----
function openCourseModal() {
  document.getElementById('course-name').value = '';
  document.getElementById('course-desc').value = '';
  document.getElementById('course-modal').classList.add('open');
}
function closeCourseModal() { document.getElementById('course-modal').classList.remove('open'); }

function saveCourse() {
  const name = document.getElementById('course-name').value.trim();
  if (!name) { alert('Ingresa el nombre del curso.'); return; }
  const desc = document.getElementById('course-desc').value.trim();
  courses.push({ id: Date.now(), name, desc });
  saveCourses(); renderCourses(); closeCourseModal();
}

function deleteCourse(id) {
  if (!confirm('¿Eliminar este curso y todas sus tareas?')) return;
  courses = courses.filter(c => c.id !== id);
  tasks   = tasks.filter(t => t.courseId !== id);
  saveCourses(); saveTasks(); renderCourses(); renderTasks();
}

function renderCourses() {
  const wrap = document.getElementById('courses-list');
  if (!wrap) return;
  wrap.innerHTML = '';
  if (courses.length === 0) {
    wrap.innerHTML = '<div class="course-card">Aún no hay cursos. Usa "+ Agregar curso" para crear uno.</div>'; return;
  }
  courses.forEach(c => {
    const pending = tasks.filter(t => t.courseId === c.id && !t.done).length;
    const card = document.createElement('div'); card.className = 'course-card';
    card.innerHTML = `
      <div class="course-title">${c.name}</div>
      <div class="course-desc">${c.desc || 'Sin descripción'} · ${pending} tarea(s) pendiente(s)</div>
      <div style="margin-top:8px; display:flex; gap:8px; flex-wrap:wrap;">
        <button class="btn-small" onclick="openTaskModal(${c.id})">+ Añadir tarea</button>
        <button class="btn-small" style="color:#e53935;" onclick="deleteCourse(${c.id})">Eliminar</button>
      </div>`;
    wrap.appendChild(card);
  });
}

// ---- TASKS ----
let taskCourseId = null;

function openTaskModal(courseId) {
  const course = courses.find(c => c.id === courseId);
  if (!course) { alert('Primero crea un curso.'); return; }
  taskCourseId = courseId;
  document.getElementById('task-title').value = '';
  document.getElementById('task-due').value   = '';
  // If modal has a course name label
  const nameEl = document.getElementById('task-course-name');
  if (nameEl) nameEl.value = course.name;
  // Legacy select support
  const sel = document.getElementById('task-course');
  if (sel) {
    sel.innerHTML = '';
    courses.forEach(c => {
      const opt = document.createElement('option'); opt.value = c.id; opt.textContent = c.name;
      if (c.id === courseId) opt.selected = true;
      sel.appendChild(opt);
    });
  }
  document.getElementById('task-modal').classList.add('open');
}

function openTaskModalAny() {
  if (courses.length === 0) { alert('Primero crea un curso.'); return; }
  openTaskModal(courses[0].id);
}

function closeTaskModal() { document.getElementById('task-modal').classList.remove('open'); }

function saveTask() {
  const title    = document.getElementById('task-title').value.trim();
  const due      = document.getElementById('task-due').value;
  const sel      = document.getElementById('task-course');
  const nameEl   = document.getElementById('task-course-name');
  const courseId = taskCourseId || (sel ? parseInt(sel.value, 10) : null);
  if (!title) { alert('Ingresa el título de la tarea.'); return; }
  if (!courseId) { alert('Selecciona un curso.'); return; }
  tasks.push({ id: Date.now(), title, due, courseId, done: false });
  saveTasks(); renderTasks();
  // if in courses view, re-render
  const cl = document.getElementById('courses-list');
  if (cl) renderCourses();
  closeTaskModal();
}

function toggleCompleteTask(id) {
  const t = tasks.find(x => x.id === id); if (!t) return;
  t.done = !t.done; saveTasks(); renderTasks();
}

function deleteTask(id) {
  if (!confirm('¿Eliminar esta tarea?')) return;
  tasks = tasks.filter(x => x.id !== id); saveTasks(); renderTasks();
}

function getCourseName(id) { const c = courses.find(x => x.id === id); return c ? c.name : 'Sin curso'; }

function renderTasks() {
  const wrap = document.getElementById('tasks-list');
  if (!wrap) return;
  wrap.innerHTML = '';
  if (tasks.length === 0) {
    wrap.innerHTML = '<div class="course-card">No hay tareas. Agrega una nueva.</div>'; return;
  }
  tasks.forEach(t => {
    const row = document.createElement('div'); row.className = 'task-row';
    row.innerHTML = `
      <div style="display:flex;align-items:center;flex:1;">
        <div class="task-check${t.done?' done':''}" onclick="toggleCompleteTask(${t.id})">${t.done?'✓':''}</div>
        <div class="task-info">
          <div class="task-name" style="${t.done?'text-decoration:line-through;opacity:0.5;':''}">${t.title}</div>
          <div class="task-meta">${getCourseName(t.courseId)}${t.due?' · '+t.due:''}</div>
        </div>
      </div>
      <div class="task-actions">
        <button class="btn-small" onclick="goPomodoro(${t.id})">⏱️</button>
        <button class="btn-small" onclick="deleteTask(${t.id})">🗑️</button>
      </div>`;
    wrap.appendChild(row);
  });
}

function goPomodoro(taskId) {
  const t = tasks.find(x => x.id === taskId);
  if (t) {
    localStorage.setItem('studplay_pomo_task', JSON.stringify({ id: t.id, title: t.title }));
  }
  // Navigate to pomodoro tab in studplay.html
  window.location.href = 'studplay.html#pomodoro';
}

document.addEventListener('DOMContentLoaded', () => {
  loadData(); renderCourses(); renderTasks();
});
