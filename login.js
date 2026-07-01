// ===== LOGIN.JS =====
const USERS_KEY = 'studplay_users';
let users = [];

document.addEventListener('DOMContentLoaded', () => {
  try { users = JSON.parse(localStorage.getItem(USERS_KEY)) || []; } catch(e) { users = []; }
});

function saveUsers() { localStorage.setItem(USERS_KEY, JSON.stringify(users)); }

function showRegister() {
  document.getElementById('login-form').style.display = 'none';
  document.getElementById('register-form').style.display = 'block';
  document.getElementById('auth-title').textContent = 'Crear cuenta';
  document.getElementById('auth-sub').textContent = 'Registra tu correo para comenzar.';
  clearMsg();
}
function showLogin() {
  document.getElementById('register-form').style.display = 'none';
  document.getElementById('login-form').style.display = 'block';
  document.getElementById('auth-title').textContent = 'Iniciar sesión';
  document.getElementById('auth-sub').textContent = 'Accede a tu cuenta para continuar con tus metas.';
  clearMsg();
}
function showMsg(text, color) {
  const m = document.getElementById('auth-message');
  m.textContent = text; m.style.color = color || '#333';
}
function clearMsg() { showMsg(''); }

function registerUser() {
  const email = (document.getElementById('reg-email').value || '').trim().toLowerCase();
  const pass  = document.getElementById('reg-pass').value || '';
  if (!email || !pass) { showMsg('Ingresa email y contraseña.', '#d32f2f'); return; }
  if (users.some(u => u.email === email)) { showMsg('Ya existe una cuenta con ese correo.', '#d32f2f'); return; }
  users.push({ email, pass }); saveUsers();
  showMsg('Cuenta creada. Ya puedes iniciar sesión.', '#388e3c');
  showLogin();
}

function loginUser() {
  const email = (document.getElementById('login-email').value || '').trim().toLowerCase();
  const pass  = document.getElementById('login-pass').value || '';
  if (!email || !pass) { showMsg('Ingresa email y contraseña.', '#d32f2f'); return; }
  const user = users.find(u => u.email === email && u.pass === pass);
  if (!user) { showMsg('Credenciales incorrectas o usuario no registrado.', '#d32f2f'); return; }
  showMsg('Inicio de sesión exitoso. Redirigiendo...', '#388e3c');
  setTimeout(() => { window.location.href = 'index.html#app'; }, 900);
}
