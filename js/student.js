/* ========== Students List ========== */
(function () {
  if (!document.getElementById('studentsPage')) return;
  const session = initLayout('students');
  if (!session) return;

  const tbody = document.getElementById('studentsTableBody');
  const emptyEl = document.getElementById('studentsEmpty');
  const countEl = document.getElementById('studentCount');
  const searchEl = document.getElementById('studentSearch');
  const classFilter = document.getElementById('studentClassFilter');
  const statusFilter = document.getElementById('studentStatusFilter');

  populateClassSelect(classFilter, true, 'All Classes');

  function render() {
    const students = Storage.get('sms_students', []);
    const q = (searchEl.value || '').toLowerCase().trim();
    const classId = classFilter.value;
    const status = statusFilter.value;

    const filtered = students.filter(s => {
      const matchQ = !q || s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q) || (s.email || '').toLowerCase().includes(q);
      const matchClass = !classId || s.classId === classId;
      const matchStatus = !status || s.status === status;
      return matchQ && matchClass && matchStatus;
    });

    countEl.textContent = students.length;

    if (filtered.length === 0) {
      tbody.innerHTML = '';
      emptyEl.style.display = 'block';
      return;
    }

    emptyEl.style.display = 'none';
    tbody.innerHTML = filtered.map(s => `
      <tr>
        <td>
          <div class="student-cell">
            <span class="avatar-sm">${escapeHtml(getInitials(s.name))}</span>
            <div>
              <div class="student-name">${escapeHtml(s.name)}</div>
              <div class="student-id">${escapeHtml(s.id)}</div>
            </div>
          </div>
        </td>
        <td>${escapeHtml(getClassName(s.classId))}</td>
        <td>${escapeHtml(s.email || '-')}</td>
        <td>${escapeHtml(s.phone || '-')}</td>
        <td><span class="badge ${s.status === 'Active' ? 'badge-success' : 'badge-neutral'}">${escapeHtml(s.status || 'Active')}</span></td>
        <td>
          <div class="actions">
            <a class="link-btn" href="student-detail.html?id=${encodeURIComponent(s.id)}">View</a>
            <a class="link-btn" href="add-student.html?id=${encodeURIComponent(s.id)}">Edit</a>
            <button class="link-btn danger" data-delete-id="${escapeHtml(s.id)}" type="button">Delete</button>
          </div>
        </td>
      </tr>
    `).join('');

    tbody.querySelectorAll('[data-delete-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-delete-id');
        const student = students.find(x => x.id === id);
        confirmAction(`Delete student "${student ? student.name : id}"? This cannot be undone.`, () => {
          let list = Storage.get('sms_students', []);
          list = list.filter(x => x.id !== id);
          Storage.set('sms_students', list);

          // also remove from attendance/exam records
          let attendance = Storage.get('sms_attendance', []);
          attendance.forEach(a => { a.records = (a.records || []).filter(r => r.studentId !== id); });
          Storage.set('sms_attendance', attendance);
          let exams = Storage.get('sms_exams', []);
          exams.forEach(ex => { ex.records = (ex.records || []).filter(r => r.studentId !== id); });
          Storage.set('sms_exams', exams);

          showToast('Student deleted.', 'success');
          render();
        });
      });
    });
  }

  searchEl.addEventListener('input', render);
  classFilter.addEventListener('change', render);
  statusFilter.addEventListener('change', render);
  render();
})();
