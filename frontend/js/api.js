const API_BASE = 'http://localhost:5000/api';

// ─── SESSION ─────────────────────────────────────────────────────────────────
function getToken()  { return localStorage.getItem('chat_token'); }
function getUser()   { const u = localStorage.getItem('chat_user'); return u ? JSON.parse(u) : null; }
function setSession(token, user) {
  localStorage.setItem('chat_token', token);
  localStorage.setItem('chat_user', JSON.stringify(user));
}
function clearSession() {
  localStorage.removeItem('chat_token');
  localStorage.removeItem('chat_user');
}
function requireAuth() {
  if (!getToken() || !getUser()) { window.location.href = '../index.html'; return false; }
  return true;
}

// ─── HTTP ─────────────────────────────────────────────────────────────────────
async function api(method, endpoint, body = null) {
  const opts = { method, headers: { 'Content-Type': 'application/json' } };
  const token = getToken();
  if (token) opts.headers['Authorization'] = `Bearer ${token}`;
  if (body)  opts.body = JSON.stringify(body);
  const res  = await fetch(`${API_BASE}${endpoint}`, opts);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'API Error');
  return data;
}
const GET    = (ep)    => api('GET',    ep);
const POST   = (ep, b) => api('POST',   ep, b);
const PUT    = (ep, b) => api('PUT',    ep, b);
const DELETE = (ep)    => api('DELETE', ep);

// ─── TOAST ─────────────────────────────────────────────────────────────────────
function showToast(msg, type = 'info') {
  let c = document.getElementById('toast-container');
  if (!c) { c = document.createElement('div'); c.id = 'toast-container'; document.body.appendChild(c); }
  const t = document.createElement('div');
  t.className = `toast toast-${type}`;
  t.textContent = msg;
  c.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.remove(), 400); }, 3000);
}

// ─── UTILS ─────────────────────────────────────────────────────────────────────
function timeAgo(date) {
  const d = new Date(date);
  const now = new Date();
  const diff = (now - d) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return Math.floor(diff / 60) + 'm ago';
  if (diff < 86400) return Math.floor(diff / 3600) + 'h ago';
  return d.toLocaleDateString();
}

function formatTime(date) {
  return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatDay(date) {
  const d = new Date(date);
  const today = new Date();
  const yesterday = new Date(); yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString(undefined, { month: 'long', day: 'numeric' });
}

function avatarStyle(color) {
  return `background:${color || '#6366f1'};`;
}

function initials(name) {
  return (name || '?').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}
