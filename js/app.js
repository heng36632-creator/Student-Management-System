/* ========== Storage Helpers ========== */
const Storage = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },
  remove(key) {
    localStorage.removeItem(key);
  }
};

/* ========== Seed Demo Data ========== */
function seedData() {
  if (Storage.get('sms_seeded')) return;

  const teachers = [
    { id: 'T001', name: 'Maria Santos', email: 'maria.santos@school.edu', phone: '0917-100-0001', subject: 'Mathematics', status: 'Active' },
    { id: 'T002', name: 'James Lee', email: 'james.lee@school.edu', phone: '0917-100-0002', subject: 'Science', status: 'Active' },
    { id: 'T003', name: 'Ana Reyes', email: 'ana.reyes@school.edu', phone: '0917-100-0003', subject: 'English', status: 'Active' }
  ];

  const classes = [
    { id: 'C001', name: 'Grade 10 - A', grade: '10', teacherId: 'T001', room: 'Room 101' },
    { id: 'C002', name: 'Grade 10 - B', grade: '10', teacherId: 'T002', room: 'Room 102' },
    { id: 'C003', name: 'Grade 11 - A', grade: '11', teacherId: 'T003', room: 'Room 201' }
  ];

  const students = [
    { id: 'S001', name: 'Liam Cruz', email: 'liam.cruz@student.edu', phone: '0918-200-0001', gender: 'Male', dob: '2008-04-12', classId: 'C001', address: 'Quezon City', status: 'Active', enrollDate: '2024-06-10' },
    { id: 'S002', name: 'Sophia Tan', email: 'sophia.tan@student.edu', phone: '0918-200-0002', gender: 'Female', dob: '2008-09-25', classId: 'C001', address: 'Makati City', status: 'Active', enrollDate: '2024-06-10' },
    { id: 'S003', name: 'Noah Garcia', email: 'noah.garcia@student.edu', phone: '0918-200-0003', gender: 'Male', dob: '2008-01-30', classId: 'C002', address: 'Pasig City', status: 'Active', enrollDate: '2024-06-11' },
    { id: 'S004', name: 'Emma Lim', email: 'emma.lim@student.edu', phone: '0918-200-0004', gender: 'Female', dob: '2007-11-05', classId: 'C002', address: 'Taguig City', status: 'Inactive', enrollDate: '2024-06-11' },
    { id: 'S005', name: 'Oliver Ramos', email: 'oliver.ramos@student.edu', phone: '0918-200-0005', gender: 'Male', dob: '2007-07-18', classId: 'C003', address: 'Manila', status: 'Active', enrollDate: '2024-06-12' }
  ];

  const today = new Date().toISOString().slice(0, 10);
  const attendance = [
    {
      id: 'A001', date: today, classId: 'C001',
      records: [
        { studentId: 'S001', status: 'Present' },
        { studentId: 'S002', status: 'Late' }
      ]
    }
  ];

  const exams = [
    {
      id: 'E001', name: 'Midterm Exam', classId: 'C001', date: '2026-03-15', subject: 'Mathematics',
      records: [
        { studentId: 'S001', score: 88, maxScore: 100 },
        { studentId: 'S002', score: 92, maxScore: 100 }
      ]
    },
    {
      id: 'E002', name: 'Quiz 1', classId: 'C002', date: '2026-04-05', subject: 'Science',
      records: [
        { studentId: 'S003', score: 45, maxScore: 50 },
        { studentId: 'S004', score: 40, maxScore: 50 }
      ]
    }
  ];

  Storage.set('sms_teachers', teachers);
  Storage.set('sms_classes', classes);
  Storage.set('sms_students', students);
  Storage.set('sms_attendance', attendance);
  Storage.set('sms_exams', exams);
  Storage.set('sms_counters', { student: 6, teacher: 4, class: 4, attendance: 2, exam: 3 });
  Storage.set('sms_seeded', true);
}

function nextId(prefix, counterKey) {
  const counters = Storage.get('sms_counters', { student: 1, teacher: 1, class: 1, attendance: 1, exam: 1 });
  const n = counters[counterKey] || 1;
  counters[counterKey] = n + 1;
  Storage.set('sms_counters', counters);
  return prefix + String(n).padStart(3, '0');
}

/* ========== Generic Helpers ========== */
function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getQueryParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function getInitials(name) {
  if (!name) return '?';
  return name.trim().split(/\s+/).slice(0, 2).map(p => p[0].toUpperCase()).join('');
}

function getClassName(classId) {
  const classes = Storage.get('sms_classes', []);
  const found = classes.find(c => c.id === classId);
  return found ? found.name : 'Unassigned';
}

function getTeacherName(teacherId) {
  const teachers = Storage.get('sms_teachers', []);
  const found = teachers.find(t => t.id === teacherId);
  return found ? found.name : 'Unassigned';
}

function getStudentName(studentId) {
  const students = Storage.get('sms_students', []);
  const found = students.find(s => s.id === studentId);
  return found ? found.name : 'Unknown';
}

/* ========== UI Helpers ========== */
function showAlert(id, message, type = 'error') {
  const el = document.getElementById(id);
  if (!el) return;
  el.className = `alert show alert-${type}`;
  el.textContent = message;
}

function hideAlert(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.className = 'alert';
  el.textContent = '';
}

function showToast(message, type = 'success') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 250);
  }, 2600);
}

/* ========== Layout / Session ========== */
function getSession() {
  return Storage.get('sms_session', null);
}

function requireAuth() {
  const session = getSession();
  if (!session) {
    const inSub = window.location.pathname.includes('/students/') ||
                  window.location.pathname.includes('/teacher/') ||
                  window.location.pathname.includes('/class/') ||
                  window.location.pathname.includes('/attendance/') ||
                  window.location.pathname.includes('/exam/');
    window.location.href = inSub ? '../login.html' : 'login.html';
    return null;
  }
  return session;
}

function logout() {
  Storage.remove('sms_session');
  const inSub = window.location.pathname.includes('/students/') ||
                window.location.pathname.includes('/teacher/') ||
                window.location.pathname.includes('/class/') ||
                window.location.pathname.includes('/attendance/') ||
                window.location.pathname.includes('/exam/');
  window.location.href = inSub ? '../login.html' : 'login.html';
}

function initLayout(activePage) {
  const session = requireAuth();
  if (!session) return null;

  const nameEl = document.getElementById('currentUserName');
  const roleEl = document.getElementById('currentUserRole');
  const avatarEl = document.getElementById('currentUserAvatar');
  if (nameEl) nameEl.textContent = session.name;
  if (roleEl) roleEl.textContent = session.role;
  if (avatarEl) avatarEl.textContent = getInitials(session.name);

  // Highlight active nav
  document.querySelectorAll('[data-page]').forEach(link => {
    if (link.dataset.page === activePage) link.classList.add('active');
  });

  // Logout
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) logoutBtn.addEventListener('click', (e) => { e.preventDefault(); logout(); });

  // Mobile sidebar toggle
  const toggle = document.getElementById('sidebarToggle');
  const sidebar = document.querySelector('.sidebar');
  const backdrop = document.getElementById('sidebarBackdrop');
  function openSidebar() { sidebar && sidebar.classList.add('open'); backdrop && backdrop.classList.add('show'); }
  function closeSidebar() { sidebar && sidebar.classList.remove('open'); backdrop && backdrop.classList.remove('show'); }
  if (toggle) toggle.addEventListener('click', () => sidebar && sidebar.classList.contains('open') ? closeSidebar() : openSidebar());
  if (backdrop) backdrop.addEventListener('click', closeSidebar);

  return session;
}

/* ========== Confirm Modal ========== */
function confirmAction(message, onConfirm) {
  const overlay = document.getElementById('confirmModal');
  const msg = document.getElementById('confirmMessage');
  const yesBtn = document.getElementById('confirmYes');
  if (!overlay || !msg || !yesBtn) {
    if (window.confirm(message)) onConfirm();
    return;
  }
  msg.textContent = message;
  overlay.classList.add('show');

  const cleanup = () => {
    overlay.classList.remove('show');
    // replace buttons to drop old listeners
    const y = document.getElementById('confirmYes');
    const n = document.getElementById('confirmNo');
    const c = document.getElementById('confirmCancel');
    if (y) y.replaceWith(y.cloneNode(true));
    if (n) n.replaceWith(n.cloneNode(true));
    if (c) c.replaceWith(c.cloneNode(true));
  };

  const newYes = document.getElementById('confirmYes');
  const newNo = document.getElementById('confirmNo');
  const newCancel = document.getElementById('confirmCancel');
  newYes.addEventListener('click', () => { cleanup(); onConfirm(); });
  if (newNo) newNo.addEventListener('click', cleanup);
  if (newCancel) newCancel.addEventListener('click', cleanup);
  overlay.addEventListener('click', function handler(e) {
    if (e.target === overlay) { overlay.removeEventListener('click', handler); cleanup(); }
  });
}

/* ========== Misc ========== */
function populateClassSelect(selectEl, includeAll = false, allLabel = 'All Classes') {
  if (!selectEl) return;
  const classes = Storage.get('sms_classes', []);
  const current = selectEl.value;
  selectEl.innerHTML = '';
  if (includeAll) {
    const opt = document.createElement('option');
    opt.value = '';
    opt.textContent = allLabel;
    selectEl.appendChild(opt);
  }
  classes.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = c.name;
    selectEl.appendChild(opt);
  });
  if (current) selectEl.value = current;
}

function setTodayValue(inputEl) {
  if (!inputEl || inputEl.value) return;
  inputEl.value = new Date().toISOString().slice(0, 10);
}

// Auto-seed on load
seedData();
