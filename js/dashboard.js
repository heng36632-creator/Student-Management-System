/* ========== Dashboard ========== */
(function () {
  if (!document.getElementById('dashboardPage')) return;
  const session = initLayout('dashboard');
  if (!session) return;

  const students = Storage.get('sms_students', []);
  const teachers = Storage.get('sms_teachers', []);
  const classes = Storage.get('sms_classes', []);
  const exams = Storage.get('sms_exams', []);

  const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setText('statStudents', students.length);
  setText('statTeachers', teachers.length);
  setText('statClasses', classes.length);
  setText('statExams', exams.length);

  // Recent students
  const recentBody = document.getElementById('recentStudentsBody');
  const recentEmpty = document.getElementById('recentStudentsEmpty');
  const recent = [...students].reverse().slice(0, 5);
  if (recent.length === 0) {
    if (recentEmpty) recentEmpty.style.display = 'block';
  } else {
    recentBody.innerHTML = recent.map(s => `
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
        <td><span class="badge ${s.status === 'Active' ? 'badge-success' : 'badge-neutral'}">${escapeHtml(s.status || 'Active')}</span></td>
        <td>${formatDate(s.enrollDate)}</td>
      </tr>
    `).join('');
  }

  // Class overview
  const classOverview = document.getElementById('classOverview');
  const classEmpty = document.getElementById('classOverviewEmpty');
  if (classes.length === 0) {
    if (classEmpty) classEmpty.style.display = 'block';
  } else {
    classOverview.innerHTML = classes.map(c => {
      const count = students.filter(s => s.classId === c.id).length;
      return `
        <div class="class-overview-item">
          <div class="class-overview-info">
            <div class="class-overview-name">${escapeHtml(c.name)}</div>
            <div class="class-overview-meta">${escapeHtml(getTeacherName(c.teacherId))} · ${escapeHtml(c.room || 'No room')}</div>
          </div>
          <div class="class-overview-count">${count} student${count === 1 ? '' : 's'}</div>
        </div>
      `;
    }).join('');
  }
})();
