/* ========== Attendance ========== */
(function () {
  if (!document.getElementById('attendancePage')) return;
  const session = initLayout('attendance');
  if (!session) return;

  const classSelect = document.getElementById('attendanceClass');
  const dateInput = document.getElementById('attendanceDate');
  const loadBtn = document.getElementById('loadAttendanceBtn');
  const saveBtn = document.getElementById('saveAttendanceBtn');
  const markAllBtn = document.getElementById('markAllPresentBtn');
  const tbody = document.getElementById('attendanceTableBody');
  const emptyEl = document.getElementById('attendanceEmpty');
  const actionsEl = document.getElementById('attendanceActions');
  const historyBody = document.getElementById('attendanceHistoryBody');
  const historyEmpty = document.getElementById('attendanceHistoryEmpty');

  populateClassSelect(classSelect, false);
  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = 'Select a class';
  classSelect.insertBefore(placeholder, classSelect.firstChild);
  classSelect.value = '';
  setTodayValue(dateInput);

  function getStudentsForClass(classId) {
    return Storage.get('sms_students', []).filter(s => s.classId === classId);
  }

  function loadRoster() {
    hideAlert('attendanceAlert');
    const classId = classSelect.value;
    const date = dateInput.value;
    if (!classId) { showAlert('attendanceAlert', 'Please select a class.'); return; }
    if (!date) { showAlert('attendanceAlert', 'Please select a date.'); return; }

    const students = getStudentsForClass(classId);
    if (students.length === 0) {
      tbody.innerHTML = '';
      emptyEl.style.display = 'block';
      emptyEl.querySelector('strong').textContent = 'No students in this class';
      emptyEl.querySelector('p').textContent = 'Add students to this class first, then take attendance.';
      actionsEl.style.display = 'none';
      return;
    }

    // Prefill from existing record
    const attendance = Storage.get('sms_attendance', []);
    const existing = attendance.find(a => a.classId === classId && a.date === date);
    const existingMap = {};
    if (existing) {
      (existing.records || []).forEach(r => { existingMap[r.studentId] = r.status; });
    }

    emptyEl.style.display = 'none';
    actionsEl.style.display = 'flex';
    tbody.innerHTML = students.map(s => {
      const status = existingMap[s.id] || 'Present';
      return `
        <tr data-student-id="${escapeHtml(s.id)}">
          <td>
            <div class="student-cell">
              <span class="avatar-sm">${escapeHtml(getInitials(s.name))}</span>
              <div>
                <div class="student-name">${escapeHtml(s.name)}</div>
              </div>
            </div>
          </td>
          <td>${escapeHtml(s.id)}</td>
          <td>
            <select class="attendance-status" data-status-for="${escapeHtml(s.id)}" style="padding:8px 10px; border:1px solid var(--border); border-radius:8px; min-width:140px;">
              <option value="Present" ${status === 'Present' ? 'selected' : ''}>Present</option>
              <option value="Late" ${status === 'Late' ? 'selected' : ''}>Late</option>
              <option value="Absent" ${status === 'Absent' ? 'selected' : ''}>Absent</option>
              <option value="Excused" ${status === 'Excused' ? 'selected' : ''}>Excused</option>
            </select>
          </td>
        </tr>
      `;
    }).join('');
  }

  function renderHistory() {
    const attendance = Storage.get('sms_attendance', []);
    if (attendance.length === 0) {
      historyBody.innerHTML = '';
      historyEmpty.style.display = 'block';
      return;
    }
    historyEmpty.style.display = 'none';
    // newest first
    const sorted = [...attendance].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    historyBody.innerHTML = sorted.map(a => {
      const records = a.records || [];
      const present = records.filter(r => r.status === 'Present').length;
      const late = records.filter(r => r.status === 'Late').length;
      const absent = records.filter(r => r.status === 'Absent').length;
      return `
        <tr>
          <td>${formatDate(a.date)}</td>
          <td>${escapeHtml(getClassName(a.classId))}</td>
          <td><span class="badge badge-success">${present}</span></td>
          <td><span class="badge badge-warning">${late}</span></td>
          <td><span class="badge badge-danger">${absent}</span></td>
          <td>${records.length}</td>
        </tr>
      `;
    }).join('');
  }

  loadBtn.addEventListener('click', loadRoster);

  markAllBtn.addEventListener('click', () => {
    tbody.querySelectorAll('.attendance-status').forEach(sel => { sel.value = 'Present'; });
  });

  saveBtn.addEventListener('click', () => {
    hideAlert('attendanceAlert');
    const classId = classSelect.value;
    const date = dateInput.value;
    if (!classId || !date) { showAlert('attendanceAlert', 'Please select a class and date.'); return; }

    const rows = tbody.querySelectorAll('[data-student-id]');
    if (rows.length === 0) { showAlert('attendanceAlert', 'No students to save attendance for.'); return; }

    const records = [];
    rows.forEach(row => {
      const studentId = row.getAttribute('data-student-id');
      const sel = row.querySelector('.attendance-status');
      records.push({ studentId, status: sel ? sel.value : 'Present' });
    });

    const attendance = Storage.get('sms_attendance', []);
    const existingIndex = attendance.findIndex(a => a.classId === classId && a.date === date);
    const payload = {
      id: existingIndex >= 0 ? attendance[existingIndex].id : nextId('A', 'attendance'),
      date,
      classId,
      records
    };

    if (existingIndex >= 0) {
      attendance[existingIndex] = payload;
      showToast('Attendance updated.', 'success');
    } else {
      attendance.push(payload);
      showToast('Attendance saved.', 'success');
    }
    Storage.set('sms_attendance', attendance);
    renderHistory();
  });

  renderHistory();
})();
